/** Stage visual config — matches ATS mockup */
export const STAGE_META = [
  { match: /^applied/i, label: 'Applied', tone: 'purple', color: '#7C5CFF' },
  { match: /^screening/i, label: 'Screening', tone: 'purple', color: '#7C5CFF' },
  { match: /^technical/i, label: 'Technical', tone: 'blue', color: '#3B82F6' },
  { match: /^hr/i, label: 'HR Round', tone: 'orange', color: '#F59E0B' },
  { match: /^final/i, label: 'Final Round', tone: 'green', color: '#10B981' },
  { match: /^offer/i, label: 'Offer', tone: 'green', color: '#10B981' },
  { match: /^hired/i, label: 'Hired', tone: 'success', color: '#10B981' },
  { match: /^reject/i, label: 'Rejected', tone: 'danger', color: '#EF4444' },
];

export const DEFAULT_STAGE_META = { label: null, tone: 'purple', color: '#7C5CFF' };

export function getStageMeta(stageName) {
  const name = String(stageName || '');
  const found = STAGE_META.find((m) => m.match.test(name));
  if (found) return { ...found, label: found.label || name };
  return { ...DEFAULT_STAGE_META, label: name };
}

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently Updated' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'score', label: 'Match Score' },
  { value: 'applied', label: 'Applied Date' },
];

export const DEFAULT_PIPELINE_FILTERS = {
  stage: '',
  minScore: 0,
  offerStatus: 'all',
};

export const MIN_SCORE_FILTER_OPTIONS = [
  { value: 0, label: 'Any score' },
  { value: 50, label: '50% and above' },
  { value: 70, label: '70% and above' },
  { value: 80, label: '80% and above' },
];

export const OFFER_FILTER_OPTIONS = [
  { value: 'all', label: 'All candidates' },
  { value: 'with', label: 'With offer letter' },
  { value: 'without', label: 'Without offer letter' },
];

export function hasActivePipelineFilters(filters = DEFAULT_PIPELINE_FILTERS) {
  return Boolean(filters.stage) || filters.minScore > 0 || filters.offerStatus !== 'all';
}

export const VIRTUALIZE_THRESHOLD = 12;
export const CARD_ESTIMATE_HEIGHT = 132;
export const COLUMN_PREVIEW_LIMIT = 6;
export const COLUMN_MIN_WIDTH = 320;
export const COLUMN_MAX_WIDTH = 380;
