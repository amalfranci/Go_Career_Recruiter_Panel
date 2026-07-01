import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { createJob, generateJobDetailsWithAI, getDepartments, getMyKanbans } from '../api/jobs.api.js';
import { pickDefaultKanbanId } from '../utils/kanbanDefaults.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';
import { validateCreateJobForm } from '../utils/createJobForm.validation.js';
import { tomorrowDateInputMin } from '../utils/jobLifecycle.js';
import { hasRecruiterFeature, useRecruiterEntitlements } from '../../subscription/hooks/useRecruiterEntitlements.js';
import { useRecruiterVerificationGate } from '../../auth/hooks/useRecruiterVerificationGate.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { MODAL, JOBS } from '../jobs.theme.js';
import { toast } from 'sonner';

const s = {
  overlay: MODAL.overlay,
  modal: MODAL.panel,
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    padding: '20px 24px',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
  },
  title: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' },
  subtitle: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 },
  closeBtn: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 6, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' },
  section: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 14, marginTop: 20, paddingBottom: 8, borderBottom: '1px solid var(--border)' },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 7, display: 'block' },
  input: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box' },
  textarea: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box', resize: 'vertical', minHeight: 90, fontFamily: 'inherit' },
  select: { width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14, outline: 'none', marginBottom: 16, boxSizing: 'border-box', cursor: 'pointer' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  row3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
  skillsWrap: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  skillTag: { display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.22)', borderRadius: 20, padding: '4px 12px', fontSize: 13, color: 'var(--accent-purple-light)' },
  skillInput: { flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '9px 14px', color: 'var(--text-primary)', fontSize: 13, outline: 'none' },
  addSkillBtn: { padding: '9px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 },
  kanbanBox: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', marginBottom: 16 },
  kanbanOption: (active) => ({ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, cursor: 'pointer', marginBottom: 6, background: active ? 'rgba(124,58,237,0.2)' : 'transparent', border: `1px solid ${active ? '#7c3aed' : 'transparent'}` }),
  kanbanDot: (active) => ({ width: 8, height: 8, borderRadius: '50%', background: active ? '#7c3aed' : 'var(--border)', flexShrink: 0 }),
  kanbanName: { fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' },
  kanbanStages: { fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 },
  error: { display: 'flex', alignItems: 'center', gap: 8, background: 'var(--error-bg)', border: '1px solid rgba(220,38,38,0.28)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--error)' },
  form: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 },
  body: { flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    borderTop: '1px solid var(--border)',
    padding: '16px 24px 20px',
    background: 'var(--bg-card)',
    flexShrink: 0,
  },
  cancelBtn: { padding: '10px 24px', borderRadius: 10, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  saveBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, border: 'none',
    background: `linear-gradient(135deg, ${JOBS.accent} 0%, #6366f1 100%)`, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(79, 70, 229, 0.3)',
  },
  aiBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%',
    padding: '12px 20px', borderRadius: 12, border: '1px solid rgba(124,58,237,0.35)',
    background: 'linear-gradient(135deg, rgba(124,58,237,0.14) 0%, rgba(99,102,241,0.1) 100%)',
    color: 'var(--accent-purple-light)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    marginBottom: 8,
  },
  aiHint: { fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 16 },
  aiError: {
    display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(220,38,38,0.08)',
    border: '1px solid rgba(220,38,38,0.22)', borderRadius: 10, padding: '10px 14px',
    marginBottom: 16, fontSize: 13, color: 'var(--error)',
  },
  aiLoading: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    padding: '14px 16px', borderRadius: 12, marginBottom: 16,
    background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
    color: 'var(--accent-purple-light)', fontSize: 13, fontWeight: 600,
  },
  fieldError: { fontSize: 12, color: 'var(--error)', marginTop: -10, marginBottom: 12, lineHeight: 1.4 },
  requiredMark: { color: 'var(--error)', marginLeft: 2 },
};

const inputStyle = (hasError) => ({
  ...s.input,
  marginBottom: hasError ? 4 : 16,
  borderColor: hasError ? 'rgba(220,38,38,0.55)' : 'var(--border)',
});

const selectStyle = (hasError) => ({
  ...s.select,
  marginBottom: hasError ? 4 : 16,
  borderColor: hasError ? 'rgba(220,38,38,0.55)' : 'var(--border)',
});

const textareaStyle = (hasError) => ({
  ...s.textarea,
  marginBottom: hasError ? 4 : 16,
  borderColor: hasError ? 'rgba(220,38,38,0.55)' : 'var(--border)',
});

const FieldError = ({ message }) =>
  message ? <p style={s.fieldError}>{message}</p> : null;

const Required = () => <span style={s.requiredMark}>*</span>;

const buildAiDescription = (data) => {
  const parts = [];
  if (data.description) parts.push(data.description.trim());
  if (data.responsibilities?.length) {
    parts.push(`Key Responsibilities:\n${data.responsibilities.map((r) => `• ${r}`).join('\n')}`);
  }
  if (data.preferredQualifications?.length) {
    parts.push(`Preferred Qualifications:\n${data.preferredQualifications.map((q) => `• ${q}`).join('\n')}`);
  }
  return parts.join('\n\n');
};

const isAiContextReady = (form) =>
  Boolean(
    form.title?.trim()
    && form.selectedType
    && form.experienceLevel
    && form.department
    && form.location?.trim()
    && form.employmentType
    && form.workSetup,
  );

export default function CreateJobModal({ onClose, onCreated }) {
  const { data: entitlements } = useRecruiterEntitlements();
  const { showBanner: needsVerification } = useRecruiterVerificationGate();
  const aiJobGenerationEnabled = hasRecruiterFeature(entitlements, 'ai_job_generation');
  const stackFields = useMediaQuery('(max-width: 560px)');
  const row2 = { ...s.row, gridTemplateColumns: stackFields ? 'minmax(0,1fr)' : '1fr 1fr' };
  const row3 = { ...s.row3, gridTemplateColumns: stackFields ? 'minmax(0,1fr)' : '1fr 1fr 1fr' };
  const [departments, setDepartments] = useState([]);
  const [kanbans, setKanbans] = useState([]);
  const [kanbansLoading, setKanbansLoading] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [aiError, setAiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '', department: '', selectedType: 'job', employmentType: 'full-time', workSetup: 'on-site',
    location: '', currency: 'INR', minSalary: '', maxSalary: '', salaryType: 'range',
    hiringManagerName: '', hiringManagerDesignation: '',
    targetHireDate: '', skills: [], description: '', status: 'published', kanbanId: '',
    experienceLevel: 'mid', // Added required field with default value
  });

  useEffect(() => {
    getDepartments().then((r) => setDepartments(r.data?.data || [])).catch(() => {});
    setKanbansLoading(true);
    getMyKanbans()
      .then((r) => {
        const list = r.data?.data || [];
        setKanbans(list);
        const defaultId = pickDefaultKanbanId(list);
        if (defaultId) {
          setForm((f) => ({ ...f, kanbanId: f.kanbanId || defaultId }));
        }
      })
      .catch(() => setKanbans([]))
      .finally(() => setKanbansLoading(false));
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const set = (k) => (e) => {
    const value = e.target.value;
    setFieldErrors((prev) => {
      if (!prev[k] && k !== 'salaryType') return prev;
      const next = { ...prev };
      delete next[k];
      if (k === 'salaryType') {
        delete next.minSalary;
        delete next.maxSalary;
      }
      return next;
    });
    setForm((f) => {
      const updated = { ...f, [k]: value };
      
      // When selectedType changes, reset workSetup to valid default
      if (k === 'selectedType') {
        if (value === 'internship') {
          updated.workSetup = f.workSetup === 'on-site' || f.workSetup === 'online' ? f.workSetup : 'on-site';
        } else {
          updated.workSetup = ['remote', 'hybrid', 'on-site', 'async'].includes(f.workSetup) ? f.workSetup : 'remote';
        }
      }
      
      return updated;
    });
  };

  const addSkill = () => {
    const sk = skillInput.trim();
    if (!sk || form.skills.includes(sk)) return;
    setForm((f) => ({ ...f, skills: [...f.skills, sk] }));
    setSkillInput('');
    setFieldErrors((prev) => {
      if (!prev.skills) return prev;
      const next = { ...prev };
      delete next.skills;
      return next;
    });
  };

  const removeSkill = (sk) => setForm((f) => ({ ...f, skills: f.skills.filter((s) => s !== sk) }));

  const handleAiGenerate = async () => {
    setAiError('');
    if (!isAiContextReady(form)) {
      setAiError('Please complete all required job information before generating with AI.');
      return;
    }

    setAiGenerating(true);
    try {
      const response = await generateJobDetailsWithAI({
        jobTitle: form.title.trim(),
        opportunityType: form.selectedType,
        experienceLevel: form.experienceLevel,
        department: form.department,
        location: form.location.trim(),
        employmentType: form.employmentType,
        workSetup: form.workSetup,
      });

      const data = response?.data?.data ?? response?.data ?? {};
      setForm((f) => ({
        ...f,
        salaryType: 'range',
        currency: 'INR',
        minSalary: data.minSalary != null ? String(data.minSalary) : f.minSalary,
        maxSalary: data.maxSalary != null ? String(data.maxSalary) : f.maxSalary,
        skills: Array.isArray(data.skills) && data.skills.length ? data.skills : f.skills,
        description: buildAiDescription(data) || f.description,
      }));
    } catch (err) {
      setAiError(err.response?.data?.message || 'Unable to generate job details. Please try again.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateCreateJobForm(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setError(validation.message || 'Please fill in all required fields.');
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        department: form.department,
        selectedType: form.selectedType,
        employmentType: form.employmentType,
        workSetup: form.workSetup,
        location: form.location.trim(),
        currency: form.currency,
        salaryType: form.salaryType,
        minSalary: form.salaryType === 'range' ? Number(form.minSalary) : undefined,
        maxSalary: form.salaryType === 'range' ? Number(form.maxSalary) : undefined,
        hiringManager: {
          name: form.hiringManagerName.trim(),
          designation: form.hiringManagerDesignation.trim(),
        },
        targetHireDate: form.targetHireDate,
        skills: form.skills,
        description: form.description.trim(),
        experienceLevel: form.experienceLevel,
        status: form.status,
        kanbanId: form.kanbanId || undefined,
      };
      // strip undefined
      Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

      const res = await createJob(payload);
      const message = res?.data?.message || res?.message;
      if (message?.toLowerCase().includes('review')) {
        toast.info(message);
      } else {
        toast.success(message || 'Job created successfully');
      }
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={s.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-job-title"
    >
      <div style={{ ...s.modal, position: 'relative' }}>
        <FormSavingOverlay show={loading} label="Posting job…" />
        <div style={s.header}>
          <div>
            <div id="create-job-title" style={s.title}>Post a New Job</div>
            <div style={s.subtitle}>Create a role and publish to your hiring pipeline</div>
          </div>
          <button type="button" style={s.closeBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.body}>
            {error && <div style={s.error}><AlertCircle size={15} /> {error}</div>}

          {/* Basic Info */}
          <div style={s.section}>BASIC INFORMATION</div>

          <label style={s.label}>JOB TITLE<Required /></label>
          <input
            style={inputStyle(fieldErrors.title)}
            placeholder="e.g. Senior React Developer"
            value={form.title}
            onChange={set('title')}
            required
          />
          <FieldError message={fieldErrors.title} />

          <div style={row2}>
            <div>
              <label style={s.label}>OPPORTUNITY TYPE<Required /></label>
              <select style={selectStyle(fieldErrors.selectedType)} value={form.selectedType} onChange={set('selectedType')} required>
                <option value="job">Job</option>
                <option value="internship">Internship</option>
                <option value="consultant">Consultant</option>
              </select>
              <FieldError message={fieldErrors.selectedType} />
            </div>
            <div>
              <label style={s.label}>EXPERIENCE LEVEL<Required /></label>
              <select style={selectStyle(fieldErrors.experienceLevel)} value={form.experienceLevel} onChange={set('experienceLevel')} required>
                <option value="entry">Entry Level</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior Level</option>
                <option value="lead">Lead/Principal</option>
              </select>
              <FieldError message={fieldErrors.experienceLevel} />
            </div>
          </div>

          <div style={row2}>
            <div>
              <label style={s.label}>DEPARTMENT<Required /></label>
              <select style={selectStyle(fieldErrors.department)} value={form.department} onChange={set('department')} required>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
              <FieldError message={fieldErrors.department} />
            </div>
            <div>
              <label style={s.label}>LOCATION<Required /></label>
              <input
                style={inputStyle(fieldErrors.location)}
                placeholder="Bangalore, India"
                value={form.location}
                onChange={set('location')}
                required
              />
              <FieldError message={fieldErrors.location} />
            </div>
          </div>

          <div style={row2}>
            <div>
              <label style={s.label}>EMPLOYMENT TYPE<Required /></label>
              <select style={selectStyle(fieldErrors.employmentType)} value={form.employmentType} onChange={set('employmentType')} required>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
              </select>
              <FieldError message={fieldErrors.employmentType} />
            </div>
            <div>
              <label style={s.label}>WORK SETUP<Required /></label>
              <select style={selectStyle(fieldErrors.workSetup)} value={form.workSetup} onChange={set('workSetup')} required>
                {form.selectedType === 'internship' ? (
                  <>
                    <option value="on-site">On-site</option>
                    <option value="online">Online</option>
                  </>
                ) : (
                  <>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="on-site">On-site</option>
                    <option value="async">Async</option>
                  </>
                )}
              </select>
              <FieldError message={fieldErrors.workSetup} />
            </div>
          </div>

          {aiJobGenerationEnabled && (
            <>
              {aiGenerating ? (
                <div style={s.aiLoading}>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Generating job details...
                </div>
              ) : isAiContextReady(form) ? (
                <button
                  type="button"
                  style={{ ...s.aiBtn, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                  onClick={handleAiGenerate}
                  disabled={loading}
                >
                  <Sparkles size={16} />
                  Auto Generate with AI
                </button>
              ) : (
                <p style={s.aiHint}>
                  Fill in job title, opportunity type, experience, department, location, employment type, and work setup to unlock AI generation.
                </p>
              )}
              {aiError && <div style={s.aiError}><AlertCircle size={15} /> {aiError}</div>}
            </>
          )}

          {/* Compensation */}
          <div style={s.section}>COMPENSATION</div>
          
          <label style={s.label}>SALARY TYPE</label>
          <select style={s.select} value={form.salaryType} onChange={set('salaryType')}>
            <option value="range">Salary Range</option>
            <option value="open-to-discussion">Open to Discussion</option>
          </select>

          {form.salaryType === 'range' ? (
            <div style={row3}>
              <div>
                <label style={s.label}>CURRENCY<Required /></label>
                <select style={s.select} value={form.currency} onChange={set('currency')} required>
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
              <div>
                <label style={s.label}>MIN SALARY<Required /></label>
                <input
                  style={inputStyle(fieldErrors.minSalary)}
                  type="number"
                  min="0"
                  placeholder="1200000"
                  value={form.minSalary}
                  onChange={set('minSalary')}
                  required
                />
                <FieldError message={fieldErrors.minSalary} />
              </div>
              <div>
                <label style={s.label}>MAX SALARY<Required /></label>
                <input
                  style={inputStyle(fieldErrors.maxSalary)}
                  type="number"
                  min="0"
                  placeholder="2000000"
                  value={form.maxSalary}
                  onChange={set('maxSalary')}
                  required
                />
                <FieldError message={fieldErrors.maxSalary} />
              </div>
            </div>
          ) : (
            <div style={{ 
              background: 'rgba(124,58,237,0.1)', 
              border: '1px solid rgba(124,58,237,0.3)', 
              borderRadius: 12, 
              padding: '16px', 
              marginBottom: 16,
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 14, color: 'var(--accent-purple-light)', fontWeight: 600 }}>
                💬 Salary is Open to Discussion
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                Salary details will be shared during the interview process
              </div>
            </div>
          )}

          {/* Hiring Manager */}
          <div style={s.section}>HIRING MANAGER</div>
          <div style={row2}>
            <div>
              <label style={s.label}>NAME<Required /></label>
              <input
                style={inputStyle(fieldErrors.hiringManagerName)}
                placeholder="Ravi Kumar"
                value={form.hiringManagerName}
                onChange={set('hiringManagerName')}
                required
              />
              <FieldError message={fieldErrors.hiringManagerName} />
            </div>
            <div>
              <label style={s.label}>DESIGNATION<Required /></label>
              <input
                style={inputStyle(fieldErrors.hiringManagerDesignation)}
                placeholder="Engineering Manager"
                value={form.hiringManagerDesignation}
                onChange={set('hiringManagerDesignation')}
                required
              />
              <FieldError message={fieldErrors.hiringManagerDesignation} />
            </div>
          </div>

          <div style={row2}>
            <div>
              <label style={s.label}>TARGET HIRE DATE<Required /></label>
              <input
                style={inputStyle(fieldErrors.targetHireDate)}
                type="date"
                min={tomorrowDateInputMin()}
                value={form.targetHireDate}
                onChange={set('targetHireDate')}
                required
              />
              <FieldError message={fieldErrors.targetHireDate} />
            </div>
            <div>
              <label style={s.label}>STATUS</label>
              <select style={s.select} value={form.status} onChange={set('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          {form.status === 'published' && needsVerification ? (
            <p style={{ fontSize: 12, color: '#b45309', margin: '-4px 0 12px', lineHeight: 1.5 }}>
              You can publish now, but candidates will only see this job on the platform after admin approves your company verification.
            </p>
          ) : null}

          {/* Role Description */}
          <div style={s.section}>ROLE DESCRIPTION</div>

          <label style={s.label}>SKILLS<Required /></label>
          <div style={s.skillsWrap}>
            {form.skills.map((sk) => (
              <span key={sk} style={s.skillTag}>
                {sk}
                <Trash2 size={11} style={{ cursor: 'pointer' }} onClick={() => removeSkill(sk)} />
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              style={s.skillInput}
              placeholder="e.g. React, TypeScript..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            />
            <button type="button" style={s.addSkillBtn} onClick={addSkill}><Plus size={13} /> Add</button>
          </div>
          <FieldError message={fieldErrors.skills} />

          <label style={s.label}>DESCRIPTION<Required /></label>
          <textarea
            style={textareaStyle(fieldErrors.description)}
            placeholder="Describe the role, responsibilities, and requirements..."
            value={form.description}
            onChange={set('description')}
            required
            minLength={30}
          />
          <FieldError message={fieldErrors.description} />

          {/* Kanban */}
          <div style={s.section}>KANBAN PIPELINE</div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>
            Candidates move through this pipeline when they apply. A standard pipeline is created automatically for new accounts.
          </p>
          <div style={s.kanbanBox}>
            {kanbansLoading ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading pipelines…</div>
            ) : kanbans.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                No pipeline loaded yet. You can still post — a default hiring pipeline will be assigned automatically.
              </div>
            ) : kanbans.map((k) => (
                <div key={k._id} style={s.kanbanOption(form.kanbanId === k._id)}
                  onClick={() => setForm((f) => ({ ...f, kanbanId: f.kanbanId === k._id ? '' : k._id }))}>
                  <div style={s.kanbanDot(form.kanbanId === k._id)} />
                  <div>
                    <div style={s.kanbanName}>
                      {k.name} {k.isDefault && <span style={{ fontSize: 10, color: 'var(--success)', marginLeft: 6 }}>DEFAULT</span>}
                    </div>
                    <div style={s.kanbanStages}>{k.stages?.map((st) => st.name).join(' → ')}</div>
                  </div>
                </div>
              ))
            }
          </div>
          </div>

          <div style={s.footer}>
            <button style={s.cancelBtn} type="button" onClick={onClose} disabled={aiGenerating}>Cancel</button>
            <button style={{ ...s.saveBtn, opacity: loading || aiGenerating ? 0.65 : 1 }} type="submit" disabled={loading || aiGenerating}>
              {loading || aiGenerating ? <SaveSpinner size={15} /> : <CheckCircle size={15} />}
              {loading ? 'Posting...' : aiGenerating ? 'Generating...' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
