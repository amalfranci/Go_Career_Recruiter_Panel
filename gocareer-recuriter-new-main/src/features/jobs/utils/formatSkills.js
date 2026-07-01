/** Short label for skill chips on job cards (avoids multi-line wrapping). */
export function formatSkillChipLabel(skill, maxLen = 14) {
  const text = String(skill || '').trim();
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(1, maxLen - 1))}…`;
}

/**
 * @param {string[]} skills
 * @param {{ maxVisible?: number, maxLabelLen?: number }} opts
 */
export function getDisplaySkills(skills, { maxVisible = 3, maxLabelLen = 14 } = {}) {
  const list = Array.isArray(skills) ? skills.filter(Boolean) : [];
  const visible = list.slice(0, maxVisible).map((skill, index) => ({
    key: `${skill}-${index}`,
    label: formatSkillChipLabel(skill, maxLabelLen),
    full: skill,
  }));
  const extra = Math.max(0, list.length - maxVisible);
  return { visible, extra, total: list.length };
}
