import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { sendOtp, verifyInvitation, normalizePhoneInput } from '../api/auth.api.js';
import { authGlowFixed, authOtpPage } from '../authLayout.js';

const s = {
  card: {
    width: 'min(520px, 100%)',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 28,
    boxShadow: 'var(--shadow-lg)',
  },
  title: { fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10 },
  sub: { fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 },
  row: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, fontSize: 14 },
  success: { color: '#10b981' },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 10,
    padding: '10px 12px',
    color: '#fca5a5',
    fontSize: 13,
  },
  info: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(16,185,129,0.1)',
    border: '1px solid rgba(16,185,129,0.3)',
    borderRadius: 10,
    padding: '10px 12px',
    color: '#6ee7b7',
    fontSize: 13,
  },
  btn: {
    marginTop: 12,
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
};

export default function InviteVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [invitedPhone, setInvitedPhone] = useState('');
  const started = useRef(false);

  const email = useMemo(() => searchParams.get('email') || '', [searchParams]);
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);

  const runVerify = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await verifyInvitation({ email, token });
      const phone = normalizePhoneInput(res.data?.data?.phone || '');
      setInvitedPhone(phone);
      if (!phone) throw new Error('Invited phone missing from server response.');
      await sendOtp(phone);
      setSuccess(res.data?.message || 'Invitation verified.');
      setTimeout(() => {
        sessionStorage.setItem(
          'recruiterOtpContext',
          JSON.stringify({ phone, mode: 'login' }),
        );
        navigate('/otp', {
          replace: true,
          state: { phone, mode: 'login' },
        });
      }, 900);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to verify invitation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!email || !token) {
      setError('Invalid invitation link. Missing email or token.');
      return;
    }
    if (started.current) return;
    started.current = true;
    runVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={authOtpPage({ compact: false })}>
      <div style={authGlowFixed} aria-hidden />
      <div style={s.card}>
        <div style={s.title}>Invite verification</div>
        <div style={s.sub}>This link expires in 5 minutes.</div>
        <div style={s.row}>
          <strong>Email:</strong> <span>{email || '—'}</span>
        </div>

        {loading && (
          <div style={s.row}>
            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
            Verifying…
          </div>
        )}

        {success && (
          <div style={s.info}>
            <CheckCircle2 size={16} />
            {success} Redirecting to OTP…
          </div>
        )}

        {error && (
          <>
            <div style={s.error}>
              <AlertCircle size={16} />
              {error}
            </div>
            {!!email && !!token && (
              <button type="button" style={s.btn} onClick={runVerify} disabled={loading}>
                Retry
              </button>
            )}
          </>
        )}

        {success && invitedPhone && (
          <div style={{ ...s.row, ...s.success, marginTop: 12 }}>
            Phone: {invitedPhone} — use OTP <strong>555555</strong> for testing.
          </div>
        )}
      </div>
    </div>
  );
}
