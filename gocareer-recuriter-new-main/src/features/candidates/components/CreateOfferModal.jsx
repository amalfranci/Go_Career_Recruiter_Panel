import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import KeyValueListEditor from '../../../components/shared/KeyValueListEditor.jsx';
import offerLetterService from '../../../services/offerLetterService.js';
import {
  buildOfferDefaultsFromApplication,
  resolveRecruiterCompany,
  sanitizeKeyValueRows,
  getMinOfferExpiryDate,
} from '../../../utils/offerDefaults.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import { getMe } from '../../auth/api/auth.api.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const overlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.65)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: 16,
};
const modal = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  width: '100%',
  maxWidth: 640,
  maxHeight: '90vh',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};
const header = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 20px',
  borderBottom: '1px solid var(--border)',
};
const body = { flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 20 };
const sectionTitle = { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 };
const input = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  fontSize: 14,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};
const textarea = {
  ...input,
  minHeight: 100,
  resize: 'vertical',
  lineHeight: 1.5,
};
const hint = { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 };
const footer = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  padding: '14px 20px',
  borderTop: '1px solid var(--border)',
};
const btn = (primary) => ({
  padding: '10px 18px',
  borderRadius: 10,
  border: primary ? 'none' : '1px solid var(--border)',
  background: primary ? 'var(--accent-purple)' : 'var(--bg-card)',
  color: primary ? '#fff' : 'var(--text-primary)',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
});

export default function CreateOfferModal({ application, targetStageName, onClose, onCreated }) {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => buildOfferDefaultsFromApplication(application, user));

  useEffect(() => {
    setForm(buildOfferDefaultsFromApplication(application, user));
  }, [application, user]);

  useEffect(() => {
    let cancelled = false;

    const hydrateRecruiterProfile = async () => {
      try {
        const meRes = await getMe();
        if (cancelled) return;
        const profile = meRes.data?.data;
        if (!profile) return;

        setAuth(profile, accessToken);
        setForm((prev) => {
          const merged = buildOfferDefaultsFromApplication(application, profile);
          return {
            ...merged,
            ...prev,
            companyName: prev.companyName || profile.companyName || merged.companyName || '',
            companyLogo: prev.companyLogo || profile.companyLogo || merged.companyLogo || '',
          };
        });
      } catch {
        // Keep existing auth/form values if refresh fails.
      }
    };

    hydrateRecruiterProfile();
    return () => {
      cancelled = true;
    };
  }, [application?._id, accessToken, setAuth]);

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.introMessage?.trim() || form.introMessage.trim().length < 10) {
      setError('Intro message must be at least 10 characters (include role and key skills).');
      return;
    }

    const positionDetails = sanitizeKeyValueRows(form.positionDetails);
    const compensation = sanitizeKeyValueRows(form.compensation);
    const benefitsAndPerks = sanitizeKeyValueRows(form.benefitsAndPerks);

    if (!positionDetails.length) {
      setError('Add at least one position detail (field name + value).');
      return;
    }
    if (!compensation.length) {
      setError('Add at least one compensation row.');
      return;
    }

    const companyName = resolveRecruiterCompany(
      { ...user, companyName: form.companyName },
      application,
    );
    if (!companyName) {
      setError('Company name is missing. Add it under Settings → Company Profile, then try again.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        applicationId: application._id,
        moveToFinalStage: true,
        companyName,
        companyLogo: form.companyLogo || undefined,
        candidateName: form.candidateName,
        candidateEmail: form.candidateEmail,
        jobTitle: form.jobTitle,
        introMessage: form.introMessage.trim(),
        extroMessage: form.extroMessage?.trim() || undefined,
        positionDetails,
        compensation,
        benefitsAndPerks,
        expiryDate: form.expiryDate || undefined,
        signingAuthorityName: form.signingAuthorityName,
        signingAuthorityDesignation: form.signingAuthorityDesignation,
      };

      const res = await offerLetterService.createOfferLetter(payload);
      onCreated?.(res.data, targetStageName);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create offer letter');
    } finally {
      setLoading(false);
    }
  };

  const candidateName = application.candidateId?.name || 'Candidate';

  return (
    <div style={overlay}>
      <div style={{ ...modal, position: 'relative' }}>
        <FormSavingOverlay show={loading} label="Creating offer…" />
        <div style={header}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>
              Create offer letter
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {candidateName} → {targetStageName}
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
          <div style={body}>
            {error && (
              <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 13 }}>
                {error}
              </div>
            )}

            <div>
              <div style={sectionTitle}>Intro message</div>
              <p style={hint}>
                Opening paragraph for the offer — include the role, company, and relevant skills.
              </p>
              <textarea
                style={textarea}
                value={form.introMessage}
                onChange={set('introMessage')}
                required
                rows={5}
              />
            </div>

            <div>
              <div style={sectionTitle}>Position details</div>
              <KeyValueListEditor
                items={form.positionDetails}
                onChange={(positionDetails) => setForm((f) => ({ ...f, positionDetails }))}
                keyPlaceholder="e.g. Department"
                valuePlaceholder="e.g. Product & Design"
                hint="Add any fields — name and value are free text."
              />
            </div>

            <div>
              <div style={sectionTitle}>Compensation</div>
              <KeyValueListEditor
                items={form.compensation}
                onChange={(compensation) => setForm((f) => ({ ...f, compensation }))}
                keyPlaceholder="e.g. Base Salary"
                valuePlaceholder="e.g. Rs 45,00,000 / annum"
              />
            </div>

            <div>
              <div style={sectionTitle}>Benefits & perks</div>
              <KeyValueListEditor
                items={form.benefitsAndPerks}
                onChange={(benefitsAndPerks) => setForm((f) => ({ ...f, benefitsAndPerks }))}
                keyPlaceholder="e.g. Health Insurance"
                valuePlaceholder="e.g. Included"
              />
            </div>

            <div>
              <div style={sectionTitle}>Closing message</div>
              <p style={hint}>Final paragraph before the sign-off and acceptance deadline.</p>
              <textarea
                style={textarea}
                value={form.extroMessage}
                onChange={set('extroMessage')}
                rows={4}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Accept by</label>
                <input
                  type="date"
                  style={input}
                  value={form.expiryDate}
                  onChange={set('expiryDate')}
                  min={getMinOfferExpiryDate()}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sign-off name</label>
                <input style={input} value={form.signingAuthorityName} onChange={set('signingAuthorityName')} />
              </div>
            </div>
          </div>

          <div style={footer}>
            <button type="button" onClick={onClose} style={btn(false)} disabled={loading}>
              Cancel
            </button>
            <button type="submit" style={btn(true)} disabled={loading}>
              {loading ? <SaveSpinner size={15} /> : null}
              {loading ? 'Creating…' : 'Create offer & move to offered'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
