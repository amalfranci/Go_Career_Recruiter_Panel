import {
  Briefcase,
  Users,
  Calendar,
  FileText,
  MessageSquare,
  ShieldCheck,
  Plus,
  Kanban,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ACTIONS = [
  { key: 'post-job', label: 'Post a job', desc: 'Create a new opening', icon: Plus, path: '/jobs', accent: '#F9691E' },
  { key: 'jobs', label: 'Manage jobs', desc: 'Active roles & pipelines', icon: Briefcase, path: '/jobs', accent: '#F97316' },
  { key: 'candidates', label: 'Candidates', desc: 'Review applications', icon: Users, path: '/candidates', accent: '#10B981' },
  { key: 'schedule', label: 'Schedule', desc: 'Interviews & meetings', icon: Calendar, path: '/schedule', accent: '#FBBF24' },
  { key: 'offers', label: 'Offer letters', desc: 'Send & track offers', icon: FileText, path: '/offers', accent: '#EF4444' },
  { key: 'kanban', label: 'Pipelines', desc: 'Customize stages', icon: Kanban, path: '/kanbans', accent: '#F45D22' },
  { key: 'messages', label: 'Messages', desc: 'Candidate conversations', icon: MessageSquare, path: '/messages', accent: '#F9691E' },
  { key: 'verify', label: 'Verification', desc: 'Company KYC status', icon: ShieldCheck, path: '/verification', accent: '#8A8F9C' },
];

export default function QuickActions({ showVerification = false, cols = 'repeat(4, minmax(0, 1fr))' }) {
  const navigate = useNavigate();
  const items = showVerification ? ACTIONS : ACTIONS.filter((a) => a.key !== 'verify');

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: cols,
        gap: 12,
        minWidth: 0,
      }}
    >
      {items.map(({ key, label, desc, icon: Icon, path, accent }) => (
        <button
          key={key}
          type="button"
          className="dash-quick-card"
          onClick={() => navigate(path)}
        >
          <span
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: `${accent}18`,
              border: `1px solid ${accent}33`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: accent,
            }}
          >
            <Icon size={18} />
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1A1D29' }}>{label}</span>
          <span style={{ fontSize: 12, color: '#8A8F9C', lineHeight: 1.4 }}>{desc}</span>
        </button>
      ))}
    </div>
  );
}
