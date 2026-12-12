import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Flame,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  Droplets,
  Dumbbell,
  Code2,
  Brain,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: CheckCircle2,
    title: 'Daily Habit Tracking',
    description:
      'View habits scheduled for today and mark them complete in one click with duplicate-safe date records.',
  },
  {
    icon: Flame,
    title: 'Automatic Streak Counter',
    description:
      'Stay motivated by tracking your current consecutive days and all-time longest streak for every habit.',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    description:
      'Visualize weekly completion rates, 30-day consistency heatmaps, and per-habit statistics.',
  },
  {
    icon: ShieldCheck,
    title: 'Private & Secure',
    description:
      'Protected with bcrypt password hashing and JWT authentication so only you can access your habits.',
  },
];

const SAMPLE_HABITS = [
  { icon: BookOpen, label: 'Studying & Reading' },
  { icon: Droplets, label: 'Drinking Water' },
  { icon: Dumbbell, label: 'Daily Exercise' },
  { icon: Code2, label: 'Learning Programming' },
  { icon: Brain, label: 'Meditation' },
];

/**
 * Public Landing Page introducing Personal Habit Tracker.
 */
const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-badge">
            <Sparkles size={15} />
            Personal Habit Tracker
          </div>

          <h1 className="hero-title">
            Build Better Habits,{' '}
            <span className="hero-gradient">One Day at a Time.</span>
          </h1>

          <p className="hero-subtitle">
            A clean, distraction-free productivity dashboard to create daily or
            weekly habits, track your daily completions, monitor streaks, and
            visualize your consistency over time.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to My Dashboard
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Login to Account
                </Link>
              </>
            )}
          </div>

          {/* Sample Habit Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.65rem',
              marginTop: '2.5rem',
            }}
          >
            {SAMPLE_HABITS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="badge badge-primary"
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.84rem' }}
              >
                <Icon size={15} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="features-section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>
              Everything You Need to Stay Consistent
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Designed for students, professionals, and anyone building a
              better daily routine.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card card-hover">
                <div
                  className="stat-icon"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    marginBottom: '1rem',
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '0.4rem' }}>
                  {title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
