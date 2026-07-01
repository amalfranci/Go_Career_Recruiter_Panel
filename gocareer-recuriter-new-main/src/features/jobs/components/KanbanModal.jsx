import { useState, useEffect } from 'react';
import { X, GripVertical, Plus, CheckCircle, ChevronDown, ChevronUp, Trash2, Upload } from 'lucide-react';
import { createKanban, updateKanban } from '../api/jobs.api.js';
import {
  STAGE_STATUS_OPTIONS,
  appendDraftStage,
  assignStageOrders,
  getStageFieldControls,
  hasDuplicateStageStatuses,
  hasOfferStage,
  isStageStatusTaken,
  normalizePipelineStages,
  syncTerminalStageFlags,
  KANBAN_ACTION_PRESETS,
  normalizeActionName,
  applyKanbanActionPreset,
  getKanbanActionPreset,
} from '../utils/kanbanDefaults.js';
import SaveSpinner from '@/components/shared/SaveSpinner.jsx';
import FormSavingOverlay from '@/components/shared/FormSavingOverlay.jsx';

const keepIconUrl = (url) => {
  if (!url || url.startsWith('blob:')) return '';
  return url;
};

const ACTION_NAME_OPTIONS = KANBAN_ACTION_PRESETS.map(({ value, label }) => ({ value, label }));

const TEMPLATES = [
  {
    name: 'Product Design Pipeline',
    stages: [
      {
        name: 'Applied',
        status: 'applied',
        icon: '',
        title: 'Application Received',
        subtitle: 'Your application is under review',
        description: 'The hiring team is reviewing your portfolio and experience.',
        hasAction: false,
      },
      {
        name: 'Screening',
        status: 'screening',
        icon: '',
        title: 'Prepare Your Portfolio',
        subtitle: 'Showcase your best work',
        description: 'The hiring team will evaluate your design process, problem-solving approach, and impact.',
        hasAction: true,
        hasFileUpload: true,
        action: {
          actionName: 'submit_document',
          actionTitle: 'Submit Document',
          actionDescription: 'Upload your portfolio or case studies for the hiring team to review.',
          actionIcon: '',
        },
      },
      {
        name: 'Technical',
        status: 'technical',
        icon: '',
        title: 'Design Presentation',
        subtitle: 'Technical interview via Google Meet',
        description: 'Present your design work and process to the team.',
        hasAction: true,
        action: {
          actionName: 'accept_online_meeting',
          actionTitle: 'Accept Online Meeting',
          actionDescription: 'Join the technical interview via your online meeting link.',
          actionIcon: '',
        },
      },
      {
        name: 'Final',
        status: 'final',
        icon: '',
        title: 'Final Interview',
        subtitle: 'Meet the leadership team',
        description: 'Final round with the VP of Design and Product team.',
        hasAction: false,
      },
      {
        name: 'Offer',
        status: 'offer',
        icon: '',
        title: 'Offer Extended',
        subtitle: 'Congratulations!',
        description: 'An offer letter has been sent to you. Review and accept to join the team.',
        hasAction: false,
        isFinal: true,
      },
      {
        name: 'Hired',
        status: 'hired',
        icon: '',
        title: 'Hired',
        subtitle: 'Welcome to the team',
        description: 'The candidate has accepted and joined.',
        hasAction: false,
        isHired: true,
      },
      {
        name: 'Rejected',
        status: 'rejected',
        icon: '',
        title: 'Not selected',
        subtitle: 'Application closed',
        description: 'The candidate was not selected for this role.',
        hasAction: false,
        isRejected: true,
      },
    ],
  },
  {
    name: 'Engineering Pipeline',
    stages: [
      {
        name: 'Applied',
        status: 'applied',
        icon: '',
        title: 'Application Submitted',
        subtitle: 'Your application is being reviewed',
        description: 'The engineering team is reviewing your resume and GitHub profile.',
        hasAction: false,
      },
      {
        name: 'Screening',
        status: 'screening',
        icon: '',
        title: 'Know the Company',
        subtitle: 'Intro call with HR',
        description: 'The recruiter wants to understand your motivation, salary expectations, and availability.',
        hasAction: true,
        action: {
          actionName: 'accept_online_meeting',
          actionTitle: 'Accept Online Meeting',
          actionDescription: 'The HR team wants to schedule an introductory call with you.',
          actionIcon: '',
        },
      },
      {
        name: 'Technical',
        status: 'technical',
        icon: '',
        title: 'Technical Assessment',
        subtitle: 'Coding challenge',
        description: 'Complete a coding challenge to demonstrate your problem-solving skills.',
        hasAction: true,
        hasFileUpload: true,
        action: {
          actionName: 'submit_document',
          actionTitle: 'Submit Document',
          actionDescription: 'Complete the technical assessment and upload your submission.',
          actionIcon: '',
        },
      },
      {
        name: 'Offer',
        status: 'offer',
        icon: '',
        title: 'Offer Extended',
        subtitle: 'Congratulations!',
        description: 'Review and accept your offer letter.',
        hasAction: false,
        isFinal: true,
      },
      {
        name: 'Hired',
        status: 'hired',
        icon: '',
        title: 'Hired',
        subtitle: 'Welcome aboard',
        description: 'The candidate has been hired.',
        hasAction: false,
        isHired: true,
      },
      {
        name: 'Rejected',
        status: 'rejected',
        icon: '',
        title: 'Not selected',
        subtitle: 'Application closed',
        description: 'The candidate was not selected.',
        hasAction: false,
        isRejected: true,
      },
    ],
  },
  {
    name: 'Standard 5-Stage',
    stages: [
      {
        name: 'Applied',
        status: 'applied',
        icon: '',
        title: 'Application Received',
        subtitle: 'Under review',
        description: 'Your application is being reviewed by the hiring team.',
        hasAction: false,
      },
      {
        name: 'Review',
        status: 'review',
        icon: '',
        title: 'Resume Review',
        subtitle: 'Screening in progress',
        description: 'The team is evaluating your qualifications and experience.',
        hasAction: false,
      },
      {
        name: 'Shortlist',
        status: 'shortlist',
        icon: '',
        title: 'Shortlisted',
        subtitle: 'You made the cut!',
        description: 'You have been shortlisted for the next round.',
        hasAction: false,
      },
      {
        name: 'Interview',
        status: 'interview',
        icon: '',
        title: 'Interview Scheduled',
        subtitle: 'Meet the team',
        description: 'An interview has been scheduled. Check your email for details.',
        hasAction: false,
      },
      {
        name: 'Offer',
        status: 'offer',
        icon: '',
        title: 'Offer extended',
        subtitle: 'Review your offer',
        description: 'An offer letter has been sent for your review.',
        hasAction: false,
        isFinal: true,
      },
      {
        name: 'Hired',
        status: 'hired',
        icon: '',
        title: 'Hired!',
        subtitle: 'Welcome aboard',
        description: 'Congratulations! You have been selected for the role.',
        hasAction: false,
        isHired: true,
      },
      {
        name: 'Rejected',
        status: 'rejected',
        icon: '',
        title: 'Not selected',
        subtitle: 'Application closed',
        description: 'Thank you for your interest in this role.',
        hasAction: false,
        isRejected: true,
      },
    ],
  },
];

const s = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.55)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 16,
    overflow: 'hidden',
  },
  modal: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    width: 'min(720px, 100%)',
    maxHeight: 'min(90dvh, calc(100dvh - 32px))',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minHeight: 0,
    boxShadow: 'var(--shadow-lg)',
  },
  header: {
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    padding: '20px 24px 16px',
    borderBottom: '1px solid var(--border)',
  },
  scrollBody: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: '20px 24px',
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain',
  },
  title: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' },
  sub: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 },
  closeBtn: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 6, color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' },
  nameInput: {
    width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 14,
    outline: 'none', marginBottom: 20, boxSizing: 'border-box',
  },
  sectionLabel: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 1, marginBottom: 12, marginTop: 24 },
  stageCard: {
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 12, padding: 16, marginBottom: 12,
  },
  stageHeader: {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12,
  },
  stageNum: { fontSize: 13, color: 'var(--text-muted)', width: 20, textAlign: 'center' },
  stageName: { flex: 1, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' },
  finalBadge: { fontSize: 10, color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '3px 10px', borderRadius: 20, fontWeight: 600 },
  expandBtn: { background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', padding: 4 },
  deleteBtn: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', padding: 4 },
  stageDetails: { display: 'grid', gap: 12 },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' },
  input: {
    width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '8px 12px', color: 'var(--text-primary)', fontSize: 13,
    outline: 'none', boxSizing: 'border-box',
  },
  textarea: {
    width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '8px 12px', color: 'var(--text-primary)', fontSize: 13,
    outline: 'none', boxSizing: 'border-box', minHeight: 60, resize: 'vertical', fontFamily: 'inherit',
  },
  select: {
    width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 8, padding: '8px 12px', color: 'var(--text-primary)', fontSize: 13,
    outline: 'none', boxSizing: 'border-box', cursor: 'pointer',
  },
  checkbox: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 },
  actionSection: {
    marginTop: 12, padding: 12, background: 'var(--bg-card)',
    border: '1px solid var(--border)', borderRadius: 8,
  },
  fileUpload: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 12px', borderRadius: 8, border: '1px dashed var(--border)',
    background: 'var(--bg-secondary)', cursor: 'pointer', transition: 'all 0.15s',
  },
  fileUploadLabel: {
    fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer',
  },
  filePreview: {
    width: 40, height: 40, borderRadius: 6, objectFit: 'cover',
    border: '1px solid var(--border)',
  },
  addBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%', padding: '12px', borderRadius: 10, border: '1px dashed var(--border)',
    background: 'transparent', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
  templatesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: 20 },
  templateCard: (active) => ({
    background: active ? 'rgba(124,58,237,0.15)' : 'var(--bg-card)',
    border: `1px solid ${active ? '#7c3aed' : 'var(--border)'}`,
    borderRadius: 12, padding: '14px', cursor: 'pointer', transition: 'all 0.15s',
  }),
  templateName: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 },
  templateStages: { fontSize: 12, color: 'var(--text-secondary)' },
  footer: {
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    flexWrap: 'wrap',
    borderTop: '1px solid var(--border)',
    padding: '16px 24px 20px',
    background: 'var(--bg-card)',
  },
  cancelBtn: { padding: '10px 24px', borderRadius: 10, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  saveBtn: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 24px', borderRadius: 10, border: 'none',
    background: 'var(--accent-purple)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
};

export default function KanbanModal({ onClose, onSaved, kanban: initialKanban }) {
  const isEdit = Boolean(initialKanban?._id);
  const [name, setName] = useState('My Pipeline');
  const [stages, setStages] = useState(TEMPLATES[0].stages.map((s, i) => ({ ...s, order: i + 1 })));
  const [expandedStage, setExpandedStage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stageIconFiles, setStageIconFiles] = useState({});
  const [actionIconFiles, setActionIconFiles] = useState({});

  useEffect(() => {
    if (!initialKanban?._id) return;
    setName(initialKanban.name || 'My Pipeline');
    const sorted = [...(initialKanban.stages || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setStages(normalizePipelineStages(sorted.map((s, i) => {
      const hasAction = Boolean(s.hasAction);
      const normalizedActionName = hasAction && s.action?.actionName
        ? normalizeActionName(s.action.actionName)
        : '';
      const preset = getKanbanActionPreset(normalizedActionName);
      return {
        ...s,
        order: s.order ?? i + 1,
        hasAction,
        hasFileUpload: Boolean(s.hasFileUpload) || Boolean(preset?.hasFileUpload),
        action: hasAction
          ? {
              actionName: normalizedActionName,
              actionTitle: s.action?.actionTitle || preset?.actionTitle || '',
              actionDescription: s.action?.actionDescription || preset?.actionDescription || '',
              actionIcon: s.action?.actionIcon || '',
            }
          : null,
      };
    })));
    setExpandedStage(null);
    setStageIconFiles({});
    setActionIconFiles({});
  }, [initialKanban?._id]);

  const handleFileChange = (e, stageIndex, isActionIcon = false) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      // Store file and create preview URL
      const previewUrl = URL.createObjectURL(file);
      
      if (isActionIcon) {
        setActionIconFiles(prev => ({ ...prev, [stageIndex]: file }));
        updateStage(stageIndex, 'action.actionIcon', previewUrl);
      } else {
        setStageIconFiles(prev => ({ ...prev, [stageIndex]: file }));
        updateStage(stageIndex, 'icon', previewUrl);
      }
    }
  };

  const applyTemplate = (tpl) => {
    setName(tpl.name);
    setStages(normalizePipelineStages(tpl.stages.map((s, i) => ({
      ...s,
      order: i + 1,
      isFinal: Boolean(s.isFinal),
      isHired: Boolean(s.isHired),
      isRejected: Boolean(s.isRejected),
    }))));
    setExpandedStage(null);
    // Clear file states
    setStageIconFiles({});
    setActionIconFiles({});
  };

  const addStage = () => {
    if (stages.length >= STAGE_STATUS_OPTIONS.length) {
      alert('All stage statuses are already in use. Change or remove a stage before adding another.');
      return;
    }
    const { stages: updated, index } = appendDraftStage(stages);
    setStages(updated);
    setExpandedStage(index);
  };

  const removeStage = (i) => {
    setStages(assignStageOrders(stages.filter((_, idx) => idx !== i)));
    setExpandedStage(null);
  };

  const updateStage = (i, field, value) => {
    const updated = [...stages];
    if (field === 'action.actionName') {
      updated[i] = applyKanbanActionPreset(updated[i], value);
      setStages(updated);
      return;
    }
    if (field.startsWith('action.')) {
      const actionField = field.split('.')[1];
      if (!updated[i].action) {
        updated[i].action = { actionName: '', actionTitle: '', actionDescription: '', actionIcon: '' };
      }
      updated[i] = { ...updated[i], action: { ...updated[i].action, [actionField]: value } };
    } else if (field === 'status') {
      if (isStageStatusTaken(stages, value, i)) {
        const label = STAGE_STATUS_OPTIONS.find((opt) => opt.value === value)?.label || value;
        alert(`Stage status "${label}" is already used by another stage.`);
        return;
      }
      const option = STAGE_STATUS_OPTIONS.find((opt) => opt.value === value);
      const next = { ...updated[i], status: value };
      if (option && /^Stage \d+$/i.test(String(next.name || '').trim())) {
        next.name = option.defaultName || option.label;
      }
      updated[i] = next;
      setStages(syncTerminalStageFlags(updated));
      return;
    } else if (field === 'hasAction') {
      if (value === true) {
        if (!updated[i].action) {
          updated[i].action = { actionName: '', actionTitle: '', actionDescription: '', actionIcon: '' };
        }
      } else {
        updated[i].action = null;
        updated[i].hasFileUpload = false;
      }
      updated[i] = { ...updated[i], [field]: value };
    } else {
      updated[i] = { ...updated[i], [field]: value };
    }
    setStages(updated);
  };

  const handleSave = async () => {
    const pipelineStages = normalizePipelineStages(stages);

    if (!hasOfferStage(pipelineStages)) {
      alert(
        'Your pipeline must include one Offer stage (Stage Status = "Offer").\n\n'
        + 'Final Round is optional. If you removed Offer by mistake, add a stage with Stage Status = Offer.',
      );
      return;
    }

    const rejectedStages = pipelineStages.filter((s) => s.isRejected);
    const hiredStages = pipelineStages.filter((s) => s.isHired);

    if (rejectedStages.length > 1) {
      alert('You can have at most one rejected stage.');
      return;
    }

    if (hiredStages.length > 1) {
      alert('You can have at most one hired stage.');
      return;
    }

    const overlap = pipelineStages.some(
      (s) => [s.isFinal, s.isRejected, s.isHired].filter(Boolean).length > 1,
    );
    if (overlap) {
      alert('A stage cannot be offer, hired, and rejected at the same time.');
      return;
    }

    if (hasDuplicateStageStatuses(pipelineStages)) {
      alert('Each stage must have a unique Stage Status. Duplicate statuses are not allowed.');
      return;
    }
    
    for (let i = 0; i < pipelineStages.length; i++) {
      const stage = pipelineStages[i];
      if (!stage.name || !stage.status) {
        alert(`Stage ${i + 1}: Name and Status are required`);
        return;
      }
      if (stage.hasAction) {
        if (!stage.action?.actionName || !stage.action?.actionTitle) {
          alert(`Stage ${i + 1}: Action Name and Action Title are required when "Requires candidate action" is checked`);
          return;
        }
      }
    }

    setLoading(true);
    try {
      const orderedStages = pipelineStages;
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', name);
      
      // Clean up stages and prepare for sending
      const cleanedStages = orderedStages.map((s, i) => {
        const preset = getKanbanActionPreset(s.action?.actionName);
        const hasFileUpload = Boolean(s.hasFileUpload) || Boolean(preset?.hasFileUpload);
        const stage = {
          name: s.name,
          status: s.status,
          order: s.order,
          icon: stageIconFiles[i] ? '' : (isEdit ? keepIconUrl(s.icon) : ''),
          title: s.title || '',
          subtitle: s.subtitle || '',
          description: s.description || '',
          hasAction: Boolean(s.hasAction),
          hasFileUpload: s.hasAction ? hasFileUpload : false,
          isFinal: Boolean(s.isFinal),
          isHired: Boolean(s.isHired),
          isRejected: Boolean(s.isRejected),
        };

        if (s.hasAction && s.action) {
          stage.action = {
            actionName: s.action.actionName || '',
            actionTitle: s.action.actionTitle || '',
            actionDescription: s.action.actionDescription || '',
            actionIcon: actionIconFiles[i] ? '' : (isEdit ? keepIconUrl(s.action.actionIcon) : ''),
          };
        } else {
          stage.action = null;
        }

        return stage;
      });
      
      formData.append('stages', JSON.stringify(cleanedStages));
      
      // Append stage icon files
      Object.keys(stageIconFiles).forEach(index => {
        formData.append(`stages[${index}][iconFile]`, stageIconFiles[index]);
      });
      
      // Append action icon files
      Object.keys(actionIconFiles).forEach(index => {
        formData.append(`stages[${index}][action][iconFile]`, actionIconFiles[index]);
      });
      
      console.log('Sending payload:', {
        name,
        stages: cleanedStages,
        stageIconFiles: Object.keys(stageIconFiles),
        actionIconFiles: Object.keys(actionIconFiles),
      });
      
      const res = isEdit
        ? await updateKanban(initialKanban._id, formData)
        : await createKanban(formData);
      onSaved(res.data?.data);
      onClose();
    } catch (e) {
      console.error('Save error:', e);
      alert(e.response?.data?.message || 'Failed to save pipeline');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.overlay}>
      <div style={{ ...s.modal, position: 'relative' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <FormSavingOverlay show={loading} label="Saving pipeline…" />
        <div style={s.header}>
          <div style={{ minWidth: 0 }}>
            <div style={s.title}>{isEdit ? 'Edit Kanban Pipeline' : 'Create Kanban Pipeline'}</div>
            <div style={s.sub}>{isEdit ? 'Update stages and candidate-facing metadata.' : 'Create stages with rich metadata for candidate experience.'}</div>
          </div>
          <button type="button" style={s.closeBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={s.scrollBody}>
        <input style={s.nameInput} placeholder="Pipeline name..." value={name} onChange={(e) => setName(e.target.value)} />

        {!isEdit && (
        <>
        <div style={s.sectionLabel}>QUICK TEMPLATES</div>
        <div style={s.templatesGrid}>
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.name}
              style={s.templateCard(name === tpl.name)}
              onClick={() => applyTemplate(tpl)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={s.templateName}>{tpl.name}</div>
              <div style={s.templateStages}>{tpl.stages.length} stages</div>
            </div>
          ))}
        </div>
        </>
        )}

        <div style={s.sectionLabel}>PIPELINE STAGES</div>
        {stages.map((st, i) => {
          const controls = getStageFieldControls(st);
          const disabledLabelStyle = {
            fontSize: 13,
            color: 'var(--text-muted)',
            cursor: 'not-allowed',
          };
          const enabledLabelStyle = {
            fontSize: 13,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          };
          return (
          <div key={i} style={s.stageCard}>
            <div style={s.stageHeader}>
              <GripVertical size={16} color="var(--text-muted)" />
              <span style={s.stageNum}>{st.order}</span>
              <span style={s.stageName}>{st.status || st.name}</span>
              {st.isFinal && <span style={s.finalBadge}>OFFER</span>}
              <button style={s.expandBtn} onClick={() => setExpandedStage(expandedStage === i ? null : i)}>
                {expandedStage === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {stages.length > 2 && (
                <button style={s.deleteBtn} onClick={() => removeStage(i)}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            {expandedStage === i && (
              <div style={s.stageDetails}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={s.inputGroup}>
                    <label style={s.label}>Stage Name</label>
                    <input style={s.input} value={st.name} onChange={(e) => updateStage(i, 'name', e.target.value)} />
                  </div>
                  <div style={s.inputGroup}>
                    <label style={s.label}>Stage Status *</label>
                    <select style={s.select} value={st.status || ''} onChange={(e) => updateStage(i, 'status', e.target.value)}>
                      <option value="">Select status</option>
                      {STAGE_STATUS_OPTIONS.map((opt) => {
                        const taken = isStageStatusTaken(stages, opt.value, i);
                        return (
                          <option key={opt.value} value={opt.value} disabled={taken}>
                            {opt.label}{taken ? ' (already used)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div style={s.inputGroup}>
                  <label style={s.label}>Stage Icon (Image)</label>
                  <div style={s.fileUpload} onClick={() => document.getElementById(`icon-${i}`).click()}>
                    {st.icon ? (
                      <img src={st.icon} alt="Icon" style={s.filePreview} />
                    ) : (
                      <Upload size={16} color="var(--text-secondary)" />
                    )}
                    <span style={s.fileUploadLabel}>
                      {st.icon ? 'Change icon' : 'Upload icon'}
                    </span>
                    <input
                      id={`icon-${i}`}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleFileChange(e, i, false)}
                    />
                  </div>
                </div>

                <div style={s.inputGroup}>
                  <label style={s.label}>Title (shown to candidate)</label>
                  <input style={s.input} value={st.title} onChange={(e) => updateStage(i, 'title', e.target.value)} />
                </div>

                <div style={s.inputGroup}>
                  <label style={s.label}>Subtitle</label>
                  <input style={s.input} value={st.subtitle} onChange={(e) => updateStage(i, 'subtitle', e.target.value)} />
                </div>

                <div style={s.inputGroup}>
                  <label style={s.label}>Description</label>
                  <textarea style={s.textarea} value={st.description} onChange={(e) => updateStage(i, 'description', e.target.value)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={s.checkbox}>
                    <input
                      type="checkbox"
                      id={`isFinal-${i}`}
                      checked={controls.offer.checked}
                      disabled={controls.offer.disabled}
                      readOnly
                    />
                    <label
                      htmlFor={`isFinal-${i}`}
                      style={controls.offer.disabled ? disabledLabelStyle : enabledLabelStyle}
                    >
                      Offer stage (needs offer letter)
                    </label>
                  </div>

                  <div style={s.checkbox}>
                    <input
                      type="checkbox"
                      id={`isHired-${i}`}
                      checked={controls.hired.checked}
                      disabled={controls.hired.disabled}
                      readOnly
                    />
                    <label
                      htmlFor={`isHired-${i}`}
                      style={controls.hired.disabled ? disabledLabelStyle : enabledLabelStyle}
                    >
                      Hired stage
                    </label>
                  </div>

                  <div style={s.checkbox}>
                    <input
                      type="checkbox"
                      id={`isRejected-${i}`}
                      checked={controls.rejected.checked}
                      disabled={controls.rejected.disabled}
                      readOnly
                    />
                    <label
                      htmlFor={`isRejected-${i}`}
                      style={controls.rejected.disabled ? disabledLabelStyle : enabledLabelStyle}
                    >
                      Rejected stage
                    </label>
                  </div>
                </div>

                {controls.showTerminalHint && (
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                    Offer, Hired, and Rejected are set from Stage Status only — choose Offer, Hired, or Rejected above.
                  </p>
                )}

                <div style={s.checkbox}>
                  <input
                    type="checkbox"
                    id={`hasAction-${i}`}
                    checked={st.hasAction}
                    disabled={controls.candidateAction.disabled}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      updateStage(i, 'hasAction', isChecked);
                      if (isChecked && expandedStage !== i) {
                        setExpandedStage(i);
                      }
                    }}
                  />
                  <label
                    htmlFor={`hasAction-${i}`}
                    style={controls.candidateAction.disabled ? disabledLabelStyle : enabledLabelStyle}
                  >
                    Requires candidate action *
                  </label>
                </div>

                {st.hasAction && !controls.candidateAction.disabled && (
                  <div style={s.actionSection}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                      ACTION DETAILS * (Required)
                    </div>
                    <div style={{ display: 'grid', gap: 12 }}>
                      <div style={s.inputGroup}>
                        <label style={s.label}>Action Name * (Required)</label>
                        <select
                          style={s.select}
                          value={normalizeActionName(st.action?.actionName) || ''}
                          onChange={(e) => updateStage(i, 'action.actionName', e.target.value)}
                          required
                        >
                          <option value="">Select action</option>
                          {ACTION_NAME_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>

                      {st.hasFileUpload ? (
                        <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>
                          Candidates will be asked to upload a document for this stage.
                        </p>
                      ) : null}
                      
                      <div style={s.inputGroup}>
                        <label style={s.label}>Action Icon (Image)</label>
                        <div style={s.fileUpload} onClick={() => document.getElementById(`action-icon-${i}`).click()}>
                          {st.action?.actionIcon ? (
                            <img src={st.action.actionIcon} alt="Action Icon" style={s.filePreview} />
                          ) : (
                            <Upload size={16} color="var(--text-secondary)" />
                          )}
                          <span style={s.fileUploadLabel}>
                            {st.action?.actionIcon ? 'Change icon' : 'Upload icon'}
                          </span>
                          <input
                            id={`action-icon-${i}`}
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => handleFileChange(e, i, true)}
                          />
                        </div>
                      </div>

                      <div style={s.inputGroup}>
                        <label style={s.label}>Action Title * (Required)</label>
                        <input
                          style={s.input}
                          value={st.action?.actionTitle || ''}
                          onChange={(e) => updateStage(i, 'action.actionTitle', e.target.value)}
                          placeholder="e.g., Accept Online Meeting"
                          required
                        />
                      </div>
                      <div style={s.inputGroup}>
                        <label style={s.label}>Action Description</label>
                        <textarea
                          style={s.textarea}
                          value={st.action?.actionDescription || ''}
                          onChange={(e) => updateStage(i, 'action.actionDescription', e.target.value)}
                          placeholder="Provide details about the action..."
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          );
        })}

        <button type="button" style={s.addBtn} onClick={addStage}>
          <Plus size={16} /> Add Stage
        </button>
        </div>

        <div style={s.footer}>
          <button type="button" style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button type="button" style={s.saveBtn} onClick={handleSave} disabled={loading}>
            {loading ? <SaveSpinner size={15} /> : <CheckCircle size={15} />}
            {loading ? 'Saving...' : isEdit ? 'Update Pipeline' : 'Save Pipeline'}
          </button>
        </div>
      </div>
    </div>
  );
}
