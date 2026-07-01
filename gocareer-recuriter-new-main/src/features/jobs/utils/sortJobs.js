/** Newest created first — use after client-side filters so tab/type/search keep recency order. */
export function sortJobsNewestFirst(jobs) {
  if (!Array.isArray(jobs) || jobs.length < 2) return jobs ?? [];

  return [...jobs].sort((a, b) => {
    const aT = new Date(a.createdAt || a.updatedAt || 0).getTime();
    const bT = new Date(b.createdAt || b.updatedAt || 0).getTime();
    if (bT !== aT) return bT - aT;
    return String(b._id || b.id || '').localeCompare(String(a._id || a.id || ''));
  });
}
