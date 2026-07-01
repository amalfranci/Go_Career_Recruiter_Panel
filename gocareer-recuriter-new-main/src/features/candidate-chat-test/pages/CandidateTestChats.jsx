import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ConversationList from '../../messages/components/ConversationList.jsx';
import ChatWindow from '../../messages/components/ChatWindow.jsx';
import { useChatSocket } from '../../messages/hooks/useChatSocket.js';
import {
  normalizeId,
  normalizeMessage,
  normalizeThread,
  mergeMessagesForInitialLoad,
} from '../../messages/utils/chatFormat.js';
import {
  buildOptimisticMessage,
  createClientMessageId,
  deliverOutboundMessage,
  markMessageFailed,
  markMessageSending,
  mergeMessageIntoList,
} from '../../messages/utils/outboundChat.js';
import '../../messages/styles/messages.css';
import { useCandidateTestAuthStore } from '../store/candidateTestAuth.store.js';
import * as chatApi from '../api/chat.api.js';

const CANDIDATE_HINT =
  'You can send one reply after each recruiter message. Wait for the recruiter to message again before replying.';

export default function CandidateTestChats() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useCandidateTestAuthStore((s) => s.user);
  const token = useCandidateTestAuthStore((s) => s.accessToken);
  const logout = useCandidateTestAuthStore((s) => s.logout);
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
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 900;
  const selectedThreadIdRef = useRef(selectedThreadId);
  const userIdRef = useRef(userId);
  const otherUserIdRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    selectedThreadIdRef.current = selectedThreadId;
  }, [selectedThreadId]);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const unreadOnly = filter === 'unread';

  const { data: threads = [], refetch: refetchThreads } = useQuery({
    queryKey: ['candidate-test-threads', unreadOnly],
    queryFn: () =>
      chatApi
        .listThreads({ limit: 50, unreadOnly })
        .then((r) => (r.data?.data?.threads || []).map(normalizeThread)),
    enabled: Boolean(token),
  });

  const selectedThread = useMemo(
    () => threads.find((t) => normalizeId(t.threadId) === normalizeId(selectedThreadId)) || threadMeta,
    [threads, selectedThreadId, threadMeta],
  );

  const upsertThread = useCallback(
    (updated) => {
      const normalized = normalizeThread(updated);
      if (!normalized?.threadId) return;
      queryClient.setQueryData(['candidate-test-threads', false], (old) => {
        const list = Array.isArray(old) ? [...old] : [];
        const idx = list.findIndex((t) => normalizeId(t.threadId) === normalized.threadId);
        if (idx >= 0) list[idx] = { ...list[idx], ...normalized };
        else list.unshift(normalized);
        return list.sort(
          (a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0),
        );
      });
      if (normalized.threadId === normalizeId(selectedThreadId)) {
        setThreadMeta((m) => (m ? { ...m, ...normalized } : normalized));
      }
    },
    [queryClient, selectedThreadId],
  );

  const loadMessages = useCallback(async (threadId, before = null) => {
    const res = await chatApi.listMessages(threadId, { limit: 30, ...(before ? { before } : {}) });
    const payload = res.data?.data || {};
    const list = (payload.messages || []).map(normalizeMessage);
    if (before) setMessages((prev) => [...list, ...prev]);
    else setMessages((prev) => mergeMessagesForInitialLoad(list, prev));
    setHasMore(Boolean(payload.hasMore));
    setNextBefore(normalizeId(payload.nextBefore) || null);
    setIsOnline(payload.isOnline);
    if (payload.meta) {
      const meta = normalizeThread(payload.meta);
      setThreadMeta(meta);
      const oid = meta?.otherParticipant?._id;
      if (oid) otherUserIdRef.current = normalizeId(oid);
    }
  }, []);

  const otherUserId =
    selectedThread?.otherParticipant?._id || threadMeta?.otherParticipant?._id || null;
  otherUserIdRef.current = otherUserId ? normalizeId(otherUserId) : null;

  const { connected, joinThread, leaveThread, markRead, emitTyping, sendSocketMessage, subscribePresence } =
    useChatSocket(
      token,
      () => ({
        onReconnect: () => {
          const oid = otherUserIdRef.current;
          if (oid) subscribePresence([oid]);
          const tid = selectedThreadIdRef.current;
          if (tid) loadMessages(tid).catch(() => {});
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
            chatApi.markThreadRead(selectedThreadIdRef.current).catch(() => {});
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
            queryClient.setQueryData(['candidate-test-threads', false], list.map(normalizeThread));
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
    if (!otherUserIdRef.current || !connected) return;
    subscribePresence([otherUserIdRef.current]);
  }, [otherUserId, connected, subscribePresence]);

  useEffect(() => {
    if (!connected || !selectedThreadId) return;

    let cancelled = false;
    (async () => {
      await joinThread(normalizeId(selectedThreadId));
      if (cancelled) return;
      const oid = otherUserIdRef.current;
      if (oid) subscribePresence([oid]);
    })();

    return () => {
      cancelled = true;
    };
  }, [connected, selectedThreadId, joinThread, subscribePresence]);

  useEffect(() => {
    if (!selectedThreadId) return undefined;
    setMessages([]);
    setIsOnline(null);
    setLastSeen(null);
    setTypingUser(null);

    (async () => {
      await loadMessages(selectedThreadId);
      await joinThread(normalizeId(selectedThreadId));
      const oid = otherUserIdRef.current;
      if (oid) subscribePresence([oid]);
      await markRead(selectedThreadId);
      await chatApi.markThreadRead(selectedThreadId);
      refetchThreads();
      upsertThread({ threadId: selectedThreadId, unreadCount: 0 });
    })();

    return () => {
      leaveThread(normalizeId(selectedThreadId));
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

  const canSend = threadMeta?.canSend ?? selectedThread?.canSend ?? false;

  const handleSend = async (text, retryClientMessageId = null) => {
    if (!selectedThreadId || sending || !canSend) return;
    const trimmed = String(text || '').trim();
    if (!trimmed) return;

    const clientMessageId = retryClientMessageId || createClientMessageId();
    const senderName = user?.name || 'You';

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

      if (result.success && result.data) {
        setMessages((prev) => mergeMessageIntoList(prev, result.data));
        emitTyping(normalizeId(selectedThreadId), false);
        const threadRes = await chatApi.getThread(selectedThreadId);
        const meta = normalizeThread(threadRes.data?.data);
        if (meta) {
          upsertThread(meta);
          setThreadMeta(meta);
        }
      } else {
        setMessages((prev) => markMessageFailed(prev, clientMessageId));
        if (result.code === 403) {
          window.alert(result.message || 'Could not send');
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

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="candidate-test-header" style={{ flexShrink: 0, flexWrap: "wrap", gap: 8 }}>
        <h1>Recruiter messages</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link to="/candidate-test/chats" className="candidate-test-nav-link candidate-test-nav-link--active">
            Recruiter chats
          </Link>
          <Link to="/candidate-test/support" className="candidate-test-nav-link">
            Support tickets
          </Link>
          <button
            type="button"
            className="candidate-test-logout"
            onClick={() => {
              logout();
              navigate('/candidate-test/login', { replace: true });
            }}
          >
            Log out
          </button>
        </div>
      </div>
      <div className="candidate-test-body messages-body">
        <ConversationList
          threads={threads}
          selectedThreadId={selectedThreadId}
          filter={filter}
          onFilterChange={setFilter}
          search={search}
          onSearchChange={setSearch}
          onSelect={(t) => {
            const normalized = normalizeThread(t);
            const oid = normalized.otherParticipant?._id;
            if (oid) otherUserIdRef.current = normalizeId(oid);
            setSelectedThreadId(normalized.threadId);
            setThreadMeta(normalized);
            setMobilePanel('thread');
          }}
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
            disabledHint={!canSend ? CANDIDATE_HINT : undefined}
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
            onRetry={handleRetry}
            onTypingChange={(isTyping) => {
              if (!selectedThreadId) return;
              emitTyping(normalizeId(selectedThreadId), isTyping);
            }}
            onFile={async (file) => {
              if (!canSend) return;
              const clientMessageId = createClientMessageId();
              setSending(true);
              try {
                const res = await chatApi.uploadAttachment(selectedThreadId, file, clientMessageId);
                if (res.data?.data) setMessages((prev) => mergeMessageIntoList(prev, res.data.data));
                const tr = await chatApi.getThread(selectedThreadId);
                if (tr.data?.data) {
                  const normalized = normalizeThread(tr.data.data);
                  upsertThread(normalized);
                  setThreadMeta(normalized);
                }
              } catch (err) {
                window.alert(err.response?.data?.message || 'Upload failed');
              } finally {
                setSending(false);
              }
            }}
            onQuickReply={canSend ? handleSend : undefined}
            sending={sending}
            isMobile={isMobile}
            onBack={() => setMobilePanel('list')}
          />
        </div>
      </div>
    </div>
  );
}
