import apiClient from '../../../services/apiClient.js';
import { API_BASE_URL } from '../../../config/env.js';
import { useAuthStore } from '../../../app/store/auth.store.js';

export const getGoogleConnectionStatus = () =>
  apiClient.get('/api/auth/google/status');

export const disconnectGoogleCalendar = () =>
  apiClient.post('/api/auth/google/disconnect');

/** Full-page redirect — browser cannot send Authorization header on navigation. */
export const redirectToGoogleConnect = () => {
  const token = useAuthStore.getState().accessToken;
  const url = new URL(`${API_BASE_URL}/api/auth/google`);
  if (token) url.searchParams.set('access_token', token);
  window.location.href = url.toString();
};

export const retryInterviewCalendarSync = (interviewId) =>
  apiClient.post(`/interviews/${interviewId}/calendar/retry`);
