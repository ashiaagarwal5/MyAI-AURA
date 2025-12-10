import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const carePlanSchema = z.object({
  surgeryType: z.string().min(1),
  surgeryDate: z.string().datetime(),
  recoveryDurationWeeks: z.number().int().positive(),
  protocolSteps: z.array(z.any()),
});

const symptomLogSchema = z.object({
  date: z.string().datetime().optional(),
  painScore: z.number().int().min(1).max(10).optional(),
  painType: z.string().optional(),
  painLocation: z.string().optional(),
  temperatureC: z.number().optional(),
  woundConcerns: z.boolean().default(false),
  medicationTaken: z.boolean().optional(),
  notes: z.string().optional(),
});

// Get active care plan
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const carePlan = await prisma.carePlan.findFirst({
      where: { userId: req.userId!, isActive: true },
      include: {
        carePlanTasks: {
          orderBy: { day: 'asc' },
        },
      },
    });

    if (!carePlan) {
      return res.status(404).json({ error: 'No active care plan found' });
    }

    res.json(carePlan);
  } catch (error) {
    console.error('Get care plan error:', error);
    res.status(500).json({ error: 'Failed to fetch care plan' });
  }
});

// Create care plan
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = carePlanSchema.parse(req.body);

    // Deactivate existing care plans
    await prisma.carePlan.updateMany({
      where: { userId: req.userId!, isActive: true },
      data: { isActive: false },
    });

    const carePlan = await prisma.carePlan.create({
      data: {
        userId: req.userId!,
        surgeryType: data.surgeryType,
        surgeryDate: new Date(data.surgeryDate),
        recoveryDurationWeeks: data.recoveryDurationWeeks,
        protocolSteps: data.protocolSteps,
        isActive: true,
      },
    });

    // Create care plan tasks from protocol steps
    if (data.protocolSteps && Array.isArray(data.protocolSteps)) {
      const tasks = data.protocolSteps.flatMap((step: any, index: number) => {
        if (step.day !== undefined && step.task) {
          return {
            carePlanId: carePlan.id,
            day: step.day,
            task: step.task,
            description: step.description,
            required: step.required !== false,
          };
        }
        return [];
      });

      if (tasks.length > 0) {
        await prisma.carePlanTask.createMany({
          data: tasks,
        });
      }
    }

    const created = await prisma.carePlan.findUnique({
      where: { id: carePlan.id },
      include: { carePlanTasks: true },
    });

    res.status(201).json(created);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create care plan error:', error);
    res.status(500).json({ error: 'Failed to create care plan' });
  }
});

// Symptom logging
router.post('/symptoms', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = symptomLogSchema.parse(req.body);

    // Risk rules check (deterministic, non-AI)
    if (data.temperatureC && data.temperatureC > 38.3) {
      // Escalation: Fever > 38.3°C
      res.status(201).json({
        symptom: await prisma.symptomLog.create({
          data: {
            userId: req.userId!,
            date: data.date ? new Date(data.date) : new Date(),
            painScore: data.painScore,
            painType: data.painType,
            painLocation: data.painLocation,
            temperatureC: data.temperatureC,
            woundConcerns: data.woundConcerns,
            medicationTaken: data.medicationTaken,
            notes: data.notes,
          },
        }),
        escalation: {
          type: 'fever',
          message: 'Temperature above 38.3°C detected. Please contact your healthcare provider.',
          severity: 'high',
        },
      });
      return;
    }

    if (data.painScore && data.painScore >= 8) {
      // Check if pain has been high for >48 hours
      const recentHighPain = await prisma.symptomLog.findMany({
        where: {
          userId: req.userId!,
          painScore: { gte: 8 },
          date: {
            gte: new Date(Date.now() - 48 * 60 * 60 * 1000),
          },
        },
      });

      if (recentHighPain.length > 0) {
        res.status(201).json({
          symptom: await prisma.symptomLog.create({
            data: {
              userId: req.userId!,
              date: data.date ? new Date(data.date) : new Date(),
              painScore: data.painScore,
              painType: data.painType,
              painLocation: data.painLocation,
              temperatureC: data.temperatureC,
              woundConcerns: data.woundConcerns,
              medicationTaken: data.medicationTaken,
              notes: data.notes,
            },
          }),
          escalation: {
            type: 'persistent_pain',
            message: 'High pain level (≥8) for more than 48 hours. Please contact your healthcare provider.',
            severity: 'high',
          },
        });
        return;
      }
    }

    const symptom = await prisma.symptomLog.create({
      data: {
        userId: req.userId!,
        date: data.date ? new Date(data.date) : new Date(),
        painScore: data.painScore,
        painType: data.painType,
        painLocation: data.painLocation,
        temperatureC: data.temperatureC,
        woundConcerns: data.woundConcerns,
        medicationTaken: data.medicationTaken,
        notes: data.notes,
      },
    });

    res.status(201).json({ symptom });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create symptom log error:', error);
    res.status(500).json({ error: 'Failed to log symptom' });
  }
});

// Get symptom logs
router.get('/symptoms', authenticate, async (req: AuthRequest, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 30;
    const symptoms = await prisma.symptomLog.findMany({
      where: { userId: req.userId! },
      orderBy: { date: 'desc' },
      take: limit,
    });

    res.json(symptoms);
  } catch (error) {
    console.error('Get symptoms error:', error);
    res.status(500).json({ error: 'Failed to fetch symptom logs' });
  }
});

// Complete care plan task
router.patch('/tasks/:id/complete', authenticate, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const carePlan = await prisma.carePlan.findFirst({
      where: {
        userId: req.userId!,
        isActive: true,
        carePlanTasks: {
          some: { id },
        },
      },
    });

    if (!carePlan) {
      return res.status(404).json({ error: 'Care plan task not found' });
    }

    const task = await prisma.carePlanTask.update({
      where: { id },
      data: {
        completed: true,
        completedAt: new Date(),
      },
    });

    res.json(task);
  } catch (error) {
    console.error('Complete care plan task error:', error);
    res.status(500).json({ error: 'Failed to complete care plan task' });
  }
});

export default router;

