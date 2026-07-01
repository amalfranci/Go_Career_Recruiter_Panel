import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '@/config/env.js';

let sharedSocket = null;
let sharedToken = null;
let socketRefCount = 0;

function acquireSocket(token) {
  if (!token) return null;

  if (sharedSocket && sharedToken === token) {
    socketRefCount += 1;
    return sharedSocket;
  }

  if (sharedSocket) {
    sharedSocket.removeAllListeners();
    sharedSocket.disconnect();
    sharedSocket = null;
    sharedToken = null;
    socketRefCount = 0;
  }

  const baseUrl = (API_BASE_URL || 'http://localhost:8000').trim().replace(/\/+$/, '');
  sharedSocket = io(baseUrl, {
    path: '/socket.io',
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  sharedToken = token;
  socketRefCount = 1;
  return sharedSocket;
}

function releaseSocket() {
  socketRefCount = Math.max(0, socketRefCount - 1);
  if (socketRefCount === 0 && sharedSocket) {
    sharedSocket.removeAllListeners();
    sharedSocket.disconnect();
    sharedSocket = null;
    sharedToken = null;
  }
}

/**
 * @param {string|null} token
 * @param {() => object} getHandlers - called on each event so handlers always see latest state
 * @param {import('react').MutableRefObject<string|null|undefined>} [activeThreadIdRef]
 * @param {import('react').MutableRefObject<string[]>} [presenceUserIdsRef]
 */
export function useChatSocket(token, getHandlers, activeThreadIdRef, presenceUserIdsRef) {
  const socketRef = useRef(null);
  const getHandlersRef = useRef(getHandlers);
  getHandlersRef.current = getHandlers;

  const [connected, setConnected] = useState(false);

  const syncSession = useCallback(
    (socket) => {
      if (!socket?.connected) return;
      socket.emit('register_user', {}, () => {});
      socket.emit('heartbeat');
      const tid = activeThreadIdRef?.current;
      if (tid) {
        socket.emit('join_thread', { threadId: tid }, () => {});
      }
      const ids = presenceUserIdsRef?.current?.filter(Boolean) || [];
      if (ids.length) {
        socket.emit('subscribe_presence', { userIds: ids });
      }
    },
    [activeThreadIdRef, presenceUserIdsRef],
  );

  const runWhenConnected = useCallback((fn, waitMs = 5000) => {
    const s = socketRef.current;
    if (!s) return false;
    if (s.connected) {
      fn(s);
      return true;
    }
    let done = false;
    const timer = setTimeout(() => {
      done = true;
    }, waitMs);
    s.once('connect', () => {
      if (done) return;
      clearTimeout(timer);
      fn(s);
    });
    return false;
  }, []);

  const rejoinActiveThread = useCallback(() => {
    const s = socketRef.current;
    if (s) syncSession(s);
  }, [syncSession]);

  useEffect(() => {
    if (!token) return undefined;

    const socket = acquireSocket(token);
    socketRef.current = socket;

    const onConnect = () => {
      setConnected(true);
      syncSession(socket);
      getHandlersRef.current()?.onReconnect?.();
    };

    const onReconnect = () => {
      syncSession(socket);
      getHandlersRef.current()?.onReconnect?.();
    };
    const onDisconnect = () => setConnected(false);
    const onConnectError = (err) => {
      if (import.meta.env.DEV) {
        console.warn('[chat socket] connect_error:', err?.message || err);
      }
    };

    const onNewMessage = (payload) => getHandlersRef.current()?.onNewMessage?.(payload);
    const onThreadUpdated = (payload) => getHandlersRef.current()?.onThreadUpdated?.(payload);
    const onThreadsList = (payload) => getHandlersRef.current()?.onThreadsList?.(payload);
    const onTyping = (payload) => getHandlersRef.current()?.onTyping?.(payload);
    const onUserStatus = (payload) => getHandlersRef.current()?.onUserStatus?.(payload);
    const onMessagesRead = (payload) => getHandlersRef.current()?.onMessagesRead?.(payload);
    const onMessageDeleted = (payload) => getHandlersRef.current()?.onMessageDeleted?.(payload);
    const onMessageUpdated = (payload) => getHandlersRef.current()?.onMessageUpdated?.(payload);
    const onSupportTicketUpdated = () => getHandlersRef.current()?.onTicketsUpdated?.();
    const onCandidateSupportTicketUpdated = () => getHandlersRef.current()?.onTicketsUpdated?.();

    socket.on('connect', onConnect);
    socket.io.on('reconnect', onReconnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    const heartbeatTimer = setInterval(() => {
      if (socket.connected) socket.emit('heartbeat');
    }, 25000);

    socket.on('new_message', onNewMessage);
    socket.on('thread_updated', onThreadUpdated);
    socket.on('update_threads', onThreadsList);
    socket.on('user_typing', onTyping);
    socket.on('user_status', onUserStatus);
    socket.on('messages_read', onMessagesRead);
    socket.on('message_deleted', onMessageDeleted);
    socket.on('message_updated', onMessageUpdated);
    socket.on('support_ticket_updated', onSupportTicketUpdated);
    socket.on('candidate_support_ticket_updated', onCandidateSupportTicketUpdated);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      clearInterval(heartbeatTimer);
      socket.io.off('reconnect', onReconnect);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('new_message', onNewMessage);
      socket.off('thread_updated', onThreadUpdated);
      socket.off('update_threads', onThreadsList);
      socket.off('user_typing', onTyping);
      socket.off('user_status', onUserStatus);
      socket.off('messages_read', onMessagesRead);
      socket.off('message_deleted', onMessageDeleted);
      socket.off('message_updated', onMessageUpdated);
      socket.off('support_ticket_updated', onSupportTicketUpdated);
      socket.off('candidate_support_ticket_updated', onCandidateSupportTicketUpdated);
      releaseSocket();
      socketRef.current = null;
      setConnected(false);
    };
  }, [token, syncSession]);

  const joinThread = useCallback(
    (threadId) => {
      if (activeThreadIdRef) activeThreadIdRef.current = threadId;
      return new Promise((resolve) => {
        runWhenConnected((s) => {
          s.emit('join_thread', { threadId }, (res) => resolve(res || { success: true }));
        });
      });
    },
    [activeThreadIdRef, runWhenConnected],
  );

  const leaveThread = useCallback((threadId) => {
    socketRef.current?.emit('leave_thread', { threadId });
  }, []);

  const sendSocketMessage = useCallback((payload) => {
    return new Promise((resolve) => {
      const s = socketRef.current;
      if (!s) {
        resolve({ success: false, message: 'No socket' });
        return;
      }

      let settled = false;
      const settle = (res) => {
        if (settled) return;
        settled = true;
        resolve(res || { success: false });
      };

      const emit = () => {
        const ackTimer = setTimeout(() => {
          settle({ success: false, message: 'Send ack timeout' });
        }, 8000);
        s.emit('send_message', payload, (res) => {
          clearTimeout(ackTimer);
          settle(res);
        });
      };

      if (s.connected) {
        emit();
        return;
      }

      const connectTimer = setTimeout(() => {
        settle({ success: false, message: 'Socket not connected' });
      }, 5000);
      s.once('connect', () => {
        clearTimeout(connectTimer);
        if (!settled) emit();
      });
    });
  }, []);

  const markRead = useCallback(
    (threadId) =>
      new Promise((resolve) => {
        runWhenConnected((s) => {
          s.emit('mark_read', { threadId }, (res) => resolve(res));
        });
      }),
    [runWhenConnected],
  );

  const emitTyping = useCallback(
    (threadId, isTyping) => {
      const tid = String(threadId || '').trim();
      if (!tid) return;
      runWhenConnected((s) => {
        s.emit('typing', { threadId: tid, isTyping: Boolean(isTyping) });
      });
    },
    [runWhenConnected],
  );

  const subscribePresence = useCallback(
    (userIds) => {
      if (!Array.isArray(userIds) || userIds.length === 0) return;
      if (presenceUserIdsRef) presenceUserIdsRef.current = userIds;
      runWhenConnected((s) => {
        s.emit('subscribe_presence', { userIds });
      });
    },
    [runWhenConnected, presenceUserIdsRef],
  );

  const resyncSession = useCallback(() => {
    const s = socketRef.current;
    if (s) syncSession(s);
  }, [syncSession]);

  return {
    connected,
    joinThread,
    leaveThread,
    sendSocketMessage,
    markRead,
    emitTyping,
    subscribePresence,
    rejoinActiveThread,
    resyncSession,
  };
}
