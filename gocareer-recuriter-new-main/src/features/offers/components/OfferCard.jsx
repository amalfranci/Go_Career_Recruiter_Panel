import { Eye, Send, Edit, Trash2, Download, Calendar, IndianRupee, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import OfferStatusBadge from './OfferStatusBadge.jsx';
import { formatCompensationPreview, formatOfferDate } from '../offers.theme.js';

export default function OfferCard({ offer, onSend, onDelete }) {
  const navigate = useNavigate();
  const compensation = formatCompensationPreview(offer.compensation);

  return (
    <article
      className="offers-card offers-enter"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 18,
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          padding: '18px 20px 14px',
          borderBottom: '1px solid var(--border)',
          background: 'linear-gradient(180deg, rgba(124,58,237,0.06) 0%, transparent 100%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--text-primary)',
                lineHeight: 1.35,
                wordBreak: 'break-word',
              }}
            >
              {offer.jobTitle}
            </h3>
            <p
              style={{
                margin: '8px 0 0',
                fontSize: 13,
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <User size={14} /> {offer.candidateName}
            </p>
          </div>
          <OfferStatusBadge status={offer.status} />
        </div>
      </div>

      <div style={{ padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {compensation && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <IndianRupee size={16} color="var(--accent-purple-light)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 0.5 }}>
                COMPENSATION
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 4, lineHeight: 1.45 }}>
                {compensation}
              </div>
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Calendar size={16} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 0.5 }}>
              VALID UNTIL
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 4 }}>
              {formatOfferDate(offer.expiryDate)}
            </div>
          </div>
        </div>
        {offer.offerLetterNumber && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ref: {offer.offerLetterNumber}</div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          padding: '14px 16px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
        }}
      >
        <button
          type="button"
          className="offers-filter-pill"
          style={actionStyle()}
          onClick={() => navigate(`/offers/${offer._id}`)}
        >
          <Eye size={14} /> View
        </button>
        {offer.pdfUrl && (
          <a href={offer.pdfUrl} target="_blank" rel="noopener noreferrer" style={actionStyle()}>
            <Download size={14} /> PDF
          </a>
        )}
        {offer.status === 'draft' && (
          <>
            <button type="button" style={actionStyle()} onClick={() => navigate(`/offers/${offer._id}/edit`)}>
              <Edit size={14} /> Edit
            </button>
            <button type="button" style={actionStyle('primary')} onClick={() => onSend(offer._id)}>
              <Send size={14} /> Send
            </button>
          </>
        )}
        {offer.status !== 'accepted' && (
          <button type="button" style={actionStyle('danger')} onClick={() => onDelete(offer._id)}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </article>
  );
}

function actionStyle(variant) {
  const base = {
    padding: '8px 12px',
    borderRadius: 10,
    fontSize: 12,
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
    textDecoration: 'none',
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
  };
  if (variant === 'primary') {
    return { ...base, border: 'none', background: 'var(--accent-purple)', color: '#fff' };
  }
  if (variant === 'danger') {
    return { ...base, border: 'none', background: 'rgba(239,68,68,0.12)', color: '#ef4444' };
  }
  return base;
}
