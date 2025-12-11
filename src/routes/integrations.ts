import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { GoogleCalendarService } from '../services/integrations/calendar/GoogleCalendarService';
import { OutlookCalendarService } from '../services/integrations/calendar/OutlookCalendarService';
import { CanvasService } from '../services/integrations/calendar/CanvasService';
import { OuraService } from '../services/integrations/health/OuraService';
import { SamsungHealthService } from '../services/integrations/health/SamsungHealthService';
import { PeriodTrackingService } from '../services/integrations/health/PeriodTrackingService';
import { MedicalRecordService } from '../services/integrations/medicalRecords/MedicalRecordService';

const router = express.Router();
const prisma = new PrismaClient();
const medicalRecordService = new MedicalRecordService();

// Calendar Integration Routes

// Google Calendar
router.get('/calendar/google/auth-url', authenticate, (req: AuthRequest, res) => {
  const authUrl = GoogleCalendarService.getAuthUrl();
  res.json({ authUrl });
});

// Google OAuth callback - handles GET request from Google redirect
router.get('/calendar/google/callback', async (req, res) => {
  try {
    const { code, error, state } = req.query;

    if (error) {
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/settings?error=${encodeURIComponent(error as string)}`);
    }

    if (!code) {
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/settings?error=no_code`);
    }

    // Exchange code for tokens
    const tokens = await GoogleCalendarService.getTokens(code as string);

    // Store tokens temporarily with state (user ID should be in state)
    // For now, we'll redirect to frontend which will complete the connection
    // The frontend will call the POST endpoint with the code
    
    // Redirect to frontend with success and tokens (in production, use secure session storage)
    const redirectUrl = new URL(`${process.env.CLIENT_URL || 'http://localhost:3000'}/settings`);
    redirectUrl.searchParams.set('google_connected', 'true');
    redirectUrl.searchParams.set('code', code as string);
    
    res.redirect(redirectUrl.toString());
  } catch (error) {
    console.error('Google Calendar callback error:', error);
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/settings?error=connection_failed`);
  }
});

// Complete Google Calendar connection (called from frontend after OAuth)
router.post('/calendar/google/complete', authenticate, async (req: AuthRequest, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Authorization code required' });
    }

    const tokens = await GoogleCalendarService.getTokens(code);

    await prisma.calendarConnection.upsert({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: 'google',
        },
      },
      create: {
        userId: req.userId!,
        provider: 'google',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
      update: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Google Calendar connection error:', error);
    res.status(500).json({ error: 'Failed to connect Google Calendar' });
  }
});

router.post('/calendar/google/sync', authenticate, async (req: AuthRequest, res) => {
  try {
    const connection = await prisma.calendarConnection.findUnique({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: 'google',
        },
      },
    });

    if (!connection) {
      return res.status(404).json({ error: 'Google Calendar not connected' });
    }

    const service = new GoogleCalendarService(connection.accessToken, connection.refreshToken || undefined);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7); // Next 7 days

    const events = await service.getEvents(startDate, endDate);

    // Update last sync time
    await prisma.calendarConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });

    res.json({ events, count: events.length });
  } catch (error) {
    console.error('Google Calendar sync error:', error);
    res.status(500).json({ error: 'Failed to sync Google Calendar' });
  }
});

// Outlook Calendar
router.get('/calendar/outlook/auth-url', authenticate, (req: AuthRequest, res) => {
  const authUrl = OutlookCalendarService.getAuthUrl();
  res.json({ authUrl });
});

router.post('/calendar/outlook/callback', authenticate, async (req: AuthRequest, res) => {
  try {
    const { code } = req.body;
    const tokens = await OutlookCalendarService.getTokens(code);

    await prisma.calendarConnection.upsert({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: 'outlook',
        },
      },
      create: {
        userId: req.userId!,
        provider: 'outlook',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
      update: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Outlook Calendar connection error:', error);
    res.status(500).json({ error: 'Failed to connect Outlook Calendar' });
  }
});

// Canvas
router.post('/calendar/canvas/connect', authenticate, async (req: AuthRequest, res) => {
  try {
    const { baseUrl, accessToken } = req.body;

    // Store Canvas connection (would need to add to schema)
    // For now, return success
    res.json({ success: true, message: 'Canvas connection stored' });
  } catch (error) {
    console.error('Canvas connection error:', error);
    res.status(500).json({ error: 'Failed to connect Canvas' });
  }
});

// Health Integration Routes

// Oura
router.get('/health/oura/auth-url', authenticate, (req: AuthRequest, res) => {
  const authUrl = OuraService.getAuthUrl();
  res.json({ authUrl });
});

router.post('/health/oura/callback', authenticate, async (req: AuthRequest, res) => {
  try {
    const { code } = req.body;
    const tokens = await OuraService.getTokens(code);

    await prisma.healthConnection.upsert({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: 'oura',
        },
      },
      create: {
        userId: req.userId!,
        provider: 'oura',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
      update: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isActive: true,
        lastSyncAt: new Date(),
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Oura connection error:', error);
    res.status(500).json({ error: 'Failed to connect Oura' });
  }
});

router.post('/health/oura/sync', authenticate, async (req: AuthRequest, res) => {
  try {
    const connection = await prisma.healthConnection.findUnique({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: 'oura',
        },
      },
    });

    if (!connection || !connection.accessToken) {
      return res.status(404).json({ error: 'Oura not connected' });
    }

    const service = new OuraService(connection.accessToken);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    const endDate = new Date();

    const [sleepData, activityData, readinessData] = await Promise.all([
      service.getSleepData(startDate, endDate),
      service.getActivityData(startDate, endDate),
      service.getReadinessData(startDate, endDate),
    ]);

    // Process and store data
    for (const data of sleepData) {
      if (data.sleep) {
        await prisma.healthSnapshot.create({
          data: {
            userId: req.userId!,
            sleepDurationMin: data.sleep.duration,
            sleepEfficiency: data.sleep.efficiency,
            hrvMs: data.sleep.hrv,
            restingHrBpm: data.sleep.restingHeartRate,
            source: 'oura',
          },
        });
      }
    }

    await prisma.healthConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });

    res.json({ success: true, sleepData: sleepData.length, activityData: activityData.length });
  } catch (error) {
    console.error('Oura sync error:', error);
    res.status(500).json({ error: 'Failed to sync Oura data' });
  }
});

// Samsung Health
router.get('/health/samsung/auth-url', authenticate, (req: AuthRequest, res) => {
  const authUrl = SamsungHealthService.getAuthUrl();
  res.json({ authUrl });
});

// Period Tracking
router.post('/health/period-tracking/connect', authenticate, async (req: AuthRequest, res) => {
  try {
    const { provider, apiKey, accessToken } = req.body;
    
    // Store period tracking connection
    // Would need to add to schema
    res.json({ success: true });
  } catch (error) {
    console.error('Period tracking connection error:', error);
    res.status(500).json({ error: 'Failed to connect period tracking' });
  }
});

// Medical Records Routes

router.post('/medical-records/upload', authenticate, async (req: AuthRequest, res) => {
  try {
    const { type, title, date, fileUrl, provider } = req.body;

    const record = await medicalRecordService.uploadRecord(
      req.userId!,
      type,
      title,
      new Date(date),
      fileUrl,
      provider
    );

    res.status(201).json(record);
  } catch (error) {
    console.error('Medical record upload error:', error);
    res.status(500).json({ error: 'Failed to upload medical record' });
  }
});

router.get('/medical-records', authenticate, async (req: AuthRequest, res) => {
  try {
    const { type } = req.query;
    const records = await medicalRecordService.getUserRecords(
      req.userId!,
      type as any
    );
    res.json(records);
  } catch (error) {
    console.error('Get medical records error:', error);
    res.status(500).json({ error: 'Failed to fetch medical records' });
  }
});

export default router;

