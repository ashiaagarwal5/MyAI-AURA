import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import './Settings.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export default function Settings() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    timezone: '',
    workHoursStart: '',
    workHoursEnd: '',
    exercisePreference: '',
    hasPostOpMode: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        timezone: user.timezone || '',
        workHoursStart: user.workHoursStart || '',
        workHoursEnd: user.workHoursEnd || '',
        exercisePreference: user.exercisePreference || '',
        hasPostOpMode: user.hasPostOpMode || false,
      });
      setLoading(false);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await axios.put(`${API_URL}/users/me`, formData);
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading settings...</div>;
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form className="settings-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2>Profile</h2>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={user?.email || ''} disabled />
            <p className="help-text">Email cannot be changed</p>
          </div>
        </div>

        <div className="form-section">
          <h2>Preferences</h2>
          <div className="form-group">
            <label>Timezone</label>
            <select
              value={formData.timezone}
              onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
            >
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="Europe/London">London (GMT)</option>
              <option value="Europe/Paris">Paris (CET)</option>
              <option value="Asia/Tokyo">Tokyo (JST)</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Work Hours Start</label>
              <input
                type="time"
                value={formData.workHoursStart}
                onChange={(e) => setFormData({ ...formData, workHoursStart: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Work Hours End</label>
              <input
                type="time"
                value={formData.workHoursEnd}
                onChange={(e) => setFormData({ ...formData, workHoursEnd: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Exercise Preference</label>
            <select
              value={formData.exercisePreference}
              onChange={(e) => setFormData({ ...formData, exercisePreference: e.target.value })}
            >
              <option value="">No preference</option>
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>
        </div>

        <div className="form-section">
          <h2>Features</h2>
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.hasPostOpMode}
                onChange={(e) => setFormData({ ...formData, hasPostOpMode: e.target.checked })}
              />
              Enable Post-Operative Care Mode
            </label>
            <p className="help-text">
              Enable this if you are recovering from surgery and want post-operative care support
            </p>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

