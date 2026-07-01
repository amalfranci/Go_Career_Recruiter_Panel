import apiClient from './apiClient.js';
import { useAuthStore } from '../app/store/auth.store.js';
import { getUserTimezone, resolveRecruiterTimezone } from '../utils/timezoneUtils.js';

apiClient.interceptors.request.use((config) => {
  const { accessToken, user } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  config.headers['X-Timezone'] = resolveRecruiterTimezone(user) || getUserTimezone();
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
