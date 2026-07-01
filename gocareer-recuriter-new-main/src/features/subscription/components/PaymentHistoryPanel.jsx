import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/app/store/auth.store.js';
import { getMe } from '@/features/auth/api/auth.api.js';
import { cn } from '@/lib/utils';
import { getPaymentHistory } from '../api/payment.api.js';
import {
  extractPaymentRows,
  formatPaise,
  formatPaymentDate,
  normalizeUserId,
} from '../subscription.utils.js';

const statusStyle = (paymentStatus, fulfillmentStatus) => {
  if (paymentStatus === 'failed') {
    return { label: 'Failed', className: 'bg-destructive/10 text-destructive' };
  }
  if (paymentStatus === 'captured' && fulfillmentStatus === 'completed') {
    return { label: 'Paid', className: 'bg-success/10 text-success' };
  }
  if (paymentStatus === 'captured') {
    return { label: 'Captured', className: 'bg-primary/10 text-primary' };
  }
  return { label: 'Pending', className: 'bg-warning/15 text-warning-foreground' };
};

export default function PaymentHistoryPanel() {
  const user = useAuthStore((st) => st.user);
  const storeUserId = normalizeUserId(user);

  const { data: meUserId } = useQuery({
    queryKey: ['auth-me-id'],
    queryFn: async () => {
      const res = await getMe();
      return normalizeUserId(res.data?.data);
    },
    enabled: !storeUserId,
    staleTime: 60_000,
  });

  const userId = storeUserId || meUserId;

  const { data: payments = [], isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['payment-history', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const res = await getPaymentHistory(userId, {
        page: 1,
        limit: 50,
        module: 'recruiter-subscription',
      });
      return extractPaymentRows(res);
    },
  });

  if (!userId && !isLoading) {
    return (
      <div className="premium-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <AlertCircle className="h-8 w-8 text-muted-foreground" />
        <p className="max-w-md text-sm text-muted-foreground">
          Sign in again to view your payment history.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  if (isError) {
    const message =
      error?.response?.data?.message || error?.message || 'Could not load payment history.';
    return (
      <div className="premium-card flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Try again
        </Button>
      </div>
    );
  }

  if (!payments.length) {
    return (
      <div className="premium-card flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="max-w-md text-sm text-muted-foreground">
          No payments yet. Your subscription payment history will appear here after you purchase a
          recruiter plan.
        </p>
      </div>
    );
  }

  return (
    <div className="premium-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Plan</th>
              <th className="px-4 py-3.5">Amount</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Order</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((row) => {
              const st = statusStyle(row.paymentStatus, row.fulfillmentStatus);
              const planName = row.moduleData?.planName || row.moduleData?.planId || 'Subscription';
              return (
                <tr key={row._id || row.razorpay_order_id} className="border-b last:border-0">
                  <td className="px-4 py-3.5 text-foreground">{formatPaymentDate(row.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-foreground">{planName}</div>
                    {row.moduleData?.billingCycle && (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {row.moduleData.billingCycle}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium tabular-nums">{formatPaise(row.amount)}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        st.className,
                      )}
                    >
                      {st.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {row.razorpay_order_id || '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
