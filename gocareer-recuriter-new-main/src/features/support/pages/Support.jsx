import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronLeft,
  Circle,
  LifeBuoy,
  MessageCircle,
  Paperclip,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import Header from '../../../components/shared/Header.jsx';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import * as supportApi from '../api/support.api.js';
import { useSupportSocket } from '../hooks/useSupportSocket.js';
import { CATEGORY_LABELS, STATUS_LABELS } from '../constants.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';
import '../styles/support.css';

function formatTime(d) {
  if (!d) return '';
  const date = new Date(d);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (sameDay) {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function mergeMessages(prev, incoming) {
  if (!incoming) return prev;
  const exists = prev.some(
    (m) =>
      m.id === incoming.id ||
      (incoming.clientMessageId &&
        m.clientMessageId &&
        m.clientMessageId === incoming.clientMessageId),
  );
  if (exists) return prev;
  return [...prev, incoming];
}

const STATUS_TONE = {
  open: 'open',
  in_progress: 'progress',
  waiting_on_user: 'waiting',
  resolved: 'resolved',
  closed: 'closed',
};

export default function Support() {
  const isMobile = useLayoutMobile();
  const token = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState(null);
  const [mobilePanel, setMobilePanel] = useState('list');
  const [ticketSearch, setTicketSearch] = useState('');
  const [reply, setReply] = useState('');
  const [messages, setMessages] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [faqOpen, setFaqOpen] = useState(null);
  const [faqAck, setFaqAck] = useState(false);
  const [form, setForm] = useState({
    category: 'technical_issue',
    subject: '',
    description: '',
    initialMessage: '',
  });
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const activeTicketIdRef = useRef(null);
  const messagesEndRef = useRef(null);

  const { data: tickets = [], isLoading, isError, error } = useQuery({
    queryKey: ['support-tickets'],
    queryFn: () => supportApi.listTickets({ limit: 50 }).then((r) => r.data?.data || []),
    enabled: Boolean(token),
  });

  const filteredTickets = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter(
      (t) =>
        t.subject?.toLowerCase().includes(q) ||
        t.ticketNumber?.toLowerCase().includes(q) ||
        STATUS_LABELS[t.status]?.toLowerCase().includes(q) ||
        CATEGORY_LABELS[t.category]?.toLowerCase().includes(q),
    );
  }, [tickets, ticketSearch]);

  const ticketStats = useMemo(() => {
    const open = tickets.filter((t) => !['closed', 'resolved'].includes(t.status)).length;
    const unread = tickets.reduce((sum, t) => sum + Number(t.unreadCount || 0), 0);
    return { total: tickets.length, open, unread };
  }, [tickets]);

  const selected = useMemo(
    () => tickets.find((t) => t.id === selectedId) || null,
    [tickets, selectedId],
  );

  const canSend =
    Boolean(selected) && !['closed', 'resolved'].includes(selected.status);

  const { data: faqs = [] } = useQuery({
    queryKey: ['support-faqs', form.category],
    queryFn: () => supportApi.listFaqs({ category: form.category }).then((r) => r.data?.data || []),
    enabled: showCreate,
  });

  useEffect(() => {
    if (showCreate && faqs.length === 0) setFaqAck(true);
  }, [showCreate, faqs.length]);

  const loadMessages = useCallback(async (ticketId) => {
    const res = await supportApi.listMessages(ticketId, { limit: 80 });
    setMessages(res.data?.data || []);
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    activeTicketIdRef.current = selectedId;
    loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedId]);

  const invalidateTickets = () => queryClient.invalidateQueries({ queryKey: ['support-tickets'] });

  const socketHandlers = useCallback(
    () => ({
      onNewMessage: (msg) => {
        const tid = String(msg.ticketId);
        if (tid !== String(selectedId) && tid !== String(activeTicketIdRef.current)) return;
        setMessages((prev) => mergeMessages(prev, msg));
        invalidateTickets();
      },
      onTicketUpdated: () => invalidateTickets(),
      onTyping: (p) => {
        if (String(p.ticketId) === String(selectedId) && p.role === 'admin') setTyping(p.isTyping);
      },
    }),
    [selectedId, queryClient],
  );

  const { connected, joinTicket, sendMessage: socketSend, emitTyping } = useSupportSocket(
    token,
    socketHandlers,
    activeTicketIdRef,
  );

  useEffect(() => {
    if (selectedId && connected) joinTicket(selectedId);
  }, [selectedId, connected, joinTicket]);

  const createMutation = useMutation({
    mutationFn: () =>
      supportApi.createTicket({
        ...form,
        faqAcknowledged: true,
      }),
    onSuccess: (res) => {
      setShowCreate(false);
      setFaqAck(false);
      setForm({
        category: 'technical_issue',
        subject: '',
        description: '',
        initialMessage: '',
      });
      invalidateTickets();
      const tid = res.data?.data?.ticket?.id;
      if (tid) {
        setSelectedId(tid);
        setMobilePanel('chat');
      }
      toast.success('Support ticket created');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not create ticket');
    },
  });
  

  const handleSelectTicket = (id) => {
    setSelectedId(id);
    setMobilePanel('chat');
  };

  const handleSend = async () => {
    const text = reply.trim();
    if (!selectedId || (!text && !file) || sending || !canSend) return;

    setSending(true);
    try {
      let body = { text, messageType: 'text', clientMessageId: `c_${Date.now()}` };

      if (file) {
        const up = await supportApi.uploadAttachment(selectedId, file);
        const d = up.data?.data;
        body = {
          text: text || d.fileName,
          messageType: d.messageType,
          fileUrl: d.fileUrl,
          fileName: d.fileName,
          mimeType: d.mimeType,
          clientMessageId: body.clientMessageId,
        };
        setFile(null);
      }

      const socketRes = await socketSend({ ticketId: selectedId, ...body });
      if (socketRes?.success && socketRes.data) {
        setMessages((prev) => mergeMessages(prev, socketRes.data));
      } else {
        const res = await supportApi.sendMessage(selectedId, body);
        if (res.data?.data) setMessages((prev) => mergeMessages(prev, res.data.data));
      }
      setReply('');
      emitTyping(selectedId, false);
      invalidateTickets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="support-page support-page--viewport">
      <div className="support-page-header">
        <Header title="Support" subtitle="Get help from the GoCareer team" showSearch={false} dense />
      </div>

      <div className="support-body">
        <aside
          className="support-sidebar"
          style={{ display: isMobile && mobilePanel !== 'list' ? 'none' : 'flex' }}
        >
          <div className="support-sidebar-toolbar">
            <div className="support-sidebar-head">
              <div className="support-sidebar-icon">
                <LifeBuoy size={18} />
              </div>
              <div className="support-sidebar-head-text">
                <p className="support-sidebar-title">Your tickets</p>
                <p className="support-sidebar-subtitle">Chat with our support team</p>
              </div>
            </div>

            <div className="support-stats">
              <div className="support-stat">
                <span className="support-stat-value">{ticketStats.open}</span>
                <span className="support-stat-label">Open</span>
              </div>
              <div className="support-stat">
                <span className="support-stat-value">{ticketStats.total}</span>
                <span className="support-stat-label">Total</span>
              </div>
              {ticketStats.unread > 0 && (
                <div className="support-stat support-stat--accent">
                  <span className="support-stat-value">{ticketStats.unread}</span>
                  <span className="support-stat-label">Unread</span>
                </div>
              )}
            </div>

            <button type="button" className="support-new-btn" onClick={() => setShowCreate(true)}>
              <Plus size={16} strokeWidth={2.5} />
              New ticket
            </button>

            <div className="support-search">
              <Search size={15} className="support-search-icon" />
              <input
                type="search"
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                placeholder="Search tickets…"
                aria-label="Search tickets"
              />
            </div>
          </div>

          <div className="support-scroll admin-scroll">
            {isLoading && (
              <div className="support-skeleton-list">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="support-skeleton-row" />
                ))}
              </div>
            )}
            {isError && (
              <div className="support-error">
                {error?.response?.data?.message || 'Failed to load tickets'}
              </div>
            )}
            {!isLoading && !isError && filteredTickets.length === 0 && (
              <div className="support-empty support-empty--compact">
                <div className="support-empty-icon-wrap">
                  <MessageCircle size={28} strokeWidth={1.5} />
                </div>
                <p className="support-empty-note">
                  {ticketSearch ? 'No tickets match your search.' : 'No tickets yet.'}
                </p>
                {!ticketSearch && (
                  <button type="button" className="support-empty-cta" onClick={() => setShowCreate(true)}>
                    Create your first ticket
                  </button>
                )}
              </div>
            )}
            {filteredTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`support-ticket-row${selectedId === t.id ? ' support-ticket-row--active' : ''}`}
                onClick={() => handleSelectTicket(t.id)}
              >
                <div className="support-ticket-top">
                  <span className="support-ticket-id">{t.ticketNumber}</span>
                  <span
                    className={`support-status-pill support-status-pill--${STATUS_TONE[t.status] || 'open'}`}
                  >
                    {STATUS_LABELS[t.status] || t.status}
                  </span>
                  {t.unreadCount > 0 && <span className="support-unread">{t.unreadCount}</span>}
                </div>
                <div className="support-ticket-subject">{t.subject}</div>
                <div className="support-ticket-meta">
                  <span>{CATEGORY_LABELS[t.category] || t.category}</span>
                  <span className="support-ticket-dot">·</span>
                  <span>{formatTime(t.lastMessageAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main
          className={`support-main${isMobile && mobilePanel === 'list' ? ' support-main--hidden' : ''}`}
        >
          {!selected ? (
            <div className="support-empty support-empty--hero">
              <div className="support-hero-card">
                <div className="support-empty-icon-wrap support-empty-icon-wrap--lg">
                  <LifeBuoy size={36} strokeWidth={1.25} />
                </div>
                <h3>How can we help?</h3>
                <p className="support-empty-note support-empty-note--wide">
                  Select a ticket from the list or create a new one. Our team typically responds within
                  one business day.
                </p>
                <button type="button" className="support-new-btn support-new-btn--inline" onClick={() => setShowCreate(true)}>
                  <Plus size={16} />
                  New support ticket
                </button>
              </div>
            </div>
          ) : (
            <div className="support-chat-pane">
              <header className="support-chat-header">
                {isMobile && (
                  <button
                    type="button"
                    className="support-back-btn"
                    onClick={() => setMobilePanel('list')}
                  >
                    <ChevronLeft size={16} />
                    Back
                  </button>
                )}
                <div className="support-chat-header-main">
                  <div className="support-chat-title-row">
                    <div className="support-chat-title">{selected.subject}</div>
                    <span
                      className={`support-status-pill support-status-pill--${STATUS_TONE[selected.status] || 'open'}`}
                    >
                      {STATUS_LABELS[selected.status]}
                    </span>
                  </div>
                  <div className="support-chat-sub">
                    <span>{selected.ticketNumber}</span>
                    <span className="support-ticket-dot">·</span>
                    <span>{CATEGORY_LABELS[selected.category]}</span>
                    <span className="support-ticket-dot">·</span>
                    <span className={`support-live${connected ? ' support-live--on' : ''}`}>
                      <Circle size={8} fill="currentColor" />
                      {connected ? 'Live' : 'Connecting…'}
                    </span>
                    {typing && (
                      <>
                        <span className="support-ticket-dot">·</span>
                        <span className="support-typing">Support is typing…</span>
                      </>
                    )}
                  </div>
                </div>
              </header>

              <div className="support-messages admin-scroll">
                {messages.length === 0 && (
                  <div className="support-chat-welcome">
                    <p>Start the conversation — describe your issue and we&apos;ll get back to you.</p>
                  </div>
                )}
                {messages.map((m) => {
                  const mine = m.senderRole === 'recruiter';
                  return (
                    <div
                      key={m.id}
                      className={`support-msg-row${mine ? ' support-msg-row--me' : ' support-msg-row--them'}`}
                    >
                      {!mine && <div className="support-avatar support-avatar--team">GC</div>}
                      <div className={`support-bubble ${mine ? 'support-bubble--me' : 'support-bubble--them'}`}>
                        {!mine && <div className="support-bubble-sender">GoCareer Support</div>}
                        {m.fileUrl && (
                          <a
                            href={m.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`support-attachment-link${mine ? ' support-attachment-link--me' : ''}`}
                          >
                            <Paperclip size={14} />
                            {m.fileName || 'View attachment'}
                          </a>
                        )}
                        {m.text && <div className="support-bubble-text">{m.text}</div>}
                        <div className="support-bubble-time">{formatTime(m.createdAt)}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {selected.status !== 'closed' && selected.status !== 'resolved' ? (
                <div className="support-chat-footer">
                  <div className="support-compose">
                    <label className={`support-icon-btn${!canSend ? ' disabled' : ''}`} title="Attach file">
                      <Paperclip size={18} />
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        hidden
                        disabled={!canSend}
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    <div className="support-compose-field">
                      {file && (
                        <span className="support-file-chip" title={file.name}>
                          <Paperclip size={12} />
                          {file.name}
                          <button type="button" onClick={() => setFile(null)} aria-label="Remove file">
                            <X size={12} />
                          </button>
                        </span>
                      )}
                      <textarea
                        value={reply}
                        placeholder="Write a message…"
                        rows={1}
                        disabled={!canSend}
                        onChange={(e) => {
                          setReply(e.target.value);
                          if (canSend) emitTyping(selectedId, true);
                        }}
                        onBlur={() => emitTyping(selectedId, false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && canSend) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="support-send-btn"
                      disabled={!canSend || sending || (!reply.trim() && !file)}
                      onClick={handleSend}
                      aria-label="Send message"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="support-closed-banner">
                  This ticket is {STATUS_LABELS[selected.status]?.toLowerCase() || 'closed'}. Open a new
                  ticket if you need more help.
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {showCreate && (
        <div className="support-modal-overlay">
          <div className="support-modal" style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <FormSavingOverlay show={createMutation.isPending} label="Submitting ticket…" />
            <div className="support-modal-header">
              <div>
                <h2>Create support ticket</h2>
                <p className="support-modal-desc">
                  Check the FAQ first — many issues are resolved without opening a ticket.
                </p>
              </div>
              <button type="button" className="support-modal-close" onClick={() => setShowCreate(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="support-modal-body admin-scroll">
              <label className="support-field-label" htmlFor="support-category">
                Category
              </label>
              <select
                id="support-category"
                className="support-select"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              {faqs.length > 0 && (
                <div className="support-faq-block">
                  <p className="support-faq-heading">Frequently asked</p>
                  {faqs.map((f, i) => (
                    <div key={f._id || i} className={`support-faq-item${faqOpen === i ? ' support-faq-item--open' : ''}`}>
                      <button
                        type="button"
                        className="support-faq-q"
                        onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                      >
                        <span>{f.question}</span>
                        <ChevronDown size={16} className="support-faq-chevron" />
                      </button>
                      {faqOpen === i && <div className="support-faq-a">{f.answer}</div>}
                    </div>
                  ))}
                </div>
              )}

              {faqs.length === 0 && (
                <p className="support-faq-empty-note">
                  No FAQ entries for this category yet. You can still submit a ticket below.
                </p>
              )}

              <label className="support-field-label" htmlFor="support-subject">
                Subject
              </label>
              <input
                id="support-subject"
                className="support-input"
                placeholder="Brief summary of your issue"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />

              <label className="support-field-label" htmlFor="support-description">
                Description
              </label>
              <textarea
                id="support-description"
                className="support-input support-input--area"
                placeholder="Describe your issue in detail — steps to reproduce, screenshots, etc."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />

              <label className="support-field-label" htmlFor="support-initial">
                First message <span className="support-optional">(optional)</span>
              </label>
              <textarea
                id="support-initial"
                className="support-input support-input--area support-input--sm"
                placeholder="Shown immediately in the ticket chat"
                value={form.initialMessage}
                onChange={(e) => setForm((f) => ({ ...f, initialMessage: e.target.value }))}
              />

              <label className="support-faq-ack">
                <input
                  type="checkbox"
                  checked={faqAck}
                  onChange={(e) => setFaqAck(e.target.checked)}
                  className="support-faq-ack-input"
                />
                <span className="support-faq-ack-text">
                  I reviewed the FAQ and still need help
                </span>
              </label>
            </div>

            <div className="support-modal-actions">
              <button type="button" className="support-btn-secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="support-btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                disabled={!faqAck || !form.subject.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate()}
              >
                {createMutation.isPending ? <SaveSpinner size={16} /> : null}
                {createMutation.isPending ? 'Submitting…' : 'Submit ticket'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
