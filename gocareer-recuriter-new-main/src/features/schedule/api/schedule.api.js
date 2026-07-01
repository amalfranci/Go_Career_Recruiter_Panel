import apiClient from '../../../services/apiClient.js';

export const getSchedule = (params) => apiClient.get('/interviews', { params });
export const scheduleInterview = (data) => apiClient.post('/interviews', data);
export const updateInterview = (id, data) => apiClient.patch(`/interviews/${id}`, data);
export const cancelInterview = (id) => apiClient.delete(`/interviews/${id}`);
