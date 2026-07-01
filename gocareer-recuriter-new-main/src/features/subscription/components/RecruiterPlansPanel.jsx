import { useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3,
  Check,
  CreditCard,
  Crown,
  Headphones,
  Loader2,
  RefreshCw,
  Send,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { listRecruiterPlans, fetchMySubscription } from '../api/subscription.api.js';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout.js';
import { formatPaise, getPlanDisplayFeatures, planTierKey } from '../subscription.utils.js';

const PLAN_ICONS = {
  starter: Send,
  growth: BarChart3,
  enterprise: Crown,
};

const TRUST_ITEMS = [
  {
    icon: CreditCard,
    title: 'Secure Payments',
    description: 'Your payments are safe and encrypted',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Get help whenever you need it',
  },
  {
    icon: Shield,
    title: 'Cancel Anytime',
    description: 'No lock-in contracts',
  },
  {
    icon: RefreshCw,
    title: 'Instant Access',
    description: 'Start using features right away',
  },
];

export default function RecruiterPlansPanel({
  billingCycle = 'monthly',
  onBillingCycleChange,
  hasAnnual = false,
}) {
  const queryClient = useQueryClient();

  const { data: plans = [], isLoading: plansLoading } = useQuery({
    queryKey: ['recruiter-plans'],
    queryFn: async () => {
      const res = await listRecruiterPlans();
      const items = res.data?.data || [];
      return items.filter((p) => p.userType === 'recruiter' && Number(p.billing?.amount) > 0);
    },
  });

  const { data: subscriptionInfo, isLoading: subLoading } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: fetchMySubscription,
  });

  const currentPlanId =
    subscriptionInfo?.detail?.planId || subscriptionInfo?.subscription?.planId || null;
  const isProActive = Boolean(subscriptionInfo?.subscription?.isProActive);
  const expiresAt =
    subscriptionInfo?.detail?.expiresAt || subscriptionInfo?.subscription?.expiresAt || null;
  const daysRemaining =
    subscriptionInfo?.detail?.daysRemaining ?? subscriptionInfo?.subscription?.daysRemaining ?? 0;
  const expiryLabel = expiresAt
    ? new Date(expiresAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  const { startCheckout, payingPlanId } = useRazorpayCheckout({
    onSuccess: () => {
      toast.success('Payment successful. Your plan is now active.');
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      queryClient.invalidateQueries({ queryKey: ['payment-history'] });
    },
    onError: (message) => toast.error(message),
  });

  const visiblePlans = useMemo(
    () =>
      plans
        .filter((p) => p.billing?.cycle === billingCycle)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [plans, billingCycle],
  );

  const handleSubscribe = async (plan) => {
    try {
      await startCheckout({
        amount: plan.billing?.amount,
        module: 'recruiter-subscription',
        moduleData: { planId: plan.planId },
        planName: plan.name,
      });
    } catch (err) {
      if (err.message !== 'Payment cancelled.') {
        toast.error(err.message || 'Checkout failed.');
      }
    }
  };

  if (plansLoading || subLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isProActive && expiryLabel ? (
        <div className="rounded-xl border border-brand/25 bg-brand/8 px-4 py-3 text-sm text-foreground">
          <span className="font-semibold text-brand">Active subscription</span>
          <span className="text-muted-foreground">
            {' '}
            — valid until {expiryLabel}
            {daysRemaining > 0 ? ` (${daysRemaining} day${daysRemaining === 1 ? '' : 's'} left)` : ''}.
            You can upgrade or switch to another plan anytime.
          </span>
        </div>
      ) : null}

      {hasAnnual && onBillingCycleChange && (
        <div className="flex justify-center">
          <div className="relative inline-flex rounded-full border border-border bg-muted/50 p-0.5">
            {billingCycle === 'annual' && (
              <span className="absolute -top-2.5 right-1 rounded-full bg-emerald-500 px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white">
                Best value
              </span>
            )}
            {[
              { id: 'monthly', label: 'Monthly', sub: 'Pay as you go' },
              { id: 'annual', label: 'Annual', sub: 'Save up to 20%' },
            ].map((cycle) => (
              <button
                key={cycle.id}
                type="button"
                onClick={() => onBillingCycleChange(cycle.id)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-left transition-all sm:min-w-[130px]',
                  billingCycle === cycle.id
                    ? 'bg-brand text-white shadow-md shadow-brand/25'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span className="block text-xs font-semibold sm:text-sm">{cycle.label}</span>
                <span
                  className={cn(
                    'block text-[10px]',
                    billingCycle === cycle.id ? 'text-white/80' : 'text-muted-foreground',
                  )}
                >
                  {cycle.sub}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!visiblePlans.length ? (
        <p className="text-center text-sm text-muted-foreground">
          No recruiter plans available for this billing cycle.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {visiblePlans.map((plan) => {
            const tier = planTierKey(plan.planId);
            const Icon = PLAN_ICONS[tier] || Send;
            const isCurrent =
              isProActive && String(currentPlanId) === String(plan.planId);
            const isUpgrade =
              isProActive &&
              !isCurrent &&
              (plan.sortOrder || 0) > (plans.find((p) => p.planId === currentPlanId)?.sortOrder || 0);
            const isPopular = tier === 'growth';
            const features = getPlanDisplayFeatures(plan);
            const twoColumnFeatures = features.length > 3;
            const isPaying = payingPlanId === plan.planId;
            const priceDisplay = plan.billing?.displayPrice || formatPaise(plan.billing?.amount);

            return (
              <article
                key={plan.planId}
                className={cn(
                  'relative flex flex-col rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md',
                  isCurrent && 'border-brand/60 pt-7 ring-2 ring-brand/30 shadow-md shadow-brand/10',
                  isPopular && !isCurrent && 'border-brand/50 ring-1 ring-brand/20',
                  !isPopular && !isCurrent && 'border-border',
                )}
              >
                {isPopular && !isCurrent && (
                  <span className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
                    Most Popular
                  </span>
                )}
                {isCurrent && (
                  <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-lg shadow-brand/40 ring-2 ring-background">
                    Current Plan
                  </span>
                )}

                <div className={cn('mb-3 flex items-center gap-2.5', isCurrent && 'mt-1')}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/12 text-brand">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h4 className="text-lg font-bold text-foreground">{plan.name}</h4>
                </div>

                <div className="mb-2">
                  <p className="text-2xl font-extrabold tracking-tight text-brand">{priceDisplay}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {plan.billing?.cycle === 'annual' ? 'Billed annually' : 'Billed monthly'}
                  </p>
                </div>

                <p className="mb-4 min-h-[36px] text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {plan.description ||
                    (tier === 'starter'
                      ? 'Core tools to get you started with hiring.'
                      : tier === 'growth'
                        ? 'Active hiring teams with custom pipeline and analytics.'
                        : 'High-volume hiring with advanced controls and support.')}
                </p>

                <ul
                  className={cn(
                    'mb-4 flex-1 gap-2',
                    twoColumnFeatures ? 'grid grid-cols-1 sm:grid-cols-2' : 'flex flex-col',
                  )}
                >
                  {features.map((feature) => (
                    <li key={`${plan.planId}-${feature}`} className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" strokeWidth={2.5} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  type="button"
                  className={cn(
                    'h-10 w-full rounded-xl text-sm font-semibold',
                    isCurrent
                      ? 'border border-brand/30 bg-brand/10 text-brand hover:bg-brand/15'
                      : 'btn-premium-gradient',
                  )}
                  variant={isCurrent ? 'outline' : 'default'}
                  disabled={isCurrent || isPaying}
                  onClick={() => handleSubscribe(plan)}
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing…
                    </>
                  ) : isCurrent ? (
                    'Current Plan'
                  ) : isProActive ? (
                    isUpgrade ? 'Upgrade' : 'Switch plan'
                  ) : (
                    'Subscribe'
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/80 bg-muted/30 p-3 sm:grid-cols-4 sm:p-4">
        {TRUST_ITEMS.map(({ icon: TrustIcon, title, description }) => (
          <div key={title} className="flex items-start gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/12 text-brand">
              <TrustIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground sm:text-sm">{title}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground sm:text-xs">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
