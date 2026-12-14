"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeftRight,
  ArrowUpDown,
  Blocks,
  Calendar,
  Check,
  CheckSquare,
  ChevronsUpDown,
  Clock,
  FilePlus2,
  GitBranch,
  LayoutGrid,
  Menu,
  MessageSquare,
  MoreVertical,
  Plus,
  Search,
  Sparkles,
  User,
  UserCog,
  Users,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Column status identifiers for Kanban tickets.
 */
export type TicketStatus = "todo" | "in-progress" | "blocked";

/**
 * Segmented view mode in the main header.
 */
export type TicketViewMode = "active" | "timeline" | "mine";

/**
 * Individual ticket item displayed in the Kanban board and timeline view.
 */
export interface KanbanTicket {
  /** Unique ticket identifier. */
  id: string;
  /** Client or account name. */
  client: string;
  /** Concise ticket summary title. */
  title: string;
  /** Current workflow column status. */
  status: TicketStatus;
  /** Completion percentage from 0 to 100. */
  progress: number;
  /** Scheduled date range text. */
  dateRange: string;
  /** Number of discussion comments. */
  commentsCount: number;
  /** Completed subtasks count. */
  subtasksDone: number;
  /** Total subtasks count. */
  subtasksTotal: number;
  /** Assignee full name. */
  assigneeName: string;
  /** Two-letter assignee initials. */
  assigneeInitials: string;
  /** Whether this ticket belongs to the current user for the Mine tab. */
  isMine?: boolean;
}

/**
 * Props for the TicketKanbanBoard component.
 */
export interface TicketKanbanBoardProps {
  /** Active team name displayed in the sidebar switcher. */
  defaultTeam?: string;
  /** Available team options in the switcher. */
  teams?: string[];
  /** Initial list of Kanban tickets. */
  defaultTickets?: KanbanTicket[];
  /** Optional extra Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired whenever a ticket is added or moved. */
  onTicketsChange?: (tickets: KanbanTicket[]) => void;
}

const DEFAULT_TEAMS = ["Management", "Design Studio", "Product Ops"];

const DEFAULT_TICKETS: KanbanTicket[] = [
  {
    id: "tk-1",
    client: "Skylight Inc.",
    title: "Brainstorm Motion Ideas for Interactive Hero",
    status: "todo",
    progress: 50,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Alex Scott",
    assigneeInitials: "AS",
    isMine: true,
  },
  {
    id: "tk-2",
    client: "Skylight Inc.",
    title: "Initial Keyframe Animations for Onboarding",
    status: "todo",
    progress: 75,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Maya Lin",
    assigneeInitials: "ML",
    isMine: false,
  },
  {
    id: "tk-3",
    client: "Nexus",
    title: "Tweak Animation Speed and Easing Curves",
    status: "in-progress",
    progress: 50,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Alex Scott",
    assigneeInitials: "AS",
    isMine: true,
  },
  {
    id: "tk-4",
    client: "Skylight Inc.",
    title: "Get Visual Assets from Graphic Design Team",
    status: "in-progress",
    progress: 25,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Chloe Park",
    assigneeInitials: "CP",
    isMine: false,
  },
  {
    id: "tk-5",
    client: "Nexus",
    title: "Export Different Formats for Social Channels",
    status: "in-progress",
    progress: 60,
    dateRange: "Oct 5 - Oct 12",
    commentsCount: 4,
    subtasksDone: 3,
    subtasksTotal: 5,
    assigneeName: "Liam Patel",
    assigneeInitials: "LP",
    isMine: false,
  },
  {
    id: "tk-6",
    client: "Microsoft",
    title: "Develop Dynamic Data Storyboard Transitions",
    status: "blocked",
    progress: 75,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Alex Scott",
    assigneeInitials: "AS",
    isMine: true,
  },
  {
    id: "tk-7",
    client: "Microsoft",
    title: "Adjust Text Animation Timing for Accessibility",
    status: "blocked",
    progress: 25,
    dateRange: "Sep 24 - Oct 4",
    commentsCount: 2,
    subtasksDone: 1,
    subtasksTotal: 5,
    assigneeName: "Noah Reed",
    assigneeInitials: "NR",
    isMine: false,
  },
];

const COLUMNS: {
  id: TicketStatus;
  title: string;
  dotClass: string;
}[] = [
  { id: "todo", title: "To Do", dotClass: "bg-foreground/60" },
  { id: "in-progress", title: "In Progress", dotClass: "bg-primary" },
  { id: "blocked", title: "Blocked", dotClass: "bg-destructive" },
];

const VIEW_TABS: { id: TicketViewMode; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "timeline", label: "Timeline" },
  { id: "mine", label: "Mine" },
];

const SIDEBAR_MAIN_LINKS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "payments", label: "Payments", icon: ArrowLeftRight },
  { id: "tickets", label: "Tickets", icon: FilePlus2 },
  { id: "customers", label: "Customers", icon: Users },
] as const;

const SIDEBAR_AUTOMATION_LINKS = [
  { id: "automations", label: "Automations", icon: Sparkles, badge: undefined },
  { id: "connections", label: "Connections", icon: Blocks, badge: undefined },
  { id: "workflows", label: "Workflows", icon: GitBranch, badge: "2" },
] as const;

function CircularProgressRing({
  progress,
  status,
}: {
  progress: number;
  status: TicketStatus;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * clamped) / 100;

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-5 w-5 shrink-0 -rotate-90"
    >
      <circle
        cx="12"
        cy="12"
        r={radius}
        strokeWidth="3"
        className="fill-none stroke-muted"
      />
      <motion.circle
        cx="12"
        cy="12"
        r={radius}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          "fill-none",
          status === "blocked" ? "stroke-destructive" : "stroke-primary"
        )}
      />
    </svg>
  );
}

/**
 * Client ticket Kanban workspace featuring a team navigation sidebar, segmented view
 * switching, client filtering, sorting, circular SVG progress rings, and inline ticket creation.
 */
export function TicketKanbanBoard({
  defaultTeam = "Management",
  teams = DEFAULT_TEAMS,
  defaultTickets = DEFAULT_TICKETS,
  className,
  onTicketsChange,
}: TicketKanbanBoardProps) {
  const layoutGroupId = useId();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTeamIdx, setActiveTeamIdx] = useState(
    Math.max(0, teams.indexOf(defaultTeam))
  );
  const [activeNavId, setActiveNavId] = useState("tickets");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<TicketViewMode>("active");
  const [filterOpen, setFilterOpen] = useState(false);
  const [clientFilter, setClientFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"default" | "asc" | "desc">("default");
  const [tickets, setTickets] = useState<KanbanTicket[]>(defaultTickets);
  const [addingColumn, setAddingColumn] = useState<TicketStatus | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newClient, setNewClient] = useState("Skylight Inc.");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setSelectedTicketId(null);
        setAddingColumn(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const currentTeam = teams[activeTeamIdx] ?? defaultTeam;

  const clientOptions = useMemo(() => {
    const unique = Array.from(new Set(tickets.map((t) => t.client)));
    return ["all", ...unique];
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tickets.filter((ticket) => {
      if (viewMode === "mine" && !ticket.isMine) return false;
      if (clientFilter !== "all" && ticket.client !== clientFilter) return false;
      if (!q) return true;
      return (
        ticket.title.toLowerCase().includes(q) ||
        ticket.client.toLowerCase().includes(q) ||
        ticket.assigneeName.toLowerCase().includes(q)
      );
    });

    if (sortOrder === "asc") {
      return [...list].sort((a, b) => a.progress - b.progress);
    }
    if (sortOrder === "desc") {
      return [...list].sort((a, b) => b.progress - a.progress);
    }
    return list;
  }, [tickets, viewMode, clientFilter, searchQuery, sortOrder]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const commitTickets = (updater: (prev: KanbanTicket[]) => KanbanTicket[]) => {
    setTickets((prev) => {
      const next = updater(prev);
      onTicketsChange?.(next);
      return next;
    });
  };

  const handleMoveTicket = (ticketId: string, nextStatus: TicketStatus) => {
    commitTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
    );
  };

  const handleUpdateProgress = (ticketId: string, progress: number) => {
    commitTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, progress } : t))
    );
  };

  const handleCreateTicket = (status: TicketStatus) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const created: KanbanTicket = {
      id: `tk-${Date.now()}`,
      client: newClient.trim() || "Skylight Inc.",
      title: trimmed,
      status,
      progress: status === "todo" ? 0 : 25,
      dateRange: "Oct 6 - Oct 14",
      commentsCount: 0,
      subtasksDone: 0,
      subtasksTotal: 4,
      assigneeName: "Alex Scott",
      assigneeInitials: "AS",
      isMine: true,
    };
    commitTickets((prev) => [...prev, created]);
    setNewTitle("");
    setAddingColumn(null);
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col gap-4 p-4">
      {/* Team Switcher */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTeamIdx((prev) => (prev + 1) % teams.length)}
          className="flex min-h-11 flex-1 items-center justify-between gap-3 rounded-2xl border border-border bg-card p-2 text-left shadow-sm transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold leading-normal text-primary-foreground">
              {currentTeam.slice(0, 1)}
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-normal text-muted-foreground">Team</p>
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {currentTeam}
              </p>
            </div>
          </div>
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar navigation"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Search Box */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search tickets"
          className="min-h-11 w-full rounded-xl border border-input bg-card pl-10 pr-12 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium leading-normal text-muted-foreground"
        >
          Cmd+F
        </span>
      </div>

      {/* Primary Links */}
      <nav aria-label="Workspace sections" className="flex flex-col gap-1">
        {SIDEBAR_MAIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNavId(item.id)}
              className={cn(
                "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "text-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${layoutGroupId}-sidebar`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="relative z-10 truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Automations Section */}
      <div className="border-t border-border pt-3">
        <nav aria-label="Automation links" className="flex flex-col gap-1">
          {SIDEBAR_AUTOMATION_LINKS.map((item) => {
            const Icon = item.icon;
            const active = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNavId(item.id)}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border border-border bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span className="inline-flex min-w-6 items-center justify-center rounded-md border border-border bg-muted px-2 py-0.5 text-sm font-semibold leading-normal text-foreground">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Management Footer Link */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setActiveNavId("user-management")}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeNavId === "user-management"
              ? "border border-border bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          <UserCog className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="truncate">User Management</span>
        </button>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-muted/40 lg:block">
          {renderSidebar()}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-border bg-card shadow-xl"
              >
                {renderSidebar()}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col bg-background p-4 sm:p-6">
          {/* Header Breadcrumb + Title */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <div>
                <p className="text-sm font-medium leading-normal text-muted-foreground">
                  Tickets
                </p>
                <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground sm:text-3xl">
                  Tickets
                </h2>
              </div>
            </div>
          </div>

          {/* Segmented Tabs + Filter & Sort Toolbar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Ticket views"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/60 p-1"
            >
              {VIEW_TABS.map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setViewMode(tab.id)}
                    className={cn(
                      "relative min-h-11 rounded-lg px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${layoutGroupId}-view-tab`}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  clientFilter !== "all"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted"
                )}
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>
                  {clientFilter === "all" ? "Filter" : `Client: ${clientFilter}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSortOrder((prev) =>
                    prev === "default" ? "desc" : prev === "desc" ? "asc" : "default"
                  )
                }
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowUpDown className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>
                  {sortOrder === "default"
                    ? "Sort"
                    : sortOrder === "desc"
                    ? "Progress high"
                    : "Progress low"}
                </span>
              </button>
            </div>
          </div>

          {/* Client Filter Bar */}
          <AnimatePresence>
            {filterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-muted/40 p-3">
                  <span className="text-sm font-medium leading-normal text-muted-foreground">
                    Client:
                  </span>
                  {clientOptions.map((client) => {
                    const active = clientFilter === client;
                    return (
                      <button
                        key={client}
                        type="button"
                        onClick={() => setClientFilter(client)}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-muted"
                        )}
                      >
                        {client === "all" ? "All clients" : client}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Board or Timeline View */}
          {viewMode === "timeline" ? (
            <div className="mt-5 flex flex-col gap-3">
              {filteredTickets.map((ticket) => (
                <motion.button
                  key={ticket.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-normal text-muted-foreground">
                      Client: {ticket.client}
                    </p>
                    <p className="mt-1 text-base font-semibold leading-normal text-foreground">
                      {ticket.title}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-sm leading-normal text-muted-foreground">
                      <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>{ticket.dateRange}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <CircularProgressRing
                        progress={ticket.progress}
                        status={ticket.status}
                      />
                      <span className="text-sm font-semibold leading-normal text-foreground">
                        {ticket.progress}%
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {COLUMNS.map((col) => {
                const columnTickets = filteredTickets.filter(
                  (t) => t.status === col.id
                );
                return (
                  <section
                    key={col.id}
                    aria-label={col.title}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-3"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={cn("h-3 w-3 rounded-full", col.dotClass)}
                        />
                        <h3 className="text-base font-semibold leading-normal text-foreground">
                          {col.title}
                        </h3>
                        <span className="inline-flex min-w-6 items-center justify-center rounded-md border border-border bg-card px-2 py-0.5 text-sm font-semibold leading-normal text-foreground">
                          {columnTickets.length}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setAddingColumn(col.id)}
                          aria-label={`Add ticket to ${col.title}`}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilterOpen((prev) => !prev)}
                          aria-label={`Column options for ${col.title}`}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Ticket Cards */}
                    <div className="flex flex-col gap-3">
                      <AnimatePresence initial={false}>
                        {columnTickets.map((ticket) => (
                          <motion.article
                            key={ticket.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            whileHover={{ y: -2 }}
                            className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedTicketId(ticket.id)}
                              className="w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                            >
                              <p className="border-b border-border pb-2 text-sm leading-normal text-muted-foreground">
                                Client:{" "}
                                <span className="font-semibold text-foreground">
                                  {ticket.client}
                                </span>
                              </p>

                              <h4 className="mt-3 line-clamp-2 text-base font-semibold leading-normal text-foreground">
                                {ticket.title}
                              </h4>

                              <div className="mt-3 flex items-center gap-2">
                                <CircularProgressRing
                                  progress={ticket.progress}
                                  status={ticket.status}
                                />
                                <span className="text-sm font-medium leading-normal text-foreground">
                                  {ticket.progress}%
                                </span>
                              </div>

                              <div className="mt-2 flex items-center gap-2 text-sm leading-normal text-muted-foreground">
                                <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{ticket.dateRange}</span>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-border">
                                <div className="flex items-center gap-3 text-sm leading-normal text-muted-foreground">
                                  <span className="inline-flex items-center gap-1">
                                    <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    <span>{ticket.commentsCount}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    <span>
                                      {ticket.subtasksDone}/{ticket.subtasksTotal}
                                    </span>
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <User
                                    className="h-4 w-4 text-muted-foreground"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                  <span
                                    title={ticket.assigneeName}
                                    className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-primary/10 text-sm font-semibold leading-normal text-primary"
                                  >
                                    {ticket.assigneeInitials}
                                  </span>
                                </div>
                              </div>
                            </button>
                          </motion.article>
                        ))}
                      </AnimatePresence>

                      {/* Inline Ticket Creator */}
                      {addingColumn === col.id ? (
                        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
                          <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="Ticket title"
                            aria-label="New ticket title"
                            className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <input
                            type="text"
                            value={newClient}
                            onChange={(e) => setNewClient(e.target.value)}
                            placeholder="Client name"
                            aria-label="Client name"
                            className="mt-2 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <div className="mt-2 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setAddingColumn(null);
                                setNewTitle("");
                              }}
                              className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCreateTicket(col.id)}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingColumn(col.id)}
                          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-card hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                          <span>Add new</span>
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* Ticket Inspector Modal */}
        <AnimatePresence>
          {selectedTicket && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedTicketId(null)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Ticket details"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative z-10 w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium leading-normal text-muted-foreground">
                      Client: {selectedTicket.client}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold leading-normal text-foreground">
                      {selectedTicket.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTicketId(null)}
                    aria-label="Close ticket inspector"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium leading-normal text-foreground">
                    Move status column
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {COLUMNS.map((col) => {
                      const active = selectedTicket.status === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => handleMoveTicket(selectedTicket.id, col.id)}
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          <span>{col.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium leading-normal text-foreground">
                    Progress ({selectedTicket.progress}%)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[0, 25, 50, 75, 100].map((pct) => {
                      const active = selectedTicket.progress === pct;
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() =>
                            handleUpdateProgress(selectedTicket.id, pct)
                          }
                          className={cn(
                            "inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary/15 text-primary"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          {pct}%
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm leading-normal text-muted-foreground">
                  <span>Assignee: {selectedTicket.assigneeName}</span>
                  <span>{selectedTicket.dateRange}</span>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
