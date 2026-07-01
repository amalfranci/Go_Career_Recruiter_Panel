import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Target,
  Users,
  Trophy,
  Calendar,
  Briefcase,
  RefreshCw,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import Header from '../../../components/shared/Header.jsx';
import StatsCard from '../components/StatsCard.jsx';
import QuickActions from '../components/QuickActions.jsx';
import JobsPostedByType from '../components/JobsPostedByType.jsx';
import { getDashboardStats } from '../api/dashboard.api.js';
import { getMe, getRecruiterVerificationStatus } from '../../auth/api/auth.api.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import '../styles/dashboard.css';

const APPLICANTS_PAGE_SIZE = 5;

const JOB_TYPE_LABEL = {
  job: 'Job',
  internship: 'Internship',
  consultant: 'Consulting',
};

const s = {
  page: { display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100dvh', overflow: 'hidden', minWidth: 0 },
  body: (compact) => ({
    flex: 1,
    overflowY: 'auto',
    padding: compact ? '16px' : '24px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 16 : 22,
    WebkitOverflowScrolling: 'touch',
  }),
  banner: (color, compact) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    background: `rgba(${color},0.1)`,
    border: `1px solid rgba(${color},0.25)`,
    borderRadius: 14,
    padding: compact ? '12px 14px' : '14px 20px',
  }),
  bannerLeft: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: '1 1 200px' },
  bannerText: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  bannerSub: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.45 },
  bannerBtn: (color) => ({
    padding: '8px 16px',
    borderRadius: 10,
    border: 'none',
    background: `rgb(${color})`,
    color: '#fff',
    fontSize: 12,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
  }),
  statsRow: (cols) => ({ display: 'grid', gridTemplateColumns: cols, gap: 14, minWidth: 0 }),
  sectionTitle: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' },
  recentBox: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 18,
    padding: 'clamp(18px, 4vw, 24px)',
  },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 },
  viewAll: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--accent-purple-light)',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
  },
  applicantRow: (compact, isLast) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    padding: compact ? '10px 0' : '12px 0',
    borderBottom: isLast ? 'none' : '1px solid var(--border)',
  }),
  applicantLeft: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  avatar: (color) => ({
    width: 42,
    height: 42,
    borderRadius: 12,
    background: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
    color: '#fff',
    flexShrink: 0,
  }),
  applicantName: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
  applicantRole: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 },
  stageBadge: {
    fontSize: 11,
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: 20,
    background: 'rgba(124, 58, 237, 0.12)',
    color: 'var(--accent-purple-light)',
    marginTop: 4,
    display: 'inline-block',
  },
  typeBadge: {
    fontSize: 10,
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 20,
    background: 'var(--bg-secondary)',
    color: 'var(--text-muted)',
    marginLeft: 6,
  },
  tagHired: { background: 'rgba(16,185,129,0.15)', color: '#10b981' },
  tagRejected: { background: 'rgba(239,68,68,0.12)', color: '#ef4444' },
  date: { fontSize: 12, color: 'var(--text-muted)' },
  emptyCard: {
    background: 'var(--bg-secondary)',
    border: '1px dashed var(--border-light)',
    borderRadius: 14,
    padding: '24px 20px',
    color: 'var(--text-secondary)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 1.6,
  },
  metaRow: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  heroPill: {
    fontSize: 12,
    fontWeight: 600,
    padding: '5px 12px',
    borderRadius: 20,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
  refreshBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-secondary)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  pager: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
    paddingTop: 14,
    borderTop: '1px solid var(--border)',
  },
  pagerBtn: (disabled) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: disabled ? 'var(--bg-secondary)' : 'var(--bg-card)',
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    fontSize: 12,
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
  }),
  pagerInfo: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 },
};

function getFirstName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'there';
  return trimmed.split(/\s+/)[0];
}

function DashboardSkeleton({ statCols }) {
  return (
    <>
      <div style={s.statsRow(statCols)}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="dash-skeleton" style={{ height: 130 }} />
        ))}
      </div>
      <div className="dash-skeleton" style={{ height: 140 }} />
      <div className="dash-skeleton" style={{ height: 320 }} />
    </>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const isMobile = useLayoutMobile();
  const isXs = useMediaQuery('(max-width: 480px)');
  const { user, accessToken, setAuth } = useAuthStore();
  const [applicantsPage, setApplicantsPage] = useState(1);

  const {
    data: raw,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-stats', applicantsPage],
    queryFn: () =>
      getDashboardStats({ applicantsPage, applicantsLimit: APPLICANTS_PAGE_SIZE }).then(
        (r) => r.data?.data || r.data || {}
      ),
    refetchInterval: 30_000,
    staleTime: 15_000,
    placeholderData: (prev) => prev,
  });

  const { data: verification } = useQuery({
    queryKey: ['recruiter-verification-status'],
    queryFn: () => getRecruiterVerificationStatus().then((r) => r.data?.data || null),
    enabled: user?.role === 'recruiter',
  });

  useEffect(() => {
    const syncAuthWhenApproved = async () => {
      if (user?.role !== 'recruiter') return;
      if (!verification || verification.status !== 'approved') return;
      if (user?.isVerified) return;
      try {
        const meRes = await getMe();
        setAuth(meRes.data?.data, accessToken);
      } catch {
        /* ignore */
      }
    };
    syncAuthWhenApproved();
  }, [verification?.status, user?.role, user?.isVerified, setAuth, accessToken]);

  const stats = raw?.stats || {};
  const statValue = (key, fallback = 0) => stats[key] ?? fallback;
  const applicants = raw?.recentApplicants?.items || [];
  const applicantsPagination = raw?.recentApplicants?.pagination || {
    page: 1,
    limit: APPLICANTS_PAGE_SIZE,
    totalRecords: 0,
    totalPages: 1,
  };
  const jobsPosted = raw?.jobsPosted || {};
  const actionAlert = raw?.actionAlert;
  const recruiter = raw?.recruiter || {};

  const displayName = recruiter.name || user?.name || '';
  const firstName = getFirstName(displayName);
  const companyName = recruiter.companyName || user?.companyName || 'your company';

  const verificationStatus = verification?.status || (user?.isVerified ? 'approved' : 'not_submitted');
  const shouldShowVerificationBanner = user?.role === 'recruiter' && verificationStatus !== 'approved';
  const isVerificationPending = verificationStatus === 'pending';
  const verificationBannerColor = isVerificationPending ? '59,130,246' : '245,158,11';
  const verificationIconColor = isVerificationPending ? '#3b82f6' : '#f59e0b';

  const statCols = isXs ? 'minmax(0,1fr)' : isMobile ? 'repeat(2, minmax(0,1fr))' : 'repeat(4, minmax(0,1fr))';
  const quickCols = isXs || isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))';
  const jobsCols = isXs ? 'minmax(0,1fr)' : 'repeat(3, minmax(0, 1fr))';

  const { page, totalPages, totalRecords } = applicantsPagination;
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div style={s.page} className="dash-page">
      <Header
        title={`Welcome back, ${firstName}`}
        subtitle={`${companyName} · hiring overview`}
        showSearch={false}
        actions={
          <button type="button" style={s.refreshBtn} onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw size={14} style={isFetching ? { animation: 'dash-spin 1s linear infinite' } : undefined} />
            {isFetching ? 'Updating…' : 'Refresh'}
          </button>
        }
      />

      <div style={s.body(isMobile)}>
        {isLoading && !raw ? (
          <DashboardSkeleton statCols={statCols} />
        ) : (
          <>
            <div className="dash-enter" style={s.metaRow}>
              <span style={s.heroPill}>
                <Briefcase size={14} /> {jobsPosted.total ?? statValue('activeJobs')} jobs posted
              </span>
              <span style={s.heroPill}>
                <Users size={14} /> {statValue('totalCandidates')} candidates
              </span>
            </div>

            {shouldShowVerificationBanner && (
              <div className="dash-enter dash-enter-delay-1" style={s.banner(verificationBannerColor, isMobile)}>
                <div style={s.bannerLeft}>
                  <AlertTriangle size={18} color={verificationIconColor} />
                  <div>
                    <div style={s.bannerText}>Verify company before posting jobs</div>
                    <div style={s.bannerSub}>
                      Status:{' '}
                      {verificationStatus === 'pending'
                        ? 'Pending admin review'
                        : verificationStatus === 'rejected'
                          ? 'Rejected'
                          : 'Not submitted'}
                      {verification?.rejectionReason ? ` · ${verification.rejectionReason}` : ''}
                    </div>
                  </div>
                </div>
                <button type="button" style={s.bannerBtn(verificationBannerColor)} onClick={() => navigate('/verification')}>
                  {isVerificationPending ? 'View status' : 'Verify company'} <ChevronRight size={13} />
                </button>
              </div>
            )}

            {actionAlert && !shouldShowVerificationBanner && (
              <div className="dash-enter dash-enter-delay-1" style={s.banner('245,158,11', isMobile)}>
                <div style={s.bannerLeft}>
                  <AlertTriangle size={18} color="#f59e0b" />
                  <div>
                    <div style={s.bannerText}>{actionAlert.title}</div>
                    <div style={s.bannerSub}>{actionAlert.message}</div>
                  </div>
                </div>
                {actionAlert.cta && (
                  <button type="button" style={s.bannerBtn('245,158,11')} onClick={() => navigate(actionAlert.path || '/offers')}>
                    {actionAlert.cta} <ChevronRight size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="dash-enter dash-enter-delay-2" style={s.statsRow(statCols)}>
              <StatsCard
                icon={Target}
                value={statValue('activeJobs')}
                label="Active jobs"
                sublabel="Published roles"
                accent="linear-gradient(90deg, #7c3aed, #a78bfa)"
                onClick={() => navigate('/jobs')}
              />
              <StatsCard
                icon={Users}
                value={statValue('totalCandidates')}
                label="Total candidates"
                badge={statValue('newApplicantsWeek') > 0 ? `+${statValue('newApplicantsWeek')} this week` : undefined}
                accent="linear-gradient(90deg, #3b82f6, #60a5fa)"
                onClick={() => navigate('/candidates')}
              />
              <StatsCard
                icon={Trophy}
                value={statValue('hiredThisMonth')}
                label="Hired this month"
                accent="linear-gradient(90deg, #10b981, #34d399)"
              />
              <StatsCard
                icon={Calendar}
                value={statValue('interviewsScheduled')}
                label="Upcoming interviews"
                badge={statValue('offerPending') > 0 ? `${statValue('offerPending')} offers` : undefined}
                badgeColor="#ec4899"
                accent="linear-gradient(90deg, #f59e0b, #fbbf24)"
                onClick={() => navigate('/schedule')}
              />
            </div>

            <JobsPostedByType jobsPosted={jobsPosted} cols={jobsCols} />

            <section className="dash-enter dash-enter-delay-3">
              <div style={s.sectionTitle}>Quick navigation</div>
              <QuickActions cols={quickCols} showVerification={shouldShowVerificationBanner} />
            </section>

            <div className="dash-enter dash-enter-delay-4" style={s.recentBox}>
              <div style={s.sectionHeader}>
                <div>
                  <div style={s.sectionTitle}>Recent applicants</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Top 5 per page · {totalRecords} total
                  </div>
                </div>
                {totalRecords > 0 && (
                  <button type="button" style={s.viewAll} onClick={() => navigate('/candidates')}>
                    View all →
                  </button>
                )}
              </div>

              {applicants.length === 0 ? (
                <div style={s.emptyCard}>
                  No applications yet. Post a job to start receiving candidates.
                  <div style={{ marginTop: 14 }}>
                    <button type="button" style={{ ...s.bannerBtn('124,58,237'), margin: '0 auto' }} onClick={() => navigate('/jobs')}>
                      Go to jobs <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {applicants.map((a, idx) => (
                    <div
                      key={a.id || idx}
                      className="dash-applicant-row"
                      style={s.applicantRow(isMobile, idx === applicants.length - 1)}
                      onClick={() => navigate('/candidates')}
                      onKeyDown={(e) => e.key === 'Enter' && navigate('/candidates')}
                      role="button"
                      tabIndex={0}
                    >
                      <div style={s.applicantLeft}>
                        <div style={s.avatar(a.color || '#7c3aed')}>{a.initials || '?'}</div>
                        <div style={{ minWidth: 0 }}>
                          <div style={s.applicantName}>{a.name}</div>
                          <div style={s.applicantRole}>{a.role}</div>
                          <span style={s.stageBadge}>{a.stage}</span>
                          {a.jobType && (
                            <span style={s.typeBadge}>{JOB_TYPE_LABEL[a.jobType] || a.jobType}</span>
                          )}
                          {a.tag && (
                            <span
                              style={{
                                ...s.stageBadge,
                                ...(a.tag === 'Hired' ? s.tagHired : s.tagRejected),
                                marginLeft: 6,
                              }}
                            >
                              {a.tag}
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={s.date}>{a.date}</div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                      </div>
                    </div>
                  ))}

                  {totalRecords > APPLICANTS_PAGE_SIZE && (
                    <div style={s.pager}>
                      <button
                        type="button"
                        style={s.pagerBtn(!canPrev)}
                        disabled={!canPrev}
                        onClick={() => canPrev && setApplicantsPage((p) => p - 1)}
                      >
                        <ChevronLeft size={16} /> Previous
                      </button>
                      <span style={s.pagerInfo}>
                        Page {page} of {totalPages}
                      </span>
                      <button
                        type="button"
                        style={s.pagerBtn(!canNext)}
                        disabled={!canNext}
                        onClick={() => canNext && setApplicantsPage((p) => p + 1)}
                      >
                        Next <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
