import apiClient from '../../../services/apiClient.js';
export const getMessages = (userId) => apiClient.get(`/messages/${userId}`);
