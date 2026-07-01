import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle, Unlink } from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import {
  disconnectGoogleCalendar,
  getGoogleConnectionStatus,
  redirectToGoogleConnect,
} from '../features/settings/api/google.api.js';

const cardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 14,
  padding: '20px 22px',
};

export default function GoogleCalendarConnect({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [status, setStatus] = useState({
    isConnected: false,
    googleEmail: null,
    connectedAt: null,
  });

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getGoogleConnectionStatus();
      setStatus(res.data?.data || { isConnected: false });
    } catch (err) {
      onToast?.('error', err.response?.data?.message || 'Could not load Google Calendar status');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleConnect = () => {
    setActionLoading(true);
    redirectToGoogleConnect();
  };

  const handleDisconnect = async () => {
    setActionLoading(true);
    try {
      await disconnectGoogleCalendar();
      setStatus({ isConnected: false, googleEmail: null, connectedAt: null });
      onToast?.('success', 'Google Calendar disconnected');
    } catch (err) {
      onToast?.('error', err.response?.data?.message || 'Failed to disconnect');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
          <SaveSpinner size={18} />
          Loading Google Calendar…
        </div>
      </div>
    );
  }

  if (!status.isConnected) {
    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <Calendar size={22} color="#4285F4" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Google Calendar</div>
            <p style={{ margin: '8px 0 16px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Connect to auto-sync interview schedules to your Google Calendar.
            </p>
            <button
              type="button"
              onClick={handleConnect}
              disabled={actionLoading}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: 'none',
                background: '#4285F4',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                cursor: actionLoading ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {actionLoading ? <SaveSpinner size={16} /> : null}
              {actionLoading ? 'Redirecting…' : 'Connect Google Calendar'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Calendar size={22} color="#4285F4" />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Google Calendar</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#10b981',
                }}
              >
                <CheckCircle size={14} /> Connected
              </span>
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              Syncing as: <strong>{status.googleEmail || 'Google account'}</strong>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDisconnect}
          disabled={actionLoading}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: 13,
            cursor: actionLoading ? 'wait' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {actionLoading ? <SaveSpinner size={14} /> : <Unlink size={14} />}
          {actionLoading ? 'Disconnecting…' : 'Disconnect'}
        </button>
      </div>
    </div>
  );
}
