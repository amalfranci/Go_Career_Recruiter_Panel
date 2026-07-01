const TYPE_LABELS = {
  job: 'Jobs',
  internship: 'Internships',
  consultant: 'Consultant',
};

const EMP_LABELS = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
};

export function getKanbanId(job) {
  const k = job?.kanbanId;
  if (!k) return null;
  if (typeof k === 'string') return k;
  if (k._id != null) return String(k._id);
  if (typeof k.toString === 'function') {
    const s = k.toString();
    if (s && s !== '[object Object]') return s;
  }
  return null;
}

/** @returns {Record<string, { jobs: object[], typeCounts: Record<string, number>, employmentCounts: Record<string, number> }>} */
export function buildKanbanUsageMap(jobs = []) {
  const map = {};
  for (const job of jobs) {
    const key = getKanbanId(job);
    if (!key) continue;
    if (!map[key]) {
      map[key] = { jobs: [], typeCounts: {}, employmentCounts: {} };
    }
    map[key].jobs.push(job);
    const type = job.selectedType || 'job';
    map[key].typeCounts[type] = (map[key].typeCounts[type] || 0) + 1;
    if (job.employmentType) {
      map[key].employmentCounts[job.employmentType] =
        (map[key].employmentCounts[job.employmentType] || 0) + 1;
    }
  }
  return map;
}

export function formatUsageSummary(usage) {
  if (!usage?.jobs?.length) return { chips: [], jobTitles: [] };
  const chips = Object.entries(usage.typeCounts).map(([type, count]) => ({
    key: type,
    label: `${TYPE_LABELS[type] || type} (${count})`,
  }));
  const empChips = Object.entries(usage.employmentCounts).map(([emp, count]) => ({
    key: `emp-${emp}`,
    label: `${EMP_LABELS[emp] || emp} (${count})`,
  }));
  return {
    chips: [...chips, ...empChips],
    jobTitles: usage.jobs.map((j) => j.title).filter(Boolean),
  };
}

/** Pipeline stages cannot be edited once any candidate has applied on a job using this board. */
export function isPipelineEditLocked(kanban) {
  return (kanban?.applicationCount ?? 0) > 0;
}
