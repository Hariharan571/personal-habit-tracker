/**
 * Visual Chart Components built with clean SVG & CSS:
 * 1. CompletionRing: Circular percentage gauge
 * 2. WeeklyBarChart: 7-day completion rate bar chart
 * 3. MonthlyActivityGrid: 30-day completion intensity grid
 */

export const CompletionRing = ({ percentage = 0, label = 'Today' }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
      }}
    >
      <div style={{ position: 'relative', width: 136, height: 136 }}>
        <svg width="136" height="136" viewBox="0 0 136 136">
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth="12"
          />
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke="url(#habitRingGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 68 68)"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
          <defs>
            <linearGradient
              id="habitRingGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--secondary)" />
            </linearGradient>
          </defs>
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '1.65rem', fontWeight: 800 }}>
            {clamped}%
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};

export const WeeklyBarChart = ({ dailyBreakdown = [] }) => {
  const formatShortDay = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    });
  };

  if (dailyBreakdown.length === 0) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        No weekly data yet.
      </p>
    );
  }

  return (
    <div className="bar-chart-wrap">
      {dailyBreakdown.map((item) => (
        <div
          className="bar-col"
          key={item.date}
          title={`${item.date}: ${item.completed}/${item.scheduled} completed (${item.percentage}%)`}
        >
          <span className="bar-value">{item.percentage}%</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ height: `${item.percentage}%` }}
            />
          </div>
          <span className="bar-label">{formatShortDay(item.date)}</span>
        </div>
      ))}
    </div>
  );
};

export const MonthlyActivityGrid = ({ dailyBreakdown = [] }) => {
  const getCellColors = (pct, scheduled) => {
    if (scheduled === 0) {
      return { bg: 'var(--bg-subtle)', fg: 'var(--text-light)' };
    }
    if (pct === 0) {
      return { bg: 'var(--bg-subtle)', fg: 'var(--text-muted)' };
    }
    if (pct < 50) {
      return { bg: 'rgba(99, 102, 241, 0.25)', fg: 'var(--text-main)' };
    }
    if (pct < 100) {
      return { bg: 'rgba(99, 102, 241, 0.6)', fg: '#ffffff' };
    }
    return { bg: 'var(--success)', fg: '#ffffff' };
  };

  return (
    <div>
      <div className="heatmap-grid">
        {dailyBreakdown.map((day) => {
          const dayNum = day.date.split('-')[2];
          const colors = getCellColors(day.percentage, day.scheduled);
          return (
            <div
              key={day.date}
              className="heatmap-cell"
              style={{ backgroundColor: colors.bg, color: colors.fg }}
              title={`${day.date}: ${day.completed}/${day.scheduled} (${day.percentage}%)`}
            >
              {dayNum}
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '0.6rem',
          marginTop: '0.85rem',
          fontSize: '0.76rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>0%</span>
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
          }}
        />
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: 'rgba(99, 102, 241, 0.25)',
          }}
        />
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: 'rgba(99, 102, 241, 0.6)',
          }}
        />
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: 'var(--success)',
          }}
        />
        <span>100%</span>
      </div>
    </div>
  );
};
