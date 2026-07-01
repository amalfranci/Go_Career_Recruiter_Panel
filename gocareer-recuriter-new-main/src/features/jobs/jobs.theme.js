/** Shared design tokens for Jobs / ATS dashboard UI */
export const JOBS = {
  pageBg: '#f4f6f9',
  surface: '#ffffff',
  surfaceMuted: '#f8fafc',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  text: '#0f172a',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  accent: '#4f46e5',
  accentHover: '#4338ca',
  accentSoft: 'rgba(79, 70, 229, 0.08)',
  accentRing: 'rgba(79, 70, 229, 0.35)',
  shadowSm: '0 1px 2px rgba(15, 23, 42, 0.04)',
  shadowMd: '0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.04)',
  shadowLg: '0 12px 28px -8px rgba(15, 23, 42, 0.12)',
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 20,
  font: "'Inter', system-ui, sans-serif",
  transition: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
};

export const STATUS_STYLES = {
  PUBLISHED: { bg: '#ecfdf5', color: '#047857', dot: '#10b981', label: 'Published' },
  ACTIVE:    { bg: '#ecfdf5', color: '#047857', dot: '#10b981', label: 'Published' },
  DRAFT:     { bg: '#fffbeb', color: '#b45309', dot: '#f59e0b', label: 'Draft' },
  CLOSED:    { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8', label: 'Closed' },
};

export const TYPE_STYLES = {
  job:        { label: 'Full-time role', short: 'Job', accent: '#4f46e5', bg: '#eef2ff' },
  internship: { label: 'Internship', short: 'Internship', accent: '#2563eb', bg: '#eff6ff' },
  consultant: { label: 'Consultant', short: 'Consultant', accent: '#0891b2', bg: '#ecfeff' },
};

export function formatSalary(job) {
  if (job?.salaryType === 'open-to-discussion') return 'Open to discussion';
  const min = job?.minSalary;
  const max = job?.maxSalary;
  const cur = job?.currency || 'INR';
  if (min != null && max != null) {
    const fmt = (n) => (n >= 100000 ? `${(n / 100000).toFixed(1)}L` : n.toLocaleString());
    return `${cur} ${fmt(min)} – ${fmt(max)}`;
  }
  if (min != null) return `${cur} ${min.toLocaleString()}+`;
  return null;
}

export function formatWorkSetup(setup) {
  const map = {
    remote: 'Remote',
    hybrid: 'Hybrid',
    'on-site': 'On-site',
    online: 'Online',
    async: 'Async',
  };
  return map[setup] || setup;
}

export const MODAL = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: 16,
  },
  panel: {
    background: 'var(--bg-card, #ffffff)',
    border: '1px solid var(--border)',
    borderRadius: JOBS.radiusXl,
    width: 'min(720px, 100%)',
    maxHeight: 'min(92vh, 900px)',
    overflow: 'hidden',
    boxShadow: JOBS.shadowLg,
    display: 'flex',
    flexDirection: 'column',
  },
};
