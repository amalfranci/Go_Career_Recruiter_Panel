import { ChevronRight, CreditCard, LayoutGrid, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SubscriptionTopSection() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand/10 blur-3xl" />

      <div className="relative space-y-3 p-4 sm:p-5">
        <nav
          className="flex items-center gap-1 text-xs text-muted-foreground"
          aria-label="Breadcrumb"
        >
          {['Account', 'Subscription'].map((b, i) => (
            <span key={b} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 opacity-50" />}
              <span className={i === 1 ? 'font-medium text-foreground' : ''}>{b}</span>
            </span>
          ))}
        </nav>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Subscription
            </h1>
            <Sparkles className="h-4 w-4 text-brand" />
          </div>
          <p className="mt-1 text-xs text-muted-foreground sm:text-[13px]">
            Recruiter plans, Razorpay checkout, and billing.
          </p>
        </div>

        <TabsList className="h-10 w-full justify-start gap-1 rounded-full bg-muted/60 p-1 sm:w-auto">
          <TabsTrigger
            value="plans"
            className={cn(
              'gap-1.5 rounded-full px-4 text-xs transition-all sm:text-sm',
              'data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:shadow-brand/25',
              'data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground',
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Recruiter plans
          </TabsTrigger>
          <TabsTrigger
            value="payments"
            className={cn(
              'gap-1.5 rounded-full px-4 text-xs transition-all sm:text-sm',
              'data-[state=active]:bg-brand data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:shadow-brand/25',
              'data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground',
            )}
          >
            <CreditCard className="h-3.5 w-3.5" />
            Payments
          </TabsTrigger>
        </TabsList>
      </div>
    </div>
  );
}
