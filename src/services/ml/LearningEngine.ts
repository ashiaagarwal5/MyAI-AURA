// ML Learning Engine - Learns from user feedback and adapts scheduling
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface SchedulePattern {
  itemType: string;
  timeOfDay: string; // "morning", "afternoon", "evening", "night"
  hour: number; // 0-23
  dayOfWeek: number; // 0-6
  worked: boolean;
  rating: number;
  context: {
    readiness: number;
    energyLevel: string;
    stressLevel: string;
  };
}

export interface LearnedPreferences {
  preferredTimes: Map<string, number[]>; // itemType -> preferred hours
  avoidedTimes: Map<string, number[]>; // itemType -> avoided hours
  optimalDurations: Map<string, number>; // itemType -> optimal duration in minutes
  sequencePatterns: Array<{
    sequence: string[]; // Array of item types
    successRate: number;
  }>;
  contextPreferences: Map<string, {
    readiness: number;
    energyLevel: string;
    stressLevel: string;
  }>;
}

export class LearningEngine {
  /**
   * Collect feedback patterns from user history
   */
  async collectPatterns(userId: string, days: number = 30): Promise<SchedulePattern[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const feedback = await prisma.scheduleFeedback.findMany({
      where: {
        userId,
        timestamp: { gte: cutoffDate },
      },
      orderBy: { timestamp: 'desc' },
    });

    // Get corresponding daily plans to extract context
    const patterns: SchedulePattern[] = [];

    for (const item of feedback) {
      const dailyPlan = await prisma.dailyPlan.findFirst({
        where: {
          userId,
          date: {
            lte: item.timestamp,
            gte: new Date(item.timestamp.getTime() - 24 * 60 * 60 * 1000),
          },
        },
      });

      if (dailyPlan && dailyPlan.plan) {
        const plan = dailyPlan.plan as any;
        const scheduleItem = plan.items?.find((i: any) => i.id === item.scheduleItemId);

        if (scheduleItem) {
          const timestamp = new Date(scheduleItem.start);
          patterns.push({
            itemType: item.itemType,
            timeOfDay: this.getTimeOfDay(timestamp.getHours()),
            hour: timestamp.getHours(),
            dayOfWeek: timestamp.getDay(),
            worked: item.worked,
            rating: item.rating || 3,
            context: {
              readiness: dailyPlan.readinessScore || 0.5,
              energyLevel: dailyPlan.energyLevel || 'medium',
              stressLevel: dailyPlan.stressLevel || 'medium',
            },
          });
        }
      }
    }

    return patterns;
  }

  /**
   * Learn preferences from patterns
   */
  async learnPreferences(userId: string): Promise<LearnedPreferences> {
    const patterns = await this.collectPatterns(userId);

    const preferredTimes = new Map<string, number[]>();
    const avoidedTimes = new Map<string, number[]>();
    const optimalDurations = new Map<string, number>();
    const sequencePatterns: Array<{ sequence: string[]; successRate: number }> = [];
    const contextPreferences = new Map<string, {
      readiness: number;
      energyLevel: string;
      stressLevel: string;
    }>();

    // Group by item type
    const byType = new Map<string, SchedulePattern[]>();
    patterns.forEach(p => {
      if (!byType.has(p.itemType)) {
        byType.set(p.itemType, []);
      }
      byType.get(p.itemType)!.push(p);
    });

    // Calculate preferred times (hours with high success rate)
    byType.forEach((items, type) => {
      const hourSuccess = new Map<number, { success: number; total: number }>();
      
      items.forEach(item => {
        if (!hourSuccess.has(item.hour)) {
          hourSuccess.set(item.hour, { success: 0, total: 0 });
        }
        const stats = hourSuccess.get(item.hour)!;
        stats.total++;
        if (item.worked || item.rating >= 4) {
          stats.success++;
        }
      });

      const preferred: number[] = [];
      const avoided: number[] = [];

      hourSuccess.forEach((stats, hour) => {
        const successRate = stats.success / stats.total;
        if (successRate >= 0.7) {
          preferred.push(hour);
        } else if (successRate <= 0.3) {
          avoided.push(hour);
        }
      });

      preferredTimes.set(type, preferred);
      avoidedTimes.set(type, avoided);
    });

    // Calculate optimal durations (average of completed items)
    // This would require additional data about actual completion times
    // For now, use default durations

    return {
      preferredTimes,
      avoidedTimes,
      optimalDurations,
      sequencePatterns,
      contextPreferences,
    };
  }

  /**
   * Get probability score for scheduling an item at a specific time
   */
  async getSchedulingProbability(
    userId: string,
    itemType: string,
    hour: number,
    context: { readiness: number; energyLevel: string; stressLevel: string }
  ): Promise<number> {
    const preferences = await this.learnPreferences(userId);
    
    // Base probability
    let probability = 0.5;

    // Check preferred times
    const preferred = preferences.preferredTimes.get(itemType) || [];
    if (preferred.includes(hour)) {
      probability += 0.3;
    }

    // Check avoided times
    const avoided = preferences.avoidedTimes.get(itemType) || [];
    if (avoided.includes(hour)) {
      probability -= 0.4;
    }

    // Adjust based on context
    if (itemType === 'exercise' && context.readiness < 0.5) {
      probability -= 0.2;
    }
    if (itemType === 'work' && context.energyLevel === 'low') {
      probability -= 0.15;
    }

    return Math.max(0, Math.min(1, probability));
  }

  /**
   * Get time of day category
   */
  private getTimeOfDay(hour: number): string {
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  /**
   * Record feedback for learning
   */
  async recordFeedback(
    userId: string,
    scheduleItemId: string,
    itemType: string,
    worked: boolean,
    rating?: number,
    comment?: string
  ): Promise<void> {
    await prisma.scheduleFeedback.create({
      data: {
        userId,
        scheduleItemId,
        itemType,
        worked,
        rating,
        comment,
      },
    });
  }

  /**
   * Get recommendations based on learned patterns
   */
  async getRecommendations(userId: string, itemType: string): Promise<{
    bestTimes: number[];
    avoidTimes: number[];
    suggestedDuration?: number;
  }> {
    const preferences = await this.learnPreferences(userId);
    
    return {
      bestTimes: preferences.preferredTimes.get(itemType) || [],
      avoidTimes: preferences.avoidedTimes.get(itemType) || [],
      suggestedDuration: preferences.optimalDurations.get(itemType),
    };
  }
}

