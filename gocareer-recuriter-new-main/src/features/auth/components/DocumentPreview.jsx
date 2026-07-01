import { useMemo, useState } from 'react';
import { ExternalLink, FileText, Maximize2 } from 'lucide-react';
import { resolveDocumentPreview } from '@/utils/cloudinaryPreview.js';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function PreviewFrame({ compact, children, className }) {
  return (
    <div
      className={cn(
        'relative w-full max-w-full overflow-hidden rounded-xl border border-border bg-muted/30',
        compact ? 'max-h-[180px]' : 'min-h-[240px] max-h-[min(480px,55vh)]',
        className,
      )}
    >
      <div className="flex min-h-[120px] items-center justify-center p-3 sm:min-h-[200px]">{children}</div>
    </div>
  );
}

function PdfIframe({ url, label, compact }) {
  return (
    <iframe
      title={label || 'Document preview'}
      src={url}
      className={cn(
        'w-full rounded-lg border-0 bg-white',
        compact ? 'h-[180px]' : 'h-[min(420px,50vh)]',
      )}
    />
  );
}

function PreviewImage({ src, label, compact, onExpand, onError }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground">
        <FileText className="h-10 w-10 opacity-50" />
        <p className="text-xs">Preview unavailable. Open the document in a new tab.</p>
      </div>
    );
  }

  return (
    <>
      <img
        src={src}
        alt={label || 'Document'}
        className={cn(
          'mx-auto block h-auto w-auto max-w-full object-contain',
          compact ? 'max-h-[160px]' : 'max-h-[min(440px,50vh)]',
        )}
        loading="lazy"
        onError={() => {
          setFailed(true);
          onError?.();
        }}
      />
      {!compact && onExpand ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="absolute bottom-2 right-2 h-8 gap-1.5 rounded-lg shadow-sm"
          onClick={onExpand}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Expand
        </Button>
      ) : null}
    </>
  );
}

export default function DocumentPreview({ url, mime, label, compact = false }) {
  const [expanded, setExpanded] = useState(false);
  const [useIframe, setUseIframe] = useState(false);

  const preview = useMemo(() => resolveDocumentPreview(url, mime, { width: 960 }), [url, mime]);

  if (!url) return null;

  const openLink = (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
    >
      <ExternalLink className="h-3.5 w-3.5" />
      {label ? `Open ${label}` : 'Open full document'}
    </a>
  );

  if (preview.type === 'image' && preview.src && !useIframe) {
    return (
      <div className="w-full max-w-full space-y-2">
        <PreviewFrame compact={compact} className="relative">
          <PreviewImage
            src={preview.src}
            label={label}
            compact={compact}
            onExpand={compact ? undefined : () => setExpanded(true)}
            onError={() => setUseIframe(true)}
          />
        </PreviewFrame>
        <p className="text-xs text-muted-foreground">Page 1 preview. Use the link below for the full file.</p>
        {openLink}

        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogContent dismissible className="max-h-[92vh] w-[min(calc(100vw-2rem),900px)] max-w-[calc(100vw-2rem)] overflow-hidden p-0">
            <DialogHeader className="border-b px-4 py-3 pr-12">
              <DialogTitle className="text-base">{label || 'Document preview'}</DialogTitle>
              <DialogDescription className="sr-only">
                Full-size preview of the uploaded document.
              </DialogDescription>
            </DialogHeader>
            <div className="flex max-h-[calc(92vh-4rem)] items-center justify-center overflow-auto bg-muted/20 p-4">
              <img
                src={preview.src}
                alt={label || 'Document'}
                className="h-auto max-h-[calc(92vh-6rem)] w-auto max-w-full object-contain"
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (preview.type === 'pdf' || useIframe) {
    return (
      <div className="w-full max-w-full space-y-2">
        <PreviewFrame compact={compact}>
          <PdfIframe url={url} label={label} compact={compact} />
        </PreviewFrame>
        <p className="text-xs text-muted-foreground">
          If the preview does not load, open the PDF in a new tab.
        </p>
        {openLink}
      </div>
    );
  }

  if (preview.type === 'image' && preview.src) {
    return (
      <div className="w-full max-w-full space-y-2">
        <PreviewFrame compact={compact}>
          <PreviewImage src={preview.src} label={label} compact={compact} />
        </PreviewFrame>
        {openLink}
      </div>
    );
  }

  return openLink;
}
