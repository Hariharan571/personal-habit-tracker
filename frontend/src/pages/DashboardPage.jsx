import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ListChecks,
  CheckCircle2,
  Clock,
  TrendingUp,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { habitAPI, progressAPI, getLocalDateString } from '../services/api';
import StatCard from '../components/StatCard';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import ReminderBanner from '../components/ReminderBanner';
import { CompletionRing, WeeklyBarChart } from '../components/ProgressChart';
import Toast from '../components/Toast';

/**
 * Main Dashboard Page
 * Shows welcome header, summary metrics, visual reminders, today's habit checklist,
 * and a progress visualization panel.
 */
const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    totalHabits: 0,
    scheduledToday: 0,
    completedToday: 0,
    pendingToday: 0,
    completionPercentage: 0,
  });
  const [todayHabits, setTodayHabits] = useState([]);
  const [weeklyBreakdown, setWeeklyBreakdown] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadDashboardData = useCallback(async () => {
    try {
      const today = getLocalDateString();
      const [todayRes, progressRes] = await Promise.all([
        habitAPI.getToday(today),
        progressAPI.getStats(today),
      ]);
      setSummary(todayRes.data.summary);
      setTodayHabits(todayRes.data.habits);
      setWeeklyBreakdown(progressRes.data.weekly?.dailyBreakdown || []);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleToggleHabit = async (habitId) => {
    try {
      setTogglingId(habitId);
      const res = await habitAPI.toggleCompletion(habitId, getLocalDateString());
      showToast(res.data.message);
      await loadDashboardData();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to update habit status.',
        'error'
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateHabit = async (habitData) => {
    const res = await habitAPI.create(habitData);
    showToast(res.data.message || 'Habit added!');
    await loadDashboardData();
  };

  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (loading) {
    return (
      <div className="container page-wrapper">
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading your habit dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name || 'Friend'}!
          </h1>
          <p className="page-subtitle">{formattedToday}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/habits" className="btn btn-secondary">
            Manage All Habits
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={18} />
            Add Habit
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Visual Reminder Banner */}
      <ReminderBanner habits={todayHabits} />

      {/* Top KPI Cards */}
      <div className="stats-grid">
        <StatCard
          icon={ListChecks}
          label="Total Habits"
          value={summary.totalHabits}
          color="primary"
          subtext={`${summary.scheduledToday} scheduled today`}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Today"
          value={summary.completedToday}
          color="success"
        />
        <StatCard
          icon={Clock}
          label="Pending Today"
          value={summary.pendingToday}
          color="warning"
        />
        <StatCard
          icon={TrendingUp}
          label="Completion Rate"
          value={`${summary.completionPercentage}%`}
          color="blue"
        />
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Today's Habit Checklist */}
        <section>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
            }}
          >
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              Today&apos;s Habits ({todayHabits.length})
            </h2>
            <Link
              to="/habits"
              style={{
                color: 'var(--primary)',
                fontSize: '0.88rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {todayHabits.length === 0 ? (
            <div className="card empty-state">
              <ListChecks size={40} style={{ margin: '0 auto', opacity: 0.5 }} />
              <h3>No habits scheduled for today</h3>
              <p style={{ marginBottom: '1.1rem' }}>
                Create your first habit (e.g., Studying, Drinking Water, or
                Reading) to start tracking!
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalOpen(true)}
              >
                <Plus size={17} />
                Create Your First Habit
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {todayHabits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit}
                  onToggle={handleToggleHabit}
                  togglingId={togglingId}
                  showActions={false}
                />
              ))}
            </div>
          )}
        </section>

        {/* Progress Visualization Panel */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <h2
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                marginBottom: '1rem',
              }}
            >
              Daily Progress
            </h2>
            <CompletionRing
              percentage={summary.completionPercentage}
              label={`${summary.completedToday}/${summary.scheduledToday} done`}
            />
          </div>

          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.5rem',
              }}
            >
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                Last 7 Days
              </h2>
              <Link
                to="/progress"
                style={{
                  color: 'var(--primary)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                Full Report
              </Link>
            </div>
            <WeeklyBarChart dailyBreakdown={weeklyBreakdown} />
          </div>
        </aside>
      </div>

      <HabitFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateHabit}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export default DashboardPage;
