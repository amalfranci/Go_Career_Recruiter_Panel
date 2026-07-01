import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { User, Phone, Mail, Building2, Users, ChevronRight, ArrowLeft, Upload, AlertCircle, Loader2, Check, Moon, Sun, Gift } from 'lucide-react';
import { toast } from 'sonner';
import {
  sendOtp,
  getDepartments,
  normalizePhoneInput,
  sanitizeIndianPhoneDigits,
  checkRecruiterEmail,
  checkRecruiterPhone,
} from '../api/auth.api.js';
import { useTheme } from '@/lib/theme';
const LOGO_SRC = '/images/logo.png';
import { useLayoutMobile, useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { authInner, authPageOuter, authScrollBody } from '../authLayout.js';
import {
  IMAGE_ACCEPT,
  ALLOWED_IMAGE_LABEL,
  MAX_COMPANY_LOGO_BYTES,
  formatFileSize,
  validateCompanyLogoFile,
} from '../../../utils/imageUpload.validation.js';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];
const REFERRAL_BANNER_URL =
  'https://res.cloudinary.com/dbwaawnaz/image/upload/v1781592203/gocareer-refer_and_earn_j5wtpg.png';

const setOgMeta = (property, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const shell = {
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
  rowMobile: { flexDirection: 'column', alignItems: 'stretch', gap: 24 },
  marketing: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    flex: '1 1 380px',
    maxWidth: 560,
    minWidth: 0,
  },
  marketingCenter: { alignItems: 'center', textAlign: 'center', maxWidth: '100%' },
  formCol: { flex: '0 1 500px', width: '100%', maxWidth: 500, minWidth: 0 },
  /** Narrow layout: center form block when wider than card max */
  formColMobile: { alignSelf: 'center', width: 'min(100%, 500px)' },
};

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
  left: { display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  headline: { fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: 14, letterSpacing: '-0.02em' },
  headlineWhite: { color: 'var(--text-primary)', display: 'block' },
  headlinePurple: { color: 'var(--accent-blue)', display: 'block' },
  tagline: { fontSize: 14, color: 'var(--text-secondary)', maxWidth: 420, lineHeight: 1.65, fontWeight: 400 },
  steps: { display: 'flex', gap: 10, marginTop: 28, alignItems: 'center', flexWrap: 'wrap', rowGap: 10 },
  stepItem: { display: 'flex', alignItems: 'center' },
  stepDot: (isCurrent, isDone) => ({
    width: 36,
    height: 36,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    flexShrink: 0,
    transition: 'background 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.2s',
    ...(isDone
      ? {
          background: 'linear-gradient(135deg, #10b981, #059669)',
          color: '#fff',
          border: '2px solid transparent',
          boxShadow: '0 2px 10px rgba(5, 150, 105, 0.25)',
        }
      : isCurrent
        ? {
            background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
            color: '#fff',
            border: '2px solid transparent',
            boxShadow: '0 2px 12px rgba(109, 40, 217, 0.35)',
          }
        : {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '2px solid var(--border)',
            boxShadow: 'none',
          }),
  }),
  stepLabel: (isCurrent, isDone) => ({
    fontSize: 13,
    marginLeft: 10,
    fontWeight: isCurrent ? 700 : isDone ? 600 : 500,
    letterSpacing: '0.02em',
    color: isDone ? 'var(--success)' : isCurrent ? 'var(--accent-purple)' : 'var(--text-muted)',
    transition: 'color 0.2s, font-weight 0.2s',
  }),
  stepLine: (afterDone) => ({
    width: 28,
    height: 2,
    background: afterDone ? 'rgba(5, 150, 105, 0.35)' : 'var(--border)',
    margin: '0 10px',
    borderRadius: 1,
    flexShrink: 0,
    alignSelf: 'center',
  }),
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
  cardHeader: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 },
  /** Stack icon + title; center on narrow screens so “Create your account” reads centered */
  cardHeaderMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: 12,
  },
  cardIcon: { width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cardTitleWrap: { flex: 1 },
  cardTitleWrapMobile: { flex: 'none', width: '100%', textAlign: 'center' },
  cardTitle: { fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 },
  cardSub: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 22, fontWeight: 400, lineHeight: 1.6 },
  cardSubMobile: { textAlign: 'center' },
  label: { fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.04em', marginBottom: 8, display: 'block' },
  inputWrap: {
    display: 'flex', alignItems: 'center', gap: 12,
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '14px 16px', marginBottom: 20,
    transition: 'all 0.2s ease',
  },
  inputWrapFocus: {
    background: 'var(--bg-card)', border: '1px solid var(--accent-purple-light)',
    boxShadow: '0 0 0 3px var(--accent-ring)',
  },
  input: { background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 16, width: '100%', fontWeight: 500 },
  phoneWrap: (focused) => ({
    display: 'flex',
    alignItems: 'stretch',
    background: focused ? 'var(--bg-card)' : 'var(--bg-secondary)',
    border: `1px solid ${focused ? 'var(--accent-purple-light)' : 'var(--border)'}`,
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
    transition: 'all 0.2s ease',
    boxShadow: focused ? '0 0 0 3px var(--accent-ring)' : 'none',
  }),
  phonePrefix: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '14px 16px',
    borderRight: '1px solid var(--border)',
    fontSize: 16,
    fontWeight: 600,
    color: 'var(--text-secondary)',
    flexShrink: 0,
    userSelect: 'none',
  },
  phoneInput: { background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 16, width: '100%', fontWeight: 500, padding: '14px 16px' },
  select: {
    background: 'none', border: 'none', outline: 'none',
    color: 'var(--text-primary)', fontSize: 16, width: '100%', cursor: 'pointer', fontWeight: 500,
  },
  sizeGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 },
  sizeBtn: (active) => ({
    padding: '11px 6px', borderRadius: 10, textAlign: 'center', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', border: active ? '1px solid var(--accent-purple)' : '1px solid var(--border)',
    background: active ? 'var(--nav-active-bg)' : 'var(--bg-secondary)',
    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
    transition: 'all 0.2s ease',
    boxShadow: active ? 'var(--shadow-soft)' : 'none',
  }),
  logoUpload: {
    display: 'flex', alignItems: 'center', gap: 14,
    background: 'var(--bg-secondary)', border: '1px dashed var(--border)',
    borderRadius: 12, padding: '16px', marginBottom: 20, cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  logoUploadHover: {
    background: 'var(--nav-active-bg)', border: '1px dashed var(--accent-purple-light)',
  },
  logoPreview: {
    width: 52, height: 52, borderRadius: 12,
    background: 'var(--nav-active-bg)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  logoText: { fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 },
  logoSub: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 },
  btnRow: { display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  btnBack: {
    flex: 1, padding: '14px', borderRadius: 12,
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    transition: 'all 0.2s ease',
  },
  btnBackHover: {
    background: 'var(--nav-active-bg)', border: '1px solid var(--accent-purple-light)',
    color: 'var(--text-primary)',
  },
  btn: {
    flex: 2, padding: '14px', borderRadius: 12, border: 'none',
    background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 50%, #5b21b6 100%)',
    color: '#fff', fontSize: 16, fontWeight: 600, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 15px rgba(124,58,237,0.35)',
  },
  btnHover: {
    boxShadow: '0 6px 25px rgba(124,58,237,0.5)',
    transform: 'translateY(-1px)',
  },
  error: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'var(--error-bg)', border: '1px solid var(--destructive)',
    borderRadius: 12, padding: '12px 16px', marginBottom: 20,
    fontSize: 13, color: 'var(--error)', fontWeight: 500,
    opacity: 0.95,
  },
  footer: { textAlign: 'center', marginTop: 22, fontSize: 15, color: 'var(--text-secondary)' },
  link: { color: 'var(--accent-blue)', fontWeight: 700, marginLeft: 6, textDecoration: 'none', transition: 'color 0.2s' },
};

const STEPS = [{ n: 1, label: 'Account' }, { n: 2, label: 'Company' }, { n: 3, label: 'Verify' }];

/* Custom dropdown — uses createPortal to escape backdrop-filter/transform stacking context */
function DeptDropdown({ departments, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef(null);

  const selected = departments.find((d) => d._id === value);

  const handleOpen = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!triggerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const list = open && createPortal(
    <div
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        width: pos.width,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
        borderRadius: 10,
        zIndex: 99999,
        maxHeight: 220,
        overflowY: 'auto',
    boxShadow: 'var(--shadow-lg)',
      }}
    >
      {departments.length === 0 ? (
        <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
          No departments found
        </div>
      ) : (
        departments.map((d) => (
          <div
            key={d._id}
            onMouseDown={(e) => { e.preventDefault(); onChange(d._id); setOpen(false); }}
            style={{
              padding: '11px 14px', fontSize: 14, cursor: 'pointer',
              color: value === d._id ? 'var(--accent-purple-light)' : 'var(--text-primary)',
              background: value === d._id ? 'var(--nav-active-bg)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => { if (value !== d._id) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
            onMouseLeave={(e) => { if (value !== d._id) e.currentTarget.style.background = 'transparent'; }}
          >
            {d.name}
            {value === d._id && <Check size={13} color="var(--accent-purple-light)" />}
          </div>
        ))
      )}
    </div>,
    document.body
  );

  return (
    <div ref={triggerRef} style={{ marginBottom: 16 }}>
      <div
        onClick={open ? () => setOpen(false) : handleOpen}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--bg-secondary)',
          border: `1px solid ${open ? 'var(--accent-purple-light)' : 'var(--border)'}`,
          borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
        }}
      >
        <Users size={16} color={open ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
        <span style={{ flex: 1, fontSize: 14, color: selected ? 'var(--text-primary)' : 'var(--text-muted)' }}>
          {selected ? selected.name : 'Select department'}
        </span>
        <ChevronRight
          size={14}
          color="var(--text-muted)"
          style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}
        />
      </div>
      {list}
    </div>
  );
}

export default function Register() {
  const { theme, toggle } = useTheme();
  const [searchParams] = useSearchParams();
  const [themeMounted, setThemeMounted] = useState(false);
  const isMobile = useLayoutMobile();
  const isNarrow = useMediaQuery('(max-width: 640px)');
  const isShort = useMediaQuery('(max-height: 760px)');
  const [step, setStep] = useState(1);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoError, setLogoError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);
  const [logoHover, setLogoHover] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const [backBtnHover, setBackBtnHover] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    companyName: '', companySize: '', department: '',
    referralCode: '',
  });
  const [referralFromLink, setReferralFromLink] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const ref = String(searchParams.get('ref') || '').trim();
    if (!ref) return;
    setForm((f) => ({ ...f, referralCode: ref }));
    setReferralFromLink(true);
    try {
      sessionStorage.setItem('recruiterSignupRef', ref);
    } catch {
      /* ignore */
    }

    setOgMeta('og:title', 'Join GoCareer Recruiter — Refer & Earn Rewards');
    setOgMeta(
      'og:description',
      'Sign up, get verified, publish your first job, and earn exciting referral rewards on GoCareer Recruiter.',
    );
    setOgMeta('og:image', REFERRAL_BANNER_URL);
    setOgMeta('og:url', window.location.href);
    setOgMeta('og:type', 'website');
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get('ref')) return;
    try {
      const saved = sessionStorage.getItem('recruiterSignupRef');
      if (saved) {
        setForm((f) => (f.referralCode ? f : { ...f, referralCode: saved }));
      }
    } catch {
      /* ignore */
    }
  }, [searchParams]);

  useEffect(() => {
    setThemeMounted(true);
  }, []);

  useEffect(() => {
    getDepartments()
      .then((res) => setDepartments(res.data?.data || []))
      .catch(() => {});
  }, []);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (error) setError('');
  };

  const handlePhoneChange = (e) => {
    const digits = sanitizeIndianPhoneDigits(e.target.value);
    setForm((f) => ({ ...f, phone: digits }));
    if (error) setError('');
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = validateCompanyLogoFile(file);
    if (!result.valid) {
      setLogoError(result.message);
      toast.error(result.message);
      return;
    }

    setLogoError('');
    setError('');
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleNext = async (e) => {
    e.preventDefault();
    const cleanedPhone = normalizePhoneInput(form.phone);
    if (!form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!cleanedPhone) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!form.email.trim()) {
      setError('Please enter your work email.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await Promise.all([
        checkRecruiterEmail(form.email),
        checkRecruiterPhone(cleanedPhone),
      ]);
      setStep(2);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not verify email. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companySize) { setError('Please select a company size.'); return; }
    if (!form.department) { setError('Please select a department.'); return; }
    const cleanedPhone = normalizePhoneInput(form.phone);
    if (!cleanedPhone) { setError('Please enter a valid 10-digit Indian mobile number.'); return; }
    if (logoFile) {
      const logoResult = validateCompanyLogoFile(logoFile);
      if (!logoResult.valid) {
        setLogoError(logoResult.message);
        return;
      }
    }
    setError('');
    setLogoError('');
    setLoading(true);
    try {
      await sendOtp(cleanedPhone);
      const nextState = {
        phone: cleanedPhone,
        mode: 'signup',
        signupData: { ...form, phone: cleanedPhone, logoFile, referralCode: form.referralCode?.trim() || '' },
      };
      sessionStorage.setItem('recruiterOtpContext', JSON.stringify(nextState));
      navigate('/otp', {
        state: nextState,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-signup-shell" style={authPageOuter({ compact: isNarrow })}>
      <div className="auth-signup-shell__bg auth-signup-shell__bg--light" aria-hidden />
      <div className="auth-signup-shell__bg auth-signup-shell__bg--dark" aria-hidden />
      <div className="auth-signup-shell__overlay" aria-hidden />
      <div className="auth-page-glow" aria-hidden />
      <button
        type="button"
        className="auth-theme-toggle"
        onClick={toggle}
        aria-label="Toggle theme"
        style={isNarrow ? { top: 10, right: 10 } : undefined}
      >
        {themeMounted && theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <Link to="/" style={{ ...s.cornerLogoLink, ...(isNarrow ? s.cornerLogoLinkMobile : {}) }} aria-label="GoCareer home">
        <img src={LOGO_SRC} alt="GoCareer" style={{ ...s.cornerLogoImg, width: isNarrow ? 132 : isMobile ? 144 : 172 }} />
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
          <div style={{ ...shell.row, ...(isMobile ? shell.rowMobile : {}), ...(isNarrow ? { gap: 16 } : {}) }}>
            <div
              style={{
                ...shell.marketing,
                ...s.left,
                ...(isMobile ? shell.marketingCenter : {}),
                ...(isNarrow ? { maxWidth: '100%' } : {}),
              }}
            >
        <div style={s.headline}>
          <span style={s.headlineWhite}>Start</span>
          <span style={s.headlinePurple}>Hiring Today.</span>
        </div>
        <p style={{ ...s.tagline, ...(isNarrow ? { fontSize: 15, lineHeight: 1.6 } : {}) }}>Join thousands of recruiters using GoCareer to find top talent faster with AI-powered matching.</p>
        <div style={{ ...s.steps, justifyContent: isMobile ? 'center' : 'flex-start', ...(isNarrow ? { marginTop: 16, rowGap: 8 } : {}) }}>
          {STEPS.map((st, i) => {
            const isCurrent = step === st.n;
            const isDone = step > st.n;
            return (
            <div key={st.n} style={s.stepItem}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={s.stepDot(isCurrent, isDone)} aria-current={isCurrent ? 'step' : undefined}>
                  {isDone ? <Check size={18} strokeWidth={2.5} color="#fff" /> : st.n}
                </div>
                <span style={s.stepLabel(isCurrent, isDone)}>{st.label}</span>
              </div>
              {i < STEPS.length - 1 && <div style={s.stepLine(isDone)} />}
            </div>
            );
          })}
        </div>
            </div>

            <div style={{ ...shell.formCol, ...(isMobile ? shell.formColMobile : {}), ...(isNarrow ? { width: '100%' } : {}) }}>
        <div style={{ ...s.card, ...(isMobile ? s.cardMobile : {}), ...(isNarrow ? { borderRadius: 14 } : {}) }}>
          {step === 1 ? (
            <>
              <div style={{ ...s.cardHeader, ...(isMobile ? s.cardHeaderMobile : {}) }}>
                <div style={s.cardIcon}>
                  <User size={22} color="#fff" />
                </div>
                <div style={{ ...s.cardTitleWrap, ...(isMobile ? s.cardTitleWrapMobile : {}) }}>
                  <div style={s.cardTitle}>Create your account</div>
                </div>
              </div>
              <div style={{ ...s.cardSub, ...(isMobile ? s.cardSubMobile : {}) }}>Step 1 of 2 — Personal details</div>
              {error && <div style={s.error}><AlertCircle size={16} /> {error}</div>}
              <form onSubmit={handleNext}>
                <label style={{ ...s.label, ...(isNarrow ? { fontSize: 13, marginBottom: 10 } : {}) }}>FULL NAME</label>
                <div
                  style={{
                    ...s.inputWrap,
                    ...(focusedInput === 'name' ? s.inputWrapFocus : {}),
                    ...(isNarrow ? { padding: '12px 14px', borderRadius: 10, marginBottom: 14 } : {}),
                  }}
                >
                  <User size={16} color={focusedInput === 'name' ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                  <input 
                    style={{ ...s.input, ...(isNarrow ? { fontSize: 15 } : {}) }} 
                    placeholder="Priya Sharma" 
                    value={form.name} 
                    onChange={set('name')} 
                    onFocus={() => setFocusedInput('name')}
                    onBlur={() => setFocusedInput(null)}
                    required 
                  />
                </div>
                <label style={{ ...s.label, ...(isNarrow ? { fontSize: 13, marginBottom: 10 } : {}) }}>MOBILE NUMBER</label>
                <div
                  style={{
                    ...s.phoneWrap(focusedInput === 'phone'),
                    ...(isNarrow ? { borderRadius: 10, marginBottom: 14 } : {}),
                  }}
                >
                  <div style={{ ...s.phonePrefix, ...(isNarrow ? { padding: '12px 14px', fontSize: 15 } : {}) }}>
                    <Phone size={16} color={focusedInput === 'phone' ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                    +91
                  </div>
                  <input
                    style={{ ...s.phoneInput, ...(isNarrow ? { fontSize: 15, padding: '12px 14px' } : {}) }}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="9876543210"
                    maxLength={10}
                    value={form.phone}
                    onChange={handlePhoneChange}
                    onFocus={() => setFocusedInput('phone')}
                    onBlur={() => setFocusedInput(null)}
                    required
                  />
                </div>
                <label style={{ ...s.label, ...(isNarrow ? { fontSize: 13, marginBottom: 10 } : {}) }}>WORK EMAIL</label>
                <div
                  style={{
                    ...s.inputWrap,
                    ...(focusedInput === 'email' ? s.inputWrapFocus : {}),
                    ...(isNarrow ? { padding: '12px 14px', borderRadius: 10, marginBottom: 14 } : {}),
                  }}
                >
                  <Mail size={16} color={focusedInput === 'email' ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                  <input 
                    style={{ ...s.input, ...(isNarrow ? { fontSize: 15 } : {}) }} 
                    type="email" 
                    placeholder="priya@company.com" 
                    value={form.email} 
                    onChange={set('email')} 
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                    required 
                  />
                </div>
                <button 
                  style={{ ...s.btn, flex: 'unset', width: '100%', marginTop: 4, ...(isNarrow ? { minHeight: 48, fontSize: 16 } : {}), opacity: loading ? 0.8 : 1 }} 
                  type="submit"
                  disabled={loading}
                  onMouseEnter={() => setBtnHover(true)}
                  onMouseLeave={() => setBtnHover(false)}
                >
                  {loading ? (
                    <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Checking…</>
                  ) : (
                    <>Continue <ChevronRight size={18} /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div style={{ ...s.cardHeader, ...(isMobile ? s.cardHeaderMobile : {}) }}>
                <div style={s.cardIcon}>
                  <Building2 size={22} color="#fff" />
                </div>
                <div style={{ ...s.cardTitleWrap, ...(isMobile ? s.cardTitleWrapMobile : {}) }}>
                  <div style={s.cardTitle}>Company details</div>
                </div>
              </div>
              <div style={{ ...s.cardSub, ...(isMobile ? s.cardSubMobile : {}) }}>Step 2 of 2 — Tell us about your company</div>
              {referralFromLink && form.referralCode ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    marginBottom: 16,
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: 'rgba(109,40,217,0.08)',
                    border: '1px solid rgba(109,40,217,0.2)',
                    color: 'var(--text-primary)',
                    fontSize: 13,
                    lineHeight: 1.5,
                  }}
                >
                  <Gift size={18} color="var(--accent-purple)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    You were invited by a GoCareer recruiter. Your referral code is prefilled below.
                  </span>
                </div>
              ) : null}
              {error && <div style={s.error}><AlertCircle size={16} /> {error}</div>}
              <form onSubmit={handleSubmit}>
                <label style={s.label}>COMPANY LOGO <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <label 
                  style={{
                    ...s.logoUpload,
                    ...(logoHover ? s.logoUploadHover : {}),
                    ...(logoError ? { border: '1px dashed rgba(220,38,38,0.55)' } : {}),
                  }} 
                  htmlFor="logo-upload"
                  onMouseEnter={() => setLogoHover(true)}
                  onMouseLeave={() => setLogoHover(false)}
                >
                  <div style={s.logoPreview}>
                    {logoPreview
                      ? <img src={logoPreview} alt="logo" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover' }} />
                      : <Upload size={22} color="var(--accent-purple-light)" />}
                  </div>
                  <div>
                    <div style={s.logoText}>{logoPreview ? 'Logo selected' : 'Upload company logo'}</div>
                    <div style={s.logoSub}>
                      {ALLOWED_IMAGE_LABEL} · max {formatFileSize(MAX_COMPANY_LOGO_BYTES)}
                    </div>
                  </div>
                  <input id="logo-upload" type="file" accept={IMAGE_ACCEPT} style={{ display: 'none' }} onChange={handleLogoChange} />
                </label>
                {logoError && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: 'var(--error)', marginTop: -8, marginBottom: 16 }}>
                    <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{logoError}</span>
                  </div>
                )}

                <label style={{ ...s.label, ...(isNarrow ? { fontSize: 13, marginBottom: 10 } : {}) }}>COMPANY NAME</label>
                <div
                  style={{
                    ...s.inputWrap,
                    ...(focusedInput === 'company' ? s.inputWrapFocus : {}),
                    ...(isNarrow ? { padding: '12px 14px', borderRadius: 10, marginBottom: 14 } : {}),
                  }}
                >
                  <Building2 size={16} color={focusedInput === 'company' ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                  <input 
                    style={{ ...s.input, ...(isNarrow ? { fontSize: 15 } : {}) }} 
                    placeholder="Acme Corp" 
                    value={form.companyName} 
                    onChange={set('companyName')} 
                    onFocus={() => setFocusedInput('company')}
                    onBlur={() => setFocusedInput(null)}
                    required 
                  />
                </div>

                <label style={s.label}>COMPANY SIZE</label>
                <div style={{ ...s.sizeGrid, gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, 1fr)' }}>
                  {COMPANY_SIZES.map((sz) => (
                    <button key={sz} type="button" style={s.sizeBtn(form.companySize === sz)}
                      onClick={() => setForm((f) => ({ ...f, companySize: sz }))}>
                      {sz}
                    </button>
                  ))}
                </div>

                <label style={s.label}>DEPARTMENT</label>
                <DeptDropdown
                  departments={departments}
                  value={form.department}
                  onChange={(id) => setForm((f) => ({ ...f, department: id }))}
                />

                <label style={s.label}>
                  REFERRAL CODE <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
                </label>
                <div
                  style={{
                    ...s.inputWrap,
                    ...(focusedInput === 'referral' ? s.inputWrapFocus : {}),
                    ...(isNarrow ? { padding: '12px 14px', borderRadius: 10, marginBottom: 14 } : {}),
                  }}
                >
                  <Gift size={16} color={focusedInput === 'referral' ? 'var(--accent-purple-light)' : 'var(--text-muted)'} />
                  <input
                    style={{ ...s.input, ...(isNarrow ? { fontSize: 15 } : {}) }}
                    placeholder="Enter referral code if you have one"
                    value={form.referralCode}
                    onChange={set('referralCode')}
                    onFocus={() => setFocusedInput('referral')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </div>

                <div style={{ ...s.btnRow, ...(isMobile ? { flexDirection: 'column' } : {}) }}>
                  <button 
                    style={{ ...s.btnBack, ...(isMobile ? { width: '100%' } : {}), ...(backBtnHover ? s.btnBackHover : {}) }} 
                    type="button" 
                    onClick={() => { setError(''); setStep(1); }}
                    onMouseEnter={() => setBackBtnHover(true)}
                    onMouseLeave={() => setBackBtnHover(false)}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button 
                    style={{ ...s.btn, ...(isMobile ? { width: '100%', flex: 'unset' } : {}), ...(btnHover && !loading ? s.btnHover : {}), ...(isNarrow ? { minHeight: 48, fontSize: 16 } : {}), opacity: loading ? 0.8 : 1 }} 
                    type="submit" 
                    disabled={loading}
                    onMouseEnter={() => setBtnHover(true)}
                    onMouseLeave={() => setBtnHover(false)}
                  >
                    {loading ? (
                      <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Sending…</>
                    ) : (
                      <>Send OTP <ChevronRight size={18} /></>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
          <div style={{ ...s.footer, ...(isNarrow ? { marginTop: 18, fontSize: 14 } : {}) }}>
            Already have an account? <Link to="/login" style={s.link}>Sign in</Link>
          </div>
        </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
