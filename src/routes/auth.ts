import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const router = express.Router();
const prisma = new PrismaClient();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  timezone: z.string().optional(),
  workHoursStart: z.string().optional(),
  workHoursEnd: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Register
router.post('/register', async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        timezone: data.timezone || 'America/Los_Angeles',
        workHoursStart: data.workHoursStart || '09:00',
        workHoursEnd: data.workHoursEnd || '17:00',
      },
      select: {
        id: true,
        email: true,
        timezone: true,
        workHoursStart: true,
        workHoursEnd: true,
        exercisePreference: true,
        hasPostOpMode: true,
        createdAt: true,
      }
    });

    // Generate token
    const expiresIn: string | number = process.env.JWT_EXPIRES_IN || '7d';

    const secret = process.env.JWT_SECRET as jwt.Secret;
    if(!secret) {
      throw new Error('JWT_SECRET not configured');
    }

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn }
    );

    res.status(201).json({ user, token });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('JWT_SECRET is not configured');
      return res.status(500).json({ error: 'Server configuration error', details: 'JWT_SECRET not configured' });
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        timezone: user.timezone,
        workHoursStart: user.workHoursStart,
        workHoursEnd: user.workHoursEnd,
        exercisePreference: user.exercisePreference,
        hasPostOpMode: user.hasPostOpMode,
      },
      token
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;

