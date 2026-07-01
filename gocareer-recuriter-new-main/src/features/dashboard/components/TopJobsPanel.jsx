import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function healthBadge(score) {
  if (score >= 85) return { label: 'Healthy', className: 'text-emerald-600 bg-emerald-500/10' };
  if (score >= 65) return { label: 'Active', className: 'text-brand bg-brand/10' };
  return { label: 'Needs attention', className: 'text-amber-600 bg-amber-500/10' };
}

export function TopJobsPanel({ jobs = [] }) {
  return (
    <div className="command-panel overflow-hidden p-0">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight">Top roles by load</h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">Applicant volume & pipeline health</p>
        </div>
        <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs text-brand" asChild>
          <Link to="/jobs/manage">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/80 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              <th className="px-5 py-3">Role</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3">Applicants</th>
              <th className="px-3 py-3">Active</th>
              <th className="px-5 py-3">Health</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[var(--text-muted)]">
                  Post a job to see performance by role.
                </td>
              </tr>
            ) : (
              jobs.map((job) => {
                const badge = healthBadge(job.health ?? 50);
                return (
                  <tr
                    key={job.id}
                    className="border-b border-[var(--border-subtle)] last:border-0 transition-colors hover:bg-[var(--surface-muted)]/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[var(--text-primary)]">{job.title}</div>
                      {job.location && job.location !== '—' ? (
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3.5 capitalize text-[var(--text-secondary)]">
                      {job.type || 'job'}
                    </td>
                    <td className="px-3 py-3.5 font-semibold">{job.applicants}</td>
                    <td className="px-3 py-3.5">{job.active}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                          badge.className,
                        )}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
