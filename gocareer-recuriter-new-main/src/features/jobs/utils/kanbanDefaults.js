/** Canonical hiring flow order (lower = earlier in the pipeline). */
export const HIRING_STAGE_ORDER = {
  applied: 10,
  review: 20,
  screening: 30,
  shortlist: 40,
  technical: 50,
  interview: 60,
  final: 70,
  offer: 80,
  hired: 90,
  rejected: 100,
};

export const STAGE_STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied', defaultName: 'Applied' },
  { value: 'review', label: 'Review', defaultName: 'Review' },
  { value: 'screening', label: 'Screening', defaultName: 'Screening' },
  { value: 'shortlist', label: 'Shortlist', defaultName: 'Shortlist' },
  { value: 'technical', label: 'Technical', defaultName: 'Technical' },
  { value: 'interview', label: 'Interview', defaultName: 'Interview' },
  { value: 'final', label: 'Final Round', defaultName: 'Final Round' },
  { value: 'offer', label: 'Offer', defaultName: 'Offer' },
  { value: 'hired', label: 'Hired', defaultName: 'Hired' },
  { value: 'rejected', label: 'Rejected', defaultName: 'Rejected' },
];

export function getStageStatusRank(status) {
  const key = String(status || '').trim().toLowerCase();
  return HIRING_STAGE_ORDER[key] ?? 55;
}

export function assignStageOrders(stages) {
  return stages.map((stage, index) => ({ ...stage, order: index + 1 }));
}

export function sortStagesByHiringOrder(stages) {
  return [...stages].sort((a, b) => {
    const rankDiff = getStageStatusRank(a.status) - getStageStatusRank(b.status);
    if (rankDiff !== 0) return rankDiff;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

export function findInsertIndexForStatus(stages, status) {
  const newRank = getStageStatusRank(status);
  for (let i = 0; i < stages.length; i += 1) 
    {
    if (getStageStatusRank(stages[i].status) > newRank) {
      return i;
    }
  }
  return stages.length;
}

export function insertStageByHiringOrder(stages, newStage) {
  const insertIndex = findInsertIndexForStatus(stages, newStage.status);
  const updated = [...stages];
  updated.splice(insertIndex, 0, newStage);
  return { stages: normalizePipelineStages(updated), insertIndex };
}

export function appendDraftStage(stages) {
  const newStage = {
    name: `Stage ${stages.length + 1}`,
    status: '',
    icon: '',
    title: 'New Stage',
    subtitle: 'Stage subtitle',
    description: 'Stage description',
    hasAction: false,
    hasFileUpload: false,
    action: {
      actionName: '',
      actionTitle: '',
      actionDescription: '',
      actionIcon: '',
    },
    isFinal: false,
    isHired: false,
    isRejected: false,
  };
  const updated = [...stages, newStage];
  return {
    stages: assignStageOrders(updated),
    index: updated.length - 1,
  };
}

export function reorderStageAfterStatusChange(stages, stageIndex, newStatus) {
  const stage = { ...stages[stageIndex], status: newStatus };
  const option = STAGE_STATUS_OPTIONS.find((opt) => opt.value === newStatus);
  if (option && /^Stage \d+$/i.test(String(stage.name || '').trim())) {
    stage.name = option.defaultName || option.label;
  }
  const without = stages.filter((_, index) => index !== stageIndex);
  const insertIndex = findInsertIndexForStatus(without, newStatus);
  const updated = [...without];
  updated.splice(insertIndex, 0, stage);
  return { stages: normalizePipelineStages(updated), insertIndex };
}

/** Pick the default pipeline, or the first available one. */
export function pickDefaultKanbanId(kanbans = []) {
  if (!kanbans.length) return '';
  const preferred = kanbans.find((k) => k.isDefault) || kanbans[0];
  return preferred?._id || '';
}

export function isStageStatusTaken(stages, status, excludeIndex = -1) {
  if (!status) return false;
  const key = String(status).trim().toLowerCase();
  return stages.some(
    (s, idx) => idx !== excludeIndex && String(s.status || '').trim().toLowerCase() === key,
  );
}

export function firstAvailableStageStatus(stages, options = STAGE_STATUS_OPTIONS) {
  const used = new Set(
    stages.map((s) => String(s.status || '').trim().toLowerCase()).filter(Boolean),
  );
  return options.find((opt) => !used.has(opt.value)) || null;
}

export function hasDuplicateStageStatuses(stages) {
  const seen = new Set();
  for (const s of stages) {
    const key = String(s.status || '').trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

export function syncTerminalStageFlags(stages) {
  return stages.map((stage) => {
    const status = String(stage.status || '').trim().toLowerCase();
    const isTerminal = status === 'offer' || status === 'hired' || status === 'rejected';
    return {
      ...stage,
      isFinal: status === 'offer',
      isHired: status === 'hired',
      isRejected: status === 'rejected',
      ...(isTerminal
        ? { hasAction: false, action: null, hasFileUpload: false }
        : {}),
    };
  });
}

/**
 * Which stage fields can be edited for the current Stage Status.
 * Offer / Hired / Rejected flags are driven by status only (not early pipeline stages).
 */
export function getStageFieldControls(stage) {
  const status = String(stage.status || '').trim().toLowerCase();
  const isOffer = status === 'offer';
  const isHired = status === 'hired';
  const isRejected = status === 'rejected';
  const isTerminal = isOffer || isHired || isRejected;
  const isPreTerminal = Boolean(status) && !isTerminal;

  return {
    offer: { disabled: !isOffer, checked: isOffer },
    hired: { disabled: !isHired, checked: isHired },
    rejected: { disabled: !isRejected, checked: isRejected },
    candidateAction: { disabled: isTerminal },
    candidateFileUpload: { disabled: isTerminal },
    showTerminalHint: isPreTerminal,
  };
}

export function hasOfferStage(stages) {
  return stages.some((stage) => String(stage.status || '').trim().toLowerCase() === 'offer');
}

/** Canonical recruiter action types for pipeline stages. */
export const KANBAN_ACTION_PRESETS = [
  {
    value: 'accept_online_meeting',
    label: 'Accept Online Meeting',
    actionTitle: 'Accept Online Meeting',
    actionDescription:
      'Confirm your availability and accept the scheduled online meeting invitation from the hiring team.',
    hasFileUpload: false,
  },
  {
    value: 'accept_offer',
    label: 'Accept Offer',
    actionTitle: 'Accept Offer',
    actionDescription:
      'Review the offer details and confirm your acceptance to proceed with onboarding.',
    hasFileUpload: false,
  },
  {
    value: 'submit_document',
    label: 'Submit Document',
    actionTitle: 'Submit Document',
    actionDescription:
      'Upload the requested document so the hiring team can continue reviewing your application.',
    hasFileUpload: true,
  },
];

/** Map legacy action names to the current preset values. */
export const LEGACY_ACTION_NAME_MAP = {
  accept_google_meet: 'accept_online_meeting',
  accept_zoom_call: 'accept_online_meeting',
  accept_teams_call: 'accept_online_meeting',
  accept_hr_call: 'accept_online_meeting',
  schedule_interview: 'accept_online_meeting',
  complete_assessment: 'submit_document',
  portfolio_review: 'submit_document',
  submit_documents: 'submit_document',
};

export function normalizeActionName(actionName) {
  const key = String(actionName || '').trim();
  if (!key) return '';
  return LEGACY_ACTION_NAME_MAP[key] || key;
}

export function getKanbanActionPreset(actionName) {
  const normalized = normalizeActionName(actionName);
  return KANBAN_ACTION_PRESETS.find((preset) => preset.value === normalized) || null;
}

export function applyKanbanActionPreset(stage, actionName) {
  const preset = getKanbanActionPreset(actionName);
  if (!preset) {
    return {
      ...stage,
      hasFileUpload: false,
      action: {
        ...(stage.action || {}),
        actionName: actionName || '',
      },
    };
  }
  return {
    ...stage,
    hasFileUpload: preset.hasFileUpload,
    action: {
      ...(stage.action || {}),
      actionName: preset.value,
      actionTitle: preset.actionTitle,
      actionDescription: preset.actionDescription,
    },
  };
}

/** True when a kanban stage requires scheduling an online meeting (Accept Online Meeting action). */
export function isOnlineMeetingActionStage(stageName, kanban) {
  if (!stageName || !kanban?.stages?.length) return false;
  const stage = kanban.stages.find((s) => s.name === stageName);
  if (!stage?.hasAction || !stage.action?.actionName) return false;
  return normalizeActionName(stage.action.actionName) === 'accept_online_meeting';
}

export function normalizePipelineStages(stages) {
  return assignStageOrders(sortStagesByHiringOrder(syncTerminalStageFlags(stages)));
}
