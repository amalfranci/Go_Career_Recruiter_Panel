/* Zoom integration disabled for now
import apiClient from '../../../services/apiClient.js';
import { API_BASE_URL } from '../../../config/env.js';
import { useAuthStore } from '../../../app/store/auth.store.js';

export const getZoomConnectionStatus = () =>
  apiClient.get('/api/auth/zoom/status');

export const disconnectZoom = () =>
  apiClient.post('/api/auth/zoom/disconnect');

export const redirectToZoomConnect = () => {
  const token = useAuthStore.getState().accessToken;
  const url = new URL(`${API_BASE_URL}/api/auth/zoom`);
  if (token) url.searchParams.set('access_token', token);
  window.location.href = url.toString();
};

export const retryInterviewZoomSync = (interviewId) =>
  apiClient.post(`/interviews/${interviewId}/zoom/retry`);
*/
