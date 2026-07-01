import { useState } from 'react';
import { X } from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';

const overlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.65)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: 16,
};
const modal = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  width: '100%',
  maxWidth: 520,
  maxHeight: '90vh',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};
const header = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 20px',
  borderBottom: '1px solid var(--border)',
};
const body = { flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 };
const textarea = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  fontSize: 14,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  minHeight: 120,
  resize: 'vertical',
  lineHeight: 1.5,
};
const hint = { fontSize: 12, color: 'var(--text-muted)' };
const footer = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  padding: '14px 20px',
  borderTop: '1px solid var(--border)',
};
const btn = (primary) => ({
  padding: '10px 18px',
  borderRadius: 10,
  border: primary ? 'none' : '1px solid var(--border)',
  background: primary ? '#EF4444' : 'var(--bg-card)',
  color: primary ? '#fff' : 'var(--text-primary)',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
});

export default function RejectReasonModal({ application, targetStageName, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const candidateName = application?.candidateId?.name || 'this candidate';
  const trimmed = reason.trim();
  const canSubmit = trimmed.length >= 2 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={overlay} role="dialog" aria-modal="true" aria-labelledby="reject-reason-title">
      <div style={modal}>
        <div style={header}>
          <h2 id="reject-reason-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            Reject candidate
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div style={body}>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
            Moving <strong>{candidateName}</strong> to <strong>{targetStageName}</strong>. Provide a reason
            that will be shown to the candidate.
          </p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. We moved forward with candidates whose experience aligns more closely with the role."
            maxLength={500}
            style={textarea}
            autoFocus
          />
          <p style={hint}>{trimmed.length}/500 · Minimum 2 characters</p>
        </div>

        <div style={footer}>
          <button type="button" style={btn(false)} onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="button" style={btn(true)} onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? <SaveSpinner size={16} /> : null}
            Reject &amp; submit
          </button>
        </div>
      </div>
    </div>
  );
}
