import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ChatWindow from "../../messages/components/ChatWindow.jsx";
import { useChatSocket } from "../../messages/hooks/useChatSocket.js";
import {
  normalizeId,
  normalizeMessage,
  normalizeThread,
  mergeMessagesForInitialLoad,
  formatListTime,
  getInitials,
  avatarColor,
} from "../../messages/utils/chatFormat.js";
import {
  buildOptimisticMessage,
  createClientMessageId,
  deliverOutboundMessage,
  markMessageFailed,
  markMessageSending,
  mergeMessageIntoList,
} from "../../messages/utils/outboundChat.js";
import "../../messages/styles/messages.css";
import { useCandidateTestAuthStore } from "../store/candidateTestAuth.store.js";
import * as supportApi from "../api/support.api.js";

const SUPPORT_DISPLAY = {
  _id: "support_team",
  name: "GoCareer Support",
  role: "Customer Care",
};

/** Real admin user id for presence — not the display-only support_team id. */
function resolveSupportPresenceUserId(thread) {
  if (!thread) return null;
  const assigned = normalizeId(thread.assignedAdminId);
  if (assigned) return assigned;
  const otherId = normalizeId(thread.otherParticipant?._id);
  if (otherId && otherId !== "support_team") return otherId;
  return null;
}

function ticketToThread(ticket, threadApi) {
  const meta = threadApi || {};
  const merged = {
    ...meta,
    threadId: ticket?.threadId || meta.threadId,
    threadType: "support",
    assignedAdminId: normalizeId(meta.assignedAdminId || ticket?.assignedAdminId) || null,
    jobTitle: ticket?.category || meta.category || "Support",
    canSend: meta.canSend ?? ticket?.status !== "closed",
  };
  const presenceId = resolveSupportPresenceUserId(merged);
  const otherFromApi = meta.otherParticipant;
  merged.otherParticipant = {
    ...SUPPORT_DISPLAY,
    ...(otherFromApi || {}),
    _id: presenceId || SUPPORT_DISPLAY._id,
    name: SUPPORT_DISPLAY.name,
    role: SUPPORT_DISPLAY.role,
    isOnline: otherFromApi?.isOnline,
    lastSeen: otherFromApi?.lastSeen,
  };
  return normalizeThread(merged);
}

export default function CandidateSupportTest() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useCandidateTestAuthStore((s) => s.user);
  const token = useCandidateTestAuthStore((s) => s.accessToken);
  const logout = useCandidateTestAuthStore((s) => s.logout);
  const userId = user?._id || user?.id;

  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [mobilePanel, setMobilePanel] = useState("list");
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextBefore, setNextBefore] = useState(null);
  const [threadMeta, setThreadMeta] = useState(null);
  const [isOnline, setIsOnline] = useState(null);
  const [lastSeen, setLastSeen] = useState(null);
  const [sending, setSending] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    category: supportApi.SUPPORT_CATEGORIES[0],
    subject: "",
    description: "",
  });
  const [creating, setCreating] = useState(false);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 900;
  const selectedThreadIdRef = useRef(selectedThreadId);
  const userIdRef = useRef(userId);
  const otherUserIdRef = useRef(null);
  const presenceUserIdsRef = useRef([]);
  const typingTimer = useRef(null);
  const subscribePresenceRef = useRef(() => {});

  useEffect(() => {
    selectedThreadIdRef.current = selectedThreadId;
  }, [selectedThreadId]);
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const { data: ticketsPayload, refetch: refetchTickets } = useQuery({
    queryKey: ["candidate-test-support-tickets"],
    queryFn: () =>
      supportApi.listTickets({ limit: 50, skip: 0 }).then((r) => r.data?.data || { tickets: [] }),
    enabled: Boolean(token),
  });

  const tickets = ticketsPayload?.tickets ?? [];

  const selectedThread = useMemo(
    () =>
      selectedTicket ? ticketToThread(selectedTicket, threadMeta) : threadMeta,
    [selectedTicket, threadMeta],
  );

  const otherUserId = resolveSupportPresenceUserId(selectedThread || threadMeta);
  otherUserIdRef.current = otherUserId;
  presenceUserIdsRef.current = otherUserId ? [otherUserId] : [];

  const syncPresenceFromThread = useCallback((thread) => {
    const meta = normalizeThread(thread);
    if (!meta) return;
    const oid = resolveSupportPresenceUserId(meta);
    if (oid) {
      otherUserIdRef.current = oid;
      presenceUserIdsRef.current = [oid];
      subscribePresenceRef.current([oid]);
    }
    const other = meta.otherParticipant;
    if (other?.isOnline !== undefined) {
      setIsOnline(Boolean(other.isOnline));
      setLastSeen(other.isOnline ? null : other.lastSeen || null);
    }
  }, []);

  const loadMessages = useCallback(async (threadId, before = null) => {
    const res = await supportApi.listMessages(threadId, {
      limit: 30,
      ...(before ? { before } : {}),
    });
    const payload = res.data?.data || {};
    const list = (payload.messages || []).map(normalizeMessage);
    if (before) setMessages((prev) => [...list, ...prev]);
    else setMessages((prev) => mergeMessagesForInitialLoad(list, prev));
    setHasMore(Boolean(payload.hasMore));
    setNextBefore(normalizeId(payload.nextBefore) || null);
    if (payload.meta) {
      const meta = normalizeThread(payload.meta);
      setThreadMeta(meta);
      syncPresenceFromThread(meta);
    }
  }, [syncPresenceFromThread]);

  const invalidateTickets = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["candidate-test-support-tickets"] });
  }, [queryClient]);

  const { connected, joinThread, leaveThread, markRead, emitTyping, sendSocketMessage, subscribePresence, resyncSession } =
    useChatSocket(
      token,
      () => ({
        onReconnect: () => {
          const oid = otherUserIdRef.current;
          if (oid) subscribePresenceRef.current([oid]);
          const tid = selectedThreadIdRef.current;
          if (tid) loadMessages(tid).catch(() => {});
        },
        onNewMessage: (msg) => {
          const normalized = normalizeMessage(msg);
          if (normalized.threadType && normalized.threadType !== "support") return;
          if (normalizeId(normalized.threadId) !== normalizeId(selectedThreadIdRef.current)) {
            invalidateTickets();
            return;
          }
          setMessages((prev) => mergeMessageIntoList(prev, normalized));
          const isOwn = String(normalized.senderId) === String(userIdRef.current);
          if (!isOwn) {
            setIsOnline(true);
            setLastSeen(null);
            markRead(selectedThreadIdRef.current);
            supportApi.markThreadRead(selectedThreadIdRef.current).catch(() => {});
          }
        },
        onThreadUpdated: (thread) => {
          if (thread?.threadType !== "support") return;
          let nextMeta = null;
          setThreadMeta((prev) => {
            nextMeta = ticketToThread(null, { ...(prev || {}), ...normalizeThread(thread) });
            return nextMeta;
          });
          if (nextMeta) syncPresenceFromThread(nextMeta);
        },
        onUserStatus: ({ userId: uid, isOnline: online, lastSeen: seenAt }) => {
          const oid = otherUserIdRef.current;
          if (!oid || String(uid) !== String(oid)) return;
          setIsOnline(Boolean(online));
          setLastSeen(online ? null : seenAt || null);
        },
        onTyping: ({ threadId, userId: uid, isTyping }) => {
          if (normalizeId(threadId) !== normalizeId(selectedThreadIdRef.current)) return;
          if (String(uid) === String(userIdRef.current)) return;
          if (isTyping) {
            setTypingUser("Support is typing…");
            clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => setTypingUser(null), 3000);
          } else setTypingUser(null);
        },
        onMessagesRead: ({ threadId, readAt }) => {
          if (normalizeId(threadId) !== normalizeId(selectedThreadIdRef.current)) return;
          const seenTime = readAt || new Date().toISOString();
          setMessages((prev) =>
            prev.map((m) =>
              String(m.senderId) === String(userIdRef.current)
                ? { ...m, deliveryStatus: "seen", readAt: m.readAt || seenTime }
                : m,
            ),
          );
        },
        onTicketsUpdated: () => invalidateTickets(),
      }),
      selectedThreadIdRef,
      presenceUserIdsRef,
    );

  subscribePresenceRef.current = subscribePresence;

  useEffect(() => {
    if (!otherUserId || !connected) return;
    subscribePresence([otherUserId]);
  }, [otherUserId, connected, subscribePresence]);

  useEffect(() => {
    if (!connected || !selectedThreadId) return;
    resyncSession();
  }, [connected, selectedThreadId, resyncSession]);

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
      await supportApi.markThreadRead(selectedThreadId);
      invalidateTickets();
    })();

    return () => leaveThread(normalizeId(selectedThreadId));
  }, [
    selectedThreadId,
    joinThread,
    leaveThread,
    loadMessages,
    markRead,
    invalidateTickets,
    subscribePresence,
  ]);

  const canSend = threadMeta?.canSend ?? selectedTicket?.status !== "closed";

  const handleSend = async (text, retryClientMessageId = null) => {
    if (!selectedThreadId || sending || !canSend) return;
    const trimmed = String(text || "").trim();
    if (!trimmed) return;

    const clientMessageId = retryClientMessageId || createClientMessageId();
    if (retryClientMessageId) {
      setMessages((prev) => markMessageSending(prev, clientMessageId));
    } else {
      setMessages((prev) =>
        mergeMessageIntoList(
          prev,
          buildOptimisticMessage({
            clientMessageId,
            text: trimmed,
            threadId: selectedThreadId,
            senderId: userId,
            senderName: user?.name || "You",
          }),
        ),
      );
    }

    setSending(true);
    try {
      const result = await deliverOutboundMessage({
        threadId: selectedThreadId,
        body: { clientMessageId, text: trimmed, messageType: "text" },
        connected,
        sendSocketMessage,
        sendMessageApi: (tid, body) =>
          supportApi.sendMessage(tid, body).then((r) => r.data?.data),
      });
      if (result.success && result.data) {
        setMessages((prev) => mergeMessageIntoList(prev, result.data));
        emitTyping(normalizeId(selectedThreadId), false);
        invalidateTickets();
      } else {
        setMessages((prev) => markMessageFailed(prev, clientMessageId));
      }
    } catch {
      setMessages((prev) => markMessageFailed(prev, clientMessageId));
    } finally {
      setSending(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!createForm.subject.trim()) return;
    setCreating(true);
    try {
      const res = await supportApi.createTicket({
        category: createForm.category,
        subject: createForm.subject.trim(),
        description: createForm.description.trim(),
      });
      const data = res.data?.data;
      if (!data?.threadId) throw new Error("No thread returned");
      setShowCreate(false);
      setCreateForm({
        category: supportApi.SUPPORT_CATEGORIES[0],
        subject: "",
        description: "",
      });
      await refetchTickets();
      setSelectedTicket(data);
      setSelectedThreadId(data.threadId);
      setThreadMeta(ticketToThread(data));
      setMobilePanel("thread");
    } catch (err) {
      window.alert(err.response?.data?.message || err.message || "Failed to create ticket");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div className="candidate-test-header" style={{ flexShrink: 0, flexWrap: "wrap", gap: 8 }}>
        <h1>Help &amp; Support (test)</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link to="/candidate-test/chats" className="candidate-test-nav-link">
            Recruiter chats
          </Link>
          <Link to="/candidate-test/support" className="candidate-test-nav-link candidate-test-nav-link--active">
            Support tickets
          </Link>
          <button
            type="button"
            className="candidate-test-logout"
            onClick={() => {
              logout();
              navigate("/candidate-test/login", { replace: true });
            }}
          >
            Log out
          </button>
        </div>
      </div>

      <div className="candidate-test-body messages-body">
        <div
          className="messages-sidebar"
          style={{ display: isMobile && mobilePanel !== "list" ? "none" : "flex" }}
        >
          <div className="messages-sidebar-header" style={{ padding: 12 }}>
            <button
              type="button"
              className="candidate-test-raise-btn"
              onClick={() => setShowCreate(true)}
            >
              + Raise ticket
            </button>
          </div>
          <div className="messages-scroll admin-scroll">
            {tickets.length === 0 ? (
              <p style={{ padding: 24, fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
                No tickets yet. Raise a ticket to test support chat and auto-reply.
              </p>
            ) : (
              tickets.map((t) => {
                const active = String(t.threadId) === String(selectedThreadId);
                return (
                  <button
                    key={t.threadId || t.ticketId}
                    type="button"
                    className={`messages-thread-item${active ? " messages-thread-item--active" : ""}`}
                    onClick={() => {
                      setSelectedTicket(t);
                      setSelectedThreadId(t.threadId);
                      setThreadMeta(ticketToThread(t));
                      setMobilePanel("thread");
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      gap: 12,
                      padding: "14px 16px",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      background: "transparent",
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: avatarColor("support"),
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {getInitials("Support")}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{t.subject}</span>
                        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                          {formatListTime(t.updatedAt)}
                        </span>
                      </div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>
                        {t.ticketId} · {t.status}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-secondary)",
                          marginTop: 4,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.lastMessage || "No messages"}
                      </div>
                    </div>
                    {t.unreadCount > 0 && (
                      <span
                        style={{
                          minWidth: 20,
                          height: 20,
                          borderRadius: 10,
                          background: "#3b82f6",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {t.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div
          className={`messages-chat-column${isMobile && mobilePanel === "list" ? " messages-chat-column--hidden" : ""}`}
        >
          <ChatWindow
            thread={selectedThread}
            messages={messages}
            currentUserId={userId}
            canSend={canSend}
            disabledHint={!canSend ? "This ticket is closed." : undefined}
            isOnline={otherUserId ? isOnline : null}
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
            onRetry={(m) => handleSend(m.text, m.clientMessageId)}
            onTypingChange={(isTyping) => {
              if (!selectedThreadId) return;
              emitTyping(normalizeId(selectedThreadId), isTyping);
            }}
            onFile={async (file) => {
              if (!canSend) return;
              const clientMessageId = createClientMessageId();
              setSending(true);
              try {
                const res = await supportApi.uploadAttachment(selectedThreadId, file, clientMessageId);
                if (res.data?.data) setMessages((prev) => mergeMessageIntoList(prev, res.data.data));
                invalidateTickets();
              } catch (err) {
                window.alert(err.response?.data?.message || "Upload failed");
              } finally {
                setSending(false);
              }
            }}
            sending={sending}
            isMobile={isMobile}
            onBack={() => setMobilePanel("list")}
          />
        </div>
      </div>

      {showCreate && (
        <div className="candidate-test-modal-backdrop">
          <form
            className="candidate-test-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateTicket}
          >
            <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>Raise support ticket</h2>
            <label style={{ fontSize: 12, color: "#a1a1aa", display: "block", marginBottom: 6 }}>
              Category
            </label>
            <select
              value={createForm.category}
              onChange={(e) => setCreateForm((f) => ({ ...f, category: e.target.value }))}
              style={{ width: "100%", marginBottom: 12, padding: 10, borderRadius: 8 }}
            >
              {supportApi.SUPPORT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <label style={{ fontSize: 12, color: "#a1a1aa", display: "block", marginBottom: 6 }}>
              Subject
            </label>
            <input
              value={createForm.subject}
              onChange={(e) => setCreateForm((f) => ({ ...f, subject: e.target.value }))}
              required
              minLength={3}
              placeholder="Brief summary"
              style={{ width: "100%", marginBottom: 12, padding: 10, borderRadius: 8 }}
            />
            <label style={{ fontSize: 12, color: "#a1a1aa", display: "block", marginBottom: 6 }}>
              Description
            </label>
            <textarea
              value={createForm.description}
              onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
              rows={4}
              placeholder="Describe the issue…"
              style={{ width: "100%", marginBottom: 16, padding: 10, borderRadius: 8 }}
            />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create ticket"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
