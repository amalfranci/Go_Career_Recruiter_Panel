import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import Header from '../../../components/shared/Header.jsx';
import KeyValueListEditor from '../../../components/shared/KeyValueListEditor.jsx';
import offerLetterService from '../../../services/offerLetterService';
import { sanitizeKeyValueRows, getMinOfferExpiryDate } from '../../../utils/offerDefaults.js';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { offerLayout, offerForm } from '../offers.theme.js';
import { cn } from '@/lib/utils';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';
import '../styles/offers.css';

const s = {
  page: offerLayout.page,
  body: offerLayout.body,
  form: offerForm.wrap,
  section: offerForm.section,
  sectionTitle: offerForm.sectionTitle,
  grid: offerForm.grid,
  formGroup: offerForm.formGroup,
  label: offerForm.label,
  input: offerForm.input,
  textarea: offerForm.textarea,
  hint: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
  btn: (variant) => (variant === 'primary' ? offerForm.primaryBtn : offerForm.ghostBtn),
  headerBtn: offerForm.ghostBtn,
};

const formatDateForInput = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
};

export default function EditOfferLetter() {
  const isMobile = useLayoutMobile();
  const gridCols = isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);

  const [formData, setFormData] = useState({
    companyName: '',
    companyLogo: '',
    companyAddress: '',
    companyWebsite: '',
    candidateName: '',
    candidateEmail: '',
    candidateAddress: '',
    jobTitle: '',
    introMessage: '',
    extroMessage: '',
    positionDetails: [],
    compensation: [],
    benefitsAndPerks: [],
    signingAuthorityName: '',
    signingAuthorityDesignation: '',
    signingAuthoritySignature: '',
    expiryDate: '',
  });

  useEffect(() => {
    fetchOfferLetterData();
  }, [id]);

  const fetchOfferLetterData = async () => {
    try {
      setFetchingData(true);
      const response = await offerLetterService.getOfferLetterById(id);
      const offer = response.data;

      setFormData({
        companyName: offer.companyName || '',
        companyLogo: offer.companyLogo || '',
        companyAddress: offer.companyAddress || '',
        companyWebsite: offer.companyWebsite || '',
        candidateName: offer.candidateName || '',
        candidateEmail: offer.candidateEmail || '',
        candidateAddress: offer.candidateAddress || '',
        jobTitle: offer.jobTitle || '',
        introMessage: offer.introMessage || '',
        extroMessage: offer.extroMessage || '',
        positionDetails: offer.positionDetails?.length ? offer.positionDetails : [{ key: 'Position', value: offer.jobTitle || '' }],
        compensation: offer.compensation?.length ? offer.compensation : [{ key: 'Base Salary', value: '' }],
        benefitsAndPerks: offer.benefitsAndPerks?.length ? offer.benefitsAndPerks : [],
        signingAuthorityName: offer.signingAuthorityName || '',
        signingAuthorityDesignation: offer.signingAuthorityDesignation || '',
        signingAuthoritySignature: offer.signingAuthoritySignature || '',
        expiryDate: formatDateForInput(offer.expiryDate),
      });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to fetch offer letter');
      navigate('/offers');
    } finally {
      setFetchingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.introMessage?.trim() || formData.introMessage.trim().length < 10) {
      alert('Intro message must be at least 10 characters.');
      return;
    }

    const positionDetails = sanitizeKeyValueRows(formData.positionDetails);
    const compensation = sanitizeKeyValueRows(formData.compensation);
    const benefitsAndPerks = sanitizeKeyValueRows(formData.benefitsAndPerks);

    if (!positionDetails.length || !compensation.length) {
      alert('Position details and compensation each need at least one row.');
      return;
    }

    setLoading(true);
    try {
      await offerLetterService.updateOfferLetter(id, {
        companyName: formData.companyName,
        companyLogo: formData.companyLogo || undefined,
        companyAddress: formData.companyAddress || undefined,
        companyWebsite: formData.companyWebsite || undefined,
        candidateName: formData.candidateName,
        candidateEmail: formData.candidateEmail,
        candidateAddress: formData.candidateAddress || undefined,
        jobTitle: formData.jobTitle,
        introMessage: formData.introMessage.trim(),
        extroMessage: formData.extroMessage?.trim() || undefined,
        positionDetails,
        compensation,
        benefitsAndPerks,
        expiryDate: formData.expiryDate || undefined,
        signingAuthorityName: formData.signingAuthorityName,
        signingAuthorityDesignation: formData.signingAuthorityDesignation,
        signingAuthoritySignature: formData.signingAuthoritySignature || undefined,
      });
      queryClient.invalidateQueries(['offers']);
      queryClient.invalidateQueries(['offer', id]);
      navigate(`/offers/${id}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update offer letter');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className={cn(s.page, 'offers-page')}>
        <Header title="Edit offer letter" showSearch={false} />
        <div className={s.body(isMobile)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading offer letter...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(s.page, 'offers-page')}>
      <Header
        title="Edit offer letter"
        subtitle="Update compensation, messaging, and signing details"
        showSearch={false}
        actions={
          <button type="button" style={s.headerBtn} onClick={() => navigate(`/offers/${id}`)}>
            <ArrowLeft size={14} /> Back
          </button>
        }
      />

      <div className={s.body(isMobile)}>
        <form onSubmit={handleSubmit} style={{ ...s.form, position: 'relative' }}>
          <FormSavingOverlay show={loading} label="Updating offer letter…" />
          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Company</div>
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Company name *</label>
                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} style={s.input} required />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Logo URL</label>
                <input type="url" name="companyLogo" value={formData.companyLogo} onChange={handleChange} style={s.input} />
              </div>
            </div>
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Candidate</div>
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Name *</label>
                <input type="text" name="candidateName" value={formData.candidateName} onChange={handleChange} style={s.input} required />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Email</label>
                <input type="email" name="candidateEmail" value={formData.candidateEmail} onChange={handleChange} style={s.input} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Job title (subject) *</label>
                <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} style={s.input} required />
              </div>
            </div>
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Intro message</div>
            <p style={s.hint}>Opening paragraph — role, company, and skills.</p>
            <textarea name="introMessage" value={formData.introMessage} onChange={handleChange} style={s.textarea} rows={6} required />
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Position details</div>
            <KeyValueListEditor
              items={formData.positionDetails}
              onChange={(positionDetails) => setFormData((f) => ({ ...f, positionDetails }))}
            />
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Compensation</div>
            <KeyValueListEditor
              items={formData.compensation}
              onChange={(compensation) => setFormData((f) => ({ ...f, compensation }))}
            />
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Benefits & perks</div>
            <KeyValueListEditor
              items={formData.benefitsAndPerks}
              onChange={(benefitsAndPerks) => setFormData((f) => ({ ...f, benefitsAndPerks }))}
            />
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Closing</div>
            <p style={s.hint}>Final paragraph before sign-off.</p>
            <textarea name="extroMessage" value={formData.extroMessage} onChange={handleChange} style={s.textarea} rows={4} />
            <div style={{ ...s.formGroup, marginTop: 16 }}>
              <label style={s.label}>Offer expiry date</label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                style={s.input}
                min={getMinOfferExpiryDate()}
              />
            </div>
          </div>

          <div className="offers-form-section" style={s.section}>
            <div style={s.sectionTitle}>Signing authority</div>
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Name</label>
                <input type="text" name="signingAuthorityName" value={formData.signingAuthorityName} onChange={handleChange} style={s.input} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Designation</label>
                <input type="text" name="signingAuthorityDesignation" value={formData.signingAuthorityDesignation} onChange={handleChange} style={s.input} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Signature URL</label>
                <input type="url" name="signingAuthoritySignature" value={formData.signingAuthoritySignature} onChange={handleChange} style={s.input} />
              </div>
            </div>
          </div>

          <div style={s.actions}>
            <button type="button" style={s.btn('default')} onClick={() => navigate(`/offers/${id}`)}>Cancel</button>
            <button type="submit" style={s.btn('primary')} disabled={loading}>
              {loading ? <SaveSpinner size={16} /> : <Save size={16} />}
              {loading ? 'Updating...' : 'Update offer letter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
