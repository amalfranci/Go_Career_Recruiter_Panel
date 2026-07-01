import { useEffect, useId, useRef, useState } from 'react';
import { FileText, ImageIcon, Upload, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const formatBytes = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function VerificationFileField({
  label,
  hint = 'JPG, PNG, or PDF · max 10 MB',
  accept = 'image/*,.pdf,application/pdf',
  value,
  onChange,
  disabled = false,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!value || !value.type?.startsWith('image/')) {
      setPreviewUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(value);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  const pickFile = (file) => {
    if (!file || disabled) return;
    onChange(file);
  };

  const onInputChange = (e) => {
    pickFile(e.target.files?.[0] || null);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    pickFile(e.dataTransfer.files?.[0] || null);
  };

  const clearFile = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const isPdf = value?.type === 'application/pdf';

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </label>

      {!value ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
            dragOver ? 'border-primary bg-primary/5' : 'border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40',
            disabled && 'pointer-events-none opacity-60',
          )}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Drop file here or click to browse</p>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {previewUrl ? (
            <div className="flex max-h-[200px] items-center justify-center overflow-hidden bg-muted/30 p-3">
              <img
                src={previewUrl}
                alt={`${label} preview`}
                className="max-h-[180px] w-auto max-w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-muted/20 px-4 py-5">
              {isPdf ? (
                <FileText className="h-8 w-8 shrink-0 text-primary" />
              ) : (
                <ImageIcon className="h-8 w-8 shrink-0 text-primary" />
              )}
              <div className="min-w-0 text-left">
                <p className="truncate text-sm font-medium text-foreground">{value.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(value.size)}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
            <div className="min-w-0 truncate text-xs text-muted-foreground">
              {value.name} · {formatBytes(value.size)}
            </div>
            {!disabled ? (
              <Button type="button" variant="ghost" size="sm" className="h-8 shrink-0 px-2" onClick={clearFile}>
                <X className="h-4 w-4" />
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={onInputChange}
      />
    </div>
  );
}
