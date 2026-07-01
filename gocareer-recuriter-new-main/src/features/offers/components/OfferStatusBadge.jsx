import { OFFER_STATUS } from '../offers.theme.js';

export default function OfferStatusBadge({ status, size = 'md' }) {
  const cfg = OFFER_STATUS[status] || OFFER_STATUS.draft;
  const compact = size === 'sm';

  return (
    <span
      style={{
        padding: compact ? '4px 10px' : '6px 12px',
        borderRadius: 20,
        fontSize: compact ? 10 : 11,
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        background: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        flexShrink: 0,
      }}
    >
      {cfg.label}
    </span>
  );
}
