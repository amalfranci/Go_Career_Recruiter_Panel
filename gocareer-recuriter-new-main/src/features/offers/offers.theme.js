/** Shared design tokens for Offer Letters UI */
export const OFFERS = {
  accent: '#7c3aed',
  accentLight: 'rgba(124, 58, 237, 0.12)',
  accentRing: 'rgba(124, 58, 237, 0.25)',
  radiusMd: 14,
  radiusLg: 18,
  shadowCard: '0 4px 20px rgba(15, 23, 42, 0.06)',
  shadowHover: '0 12px 32px rgba(124, 58, 237, 0.12)',
};

export const OFFER_STATUS = {
  draft: { label: 'Draft', color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1' },
  sent: { label: 'Sent', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  accepted: { label: 'Accepted', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  rejected: { label: 'Rejected', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
  expired: { label: 'Expired', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
};

export function formatCompensationPreview(compensation) {
  if (!compensation?.length) return null;
  const items = compensation.filter((c) => c?.key && c?.value);
  if (!items.length) return null;
  return items.slice(0, 2).map((c) => `${c.key}: ${c.value}`).join(' · ');
}

export function formatOfferDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const offerLayout = {
  page: 'page-fill',
  body: (compact) =>
    compact ? 'page-fill-scroll page-fill-scroll--compact' : 'page-fill-scroll',
};

export const offerForm = {
  wrap: { maxWidth: 920, margin: '0 auto' },
  section: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: OFFERS.radiusLg,
    padding: 'clamp(20px, 4vw, 28px)',
    marginBottom: 20,
    boxShadow: OFFERS.shadowCard,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottom: '1px solid var(--border)',
  },
  label: { fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' },
  input: {
    padding: '11px 14px',
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
    width: '100%',
    boxSizing: 'border-box',
  },
  textarea: {
    padding: '11px 14px',
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
    minHeight: 100,
    resize: 'vertical',
    width: '100%',
    boxSizing: 'border-box',
  },
  grid: (cols) => ({ display: 'grid', gridTemplateColumns: cols, gap: 16 }),
  formGroup: { display: 'flex', flexDirection: 'column', gap: 8 },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 18px',
    borderRadius: 12,
    border: 'none',
    background: 'var(--accent-purple)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  ghostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 18px',
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export const offerDetail = {
  container: { maxWidth: 1000, margin: '0 auto' },
  statusBanner: (cfg) => ({
    background: cfg.bg,
    border: `1px solid ${cfg.border}`,
    borderRadius: OFFERS.radiusLg,
    padding: '20px 24px',
    marginBottom: 24,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
  }),
  section: {
    ...offerForm.section,
    className: 'offers-detail-section',
  },
  sectionTitle: offerForm.sectionTitle,
  grid: offerForm.grid,
  detailItem: { display: 'flex', flexDirection: 'column', gap: 4 },
  detailLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  detailValue: { fontSize: 15, color: 'var(--text-primary)', fontWeight: 500 },
  statusInfo: { display: 'flex', flexDirection: 'column', gap: 6 },
  statusLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statusValue: (color) => ({ fontSize: 18, fontWeight: 700, color }),
  benefitsList: { listStyle: 'none', padding: 0, margin: 0 },
  benefitItem: {
    padding: '10px 0',
    paddingLeft: 24,
    position: 'relative',
    fontSize: 14,
    color: 'var(--text-primary)',
  },
  responseBox: {
    background: 'rgba(124,58,237,0.08)',
    border: '1px solid rgba(124,58,237,0.2)',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: 'var(--text-primary)',
    lineHeight: 1.6,
  },
  headerBtn: (variant) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 12,
    border: variant === 'primary' ? 'none' : '1px solid var(--border)',
    background:
      variant === 'primary'
        ? 'var(--accent-purple)'
        : variant === 'danger'
          ? 'rgba(239,68,68,0.1)'
          : 'var(--bg-card)',
    color: variant === 'primary' ? '#fff' : variant === 'danger' ? '#ef4444' : 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  }),
};
