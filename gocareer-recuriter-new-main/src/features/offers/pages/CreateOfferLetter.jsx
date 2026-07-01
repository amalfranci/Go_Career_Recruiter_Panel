import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Search,
  Check,
  ChevronRight,
  ClipboardList,
  Building2,
  User,
  Mail,
  Briefcase,
  IndianRupee,
  Gift,
  FileText,
  PenLine,
  Upload,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import offerLetterService from '../../../services/offerLetterService';
import apiClient from '../../../services/apiClient';
import { getMe } from '../../auth/api/auth.api.js';
import { resolveRecruiterCompany, getMinOfferExpiryDate } from '../../../utils/offerDefaults.js';
import { useLayoutMobile } from '../../../hooks/useMediaQuery.js';
import { useAuthStore } from '../../../app/store/auth.store.js';
import KeyValueListEditor from '../../../components/shared/KeyValueListEditor.jsx';
import { buildOfferDefaultsFromApplication, sanitizeKeyValueRows } from '../../../utils/offerDefaults.js';
import { offerLayout, offerForm } from '../offers.theme.js';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';
import '../styles/offers.css';

const WIZARD_STEPS = [
  { id: 0, title: 'Application', description: 'Link a shortlisted candidate or start from scratch.', Icon: ClipboardList },
  { id: 1, title: 'Company', description: 'Your organization details on the offer letter.', Icon: Building2 },
  { id: 2, title: 'Candidate', description: 'Who is receiving this offer.', Icon: User },
  { id: 3, title: 'Intro', description: 'Opening paragraph for the letter.', Icon: Mail },
  { id: 4, title: 'Position', description: 'Role title and structured position fields.', Icon: Briefcase },
  { id: 5, title: 'Compensation', description: 'Salary and pay components.', Icon: IndianRupee },
  { id: 6, title: 'Benefits', description: 'Perks and additional benefits.', Icon: Gift },
  { id: 7, title: 'Closing', description: 'Sign-off message and acceptance deadline.', Icon: FileText },
  { id: 8, title: 'Signature', description: 'Authorized signatory and signature image.', Icon: PenLine },
];

const s = {
  page: offerLayout.page,
  section: offerForm.section,
  grid: offerForm.grid,
  formGroup: offerForm.formGroup,
  label: offerForm.label,
  input: offerForm.input,
  textarea: offerForm.textarea,
  addBtn: {
    padding: '10px 20px', borderRadius: 10, border: 'none',
    background: 'var(--accent-purple)', color: '#fff', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', whiteSpace: 'nowrap',
  },
  removeBtn: {
    background: 'none', border: 'none', color: 'var(--accent-purple-light)',
    fontSize: 16, cursor: 'pointer', padding: 0, lineHeight: 1,
  },
};

export default function CreateOfferLetter() {
  const isMobile = useLayoutMobile();
  const gridCols = isMobile ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [searchParams] = useSearchParams();
  const applicationId = searchParams.get('applicationId');
  const [loading, setLoading] = useState(false);
  const [benefitInput, setBenefitInput] = useState('');
  
  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(0);
  
  // Application search
  const [applications, setApplications] = useState([]);
  const [showApplicationDropdown, setShowApplicationDropdown] = useState(false);
  const [applicationSearch, setApplicationSearch] = useState('');
  
  // File uploads
  const [signatureFile, setSignatureFile] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);
  const [uploadingSignature, setUploadingSignature] = useState(false);

  const steps = WIZARD_STEPS;

  const [formData, setFormData] = useState({
    applicationId: applicationId || '',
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
    positionDetails: [
      { key: 'Position', value: '' },
      { key: 'Department', value: '' },
    ],
    compensation: [{ key: 'Base Salary', value: '' }],
    benefitsAndPerks: [
      { key: 'Health Insurance', value: 'Included' },
    ],
    signingAuthorityName: '',
    signingAuthorityDesignation: '',
    signingAuthoritySignature: '',
    expiryDate: '',
  });

  const applyRecruiterCompanyFields = (recruiterData) => {
    if (!recruiterData) return;
    setFormData((prev) => ({
      ...prev,
      companyName: prev.companyName || recruiterData.companyName || '',
      companyLogo: prev.companyLogo || recruiterData.companyLogo || '',
    }));
  };

  // Seed company fields from auth store, then refresh from /auth/me
  useEffect(() => {
    applyRecruiterCompanyFields(user);
  }, [user]);

  useEffect(() => {
    const fetchRecruiterProfile = async () => {
      try {
        const response = await apiClient.get('/auth/me');
        applyRecruiterCompanyFields(response.data.data);
      } catch (error) {
        console.error('Failed to fetch recruiter profile:', error);
      }
    };

    fetchRecruiterProfile();
  }, []);

  // Fetch applications for dropdown
  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    if (applicationId) {
      fetchApplicationDetails(applicationId);
    }
  }, [applicationId]);

  const fetchApplications = async () => {
    try {
      console.log('Fetching applications from /applications endpoint...');
      const response = await apiClient.get('/applications', {
        params: { limit: 200 }
      });
      console.log('Applications response:', response.data);
      
      const apps = response.data.data.applications || [];
      console.log(`Total applications fetched: ${apps.length}`);
      
      if (apps.length > 0) {
        console.log('Sample application:', apps[0]);
        console.log('Available stages:', [...new Set(apps.map(a => a.currentStage))]);
      }
      
      // Filter for applications in eligible stages (not rejected or in early stages)
      // Common stages: Applied, Screening, Shortlisted, Interviewed, Selected, Offer, Hired, Rejected
      const eligibleApps = apps.filter(app => {
        const stage = app.currentStage?.toLowerCase() || '';
        // Include applications in advanced stages (shortlisted onwards)
        return ['shortlisted', 'interviewed', 'selected', 'offer', 'final round'].some(s => stage.includes(s));
      });
      
      console.log(`Eligible applications after filtering: ${eligibleApps.length}`);
      setApplications(eligibleApps);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      console.error('Error details:', error.response?.data);
      setApplications([]);
    }
  };

  const fetchApplicationDetails = async (appId) => {
    if (!appId) return;
    
    try {
      const response = await apiClient.get(`/applications/${appId}`);
      const payload = response.data.data || {};
      const application = payload.application || payload;
      const candidate = payload.candidate || application.candidateId || {};
      const app = {
        ...application,
        candidateId: candidate._id ? candidate : application.candidateId,
      };
      const defaults = buildOfferDefaultsFromApplication(app, user);

      const job = app.jobId || {};
      
      // Auto-fill candidate and job fields (keep company details from recruiter profile)
      setFormData((prev) => ({
        ...prev,
        ...defaults,
        applicationId: app._id,
        
        // Keep company details from recruiter profile (don't override with empty)
        companyName: prev.companyName || user?.companyName || defaults.companyName || '',
        companyLogo: prev.companyLogo || user?.companyLogo || defaults.companyLogo || '',
        companyAddress: prev.companyAddress,
        companyWebsite: prev.companyWebsite,
        
        // Candidate details - auto-filled
        candidateName: candidate.name || '',
        candidateEmail: candidate.email || '',
        candidateAddress: candidate.address || '',
        
        // Position details - auto-filled from job
        jobTitle: job.title || '',
        workSetup: job.workSetup || 'on-site',
        workLocation: job.location || '',
        employmentType: job.employmentType || 'full-time',
        
        // Compensation - auto-filled from job
        salary: job.maxSalary || job.minSalary || '',
        currency: job.currency || 'INR',
        
        // Keep existing values for other fields
        reportingTo: prev.reportingTo,
        salaryFrequency: prev.salaryFrequency,
        bonus: prev.bonus,
        benefits: prev.benefits,
        startDate: prev.startDate,
        probationPeriod: prev.probationPeriod,
        noticePeriod: prev.noticePeriod,
        workingHours: prev.workingHours,
        leavesPerYear: prev.leavesPerYear,
        additionalTerms: prev.additionalTerms,
        signingAuthorityName: prev.signingAuthorityName,
        signingAuthorityDesignation: prev.signingAuthorityDesignation,
        signingAuthoritySignature: prev.signingAuthoritySignature,
        expiryDate: prev.expiryDate,
      }));
      
      setApplicationSearch(`${candidate.name || 'Unknown'} - ${job.title || 'Unknown Position'}`);
      setShowApplicationDropdown(false);
    } catch (error) {
      console.error('Failed to fetch application:', error);
    }
  };

  const handleApplicationSelect = (app) => {
    fetchApplicationDetails(app._id);
  };

  const filteredApplications = applications.filter((app) => {
    if (!applicationSearch.trim()) return true;
    
    const searchLower = applicationSearch.toLowerCase();
    const candidateName = app.candidateId?.name?.toLowerCase() || '';
    const jobTitle = app.jobId?.title?.toLowerCase() || '';
    const candidateEmail = app.candidateId?.email?.toLowerCase() || '';
    
    return (
      candidateName.includes(searchLower) ||
      jobTitle.includes(searchLower) ||
      candidateEmail.includes(searchLower)
    );
  }).slice(0, 10); // Limit to 10 results for better UX

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || '' : value,
    }));
  };

  const handleAddBenefit = () => {
    if (benefitInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        benefits: [...prev.benefits, benefitInput.trim()],
      }));
      setBenefitInput('');
    }
  };

  const handleRemoveBenefit = (index) => {
    setFormData((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showApplicationDropdown && !event.target.closest('.application-search-container')) {
        setShowApplicationDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showApplicationDropdown]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepId) => {
    setCurrentStep(stepId);
  };

  const isStepCompleted = (stepId) => {
    // Basic validation for each step
    switch (stepId) {
      case 0: // Application - optional
        return true;
      case 1: // Company
        return formData.companyName.trim() !== '';
      case 2: // Candidate
        return formData.candidateName.trim() !== '' && formData.candidateEmail.trim() !== '';
      case 3:
        return formData.introMessage.trim().length >= 10;
      case 4:
        return formData.jobTitle.trim() !== '' && sanitizeKeyValueRows(formData.positionDetails).length > 0;
      case 5:
        return sanitizeKeyValueRows(formData.compensation).length > 0;
      case 6:
        return true;
      case 7:
        return formData.expiryDate !== '';
      case 8:
        return formData.signingAuthorityName.trim() !== '';
      default:
        return false;
    }
  };

  const handleSignatureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('File size should be less than 2MB');
      return;
    }

    setSignatureFile(file);
    setSignaturePreview(URL.createObjectURL(file));
  };

  const uploadSignatureToCloudinary = async () => {
    if (!signatureFile) return null;

    setUploadingSignature(true);
    try {
      // Upload through backend API
      const formData = new FormData();
      formData.append('signature', signatureFile);

      const response = await apiClient.post('/upload/signature', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data.url;
    } catch (error) {
      console.error('Failed to upload signature:', error);
      
      // Fallback: Try direct Cloudinary upload if backend fails
      try {
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
        if (!cloudName) {
          throw new Error('Cloudinary not configured');
        }

        const formData = new FormData();
        formData.append('file', signatureFile);
        formData.append('upload_preset', 'ml_default'); // Use default preset
        formData.append('folder', 'signatures');

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        const data = await response.json();
        return data.secure_url;
      } catch (fallbackError) {
        console.error('Fallback upload also failed:', fallbackError);
        return null;
      }
    } finally {
      setUploadingSignature(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Upload signature if file is selected
      let signatureUrl = formData.signingAuthoritySignature;
      if (signatureFile) {
        signatureUrl = await uploadSignatureToCloudinary();
        if (!signatureUrl) {
          alert('Failed to upload signature. Please try again.');
          setLoading(false);
          return;
        }
      }

      const positionDetails = sanitizeKeyValueRows(formData.positionDetails);
      const compensation = sanitizeKeyValueRows(formData.compensation);
      const benefitsAndPerks = sanitizeKeyValueRows(formData.benefitsAndPerks);

      if (!positionDetails.length || !compensation.length) {
        alert('Position details and compensation each need at least one row.');
        setLoading(false);
        return;
      }

      const companyName = formData.companyName.trim();
      if (!companyName) {
        alert('Company name is required. Please fill it in the Company step.');
        setCurrentStep(1);
        setLoading(false);
        return;
      }
      

      const submitData = {
        applicationId: formData.applicationId?.trim() || undefined,
        companyName,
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
        signingAuthoritySignature: signatureUrl || undefined,
      };
      if (!submitData.applicationId) delete submitData.applicationId;

      const response = await offerLetterService.createOfferLetter(submitData);
      queryClient.invalidateQueries(['offers']);
      queryClient.invalidateQueries(['offer-stats']);
      navigate(`/offers/${response.data._id}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create offer letter');
    } finally {
      setLoading(false);
    }
  };

  const StepPanel = ({ title, description, children }) => {
    const step = steps[currentStep];
    const Icon = step.Icon;
    return (
      <div className="offers-form-section offers-create-panel" style={s.section}>
        <div className="offers-create-panel__header">
          <div className="offers-create-panel__icon">
            <Icon size={22} strokeWidth={2} />
          </div>
          <div>
            <h2 className="offers-create-panel__title">{title}</h2>
            {description ? <p className="offers-create-panel__desc">{description}</p> : null}
          </div>
        </div>
        {children}
      </div>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <StepPanel title="Select application" description="Optional — pick a candidate to auto-fill offer details.">
            <div style={s.formGroup}>
              <label style={s.label}>Search applications</label>
              <div className="application-search-container" style={{ position: 'relative' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={applicationSearch}
                    onChange={(e) => {
                      setApplicationSearch(e.target.value);
                      setShowApplicationDropdown(true);
                    }}
                    onFocus={() => setShowApplicationDropdown(true)}
                    style={{ ...s.input, paddingRight: 40 }}
                    placeholder="Candidate name, job title, or email…"
                  />
                  <Search size={18} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                </div>
                {showApplicationDropdown && (
                  <div className="offers-app-search-dropdown">
                    {filteredApplications.length > 0 ? (
                      filteredApplications.map((app) => (
                        <div
                          key={app._id}
                          className="offers-app-search-item"
                          onClick={() => handleApplicationSelect(app)}
                        >
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                            {app.candidateId?.name || 'Unknown Candidate'}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {app.jobId?.title || 'Unknown Position'} · {app.candidateId?.email || ''}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            {app.currentStage || 'N/A'} · Applied {new Date(app.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                        {applicationSearch.trim() ? 'No applications match your search' : 'No eligible applications available'}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, lineHeight: 1.5 }}>
                {applications.length > 0
                  ? `${applications.length} eligible application(s). Select one to auto-fill, or continue manually.`
                  : 'No applications yet — you can still create an offer by entering details in the next steps.'}
              </p>
            </div>
          </StepPanel>
        );

      case 1:
        return (
          <StepPanel title="Company details" description="Shown in the letter header and footer.">
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Company Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  style={s.input}
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Company Logo URL</label>
                <input
                  type="url"
                  name="companyLogo"
                  value={formData.companyLogo}
                  onChange={handleChange}
                  style={s.input}
                  placeholder="https://..."
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Company Address</label>
                <input
                  type="text"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleChange}
                  style={s.input}
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Company Website</label>
                <input
                  type="url"
                  name="companyWebsite"
                  value={formData.companyWebsite}
                  onChange={handleChange}
                  style={s.input}
                  placeholder="https://..."
                />
              </div>
            </div>
          </StepPanel>
        );

      case 2:
        return (
          <StepPanel title="Candidate details" description="Name and contact for the offer recipient.">
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Candidate Name *</label>
                <input
                  type="text"
                  name="candidateName"
                  value={formData.candidateName}
                  onChange={handleChange}
                  style={s.input}
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Candidate Email *</label>
                <input
                  type="email"
                  name="candidateEmail"
                  value={formData.candidateEmail}
                  onChange={handleChange}
                  style={s.input}
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Candidate Address</label>
                <input
                  type="text"
                  name="candidateAddress"
                  value={formData.candidateAddress}
                  onChange={handleChange}
                  style={s.input}
                />
              </div>
            </div>
          </StepPanel>
        );

      case 3:
        return (
          <StepPanel title="Intro message" description="Opening paragraph — include the role, company, and key skills.">
            <textarea
              name="introMessage"
              value={formData.introMessage}
              onChange={handleChange}
              style={s.textarea}
              rows={6}
              required
            />
          </StepPanel>
        );

      case 4:
        return (
          <StepPanel title="Position details" description="Job title and custom fields for the offer body.">
            <div style={{ ...s.grid(gridCols), marginBottom: 16 }}>
              <div style={s.formGroup}>
                <label style={s.label}>Job title (for subject line) *</label>
                <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} style={s.input} required />
              </div>
            </div>
            <KeyValueListEditor
              items={formData.positionDetails}
              onChange={(positionDetails) => setFormData((f) => ({ ...f, positionDetails }))}
              keyPlaceholder="Field name"
              valuePlaceholder="Value"
              hint="Add or remove rows — each row is a label and value on the offer."
            />
          </StepPanel>
        );

      case 5:
        return (
          <StepPanel title="Compensation" description="Base pay and any additional compensation lines.">
            <KeyValueListEditor
              items={formData.compensation}
              onChange={(compensation) => setFormData((f) => ({ ...f, compensation }))}
              keyPlaceholder="Base Salary"
              valuePlaceholder="Rs 45,00,000 / annum"
            />
          </StepPanel>
        );

      case 6:
        return (
          <StepPanel title="Benefits & perks" description="Health, leave, equity, and other perks.">
            <KeyValueListEditor
              items={formData.benefitsAndPerks}
              onChange={(benefitsAndPerks) => setFormData((f) => ({ ...f, benefitsAndPerks }))}
              keyPlaceholder="Health Insurance"
              valuePlaceholder="Included"
            />
          </StepPanel>
        );

      case 7:
        return (
          <StepPanel title="Closing" description="Final paragraph and when the offer expires.">
            <div style={{ ...s.formGroup, marginBottom: 16 }}>
              <label style={s.label}>Closing message</label>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                Final paragraph before sign-off and acceptance deadline.
              </p>
              <textarea
                name="extroMessage"
                value={formData.extroMessage}
                onChange={handleChange}
                style={s.textarea}
                rows={4}
              />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Accept by date *</label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                style={s.input}
                min={getMinOfferExpiryDate()}
                required
              />
            </div>
          </StepPanel>
        );

      case 8:
        return (
          <StepPanel title="Signing authority" description="Who signs the offer and their signature image.">
            <div style={s.grid(gridCols)}>
              <div style={s.formGroup}>
                <label style={s.label}>Name *</label>
                <input
                  type="text"
                  name="signingAuthorityName"
                  value={formData.signingAuthorityName}
                  onChange={handleChange}
                  style={s.input}
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Designation *</label>
                <input
                  type="text"
                  name="signingAuthorityDesignation"
                  value={formData.signingAuthorityDesignation}
                  onChange={handleChange}
                  style={s.input}
                  required
                />
              </div>
            </div>
            
            <div style={{ ...s.formGroup, marginTop: 16 }}>
              <label style={s.label}>Signature image</label>
              <div className="offers-signature-upload">
                <div style={{ flex: 1 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSignatureUpload}
                    style={{ display: 'none' }}
                    id="signature-upload"
                  />
                  <label
                    htmlFor="signature-upload"
                    style={{
                      ...s.addBtn,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={16} />
                    {signatureFile ? 'Change signature' : 'Upload signature'}
                  </label>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                    PNG or JPG, max 2 MB
                  </p>
                </div>
                {signaturePreview && (
                  <div className="offers-signature-preview">
                    <img
                      src={signaturePreview}
                      alt="Signature preview"
                      style={{ width: '100%', height: 'auto', maxHeight: 80, objectFit: 'contain' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSignatureFile(null);
                        setSignaturePreview(null);
                      }}
                      style={{ ...s.removeBtn, marginTop: 8, fontSize: 12, color: 'var(--text-secondary)' }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
                Or paste a signature image URL
              </p>
              <input
                type="url"
                name="signingAuthoritySignature"
                value={formData.signingAuthoritySignature}
                onChange={handleChange}
                style={{ ...s.input, marginTop: 8 }}
                placeholder="https://..."
              />
            </div>
          </StepPanel>
        );

      default:
        return null;
    }
  };

  const activeStep = steps[currentStep];
  const progressPct = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className={cn(s.page, 'offers-page')}>
      <div className={offerLayout.body(isMobile)}>
        <div className="offers-create-shell">
          <header className="offers-create-hero">
            <div className="offers-create-hero__top">
              <div>
                <Button type="button" variant="ghost" size="sm" className="mb-3" onClick={() => navigate('/offers')}>
                  <ArrowLeft size={16} />
                  Back to offers
                </Button>
                <h1 className="offers-create-hero__title">Create offer letter</h1>
                <p className="offers-create-hero__subtitle">
                  Build a professional offer in {steps.length} steps — company, role, compensation, and signature.
                </p>
              </div>
            </div>
            <div className="offers-create-progress">
              <div className="offers-create-progress__fill" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="offers-create-progress__label">
              Step {currentStep + 1} of {steps.length} · {activeStep.title}
            </div>
          </header>

          <form className="offers-create-form" onSubmit={handleSubmit} style={{ position: 'relative' }}>
            <FormSavingOverlay
              show={loading || uploadingSignature}
              label={uploadingSignature ? 'Uploading signature…' : 'Creating offer letter…'}
            />
            <div className="offers-create-layout">
              <aside className="offers-create-sidebar" aria-label="Wizard steps">
                {steps.map((step) => {
                  const done = isStepCompleted(step.id) && currentStep > step.id;
                  const active = currentStep === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      className={cn(
                        'offers-create-step',
                        active && 'offers-create-step--active',
                        done && 'offers-create-step--done',
                      )}
                      onClick={() => goToStep(step.id)}
                    >
                      <span className="offers-create-step__index">
                        {done ? <Check size={14} strokeWidth={2.5} /> : step.id + 1}
                      </span>
                      <span className="offers-create-step__label">{step.title}</span>
                    </button>
                  );
                })}
              </aside>

              <div className="offers-create-main">
                <div className="offers-create-steps-mobile" aria-label="Wizard steps">
                  {steps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      className={cn(
                        'offers-create-step-pill',
                        currentStep === step.id && 'offers-create-step-pill--active',
                      )}
                      onClick={() => goToStep(step.id)}
                    >
                      {step.title}
                    </button>
                  ))}
                </div>

                <div key={currentStep}>{renderStepContent()}</div>

                <footer className="offers-create-footer">
                  <div>
                    {currentStep > 0 && (
                      <Button type="button" variant="outline" onClick={prevStep}>
                        <ArrowLeft size={16} />
                        Previous
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" variant="ghost" onClick={() => navigate('/offers')}>
                      Cancel
                    </Button>
                    {currentStep < steps.length - 1 ? (
                      <Button type="button" onClick={nextStep}>
                        Next
                        <ChevronRight size={16} />
                      </Button>
                    ) : (
                      <Button type="submit" disabled={loading || uploadingSignature}>
                        {(loading || uploadingSignature) ? <SaveSpinner size={16} /> : <Save size={16} />}
                        {uploadingSignature ? 'Uploading…' : loading ? 'Creating…' : 'Create offer letter'}
                      </Button>
                    )}
                  </div>
                </footer>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
