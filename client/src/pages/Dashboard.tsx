import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Calendar, Activity, Heart, TrendingUp, AlertCircle } from 'lucide-react';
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

export default function Dashboard() {
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDailyPlan();
  }, []);

  const fetchDailyPlan = async () => {
    try {
      const response = await axios.get(`${API_URL}/schedule/daily`);
      setPlan(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load daily plan');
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

      <div className="schedule-section">
        <h2>Schedule</h2>
        <div className="schedule-list">
          {plan.items.map((item) => {
            const startTime = format(new Date(item.start), 'h:mm a');
            const endTime = format(new Date(item.end), 'h:mm a');
            
            return (
              <div key={item.id} className={`schedule-item ${item.type} ${item.category || ''}`}>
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
                    <span className="priority-badge">Priority: {item.priority}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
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
    </div>
  );
}

