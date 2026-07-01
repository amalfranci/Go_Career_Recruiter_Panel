import { Search } from 'lucide-react';
import { getInitials, formatListTime, avatarColor } from '../utils/chatFormat.js';

export default function ConversationList({
  threads,
  selectedThreadId,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  onSelect,
  isMobile,
  showPanel,
}) {
  const q = search.trim().toLowerCase();
  const filtered = threads.filter((t) => {
    if (!q) return true;
    const name = t.otherParticipant?.name?.toLowerCase() || '';
    const job = t.jobTitle?.toLowerCase() || '';
    const preview = t.lastMessageText?.toLowerCase() || '';
    return name.includes(q) || job.includes(q) || preview.includes(q);
  });

  return (
    <div
      className="messages-sidebar"
      style={{
        display: isMobile && !showPanel ? 'none' : 'flex',
      }}
    >
      <div className="messages-sidebar-header">
        <div
          className="messages-search"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            margin: 12,
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search messages…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontSize: 13,
              minWidth: 0,
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, margin: '0 12px 10px' }}>
          <button
            type="button"
            className={`messages-tab${filter === 'all' ? ' messages-tab--active' : ''}`}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 10,
              border: 'none',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'all' ? undefined : 'transparent',
              color: filter === 'all' ? undefined : 'var(--text-secondary)',
            }}
            onClick={() => onFilterChange('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`messages-tab${filter === 'unread' ? ' messages-tab--active' : ''}`}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 10,
              border: 'none',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'unread' ? undefined : 'transparent',
              color: filter === 'unread' ? undefined : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
            onClick={() => onFilterChange('unread')}
          >
            Unread
            {threads.some((t) => t.unreadCount > 0) && (
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#3b82f6',
                }}
              />
            )}
          </button>
        </div>
      </div>

      <div className="messages-scroll admin-scroll">
        {filtered.length === 0 ? (
          <p style={{ padding: 24, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
            No conversations yet. Message a candidate from their application profile.
          </p>
        ) : (
          filtered.map((t) => {
            const other = t.otherParticipant;
            const name = other?.name || 'Candidate';
            const active = t.threadId === selectedThreadId;
            const color = avatarColor(other?._id || name);
            return (
              <button
                key={t.threadId}
                type="button"
                className={`messages-thread-item${active ? ' messages-thread-item--active' : ''}`}
                onClick={() => onSelect(t)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '14px 16px',
                  border: 'none',
                  borderLeft: '3px solid transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  background: 'transparent',
                }}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  {other?.profileImage || other?.companyLogo ? (
                    <img
                      src={other.profileImage || other.companyLogo}
                      alt=""
                      style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        background: color,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      {getInitials(name)}
                    </div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{name}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {formatListTime(t.lastMessageAt)}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      letterSpacing: 0.4,
                      marginTop: 2,
                      textTransform: 'uppercase',
                    }}
                  >
                    {t.jobTitle || 'Role'}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginTop: 4,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.lastMessageText || 'No messages yet'}
                  </div>
                </div>
                {t.unreadCount > 0 && (
                  <span
                    style={{
                      minWidth: 20,
                      height: 20,
                      padding: '0 6px',
                      borderRadius: 10,
                      background: 'var(--accent-purple)',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {t.unreadCount > 9 ? '9+' : t.unreadCount}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
