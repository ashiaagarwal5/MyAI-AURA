import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Activity, Heart, Moon, TrendingUp } from 'lucide-react';
import './Health.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface HealthSnapshot {
  id: string;
  timestamp: string;
  sleepDurationMin?: number;
  sleepEfficiency?: number;
  hrvMs?: number;
  restingHrBpm?: number;
  averageHrBpm?: number;
  steps?: number;
  activityMinutes?: number;
  stressLevel?: number;
  calories?: number;
  source: string;
}

export default function Health() {
  const [snapshots, setSnapshots] = useState<HealthSnapshot[]>([]);
  const [latest, setLatest] = useState<HealthSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    sleepDurationMin: '',
    sleepEfficiency: '',
    hrvMs: '',
    restingHrBpm: '',
    steps: '',
    stressLevel: '',
    source: 'manual' as const,
  });

  useEffect(() => {
    fetchHealthData();
  }, []);

  const fetchHealthData = async () => {
    try {
      const [snapshotsRes, latestRes] = await Promise.all([
        axios.get(`${API_URL}/health/snapshots?limit=30`),
        axios.get(`${API_URL}/health/latest`).catch(() => ({ data: null })),
      ]);
      setSnapshots(snapshotsRes.data);
      setLatest(latestRes.data);
    } catch (err) {
      console.error('Failed to fetch health data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        source: formData.source,
      };
      if (formData.sleepDurationMin) payload.sleepDurationMin = parseInt(formData.sleepDurationMin);
      if (formData.sleepEfficiency) payload.sleepEfficiency = parseFloat(formData.sleepEfficiency);
      if (formData.hrvMs) payload.hrvMs = parseInt(formData.hrvMs);
      if (formData.restingHrBpm) payload.restingHrBpm = parseInt(formData.restingHrBpm);
      if (formData.steps) payload.steps = parseInt(formData.steps);
      if (formData.stressLevel) payload.stressLevel = parseFloat(formData.stressLevel);

      await axios.post(`${API_URL}/health/snapshots`, payload);
      setShowForm(false);
      setFormData({
        sleepDurationMin: '',
        sleepEfficiency: '',
        hrvMs: '',
        restingHrBpm: '',
        steps: '',
        stressLevel: '',
        source: 'manual',
      });
      fetchHealthData();
    } catch (err) {
      console.error('Failed to create health snapshot:', err);
    }
  };

  if (loading) {
    return <div className="loading">Loading health data...</div>;
  }

  return (
    <div className="health-page">
      <div className="page-header">
        <h1>Health Data</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          Add Manual Entry
        </button>
      </div>

      {latest && (
        <div className="health-overview">
          <h2>Latest Metrics</h2>
          <div className="metrics-grid">
            {latest.sleepDurationMin && (
              <div className="metric-card">
                <Moon size={24} />
                <div>
                  <h3>{Math.round(latest.sleepDurationMin / 60)}h {latest.sleepDurationMin % 60}m</h3>
                  <p>Sleep Duration</p>
                </div>
              </div>
            )}
            {latest.sleepEfficiency && (
              <div className="metric-card">
                <Moon size={24} />
                <div>
                  <h3>{Math.round(latest.sleepEfficiency * 100)}%</h3>
                  <p>Sleep Efficiency</p>
                </div>
              </div>
            )}
            {latest.hrvMs && (
              <div className="metric-card">
                <Heart size={24} />
                <div>
                  <h3>{latest.hrvMs}ms</h3>
                  <p>HRV</p>
                </div>
              </div>
            )}
            {latest.restingHrBpm && (
              <div className="metric-card">
                <Heart size={24} />
                <div>
                  <h3>{latest.restingHrBpm} bpm</h3>
                  <p>Resting HR</p>
                </div>
              </div>
            )}
            {latest.steps && (
              <div className="metric-card">
                <Activity size={24} />
                <div>
                  <h3>{latest.steps.toLocaleString()}</h3>
                  <p>Steps</p>
                </div>
              </div>
            )}
            {latest.stressLevel !== undefined && (
              <div className="metric-card">
                <TrendingUp size={24} />
                <div>
                  <h3>{Math.round(latest.stressLevel * 100)}%</h3>
                  <p>Stress Level</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <form className="health-form" onSubmit={handleSubmit}>
          <h2>Manual Health Entry</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Sleep Duration (minutes)</label>
              <input
                type="number"
                value={formData.sleepDurationMin}
                onChange={(e) => setFormData({ ...formData, sleepDurationMin: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Sleep Efficiency (0-1)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={formData.sleepEfficiency}
                onChange={(e) => setFormData({ ...formData, sleepEfficiency: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>HRV (ms)</label>
              <input
                type="number"
                value={formData.hrvMs}
                onChange={(e) => setFormData({ ...formData, hrvMs: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Resting HR (bpm)</label>
              <input
                type="number"
                value={formData.restingHrBpm}
                onChange={(e) => setFormData({ ...formData, restingHrBpm: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Steps</label>
              <input
                type="number"
                value={formData.steps}
                onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Stress Level (0-1)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={formData.stressLevel}
                onChange={(e) => setFormData({ ...formData, stressLevel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">Save Entry</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="history-section">
        <h2>History</h2>
        {snapshots.length === 0 ? (
          <p className="empty-state">No health data recorded yet</p>
        ) : (
          <div className="snapshots-list">
            {snapshots.map((snapshot) => (
              <div key={snapshot.id} className="snapshot-card">
                <div className="snapshot-header">
                  <span className="date">
                    {format(new Date(snapshot.timestamp), 'MMM d, yyyy h:mm a')}
                  </span>
                  <span className="source">{snapshot.source}</span>
                </div>
                <div className="snapshot-metrics">
                  {snapshot.sleepDurationMin && (
                    <span>Sleep: {Math.round(snapshot.sleepDurationMin / 60)}h</span>
                  )}
                  {snapshot.hrvMs && <span>HRV: {snapshot.hrvMs}ms</span>}
                  {snapshot.restingHrBpm && <span>HR: {snapshot.restingHrBpm}bpm</span>}
                  {snapshot.steps && <span>Steps: {snapshot.steps}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

