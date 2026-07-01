export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function formatListTime(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  const diff = now - d;
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    return d.toLocaleDateString(undefined, { weekday: 'short' });
  }
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatMessageTime(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatSeenTime(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatSentTime(date) {
  return formatSeenTime(date);
}

export function formatDayLabel(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const that = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (today - that) / 86400000;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

/** Group messages by calendar day for date separators in the thread. */
export function groupMessagesByDay(messages) {
  const groups = [];
  let lastDay = null;
  for (const m of messages) {
    const day = m.createdAt ? new Date(m.createdAt).toDateString() : '';
    if (day && day !== lastDay) {
      groups.push({ type: 'day', key: `day-${day}`, label: formatDayLabel(m.createdAt) });
      lastDay = day;
    }
    groups.push({ type: 'message', key: m.clientMessageId || m._id, message: m });
  }
  return groups;
}

export function avatarColor(seed) {
  const colors = [
    '#7c3aed',
    '#2563eb',
    '#059669',
    '#d97706',
    '#dc2626',
    '#0891b2',
    '#db2777',
  ];
  let hash = 0;
  const s = String(seed || '');
  for (let i = 0; i < s.length; i += 1) hash = s.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export function normalizeId(value) {
  if (!value) return '';
  if (typeof value === 'object' && value._id) return String(value._id);
  return String(value);
}

export function normalizeThread(thread) {
  if (!thread) return thread;
  return {
    ...thread,
    threadId: normalizeId(thread.threadId),
    applicationId: normalizeId(thread.applicationId),
    jobId: normalizeId(thread.jobId),
    otherParticipant: thread.otherParticipant
      ? {
          ...thread.otherParticipant,
          _id: normalizeId(thread.otherParticipant._id),
        }
      : null,
  };
}

export function normalizeDeliveryStatus(status) {
  if (status === 'seen') return 'seen';
  return 'sent';
}

/** Merge REST history with messages that arrived over socket during the fetch (avoids lost realtime messages). */
export function mergeMessagesForInitialLoad(fetched, inFlight = []) {
  const keyFor = (m) => normalizeId(m._id) || m.clientMessageId || '';
  const map = new Map();
  for (const m of fetched) {
    const k = keyFor(m);
    if (k) map.set(k, m);
  }
  for (const m of inFlight) {
    const k = keyFor(m);
    if (!k || map.has(k)) continue;
    map.set(k, m);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
  );
}

export function normalizeMessage(message) {
  if (!message) return message;
  return {
    ...message,
    _id: normalizeId(message._id) || message._id,
    clientMessageId: message.clientMessageId || null,
    threadId: normalizeId(message.threadId),
    senderId: normalizeId(message.senderId),
    deliveryStatus: normalizeDeliveryStatus(message.deliveryStatus),
    replyTo: message.replyTo
      ? {
          ...message.replyTo,
          _id: normalizeId(message.replyTo._id),
        }
      : null,
  };
}
