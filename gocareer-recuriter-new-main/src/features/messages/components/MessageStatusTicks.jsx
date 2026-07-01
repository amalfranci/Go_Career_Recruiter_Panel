import { Check, CheckCheck } from 'lucide-react';

/** sent = single grey tick; seen = double purple tick (no delivered state) */
export default function MessageStatusTicks({ status, localStatus }) {
  if (localStatus === 'sending') {
    return (
      <span className="messages-status-ticks messages-status-ticks--sending" aria-label="Sending">
        ···
      </span>
    );
  }

  if (localStatus === 'failed') {
    return null;
  }

  const seen = status === 'seen';

  if (!seen) {
    return (
      <span className="messages-status-ticks" aria-label="Sent">
        <Check size={14} strokeWidth={2.5} color="#9ca3af" />
      </span>
    );
  }

  return (
    <span className="messages-status-ticks" aria-label="Seen">
      <CheckCheck size={14} strokeWidth={2.5} color="#6d28d9" />
    </span>
  );
}
