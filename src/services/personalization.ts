// Personalization Engine - Layer 1: Rules-Based (MVP)
// Adapts recommendations based on health metrics and user patterns

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ReadinessFactors {
  sleepScore: number; // 0-1
  hrvScore: number; // 0-1
  stressScore: number; // 0-1 (inverted - lower stress = higher score)
  recoveryScore: number; // 0-1 (for post-op)
}

export interface UserReadiness {
  overallReadiness: number; // 0-1
  energyLevel: 'low' | 'medium' | 'high';
  stressLevel: 'low' | 'medium' | 'high';
  factors: ReadinessFactors;
  recommendations: {
    avoidHighIntensity: boolean;
    suggestMoreBreaks: boolean;
    lighterCognitiveLoad: boolean;
    recoveryMode: boolean;
  };
}

/**
 * Calculate user readiness based on latest health snapshot
 */
export async function calculateReadiness(userId: string): Promise<UserReadiness> {
  // Get latest health snapshot
  const latestHealth = await prisma.healthSnapshot.findFirst({
    where: { userId },
    orderBy: { timestamp: 'desc' },
  });

  // Get active care plan if exists
  const activeCarePlan = await prisma.carePlan.findFirst({
    where: {
      userId,
      isActive: true,
    },
  });

  // Calculate individual scores
  const sleepScore = calculateSleepScore(latestHealth?.sleepDurationMin, latestHealth?.sleepEfficiency);
  const hrvScore = calculateHrvScore(latestHealth?.hrvMs);
  const stressScore = calculateStressScore(latestHealth?.stressLevel);
  const recoveryScore = activeCarePlan 
    ? await calculateRecoveryScore(userId, activeCarePlan.surgeryDate, activeCarePlan.recoveryDurationWeeks)
    : 1.0;

  // Calculate overall readiness
  const overallReadiness = (sleepScore * 0.3 + hrvScore * 0.3 + stressScore * 0.2 + recoveryScore * 0.2);

  // Determine energy and stress levels
  const energyLevel = overallReadiness > 0.7 ? 'high' : overallReadiness > 0.4 ? 'medium' : 'low';
  const stressLevel = (latestHealth?.stressLevel ?? 0.5) < 0.3 ? 'low' : 
                      (latestHealth?.stressLevel ?? 0.5) < 0.7 ? 'medium' : 'high';

  // Generate recommendations
  const recommendations = {
    avoidHighIntensity: overallReadiness < 0.5 || stressLevel === 'high',
    suggestMoreBreaks: stressLevel === 'high' || sleepScore < 0.5,
    lighterCognitiveLoad: sleepScore < 0.5 || stressLevel === 'high',
    recoveryMode: activeCarePlan !== null && recoveryScore < 0.7,
  };

  return {
    overallReadiness,
    energyLevel,
    stressLevel,
    factors: {
      sleepScore,
      hrvScore,
      stressScore,
      recoveryScore,
    },
    recommendations,
  };
}

function calculateSleepScore(durationMin?: number, efficiency?: number): number {
  if (!durationMin && !efficiency) return 0.5; // Default if no data

  // Optimal sleep: 7-9 hours (420-540 minutes)
  let durationScore = 0.5;
  if (durationMin) {
    if (durationMin >= 420 && durationMin <= 540) {
      durationScore = 1.0;
    } else if (durationMin >= 360 && durationMin < 420) {
      durationScore = 0.7;
    } else if (durationMin > 540 && durationMin <= 600) {
      durationScore = 0.8;
    } else if (durationMin < 360) {
      durationScore = Math.max(0.2, durationMin / 360);
    } else {
      durationScore = 0.6;
    }
  }

  // Efficiency score (0-1)
  const efficiencyScore = efficiency ?? 0.85;

  // Combined score
  return (durationScore * 0.6 + efficiencyScore * 0.4);
}

function calculateHrvScore(hrvMs?: number): number {
  if (!hrvMs) return 0.5; // Default if no data

  // Normal HRV ranges vary by person, but typical is 20-60ms
  // Higher is generally better (indicates recovery)
  // This is a simplified model - should be personalized per user
  if (hrvMs >= 50) return 1.0;
  if (hrvMs >= 40) return 0.8;
  if (hrvMs >= 30) return 0.6;
  if (hrvMs >= 20) return 0.4;
  return 0.2;
}

function calculateStressScore(stressLevel?: number): number {
  if (stressLevel === undefined) return 0.5; // Default if no data
  
  // Invert stress level (lower stress = higher score)
  return 1.0 - stressLevel;
}

async function calculateRecoveryScore(
  userId: string,
  surgeryDate: Date,
  recoveryDurationWeeks: number
): number {
  const daysSinceSurgery = Math.floor(
    (Date.now() - surgeryDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const totalDays = recoveryDurationWeeks * 7;

  // Recovery progress (0-1)
  const progress = Math.min(1.0, daysSinceSurgery / totalDays);

  // Check recent symptom logs for pain
  const recentSymptoms = await prisma.symptomLog.findMany({
    where: {
      userId,
      date: {
        gte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // Last 3 days
      },
    },
    orderBy: { date: 'desc' },
    take: 3,
  });

  // If high pain scores, reduce recovery score
  const avgPain = recentSymptoms.length > 0
    ? recentSymptoms.reduce((sum, s) => sum + (s.painScore || 0), 0) / recentSymptoms.length
    : 0;

  const painPenalty = avgPain > 7 ? 0.3 : avgPain > 5 ? 0.2 : avgPain > 3 ? 0.1 : 0;

  return Math.max(0.3, progress * (1.0 - painPenalty));
}

/**
 * Get preferred time window for activity type
 */
export async function getPreferredTimeWindow(
  userId: string,
  activityType: 'exercise' | 'work' | 'meal' | 'break'
): Promise<{ start: string; end: string } | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { exercisePreference: true, workHoursStart: true, workHoursEnd: true },
  });

  if (!user) return null;

  switch (activityType) {
    case 'exercise':
      if (user.exercisePreference === 'morning') {
        return { start: '06:00', end: '10:00' };
      } else if (user.exercisePreference === 'afternoon') {
        return { start: '12:00', end: '16:00' };
      } else if (user.exercisePreference === 'evening') {
        return { start: '17:00', end: '20:00' };
      }
      return { start: '06:00', end: '20:00' };
    
    case 'work':
      return {
        start: user.workHoursStart,
        end: user.workHoursEnd,
      };
    
    case 'meal':
      // Default meal times
      return { start: '07:00', end: '21:00' };
    
    case 'break':
      return { start: '09:00', end: '17:00' };
    
    default:
      return null;
  }
}

