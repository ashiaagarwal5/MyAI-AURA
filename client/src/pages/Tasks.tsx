import { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Plus, Check, X } from 'lucide-react';
import './Tasks.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

interface Task {
  id: string;
  title: string;
  description?: string;
  durationMin: number;
  flexible: boolean;
  priority: number;
  category?: string;
  scheduledStart?: string;
  completed: boolean;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    durationMin: 60,
    flexible: true,
    priority: 3,
    category: '',
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks`);
      setTasks(response.data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/tasks`, formData);
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        durationMin: 60,
        flexible: true,
        priority: 3,
        category: '',
      });
      fetchTasks();
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await axios.patch(`${API_URL}/tasks/${id}/complete`);
      fetchTasks();
    } catch (err) {
      console.error('Failed to complete task:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  const incompleteTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Add Task
        </button>
      </div>

      {showForm && (
        <form className="task-form" onSubmit={handleSubmit}>
          <h2>New Task</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                value={formData.durationMin}
                onChange={(e) => setFormData({ ...formData, durationMin: parseInt(e.target.value) })}
                min="1"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Priority (1-5)</label>
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                min="1"
                max="5"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="">None</option>
                <option value="work">Work</option>
                <option value="exercise">Exercise</option>
                <option value="meal">Meal</option>
                <option value="break">Break</option>
                <option value="post_op">Post-Op</option>
              </select>
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.flexible}
                  onChange={(e) => setFormData({ ...formData, flexible: e.target.checked })}
                />
                Flexible
              </label>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">Create Task</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="tasks-section">
        <h2>Active Tasks ({incompleteTasks.length})</h2>
        {incompleteTasks.length === 0 ? (
          <p className="empty-state">No active tasks</p>
        ) : (
          <div className="tasks-list">
            {incompleteTasks.map((task) => (
              <div key={task.id} className={`task-card priority-${task.priority}`}>
                <div className="task-content">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <div className="task-meta">
                    <span className="duration">{task.durationMin} min</span>
                    {task.category && <span className="category">{task.category}</span>}
                    {task.scheduledStart && (
                      <span className="scheduled">
                        {format(new Date(task.scheduledStart), 'h:mm a')}
                      </span>
                    )}
                    <span className={`flexible ${task.flexible ? 'yes' : 'no'}`}>
                      {task.flexible ? 'Flexible' : 'Fixed'}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button
                    className="btn-icon"
                    onClick={() => handleComplete(task.id)}
                    title="Complete"
                  >
                    <Check size={20} />
                  </button>
                  <button
                    className="btn-icon danger"
                    onClick={() => handleDelete(task.id)}
                    title="Delete"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="tasks-section">
          <h2>Completed ({completedTasks.length})</h2>
          <div className="tasks-list">
            {completedTasks.map((task) => (
              <div key={task.id} className="task-card completed">
                <div className="task-content">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

