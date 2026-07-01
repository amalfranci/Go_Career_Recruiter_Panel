import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { verifyOtp, recruiterSignup, sendOtp, getMe } from '../api/auth.api.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { authGlowFixed, authOtpPage } from '../authLayout.js';

const s = {
  card: {
    width: 'min(480px, 100%)',
    maxWidth: '100%',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: '36px 32px',
    boxShadow: 'var(--shadow-lg)',
    boxSizing: 'border-box',
  },
  cardCompact: { padding: '28px 22px' },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 18,
    background: 'rgba(124,58,237,0.15)',
    border: '1px solid rgba(124,58,237,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, lineHeight: 1.2 },
  titleCompact: { fontSize: 22 },
  sub: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 28, lineHeight: 1.65 },
  subCompact: { fontSize: 14, marginBottom: 24 },
  phone: { color: 'var(--accent-blue)', fontWeight: 600 },
  otpRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
    gap: 'clamp(6px, 2vw, 12px)',
    width: '100%',
    marginBottom: 28,
    boxSizing: 'border-box',
  },
  otpInput: {
    width: '100%',
    minWidth: 0,
    height: 56,
    boxSizing: 'border-box',
    textAlign: 'center',
    fontSize: 'clamp(17px, 5vw, 24px)',
    fontWeight: 700,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    color: 'var(--text-primary)',
    outline: 'none',
    transition: 'border 0.15s',
  },
  otpInputCompact: { height: 52, fontSize: 'clamp(16px, 4.8vw, 22px)' },
  btn: {
    width: '100%',
    padding: '16px 18px',
    borderRadius: 12,
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    color: '#fff',
    fontSize: 17,
    fontWeight: 600,
    cursor: 'pointer',
  },
  btnCompact: { padding: '14px 16px', fontSize: 16 },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 12,
    padding: '12px 16px',
    marginBottom: 22,
    fontSize: 14,
    color: '#fca5a5',
  },
  resend: { textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 },
  resendLink: { color: 'var(--accent-blue)', fontWeight: 600, cursor: 'pointer', marginLeft: 6 },
  back: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textDecoration: 'none',
    color: 'var(--text-secondary)',
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 24,
  },
};

export default function Otp() {
  const isNarrow = useMediaQuery('(max-width: 420px)');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [focused, setFocused] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);
  const refs = useRef([]);
  const navigate = useNavigate();
  const { state } = useLocation();
  const setAuth = useAuthStore((s) => s.setAuth);
  const persistedState =
    (() => {
      try {
        return JSON.parse(sessionStorage.getItem('recruiterOtpContext') || 'null');
      } catch {
        return null;
      }
    })();

  const phone = state?.phone || persistedState?.phone || '';
  const mode = state?.mode || persistedState?.mode || 'login'; // 'login' | 'signup'
  const signupData = state?.signupData || persistedState?.signupData;

  useEffect(() => {
    if (state?.phone) {
      sessionStorage.setItem(
        'recruiterOtpContext',
        JSON.stringify({ phone: state.phone, mode, signupData }),
      );
    }
  }, [mode, signupData, state?.phone]);

  useEffect(() => {
    if (!phone) {
      navigate('/login', { replace: true });
    }
  }, [navigate, phone]);

  useEffect(() => { refs.current[0]?.focus(); }, []);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handleResend = async () => {
    try {
      await sendOtp(phone, mode === 'login' ? 'recruiter' : undefined);
      setResent(true);
      setDigits(['', '', '', '', '', '']);
      refs.current[0]?.focus();
      setTimeout(() => setResent(false), 3000);
    } catch {
      setError('Failed to resend OTP.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length < 6) { setError('Please enter the complete 6-digit OTP.'); return; }
    setError('');
    setLoading(true);

    try {
      let accessToken, basicUser;

      if (mode === 'signup') {
        const fd = new FormData();
        fd.append('phone', signupData.phone);
        fd.append('name', signupData.name);
        fd.append('email', signupData.email);
        fd.append('companyName', signupData.companyName);
        fd.append('companySize', signupData.companySize);
        fd.append('department', signupData.department);
        if (signupData.logoFile) fd.append('companyLogo', signupData.logoFile);

        const res = await recruiterSignup(fd);
        const d = res.data.data;
        accessToken = d.accessToken;
        basicUser = d;
      } else {
        const res = await verifyOtp(phone, otp);
        const d = res.data.data;
        accessToken = d.accessToken;
        basicUser = d;
      }

      // Set token first so interceptor can attach it for /auth/me
      setAuth(basicUser, accessToken);

      // Fetch full profile (includes companyName, companyLogo for recruiters)
      try {
        const meRes = await getMe();
        setAuth(meRes.data.data, accessToken);
      } catch { /* use basic user if /me fails */ }

      sessionStorage.removeItem('recruiterOtpContext');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={authOtpPage({ compact: isNarrow })}>
      <div style={authGlowFixed} aria-hidden />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 500 }}>
        <div style={{ ...s.card, ...(isNarrow ? s.cardCompact : {}) }}>
        <Link to={mode === 'signup' ? '/signup' : '/login'} style={s.back}>
          <ArrowLeft size={17} /> Back
        </Link>
        <div style={{ ...s.iconWrap, ...(isNarrow ? { width: 60, height: 60, marginBottom: 20 } : {}) }}>
          <ShieldCheck size={isNarrow ? 28 : 32} color="#a78bfa" />
        </div>
        <div style={{ ...s.title, ...(isNarrow ? s.titleCompact : {}) }}>Verify your number</div>
        <div style={{ ...s.sub, ...(isNarrow ? s.subCompact : {}) }}>
          We sent a 6-digit code to <span style={s.phone}>{phone}</span>.<br />
          Enter it below to continue.
        </div>

        {error && <div style={s.error}><AlertCircle size={17} /> {error}</div>}
        {resent && <div style={{ ...s.error, background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.3)', color: '#6ee7b7' }}>OTP resent successfully!</div>}

        <form onSubmit={handleSubmit}>
          <div style={s.otpRow}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                style={{
                  ...s.otpInput,
                  ...(isNarrow ? s.otpInputCompact : {}),
                  ...(focused === i ? { borderColor: '#7c3aed', boxShadow: '0 0 0 3px rgba(124,58,237,0.18)' } : {}),
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1} of 6`}
                maxLength={1}
                value={d}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onFocus={() => setFocused(i)}
                onBlur={() => setFocused(null)}
              />
            ))}
          </div>
          <button style={{ ...s.btn, ...(isNarrow ? s.btnCompact : {}), opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>

        <div style={s.resend}>
          Didn&apos;t receive the code?
          <span style={s.resendLink} onClick={handleResend} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleResend()}>Resend OTP</span>
        </div>
        </div>
        </div>
      </div>
  );
}
