import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Calendar, Activity, Heart, TrendingUp, AlertCircle, Moon, Zap, Clock } from 'lucide-react';
import './Dashboard.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface DailyPlan {
  date: string;
  items: Array<{
    id: string;
    title: string;
    start: string;
    end: string;
    type: string;
    priority: number;
    category?: string;
  }>;
  readiness: {
    overallReadiness: number;
    energyLevel: string;
    stressLevel: string;
    factors: {
      sleepScore: number;
      hrvScore: number;
      stressScore: number;
      recoveryScore: number;
    };
    recommendations: {
      avoidHighIntensity: boolean;
      suggestMoreBreaks: boolean;
      lighterCognitiveLoad: boolean;
      recoveryMode: boolean;
    };
  };
  metadata: {
    totalTasks: number;
    totalEvents: number;
    recommendations: number;
  };
}

interface HealthSummary {
  latest?: {
    sleepDurationMin?: number;
    sleepEfficiency?: number;
    hrvMs?: number;
    restingHrBpm?: number;
    steps?: number;
    stressLevel?: number;
  };
  trends?: {
    sleepAvg?: number;
    hrvAvg?: number;
    stepsAvg?: number;
  };
}

type TabType = 'overview' | 'schedule' | 'health' | 'insights';

export default function Dashboard() {
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [healthSummary, setHealthSummary] = useState<HealthSummary>({});
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [planRes, healthRes] = await Promise.all([
        axios.get(`${API_URL}/schedule/daily`),
        axios.get(`${API_URL}/health/latest`).catch(() => ({ data: null })),
      ]);
      setPlan(planRes.data);
      
      if (healthRes.data) {
        setHealthSummary({ latest: healthRes.data });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading your daily plan...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!plan) {
    return <div className="error">No plan available</div>;
  }

  const readinessPercentage = Math.round(plan.readiness.overallReadiness * 100);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Today's Plan</h1>
        <p className="date">{format(new Date(plan.date), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          Schedule
        </button>
        <button
          className={`tab ${activeTab === 'health' ? 'active' : ''}`}
          onClick={() => setActiveTab('health')}
        >
          Health
        </button>
        <button
          className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          Insights
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <OverviewTab plan={plan} healthSummary={healthSummary} />
        )}
        {activeTab === 'schedule' && (
          <ScheduleTab plan={plan} />
        )}
        {activeTab === 'health' && (
          <HealthTab healthSummary={healthSummary} readiness={plan.readiness} />
        )}
        {activeTab === 'insights' && (
          <InsightsTab plan={plan} />
        )}
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ plan, healthSummary }: { plan: DailyPlan; healthSummary: HealthSummary }) {
  const readinessPercentage = Math.round(plan.readiness.overallReadiness * 100);

  return (
    <>
      <div className="readiness-card">
        <div className="readiness-header">
          <h2>Your Readiness</h2>
          <div className="readiness-score">
            <span className="score-value">{readinessPercentage}%</span>
            <span className="score-label">Ready</span>
          </div>
        </div>
        
        <div className="readiness-factors">
          <div className="factor">
            <span className="factor-label">Energy</span>
            <span className={`factor-value ${plan.readiness.energyLevel}`}>
              {plan.readiness.energyLevel}
            </span>
          </div>
          <div className="factor">
            <span className="factor-label">Stress</span>
            <span className={`factor-value ${plan.readiness.stressLevel}`}>
              {plan.readiness.stressLevel}
            </span>
          </div>
        </div>

        {plan.readiness.recommendations.recoveryMode && (
          <div className="alert recovery-alert">
            <AlertCircle size={16} />
            <span>Recovery mode active - take it easy today</span>
          </div>
        )}

        {plan.readiness.recommendations.suggestMoreBreaks && (
          <div className="alert break-alert">
            <AlertCircle size={16} />
            <span>More breaks recommended today</span>
          </div>
        )}
      </div>

      <div className="health-summary-grid">
        {healthSummary.latest?.sleepDurationMin && (
          <div className="health-summary-card">
            <Moon size={24} />
            <div>
              <h3>{Math.round(healthSummary.latest.sleepDurationMin / 60)}h {healthSummary.latest.sleepDurationMin % 60}m</h3>
              <p>Sleep Last Night</p>
              {healthSummary.latest.sleepEfficiency && (
                <span className="efficiency">{Math.round(healthSummary.latest.sleepEfficiency * 100)}% efficiency</span>
              )}
            </div>
          </div>
        )}

        {healthSummary.latest?.hrvMs && (
          <div className="health-summary-card">
            <Heart size={24} />
            <div>
              <h3>{healthSummary.latest.hrvMs}ms</h3>
              <p>HRV</p>
            </div>
          </div>
        )}

        {healthSummary.latest?.restingHrBpm && (
          <div className="health-summary-card">
            <Activity size={24} />
            <div>
              <h3>{healthSummary.latest.restingHrBpm} bpm</h3>
              <p>Resting HR</p>
            </div>
          </div>
        )}

        {healthSummary.latest?.steps && (
          <div className="health-summary-card">
            <TrendingUp size={24} />
            <div>
              <h3>{healthSummary.latest.steps.toLocaleString()}</h3>
              <p>Steps Today</p>
            </div>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Activity size={24} />
          <div>
            <h3>{plan.metadata.totalTasks}</h3>
            <p>Tasks</p>
          </div>
        </div>
        <div className="stat-card">
          <Calendar size={24} />
          <div>
            <h3>{plan.metadata.totalEvents}</h3>
            <p>Events</p>
          </div>
        </div>
        <div className="stat-card">
          <Heart size={24} />
          <div>
            <h3>{plan.metadata.recommendations}</h3>
            <p>Recommendations</p>
          </div>
        </div>
      </div>
    </>
  );
}

// Schedule Tab Component
function ScheduleTab({ plan }: { plan: DailyPlan }) {
  return (
    <div className="schedule-section">
      <h2>Today's Schedule</h2>
      <div className="schedule-list">
        {plan.items.map((item) => {
          const startTime = format(new Date(item.start), 'h:mm a');
          const endTime = format(new Date(item.end), 'h:mm a');
          
          return (
            <ScheduleItem key={item.id} item={item} startTime={startTime} endTime={endTime} />
          );
        })}
      </div>
    </div>
  );
}

// Schedule Item with Feedback
function ScheduleItem({ item, startTime, endTime }: { item: any; startTime: string; endTime: string }) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState({ worked: false, rating: 3 });

  const handleFeedback = async (worked: boolean) => {
    try {
      await axios.post(`${API_URL}/feedback`, {
        taskId: item.id,
        rating: feedback.rating,
        feedbackType: 'schedule_item',
      });
      
      await axios.post(`${API_URL}/ml/feedback`, {
        scheduleItemId: item.id,
        itemType: item.category || item.type,
        worked,
        rating: feedback.rating,
      });
      
      setShowFeedback(false);
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    }
  };

  return (
    <div className={`schedule-item ${item.type} ${item.category || ''}`}>
      <div className="schedule-time">
        {startTime} - {endTime}
      </div>
      <div className="schedule-content">
        <h3>{item.title}</h3>
        <div className="schedule-meta">
          <span className={`type-badge ${item.type}`}>{item.type}</span>
          {item.category && (
            <span className="category-badge">{item.category}</span>
          )}
          {item.priority && (
            <span className="priority-badge">Priority: {item.priority}</span>
          )}
        </div>
      </div>
      <div className="schedule-actions">
        {!showFeedback ? (
          <button className="feedback-btn" onClick={() => setShowFeedback(true)}>
            Feedback
          </button>
        ) : (
          <div className="feedback-panel">
            <div className="feedback-options">
              <button
                className={`feedback-option ${feedback.worked ? 'active' : ''}`}
                onClick={() => setFeedback({ ...feedback, worked: true })}
              >
                ✓ Worked
              </button>
              <button
                className={`feedback-option ${!feedback.worked ? 'active' : ''}`}
                onClick={() => setFeedback({ ...feedback, worked: false })}
              >
                ✗ Didn't Work
              </button>
            </div>
            <div className="rating-selector">
              <label>Rating:</label>
              <select
                value={feedback.rating}
                onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
              >
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="feedback-actions">
              <button className="btn-primary" onClick={() => handleFeedback(feedback.worked)}>
                Submit
              </button>
              <button className="btn-secondary" onClick={() => setShowFeedback(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Health Tab Component
function HealthTab({ healthSummary, readiness }: { healthSummary: HealthSummary; readiness: any }) {
  return (
    <div className="health-tab">
      <h2>Health Summary</h2>
      
      <div className="health-metrics">
        <div className="metric-card-large">
          <h3>Sleep Quality</h3>
          {healthSummary.latest?.sleepDurationMin ? (
            <>
              <div className="metric-value">
                {Math.round(healthSummary.latest.sleepDurationMin / 60)}h {healthSummary.latest.sleepDurationMin % 60}m
              </div>
              {healthSummary.latest.sleepEfficiency && (
                <div className="metric-detail">
                  {Math.round(healthSummary.latest.sleepEfficiency * 100)}% efficiency
                </div>
              )}
            </>
          ) : (
            <p className="no-data">No sleep data available</p>
          )}
        </div>

        <div className="metric-card-large">
          <h3>Recovery Metrics</h3>
          <div className="metrics-row">
            {healthSummary.latest?.hrvMs && (
              <div>
                <span className="metric-label">HRV</span>
                <span className="metric-value-small">{healthSummary.latest.hrvMs}ms</span>
              </div>
            )}
            {healthSummary.latest?.restingHrBpm && (
              <div>
                <span className="metric-label">Resting HR</span>
                <span className="metric-value-small">{healthSummary.latest.restingHrBpm} bpm</span>
              </div>
            )}
          </div>
        </div>

        <div className="metric-card-large">
          <h3>Activity</h3>
          {healthSummary.latest?.steps ? (
            <div className="metric-value">{healthSummary.latest.steps.toLocaleString()} steps</div>
          ) : (
            <p className="no-data">No activity data available</p>
          )}
        </div>
      </div>

      <div className="readiness-breakdown">
        <h3>Readiness Breakdown</h3>
        <div className="breakdown-factors">
          <div className="breakdown-item">
            <span>Sleep Score</span>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${readiness.factors.sleepScore * 100}%` }}
              />
            </div>
            <span>{Math.round(readiness.factors.sleepScore * 100)}%</span>
          </div>
          <div className="breakdown-item">
            <span>HRV Score</span>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${readiness.factors.hrvScore * 100}%` }}
              />
            </div>
            <span>{Math.round(readiness.factors.hrvScore * 100)}%</span>
          </div>
          <div className="breakdown-item">
            <span>Stress Score</span>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${readiness.factors.stressScore * 100}%` }}
              />
            </div>
            <span>{Math.round(readiness.factors.stressScore * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Insights Tab Component
function InsightsTab({ plan }: { plan: DailyPlan }) {
  return (
    <div className="insights-tab">
      <h2>Today's Insights</h2>
      
      <div className="insights-grid">
        <div className="insight-card">
          <Zap size={24} />
          <h3>Energy Level</h3>
          <p className="insight-text">
            Your energy is <strong>{plan.readiness.energyLevel}</strong> today.
            {plan.readiness.energyLevel === 'high' && ' Perfect for tackling important tasks!'}
            {plan.readiness.energyLevel === 'medium' && ' Good day for balanced activities.'}
            {plan.readiness.energyLevel === 'low' && ' Consider lighter activities and more rest.'}
          </p>
        </div>

        <div className="insight-card">
          <Clock size={24} />
          <h3>Optimal Work Times</h3>
          <p className="insight-text">
            Based on your readiness, focus on high-priority work during your peak energy hours.
          </p>
        </div>

        {plan.readiness.recommendations.avoidHighIntensity && (
          <div className="insight-card warning">
            <AlertCircle size={24} />
            <h3>Exercise Recommendation</h3>
            <p className="insight-text">
              Consider lighter exercise today. Your body needs recovery time.
            </p>
          </div>
        )}

        {plan.readiness.recommendations.suggestMoreBreaks && (
          <div className="insight-card">
            <Heart size={24} />
            <h3>Break Schedule</h3>
            <p className="insight-text">
              More frequent breaks are recommended to manage stress and maintain focus.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
