import { normalizeId, normalizeMessage } from './chatFormat.js';

const SOCKET_SEND_MS = 9000;

export function createClientMessageId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `cm_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export function mergeMessageIntoList(prev, incoming) {
  const normalized = normalizeMessage(incoming);
  const cid = normalizeId(normalized.clientMessageId);
  const id = normalizeId(normalized._id);

  const idx = prev.findIndex((m) => {
    if (cid && normalizeId(m.clientMessageId) === cid) return true;
    if (id && id !== '' && !id.startsWith('local_') && normalizeId(m._id) === id) return true;
    return false;
  });

  if (idx >= 0) {
    const next = [...prev];
    const { localStatus: _ls, ...rest } = normalized;
    next[idx] = { ...prev[idx], ...rest, localStatus: undefined };
    return next;
  }
  return [...prev, { ...normalized, localStatus: undefined }];
}

export function buildOptimisticMessage({
  clientMessageId,
  text,
  threadId,
  senderId,
  senderName,
  messageType = 'text',
}) {
  return normalizeMessage({
    _id: `local_${clientMessageId}`,
    clientMessageId,
    threadId,
    text,
    messageType,
    senderId,
    senderName: senderName || 'You',
    deliveryStatus: 'sent',
    createdAt: new Date().toISOString(),
    localStatus: 'sending',
  });
}

export function markMessageFailed(prev, clientMessageId) {
  const cid = normalizeId(clientMessageId);
  return prev.map((m) =>
    normalizeId(m.clientMessageId) === cid ? { ...m, localStatus: 'failed' } : m,
  );
}

export function markMessageSending(prev, clientMessageId) {
  const cid = normalizeId(clientMessageId);
  return prev.map((m) =>
    normalizeId(m.clientMessageId) === cid ? { ...m, localStatus: 'sending' } : m,
  );
}

/**
 * Socket-first send with REST fallback; same clientMessageId for idempotency.
 */
export async function deliverOutboundMessage({
  threadId,
  body,
  connected,
  sendSocketMessage,
  sendMessageApi,
}) {
  const clientMessageId = body.clientMessageId;

  if (connected && sendSocketMessage) {
    const socketRes = await Promise.race([
      sendSocketMessage({ threadId, ...body }),
      new Promise((resolve) => {
        setTimeout(
          () =>
            resolve({
              success: false,
              clientMessageId,
              message: 'Send timed out',
            }),
          SOCKET_SEND_MS,
        );
      }),
    ]);
    if (socketRes?.success && socketRes.data) {
      return { success: true, data: socketRes.data, clientMessageId };
    }
  }

  if (!sendMessageApi) {
    return {
      success: false,
      clientMessageId,
      message: 'Send API not configured',
    };
  }

  try {
    const res = await sendMessageApi(threadId, body);
    return {
      success: true,
      data: res.data?.data,
      clientMessageId,
    };
  } catch (err) {
    return {
      success: false,
      clientMessageId,
      message: err.response?.data?.message || err.message || 'Could not send message',
      code: err.response?.status,
    };
  }
}
