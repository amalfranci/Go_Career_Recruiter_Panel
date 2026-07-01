import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import {
  X,
  Building2,
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  User,
  Layers,
  Wifi,
  Clock,
} from 'lucide-react';
import Loader from '@/components/shared/Loader.jsx';
import { getJobById } from '../api/jobs.api.js';
import { normalizeJobForCard } from '../utils/normalizeJobForCard.js';
import {
  MODAL,
  TYPE_STYLES,
  formatSalary,
  formatWorkSetup,
} from '../jobs.theme.js';
import { getJobStatusTailwind, getModerationRejectionReason } from '../utils/jobModerationDisplay.js';

const s = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    padding: '20px 24px',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
  },
  title: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1.35 },
  sub: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: '8px 14px' },
  closeBtn: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: 6,
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    display: 'flex',
    flexShrink: 0,
  },
  body: { flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    borderTop: '1px solid var(--border)',
    padding: '16px 24px 20px',
    background: 'var(--bg-card)',
    flexShrink: 0,
  },
  section: { marginBottom: 22 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: 12,
  },
  metaItem: {
    padding: '12px 14px',
    borderRadius: 12,
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
  },
  metaLabel: { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 },
  metaValue: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    padding: '4px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    background: 'rgba(124,58,237,0.12)',
    color: 'var(--accent-purple-light)',
    border: '1px solid rgba(124,58,237,0.25)',
  },
  badge: (bg, color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    fontSize: 11,
    fontWeight: 600,
    padding: '4px 10px',
    borderRadius: 20,
    background: bg,
    color,
  }),
  description: {
    fontSize: 14,
    color: 'var(--text-secondary)',
    lineHeight: 1.65,
    whiteSpace: 'pre-wrap',
  },
  closeFooterBtn: {
    padding: '10px 24px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
};

function parseJobResponse(response) {
  const body = response?.data ?? response;
  return body?.data ?? body;
}

function formatDate(d) {
  if (!d) return '—';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function MetaItem({ label, value, icon: Icon }) {
  if (!value || value === '—') return null;
  return (
    <div style={s.metaItem}>
      <div style={s.metaLabel}>{label}</div>
      <div style={{ ...s.metaValue, display: 'flex', alignItems: 'center', gap: 6 }}>
        {Icon ? <Icon size={14} className="shrink-0 opacity-70" /> : null}
        <span>{value}</span>
      </div>
    </div>
  );
}

export default function JobDetailModal({ jobId, initialJob, onClose }) {
  const { data: fetchedJob, isLoading, isError } = useQuery({
    queryKey: ['job-detail', jobId],
    queryFn: () => getJobById(jobId).then(parseJobResponse),
    enabled: Boolean(jobId),
  });

  const raw = fetchedJob || initialJob;
  const card = raw ? normalizeJobForCard(raw) : null;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const statusDisplay = raw ? getJobStatusTailwind(raw) : null;
  const rejectionReason = raw ? getModerationRejectionReason(raw) : null;
  const type = TYPE_STYLES[card?.selectedType] || TYPE_STYLES.job;
  const salary = raw ? formatSalary(raw) : null;

  return createPortal(
    <div
      style={MODAL.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-detail-title"
    >
      <div style={MODAL.panel}>
        <header style={s.header}>
          <div className="min-w-0 flex-1">
            {isLoading && !card ? (
              <Loader />
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <span style={s.badge(type.bg, type.accent)}>{type.label}</span>
                  {statusDisplay ? (
                    <span
                      style={s.badge(
                        statusDisplay.className.includes('rose') ? '#fef2f2' : '#ecfdf5',
                        statusDisplay.className.includes('rose') ? '#b91c1c' : '#047857',
                      )}
                    >
                      {statusDisplay.label}
                    </span>
                  ) : null}
                </div>
                {rejectionReason ? (
                  <div
                    style={{
                      marginBottom: 12,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(244,63,94,0.35)',
                      background: 'rgba(244,63,94,0.06)',
                      fontSize: 13,
                      color: '#b91c1c',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>Not approved — </strong>
                    {rejectionReason}
                  </div>
                ) : null}
                <h2 id="job-detail-title" style={s.title}>
                  {card?.title || 'Job details'}
                </h2>
                {card && (
                  <div style={s.sub}>
                    {card.department && card.department !== '—' && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Building2 size={14} />
                        {card.department}
                      </span>
                    )}
                    {card.location && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={14} />
                        {card.location}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          <button type="button" style={s.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div style={s.body}>
          {isError && !card ? (
            <p style={{ color: 'var(--error)', fontSize: 14 }}>Could not load job details.</p>
          ) : card ? (
            <>
              <section style={s.section}>
                <h3 style={s.sectionTitle}>Overview</h3>
                <div style={s.metaGrid}>
                  <MetaItem label="Employment type" value={card.employmentType} icon={Briefcase} />
                  <MetaItem label="Work setup" value={formatWorkSetup(card.workSetup)} icon={Wifi} />
                  <MetaItem label="Experience" value={card.experienceLevel} />
                  <MetaItem label="Salary" value={salary} icon={IndianRupee} />
                  <MetaItem label="Days open" value={`${card.daysOpen} days`} icon={Clock} />
                  <MetaItem label="Posted" value={formatDate(raw?.postedAt || raw?.createdAt)} icon={Calendar} />
                  <MetaItem label="Target hire" value={formatDate(raw?.targetHireDate)} icon={Calendar} />
                  {card.lifecycleLabel ? (
                    <MetaItem label="Lifecycle" value={card.lifecycleLabel} icon={Clock} />
                  ) : null}
                </div>
              </section>

              {(card.manager && card.manager !== '—') && (
                <section style={s.section}>
                  <h3 style={s.sectionTitle}>Hiring manager</h3>
                  <div style={s.metaItem}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <User size={18} style={{ color: 'var(--accent-purple)' }} />
                      <div>
                        <div style={s.metaValue}>{card.manager}</div>
                        {card.managerRole && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                            {card.managerRole}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              <section style={s.section}>
                <h3 style={s.sectionTitle}>Pipeline</h3>
                <div style={s.metaItem}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Layers size={18} style={{ color: 'var(--accent-purple)' }} />
                    <div>
                      <div style={s.metaValue}>{card.kanbanName}</div>
                      {card.kanbanStageCount > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {card.kanbanStageCount} stages · {card.metrics.total} applicant
                          {card.metrics.total === 1 ? '' : 's'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {card.skills?.length > 0 && (
                <section style={s.section}>
                  <h3 style={s.sectionTitle}>Skills</h3>
                  <div style={s.chipRow}>
                    {card.skills.map((sk) => (
                      <span key={sk} style={s.chip}>
                        {sk}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {raw?.description && (
                <section style={s.section}>
                  <h3 style={s.sectionTitle}>Description</h3>
                  <div style={s.description}>{raw.description}</div>
                </section>
              )}
            </>
          ) : null}
        </div>

        <footer style={s.footer}>
          <button type="button" style={s.closeFooterBtn} onClick={onClose}>
            Close
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
