import { useEffect, useRef, useState, useCallback } from 'react';
import { createAppSocket, closeAppSocket } from '@/lib/socket-client';

export function useSupportSocket(token, getHandlers, activeTicketIdRef) {
  const socketRef = useRef(null);
  const getHandlersRef = useRef(getHandlers);
  getHandlersRef.current = getHandlers;
  const [connected, setConnected] = useState(false);

  const rejoinTicket = useCallback(() => {
    const s = socketRef.current;
    const tid = activeTicketIdRef?.current;
    if (!s?.connected || !tid) return;
    s.emit('join_support_ticket', { ticketId: tid }, () => {});
  }, [activeTicketIdRef]);

  useEffect(() => {
    if (!token) return undefined;

    const socket = createAppSocket(token);
    socketRef.current = socket;

    const onConnect = () => {
      setConnected(true);
      socket.emit('register_user', {}, () => {});
      rejoinTicket();
    };

    const onDisconnect = () => setConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    const heartbeatTimer = setInterval(() => {
      if (socket.connected) socket.emit('heartbeat');
    }, 25000);

    socket.on('support_new_message', (p) => getHandlersRef.current()?.onNewMessage?.(p));
    socket.on('support_ticket_updated', (p) => getHandlersRef.current()?.onTicketUpdated?.(p));
    socket.on('support_user_typing', (p) => getHandlersRef.current()?.onTyping?.(p));

    return () => {
      clearInterval(heartbeatTimer);
      closeAppSocket(socket, socketRef);
      setConnected(false);
    };
  }, [token, rejoinTicket]);

  const joinTicket = useCallback((ticketId) => {
    if (activeTicketIdRef) activeTicketIdRef.current = ticketId;
    return new Promise((resolve) => {
      const s = socketRef.current;
      if (!s?.connected) {
        resolve({ success: false });
        return;
      }
      s.emit('join_support_ticket', { ticketId }, (res) => resolve(res || { success: true }));
    });
  }, [activeTicketIdRef]);

  const leaveTicket = useCallback((ticketId) => {
    socketRef.current?.emit('leave_support_ticket', { ticketId });
  }, []);

  const sendMessage = useCallback((payload) => {
    return new Promise((resolve) => {
      const s = socketRef.current;
      if (!s?.connected) {
        resolve({ success: false });
        return;
      }
      s.emit('send_support_message', payload, (res) => resolve(res || { success: false }));
    });
  }, []);

  const emitTyping = useCallback((ticketId, isTyping) => {
    socketRef.current?.emit('support_typing', { ticketId, isTyping });
  }, []);

  return { connected, joinTicket, leaveTicket, sendMessage, emitTyping, socketRef };
}
