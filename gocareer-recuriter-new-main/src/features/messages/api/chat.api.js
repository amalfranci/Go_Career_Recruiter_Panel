import apiClient from '../../../services/apiClient.js';

export const listThreads = (params) => apiClient.get('/chat/threads', { params });

export const startChat = (applicationId) =>
  apiClient.post('/chat/threads', { applicationId });

export const getThread = (threadId) => apiClient.get(`/chat/threads/${threadId}`);

export const listMessages = (threadId, params) =>
  apiClient.get(`/chat/threads/${threadId}/messages`, { params });

export const sendMessage = (threadId, body) =>
  apiClient.post(`/chat/threads/${threadId}/messages`, body);

export const uploadAttachment = (threadId, file, clientMessageId) => {
  const fd = new FormData();
  fd.append('file', file);
  if (clientMessageId) fd.append('clientMessageId', clientMessageId);
  return apiClient.post(`/chat/threads/${threadId}/attachments`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const markThreadRead = (threadId) =>
  apiClient.patch(`/chat/threads/${threadId}/read`);

export const editMessage = (threadId, messageId, body) =>
  apiClient.patch(`/chat/threads/${threadId}/messages/${messageId}`, body);

export const deleteMessage = (threadId, messageId) =>
  apiClient.delete(`/chat/threads/${threadId}/messages/${messageId}`);
