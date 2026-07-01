import { useEffect, useMemo, useState } from 'react';
import { X, CheckCircle, AlertCircle, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { getSettingsData } from '../../settings/api/settings.api.js';
import { updateInterview } from '../api/schedule.api.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import TimezoneSelector from '../../../components/TimezoneSelector.jsx';
import CandidateInterviewTimePreview from '../../../components/CandidateInterviewTimePreview.jsx';
import {
  resolveRecruiterTimezone,
  utcToDatetimeLocalValue,
  minDatetimeLocalValue,
  validateFutureDatetimeLocal,
} from '../../../utils/timezoneUtils.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

export default function RescheduleInterviewModal({ interview, onClose, onSaved }) {
  const { user } = useAuthStore();
  const recruiterTz =
    interview.scheduledAtTimezone || resolveRecruiterTimezone(user);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [panels, setPanels] = useState([]);
  const dt = interview.scheduledAt
    ? utcToDatetimeLocalValue(interview.scheduledAt, recruiterTz)
    : '';
  const initialPanelId =
    interview.interviewPanelId && typeof interview.interviewPanelId === 'object'
      ? String(interview.interviewPanelId._id)
      : interview.interviewPanelId
        ? String(interview.interviewPanelId)
        : '';
  const [form, setForm] = useState({
    scheduledAt: dt,
    timezone: recruiterTz,
    duration: String(interview.duration || 45),
    meetingLink: interview.meetingLink || '',
    stage: interview.stage || '',
    notes: interview.notes || '',
    interviewPanelId: initialPanelId,
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const minScheduledAt = useMemo(
    () => minDatetimeLocalValue(form.timezone),
    [form.timezone],
  );

  const handleScheduledAtChange = (e) => {
    const value = e.target.value;
    if (!value) {
      setForm((f) => ({ ...f, scheduledAt: '' }));
      setErr('');
      return;
    }
    const check = validateFutureDatetimeLocal(value, form.timezone);
    if (!check.valid) {
      toast.error(check.message);
      setErr(check.message);
      return;
    }
    setErr('');
    setForm((f) => ({ ...f, scheduledAt: value }));
  };

  useEffect(() => {
    let cancelled = false;
    getSettingsData()
      .then((res) => {
        if (!cancelled) setPanels(res.data?.data?.panels || []);
      })
      .catch(() => {
        if (!cancelled) setPanels([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');

    const dateCheck = validateFutureDatetimeLocal(form.scheduledAt, form.timezone);
    if (!dateCheck.valid) {
      setErr(dateCheck.message);
      toast.error(dateCheck.message);
      return;
    }

    setLoading(true);
    try {
      await updateInterview(interview._id, {
        scheduledAt: form.scheduledAt,
        timezone: form.timezone,
        duration: Number(form.duration),
        meetingLink: form.meetingLink,
        stage: form.stage,
        notes: form.notes || undefined,
        interviewPanelId: form.interviewPanelId ? form.interviewPanelId : null,
      });
      toast.success('Interview rescheduled');
      onSaved();
      onClose();
    } catch (e) {
      const message = e.response?.data?.message || 'Failed to reschedule interview.';
      setErr(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = {
    width: '100%',
    background: 'var(--surface-muted)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 12,
    padding: '11px 14px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    marginBottom: 14,
    boxSizing: 'border-box',
  };

  return (
    <div className="schedule-modal-overlay">
      <div className="schedule-modal" style={{ position: 'relative' }} role="dialog" aria-labelledby="reschedule-interview-title">
        <FormSavingOverlay show={loading} label="Saving new time…" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 id="reschedule-interview-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            Reschedule interview
          </h2>
          <button type="button" className="schedule-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        {err && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              marginBottom: 14,
              borderRadius: 12,
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              fontSize: 13,
              color: '#dc2626',
            }}
          >
            <AlertCircle size={14} /> {err}
          </div>
        )}
        <form onSubmit={handleSave}>
          <TimezoneSelector
            label="SCHEDULING TIMEZONE"
            value={form.timezone}
            onChange={(tz) => setForm((f) => ({ ...f, timezone: tz }))}
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                NEW DATE &amp; TIME
              </label>
              <input
                style={{ ...fieldStyle, marginBottom: 0 }}
                type="datetime-local"
                value={form.scheduledAt}
                min={minScheduledAt}
                onChange={handleScheduledAtChange}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                DURATION
              </label>
              <select style={fieldStyle} value={form.duration} onChange={set('duration')}>
                <option value="30">30 min</option>
                <option value="45">45 min</option>
                <option value="60">60 min</option>
                <option value="90">90 min</option>
              </select>
            </div>
          </div>
          <CandidateInterviewTimePreview
            scheduledAt={form.scheduledAt}
            recruiterTimezone={form.timezone}
            candidateTimezone={
              interview.timezoneMap?.candidate?.timezone
              || interview.candidateId?.timezone
            }
            candidateName={interview.candidateId?.name}
          />
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Layers size={13} /> INTERVIEW PANEL (optional)
          </label>
          <select style={fieldStyle} value={form.interviewPanelId} onChange={set('interviewPanelId')}>
            <option value="">None — pick interviewers yourself</option>
            {panels.map((p) => {
              const n = (p.members || []).length;
              return (
                <option key={p._id} value={p._id}>
                  {p.name} · {p.type}
                  {n ? ` (${n} member${n === 1 ? '' : 's'})` : ''}
                </option>
              );
            })}
          </select>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
            MEETING LINK
          </label>
          <input style={fieldStyle} value={form.meetingLink} onChange={set('meetingLink')} required />
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
            STAGE
          </label>
          <input style={fieldStyle} value={form.stage} onChange={set('stage')} />
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
            NOTES
          </label>
          <input style={fieldStyle} placeholder="Optional notes…" value={form.notes} onChange={set('notes')} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" onClick={onClose} style={{ padding: '10px 18px', border: 'none', background: 'transparent', fontWeight: 600, cursor: 'pointer', color: 'var(--text-muted)' }}>
              Close
            </button>
            <button
              type="submit"
              disabled={loading}
              className="schedule-btn-join"
              style={{ opacity: loading ? 0.7 : 1, display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              {loading ? <SaveSpinner size={14} /> : <CheckCircle size={14} />}
              {loading ? 'Saving…' : 'Save new time'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
