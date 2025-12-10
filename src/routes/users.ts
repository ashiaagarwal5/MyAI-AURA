import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const updateProfileSchema = z.object({
  timezone: z.string().optional(),
  workHoursStart: z.string().optional(),
  workHoursEnd: z.string().optional(),
  exercisePreference: z.enum(['morning', 'afternoon', 'evening']).optional(),
  hasPostOpMode: z.boolean().optional(),
});

// Get current user profile
router.get('/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: {
        id: true,
        email: true,
        timezone: true,
        workHoursStart: true,
        workHoursEnd: true,
        exercisePreference: true,
        hasPostOpMode: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user profile
router.put('/me', authenticate, async (req: AuthRequest, res) => {
  try {
    const data = updateProfileSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.userId! },
      data,
      select: {
        id: true,
        email: true,
        timezone: true,
        workHoursStart: true,
        workHoursEnd: true,
        exercisePreference: true,
        hasPostOpMode: true,
        updatedAt: true,
      }
    });

    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

export default router;

