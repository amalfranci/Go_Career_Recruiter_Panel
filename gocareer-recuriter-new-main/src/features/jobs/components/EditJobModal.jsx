import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, Plus, Trash2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { updateJob, getDepartments, getMyKanbans, deleteJob } from '../api/jobs.api.js';
import {
  getJobLifecycleLabels,
  isHireDateAfterToday,
  formatDateForInput,
  targetHireDateInputMin,
  isHireDateOnOrAfterTomorrow,
} from '../utils/jobLifecycle.js';
import { useMediaQuery } from '../../../hooks/useMediaQuery.js';
import { MODAL, JOBS } from '../jobs.theme.js';
import { getKanbanId } from '../utils/kanbanUsage.js';
import { pickDefaultKanbanId } from '../utils/kanbanDefaults.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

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
  hint: { fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 },
  kanbanBox: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', marginBottom: 16 },
  kanbanOption: (active, locked = false) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    cursor: locked ? 'not-allowed' : 'pointer',
    marginBottom: 6,
    background: active ? 'rgba(124,58,237,0.2)' : 'transparent',
    border: `1px solid ${active ? '#7c3aed' : 'transparent'}`,
    opacity: locked && !active ? 0.5 : 1,
  }),
  kanbanDot: (active) => ({ width: 8, height: 8, borderRadius: '50%', background: active ? '#7c3aed' : 'var(--border)', flexShrink: 0 }),
  kanbanName: { fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' },
  kanbanStages: { fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 },
};

const initFormFromJob = (job) => {
  const raw = job.rawData || job.raw || job;
  return {
    title: raw.title || job.title || '',
    department: raw.department?._id || raw.department || '',
    selectedType: raw.selectedType === 'consultant' || raw.isConsultancy
      ? 'consultant'
      : (raw.selectedType || 'job'),
    employmentType: raw.employmentType || 'full-time',
    workSetup: raw.workSetup || 'remote',
    location: raw.location || '',
    currency: raw.currency || 'INR',
    minSalary: raw.minSalary ?? '',
    maxSalary: raw.maxSalary ?? '',
    salaryType: raw.salaryType || 'range',
    hiringManagerName: raw.hiringManager?.name || '',
    hiringManagerDesignation: raw.hiringManager?.designation || '',
    targetHireDate: formatDateForInput(raw.targetHireDate || job.targetHireDate),
    skills: raw.skills || [],
    description: raw.description || '',
    experienceLevel: raw.experienceLevel || 'mid',
    status: raw.status || 'draft',
    kanbanId: getKanbanId(raw) || '',
  };
};

export default function EditJobModal({ job, onClose, onUpdated, onDeleted }) {
  const stackFields = useMediaQuery('(max-width: 560px)');
  const row2 = { ...s.row, gridTemplateColumns: stackFields ? 'minmax(0,1fr)' : '1fr 1fr' };
  const row3 = { ...s.row3, gridTemplateColumns: stackFields ? 'minmax(0,1fr)' : '1fr 1fr 1fr' };
  const [departments, setDepartments] = useState([]);
  const [kanbans, setKanbans] = useState([]);
  const [kanbansLoading, setKanbansLoading] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState(() => initFormFromJob(job));

  const applicationCount = useMemo(() => {
    const raw = job.rawData || job.raw || job;
    return (
      job.metrics?.total
      ?? raw.pipelineMetrics?.total
      ?? raw.applicantsCount
      ?? raw.applicationCount
      ?? 0
    );
  }, [job]);

  const isPipelineLocked = applicationCount > 0;
  const lockedKanbanId = useMemo(() => getKanbanId(job.rawData || job.raw || job) || '', [job]);
  const lifecycleLabel = useMemo(() => getJobLifecycleLabels(job), [job]);
  const willRepublishOnSave =
    form.status === 'closed' && form.targetHireDate && isHireDateAfterToday(form.targetHireDate);

  useEffect(() => {
    setForm(initFormFromJob(job));
  }, [job]);

  useEffect(() => {
    getDepartments().then((r) => setDepartments(r.data?.data || [])).catch(() => {});
    setKanbansLoading(true);
    getMyKanbans()
      .then((r) => {
        const list = r.data?.data || [];
        setKanbans(list);
        setForm((f) => ({ ...f, kanbanId: f.kanbanId || pickDefaultKanbanId(list) }));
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
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const updated = { ...f, [k]: value };
      if (k === 'selectedType') {
        if (value === 'internship') {
          updated.workSetup =
            f.workSetup === 'on-site' || f.workSetup === 'online' ? f.workSetup : 'on-site';
        } else {
          updated.workSetup = ['remote', 'hybrid', 'on-site', 'async'].includes(f.workSetup)
            ? f.workSetup
            : 'remote';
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
  };

  const removeSkill = (sk) => setForm((f) => ({ ...f, skills: f.skills.filter((s) => s !== sk) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.targetHireDate && !isHireDateOnOrAfterTomorrow(form.targetHireDate)) {
      const initial = formatDateForInput((job.rawData || job.raw || job).targetHireDate || job.targetHireDate);
      if (form.targetHireDate !== initial) {
        setError('Target hire date must be tomorrow or later.');
        return;
      }
    }
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        department: form.department,
        selectedType: form.selectedType,
        employmentType: form.employmentType,
        workSetup: form.workSetup,
        location: form.location || undefined,
        currency: form.currency,
        salaryType: form.salaryType,
        minSalary: form.salaryType === 'range' && form.minSalary ? Number(form.minSalary) : undefined,
        maxSalary: form.salaryType === 'range' && form.maxSalary ? Number(form.maxSalary) : undefined,
        hiringManager: (form.hiringManagerName || form.hiringManagerDesignation)
          ? { name: form.hiringManagerName, designation: form.hiringManagerDesignation }
          : undefined,
        targetHireDate: form.targetHireDate || undefined,
        skills: form.skills.length ? form.skills : undefined,
        description: form.description || undefined,
        experienceLevel: form.experienceLevel,
        status:
          form.status === 'closed' && form.targetHireDate && isHireDateAfterToday(form.targetHireDate)
            ? 'published'
            : form.status,
      };
      if (!isPipelineLocked) {
        payload.kanbanId = form.kanbanId || undefined;
      }
      Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
      const res = await updateJob(job.id, payload);
      const message = res?.data?.message || res?.message;
      if (message?.toLowerCase().includes('review')) {
        toast.info(message);
      } else {
        toast.success(message || 'Job updated successfully');
      }
      onUpdated();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update job.';
      setError(msg);
      if (err.response?.data?.meta?.code === 'JOB_PIPELINE_LOCKED' || err.response?.data?.data?.code === 'JOB_PIPELINE_LOCKED') {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const title = job.title || 'this job';
    if (
      !window.confirm(
        `Delete "${title}" permanently? This removes all applications, interviews, and offer letters for this role.`,
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      await deleteJob(job.id);
      onDeleted?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={s.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-job-title"
    >
      <div style={{ ...s.modal, position: 'relative' }}>
        <FormSavingOverlay show={loading} label="Saving changes…" />
        <div style={s.header}>
          <div id="edit-job-title" style={s.title}>Edit Job</div>
          <button type="button" style={s.closeBtn} onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.body}>
        {error && <div style={s.error}><AlertCircle size={15} /> {error}</div>}
        {lifecycleLabel ? (
          <div
            style={{
              ...s.hint,
              marginBottom: 16,
              padding: '10px 12px',
              borderRadius: 10,
              border: `1px solid ${lifecycleLabel.tone === 'warning' ? 'rgba(245,158,11,0.35)' : 'var(--border)'}`,
              background:
                lifecycleLabel.tone === 'warning' ? 'rgba(245,158,11,0.08)' : 'var(--bg-secondary)',
              color: lifecycleLabel.tone === 'warning' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {lifecycleLabel.text}
          </div>
        ) : null}
        {willRepublishOnSave ? (
          <div
            style={{
              ...s.hint,
              marginBottom: 16,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid rgba(16,185,129,0.35)',
              background: 'rgba(16,185,129,0.08)',
              color: 'var(--text-primary)',
            }}
          >
            Hire date is in the future — this job will move back to Published when you save.
          </div>
        ) : null}
          <div style={s.section}>BASIC INFORMATION</div>
          <label style={s.label}>JOB TITLE</label>
          <input style={s.input} value={form.title} onChange={set('title')} required />
          <div style={row2}>
            <div>
              <label style={s.label}>OPPORTUNITY TYPE</label>
              <select style={s.select} value={form.selectedType} onChange={set('selectedType')} required>
                <option value="job">Job</option>
                <option value="internship">Internship</option>
                <option value="consultant">Consultant</option>
              </select>
            </div>
            <div>
              <label style={s.label}>EXPERIENCE LEVEL</label>
              <select style={s.select} value={form.experienceLevel} onChange={set('experienceLevel')} required>
                <option value="entry">Entry Level</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior Level</option>
                <option value="lead">Lead/Principal</option>
              </select>
            </div>
          </div>
          <div style={row2}>
            <div>
              <label style={s.label}>DEPARTMENT</label>
              <select style={s.select} value={form.department} onChange={set('department')} required>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>LOCATION</label>
              <input style={s.input} value={form.location} onChange={set('location')} />
            </div>
          </div>
          <div style={row2}>
            <div>
              <label style={s.label}>EMPLOYMENT TYPE</label>
              <select style={s.select} value={form.employmentType} onChange={set('employmentType')}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label style={s.label}>WORK SETUP</label>
              <select style={s.select} value={form.workSetup} onChange={set('workSetup')}>
                {form.selectedType === 'internship' ? (<><option value="on-site">On-site</option><option value="online">Online</option></>) : (<><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="on-site">On-site</option><option value="async">Async</option></>)}
              </select>
            </div>
          </div>
          <div style={s.section}>COMPENSATION</div>
          <label style={s.label}>SALARY TYPE</label>
          <select style={s.select} value={form.salaryType} onChange={set('salaryType')}>
            <option value="range">Salary Range</option>
            <option value="open-to-discussion">Open to Discussion</option>
          </select>
          {form.salaryType === 'range' ? (
            <div style={row3}>
              <div><label style={s.label}>CURRENCY</label><select style={s.select} value={form.currency} onChange={set('currency')}><option value="INR">INR</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option></select></div>
              <div><label style={s.label}>MIN SALARY</label><input style={s.input} type="number" value={form.minSalary} onChange={set('minSalary')} /></div>
              <div><label style={s.label}>MAX SALARY</label><input style={s.input} type="number" value={form.maxSalary} onChange={set('maxSalary')} /></div>
            </div>
          ) : null}
          <div style={s.section}>HIRING MANAGER</div>
          <div style={row2}>
            <div><label style={s.label}>NAME</label><input style={s.input} value={form.hiringManagerName} onChange={set('hiringManagerName')} /></div>
            <div><label style={s.label}>DESIGNATION</label><input style={s.input} value={form.hiringManagerDesignation} onChange={set('hiringManagerDesignation')} /></div>
          </div>
          <div style={row2}>
            <div><label style={s.label}>TARGET HIRE DATE</label><input style={s.input} type="date" min={targetHireDateInputMin(form.targetHireDate)} value={form.targetHireDate} onChange={set('targetHireDate')} /></div>
            <div><label style={s.label}>STATUS</label><select style={s.select} value={form.status} onChange={set('status')}><option value="draft">Draft</option><option value="published">Published</option><option value="closed">Closed</option></select></div>
          </div>
          <div style={s.section}>ROLE DESCRIPTION</div>
          <label style={s.label}>SKILLS</label>
          <div style={s.skillsWrap}>{form.skills.map((sk) => (<span key={sk} style={s.skillTag}>{sk}<Trash2 size={11} style={{ cursor: 'pointer' }} onClick={() => removeSkill(sk)} /></span>))}</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input style={s.skillInput} placeholder="Add skill..." value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
            <button type="button" style={s.addSkillBtn} onClick={addSkill}><Plus size={13} /> Add</button>
          </div>
          <label style={s.label}>DESCRIPTION</label>
          <textarea style={s.textarea} value={form.description} onChange={set('description')} />

          <div style={s.section}>HIRING PIPELINE</div>
          {isPipelineLocked ? (
            <p style={{ ...s.hint, display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--text-secondary)' }}>
              <Lock size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Pipeline is locked — {applicationCount} candidate{applicationCount === 1 ? '' : 's'} already applied.
                You cannot change the board for this job. Create a new job if you need a different flow.
              </span>
            </p>
          ) : (
            <p style={s.hint}>
              Select the kanban board used when candidates apply to this job. Required for the Pipeline button on the job card.
            </p>
          )}
          <div style={s.kanbanBox}>
            {kanbansLoading ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading pipelines…</div>
            ) : kanbans.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No pipeline loaded. Save the job and a default pipeline will be assigned if needed.
              </div>
            ) : (
              kanbans.map((k) => {
                const active = (isPipelineLocked ? lockedKanbanId : form.kanbanId) === k._id;
                const optionLocked = isPipelineLocked && !active;
                return (
                <div
                  key={k._id}
                  style={s.kanbanOption(active, optionLocked)}
                  onClick={() => {
                    if (isPipelineLocked) {
                      if (!active) {
                        toast.error('Pipeline cannot be changed after candidates have applied to this job.');
                      }
                      return;
                    }
                    setForm((f) => ({ ...f, kanbanId: f.kanbanId === k._id ? '' : k._id }));
                  }}
                >
                  <div style={s.kanbanDot(active)} />
                  <div>
                    <div style={s.kanbanName}>
                      {k.name} {k.isDefault && <span style={{ fontSize: 10, color: 'var(--success)', marginLeft: 6 }}>DEFAULT</span>}
                      {active && isPipelineLocked ? (
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 6 }}>LOCKED</span>
                      ) : null}
                    </div>
                    <div style={s.kanbanStages}>{k.stages?.map((st) => st.name).join(' → ')}</div>
                  </div>
                </div>
                );
              })
            )}
          </div>
          </div>
          <div style={s.footer}>
            <button
              type="button"
              style={{
                ...s.cancelBtn,
                marginRight: 'auto',
                color: 'var(--error)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? <SaveSpinner size={15} /> : <Trash2 size={15} />}
              Delete job
            </button>
            <button type="button" style={s.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={s.saveBtn} disabled={loading}>
              {loading ? <SaveSpinner size={15} /> : <CheckCircle size={15} />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
