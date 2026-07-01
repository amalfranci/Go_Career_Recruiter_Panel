import { Target } from 'lucide-react';
import { Link } from 'react-router-dom';

export function HiringGoalsPanel({ goals = {}, jobsPosted = {} }) {
  const hireGoal = goals.hireGoal ?? 5;
  const monthlyHires = goals.monthlyHires ?? 0;
  const progress = goals.hireProgressPct ?? 0;
  const openRoles = goals.openRolesTarget ?? jobsPosted.total ?? 0;

  const segments = [
    { label: 'Jobs', count: jobsPosted.job ?? 0 },
    { label: 'Internships', count: jobsPosted.internship ?? 0 },
    { label: 'Consulting', count: jobsPosted.consultant ?? 0 },
  ].filter((s) => s.count > 0);

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="command-panel">
        <div className="flex items-start gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand">
            <Target className="size-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight">Monthly hire goal</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {monthlyHires} of {hireGoal} hires this month
            </p>
          </div>
        </div>
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs font-medium">
            <span className="text-[var(--text-muted)]">Progress</span>
            <span className="text-brand">{progress}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-brand-deep transition-all duration-700"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
          {progress >= 100
            ? 'Goal reached — great momentum. Consider raising your target.'
            : 'Keep moving candidates through interview and offer stages.'}
        </p>
      </div>

      <div className="command-panel flex-1">
        <h3 className="text-[15px] font-semibold tracking-tight">Open roles mix</h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{openRoles} published roles</p>
        <div className="mt-4 space-y-3">
          {(segments.length ? segments : [{ label: 'No roles yet', count: 0 }]).map((seg) => (
            <div
              key={seg.label}
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2.5"
            >
              <span className="text-sm font-medium">{seg.label}</span>
              <span className="text-sm font-semibold text-brand">{seg.count}</span>
            </div>
          ))}
        </div>
        <Link
          to="/jobs/manage"
          className="mt-4 inline-flex text-xs font-semibold text-brand hover:underline"
        >
          Manage postings →
        </Link>
      </div>
    </div>
  );
}
