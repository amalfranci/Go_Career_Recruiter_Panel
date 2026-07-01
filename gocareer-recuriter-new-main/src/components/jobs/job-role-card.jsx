import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Clock,
  GraduationCap,
  IndianRupee,
  Layers,
  MapPin,
  Pencil,
  UserCog,
  Users,
  Wifi,
  Trash2,
  Eye,
} from 'lucide-react';
import { staggerItem } from '@/components/motion';
import { cn } from '@/lib/utils';
import { formatSalary, formatWorkSetup } from '@/features/jobs/jobs.theme';
import { getDisplaySkills } from '@/features/jobs/utils/formatSkills';
import { getJobStatusTailwind, getModerationRejectionReason, isJobPendingReview } from '@/features/jobs/utils/jobModerationDisplay';
import { useAuthStore } from '@/app/store/auth.store';

const TYPE_CONFIG = {
  job: {
    label: 'Job',
    short: 'Job',
    Icon: Briefcase,
    accent: 'from-violet-600 to-indigo-600',
    chip: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    bar: 'from-violet-500 via-indigo-500 to-purple-500',
  },
  internship: {
    label: 'Internship',
    short: 'Internship',
    Icon: GraduationCap,
    accent: 'from-blue-600 to-cyan-600',
    chip: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    bar: 'from-blue-500 via-sky-500 to-cyan-500',
  },
  consultant: {
    label: 'Consultant',
    short: 'Consultant',
    Icon: UserCog,
    accent: 'from-teal-600 to-emerald-600',
    chip: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
    bar: 'from-teal-500 via-emerald-500 to-green-500',
  },
};

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  active: {
    label: 'Published',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  draft: {
    label: 'Draft',
    className: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  closed: {
    label: 'Closed',
    className: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

function initials(name) {
  if (!name || name === '—') return 'HM';
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function JobRoleCard({ job, index = 0, onEdit, onDelete, onView }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [hovered, setHovered] = useState(false);

  const typeKey = job.selectedType || 'job';
  const type = TYPE_CONFIG[typeKey] || TYPE_CONFIG.job;
  const status = getJobStatusTailwind(job);
  const rejectionReason = getModerationRejectionReason(job);
  const pendingReview = isJobPendingReview(job);
  const TypeIcon = type.Icon;
  const salary = formatSalary(job.raw || job);
  const { visible: skillChips, extra: extraSkills, total: skillTotal } = getDisplaySkills(job.skills, {
    maxVisible: 3,
    maxLabelLen: 14,
  });
  const { total, applied, interview, offered } = job.metrics || {};
  const max = Math.max(total, 1);
  const recruiterLabel = user?.name || job.companyName || 'Recruiter';

  const goApplications = () => navigate(`/candidates?jobId=${job.id}`);
  const goPipeline = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!job.kanbanId) {
      window.alert('No hiring pipeline assigned. Edit the job and select a pipeline.');
      return;
    }
    navigate(`/kanbans?kanbanId=${encodeURIComponent(job.kanbanId)}`);
  };

  return (
    <motion.article
      layout
      variants={{
        ...staggerItem,
        show: {
          ...staggerItem.show,
          transition: { ...staggerItem.show.transition, delay: Math.min(index * 0.06, 0.42) },
        },
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative h-full"
    >
      <motion.div
        animate={{
          y: hovered ? -6 : 0,
          boxShadow: hovered
            ? '0 20px 50px -12px rgba(139, 92, 246, 0.22), 0 0 0 1px rgba(139, 92, 246, 0.12)'
            : '0 4px 24px -8px rgba(15, 23, 42, 0.08)',
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className={cn(
          'flex h-full flex-col overflow-hidden rounded-2xl border',
          'border-[var(--border-subtle)] bg-[var(--surface-card)]',
        )}
      >
        <div className={cn('h-1 bg-gradient-to-r', type.bar)} />

        <div
          role="button"
          tabIndex={0}
          onClick={goApplications}
          onKeyDown={(e) => e.key === 'Enter' && goApplications()}
          className="flex min-h-0 flex-1 cursor-pointer flex-col gap-3 p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide',
                  type.chip,
                )}
              >
                <TypeIcon className="size-3" />
                {type.short}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold',
                  status.className,
                )}
              >
                <span className={cn('size-1.5 rounded-full', status.dot)} />
                {status.label}
              </span>
              {job.experienceLevel ? (
                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold capitalize text-muted-foreground">
                  {job.experienceLevel}
                </span>
              ) : null}
            </div>
          </div>

          <div className="min-h-[2.75rem]">
            {rejectionReason ? (
              <p
                className="line-clamp-3 rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-[11px] font-medium leading-snug text-rose-800 dark:text-rose-200"
                title={rejectionReason}
              >
                <span className="font-semibold">Not approved — </span>
                {rejectionReason}
              </p>
            ) : pendingReview ? (
              <p className="rounded-lg border border-blue-500/30 bg-blue-500/5 px-3 py-2 text-[11px] font-medium text-blue-800 dark:text-blue-200">
                Awaiting admin review. This job is not visible to candidates yet.
              </p>
            ) : job.lifecycleLabel ? (
              <p
                className={cn(
                  'line-clamp-2 rounded-lg border px-3 py-2 text-[11px] font-medium leading-snug',
                  job.lifecycleTone === 'warning'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-muted)] text-muted-foreground',
                )}
                title={job.lifecycleLabel}
              >
                {job.lifecycleLabel}
              </p>
            ) : null}
          </div>

          <div className="min-h-0">
            <h3
              className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-brand"
              title={job.title}
            >
              {job.title}
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-muted)]">
              {job.department && job.department !== '—' ? (
                <span className="inline-flex items-center gap-1">
                  <Building2 className="size-3.5 shrink-0 text-brand/80" />
                  {job.department}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 shrink-0" />
                {job.location}
              </span>
              {job.workSetup ? (
                <span className="inline-flex items-center gap-1">
                  <Wifi className="size-3.5 shrink-0" />
                  {formatWorkSetup(job.workSetup)}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 shrink-0" />
                {job.daysOpen}d open
              </span>
            </div>
          </div>

          {salary ? (
            <div className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)]">
              <IndianRupee className="size-4 text-brand" />
              {salary.replace(/^INR\s*/, '')}
            </div>
          ) : null}

          {skillTotal > 0 ? (
            <div
              className="flex h-7 max-w-full items-center gap-1 overflow-hidden"
              title={(job.skills || []).join(', ')}
            >
              {skillChips.map((chip) => (
                <span
                  key={chip.key}
                  className="max-w-[32%] shrink-0 truncate rounded-md border border-brand/15 bg-brand/5 px-2 py-0.5 text-[11px] font-semibold text-brand dark:text-brand-soft"
                  title={chip.full}
                >
                  {chip.label}
                </span>
              ))}
              {extraSkills > 0 ? (
                <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  +{extraSkills}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="h-7" aria-hidden />
          )}

          <div className="mt-auto">
            <button
              type="button"
              onClick={goPipeline}
              className={cn(
                'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3.5 text-left',
                'transition-colors hover:border-brand/30 hover:bg-brand/5',
              )}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                  <Layers className="size-3.5" />
                  Pipeline
                </span>
                <span className="truncate text-xs font-semibold text-[var(--text-secondary)]">
                  {job.kanbanName}
                  {job.kanbanStageCount > 0 ? ` · ${job.kanbanStageCount} stages` : ''}
                </span>
              </div>
              <div className="mb-2.5 flex h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="bg-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${(applied / max) * 100}%` }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                />
                <motion.div
                  className="bg-amber-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${(interview / max) * 100}%` }}
                  transition={{ duration: 0.6, delay: index * 0.05 + 0.1 }}
                />
                <motion.div
                  className="bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${(offered / max) * 100}%` }}
                  transition={{ duration: 0.6, delay: index * 0.05 + 0.2 }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Applied', val: applied, color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Interview', val: interview, color: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Offered', val: offered, color: 'text-emerald-600 dark:text-emerald-400' },
                ].map(({ label, val, color }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-2 text-center"
                  >
                    <div className={cn('text-lg font-bold leading-none', color)}>{val}</div>
                    <div className="mt-1 text-[10px] font-semibold text-muted-foreground">{label}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2 flex items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground">
                <Users className="size-3" />
                {total} application{total === 1 ? '' : 's'} total
              </p>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={cn(
                'grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white',
                type.accent,
              )}
            >
              {initials(job.manager)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{job.manager}</p>
              <p className="truncate text-[11px] text-muted-foreground">{job.managerRole}</p>
              <p className="mt-0.5 truncate text-[10px] font-medium text-brand/90">{recruiterLabel}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {onView ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onView(job);
                }}
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
                title="View details"
              >
                <Eye className="size-3 shrink-0" />
                <span className="truncate">View</span>
              </button>
            ) : null}
            {onEdit ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(job);
                }}
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
              >
                <Pencil className="size-3 shrink-0" />
                <span className="truncate">Edit</span>
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(job);
                }}
                className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-red-500/25 px-2.5 py-2 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
              >
                <Trash2 className="size-3 shrink-0" />
                <span className="truncate">Delete</span>
              </button>
            ) : null}
            <Link
              to={job.kanbanId ? `/kanbans?kanbanId=${encodeURIComponent(job.kanbanId)}` : '/kanbans'}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/10"
            >
              <Layers className="size-3 shrink-0" />
              <span className="truncate">Pipeline</span>
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goApplications();
              }}
              className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/10 sm:border-transparent sm:bg-transparent sm:px-2.5 sm:py-1.5 sm:hover:bg-transparent"
            >
              <span className="truncate">Applications</span>
              <ArrowRight className="size-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
