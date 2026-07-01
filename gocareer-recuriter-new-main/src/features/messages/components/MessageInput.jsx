import { useRef, useEffect, useCallback } from 'react';
import { Send, Paperclip } from 'lucide-react';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';

const QUICK_REPLIES = ['Share portfolio?', 'Schedule a call', 'Thanks!'];
const TYPING_STOP_MS = 2500;

export default function MessageInput({
  placeholder,
  disabled,
  disabledHint,
  onSend,
  onFile,
  onQuickReply,
  sending,
  onTypingChange,
}) {
  const fileRef = useRef(null);
  const inputRef = useRef(null);
  const wantFocusRef = useRef(false);
  const prevSendingRef = useRef(sending);
  const isTypingRef = useRef(false);
  const typingStopTimer = useRef(null);

  const stopTyping = useCallback(() => {
    if (typingStopTimer.current) {
      clearTimeout(typingStopTimer.current);
      typingStopTimer.current = null;
    }
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTypingChange?.(false);
    }
  }, [onTypingChange]);

  const scheduleTypingStop = useCallback(() => {
    if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
    typingStopTimer.current = setTimeout(() => {
      typingStopTimer.current = null;
      if (isTypingRef.current) {
        isTypingRef.current = false;
        onTypingChange?.(false);
      }
    }, TYPING_STOP_MS);
  }, [onTypingChange]);

  const handleInputActivity = useCallback(
    (value) => {
      if (disabled || sending) {
        stopTyping();
        return;
      }
      const hasText = Boolean(String(value || '').trim());
      if (!hasText) {
        stopTyping();
        return;
      }
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        onTypingChange?.(true);
      }
      scheduleTypingStop();
    },
    [disabled, onTypingChange, scheduleTypingStop, sending, stopTyping],
  );

  useEffect(() => () => stopTyping(), [stopTyping]);
  useEffect(() => {
    if (disabled || sending) stopTyping();
  }, [disabled, sending, stopTyping]);

  const focusInput = () => {
    const el = inputRef.current;
    if (!el || disabled) return;
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (prevSendingRef.current && !sending && wantFocusRef.current) {
      wantFocusRef.current = false;
      focusInput();
    }
    prevSendingRef.current = sending;
  }, [sending, disabled]);

  const submitText = (text) => {
    const trimmed = text?.trim();
    if (!trimmed || disabled || sending) return;
    wantFocusRef.current = true;
    stopTyping();
    onSend(trimmed);
    if (inputRef.current) inputRef.current.value = '';
    focusInput();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitText(inputRef.current?.value);
  };

  const handleQuickReply = (text) => {
    if (!onQuickReply) return;
    wantFocusRef.current = true;
    stopTyping();
    onQuickReply(text);
    focusInput();
  };

  return (
    <>
      {disabled && disabledHint && <div className="messages-compose-hint">{disabledHint}</div>}
      {!disabled && onQuickReply && (
        <div className="messages-compose-quick">
          <span className="messages-compose-quick-label">QUICK REPLY</span>
          {QUICK_REPLIES.map((r) => (
            <button
              key={r}
              type="button"
              className="messages-compose-quick-btn"
              onClick={() => handleQuickReply(r)}
            >
              {r}
            </button>
          ))}
        </div>
      )}
      <form className="messages-compose-form" onSubmit={handleSubmit}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && onFile) onFile(f);
            e.target.value = '';
            stopTyping();
            focusInput();
          }}
        />
        <button
          type="button"
          className="messages-compose-attach"
          disabled={disabled || sending}
          onClick={() => fileRef.current?.click()}
          aria-label="Attach file"
        >
          <Paperclip size={20} />
        </button>
        <input
          ref={inputRef}
          className="messages-input"
          disabled={disabled || sending}
          placeholder={placeholder || 'Write a message…'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          onChange={(e) => handleInputActivity(e.target.value)}
          onBlur={stopTyping}
        />
        <button
          type="submit"
          className="messages-compose-send"
          disabled={disabled || sending}
          aria-label="Send message"
        >
          {sending ? <SaveSpinner size={16} /> : <Send size={18} />}
        </button>
      </form>
    </>
  );
}
