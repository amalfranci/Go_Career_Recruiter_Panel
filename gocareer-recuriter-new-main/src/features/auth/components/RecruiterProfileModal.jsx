import { useState } from 'react';
import { X, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { updateRecruiterProfile, getMe } from '../api/auth.api.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import {
  IMAGE_ACCEPT,
  ALLOWED_IMAGE_LABEL,
  MAX_COMPANY_LOGO_BYTES,
  formatFileSize,
  validateCompanyLogoFile,
} from '../../../utils/imageUpload.validation.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 },
  modal: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, width: 'min(480px, 100%)', maxHeight: '90vh', overflowY: 'auto', padding: '24px', boxShadow: 'var(--shadow-lg)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' },
  closeBtn: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 6, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 7, display: 'block' },
  input: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box' },
  sizeGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 },
  sizeBtn: (a) => ({ padding: '9px 4px', borderRadius: 8, textAlign: 'center', fontSize: 12, fontWeight: 600, cursor: 'pointer', border: a ? '1px solid #7c3aed' : '1px solid rgba(124,58,237,0.2)', background: a ? 'rgba(124,58,237,0.2)' : 'var(--bg-secondary)', color: a ? '#a78bfa' : 'var(--text-secondary)' }),
  logoUpload: { display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-secondary)', border: '1px dashed rgba(124,58,237,0.35)', borderRadius: 10, padding: '14px', marginBottom: 16, cursor: 'pointer' },
  logoPreview: { width: 44, height: 44, borderRadius: 10, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' },
  error: { display: 'flex', alignItems: 'center', gap: 8, background: 'var(--error-bg)', border: '1px solid rgba(220,38,38,0.28)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--error)' },
  fieldError: { display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: 'var(--error)', marginTop: -8, marginBottom: 16, lineHeight: 1.4 },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 20, marginTop: 8 },
  cancelBtn: { padding: '10px 24px', borderRadius: 10, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, border: 'none', background: 'var(--accent-purple)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
};

export default function RecruiterProfileModal({ onClose }) {
  const narrowGrid = useMediaQuery('(max-width: 420px)');
  const { user, accessToken, setAuth } = useAuthStore();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(user?.companyLogo || null);
  const [error, setError] = useState('');
  const [logoError, setLogoError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    companyName: user?.companyName || '',
    companySize: user?.companySize || '',
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = validateCompanyLogoFile(file);
    if (!result.valid) {
      setLogoError(result.message);
      return;
    }

    setLogoError('');
    setError('');
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLogoError('');

    if (logoFile) {
      const logoResult = validateCompanyLogoFile(logoFile);
      if (!logoResult.valid) {
        setLogoError(logoResult.message);
        return;
      }
    }

    setLoading(true);
    try {
      const fd = new FormData();
      if (form.name) fd.append('name', form.name);
      if (form.companyName) fd.append('companyName', form.companyName);
      if (form.companySize) fd.append('companySize', form.companySize);
      if (logoFile) fd.append('companyLogo', logoFile);

      await updateRecruiterProfile(fd);

      // Refresh store with latest profile
      const meRes = await getMe();
      setAuth(meRes.data.data, accessToken);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.overlay}>
      <div style={{ ...s.modal, position: 'relative' }}>
        <FormSavingOverlay show={loading} label="Saving profile…" />
        <div style={s.header}>
          <span style={s.title}>Edit Profile</span>
          <button style={s.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        {error && <div style={s.error}><AlertCircle size={15} /> {error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={s.label}>COMPANY LOGO</label>
          <label
            style={{
              ...s.logoUpload,
              border: logoError ? '1px dashed rgba(220,38,38,0.55)' : s.logoUpload.border,
            }}
            htmlFor="profile-logo"
          >
            <div style={s.logoPreview}>
              {logoPreview
                ? <img src={logoPreview} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                : <Upload size={18} color="var(--accent-purple-light)" />}
            </div>
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{logoPreview ? 'Change logo' : 'Upload logo'}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                {ALLOWED_IMAGE_LABEL} · max {formatFileSize(MAX_COMPANY_LOGO_BYTES)}
              </div>
            </div>
            <input id="profile-logo" type="file" accept={IMAGE_ACCEPT} style={{ display: 'none' }} onChange={handleLogoChange} />
          </label>
          {logoError && (
            <div style={s.fieldError}>
              <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{logoError}</span>
            </div>
          )}

          <label style={s.label}>YOUR NAME</label>
          <input style={s.input} placeholder="Priya Sharma" value={form.name} onChange={set('name')} />

          <label style={s.label}>COMPANY NAME</label>
          <input style={s.input} placeholder="Acme Corp" value={form.companyName} onChange={set('companyName')} />

          <label style={s.label}>COMPANY SIZE</label>
          <div style={{ ...s.sizeGrid, gridTemplateColumns: narrowGrid ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, 1fr)' }}>
            {COMPANY_SIZES.map((sz) => (
              <button key={sz} type="button" style={s.sizeBtn(form.companySize === sz)}
                onClick={() => setForm((f) => ({ ...f, companySize: sz }))}>
                {sz}
              </button>
            ))}
          </div>

          <div style={s.footer}>
            <button style={s.cancelBtn} type="button" onClick={onClose}>Cancel</button>
            <button style={s.saveBtn} type="submit" disabled={loading}>
              {loading ? <SaveSpinner size={15} /> : <CheckCircle size={15} />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
