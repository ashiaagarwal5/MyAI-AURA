import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import healthRoutes from './routes/health';
import calendarRoutes from './routes/calendar';
import taskRoutes from './routes/tasks';
import scheduleRoutes from './routes/schedule';
import carePlanRoutes from './routes/carePlan';
import feedbackRoutes from './routes/feedback';
import integrationsRoutes from './routes/integrations';
import webhookRoutes from './routes/webhooks';
import mlRoutes from './routes/ml';
import debugRoutes from './routes/debug';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/care-plan', carePlanRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/ml', mlRoutes);

// Debug routes (remove in production or protect with admin auth)
if (process.env.NODE_ENV === 'development') {
  app.use('/api/debug', debugRoutes);
}

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 MyAI AURA server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default app;

