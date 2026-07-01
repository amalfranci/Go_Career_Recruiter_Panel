import { getKanbanId } from './kanbanUsage.js';
import { getJobLifecycleLabels } from './jobLifecycle.js';

export function resolveJobType(job) {
  if (job?.selectedType === 'consultant' || job?.isConsultancy) return 'consultant';
  if (job?.selectedType === 'internship') return 'internship';
  return job?.selectedType || 'job';
}

export function normalizeJobForCard(job) {
  const typeKey = resolveJobType(job);
  const posted = job.postedAt || job.createdAt;
  const kanban = job.kanbanId;
  const lifecycle = getJobLifecycleLabels(job);

  return {
    id: job._id || job.id,
    title: job.title,
    department: job.department?.name || job.department || '—',
    location: job.location || 'Remote',
    status: (job.status || 'draft').toLowerCase(),
    selectedType: typeKey,
    workSetup: job.workSetup,
    employmentType: job.employmentType,
    experienceLevel: job.experienceLevel,
    skills: Array.isArray(job.skills) ? job.skills : [],
    daysOpen: posted ? Math.max(0, Math.floor((Date.now() - new Date(posted)) / 86400000)) : 0,
    targetHireDate: job.targetHireDate || null,
    closedAt: job.closedAt || null,
    scheduledDeleteAt: job.scheduledDeleteAt || null,
    autoDeleteInDays: job.autoDeleteInDays ?? null,
    closedReason: job.closedReason || null,
    lifecycleLabel: lifecycle?.text || null,
    lifecycleTone: lifecycle?.tone || null,
    manager: job.hiringManager?.name || '—',
    managerRole: job.hiringManager?.designation || 'Hiring manager',
    companyName: job.recruiterId?.companyName || null,
    kanbanId: getKanbanId(job),
    kanbanName: typeof kanban === 'object' && kanban?.name ? kanban.name : 'No pipeline assigned',
    kanbanStageCount: typeof kanban === 'object' && kanban?.stages?.length ? kanban.stages.length : 0,
    moderationStatus: job.moderationStatus ?? null,
    moderationNote: job.moderationNote ?? null,
    genuineScore: job.genuineScore ?? null,
    metrics: {
      total: job.pipelineMetrics?.total ?? job.applicantsCount ?? job.applicationCount ?? 0,
      applied: job.pipelineMetrics?.applied ?? 0,
      interview: job.pipelineMetrics?.interview ?? 0,
      offered: job.pipelineMetrics?.offered ?? 0,
    },
    raw: job,
  };
}
