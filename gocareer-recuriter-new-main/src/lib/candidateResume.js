/** Case-insensitive Resume type check. */
export function isResumeDocument(doc) {
  return String(doc?.type || '').trim().toLowerCase() === 'resume';
}

/** Prefer isPrimary resume; otherwise latest Resume with a URL. */
export function resolvePrimaryResumeDocument(documents) {
  if (!Array.isArray(documents)) return null;
  const resumes = documents.filter((d) => isResumeDocument(d) && d?.url);
  if (!resumes.length) return null;
  return resumes.find((d) => d.isPrimary) ?? resumes[resumes.length - 1];
}

export function resolvePrimaryResumeUrl(documents) {
  return resolvePrimaryResumeDocument(documents)?.url ?? null;
}

export function resolveCandidateResumeUrl(candidate) {
  if (!candidate) return null;
  return resolvePrimaryResumeUrl(candidate.documents) || candidate.resumeUrl || null;
}
