/** Shared image upload rules — aligned with backend multer (5 MB per file). */

export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/jpg,image/webp,image/gif';
export const ALLOWED_IMAGE_LABEL = 'PNG, JPG, WEBP, or GIF';

export const MAX_COMPANY_LOGO_BYTES = 5 * 1024 * 1024;
export const MAX_COMPANY_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_COMPANY_PHOTOS = 10;
/** Keep total multipart body under typical nginx client_max_body_size (20m). */
export const MAX_PROFILE_UPLOAD_TOTAL_BYTES = 18 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExtension(name = '') {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export function isAllowedImageFile(file) {
  if (!file) return false;
  const mime = file.type || '';
  if (mime.startsWith('image/')) return true;
  return ALLOWED_EXTENSIONS.has(fileExtension(file.name));
}

/**
 * @param {File} file
 * @param {{ maxBytes?: number, label?: string }} [options]
 * @returns {{ valid: true } | { valid: false, message: string }}
 */
export function validateImageFile(file, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_COMPANY_LOGO_BYTES;
  const label = options.label ?? 'Image';

  if (!file) {
    return { valid: false, message: `${label} is required.` };
  }

  if (!isAllowedImageFile(file)) {
    return {
      valid: false,
      message: `${label} must be ${ALLOWED_IMAGE_LABEL}.`,
    };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      message: `${label} is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(maxBytes)}.`,
    };
  }

  return { valid: true };
}

/** @param {File} file */
export function validateCompanyLogoFile(file) {
  return validateImageFile(file, {
    maxBytes: MAX_COMPANY_LOGO_BYTES,
    label: 'Company logo',
  });
}

/** @param {File} file */
export function validateCompanyPhotoFile(file) {
  const base = validateImageFile(file, {
    maxBytes: MAX_COMPANY_PHOTO_BYTES,
    label: 'Company photo',
  });
  if (!base.valid && file?.name) {
    return {
      valid: false,
      message: base.message.replace('Company photo', `Photo "${file.name}"`),
    };
  }
  return base;
}

/**
 * @param {File[]} files
 * @param {{ existingCount?: number, currentNewCount?: number, maxPhotos?: number }} [options]
 */
export function validateCompanyPhotosSelection(files, options = {}) {
  const existingCount = options.existingCount ?? 0;
  const currentNewCount = options.currentNewCount ?? 0;
  const maxPhotos = options.maxPhotos ?? MAX_COMPANY_PHOTOS;
  const slotsLeft = maxPhotos - existingCount - currentNewCount;

  if (!files?.length) {
    return { valid: false, message: 'Please select at least one photo.', accepted: [] };
  }

  if (slotsLeft <= 0) {
    return {
      valid: false,
      message: `You can upload up to ${maxPhotos} company photos.`,
      accepted: [],
    };
  }

  const accepted = [];
  const messages = [];

  for (const file of files) {
    if (accepted.length >= slotsLeft) {
      messages.push(`Only ${slotsLeft} more photo${slotsLeft === 1 ? '' : 's'} can be added (max ${maxPhotos}).`);
      break;
    }

    const result = validateCompanyPhotoFile(file);
    if (!result.valid) {
      messages.push(result.message);
      continue;
    }
    accepted.push(file);
  }

  if (!accepted.length) {
    return {
      valid: false,
      message: messages[0] || 'No valid photos were selected.',
      accepted: [],
    };
  }

  return {
    valid: true,
    accepted,
    warning: messages.length ? messages.join(' ') : '',
  };
}

/** @param {File[]} files */
export function validateProfileUploadTotalSize(files) {
  const total = files.reduce((sum, file) => sum + (file?.size || 0), 0);
  if (total > MAX_PROFILE_UPLOAD_TOTAL_BYTES) {
    return {
      valid: false,
      message: `Total upload size is ${formatFileSize(total)}. Combined logo and photos must be ${formatFileSize(MAX_PROFILE_UPLOAD_TOTAL_BYTES)} or less.`,
    };
  }
  return { valid: true };
}
