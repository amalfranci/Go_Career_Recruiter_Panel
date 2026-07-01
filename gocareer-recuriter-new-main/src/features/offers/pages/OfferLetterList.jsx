import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Header from '../../../components/shared/Header.jsx';
import Loader from '../../../components/shared/Loader.jsx';
import EmptyState from '../../../components/shared/EmptyState.jsx';
import OfferCard from '../components/OfferCard.jsx';
import offerLetterService from '../../../services/offerLetterService';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { OFFER_STATUS, offerLayout } from '../offers.theme.js';
import { cn } from '@/lib/utils';
import '../styles/offers.css';

const FILTERS = ['all', 'draft', 'sent', 'accepted', 'rejected', 'expired'];

const STAT_KEYS = [
  { key: 'total', label: 'Total', statKey: null, color: 'var(--accent-purple)' },
  { key: 'draft', label: 'Draft', statKey: 'draft', color: OFFER_STATUS.draft.color },
  { key: 'sent', label: 'Sent', statKey: 'sent', color: OFFER_STATUS.sent.color },
  { key: 'accepted', label: 'Accepted', statKey: 'accepted', color: OFFER_STATUS.accepted.color },
  { key: 'rejected', label: 'Rejected', statKey: 'rejected', color: OFFER_STATUS.rejected.color },
];

export default function OfferLetterList() {
  const isMobile = useLayoutMobile();
  const isWide = useMediaQuery('(min-width: 1100px)');
  const gridCols = isWide ? 'repeat(3, minmax(0, 1fr))' : isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';
  const statCols = isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(5, minmax(0, 1fr))';
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: statsData } = useQuery({
    queryKey: ['offer-stats'],
    queryFn: () => offerLetterService.getOfferStatistics().then((r) => r.data),
  });

  const { data: offersData, isLoading } = useQuery({
    queryKey: ['offers', { status: filter !== 'all' ? filter : undefined }],
    queryFn: () =>
      offerLetterService.getOfferLetters({ status: filter !== 'all' ? filter : undefined }).then((r) => r.data),
  });

  const stats = statsData || { total: 0, draft: 0, sent: 0, accepted: 0, rejected: 0, expired: 0 };
  const offers = offersData || [];

  const filteredOffers = offers.filter((offer) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      offer.candidateName?.toLowerCase().includes(q) ||
      offer.jobTitle?.toLowerCase().includes(q) ||
      offer.companyName?.toLowerCase().includes(q)
    );
  });

  const invalidateOfferCaches = () => {
    queryClient.invalidateQueries({ queryKey: ['offers'] });
    queryClient.invalidateQueries({ queryKey: ['offer-stats'] });
    queryClient.invalidateQueries({ queryKey: ['applications'] });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this offer letter?')) return;
    try {
      await offerLetterService.deleteOfferLetter(id);
      invalidateOfferCaches();
      toast.success('Offer letter deleted');
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || 'Failed to delete offer letter';
      if (status === 404) {
        invalidateOfferCaches();
        toast.success('Offer letter removed');
        return;
      }
      toast.error(message);
    }
  };

  const handleSend = async (id) => {
    if (!confirm('Send this offer letter to the candidate?')) return;
    try {
      await offerLetterService.sendOfferLetter(id);
      queryClient.invalidateQueries(['offers']);
      queryClient.invalidateQueries(['offer-stats']);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send offer letter');
    }
  };

  return (
    <div className={cn(offerLayout.page, 'offers-page')}>
      <Header
        title="Offer letters"
        subtitle="Create, send, and track candidate offers in one place."
        showSearch={false}
        actions={
          <button
            type="button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 12,
              border: 'none',
              background: 'var(--accent-purple)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)',
            }}
            onClick={() => navigate('/offers/create')}
          >
            <Plus size={16} /> Create offer
          </button>
        }
      />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
          padding: isMobile ? '12px 16px' : '14px 32px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-primary)',
        }}
      >
        <div
          className="offers-search"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flex: '1 1 240px',
            minWidth: 200,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '10px 14px',
          }}
        >
          <Search size={16} color="var(--text-muted)" />
          <input
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontSize: 14,
              minWidth: 0,
            }}
            placeholder="Search candidate, role, or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              className={`offers-filter-pill${filter === status ? ' offers-filter-pill--active' : ''}`}
              style={{
                padding: '8px 14px',
                borderRadius: 20,
                border: `1px solid ${filter === status ? 'var(--accent-purple)' : 'var(--border)'}`,
                background: filter === status ? 'rgba(124,58,237,0.12)' : 'var(--bg-card)',
                color: filter === status ? 'var(--accent-purple-light)' : 'var(--text-secondary)',
                fontSize: 13,
                fontWeight: filter === status ? 600 : 500,
                cursor: 'pointer',
              }}
              onClick={() => setFilter(status)}
            >
              {status === 'all' ? 'All' : OFFER_STATUS[status]?.label || status}
            </button>
          ))}
        </div>
      </div>

      <div className={offerLayout.body(isMobile)}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: statCols,
            gap: 12,
            marginBottom: 22,
            minWidth: 0,
          }}
        >
          {STAT_KEYS.map(({ key, label, statKey, color }) => (
            <button
              key={key}
              type="button"
              className={`offers-stat-card${(statKey && filter === statKey) || (key === 'total' && filter === 'all') ? ' offers-stat-card--active' : ''}`}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: '18px 16px',
                textAlign: 'center',
              }}
              onClick={() => setFilter(statKey || 'all')}
            >
              <div style={{ fontSize: 28, fontWeight: 800, color, letterSpacing: '-0.02em' }}>
                {stats[key] ?? 0}
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginTop: 6,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {label}
              </div>
            </button>
          ))}
        </div>

        {isLoading ? (
          <Loader />
        ) : filteredOffers.length === 0 ? (
          <EmptyState
            message={
              search
                ? 'No offers match your search.'
                : 'No offer letters yet. Create your first offer for a candidate.'
            }
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 18, minWidth: 0 }}>
            {filteredOffers.map((offer) => (
              <OfferCard key={offer._id} offer={offer} onSend={handleSend} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {!isLoading && filteredOffers.length > 0 && (
          <p
            style={{
              marginTop: 20,
              fontSize: 12,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <FileText size={14} /> Showing {filteredOffers.length} offer{filteredOffers.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
}
