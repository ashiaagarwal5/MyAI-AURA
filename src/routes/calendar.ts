import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const calendarConnectionSchema = z.object({
  provider: z.enum(['google', 'outlook', 'ical']),
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  calendarId: z.string().optional(),
});

// Get calendar connections
router.get('/connections', authenticate, async (req: AuthRequest, res) => {
  try {
    const connections = await prisma.calendarConnection.findMany({
      where: { userId: req.userId! },
      select: {
        id: true,
        provider: true,
        isActive: true,
        lastSyncAt: true,
        createdAt: true,
      },
    });

    res.json(connections);
  } catch (error) {
    console.error('Get calendar connections error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar connections' });
  }
});

// Create calendar connection
router.post('/connections', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = calendarConnectionSchema.parse(req.body);

    // Check if connection already exists
    const existing = await prisma.calendarConnection.findUnique({
      where: {
        userId_provider: {
          userId: req.userId!,
          provider: data.provider,
        },
      },
    });

    let connection;
    if (existing) {
      connection = await prisma.calendarConnection.update({
        where: { id: existing.id },
        data: {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          calendarId: data.calendarId,
          isActive: true,
          lastSyncAt: new Date(),
        },
      });
    } else {
      connection = await prisma.calendarConnection.create({
        data: {
          userId: req.userId!,
          provider: data.provider,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          calendarId: data.calendarId,
          isActive: true,
          lastSyncAt: new Date(),
        },
      });
    }

    res.status(201).json({
      id: connection.id,
      provider: connection.provider,
      isActive: connection.isActive,
      lastSyncAt: connection.lastSyncAt,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create calendar connection error:', error);
    res.status(500).json({ error: 'Failed to create calendar connection' });
  }
});

// Sync calendar events (placeholder - would integrate with actual API)
router.post('/sync', authenticate, async (req: AuthRequest, res) => {
  try {
    const connection = await prisma.calendarConnection.findFirst({
      where: { userId: req.userId!, isActive: true },
    });

    if (!connection) {
      return res.status(404).json({ error: 'No active calendar connection found' });
    }

    // TODO: Implement actual calendar API sync
    // For MVP, just update lastSyncAt
    await prisma.calendarConnection.update({
      where: { id: connection.id },
      data: { lastSyncAt: new Date() },
    });

    res.json({ message: 'Calendar sync initiated', lastSyncAt: new Date() });
  } catch (error) {
    console.error('Sync calendar error:', error);
    res.status(500).json({ error: 'Failed to sync calendar' });
  }
});

export default router;

