import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Header from '../../../components/shared/Header.jsx';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import ConversationList from '../components/ConversationList.jsx';
import ChatWindow from '../components/ChatWindow.jsx';
import CandidateDetailModal from '../../candidates/components/CandidateDetailModal.jsx';
import { useChatSocket } from '../hooks/useChatSocket.js';
import * as chatApi from '../api/chat.api.js';
import {
  normalizeId,
  normalizeMessage,
  normalizeThread,
  mergeMessagesForInitialLoad,
} from '../utils/chatFormat.js';
import {
  buildOptimisticMessage,
  createClientMessageId,
  deliverOutboundMessage,
  markMessageFailed,
  markMessageSending,
  mergeMessageIntoList,
} from '../utils/outboundChat.js';
import '../styles/messages.css';

export default function Messages() {
  const isMobile = useLayoutMobile();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const userId = user?._id || user?.id;

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [mobilePanel, setMobilePanel] = useState('list');
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextBefore, setNextBefore] = useState(null);
  const [threadMeta, setThreadMeta] = useState(null);
  const [isOnline, setIsOnline] = useState(null);
  const [lastSeen, setLastSeen] = useState(null);
  const [sending, setSending] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [detailApplicationId, setDetailApplicationId] = useState(null);
  const typingTimer = useRef(null);
  const selectedThreadIdRef = useRef(selectedThreadId);
  const userIdRef = useRef(userId);
  const otherUserIdRef = useRef(null);

  useEffect(() => {
    selectedThreadIdRef.current = selectedThreadId;
  }, [selectedThreadId]);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const applicationIdParam = searchParams.get('applicationId');
  const threadIdParam = searchParams.get('threadId');

  const unreadOnly = filter === 'unread';

  const { data: threads = [], isLoading: threadsLoading, refetch: refetchThreads } = useQuery({
    queryKey: ['chat-threads', unreadOnly],
    queryFn: () =>
      chatApi
        .listThreads({ limit: 50, unreadOnly })
        .then((r) => (r.data?.data?.threads || []).map(normalizeThread)),
    enabled: Boolean(token),
    refetchInterval: 60000,
  });

  const selectedThread = useMemo(
    () => threads.find((t) => t.threadId === selectedThreadId) || threadMeta,
    [threads, selectedThreadId, threadMeta],
  );

  const upsertThread = useCallback((updated) => {
    const normalized = normalizeThread(updated);
    if (!normalized?.threadId) return;
    queryClient.setQueryData(['chat-threads', false], (old) => {
      const list = Array.isArray(old) ? [...old] : [];
      const idx = list.findIndex((t) => normalizeId(t.threadId) === normalized.threadId);
      if (idx >= 0) list[idx] = { ...list[idx], ...normalized };
      else list.unshift(normalized);
      return list.sort(
        (a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0),
      );
    });
    queryClient.setQueryData(['chat-threads', true], (old) => {
      if (!Array.isArray(old)) return old;
      const idx = old.findIndex((t) => normalizeId(t.threadId) === normalized.threadId);
      if (normalized.unreadCount > 0) {
        if (idx >= 0) {
          const next = [...old];
          next[idx] = { ...next[idx], ...normalized };
          return next;
        }
        return [normalized, ...old];
      }
      return old.filter((t) => normalizeId(t.threadId) !== normalized.threadId);
    });
    if (normalized.threadId === normalizeId(selectedThreadId)) {
      setThreadMeta((m) => (m ? { ...m, ...normalized } : normalized));
    }
  }, [queryClient, selectedThreadId]);

  const applyPresenceFromPayload = useCallback((payload) => {
    const meta = payload.meta ? normalizeThread(payload.meta) : null;
    if (meta) setThreadMeta(meta);

    const other = meta?.otherParticipant;
    const oid = other?._id ? normalizeId(other._id) : null;
    if (oid) otherUserIdRef.current = oid;

    if (other && typeof other.isOnline === 'boolean') {
      setIsOnline(other.isOnline);
      setLastSeen(other.isOnline ? null : other.lastSeen || null);
    } else if (typeof payload.isOnline === 'boolean') {
      setIsOnline(payload.isOnline);
      setLastSeen(payload.isOnline ? null : null);
    }
  }, []);

  const loadMessages = useCallback(
    async (threadId, before = null) => {
      const res = await chatApi.listMessages(threadId, { limit: 30, ...(before ? { before } : {}) });
      const payload = res.data?.data || {};
      const list = (payload.messages || []).map(normalizeMessage);
      if (before) {
        setMessages((prev) => [...list, ...prev]);
      } else {
        setMessages((prev) => mergeMessagesForInitialLoad(list, prev));
        applyPresenceFromPayload(payload);
      }
      setHasMore(Boolean(payload.hasMore));
      setNextBefore(normalizeId(payload.nextBefore) || null);
      return payload;
    },
    [applyPresenceFromPayload],
  );

  const markActiveThreadRead = useCallback((threadId) => {
    const tid = threadId || selectedThreadIdRef.current;
    if (!tid) return;
    chatApi.markThreadRead(tid).catch(() => {});
  }, []);

  const refreshThreadMeta = useCallback(async (threadId) => {
    try {
      const threadRes = await chatApi.getThread(threadId);
      const meta = normalizeThread(threadRes.data?.data);
      if (meta) {
        upsertThread(meta);
        setThreadMeta(meta);
      }
    } catch {
      /* ignore */
    }
  }, [upsertThread]);

  const otherUserId =
    selectedThread?.otherParticipant?._id || threadMeta?.otherParticipant?._id || null;
  otherUserIdRef.current = otherUserId;

  const { connected, joinThread, leaveThread, markRead, emitTyping, sendSocketMessage, subscribePresence } =
    useChatSocket(
    token,
    () => ({
      onReconnect: () => {
        const tid = selectedThreadIdRef.current;
        if (tid) {
          loadMessages(tid)
            .then(() => {
              const oid = otherUserIdRef.current;
              if (oid) subscribePresence([oid]);
            })
            .catch(() => {});
        }
      },
      onNewMessage: (msg) => {
        const normalized = normalizeMessage(msg);
        if (normalizeId(normalized.threadId) !== normalizeId(selectedThreadIdRef.current)) return;
        setMessages((prev) => mergeMessageIntoList(prev, normalized));
        const isOwn = String(normalized.senderId) === String(userIdRef.current);
        if (!isOwn) {
          setIsOnline(true);
          setLastSeen(null);
          markRead(selectedThreadIdRef.current);
          markActiveThreadRead(selectedThreadIdRef.current);
        }
      },
      onUserStatus: ({ userId: uid, isOnline: online, lastSeen: seenAt }) => {
        const oid = otherUserIdRef.current;
        if (!oid || String(uid) !== String(oid)) return;
        setIsOnline(Boolean(online));
        setLastSeen(online ? null : seenAt || null);
      },
      onThreadUpdated: (thread) => upsertThread(normalizeThread(thread)),
      onThreadsList: (list) => {
        if (Array.isArray(list)) {
          queryClient.setQueryData(['chat-threads', false], list.map(normalizeThread));
        }
      },
      onTyping: ({ threadId, userId: uid, isTyping }) => {
        if (normalizeId(threadId) !== normalizeId(selectedThreadIdRef.current)) return;
        if (String(uid) === String(userIdRef.current)) return;
        if (isTyping) {
          setTypingUser('typing…');
          clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(() => setTypingUser(null), 3000);
        } else {
          setTypingUser(null);
        }
      },
      onMessagesRead: ({ threadId, readAt }) => {
        if (normalizeId(threadId) !== normalizeId(selectedThreadIdRef.current)) return;
        const seenTime = readAt || new Date().toISOString();
        setMessages((prev) =>
          prev.map((m) =>
            String(m.senderId) === String(userIdRef.current)
              ? { ...m, deliveryStatus: 'seen', readAt: m.readAt || seenTime }
              : m,
          ),
        );
      },
      onMessageDeleted: (msg) => {
        const normalized = normalizeMessage(msg);
        setMessages((prev) =>
          prev.map((m) =>
            normalizeId(m._id) === normalizeId(normalized._id) ? { ...m, ...normalized } : m,
          ),
        );
      },
      onMessageUpdated: (msg) => {
        const normalized = normalizeMessage(msg);
        setMessages((prev) =>
          prev.map((m) =>
            normalizeId(m._id) === normalizeId(normalized._id) ? { ...m, ...normalized } : m,
          ),
        );
      },
    }),
    selectedThreadIdRef,
  );

  useEffect(() => {
    if (!otherUserId || !connected) return;
    subscribePresence([otherUserId]);
  }, [otherUserId, connected, subscribePresence]);

  /** Socket may connect after thread open — ensure join + presence when connected */
  useEffect(() => {
    if (!connected || !selectedThreadId) return;

    const oid =
      otherUserIdRef.current ||
      normalizeId(threadMeta?.otherParticipant?._id) ||
      normalizeId(selectedThread?.otherParticipant?._id);

    if (oid) otherUserIdRef.current = oid;

    let cancelled = false;
    (async () => {
      await joinThread(selectedThreadId);
      if (cancelled || !oid) return;
      subscribePresence([oid]);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    connected,
    selectedThreadId,
    threadMeta?.otherParticipant?._id,
    selectedThread?.otherParticipant?._id,
    joinThread,
    subscribePresence,
  ]);

  useEffect(() => {
    if (!applicationIdParam || !token) return;
    let cancelled = false;
    chatApi
      .startChat(applicationIdParam)
      .then((r) => {
        if (cancelled) return;
        const thread = r.data?.data;
        const normalized = normalizeThread(thread);
        if (normalized?.threadId) {
          setSelectedThreadId(normalized.threadId);
          setThreadMeta(normalized);
          upsertThread(normalized);
          if (isMobile) setMobilePanel('thread');
          setSearchParams((p) => {
            const next = new URLSearchParams(p);
            next.delete('applicationId');
            next.set('threadId', normalized.threadId);
            return next;
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [applicationIdParam, token, isMobile, setSearchParams, upsertThread]);

  useEffect(() => {
    if (threadIdParam && threads.length) {
      const found = threads.find((t) => normalizeId(t.threadId) === normalizeId(threadIdParam));
      if (found) {
        setSelectedThreadId(normalizeId(threadIdParam));
        if (isMobile) setMobilePanel('thread');
      }
    }
  }, [threadIdParam, threads, isMobile]);

  useEffect(() => {
    if (!selectedThreadId) return undefined;

    let active = true;
    setMessages([]);
    setHasMore(false);
    setNextBefore(null);
    setIsOnline(null);
    setLastSeen(null);

    (async () => {
      try {
        const payload = await loadMessages(selectedThreadId);
        if (!active) return;
        const oid =
          otherUserIdRef.current ||
          normalizeId(payload?.meta?.otherParticipant?._id);
        if (oid) otherUserIdRef.current = oid;
        await joinThread(selectedThreadId);
        if (oid) subscribePresence([oid]);
        await markRead(selectedThreadId);
        await chatApi.markThreadRead(selectedThreadId);
        refetchThreads();
        upsertThread({ threadId: selectedThreadId, unreadCount: 0 });
      } catch {
        /* ignore */
      }
    })();

    return () => {
      active = false;
      leaveThread(selectedThreadId);
    };
  }, [
    selectedThreadId,
    joinThread,
    leaveThread,
    loadMessages,
    markRead,
    refetchThreads,
    upsertThread,
    subscribePresence,
  ]);

  const handleSelectThread = (t) => {
    const normalized = normalizeThread(t);
    const oid = normalized.otherParticipant?._id;
    if (oid) otherUserIdRef.current = normalizeId(oid);
    setSelectedThreadId(normalized.threadId);
    setThreadMeta(normalized);
    if (isMobile) setMobilePanel('thread');
    setSearchParams((p) => {
      const next = new URLSearchParams(p);
      next.set('threadId', normalized.threadId);
      next.delete('applicationId');
      return next;
    });
  };

  const handleSend = async (text, retryClientMessageId = null) => {
    if (!selectedThreadId || sending) return;
    const trimmed = String(text || '').trim();
    if (!trimmed) return;

    const clientMessageId = retryClientMessageId || createClientMessageId();
    const senderName = user?.name || user?.companyName || 'You';

    if (retryClientMessageId) {
      setMessages((prev) => markMessageSending(prev, clientMessageId));
    } else {
      const optimistic = buildOptimisticMessage({
        clientMessageId,
        text: trimmed,
        threadId: selectedThreadId,
        senderId: userId,
        senderName,
      });
      setMessages((prev) => mergeMessageIntoList(prev, optimistic));
    }

    setSending(true);
    try {
      const result = await deliverOutboundMessage({
        threadId: selectedThreadId,
        body: { clientMessageId, text: trimmed, messageType: 'text' },
        connected,
        sendSocketMessage,
        sendMessageApi: chatApi.sendMessage,
      });

      if (result.success) {
        if (result.data) {
          setMessages((prev) => mergeMessageIntoList(prev, result.data));
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              normalizeId(m.clientMessageId) === normalizeId(clientMessageId)
                ? { ...m, localStatus: undefined }
                : m,
            ),
          );
        }
        await refreshThreadMeta(selectedThreadId);
        emitTyping(selectedThreadId, false);
      } else {
        setMessages((prev) => markMessageFailed(prev, clientMessageId));
        if (result.code === 403) {
          window.alert(result.message || 'Could not send message');
        }
      }
    } catch {
      setMessages((prev) => markMessageFailed(prev, clientMessageId));
    } finally {
      setSending(false);
    }
  };

  const handleRetry = (message) => {
    if (!message?.text || !message?.clientMessageId) return;
    handleSend(message.text, message.clientMessageId);
  };

  const handleFile = async (file) => {
    if (!selectedThreadId || sending) return;
    const clientMessageId = createClientMessageId();
    setSending(true);
    try {
      const res = await chatApi.uploadAttachment(selectedThreadId, file, clientMessageId);
      const msg = res.data?.data;
      if (msg) setMessages((prev) => mergeMessageIntoList(prev, msg));
      await refreshThreadMeta(selectedThreadId);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setSending(false);
    }
  };

  const canSend = threadMeta?.canSend ?? selectedThread?.canSend ?? true;

  return (
    <div className="messages-page messages-page--viewport">
      <div className="messages-page-header">
        <Header title="Messages" subtitle="Communicate with candidates in real time." showSearch={false} dense />
      </div>
      <div className="messages-body">
        <ConversationList
          threads={threadsLoading ? [] : threads}
          selectedThreadId={selectedThreadId}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onSelect={handleSelectThread}
          isMobile={isMobile}
          showPanel={!isMobile || mobilePanel === 'list'}
        />
        <div
          className={`messages-chat-column${isMobile && mobilePanel === 'list' ? ' messages-chat-column--hidden' : ''}`}
        >
          <ChatWindow
            thread={selectedThread}
            messages={messages}
            currentUserId={userId}
            canSend={canSend}
            disabledHint={undefined}
            isOnline={isOnline}
            lastSeen={lastSeen}
            connected={connected}
            typingLabel={typingUser}
            loading={Boolean(selectedThreadId && messages.length === 0)}
            hasMore={hasMore}
            loadingMore={loadingMore}
            onLoadMore={async () => {
              if (!nextBefore || loadingMore) return;
              setLoadingMore(true);
              try {
                await loadMessages(selectedThreadId, nextBefore);
              } finally {
                setLoadingMore(false);
              }
            }}
            onSend={handleSend}
            onFile={handleFile}
            onQuickReply={handleSend}
            onRetry={handleRetry}
            onTypingChange={(isTyping) => {
              if (!selectedThreadId) return;
              emitTyping(normalizeId(selectedThreadId), isTyping);
            }}
            sending={sending}
            isMobile={isMobile}
            onBack={() => setMobilePanel('list')}
            onProfileClick={() => {
              const appId = selectedThread?.applicationId;
              if (appId) setDetailApplicationId(appId);
            }}
          />
        </div>
      </div>

      {detailApplicationId && (
        <CandidateDetailModal
          applicationId={detailApplicationId}
          showMessageAction={false}
          onClose={() => setDetailApplicationId(null)}
        />
      )}
    </div>
  );
}
