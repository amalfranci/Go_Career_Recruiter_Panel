import { Target } from 'lucide-react';

export default function InsightsCard({ goalTitle, current, target, subtitle, jobsBreakdown = {} }) {
  const hasGoal = Number.isFinite(current) && Number.isFinite(target) && target > 0;
  const pct = hasGoal ? Math.min(100, Math.round((current / target) * 100)) : 0;

  const breakdown = [
    { key: 'job', label: 'Jobs', color: '#3b82f6' },
    { key: 'internship', label: 'Internships', color: '#10b981' },
    { key: 'consultant', label: 'Consulting', color: '#f59e0b' },
  ];

  return (
    <div
      className="dash-enter dash-enter-delay-3"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 18,
        padding: 'clamp(18px, 4vw, 22px)',
        minWidth: 0,
        width: '100%',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Target size={18} color="var(--accent-purple-light)" />
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{goalTitle || 'Hiring goals'}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {hasGoal ? current : '—'}
            <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 600 }}> / {hasGoal ? target : '—'}</span>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: pct >= 100 ? '#10b981' : 'var(--accent-purple-light)' }}>
            {hasGoal ? `${pct}%` : '—'}
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>{subtitle || 'Monthly hiring progress'}</div>
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, height: 10, overflow: 'hidden', marginTop: 14 }}>
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #7c3aed, #10b981)',
              borderRadius: 8,
              transition: 'width 0.5s ease',
            }}
          />
        </div>
      </div>

      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 0.5, marginBottom: 10 }}>
          ACTIVE ROLES BY TYPE
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {breakdown.map(({ key, label, color }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                {label}
              </span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{jobsBreakdown[key] ?? 0}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
