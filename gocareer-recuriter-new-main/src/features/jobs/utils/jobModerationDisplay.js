/** Recruiter-facing job status including AI moderation states. */
export const MODERATION_STATUS = {
  PENDING_REVIEW: 'pending_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

const MODERATION_STYLES = {
  pending_review: {
    label: 'Under review',
    bg: '#eff6ff',
    color: '#1d4ed8',
    dot: '#3b82f6',
  },
  rejected: {
    label: 'Not approved',
    bg: '#fef2f2',
    color: '#b91c1c',
    dot: '#ef4444',
  },
};

export function resolveModerationJob(job) {
  if (!job) return job;
  if (job.moderationStatus != null || job.moderationNote != null) return job;
  return job.raw ?? job;
}

export function getModerationRejectionReason(job) {
  const source = resolveModerationJob(job);
  if (source?.moderationStatus !== MODERATION_STATUS.REJECTED) return null;
  const note = String(source.moderationNote || '').trim();
  return note || 'This job was not approved by the admin team.';
}

export function isJobNotApproved(job) {
  return resolveModerationJob(job)?.moderationStatus === MODERATION_STATUS.REJECTED;
}

export function isJobPendingReview(job) {
  return resolveModerationJob(job)?.moderationStatus === MODERATION_STATUS.PENDING_REVIEW;
}

/**
 * Status badge for job cards/tables — moderation overrides draft when flagged.
 */
export function resolveJobStatusDisplay(job) {
  const source = resolveModerationJob(job);
  const moderation = source?.moderationStatus;
  if (moderation === MODERATION_STATUS.PENDING_REVIEW) {
    return { key: 'pending_review', ...MODERATION_STYLES.pending_review };
  }
  if (moderation === MODERATION_STATUS.REJECTED) {
    return { key: 'rejected', ...MODERATION_STYLES.rejected };
  }

  const status = (job?.status || 'draft').toLowerCase();
  if (status === 'published' || status === 'active') {
    return { key: 'published', label: 'Published', bg: '#ecfdf5', color: '#047857', dot: '#10b981' };
  }
  if (status === 'closed') {
    return { key: 'closed', label: 'Closed', bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' };
  }
  return { key: 'draft', label: 'Draft', bg: '#fffbeb', color: '#b45309', dot: '#f59e0b' };
}

export function getJobStatusTailwind(job) {
  const d = resolveJobStatusDisplay(job);
  if (d.key === 'pending_review') {
    return {
      label: d.label,
      className: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
      dot: 'bg-blue-500',
    };
  }
  if (d.key === 'rejected') {
    return {
      label: d.label,
      className: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
      dot: 'bg-rose-500',
    };
  }
  if (d.key === 'published') {
    return {
      label: d.label,
      className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      dot: 'bg-emerald-500',
    };
  }
  if (d.key === 'closed') {
    return {
      label: d.label,
      className: 'bg-muted text-muted-foreground',
      dot: 'bg-muted-foreground',
    };
  }
  return {
    label: d.label,
    className: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  };
}
