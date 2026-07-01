import { isHireDateOnOrAfterTomorrow } from './jobLifecycle.js';

/** Client validation for Post a New Job — mirrors required business fields. */
export function validateCreateJobForm(form) {
  const errors = {};

  const title = form.title?.trim() || '';
  if (!title) errors.title = 'Job title is required.';
  else if (title.length < 3) errors.title = 'Job title must be at least 3 characters.';

  if (!form.department) errors.department = 'Department is required.';
  if (!form.selectedType) errors.selectedType = 'Opportunity type is required.';
  if (!form.experienceLevel) errors.experienceLevel = 'Experience level is required.';

  if (!form.location?.trim()) errors.location = 'Location is required.';

  if (!form.employmentType) errors.employmentType = 'Employment type is required.';
  if (!form.workSetup) errors.workSetup = 'Work setup is required.';

  if (form.salaryType === 'range') {
    const minRaw = String(form.minSalary ?? '').trim();
    const maxRaw = String(form.maxSalary ?? '').trim();

    if (!minRaw) errors.minSalary = 'Minimum salary is required.';
    if (!maxRaw) errors.maxSalary = 'Maximum salary is required.';

    const min = Number(minRaw);
    const max = Number(maxRaw);

    if (minRaw && (Number.isNaN(min) || min < 0)) {
      errors.minSalary = 'Enter a valid minimum salary.';
    }
    if (maxRaw && (Number.isNaN(max) || max < 0)) {
      errors.maxSalary = 'Enter a valid maximum salary.';
    }
    if (!errors.minSalary && !errors.maxSalary && minRaw && maxRaw && min > max) {
      errors.maxSalary = 'Maximum salary must be greater than or equal to minimum.';
    }
  }

  if (!form.hiringManagerName?.trim()) {
    errors.hiringManagerName = 'Hiring manager name is required.';
  }
  if (!form.hiringManagerDesignation?.trim()) {
    errors.hiringManagerDesignation = 'Hiring manager designation is required.';
  }

  if (!form.targetHireDate) {
    errors.targetHireDate = 'Target hire date is required.';
  } else if (!isHireDateOnOrAfterTomorrow(form.targetHireDate)) {
    errors.targetHireDate = 'Target hire date must be tomorrow or later.';
  }

  if (!Array.isArray(form.skills) || form.skills.length === 0) {
    errors.skills = 'Add at least one skill.';
  }

  const description = form.description?.trim() || '';
  if (!description) errors.description = 'Job description is required.';
  else if (description.length < 30) {
    errors.description = 'Description must be at least 30 characters.';
  }

  const keys = Object.keys(errors);
  return {
    valid: keys.length === 0,
    errors,
    message: keys.length ? errors[keys[0]] : '',
  };
}
