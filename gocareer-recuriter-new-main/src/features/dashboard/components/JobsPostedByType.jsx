import { Briefcase, GraduationCap, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TYPES = [
  { key: 'job', label: 'Jobs', icon: Briefcase, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  { key: 'internship', label: 'Internships', icon: GraduationCap, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  { key: 'consultant', label: 'Consulting', icon: UserCog, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
];

export default function JobsPostedByType({ jobsPosted = {}, cols = 'repeat(3, minmax(0, 1fr))' }) {
  const navigate = useNavigate();
  const total = jobsPosted.total ?? 0;

  return (
    <section className="dash-enter dash-enter-delay-3">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Posted roles by type</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
            {total} published {total === 1 ? 'job' : 'jobs'} live on GoCareer
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--accent-purple-light)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Manage jobs →
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, minWidth: 0 }}>
        {TYPES.map(({ key, label, icon: Icon, color, bg }) => (
          <button
            key={key}
            type="button"
            className="dash-quick-card"
            onClick={() => navigate('/jobs')}
            style={{ cursor: 'pointer' }}
          >
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: bg,
                border: `1px solid ${color}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color,
              }}
            >
              <Icon size={22} />
            </span>
            <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
              {jobsPosted[key] ?? 0}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
