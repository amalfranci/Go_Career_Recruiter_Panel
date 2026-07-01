import apiClient from '../../../services/apiClient.js';

export const fetchTimezones = () => apiClient.get('/timezones');

export const updateUserTimezone = (timezone) =>
  apiClient.put('/auth/me/timezone', { timezone });
