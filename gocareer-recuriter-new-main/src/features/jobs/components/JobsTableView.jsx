import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  Layers,
  Pencil,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatSalary, formatWorkSetup } from '@/features/jobs/jobs.theme';
import { getDisplaySkills } from '@/features/jobs/utils/formatSkills';
import { getJobStatusTailwind, getModerationRejectionReason } from '@/features/jobs/utils/jobModerationDisplay';

function statusLabel(job) {
  return getJobStatusTailwind(job).label;
}

function statusClass(job) {
  return getJobStatusTailwind(job).className;
}

const TYPE_CLASS = {
  job: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  internship: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  consultant: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
};

export default function JobsTableView({ jobs, onEdit, onDelete, onView }) {
  const navigate = useNavigate();

  if (!jobs.length) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
      <table className="w-full min-w-[880px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]">
            {['Role', 'Department', 'Location', 'Status', 'Salary', 'Applications', 'Pipeline', ''].map((col) => (
              <th
                key={col || 'actions'}
                className={cn(
                  'px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-muted-foreground',
                  col === '' && 'w-[1%] whitespace-nowrap text-right',
                )}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const salary = formatSalary(job.raw || job);
            const { visible: skillChips, extra: extraSkills } = getDisplaySkills(job.skills, {
              maxVisible: 2,
              maxLabelLen: 12,
            });
            const typeKey = job.selectedType || 'job';
            const rejectionReason = getModerationRejectionReason(job);

            return (
              <tr
                key={job.id}
                className="border-b border-[var(--border-subtle)] transition-colors last:border-b-0 hover:bg-[var(--surface-muted)]/60"
              >
                <td className="max-w-[220px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onView?.(job)}
                    className="group block w-full text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize',
                          TYPE_CLASS[typeKey] || TYPE_CLASS.job,
                        )}
                      >
                        {typeKey}
                      </span>
                      {job.experienceLevel ? (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                          {job.experienceLevel}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate font-semibold text-[var(--text-primary)] group-hover:text-brand">
                      {job.title}
                    </p>
                    {rejectionReason ? (
                      <p
                        className="mt-1 line-clamp-2 text-[11px] font-medium text-rose-700 dark:text-rose-300"
                        title={rejectionReason}
                      >
                        Not approved: {rejectionReason}
                      </p>
                    ) : null}
                    {skillChips.length > 0 ? (
                      <div className="mt-1 flex max-w-full items-center gap-1 overflow-hidden">
                        {skillChips.map((chip) => (
                          <span
                            key={chip.key}
                            className="max-w-[40%] truncate rounded bg-brand/5 px-1.5 py-0.5 text-[10px] font-medium text-brand"
                            title={chip.full}
                          >
                            {chip.label}
                          </span>
                        ))}
                        {extraSkills > 0 ? (
                          <span className="text-[10px] text-muted-foreground">+{extraSkills}</span>
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-[var(--text-secondary)]">
                  {job.department && job.department !== '—' ? job.department : '—'}
                </td>
                <td className="px-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[var(--text-secondary)]">{job.location}</p>
                    {job.workSetup ? (
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {formatWorkSetup(job.workSetup)}
                      </p>
                    ) : null}
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-3">
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                      statusClass(job),
                    )}
                  >
                    {statusLabel(job)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-medium text-[var(--text-primary)]">
                  {salary ? salary.replace(/^INR\s*/, '₹ ') : '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/candidates?jobId=${job.id}`)}
                    className="font-semibold text-brand hover:underline"
                  >
                    {job.metrics?.total ?? 0}
                  </button>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{job.daysOpen}d open</p>
                </td>
                <td className="max-w-[140px] px-3 py-3">
                  {job.kanbanId ? (
                    <Link
                      to={`/kanbans?kanbanId=${encodeURIComponent(job.kanbanId)}`}
                      className="block truncate text-brand hover:underline"
                      title={job.kanbanName}
                    >
                      {job.kanbanName}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView?.(job)}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-muted-foreground transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
                      aria-label={`View ${job.title}`}
                      title="View details"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    {onEdit ? (
                      <button
                        type="button"
                        onClick={() => onEdit(job)}
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-muted-foreground transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
                        aria-label={`Edit ${job.title}`}
                        title="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        onClick={() => onDelete(job)}
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-red-500/25 text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                        aria-label={`Delete ${job.title}`}
                        title="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                    <Link
                      to={job.kanbanId ? `/kanbans?kanbanId=${encodeURIComponent(job.kanbanId)}` : '/kanbans'}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-brand transition-colors hover:bg-brand/10"
                      aria-label="Open pipeline"
                      title="Pipeline"
                    >
                      <Layers className="size-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigate(`/candidates?jobId=${job.id}`)}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-brand transition-colors hover:bg-brand/10"
                      aria-label="View applications"
                      title="Applications"
                    >
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
