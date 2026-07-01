import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  FileSignature,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { PageShell, staggerContainer } from '@/components/motion';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import offerLetterService from '@/services/offerLetterService';
import { timeAgo } from '@/lib/format';

const statusStyle = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-warning/15 text-warning-foreground',
  accepted: 'bg-success/10 text-success',
  rejected: 'bg-destructive/10 text-destructive',
  expired: 'bg-muted text-muted-foreground',
};

const statusLabel = {
  draft: 'Draft',
  sent: 'Pending',
  accepted: 'Accepted',
  rejected: 'Declined',
  expired: 'Expired',
};

function formatComp(offer) {
  const comp = offer.compensation;
  if (Array.isArray(comp) && comp[0]?.value) return comp[0].value;
  if (offer.salary) return offer.salary;
  return '—';
}

export default function OffersPage() {
  const { data: statsData } = useQuery({
    queryKey: ['offer-stats'],
    queryFn: () => offerLetterService.getOfferStatistics().then((r) => r.data),
  });

  const { data: offers = [], isLoading, isError } = useQuery({
    queryKey: ['offers-live-list'],
    queryFn: () => offerLetterService.getOfferLetters().then((r) => r.data || []),
  });

  const stats = statsData || { total: 0, draft: 0, sent: 0, accepted: 0, rejected: 0 };
  const visibleOffers = offers.filter((o) => (o.status || '').toLowerCase() !== 'draft');
  const visibleTotal = Math.max(0, (stats.total || 0) - (stats.draft || 0));
  const acceptanceRate =
    visibleTotal > 0 ? Math.round(((stats.accepted || 0) / visibleTotal) * 100) : 0;

  return (
    <PageShell>
      <PageHeader
        breadcrumb={['Workspace', 'Offers']}
        title="Offer Pipeline & Acceptance"
        description="Create, send, and track candidate offer letters."
      />

      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <StatCard index={0} label="Total Offers" value={String(visibleTotal)} hint="sent & finalized" icon={FileSignature} />
        <StatCard
          index={1}
          label="Acceptance Rate"
          value={`${acceptanceRate}%`}
          hint={`${stats.accepted || 0} accepted`}
          icon={CheckCircle2}
        />
        <StatCard index={2} label="Pending" value={String(stats.sent || 0)} hint="awaiting response" icon={Clock} />
        <StatCard index={3} label="Declined" value={String(stats.rejected || 0)} hint="rejected" icon={XCircle} />
      </motion.div>

      <section className="premium-card overflow-hidden">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight">Active offers</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isLoading ? 'Loading…' : `${visibleOffers.length} offer${visibleOffers.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary" asChild>
            <Link to="/offers/manage">
              Manage all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <p className="p-8 text-center text-sm text-destructive">Could not load offers.</p>
        ) : visibleOffers.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No offer letters yet.{' '}
            <Link to="/offers/create" className="font-medium text-primary hover:underline">
              Create one
            </Link>
          </p>
        ) : (
          <div className="divide-y">
            {visibleOffers.slice(0, 12).map((o, i) => {
              const st = (o.status || 'draft').toLowerCase();
              return (
                <motion.div
                  key={o._id || o.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  className="clickable-surface grid grid-cols-12 items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/50"
                >
                  <div className="col-span-12 flex items-center gap-3 sm:col-span-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {(o.candidateName || '?')
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{o.candidateName || 'Candidate'}</div>
                      <div className="truncate text-xs text-muted-foreground">{o.jobTitle || '—'}</div>
                    </div>
                  </div>
                  <div className="col-span-6 sm:col-span-2">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Compensation</div>
                    <div className="text-sm font-semibold tabular-nums">{formatComp(o)}</div>
                  </div>
                  <div className="col-span-6 sm:col-span-2">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Updated</div>
                    <div className="text-sm">{timeAgo(o.updatedAt || o.createdAt)}</div>
                  </div>
                  <div className="col-span-6 flex items-center justify-end gap-2 sm:col-span-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyle[st] || statusStyle.draft}`}
                    >
                      {statusLabel[st] || st}
                    </span>
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs" asChild>
                      <Link to={`/offers/${o._id || o.id}`}>Open</Link>
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </PageShell>
  );
}
