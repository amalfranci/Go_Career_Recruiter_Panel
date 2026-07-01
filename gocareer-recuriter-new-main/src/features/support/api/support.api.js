import apiClient from '../../../services/apiClient.js';

export const listFaqs = (params) => apiClient.get('/support/faqs', { params });

export const listTickets = (params) => apiClient.get('/support/tickets', { params });

export const createTicket = (body) => apiClient.post('/support/tickets', body);

export const getTicket = (ticketId) => apiClient.get(`/support/tickets/${ticketId}`);

export const listMessages = (ticketId, params) =>
  apiClient.get(`/support/tickets/${ticketId}/messages`, { params });

export const sendMessage = (ticketId, body) =>
  apiClient.post(`/support/tickets/${ticketId}/messages`, body);

export const uploadAttachment = (ticketId, file) => {
  const fd = new FormData();
  fd.append('file', file);
  return apiClient.post(`/support/tickets/${ticketId}/attachments`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
