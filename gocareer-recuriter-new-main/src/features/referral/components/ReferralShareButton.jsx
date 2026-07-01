import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, Linkedin, Mail, MessageCircle, Share2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const BANNER_URL =
  'https://res.cloudinary.com/dbwaawnaz/image/upload/v1781592203/gocareer-refer_and_earn_j5wtpg.png';

const buildShareText = (shareUrl) =>
  [
    'REFER & EARN REWARDS on GoCareer Recruiter!',
    '',
    'Join with my invite link — sign up, get verified, publish your first job, and earn exciting rewards.',
    '',
    shareUrl,
  ].join('\n');

export default function ReferralShareButton({ shareUrl, className = '' }) {
  const [open, setOpen] = useState(false);

  const shareTitle = 'Refer & Earn Rewards — GoCareer Recruiter';
  const shareText = buildShareText(shareUrl);

  const openSharePicker = () => setOpen(true);

  const handleShare = async () => {
    if (!shareUrl) return;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: 'Join GoCareer Recruiter with my invite and earn referral rewards.',
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    openSharePicker();
  };

  const openExternal = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const shareWhatsApp = () => {
    openExternal(`https://wa.me/?text=${encodeURIComponent(shareText)}`);
    setOpen(false);
  };

  const shareLinkedIn = () => {
    openExternal(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    );
    setOpen(false);
    toast.message('LinkedIn opened — your invite page preview will appear when you post the link.');
  };

  const shareEmail = () => {
    const subject = encodeURIComponent(shareTitle);
    const body = encodeURIComponent(shareText);
    const anchor = document.createElement('a');
    anchor.href = `mailto:?subject=${subject}&body=${body}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setOpen(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Invite link copied');
      setOpen(false);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const channelBtn =
    'flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-card)]';

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className={
          className ||
          'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-deep px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95'
        }
      >
        <Share2 className="size-4" />
        Share invite
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dismissible className="max-w-md border-[var(--border)] bg-[var(--bg-card)] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)]">Share your invite</DialogTitle>
            <DialogDescription className="text-[var(--text-secondary)]">
              Recipients open a branded invite page with the Refer &amp; Earn banner, then sign up
              from there.
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-hidden rounded-xl border border-[var(--border)]">
            <img
              src={BANNER_URL}
              alt="Refer and earn rewards"
              className="block h-auto w-full"
            />
          </div>

          <p className="break-all rounded-lg bg-[var(--bg-secondary)] px-3 py-2 font-mono text-xs text-[var(--text-secondary)]">
            {shareUrl}
          </p>

          <div className="grid gap-2">
            <button type="button" className={channelBtn} onClick={shareWhatsApp}>
              <MessageCircle className="size-5 text-emerald-600" />
              WhatsApp
            </button>
            <button type="button" className={channelBtn} onClick={shareEmail}>
              <Mail className="size-5 text-brand" />
              Email
            </button>
            <button type="button" className={channelBtn} onClick={shareLinkedIn}>
              <Linkedin className="size-5 text-sky-600" />
              LinkedIn
            </button>
            <button type="button" className={channelBtn} onClick={copyLink}>
              <Copy className="size-5 text-[var(--text-muted)]" />
              Copy link
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
