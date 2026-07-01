import { motion } from "framer-motion";
import { ChevronRight, Sparkles } from "lucide-react";

export function PageHeader({ title, description, actions, breadcrumb }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm sm:p-6 lg:p-8"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-brand/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-brand-soft/20 blur-3xl" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {breadcrumb?.length > 0 && (
            <motion.nav
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-3 flex items-center gap-1 text-xs text-muted-foreground"
              aria-label="Breadcrumb"
            >
              {breadcrumb.map((b, i) => (
                <span key={b} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3 w-3 opacity-50" />}
                  <span
                    className={
                      i === breadcrumb.length - 1
                        ? "font-medium text-foreground"
                        : "transition-colors hover:text-foreground"
                    }
                  >
                    {b}
                  </span>
                </span>
              ))}
            </motion.nav>
          )}
          <div className="flex items-center gap-2">
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.45 }}
              className="text-[26px] font-semibold tracking-tight text-foreground sm:text-[32px]"
            >
              {title}
            </motion.h1>
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 300 }}
              className="hidden sm:inline-flex"
            >
              <Sparkles className="h-5 w-5 text-brand" />
            </motion.span>
          </div>
          {description && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground"
            >
              {description}
            </motion.p>
          )}
        </div>
        {actions && (
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-2"
          >
            {actions}
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}
