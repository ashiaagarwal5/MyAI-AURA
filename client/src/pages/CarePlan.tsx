import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Plus, Check, AlertCircle } from 'lucide-react';
import './CarePlan.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface CarePlan {
  id: string;
  surgeryType: string;
  surgeryDate: string;
  recoveryDurationWeeks: number;
  isActive: boolean;
  carePlanTasks: CarePlanTask[];
}

interface CarePlanTask {
  id: string;
  day: number;
  task: string;
  description?: string;
  required: boolean;
  completed: boolean;
}

interface SymptomLog {
  id: string;
  date: string;
  painScore?: number;
  painType?: string;
  temperatureC?: number;
  woundConcerns: boolean;
  medicationTaken?: boolean;
  notes?: string;
}

export default function CarePlan() {
  const [carePlan, setCarePlan] = useState<CarePlan | null>(null);
  const [symptoms, setSymptoms] = useState<SymptomLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [showSymptomForm, setShowSymptomForm] = useState(false);
  const [symptomFormData, setSymptomFormData] = useState({
    painScore: '',
    painType: '',
    painLocation: '',
    temperatureC: '',
    woundConcerns: false,
    medicationTaken: false,
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [planRes, symptomsRes] = await Promise.all([
        axios.get(`${API_URL}/care-plan`).catch(() => ({ data: null })),
        axios.get(`${API_URL}/care-plan/symptoms`).catch(() => ({ data: [] })),
      ]);
      setCarePlan(planRes.data);
      setSymptoms(symptomsRes.data || []);
    } catch (err) {
      console.error('Failed to fetch care plan data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSymptomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        woundConcerns: symptomFormData.woundConcerns,
        medicationTaken: symptomFormData.medicationTaken,
      };
      if (symptomFormData.painScore) payload.painScore = parseInt(symptomFormData.painScore);
      if (symptomFormData.painType) payload.painType = symptomFormData.painType;
      if (symptomFormData.painLocation) payload.painLocation = symptomFormData.painLocation;
      if (symptomFormData.temperatureC) payload.temperatureC = parseFloat(symptomFormData.temperatureC);
      if (symptomFormData.notes) payload.notes = symptomFormData.notes;

      const response = await axios.post(`${API_URL}/care-plan/symptoms`, payload);
      
      if (response.data.escalation) {
        alert(`⚠️ ${response.data.escalation.message}`);
      }

      setShowSymptomForm(false);
      setSymptomFormData({
        painScore: '',
        painType: '',
        painLocation: '',
        temperatureC: '',
        woundConcerns: false,
        medicationTaken: false,
        notes: '',
      });
      fetchData();
    } catch (err) {
      console.error('Failed to log symptom:', err);
    }
  };

  const handleCompleteTask = async (id: string) => {
    try {
      await axios.patch(`${API_URL}/care-plan/tasks/${id}/complete`);
      fetchData();
    } catch (err) {
      console.error('Failed to complete task:', err);
    }
  };

  if (loading) {
    return <div className="loading">Loading care plan...</div>;
  }

  if (!carePlan) {
    return (
      <div className="care-plan-page">
        <div className="page-header">
          <h1>Post-Operative Care Plan</h1>
        </div>
        <div className="empty-state-card">
          <p>No active care plan found.</p>
          <p className="text-light">Contact your healthcare provider to set up a care plan.</p>
        </div>
      </div>
    );
  }

  const daysSinceSurgery = Math.floor(
    (Date.now() - new Date(carePlan.surgeryDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  const todayTasks = carePlan.carePlanTasks.filter(t => t.day === daysSinceSurgery);

  return (
    <div className="care-plan-page">
      <div className="page-header">
        <h1>Post-Operative Care Plan</h1>
        <button className="btn-primary" onClick={() => setShowSymptomForm(!showSymptomForm)}>
          <Plus size={20} />
          Log Symptom
        </button>
      </div>

      <div className="care-plan-overview">
        <div className="overview-card">
          <h2>{carePlan.surgeryType}</h2>
          <p>Surgery Date: {format(new Date(carePlan.surgeryDate), 'MMMM d, yyyy')}</p>
          <p>Day {daysSinceSurgery} of {carePlan.recoveryDurationWeeks * 7} days</p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, (daysSinceSurgery / (carePlan.recoveryDurationWeeks * 7)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {showSymptomForm && (
        <form className="symptom-form" onSubmit={handleSymptomSubmit}>
          <h2>Log Symptom</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Pain Score (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={symptomFormData.painScore}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, painScore: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Temperature (°C)</label>
              <input
                type="number"
                step="0.1"
                value={symptomFormData.temperatureC}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, temperatureC: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Pain Type</label>
              <input
                type="text"
                value={symptomFormData.painType}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, painType: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Pain Location</label>
              <input
                type="text"
                value={symptomFormData.painLocation}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, painLocation: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={symptomFormData.woundConcerns}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, woundConcerns: e.target.checked })}
              />
              Wound Concerns
            </label>
          </div>
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={symptomFormData.medicationTaken}
                onChange={(e) => setSymptomFormData({ ...symptomFormData, medicationTaken: e.target.checked })}
              />
              Medication Taken
            </label>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={symptomFormData.notes}
              onChange={(e) => setSymptomFormData({ ...symptomFormData, notes: e.target.value })}
              rows={3}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">Log Symptom</button>
            <button type="button" className="btn-secondary" onClick={() => setShowSymptomForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="tasks-section">
        <h2>Today's Care Plan Tasks</h2>
        {todayTasks.length === 0 ? (
          <p className="empty-state">No tasks scheduled for today</p>
        ) : (
          <div className="tasks-list">
            {todayTasks.map((task) => (
              <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                <div className="task-content">
                  <h3>{task.task}</h3>
                  {task.description && <p>{task.description}</p>}
                  {task.required && <span className="required-badge">Required</span>}
                </div>
                {!task.completed && (
                  <button
                    className="btn-icon"
                    onClick={() => handleCompleteTask(task.id)}
                    title="Complete"
                  >
                    <Check size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {symptoms.length > 0 && (
        <div className="symptoms-section">
          <h2>Recent Symptom Logs</h2>
          <div className="symptoms-list">
            {symptoms.slice(0, 10).map((symptom) => (
              <div key={symptom.id} className="symptom-card">
                <div className="symptom-header">
                  <span className="date">{format(new Date(symptom.date), 'MMM d, yyyy')}</span>
                  {symptom.painScore && (
                    <span className={`pain-score ${symptom.painScore >= 8 ? 'high' : symptom.painScore >= 5 ? 'medium' : 'low'}`}>
                      Pain: {symptom.painScore}/10
                    </span>
                  )}
                </div>
                <div className="symptom-details">
                  {symptom.temperatureC && <span>Temp: {symptom.temperatureC}°C</span>}
                  {symptom.woundConcerns && (
                    <span className="alert-badge">
                      <AlertCircle size={14} />
                      Wound Concerns
                    </span>
                  )}
                </div>
                {symptom.notes && <p className="notes">{symptom.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

