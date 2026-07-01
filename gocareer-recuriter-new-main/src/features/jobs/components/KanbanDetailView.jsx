import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  Flag,
  GitBranch,
  Layers,
  Pencil,
  Star,
  Trash2,
  UserCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import { formatUsageSummary } from '../utils/kanbanUsage.js';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/components/motion';

const STAGE_COLORS = [
  'from-violet-500 to-indigo-500',
  'from-indigo-500 to-blue-500',
  'from-blue-500 to-cyan-500',
  'from-cyan-500 to-teal-500',
  'from-teal-500 to-emerald-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-red-500',
];

function sortedStages(kanban) {
  return [...(kanban.stages || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function stageBadge(stage) {
  if (stage.isHired) return { label: 'Hired', Icon: UserCheck, className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' };
  if (stage.isFinal) return { label: 'Offer', Icon: Flag, className: 'bg-violet-500/10 text-violet-700 dark:text-violet-300' };
  if (stage.isRejected) return { label: 'Rejected', Icon: XCircle, className: 'bg-red-500/10 text-red-600 dark:text-red-400' };
  if (stage.hasAction) return { label: 'Action', Icon: Zap, className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' };
  if (stage.hasFileUpload) return { label: 'Upload', Icon: FileText, className: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' };
  return { label: 'Stage', Icon: CheckCircle2, className: 'bg-muted text-muted-foreground' };
}

export default function KanbanDetailView({
  kanban,
  usage,
  isEditLocked = false,
  onEdit,
  onDelete,
  onViewAll,
  isDeleting = false,
}) {
  const navigate = useNavigate();
  const stages = sortedStages(kanban);
  const { chips } = formatUsageSummary(usage);
  const jobs = usage?.jobs ?? [];
  const jobCount = jobs.length;

  const stageStats = useMemo(() => {
    let terminal = 0;
    let actions = 0;
    stages.forEach((s) => {
      if (s.isFinal || s.isHired || s.isRejected) terminal += 1;
      if (s.hasAction) actions += 1;
    });
    return { terminal, actions };
  }, [stages]);

  return (
    <motion.div
      className="mx-auto flex w-full max-w-[1600px] flex-col gap-5"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Hero strip */}
      <motion.div
        variants={staggerItem}
        className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 80% 120% at 100% -20%, rgba(139, 92, 246, 0.18), transparent 55%), radial-gradient(ellipse 60% 80% at 0% 100%, rgba(99, 102, 241, 0.12), transparent 50%)',
          }}
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-deep text-white shadow-lg shadow-brand/25">
              <Layers className="size-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {kanban.name}
                </h2>
                {kanban.isDefault ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    <Star className="size-3" fill="currentColor" />
                    Default pipeline
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-muted)]">
                End-to-end hiring flow — {stages.length} stages, {jobCount} linked role
                {jobCount === 1 ? '' : 's'}.
                {isEditLocked
                  ? ` Editing is locked while ${kanban.applicationCount} candidate(s) are in this pipeline.`
                  : ' Candidates move through each step on this board.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-card)]"
            >
              All pipelines
            </button>
            <button
              type="button"
              onClick={onEdit}
              disabled={isEditLocked}
              title={
                isEditLocked
                  ? `Locked — ${kanban.applicationCount} candidate(s) in this pipeline`
                  : 'Edit pipeline'
              }
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors',
                isEditLocked
                  ? 'cursor-not-allowed opacity-55'
                  : 'hover:border-brand/40 hover:bg-brand/5',
              )}
            >
              <Pencil className="size-4" />
              {isEditLocked ? 'Locked' : 'Edit'}
            </button>
            {!kanban.isDefault ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={isDeleting}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/15 disabled:opacity-60 dark:text-red-400"
            >
              {isDeleting ? <SaveSpinner size={16} /> : <Trash2 className="size-4" />}
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
            ) : null}
          </div>
        </div>
      </motion.div>

      {/* KPI row */}
      <motion.div
        variants={staggerItem}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {[
          { label: 'Stages', value: stages.length, sub: 'Hiring steps', icon: GitBranch },
          { label: 'Linked jobs', value: jobCount, sub: 'Active postings', icon: Briefcase },
          { label: 'Terminal', value: stageStats.terminal, sub: 'Offer / hired / rejected', icon: Flag },
          { label: 'Actions', value: stageStats.actions, sub: 'Candidate tasks', icon: Zap },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 transition-shadow hover:shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {label}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)]">{value}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{sub}</p>
              </div>
              <div className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand">
                <Icon className="size-4" />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Pipeline flow — full width visual */}
        <motion.section
          variants={staggerItem}
          className="xl:col-span-8"
        >
          <div className="flex h-full min-h-[280px] flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Pipeline flow</h3>
                <p className="text-xs text-[var(--text-muted)]">Drag candidates through these stages in Kanban view</p>
              </div>
              <Link
                to="/candidates"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                Open candidates
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="flex-1 overflow-x-auto p-5">
              {stages.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No stages configured yet.</p>
              ) : (
                <div className="flex min-w-max items-stretch gap-3 pb-2">
                  {stages.map((st, i) => {
                    const grad = STAGE_COLORS[i % STAGE_COLORS.length];
                    const badge = stageBadge(st);
                    const BadgeIcon = badge.Icon;
                    const isLast = i === stages.length - 1;
                    return (
                      <div key={st.name + i} className="flex items-stretch">
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06, duration: 0.35 }}
                          className="flex w-[168px] flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3 shadow-sm"
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                'grid size-8 place-items-center rounded-lg bg-gradient-to-br text-xs font-bold text-white',
                                grad,
                              )}
                            >
                              {i + 1}
                            </span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase',
                                badge.className,
                              )}
                            >
                              <BadgeIcon className="size-2.5" />
                              {badge.label}
                            </span>
                          </div>
                          <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">{st.name}</p>
                          {st.title ? (
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                              {st.title}
                            </p>
                          ) : null}
                          {st.subtitle ? (
                            <p className="mt-2 line-clamp-2 text-[10px] text-[var(--text-muted)]">{st.subtitle}</p>
                          ) : null}
                          <p className="mt-auto pt-3 text-[10px] font-medium text-[var(--text-muted)]">
                            Order {st.order ?? i + 1}
                          </p>
                        </motion.div>
                        {!isLast ? (
                          <div className="flex w-6 shrink-0 items-center justify-center">
                            <ArrowRight className="size-4 text-[var(--text-muted)]" />
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* Right column — jobs + chips */}
        <motion.aside variants={staggerItem} className="flex flex-col gap-5 xl:col-span-4">
          <div className="flex flex-1 flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <div className="border-b border-[var(--border-subtle)] px-5 py-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Linked jobs</h3>
              <p className="text-xs text-[var(--text-muted)]">
                {jobCount === 0 ? 'Assign this pipeline when posting a job' : `${jobCount} role(s) use this board`}
              </p>
            </div>
            <div className="flex max-h-[320px] flex-1 flex-col gap-2 overflow-y-auto p-4">
              {jobCount === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] p-6 text-center">
                  <Briefcase className="size-8 text-[var(--text-muted)]" />
                  <p className="text-sm text-[var(--text-muted)]">No jobs linked yet</p>
                  <Link
                    to="/jobs"
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    View jobs
                  </Link>
                </div>
              ) : (
                jobs.map((job, idx) => (
                  <motion.button
                    key={job._id}
                    type="button"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    onClick={() => navigate(`/candidates?jobId=${job._id}`)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3 text-left transition-all hover:border-brand/35 hover:bg-brand/5"
                  >
                    <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                      <Briefcase className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-brand">
                        {job.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] capitalize text-[var(--text-muted)]">
                        {[job.employmentType, job.workSetup, job.status].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-[var(--text-muted)] opacity-0 transition group-hover:opacity-100" />
                  </motion.button>
                ))
              )}
            </div>
          </div>

          {chips.length > 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Role mix
              </p>
              <div className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <span
                    key={c.key}
                    className="rounded-full border border-brand/20 bg-brand/5 px-3 py-1 text-xs font-semibold text-brand dark:text-brand-soft"
                  >
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </motion.aside>
      </div>

      {/* Stage reference table — fills lower space */}
      <motion.section
        variants={staggerItem}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]"
      >
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Stage reference</h3>
          <p className="text-xs text-[var(--text-muted)]">Full configuration for each step in this pipeline</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Stage</th>
                <th className="px-5 py-3">Display title</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Candidate action</th>
              </tr>
            </thead>
            <tbody>
              {stages.map((st, i) => {
                const badge = stageBadge(st);
                return (
                  <tr
                    key={st.name + i}
                    className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--surface-muted)]/80"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-[var(--text-muted)]">{st.order ?? i + 1}</td>
                    <td className="px-5 py-3.5 font-semibold text-[var(--text-primary)]">{st.name}</td>
                    <td className="max-w-[200px] truncate px-5 py-3.5 text-[var(--text-secondary)]">
                      {st.title || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase',
                          badge.className,
                        )}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-muted)]">
                      {st.hasAction && st.action?.actionTitle ? st.action.actionTitle : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.section>
    </motion.div>
  );
}
