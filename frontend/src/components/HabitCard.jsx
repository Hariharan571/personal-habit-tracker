import { Check, Flame, Trophy, Edit2, Trash2, Calendar } from 'lucide-react';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Displays a single habit with category, frequency, streak badges,
 * completion toggle button, and optional edit/delete buttons.
 */
const HabitCard = ({
  habit,
  onToggle,
  onEdit,
  onDelete,
  togglingId,
  showActions = true,
}) => {
  const isBusy = togglingId === habit._id;

  const scheduleLabel =
    habit.frequency === 'daily'
      ? 'Daily'
      : `Weekly (${(habit.scheduledDays || [])
          .map((d) => DAY_NAMES[d])
          .join(', ')})`;

  return (
    <div
      className={`card habit-card card-hover ${
        habit.completedToday ? 'completed' : ''
      }`}
    >
      <div>
        <div className="habit-top">
          <div>
            <h3
              className={`habit-title ${habit.completedToday ? 'done' : ''}`}
            >
              {habit.title}
            </h3>
            {habit.description && (
              <p className="habit-desc">{habit.description}</p>
            )}
          </div>

          {showActions && (
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {onEdit && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onEdit(habit)}
                  title="Edit habit"
                  aria-label={`Edit ${habit.title}`}
                >
                  <Edit2 size={15} />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onDelete(habit)}
                  title="Delete habit"
                  aria-label={`Delete ${habit.title}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="habit-meta" style={{ marginTop: '0.85rem' }}>
          <span className="badge badge-primary">{habit.category}</span>
          <span className="badge badge-blue">
            <Calendar size={12} />
            {scheduleLabel}
          </span>
          <span className="badge badge-warning">
            <Flame size={12} />
            {habit.currentStreak}d streak
          </span>
          <span className="badge badge-success">
            <Trophy size={12} />
            Best: {habit.longestStreak}d
          </span>
        </div>
      </div>

      <div className="habit-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {habit.totalCompletions || 0} total check-ins
        </span>

        <button
          type="button"
          className={`check-btn ${habit.completedToday ? 'is-done' : ''}`}
          onClick={() => onToggle(habit._id)}
          disabled={isBusy}
        >
          <Check size={16} />
          {isBusy
            ? 'Saving...'
            : habit.completedToday
              ? 'Completed'
              : 'Mark Complete'}
        </button>
      </div>
    </div>
  );
};

export default HabitCard;
