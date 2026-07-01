import { useMemo, useState, useEffect, useDeferredValue } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search,
  Briefcase,
  GraduationCap,
  UserCog,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react';
import {
  PageShell,
  HoverLift,
  MotionStagger,
  staggerContainer,
  staggerItem,
} from '@/components/motion';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { JobRoleCard } from '@/components/jobs/job-role-card';
import { JobRoleCardSkeleton } from '@/components/jobs/job-role-card-skeleton';
import { getJobs, parseJobsResponse, getJobSummary, deleteJob } from '@/features/jobs/api/jobs.api';
import CreateJobModal from '@/features/jobs/components/CreateJobModal';
import EditJobModal from '@/features/jobs/components/EditJobModal';
import JobDetailModal from '@/features/jobs/components/JobDetailModal';
import JobsTableView from '@/features/jobs/components/JobsTableView';
import JobsPagination from '@/features/jobs/components/JobsPagination';
import { normalizeJobForCard } from '@/features/jobs/utils/normalizeJobForCard';
import { cn } from '@/lib/utils';

const tabs = ['All', 'Published', 'Draft', 'Not approved', 'Closed'];
const PAGE_SIZE = 12;

const TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'job', label: 'Jobs' },
  { value: 'internship', label: 'Internships' },
  { value: 'consultant', label: 'Consulting' },
];

const CATEGORY_ICONS = {
  job: Briefcase,
  internship: GraduationCap,
  consultant: UserCog,
};

function tabToStatus(tab) {
  if (tab === 'Published') return 'published';
  if (tab === 'Draft') return 'draft';
  if (tab === 'Closed') return 'closed';
  if (tab === 'Not approved') return undefined;
  return undefined;
}

function tabToModerationStatus(tab) {
  if (tab === 'Not approved') return 'rejected';
  return undefined;
}

export default function JobsPage() {
  const [tab, setTab] = useState('All');
  const [typeFilter, setTypeFilter] = useState('');
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q);
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const queryClient = useQueryClient();

  useEffect(() => {
    setPage(1);
  }, [tab, typeFilter, deferredQ]);

  const jobQueryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: deferredQ.trim() || undefined,
      status: tabToStatus(tab),
      moderationStatus: tabToModerationStatus(tab),
      selectedType: typeFilter || undefined,
    }),
    [page, deferredQ, tab, typeFilter],
  );

  const { data: jobsData, isLoading, isError, isFetching } = useQuery({
    queryKey: ['jobs', 'list', jobQueryParams],
    queryFn: () => getJobs(jobQueryParams).then(parseJobsResponse),
    placeholderData: keepPreviousData,
  });

  const { data: jobSummary } = useQuery({
    queryKey: ['jobs', 'summary'],
    queryFn: () => getJobSummary().then((res) => res.data?.data ?? res.data),
  });

  const jobList = jobsData?.jobs ?? [];
  const meta = jobsData?.meta ?? {
    page: 1,
    limit: PAGE_SIZE,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const typeCounts = useMemo(
    () => ({
      job: jobSummary?.job ?? 0,
      internship: jobSummary?.internship ?? 0,
      consultant: jobSummary?.consultant ?? 0,
    }),
    [jobSummary],
  );

  const hasAnyJobs = (jobSummary?.total ?? 0) > 0;

  const categories = useMemo(
    () => [
      { name: 'Jobs', count: typeCounts.job, key: 'job' },
      { name: 'Internships', count: typeCounts.internship, key: 'internship' },
      { name: 'Consulting', count: typeCounts.consultant, key: 'consultant' },
    ],
    [typeCounts],
  );

  const typeFilterLabel = TYPE_FILTER_OPTIONS.find((o) => o.value === typeFilter)?.label;

  const filtered = useMemo(() => jobList.map(normalizeJobForCard), [jobList]);

  const totalApplicants = useMemo(
    () => filtered.reduce((sum, j) => sum + (j.metrics?.total ?? 0), 0),
    [filtered],
  );

  const resultsLabel = useMemo(() => {
    if (isLoading && !jobsData) return 'Loading…';
    const total = meta.totalRecords ?? 0;
    const parts = [
      `${total} role${total === 1 ? '' : 's'}`,
      `${totalApplicants} application${totalApplicants === 1 ? '' : 's'} on this page`,
    ];
    if (typeFilter) parts.push(typeFilterLabel);
    if (isFetching && jobsData) parts.push('Updating…');
    return parts.join(' · ');
  }, [isLoading, jobsData, isFetching, meta.totalRecords, totalApplicants, typeFilter, typeFilterLabel]);

  const handleDeleteJob = async (cardJob) => {
    const title = cardJob.title || 'this job';
    if (
      !window.confirm(
        `Delete "${title}" permanently? This removes all applications, interviews, and offer letters for this role.`,
      )
    ) {
      return;
    }
    try {
      await deleteJob(cardJob.id);
      if (editingJob?.id === cardJob.id) setEditingJob(null);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  return (
    <>
    <PageShell>
      <PageHeader
        breadcrumb={['Workspace', 'Jobs']}
        title="Open Roles & Hiring Pipelines"
        description="Manage postings, pipelines, and candidate applications in one place."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-full" asChild>
              <Link to="/kanbans">
                <LayoutGrid className="h-3.5 w-3.5" />
                Pipelines
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              className="btn-premium-gradient h-9 gap-1.5 rounded-full"
              onClick={() => setShowCreate(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Post new job
            </Button>
          </>
        }
      />

      <motion.div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {categories.map((c) => {
          const Icon = CATEGORY_ICONS[c.key] || Briefcase;
          const isActive = typeFilter === c.key;
          return (
            <motion.div key={c.key} variants={staggerItem}>
              <HoverLift>
                <button
                  type="button"
                  onClick={() => setTypeFilter((prev) => (prev === c.key ? '' : c.key))}
                  aria-pressed={isActive}
                  className={cn(
                    'premium-card interactive-card w-full rounded-2xl p-4 text-left transition-all',
                    isActive && 'ring-2 ring-primary/40 ring-offset-2 ring-offset-background',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl',
                      isActive ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="mt-4 text-sm font-semibold">{c.name}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {c.count} open role{c.count === 1 ? '' : 's'}
                    {isActive ? ' · filtered' : ''}
                  </div>
                </button>
              </HoverLift>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="premium-card overflow-hidden"
      >
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight">Active roles</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{resultsLabel}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center rounded-full border border-border bg-background p-0.5"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Card view"
                aria-pressed={viewMode === 'grid'}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors',
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors',
                  viewMode === 'table'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <List className="size-4" />
              </button>
            </div>
            <Button
              type="button"
              size="sm"
              className="btn-premium-gradient h-9 gap-1.5 rounded-full sm:hidden"
              onClick={() => setShowCreate(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Post job
            </Button>
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search title, department, skills…"
                className="h-9 w-full rounded-full border border-border bg-background pl-9 pr-4 text-xs outline-none transition-shadow focus:border-primary/40 focus:ring-2 focus:ring-primary/10 sm:w-64"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border-subtle)] px-4 py-2.5">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300',
                tab === t
                  ? 'btn-premium-gradient tab-pill-active scale-[1.02]'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5">
          {isLoading ? (
            <MotionStagger className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <JobRoleCardSkeleton key={i} index={i} />
              ))}
            </MotionStagger>
          ) : isError ? (
            <p className="py-16 text-center text-sm text-destructive">Could not load jobs.</p>
          ) : meta.totalRecords === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="grid size-14 place-items-center rounded-2xl bg-muted">
                <Briefcase className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                {!hasAnyJobs
                  ? 'Publish a role to receive applications and manage candidates through your pipeline.'
                  : 'No roles match your filters. Try another job type or status.'}
              </p>
              {!hasAnyJobs ? (
                <Button size="sm" className="btn-premium-gradient gap-1.5" onClick={() => setShowCreate(true)}>
                  <Plus className="h-3.5 w-3.5" />
                  Post your first job
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              {viewMode === 'table' ? (
                <JobsTableView
                  jobs={filtered}
                  onEdit={(j) => setEditingJob({ id: j.id, rawData: j.raw, title: j.title })}
                  onDelete={handleDeleteJob}
                  onView={(j) => setViewingJob(j)}
                />
              ) : (
                <MotionStagger className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((job, i) => (
                    <JobRoleCard
                      key={job.id}
                      job={job}
                      index={i}
                      onEdit={(j) => setEditingJob({ id: j.id, rawData: j.raw, title: j.title })}
                      onDelete={handleDeleteJob}
                      onView={(j) => setViewingJob(j)}
                    />
                  ))}
                </MotionStagger>
              )}
              <JobsPagination
                className="mt-5"
                page={meta.page}
                totalPages={meta.totalPages}
                totalRecords={meta.totalRecords}
                limit={meta.limit}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </motion.section>

    </PageShell>
    {showCreate ? (
      <CreateJobModal
        onClose={() => setShowCreate(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ['jobs'] })}
      />
    ) : null}
    {editingJob ? (
      <EditJobModal
        job={editingJob}
        onClose={() => setEditingJob(null)}
        onUpdated={() => queryClient.invalidateQueries({ queryKey: ['jobs'] })}
        onDeleted={() => queryClient.invalidateQueries({ queryKey: ['jobs'] })}
      />
    ) : null}
    {viewingJob ? (
      <JobDetailModal
        jobId={viewingJob.id}
        initialJob={viewingJob.raw}
        onClose={() => setViewingJob(null)}
      />
    ) : null}
    </>
  );
}
