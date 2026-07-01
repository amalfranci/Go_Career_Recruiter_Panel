import { Activity, Briefcase, Calendar, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS = {
  application: Briefcase,
  interview: Calendar,
  hire: UserCheck,
};

const TONE = {
  info: 'border-brand/20 bg-brand/5 text-brand',
  neutral: 'border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)]',
  success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
};

export function ActivityFeedPanel({ events = [] }) {
  return (
    <div className="command-panel flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight">Activity feed</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Recent hiring operations</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          Live
        </span>
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <li className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center text-sm text-[var(--text-muted)]">
            Events appear when candidates apply, interview, or get hired.
          </li>
        ) : (
          events.map((ev) => {
            const Icon = ICONS[ev.type] || Activity;
            return (
              <li
                key={ev.id}
                className="flex gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 transition-colors hover:bg-[var(--surface-muted)]"
              >
                <div
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg border',
                    TONE[ev.tone] || TONE.neutral,
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{ev.title}</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{ev.subtitle}</p>
                </div>
                <span className="shrink-0 text-[10px] text-[var(--text-muted)]">{ev.time}</span>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
