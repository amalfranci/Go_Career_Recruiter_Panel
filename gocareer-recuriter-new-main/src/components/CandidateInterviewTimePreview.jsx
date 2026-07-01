import { useMemo } from 'react';
import { Globe } from 'lucide-react';
import {
  DEFAULT_TIMEZONE,
  formatDatetimeLocalInZone,
} from '../utils/timezoneUtils.js';

const boxStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  background: 'rgba(15, 118, 110, 0.08)',
  border: '1px solid rgba(15, 118, 110, 0.22)',
  borderRadius: 10,
  padding: '12px 14px',
  marginBottom: 16,
};

const titleStyle = {
  margin: 0,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
};

const lineStyle = {
  margin: '4px 0 0',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--text-primary)',
  lineHeight: 1.45,
};

const subStyle = {
  margin: '4px 0 0',
  fontSize: 12,
  color: 'var(--text-secondary)',
};

export default function CandidateInterviewTimePreview({
  scheduledAt,
  recruiterTimezone,
  candidateTimezone,
  candidateName,
  loading = false,
}) {
  const candidateTz = candidateTimezone || DEFAULT_TIMEZONE;

  const preview = useMemo(
    () => formatDatetimeLocalInZone(scheduledAt, recruiterTimezone, candidateTz),
    [scheduledAt, recruiterTimezone, candidateTz],
  );

  if (loading) {
    return (
      <div style={boxStyle}>
        <Globe size={16} color="#0f766e" style={{ marginTop: 2, flexShrink: 0 }} />
        <div>
          <p style={titleStyle}>Interview time for candidate</p>
          <p style={subStyle}>Loading…</p>
        </div>
      </div>
    );
  }

  if (!scheduledAt) {
    return (
      <div style={boxStyle}>
        <Globe size={16} color="#0f766e" style={{ marginTop: 2, flexShrink: 0 }} />
        <div>
          <p style={titleStyle}>Interview time for candidate</p>
          <p style={subStyle}>Select date and time above to see the matching slot in the candidate&apos;s timezone.</p>
        </div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <div style={boxStyle}>
      <Globe size={16} color="#0f766e" style={{ marginTop: 2, flexShrink: 0 }} />
      <div>
        <p style={titleStyle}>Interview time for candidate</p>
        <p style={lineStyle}>{preview.fullLine}</p>
        <p style={subStyle}>
          {candidateName ? `For ${candidateName} · ` : ''}
          shown in {preview.label}
          {preview.sameZone ? ' (same as your timezone)' : ''}
        </p>
      </div>
    </div>
  );
}
