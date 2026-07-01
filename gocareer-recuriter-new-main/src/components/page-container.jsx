import { cn } from "@/lib/utils";

/**
 * Standard horizontal rhythm + max width (recruter_new_design PageContainer).
 * Use inside routes that already get vertical padding from .admin-main-inner.
 */
export function PageContainer({ className, children, maxWidth = "1440px" }) {
  return (
    <div className={cn("page-container", className)} style={{ maxWidth }}>
      {children}
    </div>
  );
}
