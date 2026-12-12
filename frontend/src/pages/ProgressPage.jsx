import { useEffect, useState } from 'react';
import {
  Flame,
  Trophy,
  CalendarDays,
  CheckCheck,
  TrendingUp,
} from 'lucide-react';
import { progressAPI, getLocalDateString } from '../services/api';
import StatCard from '../components/StatCard';
import {
  WeeklyBarChart,
  MonthlyActivityGrid,
} from '../components/ProgressChart';

/**
 * Progress Page
 * Shows weekly progress, monthly progress, overall completion statistics,
 * habit streaks table, and category distribution.
 */
const ProgressPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await progressAPI.getStats(getLocalDateString());
        setStats(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load progress statistics.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, []);

  if (loading) {
    return (
      <div className="container page-wrapper">
        <div className="loading-box">
          <div className="spinner" />
          <p>Calculating your progress &amp; streaks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container page-wrapper">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const { overview, weekly, monthly, habitStreaks, categoryBreakdown } = stats;

  return (
    <div className="container page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress &amp; Analytics</h1>
          <p className="page-subtitle">
            Monitor your weekly consistency, monthly trends, and habit streaks.
          </p>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="stats-grid">
        <StatCard
          icon={TrendingUp}
          label="Weekly Completion"
          value={`${weekly.completionRate}%`}
          color="primary"
          subtext={`${weekly.totalCompletedSlots}/${weekly.totalScheduledSlots} completed`}
        />
        <StatCard
          icon={CalendarDays}
          label="Monthly Completion"
          value={`${monthly.completionRate}%`}
          color="blue"
          subtext={`${monthly.totalCompletedSlots}/${monthly.totalScheduledSlots} in 30 days`}
        />
        <StatCard
          icon={Flame}
          label="Best Active Streak"
          value={`${overview.bestCurrentStreak} days`}
          color="warning"
        />
        <StatCard
          icon={Trophy}
          label="All-Time Best Streak"
          value={`${overview.bestLongestStreak} days`}
          color="success"
          subtext={`${overview.totalCompletionsAllTime} total check-ins`}
        />
      </div>

      {/* Weekly & Monthly Charts */}
      <div className="progress-grid">
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.5rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                Weekly Progress (Last 7 Days)
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Daily completion percentage across your scheduled habits
              </p>
            </div>
            <span className="badge badge-primary">{weekly.completionRate}%</span>
          </div>
          <WeeklyBarChart dailyBreakdown={weekly.dailyBreakdown} />
        </div>

        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                Monthly Consistency (Last 30 Days)
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Each tile represents a day&apos;s completion percentage
              </p>
            </div>
            <span className="badge badge-blue">{monthly.completionRate}%</span>
          </div>
          <MonthlyActivityGrid dailyBreakdown={monthly.dailyBreakdown} />
        </div>
      </div>

      {/* Per-Habit Streaks Table */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <CheckCheck size={20} color="var(--primary)" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
            Habit Streaks &amp; 30-Day Consistency
          </h2>
        </div>

        {habitStreaks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>
            Add habits and complete them to see individual streak statistics.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Habit</th>
                  <th>Category</th>
                  <th>Frequency</th>
                  <th>Current Streak</th>
                  <th>Longest Streak</th>
                  <th>30-Day Rate</th>
                </tr>
              </thead>
              <tbody>
                {habitStreaks.map((h) => (
                  <tr key={h._id}>
                    <td style={{ fontWeight: 600 }}>{h.title}</td>
                    <td>
                      <span className="badge badge-primary">{h.category}</span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>
                      {h.frequency}
                    </td>
                    <td>
                      <span className="badge badge-warning">
                        <Flame size={12} /> {h.currentStreak} days
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success">
                        <Trophy size={12} /> {h.longestStreak} days
                      </span>
                    </td>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                        }}
                      >
                        <div
                          style={{
                            width: 80,
                            height: 8,
                            borderRadius: 99,
                            backgroundColor: 'var(--bg-subtle)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${h.monthlyRate}%`,
                              height: '100%',
                              background:
                                'linear-gradient(90deg, var(--primary), var(--secondary))',
                            }}
                          />
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                          {h.monthlyRate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      {categoryBreakdown.length > 0 && (
        <div className="card">
          <h2
            style={{
              fontSize: '1.15rem',
              fontWeight: 700,
              marginBottom: '1rem',
            }}
          >
            Habits by Category
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {categoryBreakdown.map((cat) => (
              <div
                key={cat.category}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontWeight: 700 }}>{cat.category}</div>
                <div
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-muted)',
                    marginTop: '0.2rem',
                  }}
                >
                  {cat.habitsCount} habit{cat.habitsCount > 1 ? 's' : ''} &bull;{' '}
                  {cat.completionsCount} check-ins
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressPage;
