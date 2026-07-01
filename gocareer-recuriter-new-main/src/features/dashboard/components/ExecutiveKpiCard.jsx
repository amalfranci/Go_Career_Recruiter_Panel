import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { staggerItem } from '@/components/motion';
import { cn } from '@/lib/utils';

export function ExecutiveKpiCard({
  label,
  value,
  delta,
  deltaLabel,
  hint,
  icon: Icon,
  index = 0,
  onClick,
}) {
  const hasDelta = typeof delta === 'number';
  const isUp = (delta ?? 0) >= 0;

  return (
    <motion.article
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      variants={{
        ...staggerItem,
        show: {
          ...staggerItem.show,
          transition: { ...staggerItem.show.transition, delay: index * 0.06 },
        },
      }}
      className={cn(
        'command-kpi group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5',
        onClick && 'cursor-pointer transition-shadow hover:shadow-[var(--shadow-glow)]',
      )}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand/10 opacity-0 blur-2xl transition-opacity group-hover:opacity-100"
        aria-hidden
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {label}
          </p>
          <p className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">{value}</p>
          {hint ? <p className="text-xs text-[var(--text-muted)]">{hint}</p> : null}
        </div>
        {Icon ? (
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
            <Icon className="size-[18px]" />
          </div>
        ) : null}
      </div>
      {hasDelta ? (
        <div className="relative mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-semibold',
              isUp ? 'text-brand' : 'text-red-500',
            )}
          >
            {isUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
            {isUp ? '+' : ''}
            {delta}%
          </span>
          <span className="text-xs text-[var(--text-muted)]">{deltaLabel || 'vs prior week'}</span>
        </div>
      ) : null}
    </motion.article>
  );
}
