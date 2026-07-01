import apiClient from '@/services/apiClient.js';

export const listRecruiterPlans = () =>
  apiClient.get('/subscriptions/plans', { params: { userType: 'recruiter' } });

/** Active recruiter plans from the API (backend already scopes by role and isActive). */
export const fetchRecruiterPlans = async () => {
  const res = await listRecruiterPlans();
  const items = res.data?.data;
  return Array.isArray(items) ? items : [];
};

export const getMySubscription = () => apiClient.get('/subscriptions/me');

export const fetchMySubscription = async () => {
  const res = await getMySubscription();
  return res.data?.data || null;
};

export const getSubscriptionPlan = (planId) => apiClient.get(`/subscriptions/plans/${planId}`);
