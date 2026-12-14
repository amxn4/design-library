"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  BarChart2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  Clock,
  Disc,
  FileText,
  Filter,
  Flame,
  GanttChart,
  GripVertical,
  Hash,
  Inbox,
  Kanban,
  Layers,
  LayoutDashboard,
  LayoutList,
  Link2,
  Menu,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  Paperclip,
  Plus,
  Search,
  UserPlus,
  X,
  Zap,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Kanban column status for a sprint task.
 */
export type SprintTaskStatus = "new" | "in-progress" | "testing";

/**
 * Task priority levels mapped to signal bars and tag filters.
 */
export type SprintTaskPriority = "High" | "Medium" | "Low";

/**
 * View mode tabs in the board sub-header.
 */
export type SprintViewMode = "list" | "board" | "calendar" | "gantt";

/**
 * Supported icon keys for sidebar folders and space links.
 */
export type SprintNavIconKey =
  | "dashboard"
  | "calendar"
  | "inbox"
  | "tasks"
  | "operations"
  | "docs"
  | "zap"
  | "activity"
  | "channels";

/**
 * Sidebar folder or space navigation item with an item count badge.
 */
export interface SprintSidebarItem {
  /** Unique navigation ID. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Item count badge displayed on the right. */
  count: number;
  /** Icon key rendered via Lucide. */
  icon: SprintNavIconKey;
}

/**
 * Semantic priority tag displayed in the sidebar.
 */
export interface SprintTagItem {
  /** Unique tag ID. */
  id: string;
  /** Tag label (for example "Important"). */
  label: string;
  /** Matching task priority filtered when clicked. */
  priority: SprintTaskPriority;
  /** Item count shown alongside the tag. */
  count: number;
}

/**
 * Individual sprint task card data.
 */
export interface SprintTask {
  /** Unique task ID. */
  id: string;
  /** Short issue key (for example "ECT-42"). */
  key: string;
  /** Task title. */
  title: string;
  /** Concise two-line description. */
  description: string;
  /** Current workflow column status. */
  status: SprintTaskStatus;
  /** Completion percentage from 0 to 100. */
  progress: number;
  /** Formatted target date string. */
  dueDate: string;
  /** Task priority level. */
  priority: SprintTaskPriority;
  /** Assignee initials shown as overlapping badges. */
  assignees: string[];
  /** Number of comments on the task. */
  comments: number;
  /** Number of attached files. */
  attachments: number;
  /** Start slot (1 to 12) used in Gantt view. */
  ganttStart?: number;
  /** Column span (1 to 12) used in Gantt view. */
  ganttSpan?: number;
}

/**
 * Props for the SprintTaskBoard component.
 */
export interface SprintTaskBoardProps {
  /** Workspace brand name displayed at top-left. */
  brandName?: string;
  /** Breadcrumb workspace label. */
  workspaceLabel?: string;
  /** Active user email shown in the top breadcrumb bar. */
  userEmail?: string;
  /** Space section heading in the sidebar. */
  spaceTitle?: string;
  /** Folder navigation entries in the sidebar. */
  folders?: SprintSidebarItem[];
  /** Space navigation entries in the sidebar. */
  spaceItems?: SprintSidebarItem[];
  /** Tag filter items in the sidebar. */
  tags?: SprintTagItem[];
  /** Initial active folder or space ID. */
  defaultActiveNavId?: string;
  /** Initial active view tab. */
  defaultViewMode?: SprintViewMode;
  /** Initial sprint task items. */
  tasks?: SprintTask[];
  /** Callback fired when a task's status changes. */
  onTaskStatusChange?: (task: SprintTask) => void;
  /** Callback fired when a new task is added inline. */
  onCreateTask?: (task: SprintTask) => void;
  /** Callback fired when a task is selected for inspection. */
  onSelectTask?: (task: SprintTask) => void;
  /** Optional extra Tailwind classes on the outer shell. */
  className?: string;
}

const DEFAULT_FOLDERS: SprintSidebarItem[] = [
  { id: "dashboard", label: "Dashboard", count: 48, icon: "dashboard" },
  { id: "calendar", label: "Calendar", count: 12, icon: "calendar" },
  { id: "inbox", label: "Inbox", count: 127, icon: "inbox" },
  { id: "my-tasks", label: "My Tasks", count: 21, icon: "tasks" },
];

const DEFAULT_SPACE_ITEMS: SprintSidebarItem[] = [
  { id: "operations", label: "Operations", count: 48, icon: "operations" },
  { id: "docs", label: "Docs", count: 12, icon: "docs" },
  { id: "space-tasks", label: "Tasks", count: 127, icon: "zap" },
  { id: "activity", label: "Activity", count: 32, icon: "activity" },
  { id: "channels", label: "Channels", count: 21, icon: "channels" },
];

const DEFAULT_TAGS: SprintTagItem[] = [
  { id: "important", label: "Important", priority: "High", count: 12 },
  { id: "normal", label: "Normal", priority: "Medium", count: 47 },
  { id: "minor", label: "Minor", priority: "Low", count: 194 },
];

const DEFAULT_TASKS: SprintTask[] = [
  {
    id: "t-ect-42",
    key: "ECT-42",
    title: "Low-Fidelity Wireframe",
    description:
      "Create a Low-Fidelity Wireframe for a new onboarding flow across mobile and desktop.",
    status: "new",
    progress: 15,
    dueDate: "Nov 15, 2024",
    priority: "High",
    assignees: ["KB", "ZH"],
    comments: 3,
    attachments: 3,
    ganttStart: 1,
    ganttSpan: 4,
  },
  {
    id: "t-bxp-15",
    key: "BXP-15",
    title: "Visual Style Guide",
    description:
      "Design a Visual Style Guide including colors, typography, and iconography tokens.",
    status: "new",
    progress: 20,
    dueDate: "Dec 1, 2024",
    priority: "Medium",
    assignees: ["KB", "AM", "ZH"],
    comments: 3,
    attachments: 3,
    ganttStart: 3,
    ganttSpan: 4,
  },
  {
    id: "t-plt-92",
    key: "PLT-92",
    title: "Interactive Prototype",
    description:
      "Develop Interactive Prototypes using component variants and screen transitions.",
    status: "new",
    progress: 10,
    dueDate: "Dec 8, 2024",
    priority: "Low",
    assignees: ["AM", "ZH"],
    comments: 2,
    attachments: 4,
    ganttStart: 5,
    ganttSpan: 4,
  },
  {
    id: "t-prd-20",
    key: "PRD-20",
    title: "REST API Endpoint",
    description:
      "Implement a REST API Endpoint for retrieving product details from a database.",
    status: "in-progress",
    progress: 55,
    dueDate: "Dec 24, 2024",
    priority: "Medium",
    assignees: ["KB", "ZH"],
    comments: 3,
    attachments: 3,
    ganttStart: 2,
    ganttSpan: 5,
  },
  {
    id: "t-mkt-01",
    key: "MKT-01",
    title: "User Authentication System",
    description:
      "Build a User Authentication System with registration, login, and password reset.",
    status: "in-progress",
    progress: 70,
    dueDate: "Nov 20, 2024",
    priority: "High",
    assignees: ["KB", "ZH", "EL"],
    comments: 3,
    attachments: 3,
    ganttStart: 4,
    ganttSpan: 5,
  },
  {
    id: "t-eng-77",
    key: "ENG-77",
    title: "Unit and Integration Tests",
    description:
      "Write Unit and Integration Tests so core checkout features work reliably across releases.",
    status: "testing",
    progress: 85,
    dueDate: "Oct 28, 2024",
    priority: "Medium",
    assignees: ["KB", "ZH", "AM"],
    comments: 4,
    attachments: 2,
    ganttStart: 7,
    ganttSpan: 5,
  },
];

const COLUMNS: Array<{
  id: SprintTaskStatus;
  label: string;
}> = [
  { id: "new", label: "New" },
  { id: "in-progress", label: "In Progress" },
  { id: "testing", label: "Testing" },
];

const NEXT_STATUS: Record<SprintTaskStatus, SprintTaskStatus> = {
  new: "in-progress",
  "in-progress": "testing",
  testing: "new",
};

const NEXT_PROGRESS: Record<SprintTaskStatus, number> = {
  new: 15,
  "in-progress": 60,
  testing: 90,
};

const GANTT_START_CLASSES: Record<number, string> = {
  1: "col-start-1",
  2: "col-start-2",
  3: "col-start-3",
  4: "col-start-4",
  5: "col-start-5",
  6: "col-start-6",
  7: "col-start-7",
  8: "col-start-8",
  9: "col-start-9",
  10: "col-start-10",
  11: "col-start-11",
  12: "col-start-12",
};

const GANTT_SPAN_CLASSES: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-3",
  4: "col-span-4",
  5: "col-span-5",
  6: "col-span-6",
  7: "col-span-7",
  8: "col-span-8",
  9: "col-span-9",
  10: "col-span-10",
  11: "col-span-11",
  12: "col-span-12",
};

const AVATAR_TONES = [
  "bg-primary/15 text-primary border-primary/20",
  "bg-secondary text-secondary-foreground border-border",
  "bg-accent text-accent-foreground border-border",
  "bg-destructive/20 text-foreground border-destructive/40",
];

function renderNavIcon(icon: SprintNavIconKey) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calendar":
      return <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "inbox":
      return <Inbox className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "operations":
      return <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "docs":
      return <FileText className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "zap":
      return <Zap className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "activity":
      return <Flame className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "channels":
      return <Hash className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function renderColumnStatusIcon(status: SprintTaskStatus) {
  switch (status) {
    case "new":
      return (
        <CircleDashed
          className="h-4 w-4 shrink-0 text-muted-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "in-progress":
      return (
        <Disc
          className="h-4 w-4 shrink-0 text-primary"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "testing":
      return (
        <Activity
          className="h-4 w-4 shrink-0 text-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
  }
}

function PrioritySignal({ priority }: { priority: SprintTaskPriority }) {
  const activeBars = priority === "High" ? 3 : priority === "Medium" ? 2 : 1;
  const activeColor =
    priority === "High"
      ? "bg-destructive"
      : priority === "Medium"
        ? "bg-primary"
        : "bg-foreground/70";

  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium leading-normal text-foreground">
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        <span
          className={cn(
            "h-1.5 w-1 rounded-sm",
            activeBars >= 1 ? activeColor : "bg-muted-foreground/30"
          )}
        />
        <span
          className={cn(
            "h-2.5 w-1 rounded-sm",
            activeBars >= 2 ? activeColor : "bg-muted-foreground/30"
          )}
        />
        <span
          className={cn(
            "h-3.5 w-1 rounded-sm",
            activeBars >= 3 ? activeColor : "bg-muted-foreground/30"
          )}
        />
      </span>
      <span>{priority}</span>
    </span>
  );
}

function CircularProgress({ progress }: { progress: number }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className="text-muted-foreground/25"
      />
      <circle
        cx="12"
        cy="12"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="text-primary"
      />
    </svg>
  );
}

/**
 * Engineering sprint task board with folder navigation, tag filters,
 * multi-view switcher (List, Board, Calendar, Gantt), and inline task creation.
 */
export function SprintTaskBoard({
  brandName = "Synapse",
  workspaceLabel = "My Tasks",
  userEmail = "kamil.bachanek@microdose.studio",
  spaceTitle = "Neuralink Space",
  folders = DEFAULT_FOLDERS,
  spaceItems = DEFAULT_SPACE_ITEMS,
  tags = DEFAULT_TAGS,
  defaultActiveNavId = "my-tasks",
  defaultViewMode = "board",
  tasks: initialTasks = DEFAULT_TASKS,
  onTaskStatusChange,
  onCreateTask,
  onSelectTask,
  className,
}: SprintTaskBoardProps) {
  const instanceId = useId();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [viewMode, setViewMode] = useState<SprintViewMode>(defaultViewMode);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"All" | SprintTaskPriority>("All");
  const [filterBarOpen, setFilterBarOpen] = useState(false);

  const [tasks, setTasks] = useState<SprintTask[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);
  const [addingColumn, setAddingColumn] = useState<SprintTaskStatus | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftPriority, setDraftPriority] = useState<SprintTaskPriority>("Medium");

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteNotice, setInviteNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
      if (!matchesPriority) return false;
      if (!query) return true;
      return (
        task.key.toLowerCase().includes(query) ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    });
  }, [tasks, searchQuery, priorityFilter]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  function handleCycleStatus(task: SprintTask) {
    const nextStatus = NEXT_STATUS[task.status];
    const updated: SprintTask = {
      ...task,
      status: nextStatus,
      progress: NEXT_PROGRESS[nextStatus],
    };
    setTasks((prev) => prev.map((item) => (item.id === task.id ? updated : item)));
    onTaskStatusChange?.(updated);
  }

  function handleInspectTask(task: SprintTask) {
    setSelectedTaskId((prev) => (prev === task.id ? null : task.id));
    setOpenMenuTaskId(null);
    onSelectTask?.(task);
  }

  function handleDeleteTask(taskId: string) {
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    if (selectedTaskId === taskId) setSelectedTaskId(null);
    setOpenMenuTaskId(null);
  }

  function handleCreateTaskSubmit(event: React.FormEvent, status: SprintTaskStatus) {
    event.preventDefault();
    const title = draftTitle.trim();
    if (!title) return;

    const nextNum = tasks.length + 10;
    const created: SprintTask = {
      id: `t-${Date.now()}`,
      key: `SYN-${nextNum}`,
      title,
      description:
        draftDescription.trim() ||
        "Follow up with engineering and design owners to finalize acceptance checks.",
      status,
      progress: NEXT_PROGRESS[status],
      dueDate: "Dec 18, 2024",
      priority: draftPriority,
      assignees: ["KB", "ZH"],
      comments: 0,
      attachments: 1,
      ganttStart: 2,
      ganttSpan: 4,
    };

    setTasks((prev) => [...prev, created]);
    onCreateTask?.(created);
    setDraftTitle("");
    setDraftDescription("");
    setAddingColumn(null);
  }

  function handleInviteSubmit(event: React.FormEvent) {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;
    setInviteNotice(`Invitation queued for ${email}`);
    setInviteEmail("");
    setInviteOpen(false);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-4 p-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Layers className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              {brandName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close sidebar navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div>
          <p className="px-2 pb-1 text-sm font-medium leading-normal text-muted-foreground">
            Folders
          </p>
          <nav aria-label="Folders" className="space-y-1">
            {folders.map((folder) => {
              const isActive = activeNavId === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => {
                    setActiveNavId(folder.id);
                    setMobileNavOpen(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${instanceId}-sidebar-active`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {renderNavIcon(folder.icon)}
                    <span>{folder.label}</span>
                  </span>
                  <span className="relative z-10 text-sm text-muted-foreground">
                    {folder.id === "my-tasks" ? tasks.length : folder.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border pt-4">
          <p className="px-2 pb-1 text-sm font-medium leading-normal text-muted-foreground">
            {spaceTitle}
          </p>
          <nav aria-label="Workspace spaces" className="space-y-1">
            {spaceItems.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNavId(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={cn(
                    "relative flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${instanceId}-sidebar-active`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <ChevronRight
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </span>
                  <span className="relative z-10 text-sm text-muted-foreground">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border pt-4">
          <p className="px-2 pb-1 text-sm font-medium leading-normal text-muted-foreground">
            Tags
          </p>
          <div className="space-y-1">
            {tags.map((tag) => {
              const isActive = priorityFilter === tag.priority;
              const dotClass =
                tag.priority === "High"
                  ? "bg-destructive"
                  : tag.priority === "Medium"
                    ? "bg-primary"
                    : "bg-muted-foreground";
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() =>
                    setPriorityFilter((prev) =>
                      prev === tag.priority ? "All" : tag.priority
                    )
                  }
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "border border-border bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dotClass)}
                      aria-hidden="true"
                    />
                    <span>{tag.label}</span>
                  </span>
                  <span className="text-sm text-muted-foreground">{tag.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setInviteOpen((prev) => !prev)}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <UserPlus className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
          <span>Invite members</span>
        </button>

        <AnimatePresence>
          {inviteOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleInviteSubmit}
              className="mt-2 space-y-2 overflow-hidden"
            >
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@company.com"
                aria-label="Teammate email"
                className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              <button
                type="submit"
                className="min-h-11 w-full rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Send invite
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "w-full rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3 lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Layers className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <span className="text-base font-bold text-foreground">{brandName}</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open sprint navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 340, damping: 32 }}
                aria-label="Mobile sprint sidebar"
                className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-border bg-muted/95"
              >
                {sidebarContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <aside
            aria-label="Sprint workspace navigation"
            className="hidden border-r border-border bg-muted/40 lg:col-span-3 lg:block"
          >
            {sidebarContent}
          </aside>

          <section className="min-w-0 p-4 sm:p-6 lg:col-span-9">
            <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm leading-normal">
                <span className="inline-flex items-center gap-2 font-medium text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                  <span>{workspaceLabel}</span>
                </span>
                <span className="text-muted-foreground" aria-hidden="true">
                  ·
                </span>
                <span className="truncate text-muted-foreground">{userEmail}</span>
              </div>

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
                  placeholder="Search tasks"
                  aria-label="Search sprint tasks"
                  className="min-h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground sm:w-64 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
              </div>
            </div>

            {inviteNotice && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/50 px-4 py-2 text-sm text-foreground">
                <span>{inviteNotice}</span>
                <button
                  type="button"
                  onClick={() => setInviteNotice(null)}
                  aria-label="Dismiss invite notice"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="mt-4 flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold leading-normal tracking-tight text-foreground">
                  {workspaceLabel}
                </h2>
                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
                  {(
                    [
                      { id: "list", label: "List View", icon: LayoutList },
                      { id: "board", label: "Board", icon: Kanban },
                      { id: "calendar", label: "Calendar", icon: CalendarDays },
                      { id: "gantt", label: "Gantt", icon: GanttChart },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const isActive = viewMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setViewMode(tab.id)}
                        className={cn(
                          "relative flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`${instanceId}-view-tab`}
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2">
                          <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                          <span>{tab.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFilterBarOpen((prev) => !prev)}
                aria-expanded={filterBarOpen}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 self-start rounded-xl border px-4 text-sm font-medium transition-colors sm:self-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  priorityFilter !== "All"
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <Filter className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{priorityFilter === "All" ? "Filter" : priorityFilter}</span>
              </button>
            </div>

            <AnimatePresence>
              {filterBarOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 flex flex-wrap items-center gap-2 overflow-hidden"
                >
                  {(["All", "High", "Medium", "Low"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriorityFilter(level)}
                      className={cn(
                        "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        priorityFilter === level
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {level === "All" ? "All priorities" : `${level} priority`}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {selectedTask && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-border bg-card px-3 py-0.5 text-sm font-semibold text-foreground">
                        {selectedTask.key}
                      </span>
                      <span className="text-base font-semibold text-foreground">
                        {selectedTask.title}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedTask.description} · {selectedTask.progress}% complete
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(selectedTask)}
                      className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Advance Stage
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTaskId(null)}
                      aria-label="Close task inspector"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {viewMode === "board" && (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {COLUMNS.map((column) => {
                  const colTasks = filteredTasks.filter((t) => t.status === column.id);
                  const isAddingHere = addingColumn === column.id;
                  return (
                    <div
                      key={column.id}
                      className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-3"
                    >
                      <div className="flex items-center justify-between gap-2 px-1">
                        <div className="flex items-center gap-2">
                          {renderColumnStatusIcon(column.id)}
                          <h3 className="text-base font-semibold text-foreground">
                            {column.label}
                          </h3>
                          <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
                            {colTasks.length}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GripVertical
                            className="h-4 w-4 text-muted-foreground"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setAddingColumn((prev) =>
                                prev === column.id ? null : column.id
                              )
                            }
                            aria-label={`Add task to ${column.label}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <AnimatePresence initial={false}>
                          {colTasks.map((task) => {
                            const menuOpen = openMenuTaskId === task.id;
                            const isSelected = selectedTaskId === task.id;
                            return (
                              <motion.article
                                key={task.id}
                                layout
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                whileHover={{ y: -2 }}
                                className={cn(
                                  "relative rounded-2xl border bg-card p-4 shadow-sm transition-colors",
                                  isSelected
                                    ? "border-primary ring-1 ring-primary/30"
                                    : "border-border hover:border-primary/40"
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <Link2
                                      className="h-4 w-4 text-muted-foreground"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                    <span className="text-sm font-medium text-muted-foreground">
                                      {task.key}
                                    </span>
                                    <CircularProgress progress={task.progress} />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenMenuTaskId((prev) =>
                                        prev === task.id ? null : task.id
                                      )
                                    }
                                    aria-label={`Actions for ${task.title}`}
                                    aria-expanded={menuOpen}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                  >
                                    <MoreHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                  </button>
                                </div>

                                {menuOpen && (
                                  <div className="mt-2 flex flex-col gap-1 rounded-xl border border-border bg-popover p-1 shadow-md">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleCycleStatus(task);
                                        setOpenMenuTaskId(null);
                                      }}
                                      className="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-popover-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                    >
                                      Move to next stage
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleInspectTask(task)}
                                      className="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-popover-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                    >
                                      Inspect details
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTask(task.id)}
                                      className="min-h-11 rounded-lg px-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                    >
                                      Remove task
                                    </button>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleInspectTask(task)}
                                  className="mt-2 block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
                                >
                                  <h4 className="text-base font-semibold leading-normal text-foreground">
                                    {task.title}
                                  </h4>
                                  <p className="mt-1 line-clamp-2 text-sm leading-normal text-muted-foreground">
                                    {task.description}
                                  </p>
                                </button>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-2.5 py-1 text-sm font-medium text-muted-foreground">
                                    <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    <span>{task.dueDate}</span>
                                  </span>
                                  <PrioritySignal priority={task.priority} />
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                                  <div className="flex -space-x-2">
                                    {task.assignees.map((initials, idx) => (
                                      <span
                                        key={`${task.id}-${initials}-${idx}`}
                                        className={cn(
                                          "inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-card text-sm font-semibold",
                                          AVATAR_TONES[idx % AVATAR_TONES.length]
                                        )}
                                      >
                                        {initials}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <span className="inline-flex items-center gap-1">
                                      <MessageSquare className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                      <span>{task.comments}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <Paperclip className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                      <span>{task.attachments}</span>
                                    </span>
                                  </div>
                                </div>
                              </motion.article>
                            );
                          })}
                        </AnimatePresence>
                      </div>

                      {isAddingHere ? (
                        <form
                          onSubmit={(e) => handleCreateTaskSubmit(e, column.id)}
                          className="space-y-2 rounded-2xl border border-border bg-card p-3 shadow-sm"
                        >
                          <input
                            type="text"
                            required
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            placeholder="Task title"
                            aria-label="New task title"
                            className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          />
                          <input
                            type="text"
                            value={draftDescription}
                            onChange={(e) => setDraftDescription(e.target.value)}
                            placeholder="Short description"
                            aria-label="New task description"
                            className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          />
                          <div className="flex items-center gap-2">
                            <select
                              value={draftPriority}
                              onChange={(e) =>
                                setDraftPriority(e.target.value as SprintTaskPriority)
                              }
                              aria-label="New task priority"
                              className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                              <option value="Low">Low</option>
                            </select>
                            <button
                              type="submit"
                              className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddingColumn(null)}
                              aria-label="Cancel new task"
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingColumn(column.id)}
                          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                          <span>Add Task</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === "list" && (
              <div className="mt-5 space-y-2">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <CircularProgress progress={task.progress} />
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-foreground">
                          <span className="mr-2 text-sm text-muted-foreground">{task.key}</span>
                          {task.title}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {task.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <PrioritySignal priority={task.priority} />
                      <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium text-foreground">
                        {task.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(task)}
                        className="min-h-11 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Next stage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === "calendar" && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-primary">{task.dueDate}</span>
                      <span className="text-sm text-muted-foreground">{task.key}</span>
                    </div>
                    <h4 className="mt-2 text-base font-semibold text-foreground">{task.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>
                  </div>
                ))}
              </div>
            )}

            {viewMode === "gantt" && (
              <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-background p-4">
                <div className="min-w-max space-y-3 sm:min-w-full">
                  <div className="grid grid-cols-12 gap-2 border-b border-border pb-2 text-sm font-medium text-muted-foreground">
                    <div className="col-span-4">Task</div>
                    <div className="col-span-8 grid grid-cols-12 text-center">
                      {Array.from({ length: 12 }, (_, idx) => (
                        <span key={idx}>W{idx + 1}</span>
                      ))}
                    </div>
                  </div>
                  {filteredTasks.map((task) => {
                    const startClass = GANTT_START_CLASSES[task.ganttStart ?? 1] ?? "col-start-1";
                    const spanClass = GANTT_SPAN_CLASSES[task.ganttSpan ?? 4] ?? "col-span-4";
                    return (
                      <div key={task.id} className="grid grid-cols-12 items-center gap-2">
                        <div className="col-span-4 truncate pr-2 text-sm font-medium text-foreground">
                          {task.key} · {task.title}
                        </div>
                        <div className="col-span-8 grid grid-cols-12">
                          <button
                            type="button"
                            onClick={() => handleInspectTask(task)}
                            className={cn(
                              "flex min-h-11 items-center justify-between rounded-xl border border-primary/30 bg-primary/15 px-3 text-sm font-medium text-foreground transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              startClass,
                              spanClass
                            )}
                          >
                            <span className="truncate">{task.progress}%</span>
                            <BarChart2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
