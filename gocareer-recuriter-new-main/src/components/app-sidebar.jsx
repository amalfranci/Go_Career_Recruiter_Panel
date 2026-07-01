import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  FileSignature,
  MessageSquare,
  LifeBuoy,
  CalendarDays,
  Settings,
  CreditCard,
  Gift,
  LogOut,
  ShieldCheck,
  Building2,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/app/store/auth.store";
import { logoutApi } from "@/features/auth/api/auth.api";
import { toast } from "sonner";

const workspace = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Jobs", url: "/jobs", icon: Briefcase },
  { title: "Offers", url: "/offers", icon: FileSignature },
];

const communicate = [
  { title: "Messages", url: "/messages", icon: MessageSquare },
  { title: "Schedule", url: "/schedule", icon: CalendarDays },
];

const account = [
  { title: "Company Profile", url: "/settings?tab=company", icon: Building2 },
  { title: "Verification", url: "/verification", icon: ShieldCheck },
  { title: "Subscription", url: "/subscription", icon: CreditCard },
  { title: "Referrals & rewards", url: "/referrals", icon: Gift },
  { title: "Support", url: "/support", icon: LifeBuoy },
  { title: "Settings", url: "/settings", icon: Settings },
];

const initials = (name = "") =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "GC";

function matchNavActive(pathname, search, path) {
  const [basePath, queryString] = path.split("?");

  if (basePath === "/") {
    return pathname === "/" || pathname === "/dashboard";
  }

  const onPath = pathname === basePath || pathname.startsWith(`${basePath}/`);
  if (!onPath) return false;

  if (queryString) {
    const expected = new URLSearchParams(queryString);
    const current = new URLSearchParams(search);
    for (const [key, value] of expected.entries()) {
      if (current.get(key) !== value) return false;
    }
    return true;
  }

  if (basePath === "/settings") {
    return currentTabIsCompany(search) === false;
  }

  return true;
}

function currentTabIsCompany(search) {
  return new URLSearchParams(search).get("tab") === "company";
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const isActive = (path) => matchNavActive(pathname, search, path);

  const displayName = user?.name || user?.companyName || "Recruiter";
  const email = user?.email || user?.companyName || "";

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      /* ignore */
    }
    logout();
    toast.success("Signed out");
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon" className="border-0 bg-[var(--sidebar-bg)]">
      <SidebarHeader className="flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] px-3">
        <Link to="/" className="flex min-w-0 items-center justify-center gap-2">
          <img
            src="/images/logo.png"
            alt=""
            aria-hidden
            className="size-18 shrink-0 object-contain"
          />
          {!collapsed && (
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Recruiter
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Portal
              </span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="min-h-0 flex-1 overflow-hidden p-0">
        <div className="admin-scroll h-full overflow-x-hidden overflow-y-auto px-2 pb-6 pt-3">
          <Section label="Workspace" items={workspace} isActive={isActive} collapsed={collapsed} />
          <Section
            label="Communicate"
            items={communicate}
            isActive={isActive}
            collapsed={collapsed}
            withSeparator
          />
          <Section
            label="Account"
            items={account}
            isActive={isActive}
            collapsed={collapsed}
            withSeparator
          />
        </div>
      </SidebarContent>

      <SidebarFooter className="shrink-0 border-t border-[var(--border-subtle)] p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/15 text-sm font-semibold text-brand">
              {initials(displayName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{displayName}</p>
              <p className="truncate text-xs text-[var(--text-muted)]">{email}</p>
            </div>
            <button
              type="button"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-red-500"
              aria-label="Sign out"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Sign out" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}

function Section({ label, items, isActive, collapsed, withSeparator = false }) {
  return (
    <div className="mb-1">
      {withSeparator ? <SidebarSeparator className="mb-4 mt-1 bg-[var(--border-subtle)]" /> : null}
      <SidebarGroup className="p-0">
        {!collapsed ? (
          <p className="admin-section-label mb-2 px-2" role="presentation">
            {label}
          </p>
        ) : null}
        <SidebarGroupContent>
          <SidebarMenu className="gap-0.5">
            {items.map((item) => {
              const active = isActive(item.url);
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={active} tooltip={item.title} className="p-0">
                    <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }} className="w-full">
                      <Link
                        to={item.url}
                        className={cn(
                          "nav-item-premium relative flex h-9 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                          active
                            ? "bg-[var(--nav-active-bg)] text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]",
                        )}
                      >
                        {active && (
                          <span
                            className="absolute bottom-1 left-0 top-1 w-1 rounded-r-full bg-brand"
                            aria-hidden
                          />
                        )}
                        <item.icon className="h-[18px] w-[18px] shrink-0" />
                        <span className="truncate text-[13.5px]">{item.title}</span>
                      </Link>
                    </motion.div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </div>
  );
}
