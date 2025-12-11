# Daily Schedule Generation Algorithm

## Overview

MyAI AURA generates personalized daily schedules by synthesizing multiple data sources and applying adaptive learning algorithms. The system creates optimized recommendations for exercise, meals, sleep, wake times, work tasks, and breaks based on your health metrics, calendar constraints, and historical preferences.

## Data Input Sources

### 1. Health Metrics
- **Sleep**: Duration, efficiency, stages (REM, deep, light)
- **Heart Rate Variability (HRV)**: Recovery indicator
- **Resting Heart Rate**: Baseline cardiovascular health
- **Activity Levels**: Steps, active minutes, calories burned
- **Stress Levels**: Derived from HRV, heart rate patterns
- **Period/Menstrual Cycle**: For cycle-aware scheduling (if applicable)
- **Medical Records**: Blood test results, procedure history

### 2. Calendar Constraints
- **Fixed Events**: Meetings, appointments, classes (Google Calendar, Outlook, Apple Calendar, Canvas)
- **Work Hours**: User-defined availability windows
- **Recurring Events**: Regular commitments

### 3. User Tasks
- **Work Tasks**: Projects, deadlines, priorities
- **Personal Tasks**: Errands, hobbies, self-care
- **Post-Operative Tasks**: Recovery protocol items (if applicable)

### 4. Historical Data
- **Feedback**: What worked/didn't work in past schedules
- **Adherence Patterns**: When user typically completes tasks
- **Preference Learning**: ML model learns optimal timing

## Algorithm Components

### Phase 1: Readiness Assessment

Calculate overall readiness score (0-1) from health metrics:

```
Readiness = (SleepScore × 0.3) + (HRVScore × 0.3) + (StressScore × 0.2) + (RecoveryScore × 0.2)
```

**Sleep Score** (0-1):
- Optimal: 7-9 hours (420-540 min) = 1.0
- 6-7 hours = 0.7
- <6 hours = linear scale down to 0.2
- >9 hours = 0.8
- Adjusted by efficiency (0-1)

**HRV Score** (0-1):
- Normalized to user's baseline
- Higher HRV = better recovery = higher score
- Typical range: 20-60ms, scaled appropriately

**Stress Score** (0-1):
- Inverted stress level (lower stress = higher score)
- Derived from HRV patterns, heart rate variability

**Recovery Score** (0-1):
- Post-operative: Based on days since surgery, pain levels
- General: Based on recent activity vs. rest balance

### Phase 2: Constraint Identification

Extract fixed constraints:
1. **Calendar Events**: Cannot be moved
2. **Sleep Window**: Must respect sleep schedule
3. **Work Hours**: User-defined availability
4. **Post-Op Restrictions**: Activity limitations (if applicable)
5. **Period Considerations**: Energy/mood patterns (if applicable)

### Phase 3: Task Prioritization

Score each task:
```
TaskScore = Priority × ReadinessFactor × AdherenceProbability × TimePreferenceMatch
```

Where:
- **Priority**: User-assigned (1-5)
- **ReadinessFactor**: How well user can perform task given current readiness
- **AdherenceProbability**: Historical likelihood of completing at this time (ML-learned)
- **TimePreferenceMatch**: Alignment with user's preferred times (ML-learned)

### Phase 4: Schedule Optimization

#### Exercise Scheduling
- **Timing**: Based on exercise preference (morning/afternoon/evening)
- **Intensity**: Adjusted by readiness
  - Low readiness (<0.5) → Light activity or rest
  - High readiness (>0.7) → Can handle intense workouts
- **Period Awareness**: Reduce intensity during menstrual phase if applicable
- **Recovery**: Ensure rest days after intense sessions

#### Meal Scheduling
- **Breakfast**: 7:00-9:00 AM (adjustable)
- **Lunch**: 12:00-1:30 PM
- **Dinner**: 6:00-8:00 PM
- **Snacks**: Between meals if activity level is high
- **Hydration**: Reminders every 2 hours during active periods

#### Sleep Scheduling
- **Bedtime**: Calculated from:
  - Target wake time (user preference or work schedule)
  - Required sleep duration (from health data or 8 hours default)
  - Sleep latency (15-30 min, learned from feedback)
- **Wake Time**: 
  - Aligned with work schedule
  - Optimized for sleep cycles (multiples of 90 min)
  - Adjusted by readiness (more sleep if low readiness)

#### Work Task Scheduling
- **High Cognitive Load**: Scheduled during peak energy (typically morning)
- **Low Cognitive Load**: Can be scheduled during lower energy periods
- **Deep Work**: 90-120 min blocks during peak focus times
- **Meetings**: Fit around work blocks, respect focus time

#### Break Scheduling
- **Frequency**: Every 90-120 min of focused work
- **Duration**: 10-15 min
- **Type**: 
  - Active breaks if sedentary
  - Rest breaks if high stress
  - Hydration reminders

### Phase 5: ML-Based Adaptation

The system learns from user feedback:

1. **Timing Optimization**: 
   - If user marks "worked" for exercise at 7 AM → increase probability for 7 AM
   - If user marks "didn't work" → decrease probability for that time

2. **Duration Learning**:
   - If user consistently completes tasks faster → adjust duration estimates
   - If user needs more time → increase buffer

3. **Sequence Learning**:
   - Learn optimal task ordering (e.g., exercise before work increases productivity)
   - Learn what combinations work well together

4. **Context Awareness**:
   - Different schedules for weekdays vs. weekends
   - Adapt to seasonal patterns
   - Learn from period cycle patterns (if applicable)

## Output Format

### Daily Schedule Structure

```json
{
  "date": "2025-01-15",
  "readiness": {
    "overall": 0.75,
    "energyLevel": "high",
    "stressLevel": "low",
    "factors": {
      "sleep": 0.85,
      "hrv": 0.70,
      "stress": 0.80,
      "recovery": 0.65
    }
  },
  "schedule": [
    {
      "id": "sleep-wake",
      "type": "sleep",
      "title": "Wake Up",
      "start": "2025-01-15T06:30:00Z",
      "end": "2025-01-15T06:45:00Z",
      "category": "sleep"
    },
    {
      "id": "exercise-1",
      "type": "exercise",
      "title": "Morning Run",
      "start": "2025-01-15T07:00:00Z",
      "end": "2025-01-15T07:30:00Z",
      "intensity": "moderate",
      "category": "exercise"
    },
    {
      "id": "meal-breakfast",
      "type": "meal",
      "title": "Breakfast",
      "start": "2025-01-15T08:00:00Z",
      "end": "2025-01-15T08:30:00Z",
      "category": "meal"
    },
    {
      "id": "work-1",
      "type": "task",
      "title": "Deep Work: Project Planning",
      "start": "2025-01-15T09:00:00Z",
      "end": "2025-01-15T10:30:00Z",
      "priority": 5,
      "category": "work"
    },
    {
      "id": "break-1",
      "type": "recommendation",
      "title": "Break & Hydration",
      "start": "2025-01-15T10:30:00Z",
      "end": "2025-01-15T10:45:00Z",
      "category": "break"
    }
    // ... more items
  ],
  "recommendations": {
    "exercise": "Moderate intensity recommended based on good recovery",
    "sleep": "Aim for 8 hours - bed by 10:30 PM",
    "nutrition": "High protein breakfast recommended after exercise",
    "stress": "Low stress detected - good day for focused work"
  }
}
```

## Continuous Learning

### Feedback Loop

1. **User Feedback**: User marks items as "worked" or "didn't work"
2. **Pattern Recognition**: ML model identifies patterns in successful schedules
3. **Model Update**: Retrain model with new feedback data
4. **Schedule Refinement**: Apply learned patterns to future schedules

### Metrics Tracked

- **Adherence Rate**: % of scheduled items completed
- **Timing Accuracy**: How close actual time was to scheduled time
- **User Satisfaction**: Rating scores (1-5)
- **Energy Alignment**: Whether tasks matched energy levels
- **Completion Success**: Whether tasks were completed successfully

## Edge Cases & Constraints

1. **Low Readiness**: Schedule lighter activities, more breaks, earlier bedtime
2. **High Stress**: Avoid high cognitive load, prioritize rest, suggest stress-reduction activities
3. **Post-Operative**: Strictly follow protocol, no conflicting activities
4. **Period/Menstrual Phase**: Adjust exercise intensity, allow more rest
5. **Travel/Time Zone Changes**: Adjust sleep schedule gradually
6. **Irregular Work Hours**: Adapt to shift patterns
7. **Medical Restrictions**: Honor activity limitations from medical records

## Future Enhancements

- **Predictive Modeling**: Forecast readiness days in advance
- **Social Calendar Integration**: Consider social events in scheduling
- **Weather Integration**: Adjust outdoor activities based on weather
- **Nutrition Planning**: Suggest meals based on activity and health goals
- **Medication Reminders**: Integrate with prescription schedules
- **Biometric Real-Time Updates**: Adjust schedule based on real-time HRV/stress

