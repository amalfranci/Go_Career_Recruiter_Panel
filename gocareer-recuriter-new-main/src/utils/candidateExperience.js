const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

export function computeTotalExperienceYears(experience = []) {
  if (!Array.isArray(experience) || experience.length === 0) return null;

  const now = new Date();
  let totalMs = 0;

  for (const entry of experience) {
    if (!entry?.startDate) continue;
    const start = new Date(entry.startDate);
    if (Number.isNaN(start.getTime())) continue;

    let end;
    if (entry.isCurrent) {
      end = now;
    } else if (entry.endDate) {
      end = new Date(entry.endDate);
    } else {
      continue;
    }
    if (Number.isNaN(end.getTime()) || end < start) continue;

    totalMs += end.getTime() - start.getTime();
  }

  if (totalMs <= 0) return null;
  return Math.round((totalMs / MS_PER_YEAR) * 10) / 10;
}

export function resolveTotalExperienceYears(candidate) {
  const fromExperience = computeTotalExperienceYears(candidate?.experience);
  if (fromExperience != null) return fromExperience;
  if (candidate?.totalExperienceYears != null) return candidate.totalExperienceYears;
  return null;
}

export function formatExperienceYears(years) {
  if (years == null) return null;
  const rounded = Math.round(years * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
