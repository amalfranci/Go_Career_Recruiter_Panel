/** Mirrors backend JOB_DELETE_RETENTION_DAYS default. */
export const JOB_DELETE_RETENTION_DAYS = 7;

export function formatLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** `YYYY-MM-DD` for `<input type="date">` from ISO or Date (local timezone). */
export function formatDateForInput(value) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return formatLocalDateString(d);
}

/** Earliest selectable hire date — tomorrow (local). */
export function tomorrowDateInputMin() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatLocalDateString(d);
}

/**
 * `min` for target hire date input.
 * Keeps an existing saved date visible in edit mode even if it is today or earlier.
 */
export function targetHireDateInputMin(existingValue) {
  const tomorrow = tomorrowDateInputMin();
  const saved = formatDateForInput(existingValue);
  if (saved && saved < tomorrow) return saved;
  return tomorrow;
}

export function isHireDateOnOrAfterTomorrow(value) {
  if (!value) return false;
  return formatDateForInput(value) >= tomorrowDateInputMin();
}

export function isHireDateAfterToday(value) {
  if (!value) return false;
  const str = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  return str > formatLocalDateString(new Date());
}

export function formatLifecycleDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function resolveDeleteAtMs({ scheduledDeleteAt, closedAt, retentionDays }) {
  if (scheduledDeleteAt) {
    const ms = new Date(scheduledDeleteAt).getTime();
    if (!Number.isNaN(ms)) return ms;
  }
  if (closedAt) {
    const closedMs = new Date(closedAt).getTime();
    if (!Number.isNaN(closedMs)) {
      return closedMs + retentionDays * 86400000;
    }
  }
  return null;
}

function formatDeleteCountdown(daysLeft) {
  if (daysLeft === 0) return 'Deletes today';
  if (daysLeft === 1) return 'Deletes in 1 day';
  return `Deletes in ${daysLeft} days`;
}

export function getJobLifecycleLabels(job) {
  const raw = job?.raw || job?.rawData || job;
  const status = (raw?.status || job?.status || '').toLowerCase();
  const targetHireDate = raw?.targetHireDate || job?.targetHireDate;
  const closedAt = raw?.closedAt || job?.closedAt;
  const scheduledDeleteAt = raw?.scheduledDeleteAt || job?.scheduledDeleteAt;
  const autoDeleteInDays = raw?.autoDeleteInDays ?? job?.autoDeleteInDays;
  const closedReason = raw?.closedReason || job?.closedReason;
  const retentionDays = raw?.jobDeleteRetentionDays ?? job?.jobDeleteRetentionDays ?? JOB_DELETE_RETENTION_DAYS;

  const now = Date.now();
  const hireMs = targetHireDate ? new Date(targetHireDate).getTime() : null;

  if (status === 'published' && hireMs && !Number.isNaN(hireMs)) {
    if (hireMs < now) {
      return {
        tone: 'warning',
        text: `Hire date passed (${formatLifecycleDate(targetHireDate)}). Closes on next hourly check.`,
      };
    }
    return {
      tone: 'muted',
      text: `Auto-closes after hire date (${formatLifecycleDate(targetHireDate)})`,
    };
  }

  if (status === 'closed') {
    const deleteAtMs = resolveDeleteAtMs({ scheduledDeleteAt, closedAt, retentionDays });
    const deleteLabel = deleteAtMs ? formatLifecycleDate(new Date(deleteAtMs)) : null;

    if (deleteLabel) {
      const daysLeft =
        typeof autoDeleteInDays === 'number' && !Number.isNaN(autoDeleteInDays)
          ? autoDeleteInDays
          : deleteAtMs
            ? Math.max(0, Math.ceil((deleteAtMs - now) / 86400000))
            : null;

      const reason =
        closedReason === 'auto_target_hire_date' ? 'Auto-closed (hire date passed). ' : '';
      const countdown =
        daysLeft !== null && !Number.isNaN(daysLeft)
          ? formatDeleteCountdown(daysLeft)
          : `Auto-deletes on ${deleteLabel}`;

      return {
        tone: 'warning',
        text: `${reason}${countdown} · ${deleteLabel}`,
      };
    }
  }

  return null;
}
