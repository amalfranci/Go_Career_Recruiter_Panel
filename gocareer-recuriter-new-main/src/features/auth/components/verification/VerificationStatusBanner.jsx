import { Building2, Calendar, Globe, ShieldCheck } from 'lucide-react';
import { displayWebsite, formatVerificationDate } from './verification.utils.js';
import './verification.styles.css';

const META = {
  approved: {
    cardClass: 'verification-status-card',
    tag: 'Verified',
    tagClass: 'verification-tag-verified',
    title: 'Your company is fully verified!',
    description:
      'You can now post jobs, schedule interviews, and access all recruitment tools.',
    shieldClass: 'verification-shield',
  },
  pending: {
    cardClass: 'verification-status-card verification-status-card--pending',
    tag: 'Under review',
    tagClass: 'verification-tag-verified verification-tag-verified--amber',
    title: 'Verification submitted',
    description: 'Our team is reviewing your documents. You will be notified once approved.',
    shieldClass: 'verification-shield verification-shield--amber',
  },
  rejected: {
    cardClass: 'verification-status-card verification-status-card--rejected',
    tag: 'Action required',
    tagClass: 'verification-tag-verified verification-tag-verified--red',
    title: 'Verification needs updates',
    description: 'Please review the feedback and resubmit your documents.',
    shieldClass: 'verification-shield verification-shield--red',
  },
  not_submitted: {
    cardClass: 'verification-status-card verification-status-card--draft',
    tag: 'Not verified',
    tagClass: 'verification-tag-verified verification-tag-verified--violet',
    title: 'Complete company verification',
    description: 'Submit your website and KYC documents to unlock recruiter features.',
    shieldClass: 'verification-shield verification-shield--violet',
  },
  expired: {
    cardClass: 'verification-status-card verification-status-card--rejected',
    tag: 'Expired',
    tagClass: 'verification-tag-verified verification-tag-verified--red',
    title: 'Verification expired',
    description:
      'Your company verification has expired. Resubmit updated documents to restore job posting and recruiter tools.',
    shieldClass: 'verification-shield verification-shield--red',
  },
};

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="verification-detail-row">
      <span className="verification-detail-row__icon" aria-hidden>
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="verification-detail-row__text">
        <span className="verification-detail-row__label">{label}</span>
        <span className="verification-detail-row__value">{children}</span>
      </div>
    </div>
  );
}

export default function VerificationStatusBanner({
  status,
  companyName,
  companyWebsite,
  verifiedOn,
  expiresOn,
  rejectionReason,
}) {
  const m = META[status] || META.not_submitted;
  const website = displayWebsite(companyWebsite);
  const websiteHref = companyWebsite
    ? companyWebsite.startsWith('http')
      ? companyWebsite
      : `https://${companyWebsite}`
    : null;

  return (
    <div className={m.cardClass}>
      <div className="verification-status-card__inner">
        <div className="verification-status-card__main">
          <div className={m.shieldClass} aria-hidden>
            <ShieldCheck size={32} strokeWidth={2.25} color="#ffffff" />
          </div>
          <div className="verification-status-card__copy">
            <span className={m.tagClass}>{m.tag}</span>
            <h2 className="verification-status-card__title">{m.title}</h2>
            <p className="verification-status-card__description">{m.description}</p>
            {status === 'rejected' && rejectionReason ? (
              <p className="verification-status-card__feedback">
                <span className="font-semibold text-destructive">Feedback: </span>
                {rejectionReason}
              </p>
            ) : null}
          </div>
        </div>

        <aside className="verification-details" aria-label="Company details">
          <DetailRow icon={Building2} label="Company name">
            {companyName || '—'}
          </DetailRow>
          <DetailRow icon={Globe} label="Website">
            {websiteHref ? (
              <a href={websiteHref} target="_blank" rel="noreferrer" className="verification-detail-link">
                {website}
              </a>
            ) : (
              '—'
            )}
          </DetailRow>
          <DetailRow
            icon={Calendar}
            label={status === 'expired' ? 'Expired on' : status === 'approved' ? 'Valid until' : 'Verified on'}
          >
            {formatVerificationDate(
              status === 'expired' || status === 'approved' ? expiresOn : verifiedOn,
            )}
          </DetailRow>
        </aside>
      </div>
    </div>
  );
}
