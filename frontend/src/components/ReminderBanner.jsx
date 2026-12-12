import { Bell, PartyPopper } from 'lucide-react';

/**
 * Displays visual reminders for incomplete habits scheduled today,
 * or a celebration banner when all habits for today are done.
 */
const ReminderBanner = ({ habits = [] }) => {
  if (habits.length === 0) {
    return null;
  }

  const pending = habits.filter((h) => !h.completedToday);

  if (pending.length === 0) {
    return (
      <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
        <PartyPopper size={20} style={{ flexShrink: 0 }} />
        <div>
          <strong>All caught up for today!</strong> You completed all{' '}
          {habits.length} scheduled habit{habits.length > 1 ? 's' : ''}. Keep
          your streak going tomorrow!
        </div>
      </div>
    );
  }

  const previewNames = pending
    .slice(0, 3)
    .map((h) => h.title)
    .join(', ');
  const extraCount = pending.length > 3 ? ` +${pending.length - 3} more` : '';

  return (
    <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
      <Bell size={20} style={{ flexShrink: 0 }} />
      <div>
        <strong>
          Daily Reminder — {pending.length} habit
          {pending.length > 1 ? 's' : ''} remaining today:
        </strong>{' '}
        {previewNames}
        {extraCount}. Complete them before the day ends to protect your streaks!
      </div>
    </div>
  );
};

export default ReminderBanner;
