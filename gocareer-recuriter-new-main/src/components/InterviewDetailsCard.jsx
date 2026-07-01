import { Calendar, Clock, Globe } from 'lucide-react';
import { convertForDisplay } from '../utils/timezoneUtils.js';

/**
 * Displays interview time in candidate/recruiter local format with alternate references.
 */
export default function InterviewDetailsCard({
  scheduledAt,
  timezone,
  scheduledDisplay,
  alternateLines,
  className = '',
}) {
  const local =
    scheduledDisplay ||
    (scheduledAt && timezone ? convertForDisplay(scheduledAt, timezone) : null);

  if (!local) return null;

  const alt =
    alternateLines ||
    scheduledDisplay?.alternateLines ||
    null;

  return (
    <div
      className={className}
      style={{
        border: '1px solid var(--border, #e5e7eb)',
        borderRadius: 12,
        padding: '16px 18px',
        background: 'var(--bg-card, #fff)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
        <Calendar size={18} style={{ color: '#0f766e', marginTop: 2 }} />
        <div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
            {local.date || scheduledDisplay?.date}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: alt ? 12 : 0 }}>
        <Clock size={18} style={{ color: '#0f766e' }} />
        <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
          {local.time || scheduledDisplay?.time}
        </p>
      </div>
      {alt && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle, #f1f5f9)' }}>
          <Globe size={16} style={{ color: '#64748b', marginTop: 2 }} />
          <div>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#64748b' }}>
              Your local time
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>{alt}</p>
          </div>
        </div>
      )}
    </div>
  );
}
