import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { generateDailyPlan } from '../services/schedulingEngine';

const router = express.Router();
const prisma = new PrismaClient();

// Get daily plan
router.get('/daily', authenticate, async (req: AuthRequest, res) => {
  try {
    const date = req.query.date 
      ? new Date(req.query.date as string)
      : new Date();

    const plan = await generateDailyPlan(req.userId!, date);

    // Create date at start of day for database
    const dateAtStartOfDay = new Date(date);
    dateAtStartOfDay.setHours(0, 0, 0, 0);

    // Save or update daily plan
    await prisma.dailyPlan.upsert({
      where: {
        userId_date: {
          userId: req.userId!,
          date: dateAtStartOfDay,
        },
      },
      create: {
        userId: req.userId!,
        date: dateAtStartOfDay,
        plan: plan as any,
        readinessScore: plan.readiness.overallReadiness,
        energyLevel: plan.readiness.energyLevel,
        stressLevel: plan.readiness.stressLevel,
      },
      update: {
        plan: plan as any,
        readinessScore: plan.readiness.overallReadiness,
        energyLevel: plan.readiness.energyLevel,
        stressLevel: plan.readiness.stressLevel,
        updatedAt: new Date(),
      },
    });

    res.json(plan);
  } catch (error) {
    console.error('Get daily plan error:', error);
    res.status(500).json({ error: 'Failed to generate daily plan' });
  }
});

// Get saved daily plan
router.get('/daily/saved', authenticate, async (req: AuthRequest, res) => {
  try {
    const date = req.query.date 
      ? new Date(req.query.date as string)
      : new Date();

    // Create date at start of day for database
    const dateAtStartOfDay = new Date(date);
    dateAtStartOfDay.setHours(0, 0, 0, 0);

    const savedPlan = await prisma.dailyPlan.findUnique({
      where: {
        userId_date: {
          userId: req.userId!,
          date: dateAtStartOfDay,
        },
      },
    });

    if (!savedPlan) {
      return res.status(404).json({ error: 'No saved plan found for this date' });
    }

    res.json(savedPlan);
  } catch (error) {
    console.error('Get saved plan error:', error);
    res.status(500).json({ error: 'Failed to fetch saved plan' });
  }
});

export default router;

