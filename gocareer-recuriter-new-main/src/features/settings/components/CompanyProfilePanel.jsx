import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, ImagePlus, Trash2, Upload } from 'lucide-react';
import { getMe, getRecruiterVerificationStatus, updateRecruiterProfile } from '../../auth/api/auth.api.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import {
  IMAGE_ACCEPT,
  MAX_COMPANY_PHOTOS,
  ALLOWED_IMAGE_LABEL,
  MAX_COMPANY_LOGO_BYTES,
  MAX_COMPANY_PHOTO_BYTES,
  formatFileSize,
  validateCompanyLogoFile,
  validateCompanyPhotoFile,
  validateCompanyPhotosSelection,
  validateProfileUploadTotalSize,
} from '../../../utils/imageUpload.validation.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const s = {
  section: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 'clamp(16px, 4vw, 24px)',
    marginBottom: 24,
  },
  title: { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 },
  desc: { fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 7, display: 'block' },
  input: {
    width: '100%',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '10px 14px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    marginBottom: 16,
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    minHeight: 120,
    resize: 'vertical',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '12px 14px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    marginBottom: 16,
    boxSizing: 'border-box',
    lineHeight: 1.5,
  },
  sizeGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 },
  sizeBtn: (active) => ({
    padding: '9px 4px',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    border: active ? '1px solid #7c3aed' : '1px solid rgba(124,58,237,0.2)',
    background: active ? 'rgba(124,58,237,0.2)' : 'var(--bg-secondary)',
    color: active ? '#a78bfa' : 'var(--text-secondary)',
  }),
  logoPreview: {
    width: 56,
    height: 56,
    borderRadius: 10,
    background: 'rgba(124,58,237,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  photoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 12, marginBottom: 16 },
  photoCard: {
    position: 'relative',
    aspectRatio: '1',
    borderRadius: 10,
    overflow: 'hidden',
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
  },
  photoImg: { width: '100%', height: '100%', objectFit: 'cover' },
  photoRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    border: 'none',
    borderRadius: 8,
    background: 'rgba(0,0,0,0.65)',
    color: '#fff',
    padding: 4,
    cursor: 'pointer',
    display: 'flex',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--error-bg)',
    border: '1px solid rgba(220,38,38,0.28)',
    borderRadius: 10,
    padding: '10px 14px',
    marginBottom: 16,
    fontSize: 13,
    color: 'var(--error)',
  },
  saveBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 24px',
    borderRadius: 10,
    border: 'none',
    background: 'var(--accent-purple)',
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  hint: { fontSize: 12, color: 'var(--text-muted)', marginTop: -8, marginBottom: 16 },
  fieldError: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 6,
    fontSize: 12,
    color: 'var(--error)',
    marginTop: -10,
    marginBottom: 16,
    lineHeight: 1.4,
  },
  uploadBox: (hasError) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'var(--bg-secondary)',
    border: hasError ? '1px dashed rgba(220,38,38,0.55)' : '1px dashed rgba(124,58,237,0.35)',
    borderRadius: 10,
    padding: '14px',
    marginBottom: 8,
    cursor: 'pointer',
  }),
  addPhotoBox: (hasError) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    border: hasError ? '1px dashed rgba(220,38,38,0.55)' : '1px dashed rgba(124,58,237,0.35)',
    borderRadius: 10,
    padding: '14px',
    marginBottom: 8,
    cursor: 'pointer',
    color: 'var(--text-secondary)',
    fontSize: 13,
  }),
};

const profileToForm = (profile, verificationWebsite = '') => ({
  name: profile?.name || '',
  companyName: profile?.companyName || '',
  companySize: profile?.companySize || '',
  companyDescription: profile?.companyDescription || '',
  companyWebsite: profile?.companyWebsite || verificationWebsite || '',
  social: {
    linkedin: profile?.socialLinks?.linkedin || '',
    instagram: profile?.socialLinks?.instagram || '',
    facebook: profile?.socialLinks?.facebook || '',
    twitter: profile?.socialLinks?.twitter || '',
    youtube: profile?.socialLinks?.youtube || '',
  },
});

export default function CompanyProfilePanel({ onToast }) {
  const narrowGrid = useMediaQuery('(max-width: 420px)');
  const { user, accessToken, setAuth } = useAuthStore();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [removedPhotos, setRemovedPhotos] = useState([]);
  const [newPhotoFiles, setNewPhotoFiles] = useState([]);
  const [newPhotoPreviews, setNewPhotoPreviews] = useState([]);
  const [error, setError] = useState('');
  const [logoError, setLogoError] = useState('');
  const [photosError, setPhotosError] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [form, setForm] = useState(() => profileToForm(user));

  const applyProfile = (profile, verificationWebsite = '') => {
    setLogoPreview(profile?.companyLogo || null);
    setExistingPhotos(Array.isArray(profile?.companyPhotos) ? profile.companyPhotos : []);
    setRemovedPhotos([]);
    setNewPhotoFiles([]);
    setNewPhotoPreviews([]);
    setLogoFile(null);
    setLogoError('');
    setPhotosError('');
    setForm(profileToForm(profile, verificationWebsite));
  };

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setProfileLoading(true);
      setError('');
      try {
        const [meRes, verificationRes] = await Promise.all([
          getMe(),
          getRecruiterVerificationStatus().catch(() => null),
        ]);
        if (cancelled) return;

        const profile = meRes.data?.data;
        if (!profile) throw new Error('Profile not found');

        const verificationWebsite = verificationRes?.data?.data?.companyWebsite || '';

        applyProfile(profile, verificationWebsite);
        setAuth(profile, accessToken);
      } catch (err) {
        if (cancelled) return;
        if (user) applyProfile(user);
        setError(err.response?.data?.message || 'Could not load company profile.');
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPhotos = useMemo(
    () => existingPhotos.length + newPhotoFiles.length,
    [existingPhotos.length, newPhotoFiles.length],
  );

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setSocial = (key) => (e) =>
    setForm((f) => ({ ...f, social: { ...f.social, [key]: e.target.value } }));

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

  const handlePhotosChange = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const result = validateCompanyPhotosSelection(files, {
      existingCount: existingPhotos.length,
      currentNewCount: newPhotoFiles.length,
      maxPhotos: MAX_COMPANY_PHOTOS,
    });

    if (!result.valid) {
      setPhotosError(result.message);
      return;
    }

    const previews = result.accepted.map((file) => URL.createObjectURL(file));
    setPhotosError(result.warning || '');
    setError('');
    setNewPhotoFiles((prev) => [...prev, ...result.accepted]);
    setNewPhotoPreviews((prev) => [...prev, ...previews]);
  };

  const removeExistingPhoto = (url) => {
    setExistingPhotos((prev) => prev.filter((p) => p !== url));
    setRemovedPhotos((prev) => [...prev, url]);
  };

  const removeNewPhoto = (index) => {
    setNewPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
    setPhotosError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLogoError('');
    setPhotosError('');

    if (logoFile) {
      const logoResult = validateCompanyLogoFile(logoFile);
      if (!logoResult.valid) {
        setLogoError(logoResult.message);
        return;
      }
    }

    for (const file of newPhotoFiles) {
      const photoResult = validateCompanyPhotoFile(file);
      if (!photoResult.valid) {
        setPhotosError(photoResult.message);
        return;
      }
    }

    const uploadFiles = [logoFile, ...newPhotoFiles].filter(Boolean);
    const totalResult = validateProfileUploadTotalSize(uploadFiles);
    if (!totalResult.valid) {
      setPhotosError(totalResult.message);
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      if (form.name) fd.append('name', form.name.trim());
      if (form.companyName) fd.append('companyName', form.companyName.trim());
      if (form.companySize) fd.append('companySize', form.companySize);
      fd.append('companyDescription', form.companyDescription.trim());
      fd.append('companyWebsite', form.companyWebsite.trim());
      fd.append('socialLinkedin', form.social.linkedin.trim());
      fd.append('socialInstagram', form.social.instagram.trim());
      fd.append('socialFacebook', form.social.facebook.trim());
      fd.append('socialTwitter', form.social.twitter.trim());
      fd.append('socialYoutube', form.social.youtube.trim());
      if (removedPhotos.length) fd.append('removeCompanyPhotos', JSON.stringify(removedPhotos));
      if (logoFile) fd.append('companyLogo', logoFile);
      newPhotoFiles.forEach((file) => fd.append('companyPhotos', file));

      await updateRecruiterProfile(fd);
      const meRes = await getMe();
      setAuth(meRes.data.data, accessToken);
      onToast?.('success', 'Company profile saved.');
      setLogoFile(null);
      setNewPhotoFiles([]);
      setNewPhotoPreviews([]);
      setRemovedPhotos([]);
      setExistingPhotos(meRes.data.data?.companyPhotos || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save company profile.';
      setError(msg);
      onToast?.('error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div style={s.section}>
        <div style={s.title}>Company Profile</div>
        <div style={s.desc}>Loading your company details…</div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
      <FormSavingOverlay show={loading} label="Saving company profile…" />
      <div style={s.section}>
        <div style={s.title}>Company Profile</div>
        <div style={s.desc}>
          This information is shown to candidates on the mobile app when they view your company page.
        </div>

        {error && (
          <div style={s.error}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <label style={s.label}>COMPANY LOGO</label>
        <label style={s.uploadBox(!!logoError)} htmlFor="company-profile-logo">
          <div style={s.logoPreview}>
            {logoPreview ? (
              <img src={logoPreview} alt="Company logo" style={s.photoImg} />
            ) : (
              <Upload size={20} color="var(--accent-purple-light)" />
            )}
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {logoPreview ? 'Change logo' : 'Upload logo'}
            </div>
            <div style={{ ...s.hint, marginBottom: 0, marginTop: 4 }}>
              {ALLOWED_IMAGE_LABEL} · max {formatFileSize(MAX_COMPANY_LOGO_BYTES)}
            </div>
          </div>
          <input id="company-profile-logo" type="file" accept={IMAGE_ACCEPT} hidden onChange={handleLogoChange} />
        </label>
        {logoError && (
          <div style={s.fieldError}>
            <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{logoError}</span>
          </div>
        )}

        <label style={s.label}>YOUR NAME</label>
        <input style={s.input} value={form.name} onChange={set('name')} placeholder="Recruiter name" />

        <label style={s.label}>COMPANY NAME</label>
        <input style={s.input} value={form.companyName} onChange={set('companyName')} placeholder="Acme Corp" />

        <label style={s.label}>COMPANY SIZE</label>
        <div style={{ ...s.sizeGrid, gridTemplateColumns: narrowGrid ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, 1fr)' }}>
          {COMPANY_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              style={s.sizeBtn(form.companySize === sz)}
              onClick={() => setForm((f) => ({ ...f, companySize: sz }))}
            >
              {sz}
            </button>
          ))}
        </div>

        <label style={s.label}>COMPANY DESCRIPTION</label>
        <textarea
          style={s.textarea}
          value={form.companyDescription}
          onChange={set('companyDescription')}
          placeholder="Tell candidates about your company culture, mission, and what makes you unique..."
          maxLength={2000}
        />
        <div style={s.hint}>{form.companyDescription.length}/2000 characters</div>

        <label style={s.label}>COMPANY WEBSITE</label>
        <input
          style={s.input}
          value={form.companyWebsite}
          onChange={set('companyWebsite')}
          placeholder="https://www.example.com"
        />

        <label style={s.label}>COMPANY PHOTOS</label>
        <div style={{ ...s.hint, marginTop: 0, marginBottom: 12 }}>
          {ALLOWED_IMAGE_LABEL} · max {formatFileSize(MAX_COMPANY_PHOTO_BYTES)} each · up to {MAX_COMPANY_PHOTOS} photos
        </div>
        <div style={s.photoGrid}>
          {existingPhotos.map((url) => (
            <div key={url} style={s.photoCard}>
              <img src={url} alt="Company" style={s.photoImg} />
              <button type="button" style={s.photoRemove} onClick={() => removeExistingPhoto(url)} aria-label="Remove photo">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {newPhotoPreviews.map((url, index) => (
            <div key={url} style={s.photoCard}>
              <img src={url} alt="New upload" style={s.photoImg} />
              <button type="button" style={s.photoRemove} onClick={() => removeNewPhoto(index)} aria-label="Remove photo">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        {totalPhotos < MAX_COMPANY_PHOTOS && (
          <label style={s.addPhotoBox(!!photosError)} htmlFor="company-profile-photos">
            <ImagePlus size={18} />
            Add photos ({totalPhotos}/{MAX_COMPANY_PHOTOS})
            <input
              id="company-profile-photos"
              type="file"
              accept={IMAGE_ACCEPT}
              multiple
              hidden
              onChange={handlePhotosChange}
            />
          </label>
        )}
        {photosError && (
          <div style={s.fieldError}>
            <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{photosError}</span>
          </div>
        )}

        <label style={s.label}>SOCIAL MEDIA LINKS</label>
        <input style={s.input} value={form.social.linkedin} onChange={setSocial('linkedin')} placeholder="LinkedIn URL" />
        <input style={s.input} value={form.social.instagram} onChange={setSocial('instagram')} placeholder="Instagram URL" />
        <input style={s.input} value={form.social.facebook} onChange={setSocial('facebook')} placeholder="Facebook URL" />
        <input style={s.input} value={form.social.twitter} onChange={setSocial('twitter')} placeholder="X (Twitter) URL" />
        <input style={s.input} value={form.social.youtube} onChange={setSocial('youtube')} placeholder="YouTube URL" />

        <button type="submit" style={s.saveBtn} disabled={loading}>
          {loading ? <SaveSpinner size={16} /> : <CheckCircle size={16} />}
          {loading ? 'Saving...' : 'Save Company Profile'}
        </button>
      </div>
    </form>
  );
}
