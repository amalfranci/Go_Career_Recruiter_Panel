import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Search,
  Moon,
  Sun,
  Command,
  LogOut,
  Building2,
  ShieldCheck,
  CreditCard,
  Gift,
  LifeBuoy,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/app/store/auth.store";
import { logoutApi } from "@/features/auth/api/auth.api";
import * as chatApi from "@/features/messages/api/chat.api";
import * as supportApi from "@/features/support/api/support.api";
import { initials } from "@/lib/format";
import { uiTokens } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";
import { RecruiterVerificationTopBanner } from "@/features/auth/components/RecruiterVerificationTopBanner";
import { UniversalSearch, UniversalSearchTrigger } from "@/components/universal-search";

const ACCOUNT_LINKS = [
  { label: "Company profile", to: "/settings?tab=company", icon: Building2 },
  { label: "Settings", to: "/settings", icon: Settings },
  { label: "Verification", to: "/verification", icon: ShieldCheck },
  { label: "Subscription", to: "/subscription", icon: CreditCard },
  { label: "Referrals & rewards", to: "/referrals", icon: Gift },
  { label: "Support", to: "/support", icon: LifeBuoy },
];

export function TopNavbar() {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const displayName = user?.name || user?.companyName || "Recruiter";
  const email = user?.email || user?.companyName || "";
  const userInitials = initials(displayName);

  const { data: chatThreadsData = [] } = useQuery({
    queryKey: ["topbar-chat-unread"],
    queryFn: () => chatApi.listThreads({ limit: 50 }).then((r) => r.data?.data || []),
    staleTime: 30_000,
  });

  const { data: supportTicketsData = [] } = useQuery({
    queryKey: ["topbar-support-unread"],
    queryFn: () => supportApi.listTickets({ limit: 50 }).then((r) => r.data?.data || []),
    staleTime: 30_000,
  });

  const chatThreads = Array.isArray(chatThreadsData)
    ? chatThreadsData
    : Array.isArray(chatThreadsData?.items)
      ? chatThreadsData.items
      : Array.isArray(chatThreadsData?.threads)
        ? chatThreadsData.threads
        : [];
  const supportTickets = Array.isArray(supportTicketsData)
    ? supportTicketsData
    : Array.isArray(supportTicketsData?.items)
      ? supportTicketsData.items
      : [];

  const chatUnread = chatThreads.reduce((sum, t) => sum + Number(t?.unreadCount || 0), 0);
  const supportUnread = supportTickets.reduce((sum, t) => sum + Number(t?.unreadCount || 0), 0);
  const notificationCount = chatUnread + supportUnread;

  const handleNotifications = useCallback(() => {
    if (chatUnread > 0) {
      navigate("/messages");
      return;
    }
    if (supportUnread > 0) {
      navigate("/support");
      return;
    }
    navigate("/messages");
  }, [chatUnread, supportUnread, navigate]);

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
    <>
      <header
        className={cn(
          "sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 lg:px-6",
          uiTokens.headerBg,
          uiTokens.borderSubtle,
        )}
      >
        <SidebarTrigger
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] md:hidden"
        />

        <div className="relative mx-auto hidden w-full max-w-xl flex-1 md:block">
          <UniversalSearchTrigger
            className="relative w-full"
            onOpen={() => setSearchOpen(true)}
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline">
            <Command className="mr-0.5 inline h-3 w-3" /> K
          </kbd>
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Open search"
          className="grid size-10 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-card)] md:hidden"
        >
          <Search className="size-5" />
        </button>

        <div className="ml-auto flex items-center gap-2">
          <RecruiterVerificationTopBanner compact className="hidden sm:inline-flex" />
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle theme"
            className="grid size-10 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-card)]"
          >
            {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          <button
            type="button"
            onClick={handleNotifications}
            aria-label="Notifications"
            className="relative grid size-10 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
          >
            <Bell className="size-5" />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="grid size-10 place-items-center rounded-full border border-brand/30 bg-brand/10 text-sm font-semibold text-brand outline-none"
              >
                {userInitials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{displayName}</span>
                  <span className="text-xs text-muted-foreground">{email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {ACCOUNT_LINKS.map(({ label, to, icon: Icon }) => (
                <DropdownMenuItem key={to} asChild>
                  <Link to={to} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <UniversalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
