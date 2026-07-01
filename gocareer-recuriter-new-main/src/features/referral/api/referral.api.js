import apiClient from '@/services/apiClient.js';

export const getMyRecruiterReferral = () => apiClient.get('/referrals/recruiter/me');

export const getMyRecruiterReferralInvites = (params) =>
  apiClient.get('/referrals/recruiter/me/invites', { params });

export const claimRecruiterReferral = (referralToken) =>
  apiClient.post('/referrals/recruiter/claim', { referralToken });
