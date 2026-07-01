import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, AlertCircle, Mail, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { verifyInvitation } from '@/features/auth/api/auth.api';

export default function Invite() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const token = params.get('token') || '';
  const [error, setError] = useState('');
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    if (!email || !token) {
      setError('Invalid invitation link.');
      setStatus('error');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await verifyInvitation({ email, token });
        if (cancelled) return;
        setStatus('success');
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || err.message || 'Invitation could not be verified.');
        setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [email, token]);

  return (
    <AuthShell
      showBrand={false}
      title="Team invitation"
      subtitle="You were invited to join a GoCareer recruiter workspace."
    >
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        {status === 'verifying' && (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Verifying your invitation…</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-semibold text-foreground">Verified successfully</p>
              <p className="text-sm text-muted-foreground">
                Further details will be sent to your email shortly. Thank you for accepting the invitation.
              </p>
            </div>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <p className="text-sm text-destructive">{error}</p>
          </>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Mail className="h-3.5 w-3.5" />
          {email}
        </div>
      </div>
    </AuthShell>
  );
}
