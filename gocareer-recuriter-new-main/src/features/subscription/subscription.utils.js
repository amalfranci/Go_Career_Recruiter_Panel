export function formatPaise(paise) {
  const n = Number(paise) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n / 100);
}

export function formatPaymentDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const planTierKey = (planId = '') => {
  if (planId.includes('enterprise')) return 'enterprise';
  if (planId.includes('growth')) return 'growth';
  if (planId.includes('starter')) return 'starter';
  return 'starter';
};

/** Build display labels from API plan payload (featureItems from DB-backed catalog). */
export function getPlanDisplayFeatures(plan) {
  if (Array.isArray(plan?.featureItems) && plan.featureItems.length) {
    return plan.featureItems.map((item) => item.label);
  }

  const labels = [];
  const jobLimit = plan?.limits?.jobPostsPerMonth;
  if (typeof jobLimit === 'number') {
    labels.push(jobLimit < 0 ? 'Unlimited job posts' : `${jobLimit} job posts per month`);
  }

  return labels;
}

export function normalizeUserId(user) {
  if (!user) return null;
  const raw = user._id ?? user.id;
  if (!raw) return null;
  return String(raw);
}

export function extractPaymentRows(response) {
  const body = response?.data;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body)) return body;
  return [];
}
