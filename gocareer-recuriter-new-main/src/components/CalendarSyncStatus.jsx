import { useState } from 'react';
import { Calendar, Loader2, RefreshCw } from 'lucide-react';
import { retryInterviewCalendarSync } from '../features/settings/api/google.api.js';

const BADGE = {
  synced: { label: 'Synced', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  not_connected: { label: 'Not synced', color: 'var(--text-muted)', bg: 'rgba(148,163,184,0.12)' },
  failed: { label: 'Sync failed', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  pending: { label: 'Syncing…', color: '#eab308', bg: 'rgba(234,179,8,0.12)' },
  cancelled: { label: 'Cancelled', color: 'var(--text-muted)', bg: 'rgba(148,163,184,0.12)' },
};

export default function CalendarSyncStatus({ interview, onSynced, compact }) {
  const status = interview?.calendarSyncStatus || 'not_connected';
  const meta = BADGE[status] || BADGE.not_connected;
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async (e) => {
    e?.stopPropagation?.();
    if (!interview?._id) return;
    setRetrying(true);
    try {
      await retryInterviewCalendarSync(interview._id);
      onSynced?.();
    } catch {
      /* parent may show toast */
    } finally {
      setRetrying(false);
    }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 4 : 6,
        fontSize: compact ? 11 : 12,
        fontWeight: 600,
        color: meta.color,
        background: meta.bg,
        padding: compact ? '2px 8px' : '4px 10px',
        borderRadius: 999,
        marginTop: compact ? 4 : 6,
      }}
      title={interview?.calendarSyncError || undefined}
    >
      {status === 'pending' || retrying ? (
        <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
      ) : (
        <Calendar size={12} />
      )}
      {retrying ? 'Retrying…' : meta.label}
      {status === 'failed' && !retrying && (
        <button
          type="button"
          onClick={handleRetry}
          style={{
            marginLeft: 4,
            border: 'none',
            background: 'transparent',
            color: meta.color,
            cursor: 'pointer',
            padding: 0,
            display: 'inline-flex',
          }}
          title="Retry calendar sync"
        >
          <RefreshCw size={11} />
        </button>
      )}
    </span>
  );
}
