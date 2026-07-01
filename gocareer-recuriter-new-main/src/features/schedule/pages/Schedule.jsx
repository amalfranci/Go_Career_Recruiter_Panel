import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Clock,
  Video,
  Link as LinkIcon,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CalendarDays,
  Ban,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import Loader from '../../../components/shared/Loader.jsx';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { getSchedule, cancelInterview } from '../api/schedule.api.js';
import CalendarSyncStatus from '../../../components/CalendarSyncStatus.jsx';
import RescheduleInterviewModal from '../components/RescheduleInterviewModal.jsx';
import CancelInterviewDialog from '../components/CancelInterviewDialog.jsx';
import {
  canCancelInterview,
  canJoinInterview,
  canRescheduleInterview,
  getInterviewActionHint,
} from '../utils/interviewActions.js';
import '../styles/schedule.css';

const STATUS_ACCENT = {
  upcoming: '#3b82f6',
  live: '#10b981',
  completed: '#94a3b8',
  cancelled: '#ef4444',
};

const STATUSES = ['all', 'upcoming', 'live', 'completed', 'cancelled'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const fmt = (d) =>
  new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

function InterviewCard({ interview, onReschedule, onCancel, onRefresh, index = 0 }) {
  const candidate = interview.candidateId || {};
  const job = interview.jobId || {};
  const panel =
    interview.interviewPanelId && typeof interview.interviewPanelId === 'object'
      ? interview.interviewPanelId
      : null;
  const showReschedule = canRescheduleInterview(interview);
  const showCancel = canCancelInterview(interview);
  const showJoin = canJoinInterview(interview);
  const actionHint = getInterviewActionHint(interview);
  const accent = STATUS_ACCENT[interview.status] || '#8b5cf6';

  return (
    <article
      className={`schedule-interview-card${interview.status === 'live' ? ' schedule-interview-card--live' : ''}`}
      style={{ '--status-accent': accent, animationDelay: `${index * 0.05}s` }}
    >
      <div className="schedule-card-top">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 className="schedule-card-title">{candidate.name || 'Candidate'}</h3>
            {interview.status === 'live' && (
              <span className="schedule-badge schedule-badge--live">Live now</span>
            )}
          </div>
          <p className="schedule-card-sub">
            {interview.stage} · {job.title || '—'}
            {panel?.name ? ` · ${panel.name}` : ''}
          </p>
          <CalendarSyncStatus interview={interview} onSynced={onRefresh} compact />
        </div>
        <span className={`schedule-badge schedule-badge--${interview.status}`}>{interview.status}</span>
      </div>

      <div className="schedule-meta-row">
        <span className="schedule-meta-item">
          <Clock size={12} /> {interview.duration} min
        </span>
        <span className="schedule-meta-item">
          <Video size={12} /> Video call
        </span>
        <span className="schedule-stage-pill">{interview.stage}</span>
      </div>

      <div className="schedule-link-box">
        <LinkIcon size={14} />
        <span className="schedule-link-text">{interview.meetingLink}</span>
        {showJoin && (
          <button type="button" className="schedule-btn-join" onClick={() => window.open(interview.meetingLink, '_blank')}>
            <Video size={12} /> Join
          </button>
        )}
      </div>

      {(showReschedule || showCancel) && (
        <div className="schedule-card-actions">
          {showReschedule && (
            <button type="button" className="schedule-btn-outline" onClick={() => onReschedule(interview)}>
              <RefreshCw size={13} /> Reschedule
            </button>
          )}
          {showCancel && (
            <button type="button" className="schedule-btn-outline schedule-btn-outline--danger" onClick={() => onCancel(interview)}>
              <Ban size={13} /> Cancel interview
            </button>
          )}
        </div>
      )}

      {actionHint && (
        <p className="schedule-action-hint">{actionHint}</p>
      )}

      {interview.notes && (
        <p style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.5 }}>
          {interview.notes}
        </p>
      )}
    </article>
  );
}

function MiniCalendar({ selectedDate, onSelect, interviews }) {
  const [month, setMonth] = useState(new Date(selectedDate));
  const year = month.getFullYear();
  const mon = month.getMonth();
  const firstDay = new Date(year, mon, 1).getDay();
  const daysInMonth = new Date(year, mon + 1, 0).getDate();
  const today = new Date();
  const interviewDays = new Set(
    interviews
      .map((i) => {
        const d = new Date(i.scheduledAt);
        return d.getMonth() === mon && d.getFullYear() === year ? d.getDate() : null;
      })
      .filter(Boolean),
  );

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="schedule-mini-cal">
      <div className="schedule-mini-cal-header">
        <button type="button" className="schedule-icon-btn" onClick={() => setMonth(new Date(year, mon - 1))} aria-label="Previous month">
          <ChevronLeft size={16} />
        </button>
        <span className="schedule-mini-cal-title">
          {MONTHS[mon]} {year}
        </span>
        <button type="button" className="schedule-icon-btn" onClick={() => setMonth(new Date(year, mon + 1))} aria-label="Next month">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="schedule-mini-grid">
        {DAYS.map((d) => (
          <div key={d} className="schedule-mini-weekday">
            {d[0]}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const sel = new Date(selectedDate);
          const isActive = sel.getDate() === d && sel.getMonth() === mon && sel.getFullYear() === year;
          const isToday = today.getDate() === d && today.getMonth() === mon && today.getFullYear() === year;
          return (
            <div
              key={d}
              className={`schedule-mini-day${isActive ? ' schedule-mini-day--active' : ''}${isToday && !isActive ? ' schedule-mini-day--today' : ''}`}
              onClick={() => onSelect(new Date(year, mon, d))}
              onKeyDown={(e) => e.key === 'Enter' && onSelect(new Date(year, mon, d))}
              role="button"
              tabIndex={0}
            >
              {d}
              {interviewDays.has(d) && !isActive && <span className="schedule-mini-dot" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Schedule() {
  const isMobile = useLayoutMobile();
  const [view, setView] = useState('day');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [reschedulingInterview, setReschedulingInterview] = useState(null);
  const [cancellingInterview, setCancellingInterview] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const queryClient = useQueryClient();

  const weekStart = new Date(selectedDate);
  weekStart.setDate(selectedDate.getDate() - selectedDate.getDay());
  const from = new Date(weekStart);
  from.setHours(0, 0, 0, 0);
  const to = new Date(weekStart);
  to.setDate(to.getDate() + 6);
  to.setHours(23, 59, 59, 999);

  const { data, isLoading } = useQuery({
    queryKey: ['interviews', from.toISOString()],
    queryFn: () => getSchedule({ from: from.toISOString(), to: to.toISOString() }).then((r) => r.data),
    refetchInterval: 60_000,
  });

  const interviews = data?.data || [];

  const byDayAndStatus = interviews
    .filter((i) => view === 'week' || new Date(i.scheduledAt).toDateString() === selectedDate.toDateString())
    .filter((i) => statusFilter === 'all' || i.status === statusFilter)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const refresh = () => queryClient.invalidateQueries(['interviews']);

  const handleConfirmCancel = async () => {
    if (!cancellingInterview) return;
    setCancelling(true);
    try {
      await cancelInterview(cancellingInterview._id);
      toast.success('Interview cancelled');
      setCancellingInterview(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel interview');
    } finally {
      setCancelling(false);
    }
  };

  const liveCount = byDayAndStatus.filter((i) => i.status === 'live').length;

  return (
    <div className="schedule-page">
      <div className="schedule-page-header">
        <PageHeader
          breadcrumb={['Workspace', 'Schedule']}
          title="Interview calendar"
          description="Plan, join, and manage candidate interviews across your hiring week."
        />
      </div>

      <div className="schedule-toolbar">
        <div className="schedule-view-toggle">
          <button
            type="button"
            className={`schedule-view-btn${view === 'day' ? ' schedule-view-btn--active' : ''}`}
            onClick={() => setView('day')}
          >
            Day view
          </button>
          <button
            type="button"
            className={`schedule-view-btn${view === 'week' ? ' schedule-view-btn--active' : ''}`}
            onClick={() => setView('week')}
          >
            Week view
          </button>
        </div>
        <div className="schedule-status-row">
          {STATUSES.map((st) => {
            const color = STATUS_ACCENT[st] || '#8b5cf6';
            return (
              <button
                key={st}
                type="button"
                className={`schedule-status-chip${statusFilter === st ? ' schedule-status-chip--active' : ''}`}
                style={{ '--chip-color': color }}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'all' ? 'All' : st}
              </button>
            );
          })}
        </div>
      </div>

      <div className="schedule-body">
        <main className="schedule-main">
          <div className="schedule-kpi-row">
            <div className="schedule-week-strip">
              {weekDays.map((d) => {
                const isToday = d.toDateString() === new Date().toDateString();
                const isActive = d.toDateString() === selectedDate.toDateString();
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    className={`schedule-day-pill${isActive ? ' schedule-day-pill--active' : ''}${isToday && !isActive ? ' schedule-day-pill--today' : ''}`}
                    onClick={() => setSelectedDate(d)}
                  >
                    <span className="schedule-day-name">{DAYS[d.getDay()]}</span>
                    <span className="schedule-day-num">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
            {!isMobile && (
              <div className="schedule-inline-stats">
                <div className="schedule-inline-stat">
                  <div className="schedule-inline-stat-value" style={{ color: 'var(--text-primary)' }}>
                    {byDayAndStatus.length}
                  </div>
                  <div className="schedule-inline-stat-label">Scheduled</div>
                </div>
                <div className="schedule-inline-stat">
                  <div className="schedule-inline-stat-value" style={{ color: '#10b981' }}>
                    {liveCount}
                  </div>
                  <div className="schedule-inline-stat-label">Live</div>
                </div>
              </div>
            )}
          </div>

          {isLoading ? (
            <Loader />
          ) : byDayAndStatus.length === 0 ? (
            <div className="schedule-empty">
              <div className="schedule-empty-icon">
                <CalendarDays size={36} strokeWidth={1.5} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700 }}>No interviews scheduled</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)', maxWidth: 360, marginInline: 'auto' }}>
                {view === 'week'
                  ? 'Nothing this week for the selected filter.'
                  : `Nothing on ${selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}.`}
                {' '}
                Schedule from a candidate&apos;s kanban card.
              </p>
            </div>
          ) : (
            <div className="schedule-timeline">
              {byDayAndStatus.map((interview, index) => (
                <div key={interview._id} className="schedule-timeline-item" style={{ animationDelay: `${index * 0.05}s` }}>
                  <div className="schedule-time-col">
                    {fmt(interview.scheduledAt)}
                    {interview.timezoneMap?.recruiter?.displayTime && (
                      <span style={{ display: 'block', fontSize: 10, color: 'var(--text-muted)', marginTop: 4, maxWidth: 120, lineHeight: 1.3 }}>
                        {interview.scheduledAtTimezone?.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <InterviewCard
                    interview={interview}
                    onReschedule={setReschedulingInterview}
                    onCancel={setCancellingInterview}
                    onRefresh={refresh}
                    index={index}
                  />
                </div>
              ))}
            </div>
          )}
        </main>

        <aside className="schedule-aside">
          <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} interviews={interviews} />
          <div className="schedule-stats-panel">
            <p className="schedule-stats-title">Week summary</p>
            {[
              ['This week', interviews.length, 'var(--text-primary)'],
              ['Upcoming', interviews.filter((i) => i.status === 'upcoming').length, '#3b82f6'],
              ['Live', interviews.filter((i) => i.status === 'live').length, '#10b981'],
              ['Completed', interviews.filter((i) => i.status === 'completed').length, '#94a3b8'],
              ['Cancelled', interviews.filter((i) => i.status === 'cancelled').length, '#ef4444'],
            ].map(([label, val, color]) => (
              <div key={label} className="schedule-stat-row">
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color }}>{val}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {reschedulingInterview && (
        <RescheduleInterviewModal
          interview={reschedulingInterview}
          onClose={() => setReschedulingInterview(null)}
          onSaved={() => {
            refresh();
            setReschedulingInterview(null);
          }}
        />
      )}

      {cancellingInterview && (
        <CancelInterviewDialog
          interview={cancellingInterview}
          loading={cancelling}
          onClose={() => !cancelling && setCancellingInterview(null)}
          onConfirm={handleConfirmCancel}
        />
      )}
    </div>
  );
}
