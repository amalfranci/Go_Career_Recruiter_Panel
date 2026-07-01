export const formatVerificationDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const fileNameFromUrl = (url, fallback = 'document') => {
  if (!url) return fallback;
  try {
    const path = new URL(url).pathname;
    const base = path.split('/').pop() || fallback;
    return decodeURIComponent(base.split('?')[0]) || fallback;
  } catch {
    return fallback;
  }
};

/** True when the stored filename is an opaque upload id (e.g. Cloudinary), not human-readable */
function isOpaqueUploadName(name) {
  if (!name || name.length < 8) return false;
  if (name.length > 48) return true;
  if (/^\d{8,}[-_]/.test(name)) return true;
  if (/^[a-f0-9-]{20,}\./i.test(name)) return true;
  return /^[\d]+-[a-z0-9_]+\.[a-z0-9]{2,5}$/i.test(name);
}

function extensionFrom(raw, mime, url) {
  const fromName = raw?.match(/\.[a-z0-9]{2,5}$/i)?.[0];
  if (fromName) return fromName.toLowerCase();
  const m = (mime || '').toLowerCase();
  if (m === 'application/pdf' || url?.toLowerCase().includes('pdf')) return '.pdf';
  if (m.startsWith('image/')) {
    const sub = m.split('/')[1];
    return sub ? `.${sub.replace('jpeg', 'jpg')}` : '.img';
  }
  return '';
}

/** Human-readable filename; falls back to document title when URL name is opaque */
export const displayFileName = (url, mime, titleHint = 'Document') => {
  const raw = fileNameFromUrl(url, '');
  const ext = extensionFrom(raw, mime, url);
  const label = (titleHint || 'Document').trim();

  if (raw && !isOpaqueUploadName(raw)) {
    return raw;
  }

  return `${label}${ext || '.pdf'}`;
};

export const fileTypeLabel = (mime, url) => {
  const m = (mime || '').toLowerCase();
  if (m === 'application/pdf' || url?.toLowerCase().includes('.pdf')) return 'PDF';
  if (m.startsWith('image/')) return 'Image';
  return 'File';
};

export const displayWebsite = (url) => {
  if (!url) return '—';
  try {
    const host = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
    return host.replace(/^www\./, '');
  } catch {
    return url;
  }
};
