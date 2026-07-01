const CLOUDINARY_RE = /^https:\/\/res\.cloudinary\.com\/.+\/(image|raw)\/upload\//i;

const isPdfMime = (mime) => (mime || '').toLowerCase() === 'application/pdf';

const isPdfByUrl = (url) => {
  if (!url) return false;
  const lower = url.toLowerCase();
  return lower.includes('.pdf') || lower.includes('/raw/upload/');
};

const isImageMime = (mime) => (mime || '').toLowerCase().startsWith('image/');

const isImageByUrl = (url) => /\.(jpe?g|png|gif|webp|bmp|svg)(\?|$)/i.test(url || '');

/**
 * Cloudinary PDFs are often stored as image/upload without a .pdf suffix in the URL.
 * Deliver page 1 as JPEG so <img> previews work (direct .pdf URLs often 401 on free tiers).
 */
export function getCloudinaryPdfPagePreviewUrl(url, { page = 1, width = 900 } = {}) {
  if (!url || !CLOUDINARY_RE.test(url)) return null;

  const base = url.split('?')[0];
  if (/\/upload\/[^/]*(pg_|f_jpg)/i.test(base)) return base;

  const transforms = `pg_${page},w_${width},c_limit,f_jpg,q_auto`;
  let path = base;

  if (/\/raw\/upload\//i.test(path)) {
    path = path.replace(/\/raw\/upload\//i, '/image/upload/');
  }

  if (/\.pdf$/i.test(path)) {
    path = path.replace(/\.pdf$/i, '.jpg');
  }

  return path.replace(/\/upload\//i, `/upload/${transforms}/`);
}

export function isCloudinaryPdfUrl(url, mime) {
  if (!url) return false;
  if (!CLOUDINARY_RE.test(url)) return false;
  if (isPdfMime(mime)) return true;
  return isPdfByUrl(url);
}

export function isCloudinaryUrl(url) {
  return Boolean(url && CLOUDINARY_RE.test(url));
}

/**
 * Resolve how to preview a document in UI (thumbnail or modal).
 * @returns {{ type: 'image'|'pdf'|'link'|'none', src: string|null }}
 */
export function resolveDocumentPreview(url, mime, { width = 900 } = {}) {
  if (!url) return { type: 'none', src: null };

  if (isPdfMime(mime) || isPdfByUrl(url)) {
    if (isCloudinaryUrl(url)) {
      const img = getCloudinaryPdfPagePreviewUrl(url, { width });
      if (img) return { type: 'image', src: img };
    }
    return { type: 'pdf', src: url };
  }

  if (isImageMime(mime) || isImageByUrl(url)) {
    return { type: 'image', src: url };
  }

  return { type: 'link', src: url };
}

export { isPdfMime, isPdfByUrl, isImageMime, isImageByUrl };
