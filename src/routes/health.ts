import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { normalizeHealthData } from '../services/healthNormalization';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const healthSnapshotSchema = z.object({
  sleepDurationMin: z.number().optional(),
  sleepEfficiency: z.number().min(0).max(1).optional(),
  hrvMs: z.number().optional(),
  restingHrBpm: z.number().optional(),
  averageHrBpm: z.number().optional(),
  steps: z.number().optional(),
  activityMinutes: z.number().optional(),
  stressLevel: z.number().min(0).max(1).optional(),
  calories: z.number().optional(),
  macros: z.object({
    protein: z.number().optional(),
    carbs: z.number().optional(),
    fats: z.number().optional(),
  }).optional(),
  source: z.enum(['apple_health', 'google_fit', 'oura', 'fitbit', 'manual']),
  timestamp: z.string().datetime().optional(),
});

// Get health snapshots
router.get('/snapshots', authenticate, async (req: AuthRequest, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 30;
    const snapshots = await prisma.healthSnapshot.findMany({
      where: { userId: req.userId! },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    res.json(snapshots);
  } catch (error) {
    console.error('Get snapshots error:', error);
    res.status(500).json({ error: 'Failed to fetch health snapshots' });
  }
});

// Create health snapshot
router.post('/snapshots', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = healthSnapshotSchema.parse(req.body);
    
    const snapshot = await prisma.healthSnapshot.create({
      data: {
        userId: req.userId!,
        sleepDurationMin: data.sleepDurationMin,
        sleepEfficiency: data.sleepEfficiency,
        hrvMs: data.hrvMs,
        restingHrBpm: data.restingHrBpm,
        averageHrBpm: data.averageHrBpm,
        steps: data.steps,
        activityMinutes: data.activityMinutes,
        stressLevel: data.stressLevel,
        calories: data.calories,
        macros: data.macros,
        source: data.source,
        timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
      },
    });

    res.status(201).json(snapshot);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create snapshot error:', error);
    res.status(500).json({ error: 'Failed to create health snapshot' });
  }
});

// Get latest health snapshot
router.get('/latest', authenticate, async (req: AuthRequest, res) => {
  try {
    const snapshot = await prisma.healthSnapshot.findFirst({
      where: { userId: req.userId! },
      orderBy: { timestamp: 'desc' },
    });

    if (!snapshot) {
      return res.status(404).json({ error: 'No health data found' });
    }

    res.json(snapshot);
  } catch (error) {
    console.error('Get latest snapshot error:', error);
    res.status(500).json({ error: 'Failed to fetch latest health snapshot' });
  }
});

// Health connection endpoints
router.get('/connections', authenticate, async (req: AuthRequest, res) => {
  try {
    const connections = await prisma.healthConnection.findMany({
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
    console.error('Get connections error:', error);
    res.status(500).json({ error: 'Failed to fetch health connections' });
  }
});

export default router;

