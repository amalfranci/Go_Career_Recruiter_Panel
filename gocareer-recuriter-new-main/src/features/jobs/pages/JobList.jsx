import { useState, useMemo, useDeferredValue, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, LayoutGrid, Plus, Briefcase } from 'lucide-react';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import Header from '../../../components/shared/Header.jsx';
import JobCard from '../components/JobCard.jsx';
import JobCardSkeleton from '../components/JobCardSkeleton.jsx';
import CreateJobModal from '../components/CreateJobModal.jsx';
import EditJobModal from '../components/EditJobModal.jsx';
import { getJobs, parseJobsResponse, getJobSummary } from '../api/jobs.api.js';
import JobsPagination from '../components/JobsPagination.jsx';
import { getKanbanId } from '../utils/kanbanUsage.js';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { PAGE_FILL, PAGE_FILL_SCROLL, PAGE_FILL_SCROLL_COMPACT } from '@/lib/page-layout';
import { cn } from '@/lib/utils';
import { JOBS } from '../jobs.theme.js';
import '../styles/jobs-dashboard.css';

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'job', label: 'Jobs' },
  { value: 'internship', label: 'Internships' },
  { value: 'consultant', label: 'Consultant' },
];

const PAGE_SIZE = 12;

const s = {
  toolbar: (stack) => ({
    display: 'flex',
    flexDirection: stack ? 'column' : 'row',
    alignItems: stack ? 'stretch' : 'center',
    gap: 12,
    minWidth: 0,
  }),
  searchBox: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '9px 14px',
    minWidth: 0,
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: 13,
    color: 'var(--text-primary)',
    minWidth: 0,
  },
  typeSelect: (stack) => ({
    padding: '9px 14px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    minWidth: stack ? '100%' : 160,
  }),
  headerBtn: (primary) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 10,
    border: primary ? 'none' : '1px solid var(--border)',
    background: primary ? 'var(--accent-purple)' : 'var(--bg-card)',
    color: primary ? '#fff' : 'var(--text-primary)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  }),
  resultsMeta: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, margin: 0 },
};

export default function JobList() {
  const navigate = useNavigate();
  const isMobile = useLayoutMobile();
  const isWide = useMediaQuery('(min-width: 1200px)');
  const isTablet = useMediaQuery('(min-width: 700px)');

  const gridCols = isWide
    ? 'repeat(3, minmax(0, 1fr))'
    : isTablet
      ? 'repeat(2, minmax(0, 1fr))'
      : '1fr';
  const [showCreate, setShowCreate] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, typeFilter]);

  const jobQueryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      selectedType: typeFilter || undefined,
    }),
    [page, deferredSearch, typeFilter],
  );

  const { data: jobsData, isLoading, isFetching } = useQuery({
    queryKey: ['jobs', 'list', jobQueryParams],
    queryFn: () => getJobs(jobQueryParams).then(parseJobsResponse),
    placeholderData: keepPreviousData,
  });

  const { data: jobSummary } = useQuery({
    queryKey: ['jobs', 'summary'],
    queryFn: () => getJobSummary().then((res) => res.data?.data ?? res.data),
  });

  const list = jobsData?.jobs ?? [];
  const meta = jobsData?.meta ?? {
    page: 1,
    limit: PAGE_SIZE,
    totalRecords: 0,
    totalPages: 0,
  };

  const counts = useMemo(
    () => ({
      '': jobSummary?.total ?? meta.totalRecords,
      job: jobSummary?.job ?? 0,
      internship: jobSummary?.internship ?? 0,
      consultant: jobSummary?.consultant ?? 0,
    }),
    [jobSummary, meta.totalRecords],
  );

  const jobs = list;

  const typeFilterLabel = TYPE_OPTIONS.find((o) => o.value === typeFilter)?.label;

  const normalize = (job) => ({
    id: job._id,
    title: job.title,
    department: job.department?.name || job.department,
    location: job.location,
    status: job.status,
    selectedType: job.selectedType,
    workSetup: job.workSetup,
    employmentType: job.employmentType,
    skills: job.skills,
    daysOpen: job.createdAt
      ? Math.floor((Date.now() - new Date(job.createdAt)) / 86400000)
      : 0,
    manager: job.hiringManager?.name || '—',
    kanbanId: getKanbanId(job),
    rawData: job,
    metrics: {
      total: job.pipelineMetrics?.total ?? job.applicantsCount ?? 0,
      applied: job.pipelineMetrics?.applied ?? 0,
      interview: job.pipelineMetrics?.interview ?? 0,
      offered: job.pipelineMetrics?.offered ?? 0,
    },
  });

  return (
    <div className={cn('jobs-page', PAGE_FILL)}>
      <Header
        title="Jobs"
        subtitle="Manage listings, pipelines, and hiring progress"
        showSearch={false}
        actions={
          <>
            {isFetching && !isLoading && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>Updating…</span>
            )}
            <button type="button" style={s.headerBtn(false)} onClick={() => navigate('/kanbans')}>
              <LayoutGrid size={14} />
              {!isMobile && 'Pipelines'}
            </button>
            <button type="button" style={s.headerBtn(true)} onClick={() => setShowCreate(true)}>
              <Plus size={14} />
              {isMobile ? 'Post' : 'Post new job'}
            </button>
          </>
        }
      />

      <div className={isMobile ? PAGE_FILL_SCROLL_COMPACT : PAGE_FILL_SCROLL}>
        <div style={s.toolbar(isMobile)}>
          <div className="jobs-search" style={s.searchBox}>
            <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isMobile ? 'Search jobs…' : 'Search title, location, skills…'}
              style={s.searchInput}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={s.typeSelect(isMobile)}
            aria-label="Filter by opportunity type"
          >
            {TYPE_OPTIONS.map(({ value, label }) => (
              <option key={value || 'all'} value={value}>
                {label} ({counts[value] ?? 0})
              </option>
            ))}
          </select>
        </div>

        <div>
          {!isLoading && meta.totalRecords > 0 && (
            <p style={{ ...s.resultsMeta, marginBottom: 12 }}>
              {meta.totalRecords} {meta.totalRecords === 1 ? 'position' : 'positions'}
              {typeFilter ? ` · ${typeFilterLabel}` : ''}
              {deferredSearch ? ` · “${deferredSearch}”` : ''}
            </p>
          )}

          {isLoading ? (
            <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 20, alignItems: 'stretch' }}>
              {Array.from({ length: isMobile ? 3 : 6 }).map((_, i) => (
                <JobCardSkeleton key={i} index={i} />
              ))}
            </div>
          ) : meta.totalRecords === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: isMobile ? '48px 20px' : '64px 40px',
                background: 'var(--bg-card)',
                borderRadius: 16,
                border: '1px dashed var(--border)',
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  margin: '0 auto 20px',
                  borderRadius: 16,
                  background: 'rgba(124,58,237,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-purple)',
                }}
              >
                <Briefcase size={32} strokeWidth={1.5} />
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                {search || typeFilter ? 'No matching jobs' : 'Start hiring with your first job'}
              </h2>
              <p
                style={{
                  margin: '0 auto 24px',
                  maxWidth: 400,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                }}
              >
                {search || typeFilter
                  ? 'Adjust your search or filters to find what you need.'
                  : 'Publish a role to receive applications and manage candidates through your pipeline.'}
              </p>
              {!search && !typeFilter && (
                <button type="button" style={s.headerBtn(true)} onClick={() => setShowCreate(true)}>
                  <Plus size={18} />
                  Post your first job
                </button>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 20, alignItems: 'stretch' }}>
                {jobs.map((job, i) => (
                  <JobCard key={job._id} job={normalize(job)} onEdit={setEditingJob} index={i} />
                ))}
              </div>
              <JobsPagination
                page={meta.page}
                totalPages={meta.totalPages}
                totalRecords={meta.totalRecords}
                limit={meta.limit}
                onPageChange={setPage}
                className="mt-5"
              />
            </>
          )}
        </div>
      </div>

      {showCreate && (
        <CreateJobModal
          onClose={() => setShowCreate(false)}
          onCreated={() => queryClient.invalidateQueries(['jobs'])}
        />
      )}

      {editingJob && (
        <EditJobModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onUpdated={() => queryClient.invalidateQueries(['jobs'])}
        />
      )}
    </div>
  );
}
