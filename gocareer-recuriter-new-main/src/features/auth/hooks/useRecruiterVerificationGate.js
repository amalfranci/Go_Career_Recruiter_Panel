import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { getRecruiterVerificationStatus } from '../api/auth.api.js';

const STATUS_COPY = {
  not_submitted: {
    title: 'Company verification required',
    message: 'Submit your company website and KYC documents to unlock job posting and recruiter tools.',
    cta: 'Verify now',
  },
  pending: {
    title: 'Verification under review',
    message: 'Your documents are being reviewed. You will be notified once approved.',
    cta: 'View status',
  },
  rejected: {
    title: 'Verification action required',
    message: 'Your submission was rejected. Review feedback and resubmit your documents.',
    cta: 'Resubmit',
  },
  expired: {
    title: 'Company verification expired',
    message: 'Resubmit updated documents to restore job posting and recruiter access.',
    cta: 'Renew verification',
  },
};

export function useRecruiterVerificationGate() {
  const user = useAuthStore((s) => s.user);

  const { data: verification, isLoading } = useQuery({
    queryKey: ['recruiter-verification-status'],
    queryFn: () => getRecruiterVerificationStatus().then((r) => r.data?.data || null),
    enabled: Boolean(user),
    staleTime: 60_000,
  });

  const status = verification?.status || (user?.isVerified ? 'approved' : 'not_submitted');
  const isVerified = Boolean(user?.isVerified) || status === 'approved';
  const showBanner = Boolean(user) && !isVerified;
  const copy = STATUS_COPY[status] || STATUS_COPY.not_submitted;

  return {
    verification,
    status,
    isVerified,
    showBanner,
    isLoading,
    copy,
    companyName: user?.companyName || user?.name || 'Your company',
  };
}
