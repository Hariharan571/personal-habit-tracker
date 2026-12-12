import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, LogOut, Save, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { progressAPI, getLocalDateString } from '../services/api';

/**
 * Profile Page
 * Displays account info, allows updating name/email/password, toggling dark mode, and logging out.
 */
const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [overview, setOverview] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const res = await progressAPI.getStats(getLocalDateString());
        setOverview(res.data.overview);
      } catch {
        // Non-blocking summary
      }
    };
    loadSummary();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (name.trim().length < 2) {
      setStatusMsg({
        type: 'error',
        text: 'Name must be at least 2 characters long.',
      });
      return;
    }

    if (password && password.length < 6) {
      setStatusMsg({
        type: 'error',
        text: 'New password must be at least 6 characters long.',
      });
      return;
    }

    try {
      setSaving(true);
      const payload = { name: name.trim(), email: email.trim() };
      if (password) {
        payload.password = password;
      }
      const res = await updateProfile(payload);
      setPassword('');
      setStatusMsg({
        type: 'success',
        text: res.message || 'Profile updated successfully!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently';

  return (
    <div className="container page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">
            Manage your personal account details and preferences.
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Account Overview Card */}
        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.4rem',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                fontWeight: 700,
              }}
            >
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {user?.name}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              padding: '1rem 0',
              borderTop: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
              marginBottom: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <User size={16} color="var(--primary)" />
              <span>
                <strong>Name:</strong> {user?.name}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Mail size={16} color="var(--primary)" />
              <span>
                <strong>Email:</strong> {user?.email}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Calendar size={16} color="var(--primary)" />
              <span>
                <strong>Member Since:</strong> {joinedDate}
              </span>
            </div>
          </div>

          {overview && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                marginBottom: '1.4rem',
              }}
            >
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                  {overview.totalHabits}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Active Habits
                </div>
              </div>
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                  {overview.totalCompletionsAllTime}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Total Check-ins
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              justifyContent: 'space-between',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              {theme === 'light' ? 'Enable Dark Mode' : 'Switch to Light Mode'}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>

        {/* Update Profile Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
            Update Profile Details
          </h2>

          {statusMsg.text && (
            <div
              className={`alert ${
                statusMsg.type === 'error' ? 'alert-error' : 'alert-success'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-password">
                New Password (leave blank to keep current)
              </label>
              <input
                id="prof-password"
                type="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
