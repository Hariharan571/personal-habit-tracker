/**
 * Reusable KPI Summary Card for Dashboard and Progress pages.
 */
const StatCard = ({ icon: Icon, label, value, color = 'primary', subtext }) => {
  const colorStyles = {
    primary: { bg: 'var(--primary-soft)', fg: 'var(--primary)' },
    blue: { bg: 'var(--secondary-soft)', fg: 'var(--secondary)' },
    success: { bg: 'var(--success-soft)', fg: 'var(--success)' },
    warning: { bg: 'var(--warning-soft)', fg: 'var(--warning)' },
  };

  const palette = colorStyles[color] || colorStyles.primary;

  return (
    <div className="card stat-card card-hover">
      <div
        className="stat-icon"
        style={{ backgroundColor: palette.bg, color: palette.fg }}
      >
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {subtext && (
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-light)',
              marginTop: '0.15rem',
            }}
          >
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
