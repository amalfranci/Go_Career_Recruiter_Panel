import { useQuery } from '@tanstack/react-query';
import { fetchMySubscription } from '../api/subscription.api.js';

const EMPTY_ENTITLEMENTS = {
  isActive: false,
  featureFlags: {},
  limits: {},
  usage: {},
};

export const hasRecruiterFeature = (entitlements, flagKey) => {
  if (!entitlements?.isActive) return false;
  const key = String(flagKey || '').toLowerCase();
  return Boolean(
    entitlements.featureFlags?.[key]
    || entitlements.features?.map((f) => String(f).toLowerCase()).includes(key),
  );
};

export function useRecruiterEntitlements() {
  return useQuery({
    queryKey: ['my-subscription'],
    queryFn: fetchMySubscription,
    select: (data) => data?.entitlements || EMPTY_ENTITLEMENTS,
  });
}
