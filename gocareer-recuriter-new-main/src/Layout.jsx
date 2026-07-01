import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/app/store/auth.store";
import { getMe } from "@/features/auth/api/auth.api.js";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopNavbar } from "@/components/top-navbar";
import { Toaster } from "@/components/ui/sonner";
import { useTheme } from "@/lib/theme";
import { LayoutShellProvider } from "@/app/layouts/LayoutShellContext";
import { LayoutShellBridge } from "@/components/layout-shell-bridge";

const HIDE_TOP_NAV_PREFIXES = [
  "/messages",
  "/schedule",
  "/settings",
  "/support",
  "/candidates",
  "/kanbans",
  "/jobs/manage",
  "/offers/manage",
  "/offers/create",
];

function shouldHideTopNav(pathname) {
  if (HIDE_TOP_NAV_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return true;
  }
  return /^\/offers\/[^/]+/.test(pathname);
}

const FOCUSABLE_EDITABLE =
  'input, textarea, select, [contenteditable="true"], button, a, [role="button"], [role="link"], [role="menuitem"], [role="tab"]';

function ThemeBoot() {
  const theme = useTheme((s) => s.theme);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("admin-ui");
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const clearStrayFocus = (event) => {
      if (event.target.closest(FOCUSABLE_EDITABLE)) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && !active.matches(FOCUSABLE_EDITABLE)) {
        active.blur();
      }
    };
    document.addEventListener("mousedown", clearStrayFocus);
    return () => document.removeEventListener("mousedown", clearStrayFocus);
  }, []);

  return null;
}

export default function Layout() {
  const location = useLocation();
  const { accessToken, user, setAuth } = useAuthStore();

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    getMe()
      .then((res) => {
        if (cancelled) return;
        const profile = res.data?.data;
        if (profile) setAuth(profile, accessToken);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [accessToken, setAuth]);

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role === "candidate") {
    return <Navigate to="/login" replace />;
  }

  const hideTopNav = shouldHideTopNav(location.pathname);

  return (
    <>
      <ThemeBoot />
      <LayoutShellProvider>
        <SidebarProvider className="relative z-[1] min-h-svh bg-[var(--shell-bg)]">
          <LayoutShellBridge />
          <AppSidebar />
          <SidebarInset
            className={`flex min-w-0 flex-col bg-[var(--shell-bg)] ${
              hideTopNav ? "h-svh max-h-svh overflow-hidden" : "min-h-svh"
            }`}
          >
            {!hideTopNav && <TopNavbar />}
            <div
              className={`admin-main-inner flex min-h-0 flex-1 flex-col overflow-x-hidden ${
                hideTopNav ? "admin-main-inner--fill overflow-hidden p-0" : "admin-scroll overflow-y-auto"
              }`}
            >
              <div className={hideTopNav ? "admin-route-outlet" : undefined}>
                <AnimatePresence mode="wait">
                  <Outlet key={location.pathname} />
                </AnimatePresence>
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </LayoutShellProvider>
      <Toaster richColors position="top-right" />
    </>
  );
}
