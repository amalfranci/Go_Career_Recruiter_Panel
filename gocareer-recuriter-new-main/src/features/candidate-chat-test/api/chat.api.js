import candidateTestApiClient from '../services/candidateTestApiClient.js';

export const listThreads = (params) => candidateTestApiClient.get('/chat/threads', { params });

export const getThread = (threadId) => candidateTestApiClient.get(`/chat/threads/${threadId}`);

export const listMessages = (threadId, params) =>
  candidateTestApiClient.get(`/chat/threads/${threadId}/messages`, { params });

export const sendMessage = (threadId, body) =>
  candidateTestApiClient.post(`/chat/threads/${threadId}/messages`, body);

export const uploadAttachment = (threadId, file, clientMessageId) => {
  const fd = new FormData();
  fd.append('file', file);
  if (clientMessageId) fd.append('clientMessageId', clientMessageId);
  return candidateTestApiClient.post(`/chat/threads/${threadId}/attachments`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const markThreadRead = (threadId) =>
  candidateTestApiClient.patch(`/chat/threads/${threadId}/read`);
