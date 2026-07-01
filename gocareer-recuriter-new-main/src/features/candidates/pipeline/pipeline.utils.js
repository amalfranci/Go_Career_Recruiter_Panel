import { resolveTotalExperienceYears, formatExperienceYears } from '../../../utils/candidateExperience.js';

export const initials = (n = '') =>
  n
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

const AVATAR_COLORS = ['#7C5CFF', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

export const avatarColor = (id = '') => AVATAR_COLORS[(id?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

export function formatAppliedDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function stageStatusLabel(stage, dateValue) {
  const date = formatAppliedDate(dateValue);
  if (!date) return null;
  const s = String(stage || '').toLowerCase();
  if (/applied/i.test(s)) return `Applied on ${date}`;
  if (/screen/i.test(s)) return `Screening on ${date}`;
  if (/technical|tech/i.test(s)) return `Tech Round on ${date}`;
  if (/^hr/i.test(s)) return `HR Round on ${date}`;
  if (/final/i.test(s)) return `Final Round on ${date}`;
  if (/offer/i.test(s)) return `Offered on ${date}`;
  if (/hired/i.test(s)) return `Hired on ${date}`;
  if (/reject/i.test(s)) return `Rejected on ${date}`;
  return `Updated on ${date}`;
}

export function normalizeCandidateApp(app) {
  const candidate = app.candidateId || {};
  const skills = Array.isArray(candidate.skills)
    ? candidate.skills
    : Array.isArray(app.skills)
      ? app.skills
      : [];
  const stageDate = app.movedAt || app.updatedAt || app.appliedAt || app.createdAt;
  const experienceYears = resolveTotalExperienceYears(candidate) ?? app.experienceYears;
  const experienceLabel = formatExperienceYears(experienceYears);
  return {
    id: app._id,
    raw: app,
    name: candidate.name || 'Unknown',
    email: candidate.email || candidate.phone || '—',
    experience: experienceLabel ? `${experienceLabel} Years` : candidate.experience || null,
    location: candidate.location || app.location || null,
    appliedDate: formatAppliedDate(app.appliedAt || app.createdAt),
    stageDateLabel: stageStatusLabel(app.currentStage, stageDate),
    skills: skills.slice(0, 4),
    score: app.matchScore ?? null,
    stage: app.currentStage,
    source: app.source,
    tags: [app.experienceLevel, candidate.country || app.country].filter(Boolean),
    hasOfferLetter: Boolean(app.hasOfferLetter),
    stageFileUrl: app.currentStageData?.uploadedFile?.url || null,
    stageFileName: app.currentStageData?.uploadedFile?.fileName || null,
  };
}

export function filterAndSortApps(apps, { search, sort, filters = {} }) {
  let list = [...apps];
  const { stage = '', minScore = 0, offerStatus = 'all' } = filters;

  if (stage) {
    list = list.filter((app) => app.currentStage === stage);
  }
  if (minScore > 0) {
    list = list.filter((app) => (app.matchScore ?? 0) >= minScore);
  }
  if (offerStatus === 'with') {
    list = list.filter((app) => app.hasOfferLetter);
  } else if (offerStatus === 'without') {
    list = list.filter((app) => !app.hasOfferLetter);
  }

  const q = search.trim().toLowerCase();
  if (q) {
    list = list.filter((app) => {
      const c = app.candidateId || {};
      return (
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (app.currentStage || '').toLowerCase().includes(q)
      );
    });
  }
  list.sort((a, b) => {
    if (sort === 'name') {
      return (a.candidateId?.name || '').localeCompare(b.candidateId?.name || '');
    }
    if (sort === 'score') {
      return (b.matchScore || 0) - (a.matchScore || 0);
    }
    if (sort === 'applied') {
      return new Date(b.appliedAt || b.createdAt || 0) - new Date(a.appliedAt || a.createdAt || 0);
    }
    return new Date(b.movedAt || b.updatedAt || 0) - new Date(a.movedAt || a.updatedAt || 0);
  });
  return list;
}

export function groupByStage(stages, apps) {
  const grouped = {};
  stages.forEach((st) => {
    grouped[st] = [];
  });
  apps.forEach((app) => {
    const st = app.currentStage;
    if (!grouped[st]) grouped[st] = [];
    grouped[st].push(app);
  });
  return grouped;
}
