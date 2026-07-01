import { io } from 'socket.io-client';
import { API_BASE_URL } from '@/config/env.js';

/** Strip trailing slash — `http://host/` breaks Socket.IO path resolution. */
export function getSocketBaseUrl() {
  const raw = (API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return 'http://localhost:8000';
  return raw;
}

/** Prefer polling first (nginx-friendly), then upgrade to WebSocket. */
export function createAppSocket(token) {
  return io(getSocketBaseUrl(), {
    path: '/socket.io',
    auth: { token },
    transports: ['polling', 'websocket'],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
  });
}

/**
 * Safe teardown — avoids "WebSocket is closed before the connection is established"
 * when React Strict Mode unmounts while the socket is still connecting.
 */
export function closeAppSocket(socket, socketRef) {
  if (!socket) return;
  socket.removeAllListeners();
  if (socket.connected) {
    socket.disconnect();
  } else {
    socket.close();
  }
  if (socketRef?.current === socket) {
    socketRef.current = null;
  }
}
