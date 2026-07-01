import { useEffect, useState, useMemo } from 'react';
import { X, CheckCircle, AlertCircle, Calendar, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { getGoogleConnectionStatus } from '../../settings/api/google.api.js';
// import { getZoomConnectionStatus } from '../../settings/api/zoom.api.js';
import { scheduleInterview } from '../api/schedule.api.js';
import { getApplicationById } from '../../candidates/api/candidates.api.js';
import { getSettingsData } from '../../settings/api/settings.api.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import TimezoneSelector from '../../../components/TimezoneSelector.jsx';
import CandidateInterviewTimePreview from '../../../components/CandidateInterviewTimePreview.jsx';
import { resolveRecruiterTimezone, minDatetimeLocalValue, validateFutureDatetimeLocal } from '../../../utils/timezoneUtils.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 },
  modal: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, width: 'min(520px, 100%)', maxHeight: '90vh', overflowY: 'auto', padding: '24px', boxShadow: 'var(--shadow-lg)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' },
  closeBtn: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 6, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 7, display: 'block' },
  input: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box' },
  select: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box', cursor: 'pointer' },
  textarea: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box', resize: 'vertical', minHeight: 70, fontFamily: 'inherit' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  error: { display: 'flex', alignItems: 'center', gap: 8, background: 'var(--error-bg)', border: '1px solid rgba(220,38,38,0.28)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--error)' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 20, marginTop: 8 },
  cancelBtn: { padding: '10px 24px', borderRadius: 10, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, border: 'none', background: 'var(--accent-purple)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  candidateBox: { background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10, padding: '12px 14px', marginBottom: 20 },
  candidateName: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' },
  candidateSub: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 },
  optionRow: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 },
  optionCard: (active, disabled) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: '12px 14px',
    borderRadius: 12,
    border: active ? '2px solid var(--accent-purple)' : '1px solid var(--border)',
    background: active ? 'rgba(124,58,237,0.08)' : 'var(--bg-card)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.55 : 1,
    textAlign: 'left',
  }),
  optionTitle: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 },
  optionDesc: { fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 },
  hintBox: {
    fontSize: 12,
    color: 'var(--text-secondary)',
    background: 'rgba(45,140,255,0.08)',
    border: '1px solid rgba(45,140,255,0.2)',
    borderRadius: 10,
    padding: '10px 12px',
    marginBottom: 16,
    lineHeight: 1.5,
  },
};

const isGoogleMeetLink = (url) => /meet\.google\.com/i.test(String(url || '').trim());
// const ZOOM_PENDING_LINK = 'https://zoom.us/j/pending';

export default function ScheduleInterviewModal({ application, onClose, onScheduled }) {
  const stackFields = useMediaQuery('(max-width: 520px)');
  const row2 = { ...s.row, gridTemplateColumns: stackFields ? 'minmax(0,1fr)' : '1fr 1fr' };
  const { user } = useAuthStore();
  const candidate = application?.candidateId || {};

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [panels, setPanels] = useState([]);
  const [googleConnected, setGoogleConnected] = useState(null);
  // const [zoomConnected, setZoomConnected] = useState(null);
  const [candidateTimezoneInfo, setCandidateTimezoneInfo] = useState({
    timezone: candidate.timezone || null,
    timezoneUpdatedAt: candidate.timezoneUpdatedAt || null,
    loading: true,
  });
  const [form, setForm] = useState({
    scheduledAt: '',
    duration: '45',
    meetingLink: '',
    // meetingProvider: 'google_meet',
    stage: application?.currentStage || '',
    notes: '',
    interviewPanelId: '',
    timezone: resolveRecruiterTimezone(user),
  });

  useEffect(() => {
    const tz = resolveRecruiterTimezone(user);
    setForm((f) => (f.timezone === tz ? f : { ...f, timezone: tz }));
  }, [user?.timezone]);

  useEffect(() => {
    let cancelled = false;
    if (!application?._id) {
      setCandidateTimezoneInfo({
        timezone: candidate.timezone || null,
        timezoneUpdatedAt: candidate.timezoneUpdatedAt || null,
        loading: false,
      });
      return undefined;
    }

    getApplicationById(application._id)
      .then((res) => {
        if (cancelled) return;
        const detail = res.data?.data || {};
        const detailCandidate = detail.candidate || {};
        const listCandidate = detail.application?.candidateId || candidate;
        setCandidateTimezoneInfo({
          timezone: detailCandidate.timezone || listCandidate.timezone || null,
          timezoneUpdatedAt:
            detailCandidate.timezoneUpdatedAt || listCandidate.timezoneUpdatedAt || null,
          loading: false,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setCandidateTimezoneInfo({
            timezone: candidate.timezone || null,
            timezoneUpdatedAt: candidate.timezoneUpdatedAt || null,
            loading: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [application?._id, candidate.timezone, candidate.timezoneUpdatedAt]);

  useEffect(() => {
    let cancelled = false;
    getSettingsData()
      .then((res) => {
        if (!cancelled) setPanels(res.data?.data?.panels || []);
      })
      .catch(() => {
        if (!cancelled) setPanels([]);
      });
    getGoogleConnectionStatus()
      .then((res) => {
        if (!cancelled) setGoogleConnected(Boolean(res.data?.data?.isConnected));
      })
      .catch(() => {
        if (!cancelled) setGoogleConnected(false);
      });
    // getZoomConnectionStatus()
    //   .then((res) => {
    //     if (!cancelled) setZoomConnected(Boolean(res.data?.data?.isConnected));
    //   })
    //   .catch(() => {
    //     if (!cancelled) setZoomConnected(false);
    //   });
    return () => {
      cancelled = true;
    };
  }, []);

  // useEffect(() => {
  //   if (googleConnected === null || zoomConnected === null) return;
  //   setForm((f) => {
  //     if (f.meetingProvider === 'zoom' && !zoomConnected) {
  //       return { ...f, meetingProvider: 'google_meet', meetingLink: '' };
  //     }
  //     if (f.meetingProvider === 'google_meet' && !googleConnected && zoomConnected) {
  //       return { ...f, meetingProvider: 'zoom', meetingLink: '' };
  //     }
  //     return f;
  //   });
  // }, [googleConnected, zoomConnected]);

  // const setMeetingProvider = (provider) => {
  //   if (provider === 'zoom' && !zoomConnected) return;
  //   setForm((f) => ({
  //     ...f,
  //     meetingProvider: provider,
  //     meetingLink: '',
  //   }));
  //   setError('');
  // };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const minScheduledAt = useMemo(
    () => minDatetimeLocalValue(form.timezone),
    [form.timezone],
  );

  useEffect(() => {
    if (!form.scheduledAt) return;
    const check = validateFutureDatetimeLocal(form.scheduledAt, form.timezone);
    if (!check.valid) {
      setForm((f) => ({ ...f, scheduledAt: '' }));
      setError(check.message);
    }
  }, [form.timezone]);

  const handleScheduledAtChange = (e) => {
    const value = e.target.value;
    if (!value) {
      setForm((f) => ({ ...f, scheduledAt: '' }));
      setError('');
      return;
    }
    const check = validateFutureDatetimeLocal(value, form.timezone);
    if (!check.valid) {
      toast.error(check.message);
      setError(check.message);
      return;
    }
    setError('');
    setForm((f) => ({ ...f, scheduledAt: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const dateCheck = validateFutureDatetimeLocal(form.scheduledAt, form.timezone);
    if (!dateCheck.valid) {
      setError(dateCheck.message);
      toast.error(dateCheck.message);
      return;
    }

    if (!isGoogleMeetLink(form.meetingLink)) {
      setError('Enter a valid Google Meet link (https://meet.google.com/...).');
      toast.error('Google Meet link is required for Google Calendar.');
      return;
    }

    const meetingLink = form.meetingLink.trim();

    setLoading(true);
    try {
      await scheduleInterview({
        applicationId: application._id,
        scheduledAt: form.scheduledAt,
        timezone: form.timezone,
        duration: Number(form.duration),
        meetingLink,
        stage: form.stage,
        notes: form.notes || undefined,
        interviewPanelId: form.interviewPanelId ? form.interviewPanelId : undefined,
      });
      onScheduled?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule interview.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.overlay}>
      <div style={{ ...s.modal, position: 'relative' }}>
        <FormSavingOverlay show={loading} label="Scheduling interview…" />
        <div style={s.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={18} color="var(--accent-purple-light)" />
            <span style={s.title}>Schedule Interview</span>
          </div>
          <button type="button" style={s.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        <div style={s.candidateBox}>
          <div style={s.candidateName}>{candidate.name || 'Candidate'}</div>
          <div style={s.candidateSub}>{application?.currentStage} · {candidate.phone || candidate.email || '—'}</div>
        </div>

        {error && <div style={s.error}><AlertCircle size={15} /> {error}</div>}

        <form onSubmit={handleSubmit}>
          <TimezoneSelector
            label="YOUR TIMEZONE (from Settings)"
            value={form.timezone}
            onChange={(tz) => setForm((f) => ({ ...f, timezone: tz }))}
            required
          />

          <div style={row2}>
            <div>
              <label style={s.label}>DATE &amp; TIME</label>
              <input
                style={{ ...s.input, marginBottom: 0 }}
                type="datetime-local"
                value={form.scheduledAt}
                min={minScheduledAt}
                onChange={handleScheduledAtChange}
                required
              />
            </div>
            <div>
              <label style={s.label}>DURATION</label>
              <select style={s.select} value={form.duration} onChange={set('duration')}>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
          </div>

          <CandidateInterviewTimePreview
            scheduledAt={form.scheduledAt}
            recruiterTimezone={form.timezone}
            candidateTimezone={candidateTimezoneInfo.timezone}
            candidateName={candidate.name}
            loading={candidateTimezoneInfo.loading}
          />

          <label style={s.label}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Layers size={13} color="var(--text-muted)" aria-hidden />
              INTERVIEW PANEL (optional)
            </span>
          </label>
          <select style={s.select} value={form.interviewPanelId} onChange={set('interviewPanelId')}>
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

          <label style={s.label}>GOOGLE MEET LINK (required)</label>
          <input
            style={s.input}
            placeholder="https://meet.google.com/abc-defg-hij"
            value={form.meetingLink}
            onChange={set('meetingLink')}
            required
          />
          {googleConnected === false && (
            <div style={{ ...s.hintBox, marginTop: -8 }}>
              <Link to="/settings" onClick={onClose}>Connect Google Calendar</Link> in Settings to auto-sync interview events.
            </div>
          )}
          {/* Zoom meeting platform — disabled for now
          <label style={s.label}>MEETING PLATFORM (choose one)</label>
          ...
          */}

          <label style={s.label}>STAGE</label>
          <input style={s.input} value={form.stage} onChange={set('stage')} placeholder="e.g. Interview" />

          <label style={s.label}>NOTES (optional)</label>
          <textarea style={s.textarea} placeholder="Any prep notes for the candidate..." value={form.notes} onChange={set('notes')} />

          <div style={s.footer}>
            <button style={s.cancelBtn} type="button" onClick={onClose}>Cancel</button>
            <button style={s.saveBtn} type="submit" disabled={loading}>
              {loading ? <SaveSpinner size={15} /> : <CheckCircle size={15} />}
              {loading ? 'Scheduling...' : 'Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
