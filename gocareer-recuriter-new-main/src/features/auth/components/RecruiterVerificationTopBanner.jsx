import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useRecruiterVerificationGate } from '../hooks/useRecruiterVerificationGate.js';

export function RecruiterVerificationTopBanner({ className, compact = false }) {
  const { showBanner, isLoading, status, copy } = useRecruiterVerificationGate();

  if (isLoading || !showBanner) return null;

  if (compact) {
    return (
      <Link
        to="/verification"
        className={cn(
          'inline-flex max-w-[min(100%,14rem)] items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-3 py-1.5 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/18 dark:text-amber-200',
          className,
        )}
      >
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">Verification required</span>
      </Link>
    );
  }

  const isUrgent = status === 'rejected' || status === 'expired' || status === 'not_submitted';

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5',
        isUrgent
          ? 'border-amber-500/30 bg-gradient-to-r from-amber-500/12 via-amber-500/8 to-transparent'
          : 'border-sky-500/25 bg-gradient-to-r from-sky-500/10 via-sky-500/5 to-transparent',
        className,
      )}
      role="status"
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl',
            isUrgent ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
          )}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{copy.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{copy.message}</p>
        </div>
      </div>
      <Button size="sm" className="h-9 shrink-0 rounded-xl" asChild>
        <Link to="/verification">
          {copy.cta}
          <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </Link>
      </Button>
    </div>
  );
}
