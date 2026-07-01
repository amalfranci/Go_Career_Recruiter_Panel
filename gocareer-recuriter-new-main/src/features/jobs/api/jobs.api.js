import apiClient from '../../../services/apiClient.js';
import { sortJobsNewestFirst } from '../utils/sortJobs.js';

const DEFAULT_JOBS_META = {
  page: 1,
  limit: 20,
  totalRecords: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

/** Normalize GET /jobs response to jobs array + pagination meta. */
export function parseJobsResponse(response) {
  const body = response?.data ?? response;
  const payload = body?.data ?? body;
  let list = [];
  if (Array.isArray(payload)) list = payload;
  else if (Array.isArray(payload?.jobs)) list = payload.jobs;
  else if (Array.isArray(body?.jobs)) list = body.jobs;

  const rawMeta = body?.meta ?? response?.meta ?? {};
  const limit = rawMeta.limit ?? list.length ?? DEFAULT_JOBS_META.limit;
  const totalRecords = rawMeta.totalRecords ?? list.length;
  const totalPages = rawMeta.totalPages ?? (limit > 0 ? Math.ceil(totalRecords / limit) : 0);
  const page = rawMeta.page ?? 1;

  const meta = {
    ...DEFAULT_JOBS_META,
    ...rawMeta,
    page,
    limit,
    totalRecords,
    totalPages,
    hasNextPage: rawMeta.hasNextPage ?? page < totalPages,
    hasPrevPage: rawMeta.hasPrevPage ?? page > 1,
  };

  return { jobs: sortJobsNewestFirst(list), meta };
}

/** Normalize GET /jobs axios response to a plain array (shared React Query cache shape). */
export function parseJobsList(response) {
  return parseJobsResponse(response).jobs;
}

export const getJobs = (params) => apiClient.get('/jobs', { params });
export const getJobSummary = () => apiClient.get('/jobs/summary');
export const getJobById = (id) => apiClient.get(`/jobs/${id}`);
export const createJob = (data) => apiClient.post('/jobs', data);
export const generateJobDetailsWithAI = (payload) => apiClient.post('/jobs/generate', payload);
export const updateJob = (id, data) => apiClient.patch(`/jobs/${id}`, data);
export const deleteJob = (id) => apiClient.delete(`/jobs/${id}`);

export const getMyKanbans = () => apiClient.get('/kanbans');
export const createKanban = (data) => apiClient.post('/kanbans', data, {
  headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const updateKanban = (id, data) => apiClient.patch(`/kanbans/${id}`, data, {
  headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const deleteKanban = (id) => apiClient.delete(`/kanbans/${id}`);

export const getDepartments = () => apiClient.get('/departments?limit=100');
