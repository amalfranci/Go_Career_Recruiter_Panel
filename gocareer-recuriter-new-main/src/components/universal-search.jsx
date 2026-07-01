import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, LayoutGrid, MessageSquare, Search } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { getJobs, getMyKanbans, parseJobsList } from "@/features/jobs/api/jobs.api";
import * as chatApi from "@/features/messages/api/chat.api";
import { normalizeThread } from "@/features/messages/utils/chatFormat";
import {
  filterJobs,
  filterKanbans,
  filterPages,
  filterThreads,
} from "@/lib/universal-search";

export function UniversalSearch({ open, onOpenChange }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const { data: jobs = [] } = useQuery({
    queryKey: ["universal-search-jobs"],
    queryFn: () => getJobs({ limit: 100 }).then(parseJobsList),
    enabled: open,
    staleTime: 60_000,
  });

  const { data: kanbans = [] } = useQuery({
    queryKey: ["universal-search-kanbans"],
    queryFn: () => getMyKanbans().then((r) => r.data?.data || []),
    enabled: open,
    staleTime: 60_000,
  });

  const { data: threads = [] } = useQuery({
    queryKey: ["universal-search-threads"],
    queryFn: () =>
      chatApi
        .listThreads({ limit: 50 })
        .then((r) => (r.data?.data?.threads || r.data?.data || []).map(normalizeThread)),
    enabled: open,
    staleTime: 30_000,
  });

  const pages = useMemo(() => filterPages(query), [query]);
  const jobResults = useMemo(() => filterJobs(jobs, query), [jobs, query]);
  const threadResults = useMemo(() => filterThreads(threads, query), [threads, query]);
  const kanbanResults = useMemo(() => filterKanbans(kanbans, query), [kanbans, query]);

  const pagesByGroup = useMemo(() => {
    const groups = new Map();
    pages.forEach((page) => {
      if (!groups.has(page.group)) groups.set(page.group, []);
      groups.get(page.group).push(page);
    });
    return groups;
  }, [pages]);

  const go = useCallback(
    (path) => {
      onOpenChange(false);
      setQuery("");
      navigate(path);
    },
    [navigate, onOpenChange],
  );

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const hasResults =
    pages.length > 0 ||
    jobResults.length > 0 ||
    threadResults.length > 0 ||
    kanbanResults.length > 0;

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <CommandInput
        placeholder="Search pages, jobs, candidates, account…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {!hasResults ? (
          <CommandEmpty>No results found.</CommandEmpty>
        ) : null}

        {Array.from(pagesByGroup.entries()).map(([group, items], index) => (
          <div key={group}>
            {index > 0 ? <CommandSeparator /> : null}
            <CommandGroup heading={group}>
              {items.map((page) => {
                const Icon = page.icon;
                return (
                  <CommandItem key={page.id} value={`${page.label} ${page.path}`} onSelect={() => go(page.path)}>
                    <Icon className="text-muted-foreground" />
                    <span>{page.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </div>
        ))}

        {jobResults.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Jobs">
              {jobResults.map((job) => {
                const id = job._id || job.id;
                const dept = job.department?.name || job.department || "";
                return (
                  <CommandItem
                    key={id}
                    value={`job ${job.title} ${dept}`}
                    onSelect={() => go(`/candidates?jobId=${id}`)}
                  >
                    <Briefcase className="text-muted-foreground" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{job.title || "Untitled role"}</span>
                      {dept ? (
                        <span className="truncate text-xs text-muted-foreground">{dept}</span>
                      ) : null}
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        ) : null}

        {threadResults.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Messages">
              {threadResults.map((thread) => (
                <CommandItem
                  key={thread.threadId}
                  value={`thread ${thread.otherParticipant?.name} ${thread.jobTitle}`}
                  onSelect={() => go(`/messages?threadId=${thread.threadId}`)}
                >
                  <MessageSquare className="text-muted-foreground" />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{thread.otherParticipant?.name || "Candidate"}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {thread.jobTitle || "Conversation"}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {kanbanResults.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Pipelines">
              {kanbanResults.map((kanban) => (
                <CommandItem
                  key={kanban._id}
                  value={`pipeline ${kanban.name}`}
                  onSelect={() => go(`/kanbans?kanbanId=${kanban._id}`)}
                >
                  <LayoutGrid className="text-muted-foreground" />
                  <span className="truncate">{kanban.name || "Pipeline"}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
}

export function UniversalSearchTrigger({ className, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={className}
      aria-label="Open search"
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
      <span className="block h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] pl-10 pr-16 text-left text-sm leading-10 text-[var(--text-muted)]">
        Search pages, jobs, candidates…
      </span>
    </button>
  );
}
