const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

/** Human-readable department — never surface a raw MongoDB id. */
export function resolveDepartmentName(department) {
  if (department == null || department === '') return '';

  if (typeof department === 'object') {
    const name = String(department.name ?? '').trim();
    if (name) return name;
    const id = department._id != null ? String(department._id) : '';
    return OBJECT_ID_RE.test(id) ? '' : id.trim();
  }

  const value = String(department).trim();
  return OBJECT_ID_RE.test(value) ? '' : value;
}

/** Resolve company branding from auth user and/or populated application.recruiterId. */
export function resolveRecruiterCompany(user, app) {
  const recruiter = app?.recruiterId;
  const fromAppRecruiter =
    typeof recruiter === 'object' ? recruiter?.companyName?.trim() : '';
  const jobRecruiter = app?.jobId?.recruiterId;
  const fromJobRecruiter =
    typeof jobRecruiter === 'object' ? jobRecruiter?.companyName?.trim() : '';
  return user?.companyName?.trim() || fromAppRecruiter || fromJobRecruiter || '';
}

export function resolveRecruiterCompanyLogo(user, app) {
  const recruiter = app?.recruiterId;
  const fromRecruiter =
    typeof recruiter === 'object' ? recruiter?.companyLogo?.trim() : '';
  return user?.companyLogo?.trim() || fromRecruiter || '';
}

/** Build default intro text (role + skills) for recruiter to edit. */
export function buildDefaultIntroMessage({ jobTitle, companyName, skills = [] }) {
  const title = jobTitle || 'the open role';
  const company = companyName || 'our company';
  const skillsList = Array.isArray(skills)
    ? skills.filter(Boolean).join(', ')
    : String(skills || '').trim();

  let text = `We are delighted to offer you the position of ${title} at ${company}.`;
  if (skillsList) {
    text += ` Your expertise in ${skillsList} makes you an excellent fit for this role.`;
  }
  text += ' We believe your unique combination of skills will be instrumental in driving innovation on our team.';
  return text;
}

export const buildDefaultExtroMessage = () =>
  'We believe this role will provide you with exciting opportunities for professional growth. We look forward to welcoming you to the team.';

/** Build default key-value rows from a kanban application + job. */
export function buildOfferDefaultsFromApplication(app, user) {
  const job = app.jobId || {};
  const candidate = app.candidateId || {};
  const departmentName = resolveDepartmentName(job.department);

  const fmt = (n) =>
    n != null ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n) : null;
  const currency = job.currency || 'INR';
  let salaryText = '';
  if (job.minSalary != null && job.maxSalary != null) {
    salaryText = `${currency} ${fmt(job.minSalary)} – ${fmt(job.maxSalary)} / annum`;
  } else if (job.maxSalary != null) {
    salaryText = `${currency} ${fmt(job.maxSalary)} / annum`;
  } else if (job.minSalary != null) {
    salaryText = `${currency} ${fmt(job.minSalary)} / annum`;
  }

  const workSetup = job.workSetup || '';
  const location = job.location || '';
  const locationLine =
    location && workSetup ? `${location} (${workSetup})` : location || workSetup || '';

  const companyName = user?.companyName || '';
  const jobTitle = job.title || '';

  return {
    applicationId: app._id,
    companyName,
    companyLogo: user?.companyLogo || '',
    candidateName: candidate.name || '',
    candidateEmail: candidate.email || '',
    jobTitle,
    introMessage: buildDefaultIntroMessage({
      jobTitle,
      companyName,
      skills: job.skills || [],
    }),
    extroMessage: buildDefaultExtroMessage(),
    positionDetails: [
      { key: 'Position', value: jobTitle },
      ...(departmentName ? [{ key: 'Department', value: departmentName }] : []),
      ...(locationLine ? [{ key: 'Location', value: locationLine }] : []),
      ...(job.hiringManager?.name
        ? [{ key: 'Reporting To', value: job.hiringManager.name }]
        : []),
    ].filter((r) => r.value),
    compensation: [
      ...(salaryText ? [{ key: 'Base Salary', value: salaryText }] : []),
      { key: 'Performance Bonus', value: 'Up to 20% of base' },
    ].filter((r) => r.value),
    benefitsAndPerks: [
      { key: 'Health Insurance', value: 'Included' },
      { key: 'Dental & Vision', value: 'Included' },
      { key: 'Flexible Hours', value: 'Yes' },
      { key: 'Remote Work Days', value: 'As per policy' },
    ],
    signingAuthorityName: 'Talent Acquisition Team',
    signingAuthorityDesignation: companyName,
    expiryDate: '',
  };
}

export function sanitizeKeyValueRows(rows) {
  return (rows || [])
    .map((r) => ({
      key: String(r.key || '').trim(),
      value: String(r.value || '').trim(),
    }))
    .filter((r) => r.key && r.value);
}

/** Earliest selectable "Accept by" date for offer letters (tomorrow, local calendar). */
export function getMinOfferExpiryDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
