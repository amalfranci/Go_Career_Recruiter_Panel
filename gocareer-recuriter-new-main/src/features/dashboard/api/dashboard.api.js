import apiClient from '../../../services/apiClient.js';

export const getDashboardStats = ({ applicantsPage = 1, applicantsLimit = 5 } = {}) =>
  apiClient.get('/dashboard/stats', { params: { applicantsPage, applicantsLimit } });
