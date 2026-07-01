import {
  LayoutDashboard,
  Briefcase,
  Users,
  LayoutGrid,
  MessageSquare,
  CalendarDays,
  Building2,
  ShieldCheck,
  CreditCard,
  Gift,
  LifeBuoy,
  Settings,
} from "lucide-react";

/** Static recruiter portal destinations (no offers). */
export const UNIVERSAL_SEARCH_PAGES = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/",
    group: "Workspace",
    icon: LayoutDashboard,
    keywords: ["home", "overview", "analytics"],
  },
  {
    id: "jobs",
    label: "Jobs",
    path: "/jobs",
    group: "Workspace",
    icon: Briefcase,
    keywords: ["roles", "postings", "hiring", "open roles"],
  },
  {
    id: "jobs-manage",
    label: "Manage jobs",
    path: "/jobs/manage",
    group: "Workspace",
    icon: Briefcase,
    keywords: ["job list", "edit jobs"],
  },
  {
    id: "candidates",
    label: "Candidates",
    path: "/candidates",
    group: "Workspace",
    icon: Users,
    keywords: ["applications", "pipeline", "applicants"],
  },
  {
    id: "kanbans",
    label: "Pipelines",
    path: "/kanbans",
    group: "Workspace",
    icon: LayoutGrid,
    keywords: ["kanban", "stages", "workflow"],
  },
  {
    id: "messages",
    label: "Messages",
    path: "/messages",
    group: "Communicate",
    icon: MessageSquare,
    keywords: ["chat", "inbox", "conversations"],
  },
  {
    id: "schedule",
    label: "Schedule",
    path: "/schedule",
    group: "Communicate",
    icon: CalendarDays,
    keywords: ["interviews", "calendar", "meetings"],
  },
  {
    id: "company-profile",
    label: "Company profile",
    path: "/settings?tab=company",
    group: "Account",
    icon: Building2,
    keywords: ["company", "logo", "organization"],
  },
  {
    id: "verification",
    label: "Verification",
    path: "/verification",
    group: "Account",
    icon: ShieldCheck,
    keywords: ["kyc", "identity", "verify"],
  },
  {
    id: "subscription",
    label: "Subscription",
    path: "/subscription",
    group: "Account",
    icon: CreditCard,
    keywords: ["billing", "plan", "payment"],
  },
  {
    id: "referrals",
    label: "Referrals & rewards",
    path: "/referrals",
    group: "Account",
    icon: Gift,
    keywords: ["referral", "invite", "rewards"],
  },
  {
    id: "support",
    label: "Support",
    path: "/support",
    group: "Account",
    icon: LifeBuoy,
    keywords: ["help", "ticket", "faq"],
  },
  {
    id: "settings",
    label: "Settings",
    path: "/settings",
    group: "Account",
    icon: Settings,
    keywords: ["preferences", "profile", "account"],
  },
];

const normalize = (value) => String(value || "").trim().toLowerCase();

export function matchesQuery(query, ...parts) {
  const q = normalize(query);
  if (!q) return true;
  return parts.some((part) => normalize(part).includes(q));
}

export function filterPages(query) {
  return UNIVERSAL_SEARCH_PAGES.filter((page) =>
    matchesQuery(
      query,
      page.label,
      page.group,
      ...(page.keywords || []),
    ),
  );
}

export function filterJobs(jobs, query) {
  const list = Array.isArray(jobs) ? jobs : [];
  const q = normalize(query);
  if (!q) return [];
  return list
    .filter((job) => {
      const dept = job.department?.name || job.department || "";
      const kanban = job.kanbanId?.name || "";
      return matchesQuery(
        query,
        job.title,
        dept,
        job.location,
        kanban,
        ...(job.skills || []),
      );
    })
    .slice(0, 8);
}

export function filterThreads(threads, query) {
  const list = Array.isArray(threads) ? threads : [];
  const q = normalize(query);
  if (!q) return [];
  return list
    .filter((thread) =>
      matchesQuery(
        query,
        thread.otherParticipant?.name,
        thread.jobTitle,
        thread.lastMessageText,
      ),
    )
    .slice(0, 6);
}

export function filterKanbans(kanbans, query) {
  const list = Array.isArray(kanbans) ? kanbans : [];
  const q = normalize(query);
  if (!q) return [];
  return list
    .filter((kanban) =>
      matchesQuery(
        query,
        kanban.name,
        ...(kanban.stages || []).map((s) => s.name),
      ),
    )
    .slice(0, 6);
}
