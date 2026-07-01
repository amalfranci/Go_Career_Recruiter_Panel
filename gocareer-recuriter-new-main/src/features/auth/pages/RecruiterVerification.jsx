import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, BadgeCheck, CheckCircle2, ChevronRight, Globe, Loader2, Upload } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { PageShell, MotionItem, MotionStagger } from '@/components/motion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { getMe, getRecruiterVerificationStatus, submitRecruiterVerification } from '../api/auth.api.js';
import VerificationFileField from '../components/VerificationFileField.jsx';
import VerificationDocumentTile, {
  VerificationDocumentsHeader,
} from '../components/verification/VerificationDocumentTile.jsx';
import VerificationHelpBanner from '../components/verification/VerificationHelpBanner.jsx';
import VerificationProgressStepper from '../components/verification/VerificationProgressStepper.jsx';
import VerificationStatusBanner from '../components/verification/VerificationStatusBanner.jsx';
import '../components/verification/verification.styles.css';

const PAGE_SUBTITLE = {
  approved: 'Your company is verified and you have full access to all hiring tools.',
  pending: 'Your documents are under review. We will notify you by email once approved.',
  rejected: 'Update your documents and resubmit to complete verification.',
  expired: 'Your verification has expired. Resubmit updated documents to restore access.',
  not_submitted: 'Submit your company details and documents to unlock full recruiter access.',
};

function LoadingSkeleton() {
  return (
    <PageShell maxWidth="1100px" className="min-w-0 w-full">
      <Skeleton className="h-16 w-3/4 max-w-md" />
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    </PageShell>
  );
}

export default function RecruiterVerification() {
  const navigate = useNavigate();
  const documentsRef = useRef(null);
  const { user, accessToken, setAuth } = useAuthStore();
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    companyWebsite: '',
    registrationProof: null,
    companyPanCard: null,
  });

  const fetchStatus = async () => {
    const [statusRes, meRes] = await Promise.all([
      getRecruiterVerificationStatus(),
      getMe().catch(() => null),
    ]);
    const data = statusRes.data?.data || null;
    setStatusData(data);
    if (meRes?.data?.data) setAuth(meRes.data.data, accessToken);
    if (data?.companyWebsite) {
      setForm((f) => ({ ...f, companyWebsite: data.companyWebsite }));
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!accessToken) {
        navigate('/login', { replace: true });
        return;
      }
      try {
        await fetchStatus();
      } catch {
        if (!cancelled) setError('Failed to load verification status.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accessToken, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.companyWebsite?.trim()) {
      setError('Company website is required.');
      return;
    }

    const isFirstSubmit = !statusData || statusData.status === 'not_submitted';
    if (isFirstSubmit && (!form.registrationProof || !form.companyPanCard)) {
      setError('Please upload both registration proof and PAN card.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('companyWebsite', form.companyWebsite.trim());
      if (form.registrationProof) fd.append('registrationProof', form.registrationProof);
      if (form.companyPanCard) fd.append('companyPanCard', form.companyPanCard);

      await submitRecruiterVerification(fd);
      await fetchStatus();
      setSuccess('Verification submitted successfully. Our team will review your documents soon.');
      setForm((f) => ({ ...f, registrationProof: null, companyPanCard: null }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit verification.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStatus = statusData?.status || 'not_submitted';
  const isApproved = currentStatus === 'approved' && Boolean(user?.isVerified);
  const isPending = currentStatus === 'pending';
  const isExpired = currentStatus === 'expired';
  const canEdit = !isPending && !isApproved;
  const hasSubmittedDocs = Boolean(statusData?.registrationProofUrl || statusData?.companyPanCardUrl);
  const companyName = user?.companyName || user?.name || 'Your company';
  const verifiedOn = isApproved ? statusData?.reviewedAt || statusData?.updatedAt : null;
  const expiresOn = statusData?.verificationExpiresAt || null;
  const docStatus = isApproved ? 'verified' : isExpired ? 'expired' : 'pending';

  if (loading) return <LoadingSkeleton />;

  return (
    <PageShell maxWidth="1100px" className="min-w-0 w-full">
      {/* Page header — mockup */}
      <header className="min-w-0">
        <nav
          className="mb-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <span>Account</span>
          <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
          <span className="font-medium text-foreground">Verification</span>
        </nav>
        <div className="verification-page-title-row">
          <span className="verification-title-badge" aria-hidden>
            <BadgeCheck className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <h1>Company Verification</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {PAGE_SUBTITLE[currentStatus] || PAGE_SUBTITLE.not_submitted}
            </p>
          </div>
        </div>
      </header>

      <MotionStagger className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
        <MotionItem className="min-w-0">
          <VerificationStatusBanner
            status={currentStatus}
            companyName={companyName}
            companyWebsite={statusData?.companyWebsite}
            verifiedOn={verifiedOn}
            expiresOn={expiresOn}
            rejectionReason={statusData?.rejectionReason}
          />
        </MotionItem>

        {error ? (
          <MotionItem>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </MotionItem>
        ) : null}

        {success ? (
          <MotionItem>
            <Alert className="border-emerald-500/30 bg-emerald-500/5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800 dark:text-emerald-300">{success}</AlertDescription>
            </Alert>
          </MotionItem>
        ) : null}

        <MotionItem className="min-w-0">
          <VerificationProgressStepper status={currentStatus} statusData={statusData} />
        </MotionItem>

        <MotionItem className="min-w-0">
          <section ref={documentsRef} aria-labelledby="verification-documents-heading" className="scroll-mt-4">
            <VerificationDocumentsHeader
              showViewAll={hasSubmittedDocs}
              onViewAll={() => documentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />

            {hasSubmittedDocs ? (
              <ul className="verification-documents-grid">
                <li className="min-w-0">
                  <VerificationDocumentTile
                    title="Registration Certificate"
                    fileNameOverride="Registration Certificate"
                    url={statusData?.registrationProofUrl}
                    mime={statusData?.registrationProofMime}
                    uploadedAt={statusData?.submittedAt || statusData?.createdAt}
                    docStatus={docStatus}
                  />
                </li>
                <li className="min-w-0">
                  <VerificationDocumentTile
                    title="PAN Card"
                    fileNameOverride="PAN Card"
                    url={statusData?.companyPanCardUrl}
                    mime={statusData?.companyPanCardMime}
                    uploadedAt={statusData?.submittedAt || statusData?.createdAt}
                    docStatus={docStatus}
                  />
                </li>
              </ul>
            ) : (
              <div className="verification-progress-card verification-empty-docs">
                <p className="verification-empty-docs__title">No documents uploaded yet</p>
                <p className="verification-empty-docs__hint">
                  Complete the form below to upload your documents.
                </p>
              </div>
            )}
          </section>
        </MotionItem>

        {canEdit ? (
          <MotionItem className="min-w-0">
            <section className="verification-progress-card" aria-labelledby="verification-form-heading">
              <div className="verification-form-header">
                <Globe className="h-4 w-4 shrink-0 text-primary" />
                <h2 id="verification-form-heading" className="text-base font-bold text-foreground">
                  {currentStatus === 'rejected' ? 'Resubmit verification' : 'Submit verification'}
                </h2>
              </div>
              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyWebsite">Company website</Label>
                  <Input
                    id="companyWebsite"
                    type="url"
                    placeholder="https://your-company.com"
                    value={form.companyWebsite}
                    onChange={(e) => setForm((f) => ({ ...f, companyWebsite: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <VerificationFileField
                    label="Registration proof"
                    value={form.registrationProof}
                    onChange={(file) => setForm((f) => ({ ...f, registrationProof: file }))}
                  />
                  <VerificationFileField
                    label="Company PAN card"
                    value={form.companyPanCard}
                    onChange={(file) => setForm((f) => ({ ...f, companyPanCard: file }))}
                  />
                </div>
                <Button type="submit" className="w-full rounded-lg btn-premium-gradient sm:w-auto" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Submit for review
                    </>
                  )}
                </Button>
              </form>
            </section>
          </MotionItem>
        ) : null}

        <MotionItem className="min-w-0">
          <VerificationHelpBanner />
        </MotionItem>
      </MotionStagger>
    </PageShell>
  );
}
