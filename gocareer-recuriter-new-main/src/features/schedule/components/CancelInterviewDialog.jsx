import { AlertCircle, X } from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

export default function CancelInterviewDialog({ interview, loading, onClose, onConfirm }) {
  const candidate = interview?.candidateId || {};
  const job = interview?.jobId || {};

  return (
    <div className="schedule-modal-overlay">
      <div
        className="schedule-modal schedule-modal--compact"
        style={{ position: 'relative' }}
        role="dialog"
        aria-labelledby="cancel-interview-title"
      >
        <FormSavingOverlay show={loading} label="Cancelling interview…" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(239,68,68,0.12)',
                color: '#dc2626',
                flexShrink: 0,
              }}
            >
              <AlertCircle size={20} />
            </div>
            <div>
              <h2 id="cancel-interview-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Cancel interview?
              </h2>
              <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {candidate.name || 'Candidate'} · {job.title || 'Role'}
              </p>
            </div>
          </div>
          <button type="button" className="schedule-icon-btn" onClick={onClose} aria-label="Close" disabled={loading}>
            <X size={16} />
          </button>
        </div>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          The candidate will be notified and the calendar event will be removed. This cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{ padding: '10px 18px', border: 'none', background: 'transparent', fontWeight: 600, cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            Keep interview
          </button>
          <button
            type="button"
            className="schedule-btn-danger"
            onClick={onConfirm}
            disabled={loading}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {loading ? <SaveSpinner size={14} /> : null}
            {loading ? 'Cancelling…' : 'Cancel interview'}
          </button>
        </div>
      </div>
    </div>
  );
}
