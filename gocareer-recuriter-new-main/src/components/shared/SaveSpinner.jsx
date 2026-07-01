import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Inline spinner for save / submit buttons. */
export default function SaveSpinner({ size = 16, className }) {
  return (
    <Loader2
      size={size}
      className={cn('shrink-0 animate-spin', className)}
      aria-hidden
    />
  );
}
