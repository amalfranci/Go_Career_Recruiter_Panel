import apiClient from '../../../services/apiClient.js';

export const getJobApplications = (jobId) =>
  apiClient.get(`/jobs/${jobId}/applications`);

export const getApplicationById = (id) =>
  apiClient.get(`/applications/${id}`);

export const moveApplicationStage = (id, data) =>
  apiClient.patch(`/applications/${id}/stage`, data);

export const updateApplicationStatus = (id, status) =>
  apiClient.patch(`/applications/${id}/status`, { status });
