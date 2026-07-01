import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, ChevronRight, AlertCircle, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { sendOtp, normalizePhoneInput } from '../api/auth.api.js';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { authGlow, authInner, authPageOuter, authScrollBody } from '../authLayout.js';

const s = {
  cornerLogoLink: {
    position: 'absolute',
    top: 28,
    left: 28,
    zIndex: 2,
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 6px',
    margin: 0,
  },
  cornerLogoLinkMobile: {
    top: 10,
    left: 10,
    padding: '2px 4px',
  },
  cornerLogoImg: {
    width: 156,
    filter: 'drop-shadow(0 6px 18px rgba(29,78,216,0.12))',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'clamp(32px, 4.5vw, 72px)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    minWidth: 0,
  },
  rowMobile: { flexDirection: 'column', gap: 22 },
  marketing: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    flex: '1 1 380px',
    maxWidth: 560,
    minWidth: 0,
  },
  marketingCenter: { alignItems: 'center', textAlign: 'center', maxWidth: '100%' },
  headline: { fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: 14, letterSpacing: '-0.02em' },
  headlineWhite: { color: 'var(--text-primary)', display: 'block' },
  headlinePurple: { color: 'var(--accent-blue)', display: 'block' },
  tagline: { fontSize: 'clamp(14px, 1.7vw, 16px)', color: 'var(--text-secondary)', lineHeight: 1.65, fontWeight: 400 },
  features: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 },
  feature: { display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 13, textAlign: 'left' },
  featureCenter: { justifyContent: 'center', textAlign: 'left' },
  formCol: {
    flex: '0 1 500px',
    width: '100%',
    maxWidth: 500,
    minWidth: 0,
  },
  formColMobile: { width: 'min(100%, 500px)', alignSelf: 'center' },
  card: {
    width: '100%',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 18,
    padding: '30px 30px',
    minHeight: 390,
    boxShadow: 'var(--shadow-lg)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  cardMobile: {
    padding: '22px 16px',
    minHeight: 'auto',
    justifyContent: 'flex-start',
  },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardTitleWrap: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' },
  cardSub: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 22, lineHeight: 1.6 },
  label: { fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.04em', marginBottom: 8, display: 'block' },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '14px 16px',
    marginBottom: 18,
    transition: 'border 0.15s, box-shadow 0.15s',
  },
  inputWrapFocus: {
    background: 'var(--bg-card)',
    border: '1px solid var(--accent-purple-light)',
    boxShadow: '0 0 0 3px rgba(109,40,217,0.1)',
  },
  input: { background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 16, width: '100%', fontWeight: 500 },
  btn: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: 12,
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 55%, #5b21b6 100%)',
    color: '#fff',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 4px 14px rgba(124,58,237,0.28)',
  },
  btnHover: { filter: 'brightness(1.04)' },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.22)',
    borderRadius: 10,
    padding: '10px 14px',
    marginBottom: 16,
    fontSize: 13,
    color: 'var(--error)',
    fontWeight: 500,
  },
  footer: { textAlign: 'center', marginTop: 22, fontSize: 15, color: 'var(--text-secondary)' },
  link: { color: 'var(--accent-blue)', fontWeight: 700, marginLeft: 6, textDecoration: 'none' },
};

export default function Login() {
  const isMobile = useLayoutMobile();
  const isNarrow = useMediaQuery('(max-width: 640px)');
  const isShort = useMediaQuery('(max-height: 760px)');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedInput, setFocusedInput] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanedPhone = normalizePhoneInput(phone);
    if (!cleanedPhone) {
      setError('Please enter your mobile number.');
      return;
    }
    setLoading(true);
    try {
      await sendOtp(cleanedPhone, 'recruiter');
      sessionStorage.setItem(
        'recruiterOtpContext',
        JSON.stringify({ phone: cleanedPhone, mode: 'login' }),
      );
      navigate('/otp', { state: { phone: cleanedPhone, mode: 'login' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={authPageOuter({ compact: isNarrow })}>
      <div style={authGlow} aria-hidden />
      <Link to="/" style={{ ...s.cornerLogoLink, ...(isNarrow ? s.cornerLogoLinkMobile : {}) }} aria-label="GoCareer home">
        <img src="/images/logo.png" alt="GoCareer" style={{ ...s.cornerLogoImg, width: isNarrow ? 132 : isMobile ? 144 : 172 }} />
      </Link>
      <div
        style={{
          ...authScrollBody,
          alignItems: isNarrow || isShort ? 'flex-start' : 'center',
          paddingTop: isNarrow ? 98 : isShort ? 94 : 86,
          paddingBottom: isNarrow ? 14 : 20,
        }}
      >
        <div style={{ ...authInner, maxWidth: 1120 }}>
          <div style={{ ...s.row, ...(isMobile ? s.rowMobile : {}), ...(isNarrow ? { gap: 16 } : {}) }}>
            <div style={{ ...s.marketing, ...(isMobile ? s.marketingCenter : {}), ...(isNarrow ? { maxWidth: '100%' } : {}) }}>
              <div style={s.headline}>
                <span style={s.headlineWhite}>Hire</span>
                <span style={s.headlinePurple}>Better.</span>
              </div>
              <p style={{ ...s.tagline, ...(isNarrow ? { fontSize: 15, lineHeight: 1.6 } : {}) }}>
                The AI-powered recruitment platform for modern teams. Find strong hires faster.
              </p>
              <div style={{ ...s.features, ...(isNarrow ? { marginTop: 14, gap: 8 } : {}) }}>
                <div style={{ ...s.feature, ...(isMobile ? s.featureCenter : {}) }}>
                  <Sparkles size={16} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
                  <span>AI-powered candidate matching</span>
                </div>
                <div style={{ ...s.feature, ...(isMobile ? s.featureCenter : {}) }}>
                  <ArrowRight size={16} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
                  <span>Streamlined interview scheduling</span>
                </div>
              </div>
            </div>

            <div style={{ ...s.formCol, ...(isMobile ? s.formColMobile : {}), ...(isNarrow ? { width: '100%' } : {}) }}>
              <div style={{ ...s.card, ...(isMobile ? s.cardMobile : {}), ...(isNarrow ? { borderRadius: 14 } : {}) }}>
                <div style={s.cardHeader}>
                  <div style={s.cardIcon}>
                    <Phone size={20} color="#fff" />
                  </div>
                  <div style={s.cardTitleWrap}>
                    <div style={s.cardTitle}>Welcome back</div>
                  </div>
                </div>
                <div style={s.cardSub}>Sign in with your mobile number to continue.</div>

                {error && (
                  <div style={s.error}>
                    <AlertCircle size={16} /> {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <label style={{ ...s.label, ...(isNarrow ? { fontSize: 13, marginBottom: 10 } : {}) }} htmlFor="login-phone">Mobile number</label>
                  <div
                    style={{
                      ...s.inputWrap,
                      ...(focusedInput ? s.inputWrapFocus : {}),
                      ...(isNarrow ? { padding: '12px 14px', borderRadius: 10, marginBottom: 14 } : {}),
                    }}
                  >
                    <Phone size={16} color={focusedInput ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                    <input
                      id="login-phone"
                      style={{ ...s.input, ...(isNarrow ? { fontSize: 15, fontWeight: 500 } : {}) }}
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      onFocus={() => setFocusedInput(true)}
                      onBlur={() => setFocusedInput(false)}
                      inputMode="tel"
                      autoComplete="tel"
                      required
                    />
                  </div>

                  <button
                    style={{ ...s.btn, ...(btnHover && !loading ? s.btnHover : {}), ...(isNarrow ? { minHeight: 48, fontSize: 16 } : {}), opacity: loading ? 0.85 : 1 }}
                    type="submit"
                    disabled={loading}
                    onMouseEnter={() => setBtnHover(true)}
                    onMouseLeave={() => setBtnHover(false)}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Sending…
                      </>
                    ) : (
                      <>
                        Send OTP <ChevronRight size={18} />
                      </>
                    )}
                  </button>
                </form>

                <div style={{ ...s.footer, ...(isNarrow ? { marginTop: 18, fontSize: 14 } : {}) }}>
                  Don&apos;t have an account?
                  <Link to="/signup" style={s.link}>Create one</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
