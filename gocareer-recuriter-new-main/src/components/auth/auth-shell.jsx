import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const LOGIN_BG_DARK = "/images/login-bg.png";
const LOGIN_BG_LIGHT = "/images/login-bg-lightmode.png";

export function AuthShell({ children, title, subtitle, showBrand = true }) {
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat dark:hidden"
        style={{ backgroundImage: `url(${LOGIN_BG_LIGHT})` }}
        aria-hidden
      />
      <div
        className="absolute inset-0 hidden bg-cover bg-center bg-no-repeat dark:block"
        style={{ backgroundImage: `url(${LOGIN_BG_DARK})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-white/25 dark:bg-[#05080c]/55" aria-hidden />

      <div className="absolute right-4 top-4 z-20">
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle theme"
          className="grid size-10 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-card)]"
        >
          {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </div>

      <div className="relative z-10 flex w-full justify-center px-4 py-10">
        <div className="login-auth-card sm:p-10">
          {showBrand && (
            <div className="mb-8 flex flex-col items-center gap-3 text-center">
              <img
                src="/images/logo.png"
                alt=""
                aria-hidden
                className="size-14 object-contain dark:drop-shadow-[0_0_20px_rgba(168,85,247,0.55)]"
              />
              <div>
                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)] dark:text-white">
                  GoCareer{" "}
                  <span className="text-brand dark:text-brand-soft">Recruiter</span>
                </p>
                {subtitle && (
                  <p className="mt-1 text-sm text-[var(--text-muted)] dark:text-slate-400">{subtitle}</p>
                )}
              </div>
            </div>
          )}

          {!showBrand && title ? (
            <div className="mb-6 space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--text-primary)] dark:text-white">
                {title}
              </h1>
              {subtitle ? (
                <p className="text-sm leading-relaxed text-[var(--text-muted)] dark:text-slate-400">
                  {subtitle}
                </p>
              ) : null}
            </div>
          ) : null}

          {children}

          <p className="mt-8 text-center text-sm text-[var(--text-muted)] dark:text-slate-500">
            © {new Date().getFullYear()} GoCareer
          </p>
        </div>
      </div>
    </main>
  );
}

export function AuthFieldLabel({ children, className }) {
  return (
    <label className={cn("text-sm font-medium text-[var(--text-secondary)] dark:text-slate-300", className)}>
      {children}
    </label>
  );
}
