import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  Users,
  FileSignature,
  Calendar,
  RefreshCw,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PageShell, FadeIn, staggerContainer } from '@/components/motion';
import { Button } from '@/components/ui/button';
import { getDashboardStats } from '@/features/dashboard/api/dashboard.api';
import { useAuthStore } from '@/app/store/auth.store';
import { RecruiterVerificationTopBanner } from '@/features/auth/components/RecruiterVerificationTopBanner';
import { useRecruiterVerificationGate } from '@/features/auth/hooks/useRecruiterVerificationGate';
import { timeAgo, initials } from '@/lib/format';
import { ExecutiveKpiCard } from '@/features/dashboard/components/ExecutiveKpiCard';
import { VolumeTrendChart } from '@/features/dashboard/components/VolumeTrendChart';
import {
  PipelineStagesPanel,
  StatusBreakdownPanel,
} from '@/features/dashboard/components/PipelineStagesPanel';
import { ActivityFeedPanel } from '@/features/dashboard/components/ActivityFeedPanel';
import { TopJobsPanel } from '@/features/dashboard/components/TopJobsPanel';
import { HiringGoalsPanel } from '@/features/dashboard/components/HiringGoalsPanel';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const company = user?.companyName || 'your company';

  const { data: raw, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['dashboard-stats', 1],
    queryFn: () =>
      getDashboardStats({ applicantsPage: 1, applicantsLimit: 8 }).then(
        (r) => r.data?.data || r.data || {},
      ),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const { showBanner: showVerifyBanner } = useRecruiterVerificationGate();

  const stats = raw?.stats || {};
  const stat = (key, fallback = 0) => stats[key] ?? fallback;
  const applicants = raw?.recentApplicants?.items || [];
  const jobsPosted = raw?.jobsPosted || {};
  const actionAlert = raw?.actionAlert;
  const volumeTrend = raw?.volumeTrend || [];
  const pipeline = raw?.pipeline || [];
  const topJobs = raw?.topJobs || [];
  const activityFeed = raw?.activityFeed || [];
  const statusBreakdown = raw?.statusBreakdown || {};
  const goals = raw?.goals || {};

  return (
    <PageShell className="relative">
      <RecruiterVerificationTopBanner className="relative z-[1] mb-4 sm:mb-6" />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden opacity-80" aria-hidden>
        <div className="absolute -left-20 top-0 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />
        <div className="absolute right-0 top-8 h-48 w-48 rounded-full bg-brand-soft/20 blur-3xl" />
      </div>

      <FadeIn className="relative mb-4 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-6 lg:p-8 sm:mb-6">
        <div className="command-hero-glow" aria-hidden />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              Overview · Executive Command
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Recruiting command center
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Live view of {company}&apos;s hiring pipeline — roles, candidates, interviews, and
              offers synced from GoCareer.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="command-pill">Last 30 days</span>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-xl border-[var(--border-subtle)]"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              {isFetching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Refresh
            </Button>
          </div>
        </div>
      </FadeIn>

      {actionAlert && !showVerifyBanner && (
        <FadeIn className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-brand" />
            <div>
              <p className="text-sm font-semibold">{actionAlert.title}</p>
              <p className="text-xs text-[var(--text-muted)]">{actionAlert.message}</p>
            </div>
          </div>
          {actionAlert.cta && (
            <Button
              size="sm"
              className="rounded-xl bg-brand hover:bg-brand-hover"
              onClick={() => navigate(actionAlert.path || '/offers')}
            >
              {actionAlert.cta}
            </Button>
          )}
        </FadeIn>
      )}

      {isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <Loader2 className="h-9 w-9 animate-spin text-brand" />
        </div>
      ) : (
        <div className="relative space-y-4">
          <motion.div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            <ExecutiveKpiCard
              index={0}
              label="Active roles"
              value={String(stat('activeJobs'))}
              hint={`+${stat('newJobsWeek')} new this week · ${jobsPosted.total ?? 0} published`}
              icon={Briefcase}
              onClick={() => navigate('/jobs/manage')}
            />
            <ExecutiveKpiCard
              index={1}
              label="Talent pool"
              value={String(stat('totalCandidates'))}
              delta={stat('applicantDeltaPct')}
              deltaLabel="applicants vs prior week"
              hint={`+${stat('newApplicantsWeek')} applications this week`}
              icon={Users}
              onClick={() => navigate('/candidates')}
            />
            <ExecutiveKpiCard
              index={2}
              label="Hired this month"
              value={String(stat('hiredThisMonth'))}
              hint={`${stat('offerPending')} offers in progress`}
              icon={FileSignature}
              onClick={() => navigate('/offers/manage')}
            />
            <ExecutiveKpiCard
              index={3}
              label="Interviews scheduled"
              value={String(stat('interviewsScheduled'))}
              hint="Upcoming & live sessions"
              icon={Calendar}
              onClick={() => navigate('/schedule')}
            />
          </motion.div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <FadeIn className="xl:col-span-2">
              <VolumeTrendChart data={volumeTrend} />
            </FadeIn>
            <FadeIn delay={0.06}>
              <HiringGoalsPanel goals={goals} jobsPosted={jobsPosted} />
            </FadeIn>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <FadeIn delay={0.08}>
              <PipelineStagesPanel pipeline={pipeline} total={stat('pipelineTotal')} />
            </FadeIn>
            <FadeIn delay={0.1}>
              <StatusBreakdownPanel breakdown={statusBreakdown} />
            </FadeIn>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <FadeIn delay={0.12} className="xl:col-span-2">
              <TopJobsPanel jobs={topJobs} />
            </FadeIn>
            <FadeIn delay={0.14} className="min-h-[320px]">
              <ActivityFeedPanel events={activityFeed} />
            </FadeIn>
          </div>

          <FadeIn delay={0.16} className="command-panel overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight">Recent candidates</h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">Latest applications</p>
              </div>
              <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs text-brand" asChild>
                <Link to="/candidates">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {applicants.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">
                  No recent applicants. Post a role to start receiving applications.
                </p>
              ) : (
                applicants.map((a, i) => (
                  <motion.div
                    key={a._id || a.id || i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <div className="grid size-9 place-items-center rounded-full bg-brand/10 text-[11px] font-semibold text-brand">
                      {initials(a.candidateName || a.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {a.candidateName || a.name || 'Candidate'}
                      </div>
                      <div className="truncate text-xs text-[var(--text-muted)]">
                        {a.jobTitle || a.role || '—'}
                      </div>
                    </div>
                    <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium sm:inline-flex">
                      {a.stage || a.status || 'Applied'}
                    </span>
                    <span className="hidden text-xs text-[var(--text-muted)] md:block">
                      {timeAgo(a.appliedAt || a.createdAt || a.date)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-xl text-xs"
                      onClick={() =>
                        navigate(`/candidates${a.jobId ? `?jobId=${a.jobId}` : ''}`)
                      }
                    >
                      Review
                    </Button>
                  </motion.div>
                ))
              )}
            </div>
          </FadeIn>
        </div>
      )}
    </PageShell>
  );
}
