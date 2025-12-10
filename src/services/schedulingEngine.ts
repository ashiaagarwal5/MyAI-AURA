// Scheduling Engine - Rule-Based Optimization (MVP)
// Generates optimized daily schedule based on constraints and readiness

import { PrismaClient } from '@prisma/client';
import { calculateReadiness, getPreferredTimeWindow, UserReadiness } from './personalization';

const prisma = new PrismaClient();

export interface ScheduledItem {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'task' | 'event' | 'recommendation';
  priority: number;
  flexible: boolean;
  category?: string;
}

export interface DailyPlan {
  date: Date;
  items: ScheduledItem[];
  readiness: UserReadiness;
  metadata: {
    totalTasks: number;
    totalEvents: number;
    recommendations: number;
  };
}

/**
 * Generate daily plan for a user
 */
export async function generateDailyPlan(
  userId: string,
  date: Date = new Date()
): Promise<DailyPlan> {
  // Get user readiness
  const readiness = await calculateReadiness(userId);

  // Get calendar events for the day
  const events = await getCalendarEvents(userId, date);

  // Get user tasks
  const tasks = await getTasks(userId, date);

  // Get care plan tasks if applicable
  const carePlanTasks = await getCarePlanTasks(userId, date);

  // Combine all items
  const allItems: ScheduledItem[] = [
    ...events,
    ...tasks,
    ...carePlanTasks,
  ];

  // Sort by priority and constraints
  const sortedItems = optimizeSchedule(allItems, readiness, userId);

  // Add recommendations (breaks, hydration, etc.)
  const recommendations = generateRecommendations(readiness, sortedItems);
  const finalItems = [...sortedItems, ...recommendations].sort(
    (a, b) => a.start.getTime() - b.start.getTime()
  );

  return {
    date,
    items: finalItems,
    readiness,
    metadata: {
      totalTasks: tasks.length,
      totalEvents: events.length,
      recommendations: recommendations.length,
    },
  };
}

async function getCalendarEvents(userId: string, date: Date): Promise<ScheduledItem[]> {
  // Get active calendar connection
  const connection = await prisma.calendarConnection.findFirst({
    where: { userId, isActive: true },
  });

  if (!connection) {
    return [];
  }

  // In MVP, this would call the calendar API
  // For now, return empty - would be implemented with googleapis
  // TODO: Implement actual calendar API integration
  
  return [];
}

async function getTasks(userId: string, date: Date): Promise<ScheduledItem[]> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const tasks = await prisma.task.findMany({
    where: {
      userId,
      OR: [
        { scheduledStart: { gte: startOfDay, lte: endOfDay } },
        { scheduledStart: null, flexible: true }, // Unscheduled flexible tasks
      ],
      completed: false,
    },
    orderBy: { priority: 'desc' },
  });

  return tasks.map(task => {
    const defaultStart = new Date(date);
    defaultStart.setHours(9, 0, 0, 0);
    
    return {
      id: task.id,
      title: task.title,
      start: task.scheduledStart || defaultStart,
      end: task.scheduledStart 
        ? new Date(task.scheduledStart.getTime() + task.durationMin * 60 * 1000)
        : new Date(defaultStart.getTime() + task.durationMin * 60 * 1000),
      type: 'task' as const,
      priority: task.priority,
      flexible: task.flexible,
      category: task.category || undefined,
    };
  });
}

async function getCarePlanTasks(userId: string, date: Date): Promise<ScheduledItem[]> {
  const carePlan = await prisma.carePlan.findFirst({
    where: { userId, isActive: true },
    include: { carePlanTasks: true },
  });

  if (!carePlan) {
    return [];
  }

  const daysSinceSurgery = Math.floor(
    (date.getTime() - carePlan.surgeryDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  const relevantTasks = carePlan.carePlanTasks.filter(
    task => task.day === daysSinceSurgery && !task.completed
  );

  return relevantTasks.map(task => {
    const startTime = new Date(date);
    startTime.setHours(10, 0, 0, 0);
    const endTime = new Date(date);
    endTime.setHours(10, 30, 0, 0);
    
    return {
      id: task.id,
      title: task.task,
      start: startTime,
      end: endTime,
      type: 'task' as const,
      priority: task.required ? 5 : 3,
      flexible: !task.required,
      category: 'post_op',
    };
  });
}

function optimizeSchedule(
  items: ScheduledItem[],
  readiness: UserReadiness,
  userId: string
): ScheduledItem[] {
  // Separate fixed and flexible items
  const fixedItems = items.filter(item => !item.flexible);
  const flexibleItems = items.filter(item => item.flexible);

  // Sort fixed items by start time
  fixedItems.sort((a, b) => a.start.getTime() - b.start.getTime());

  // Adjust flexible items based on readiness
  const adjustedFlexible = flexibleItems.map(item => {
    // Adjust based on category and readiness
    if (item.category === 'exercise' && readiness.recommendations.avoidHighIntensity) {
      // Move exercise to later or reduce intensity suggestion
      item.priority = Math.max(1, item.priority - 2);
    }

    if (item.category === 'work' && readiness.recommendations.lighterCognitiveLoad) {
      // Suggest breaks more frequently
      item.priority = Math.max(1, item.priority - 1);
    }

    return item;
  });

  // Sort flexible by priority and readiness-adjusted score
  adjustedFlexible.sort((a, b) => {
    const scoreA = a.priority * readiness.overallReadiness;
    const scoreB = b.priority * readiness.overallReadiness;
    return scoreB - scoreA;
  });

  // Schedule flexible items in gaps between fixed items
  const scheduled: ScheduledItem[] = [...fixedItems];
  let currentTime = new Date(fixedItems[0]?.start || new Date().setHours(9, 0, 0, 0));

  for (const item of adjustedFlexible) {
    // Find next available slot
    const duration = item.end.getTime() - item.start.getTime();
    item.start = new Date(currentTime);
    item.end = new Date(currentTime.getTime() + duration);
    
    scheduled.push(item);
    currentTime = new Date(item.end.getTime() + 15 * 60 * 1000); // 15 min buffer
  }

  return scheduled.sort((a, b) => a.start.getTime() - b.start.getTime());
}

function generateRecommendations(
  readiness: UserReadiness,
  scheduledItems: ScheduledItem[]
): ScheduledItem[] {
  const recommendations: ScheduledItem[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Add breaks if stress is high
  if (readiness.recommendations.suggestMoreBreaks) {
    // Suggest breaks every 2 hours
    for (let hour = 10; hour < 17; hour += 2) {
      const startTime = new Date(today);
      startTime.setHours(hour, 0, 0, 0);
      const endTime = new Date(today);
      endTime.setHours(hour, 15, 0, 0);
      
      recommendations.push({
        id: `break-${hour}`,
        title: 'Break & Hydration',
        start: startTime,
        end: endTime,
        type: 'recommendation',
        priority: 3,
        flexible: true,
        category: 'break',
      });
    }
  }

  // Add meal reminders
  const breakfastStart = new Date(today);
  breakfastStart.setHours(8, 0, 0, 0);
  const breakfastEnd = new Date(today);
  breakfastEnd.setHours(8, 30, 0, 0);
  
  recommendations.push({
    id: 'meal-breakfast',
    title: 'Breakfast',
    start: breakfastStart,
    end: breakfastEnd,
    type: 'recommendation',
    priority: 4,
    flexible: true,
    category: 'meal',
  });

  const lunchStart = new Date(today);
  lunchStart.setHours(12, 30, 0, 0);
  const lunchEnd = new Date(today);
  lunchEnd.setHours(13, 0, 0, 0);
  
  recommendations.push({
    id: 'meal-lunch',
    title: 'Lunch',
    start: lunchStart,
    end: lunchEnd,
    type: 'recommendation',
    priority: 4,
    flexible: true,
    category: 'meal',
  });

  const dinnerStart = new Date(today);
  dinnerStart.setHours(19, 0, 0, 0);
  const dinnerEnd = new Date(today);
  dinnerEnd.setHours(19, 30, 0, 0);
  
  recommendations.push({
    id: 'meal-dinner',
    title: 'Dinner',
    start: dinnerStart,
    end: dinnerEnd,
    type: 'recommendation',
    priority: 4,
    flexible: true,
    category: 'meal',
  });

  return recommendations;
}

