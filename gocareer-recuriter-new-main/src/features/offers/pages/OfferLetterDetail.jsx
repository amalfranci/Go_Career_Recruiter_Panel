import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Send, Eye, Trash2, FileText } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Header from '../../../components/shared/Header.jsx';
import Loader from '../../../components/shared/Loader.jsx';
import OfferStatusBadge from '../components/OfferStatusBadge.jsx';
import offerLetterService from '../../../services/offerLetterService';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { OFFER_STATUS, offerLayout, offerDetail, formatOfferDate } from '../offers.theme.js';
import { cn } from '@/lib/utils';
import '../styles/offers.css';

export default function OfferLetterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useLayoutMobile();
  const gridCols = isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';

  const { data: offerData, isLoading } = useQuery({
    queryKey: ['offer', id],
    queryFn: () => offerLetterService.getOfferLetterById(id).then((r) => r.data),
  });

  const offer = offerData;

  const handleGeneratePDF = async () => {
    try {
      await offerLetterService.generatePDF(id);
      queryClient.invalidateQueries(['offer', id]);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to generate PDF');
    }
  };

  const handleSend = async () => {
    if (!confirm('Send this offer letter to the candidate?')) return;
    try {
      await offerLetterService.sendOfferLetter(id);
      queryClient.invalidateQueries(['offer', id]);
      queryClient.invalidateQueries(['offers']);
      queryClient.invalidateQueries(['offer-stats']);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send offer letter');
    }
  };

  const invalidateOfferCaches = () => {
    queryClient.invalidateQueries({ queryKey: ['offers'] });
    queryClient.invalidateQueries({ queryKey: ['offer-stats'] });
    queryClient.invalidateQueries({ queryKey: ['applications'] });
    queryClient.removeQueries({ queryKey: ['offer', id] });
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this offer letter?')) return;
    try {
      await offerLetterService.deleteOfferLetter(id);
      invalidateOfferCaches();
      toast.success('Offer letter deleted');
      navigate('/offers');
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || 'Failed to delete offer letter';
      if (status === 404) {
        invalidateOfferCaches();
        toast.success('Offer letter removed');
        navigate('/offers');
        return;
      }
      toast.error(message);
    }
  };

  const handlePreview = () => {
    window.open(offerLetterService.getPreviewUrl(id), '_blank');
  };

  if (isLoading) {
    return (
      <div className={cn(offerLayout.page, 'offers-page')}>
        <Header title="Offer letter" subtitle="Loading…" showSearch={false} />
        <div className={offerLayout.body(isMobile)}>
          <Loader />
        </div>
      </div>
    );
  }

  if (!offer) return null;

  const statusCfg = OFFER_STATUS[offer.status] || OFFER_STATUS.draft;

  return (
    <div className={cn(offerLayout.page, 'offers-page')}>
      <Header
        title={offer.jobTitle}
        subtitle={offer.candidateName}
        showSearch={false}
        actions={
          <>
            <button type="button" style={offerDetail.headerBtn()} onClick={() => navigate('/offers')}>
              <ArrowLeft size={14} /> Back
            </button>
            {offer.status === 'draft' && (
              <>
                {!offer.pdfUrl && (
                  <button type="button" style={offerDetail.headerBtn()} onClick={handleGeneratePDF}>
                    <FileText size={14} /> Generate PDF
                  </button>
                )}
                <button type="button" style={offerDetail.headerBtn('primary')} onClick={handleSend}>
                  <Send size={14} /> Send offer
                </button>
              </>
            )}
            <button type="button" style={offerDetail.headerBtn()} onClick={handlePreview}>
              <Eye size={14} /> Preview
            </button>
            <a
              href={offerLetterService.getDownloadUrl(id)}
              target="_blank"
              rel="noopener noreferrer"
              style={offerDetail.headerBtn()}
            >
              <Download size={14} /> Download PDF
            </a>
            {offer.status !== 'accepted' && (
              <button type="button" style={offerDetail.headerBtn('danger')} onClick={handleDelete}>
                <Trash2 size={14} /> Delete
              </button>
            )}
          </>
        }
      />

      <div className={offerLayout.body(isMobile)}>
        <div style={offerDetail.container}>
          <div className="offers-detail-banner offers-enter" style={offerDetail.statusBanner(statusCfg)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <OfferStatusBadge status={offer.status} />
              <div>
                <div style={offerDetail.statusLabel}>Offer status</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {statusCfg.label} offer letter
                </div>
              </div>
            </div>
            {offer.offerLetterNumber && (
              <div style={offerDetail.statusInfo}>
                <div style={offerDetail.statusLabel}>Reference</div>
                <div style={offerDetail.statusValue('var(--text-primary)')}>{offer.offerLetterNumber}</div>
              </div>
            )}
            {offer.sentAt && (
              <div style={offerDetail.statusInfo}>
                <div style={offerDetail.statusLabel}>Sent on</div>
                <div style={offerDetail.statusValue('var(--text-primary)')}>{formatOfferDate(offer.sentAt)}</div>
              </div>
            )}
            {offer.respondedAt && (
              <div style={offerDetail.statusInfo}>
                <div style={offerDetail.statusLabel}>Responded on</div>
                <div style={offerDetail.statusValue('var(--text-primary)')}>
                  {formatOfferDate(offer.respondedAt)}
                </div>
              </div>
            )}
          </div>

          <div className="offers-detail-section offers-enter" style={offerFormSection()}>
            <div style={offerDetail.sectionTitle}>Candidate</div>
            <div style={offerDetail.grid(gridCols)}>
              <DetailField label="Name" value={offer.candidateName} />
              <DetailField label="Email" value={offer.candidateEmail} />
              <DetailField label="Job title" value={offer.jobTitle} />
            </div>
          </div>

          {offer.introMessage && (
            <div className="offers-detail-section offers-enter" style={offerFormSection()}>
              <div style={offerDetail.sectionTitle}>Intro message</div>
              <div style={{ ...offerDetail.detailValue, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {offer.introMessage}
              </div>
            </div>
          )}

          {offer.positionDetails?.length > 0 && (
            <div className="offers-detail-section offers-enter" style={offerFormSection()}>
              <div style={offerDetail.sectionTitle}>Position details</div>
              <div style={offerDetail.grid(gridCols)}>
                {offer.positionDetails.map((row, i) => (
                  <DetailField key={i} label={row.key} value={row.value} />
                ))}
              </div>
            </div>
          )}

          <div className="offers-detail-section offers-enter" style={offerFormSection()}>
            <div style={offerDetail.sectionTitle}>Compensation & benefits</div>
            {offer.compensation?.length > 0 && (
              <div style={{ ...offerDetail.grid(gridCols), marginBottom: 16 }}>
                {offer.compensation.map((row, i) => (
                  <DetailField key={i} label={row.key} value={row.value} />
                ))}
              </div>
            )}
            {offer.benefitsAndPerks?.length > 0 && (
              <ul style={offerDetail.benefitsList}>
                {offer.benefitsAndPerks.map((row, i) => (
                  <li key={i} style={offerDetail.benefitItem}>
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        color: 'var(--accent-purple)',
                        fontWeight: 'bold',
                      }}
                    >
                      ✓
                    </span>
                    <strong>{row.key}</strong>
                    {row.value ? ` — ${row.value}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="offers-detail-section offers-enter" style={offerFormSection()}>
            <div style={offerDetail.sectionTitle}>Closing</div>
            {offer.extroMessage && (
              <div style={{ ...offerDetail.detailValue, whiteSpace: 'pre-wrap', lineHeight: 1.6, marginBottom: 16 }}>
                {offer.extroMessage}
              </div>
            )}
            {offer.expiryDate && (
              <DetailField label="Offer valid until" value={formatOfferDate(offer.expiryDate)} />
            )}
          </div>

          <div className="offers-detail-section offers-enter" style={offerFormSection()}>
            <div style={offerDetail.sectionTitle}>Company & signing authority</div>
            <div style={offerDetail.grid(gridCols)}>
              <DetailField label="Company" value={offer.companyName} />
              {offer.companyAddress && <DetailField label="Address" value={offer.companyAddress} />}
              {offer.companyWebsite && (
                <div style={offerDetail.detailItem}>
                  <div style={offerDetail.detailLabel}>Website</div>
                  <a
                    href={offer.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--accent-purple-light)', fontSize: 15 }}
                  >
                    {offer.companyWebsite}
                  </a>
                </div>
              )}
              <DetailField
                label="Signing authority"
                value={`${offer.signingAuthorityName} — ${offer.signingAuthorityDesignation}`}
              />
            </div>
          </div>

          {(offer.candidateResponse === true || offer.candidateResponse === false) && (
            <div className="offers-detail-section offers-enter" style={offerFormSection()}>
              <div style={offerDetail.sectionTitle}>Candidate response</div>
              <div style={offerDetail.responseBox}>
                {offer.candidateResponse === true ? 'Accepted' : 'Rejected'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function offerFormSection() {
  return {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 18,
    padding: '24px',
    marginBottom: 20,
    boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)',
  };
}

function DetailField({ label, value }) {
  return (
    <div style={offerDetail.detailItem}>
      <div style={offerDetail.detailLabel}>{label}</div>
      <div style={offerDetail.detailValue}>{value || '—'}</div>
    </div>
  );
}
