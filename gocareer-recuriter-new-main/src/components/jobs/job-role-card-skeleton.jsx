import { motion } from 'framer-motion';
import { staggerItem } from '@/components/motion';
import { cn } from '@/lib/utils';

export function JobRoleCardSkeleton({ index = 0 }) {
  return (
    <motion.div
      variants={{
        ...staggerItem,
        show: {
          ...staggerItem.show,
          transition: { ...staggerItem.show.transition, delay: index * 0.05 },
        },
      }}
      className={cn(
        'flex h-full min-h-[340px] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)]',
        'bg-[var(--surface-card)]',
      )}
    >
      <div className="h-1 animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex gap-2">
          <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
          <div className="h-3 w-full animate-pulse rounded-md bg-muted/70" />
          <div className="h-3 w-2/3 animate-pulse rounded-md bg-muted/70" />
        </div>
        <div className="h-9 w-40 animate-pulse rounded-xl bg-muted/80" />
        <div className="flex gap-2">
          <div className="h-6 w-14 animate-pulse rounded-md bg-muted/70" />
          <div className="h-6 w-16 animate-pulse rounded-md bg-muted/70" />
          <div className="h-6 w-12 animate-pulse rounded-md bg-muted/70" />
        </div>
        <div className="mt-auto h-24 animate-pulse rounded-xl bg-muted/60" />
      </div>
    </motion.div>
  );
}
