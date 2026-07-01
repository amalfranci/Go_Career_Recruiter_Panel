import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Copy, Gift, MessageCircle, Users } from 'lucide-react';
import { PageShell } from '@/components/motion';
import { getMyRecruiterReferral } from '../api/referral.api.js';
import ReferralShareButton from '../components/ReferralShareButton.jsx';
import { API_BASE_URL } from '@/config/env.js';

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[var(--text-primary)]">{value}</p>
      {hint ? <p className="mt-1 text-sm text-[var(--text-secondary)]">{hint}</p> : null}
    </div>
  );
}

export default function ReferralProgram() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['recruiter-referral'],
    queryFn: async () => {
      const res = await getMyRecruiterReferral();
      return res.data?.data || null;
    },
  });

  const buildResolverUrl = (payload) => {
    const current = payload?.shareUrl || payload?.signupUrl || '';
    const tokenFromPayload = String(payload?.referralToken || '').trim();
    let token = tokenFromPayload;

    if (!token && payload?.signupUrl) {
      try {
        token = new URL(payload.signupUrl).searchParams.get('ref') || '';
      } catch {
        token = '';
      }
    }

    if (!current && !token) return '';
    if (current.includes('/share/recruiter-referral/')) return current;
    if (!token) return current;

    return `${API_BASE_URL}/share/recruiter-referral/${encodeURIComponent(token)}`;
  };

  const withPublicHttps = (url) => {
    if (!url) return '';
    if (/^http:\/\/(localhost|127\.0\.0\.1)/i.test(url)) return url;
    return url.replace(/^http:\/\//i, 'https://');
  };

  const copyLink = async () => {
    const link = withPublicHttps(buildResolverUrl(data));
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Share link copied');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleShareOnWhatsApp = () => {
    const link = withPublicHttps(buildResolverUrl(data));
    if (!link) return;
    const message = [
      'REFER & EARN REWARDS on GoCareer Recruiter!',
      '',
      'Join with my invite link to sign up, get verified, publish your first job, and earn exciting rewards.',
      '',
      'Open invite:',
      link,
    ].join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <PageShell>
        <div className="text-sm text-[var(--text-muted)]">Loading referral program…</div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
          Could not load referral details. Please try again later.
        </div>
      </PageShell>
    );
  }

  const { stats, rewardPlan, referredPeople = [] } = data;
  const shareLink = withPublicHttps(buildResolverUrl(data));
  const progress =
    stats.requiredForReward > 0
      ? ((stats.requiredForReward - stats.referralsUntilNextReward) / stats.requiredForReward) * 100
      : 0;

  return (
    <PageShell className="gap-6">
      <div className="flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-200">
          <Gift className="size-3.5" />
          Referrals & rewards
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Refer & earn rewards
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Tap <strong>Share invite</strong> to send your link via WhatsApp, email, LinkedIn, or any
          app. Recipients see a branded invite page with the Refer &amp; Earn banner before signing
          up. A referral qualifies after they are verified and publish their first job.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Qualified" value={stats.qualifiedReferrals} hint="Verified + first job posted" />
        <StatCard label="Pending" value={stats.pendingReferrals} hint="Signed up, not yet qualified" />
        <StatCard
          label="Until next reward"
          value={stats.referralsUntilNextReward}
          hint={`${stats.rewardsGranted} reward${stats.rewardsGranted === 1 ? '' : 's'} granted so far`}
        />
        <StatCard label="Total invited" value={stats.totalReferrals} />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Your invite link</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Opens a shareable invite page with banner preview for social apps.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ReferralShareButton shareUrl={shareLink} />
            <button
              type="button"
              onClick={handleShareOnWhatsApp}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <MessageCircle className="size-4" />
              Share on WhatsApp
            </button>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-card)]"
            >
              <Copy className="size-4" />
              Copy link
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 font-mono text-sm text-[var(--text-primary)] break-all">
          {shareLink}
        </div>

        <div className="mt-3 text-xs text-[var(--text-muted)]">
          Referral code: <span className="font-semibold text-[var(--text-primary)]">{data.referralToken}</span>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-[var(--text-primary)]">Progress to next reward</span>
            <span className="text-[var(--text-secondary)]">
              {stats.requiredForReward - stats.referralsUntilNextReward}/{stats.requiredForReward}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-secondary)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-brand-deep transition-all"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Users className="size-5 text-brand" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Your referrals</h2>
        </div>

        {referredPeople.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">
            No referrals yet. Tap Share invite to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
                  <th className="px-2 py-3 font-semibold">Recruiter</th>
                  <th className="px-2 py-3 font-semibold">Company</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {referredPeople.map((row) => (
                  <tr key={row.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-2 py-3 font-medium text-[var(--text-primary)]">
                      {row.referee?.name || '—'}
                    </td>
                    <td className="px-2 py-3 text-[var(--text-secondary)]">
                      {row.referee?.companyName || '—'}
                    </td>
                    <td className="px-2 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          row.status === 'qualified'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                        }`}
                      >
                        {row.statusLabel}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-[var(--text-secondary)]">
                      {row.attributedAt
                        ? new Date(row.attributedAt).toLocaleDateString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}
