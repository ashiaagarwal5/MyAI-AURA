import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { normalizeHealthData } from '../services/healthNormalization';

const router = express.Router();
const prisma = new PrismaClient();

// Webhook endpoint for health data updates (no auth required - uses secret)
router.post('/health/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    const secret = req.headers['x-webhook-secret'];
    
    // Verify webhook secret
    if (secret !== process.env.WEBHOOK_SECRET) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { userId, data } = req.body;

    // Normalize health data
    const normalized = normalizeHealthData(data, provider);

    // Store in database
    await prisma.healthSnapshot.create({
      data: {
        userId,
        ...normalized,
        source: provider,
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Webhook endpoint for calendar updates
router.post('/calendar/:provider', authenticate, async (req: AuthRequest, res) => {
  try {
    const { provider } = req.params;
    const { events } = req.body;

    // Process calendar events
    // In production, this would sync events to database
    // For now, just acknowledge receipt

    res.json({ success: true, eventsProcessed: events?.length || 0 });
  } catch (error) {
    console.error('Calendar webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;

