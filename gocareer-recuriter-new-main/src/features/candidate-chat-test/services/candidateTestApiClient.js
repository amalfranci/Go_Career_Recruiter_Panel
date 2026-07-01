import axios from 'axios';
import { API_BASE_URL } from '../../../config/env.js';
import { useCandidateTestAuthStore } from '../store/candidateTestAuth.store.js';

const candidateTestApiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

candidateTestApiClient.interceptors.request.use((config) => {
  const token = useCandidateTestAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

candidateTestApiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      useCandidateTestAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export default candidateTestApiClient;
