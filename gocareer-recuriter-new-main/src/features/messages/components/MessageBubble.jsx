import { FileText, Download, RotateCcw } from 'lucide-react';
import { formatMessageTime, formatSeenTime, formatSentTime } from '../utils/chatFormat.js';
import MessageStatusTicks from './MessageStatusTicks.jsx';

function MessageRow({ isMine, isSystem, children }) {
  const side = isSystem ? 'system' : isMine ? 'mine' : 'them';
  return <div className={`messages-message-row messages-message-row--${side}`}>{children}</div>;
}

export default function MessageBubble({ message, isMine, showSenderLabel, onRetry }) {
  if (message.isDeleted) {
    return (
      <MessageRow isMine={isMine} isSystem={false}>
        <div
          className={`messages-bubble-wrap messages-bubble-wrap--${isMine ? 'mine' : 'them'}`}
          style={{ opacity: 0.6, fontSize: 13, fontStyle: 'italic' }}
        >
          Message deleted
        </div>
      </MessageRow>
    );
  }

  if (message.messageType === 'system') {
    return (
      <MessageRow isMine={false} isSystem>
        <div className="messages-system-bubble">{message.text}</div>
      </MessageRow>
    );
  }

  const time = formatMessageTime(message.createdAt);
  const sentAt = formatSentTime(message.createdAt);
  const isSeen = message.deliveryStatus === 'seen';
  const seenAt = isSeen && message.readAt ? formatSeenTime(message.readAt) : null;
  const failed = isMine && message.localStatus === 'failed';
  const sending = isMine && message.localStatus === 'sending';

  return (
    <MessageRow isMine={isMine} isSystem={false}>
      <div
        className={`messages-bubble-wrap messages-bubble-wrap--${isMine ? 'mine' : 'them'}${failed ? ' messages-bubble-wrap--failed' : ''}`}
      >
        {showSenderLabel && !isMine && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
            {message.senderName} · {time}
          </div>
        )}
        {message.replyTo?.text && (
          <div
            style={{
              fontSize: 12,
              padding: '8px 12px',
              marginBottom: 6,
              borderLeft: '3px solid var(--accent-purple)',
              background: 'var(--bg-secondary)',
              borderRadius: 8,
              color: 'var(--text-secondary)',
            }}
          >
            {message.replyTo.text}
          </div>
        )}
        <div
          className={
            isMine ? 'messages-bubble-me messages-bubble-body' : 'messages-bubble-them messages-bubble-body'
          }
        >
          {message.messageType === 'image' && message.fileUrl && (
            <a
              href={message.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'block', marginBottom: message.text ? 8 : 0 }}
            >
              <img
                src={message.fileUrl}
                alt={message.fileName || 'Image'}
                style={{ maxWidth: '100%', borderRadius: 10, maxHeight: 220, display: 'block' }}
              />
            </a>
          )}
          {message.messageType === 'file' && message.fileUrl && (
            <a
              href={message.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: 'inherit',
                textDecoration: 'none',
                marginBottom: message.text ? 8 : 0,
              }}
            >
              <FileText size={22} />
              <span style={{ fontWeight: 600, fontSize: 13 }}>{message.fileName || 'Download file'}</span>
              <Download size={14} />
            </a>
          )}
          {message.text && <div>{message.text}</div>}
          {message.isEdited && (
            <span style={{ fontSize: 10, opacity: 0.75, marginLeft: 6 }}>(edited)</span>
          )}
        </div>
        {isMine && (
          <div className="messages-meta-row">
            {failed ? (
              <>
                <span className="messages-send-failed">Failed to send</span>
                {onRetry && (
                  <button
                    type="button"
                    className="messages-retry-btn"
                    onClick={() => onRetry(message)}
                  >
                    <RotateCcw size={12} />
                    Retry
                  </button>
                )}
              </>
            ) : (
              <>
                {!sending && sentAt && <span className="messages-sent-at">Sent {sentAt}</span>}
                {seenAt && <span className="messages-seen-at">Seen {seenAt}</span>}
                <MessageStatusTicks
                  status={message.deliveryStatus || 'sent'}
                  localStatus={message.localStatus}
                />
              </>
            )}
          </div>
        )}
      </div>
    </MessageRow>
  );
}
