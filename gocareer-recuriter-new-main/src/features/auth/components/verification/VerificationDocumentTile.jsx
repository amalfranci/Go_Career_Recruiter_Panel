import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, FolderOpen, MoreVertical } from 'lucide-react';
import { resolveDocumentPreview } from '@/utils/cloudinaryPreview.js';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DocumentPreview from '../DocumentPreview.jsx';
import { displayFileName, fileTypeLabel, formatVerificationDate } from './verification.utils.js';
import './verification.styles.css';

function Thumbnail({ url, mime, title }) {
  const [imgFailed, setImgFailed] = useState(false);
  const preview = useMemo(() => resolveDocumentPreview(url, mime, { width: 420 }), [url, mime]);
  const showImage = preview.type === 'image' && preview.src && !imgFailed;
  const typeLabel = fileTypeLabel(mime, url);

  return (
    <div className="verification-doc-thumb">
      {showImage ? (
        <img
          src={preview.src}
          alt=""
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="verification-doc-thumb-fallback">
          <div className="verification-doc-thumb-fallback__badge">{typeLabel}</div>
          <span className="max-w-[10rem] text-xs font-medium leading-snug text-muted-foreground">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}

export default function VerificationDocumentTile({
  title,
  url,
  mime,
  uploadedAt,
  docStatus = 'pending',
  fileNameOverride,
}) {
  const [open, setOpen] = useState(false);
  if (!url) return null;

  const fileName = displayFileName(url, mime, title || fileNameOverride);
  const typeLabel = fileTypeLabel(mime, url);
  const isVerified = docStatus === 'approved' || docStatus === 'verified';

  return (
    <>
      <article className="verification-doc-card">
        <Thumbnail url={url} mime={mime} title={title} />

        <div className="verification-doc-body">
          <div className="verification-doc-body__head">
            <div className="verification-doc-body__title-row">
              <h3 className="verification-doc-body__title">{title}</h3>
              <span className="verification-badge-verified">
                {isVerified ? 'Verified' : 'In review'}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground"
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Document options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setOpen(true)}>Preview</DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href={url} target="_blank" rel="noreferrer">
                    Open in new tab
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="verification-doc-file-row">
            <span className="verification-doc-file-row__icon" aria-hidden>
              <FileText className="h-5 w-5" />
            </span>
            <div className="verification-doc-file-row__text">
              <p className="verification-doc-file-row__name">{fileName}</p>
              <p className="verification-doc-file-row__type">{typeLabel} document</p>
            </div>
          </div>

          <div className="verification-doc-meta-grid">
            <div className="verification-doc-meta-grid__cell">
              <p className="verification-doc-meta-grid__label">Uploaded on</p>
              <p className="verification-doc-meta-grid__value">
                {formatVerificationDate(uploadedAt)}
              </p>
            </div>
            <div className="verification-doc-meta-grid__cell">
              <p className="verification-doc-meta-grid__label">Status</p>
              <p
                className={
                  isVerified
                    ? 'verification-doc-meta-grid__value verification-doc-meta-grid__value--success'
                    : 'verification-doc-meta-grid__value'
                }
              >
                {isVerified ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                    Verified
                  </>
                ) : (
                  'Pending review'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="verification-view-btn inline-flex items-center justify-center gap-2"
            onClick={() => setOpen(true)}
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            View document
          </button>
        </div>
      </article>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dismissible className="flex max-h-[min(92vh,900px)] w-[min(calc(100vw-2rem),820px)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden p-5 sm:p-6">
          <DialogHeader className="shrink-0 space-y-1 pb-2">
            <DialogTitle className="pr-8 text-lg">{title}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {fileName}
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pt-1">
            <DocumentPreview url={url} mime={mime} label={title} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function VerificationDocumentsHeader({ onViewAll, showViewAll }) {
  return (
    <header className="verification-section-header">
      <h2 id="verification-documents-heading" className="verification-section-title">
        Your Documents
      </h2>
      {showViewAll ? (
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
        >
          <FolderOpen className="h-4 w-4" aria-hidden />
          View all documents
        </button>
      ) : null}
    </header>
  );
}
