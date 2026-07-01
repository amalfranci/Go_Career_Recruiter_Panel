import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { sendOtp, verifyOtp, getMe } from '../api/candidateTestAuth.api.js';
import { useCandidateTestAuthStore } from '../store/candidateTestAuth.store.js';
import '../styles/candidate-test.css';

export default function CandidateTestLogin() {
  const navigate = useNavigate();
  const setAuth = useCandidateTestAuthStore((s) => s.setAuth);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendOtp(phone.trim());
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await verifyOtp(phone.trim(), otp.trim());
      const data = res.data?.data || {};
      const accessToken = data.accessToken;
      if (!accessToken) throw new Error('No token returned');
      useCandidateTestAuthStore.getState().setAuth(data, accessToken);
      const meRes = await getMe();
      const user = meRes.data?.data;
      if (user?.role && user.role !== 'candidate') {
        setError('This test login is for candidate accounts only.');
        return;
      }
      setAuth(user, accessToken);
      navigate('/candidate-test/chats', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="candidate-test-root" style={{ padding: 24, justifyContent: 'center' }}>
      <div className="candidate-test-login-card">
        <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Candidate test login</h1>
        <p style={{ fontSize: 14, color: '#a1a1aa', marginBottom: 24, lineHeight: 1.5 }}>
          Sign in with a candidate phone number to test recruiter job chat or Help &amp; Support tickets.
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, fontSize: 13 }}>
          <Link to="/candidate-test/chats" style={{ color: '#60a5fa' }}>
            Recruiter chats
          </Link>
          <span style={{ color: '#52525b' }}>·</span>
          <Link to="/candidate-test/support" style={{ color: '#60a5fa' }}>
            Support tickets
          </Link>
        </div>
        {error && (
          <p style={{ color: '#f87171', fontSize: 13, marginBottom: 12 }}>{error}</p>
        )}
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp}>
            <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Sending…' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify}>
            <label style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 6 }}>
              Enter OTP for {phone}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6-digit code"
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Verifying…' : 'Verify & open chats'}
            </button>
            <button
              type="button"
              style={{
                marginTop: 12,
                width: '100%',
                padding: 10,
                background: 'transparent',
                border: 'none',
                color: '#60a5fa',
                cursor: 'pointer',
                fontSize: 13,
              }}
              onClick={() => setStep('phone')}
            >
              Change phone number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
