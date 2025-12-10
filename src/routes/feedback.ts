import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const feedbackSchema = z.object({
  taskId: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  feedbackType: z.enum(['schedule_item', 'recommendation', 'general']).default('schedule_item'),
});

// Create feedback
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = feedbackSchema.parse(req.body);

    const feedback = await prisma.feedback.create({
      data: {
        userId: req.userId!,
        taskId: data.taskId,
        rating: data.rating,
        comment: data.comment,
        feedbackType: data.feedbackType,
      },
    });

    res.status(201).json(feedback);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Create feedback error:', error);
    res.status(500).json({ error: 'Failed to create feedback' });
  }
});

// Get feedback
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const feedback = await prisma.feedback.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    res.json(feedback);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

export default router;

