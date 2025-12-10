// Canonical Health Data Normalization Service
// Converts disparate health sources into unified schema

export interface CanonicalHealthData {
  timestamp: Date;
  sleepDurationMin?: number;
  sleepEfficiency?: number;
  hrvMs?: number;
  restingHrBpm?: number;
  averageHrBpm?: number;
  steps?: number;
  activityMinutes?: number;
  stressLevel?: number;
  calories?: number;
  macros?: {
    protein?: number;
    carbs?: number;
    fats?: number;
  };
  source: string;
}

// Apple Health normalization (placeholder - would need actual API integration)
export function normalizeAppleHealth(data: any): CanonicalHealthData {
  return {
    timestamp: new Date(data.timestamp || Date.now()),
    sleepDurationMin: data.sleepDuration ? Math.round(data.sleepDuration / 60) : undefined,
    sleepEfficiency: data.sleepEfficiency,
    hrvMs: data.hrv,
    restingHrBpm: data.restingHeartRate,
    averageHrBpm: data.averageHeartRate,
    steps: data.stepCount,
    activityMinutes: data.activeMinutes,
    stressLevel: data.stressLevel,
    calories: data.activeEnergyBurned,
    macros: data.nutrition ? {
      protein: data.nutrition.protein,
      carbs: data.nutrition.carbs,
      fats: data.nutrition.fats,
    } : undefined,
    source: 'apple_health',
  };
}

// Google Fit normalization (placeholder)
export function normalizeGoogleFit(data: any): CanonicalHealthData {
  return {
    timestamp: new Date(data.startTimeNanos ? parseInt(data.startTimeNanos) / 1000000 : Date.now()),
    sleepDurationMin: data.sleepDuration ? Math.round(data.sleepDuration / 60) : undefined,
    sleepEfficiency: data.sleepEfficiency,
    hrvMs: data.hrv,
    restingHrBpm: data.restingHeartRate,
    averageHrBpm: data.averageHeartRate,
    steps: data.steps,
    activityMinutes: data.activityMinutes,
    stressLevel: data.stressLevel,
    calories: data.calories,
    source: 'google_fit',
  };
}

// Oura Ring normalization (placeholder)
export function normalizeOura(data: any): CanonicalHealthData {
  return {
    timestamp: new Date(data.timestamp || Date.now()),
    sleepDurationMin: data.sleep?.duration ? Math.round(data.sleep.duration / 60) : undefined,
    sleepEfficiency: data.sleep?.efficiency,
    hrvMs: data.hrv?.rmssd,
    restingHrBpm: data.heart_rate?.resting,
    averageHrBpm: data.heart_rate?.average,
    steps: data.activity?.steps,
    activityMinutes: data.activity?.active_time,
    stressLevel: data.stress?.score ? data.stress.score / 100 : undefined,
    source: 'oura',
  };
}

// Main normalization function
export function normalizeHealthData(data: any, source: string): CanonicalHealthData {
  switch (source) {
    case 'apple_health':
      return normalizeAppleHealth(data);
    case 'google_fit':
      return normalizeGoogleFit(data);
    case 'oura':
      return normalizeOura(data);
    default:
      throw new Error(`Unsupported health source: ${source}`);
  }
}

