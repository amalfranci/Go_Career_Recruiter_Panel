import { Briefcase, GraduationCap, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TYPES = [
  { key: 'job', label: 'Jobs', icon: Briefcase, color: '#F9691E', bg: 'rgba(249,105,30,0.12)' },
  { key: 'internship', label: 'Internships', icon: GraduationCap, color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  { key: 'consultant', label: 'Consulting', icon: UserCog, color: '#FBBF24', bg: 'rgba(251,191,36,0.12)' },
];

export default function JobsPostedByType({ jobsPosted = {}, cols = 'repeat(3, minmax(0, 1fr))' }) {
  const navigate = useNavigate();
  const total = jobsPosted.total ?? 0;

  return (
    <section className="dash-enter dash-enter-delay-3">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#1A1D29' }}>Posted roles by type</div>
          <div style={{ fontSize: 12, color: '#8A8F9C', marginTop: 4 }}>
            {total} published {total === 1 ? 'job' : 'jobs'} live on GoCareer
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#F9691E',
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
            <span style={{ fontSize: 28, fontWeight: 800, color: '#1A1D29', lineHeight: 1 }}>
              {jobsPosted[key] ?? 0}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#8A8F9C' }}>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
