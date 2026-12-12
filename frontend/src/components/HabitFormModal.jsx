import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = [
  'Study',
  'Reading',
  'Health',
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity',
  'Other',
];

const WEEKDAYS = [
  { id: 0, label: 'Sun' },
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
];

/**
 * Modal form used for both creating a new habit and editing an existing habit.
 */
const HabitFormModal = ({ isOpen, onClose, onSave, initialHabit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Study');
  const [frequency, setFrequency] = useState('daily');
  const [scheduledDays, setScheduledDays] = useState([new Date().getDay()]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialHabit) {
      setTitle(initialHabit.title || '');
      setDescription(initialHabit.description || '');
      setCategory(initialHabit.category || 'Study');
      setFrequency(initialHabit.frequency || 'daily');
      setScheduledDays(
        initialHabit.scheduledDays && initialHabit.scheduledDays.length > 0
          ? initialHabit.scheduledDays
          : [new Date().getDay()]
      );
    } else {
      setTitle('');
      setDescription('');
      setCategory('Study');
      setFrequency('daily');
      setScheduledDays([new Date().getDay()]);
    }
    setError('');
  }, [initialHabit, isOpen]);

  if (!isOpen) return null;

  const toggleDay = (dayId) => {
    setScheduledDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || title.trim().length < 2) {
      setError('Please enter a habit title (at least 2 characters).');
      return;
    }

    if (frequency === 'weekly' && scheduledDays.length === 0) {
      setError('Please select at least one day for a weekly habit.');
      return;
    }

    try {
      setSubmitting(true);
      await onSave({
        title: title.trim(),
        description: description.trim(),
        category,
        frequency,
        scheduledDays:
          frequency === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : scheduledDays,
      });
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save habit. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialHabit ? 'Edit Habit' : 'Create New Habit'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="habit-title">
              Habit Title *
            </label>
            <input
              id="habit-title"
              type="text"
              className="form-control"
              placeholder="e.g., Drink 8 glasses of water"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="habit-desc">
              Short Description
            </label>
            <textarea
              id="habit-desc"
              className="form-control"
              rows={3}
              placeholder="Why does this habit matter to you?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.85rem',
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="habit-category">
                Category
              </label>
              <select
                id="habit-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="habit-frequency">
                Frequency
              </label>
              <select
                id="habit-frequency"
                className="form-control"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              >
                <option value="daily">Daily (Every day)</option>
                <option value="weekly">Weekly (Specific days)</option>
              </select>
            </div>
          </div>

          {frequency === 'weekly' && (
            <div className="form-group">
              <label className="form-label">Select Scheduled Days</label>
              <div className="weekday-pills">
                {WEEKDAYS.map((day) => {
                  const selected = scheduledDays.includes(day.id);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      className={`weekday-pill ${selected ? 'selected' : ''}`}
                      onClick={() => toggleDay(day.id)}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              marginTop: '1.25rem',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : initialHabit
                  ? 'Save Changes'
                  : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitFormModal;
