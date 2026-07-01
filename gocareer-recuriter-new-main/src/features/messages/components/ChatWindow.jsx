import { useEffect, useRef } from 'react';
import { ChevronLeft } from 'lucide-react';
import { getInitials, avatarColor } from '../utils/chatFormat.js';
import MessageBubble from './MessageBubble.jsx';
import MessageInput from './MessageInput.jsx';

export default function ChatWindow({
  thread,
  messages,
  currentUserId,
  canSend,
  disabledHint,
  isOnline,
  lastSeen,
  typingLabel,
  connected,
  loading,
  hasMore,
  loadingMore,
  onLoadMore,
  onSend,
  onFile,
  onQuickReply,
  sending,
  isMobile,
  onBack,
  onProfileClick,
  onRetry,
  onTypingChange,
}) {
  const bottomRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [thread?.threadId, messages.length]);

  if (!thread) {
    return (
      <div className="messages-chat-pane">
        <div className="messages-empty-state">
          <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.35 }}>💬</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
            Select a conversation
          </h3>
          <p style={{ fontSize: 14, maxWidth: 320 }}>
            Choose a candidate from the list, or open Messages from a candidate&apos;s application profile.
          </p>
        </div>
      </div>
    );
  }

  const other = thread.otherParticipant;
  const name = other?.name || 'Candidate';
  const color = avatarColor(other?._id || name);
  const onlineLabel =
    isOnline === true
      ? 'Online'
      : isOnline === false
        ? lastSeen
          ? `Last seen ${new Date(lastSeen).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' })}`
          : connected === false
            ? 'Offline'
            : 'Away'
        : null;

  const canOpenProfile =
    Boolean(onProfileClick && thread.applicationId && other?.role === 'candidate');

  const profileBlock = (
    <>
      {other?.profileImage || other?.companyLogo ? (
        <img src={other.profileImage || other.companyLogo} alt="" className="messages-avatar" />
      ) : (
        <div className="messages-avatar-fallback" style={{ background: color }}>
          {getInitials(name)}
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="messages-chat-header-title">{name}</div>
        <div className="messages-chat-header-sub">
          {thread.jobTitle || 'Role'}
          {onlineLabel && (
            <span style={{ marginLeft: 8, color: isOnline ? 'var(--success)' : 'var(--text-muted)' }}>
              · {onlineLabel}
            </span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="messages-chat-pane">
      <header className="messages-chat-header">
        <div className="messages-chat-header-main">
          {isMobile && onBack && (
            <button type="button" className="messages-back-btn" onClick={onBack} aria-label="Back to conversations">
              <ChevronLeft size={18} />
              <span>Chats</span>
            </button>
          )}
          {canOpenProfile ? (
            <button
              type="button"
              className="messages-chat-header-profile"
              onClick={onProfileClick}
              aria-label={`View ${name} profile`}
            >
              {profileBlock}
            </button>
          ) : (
            <div className="messages-chat-header-profile messages-chat-header-profile--static">{profileBlock}</div>
          )}
        </div>
      </header>

      <div ref={scrollRef} className="messages-chat-messages admin-scroll">
        <div className="messages-chat-messages-inner">
          {hasMore && (
            <button type="button" className="messages-load-more" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading…' : 'Load earlier messages'}
            </button>
          )}
          {loading && messages.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading messages…</p>
          )}
          {!loading && messages.length === 0 && (
            <p
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--text-muted)',
                letterSpacing: 1,
                margin: '8px 0',
              }}
            >
              — START THE CONVERSATION —
            </p>
          )}
          {messages.map((m) => (
            <MessageBubble
              key={m.clientMessageId || m._id}
              message={m}
              isMine={String(m.senderId) === String(currentUserId)}
              showSenderLabel={m.messageType !== 'system'}
              onRetry={onRetry}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="messages-chat-compose">
        <div className="messages-compose-inner">
          {typingLabel && <div className="messages-typing">{typingLabel}</div>}
          <MessageInput
            placeholder={`Message ${name.split(' ')[0]}…`}
            disabled={!canSend}
            disabledHint={disabledHint}
            onSend={onSend}
            onFile={onFile}
            onQuickReply={canSend ? onQuickReply : undefined}
            sending={sending}
            onTypingChange={onTypingChange}
          />
        </div>
      </div>
    </div>
  );
}
