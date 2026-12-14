"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  FolderKanban,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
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
 * Status of a scheduled task item.
 */
export type ScheduleTaskStatus = "in-progress" | "pending" | "completed";

/**
 * Team workspace entry shown in the sidebar switcher.
 */
export interface ScheduleTeam {
  /** Unique team identifier. */
  id: string;
  /** Team display name. */
  name: string;
  /** Member initials displayed in the avatar stack. */
  members: string[];
}

/**
 * Single scheduled task grouped by calendar date.
 */
export interface ScheduleTaskItem {
  /** Unique task identifier. */
  id: string;
  /** ISO date string (YYYY-MM-DD) used for grouping and mini calendar dots. */
  dateIso: string;
  /** Task title. */
  title: string;
  /** Current status. */
  status: ScheduleTaskStatus;
  /** Project or workstream label. */
  project: string;
  /** Assignee initials. */
  assignees: string[];
  /** Completion label shown when completed. */
  completedLabel?: string;
}

/**
 * Props for ScheduleTimelineCalendar.
 */
export interface ScheduleTimelineCalendarProps {
  /** Brand title rendered in the workspace top-left header. */
  brandName?: string;
  /** Available teams in the sidebar workspace switcher. */
  teams?: ScheduleTeam[];
  /** Initial scheduled tasks list. */
  initialTasks?: ScheduleTaskItem[];
  /** Initial focused year (defaults to 2025). */
  initialYear?: number;
  /** Initial focused 0-indexed month (defaults to 3 for April). */
  initialMonth?: number;
  /** Initial selected ISO date string. */
  defaultSelectedDate?: string;
  /** Optional outer container class name. */
  className?: string;
  /** Callback fired when tasks change (toggled or created). */
  onTasksChange?: (tasks: ScheduleTaskItem[]) => void;
}

type SidebarNavId =
  | "dashboard"
  | "messages"
  | "project"
  | "schedule"
  | "activity"
  | "settings";

type ScheduleFilter = "all" | ScheduleTaskStatus;

const DEFAULT_TEAMS: ScheduleTeam[] = [
  {
    id: "team-iconspace",
    name: "Iconspace Team",
    members: ["KA", "ML", "TR", "JD", "NS"],
  },
  {
    id: "team-core",
    name: "Product Core",
    members: ["AR", "BK", "CP"],
  },
];

const DEFAULT_TASKS: ScheduleTaskItem[] = [
  {
    id: "task-1",
    dateIso: "2025-04-01",
    title: "Kick off Project",
    status: "completed",
    project: "Circle - Dashboard, Stats, and UI Kit",
    assignees: ["KA", "ML"],
    completedLabel: "Completed Apr 20",
  },
  {
    id: "task-2",
    dateIso: "2025-04-18",
    title: "Create Flow Chart",
    status: "completed",
    project: "Circle - Dashboard, Stats, and UI Kit",
    assignees: ["KA", "TR"],
    completedLabel: "Completed Apr 20",
  },
  {
    id: "task-3",
    dateIso: "2025-04-23",
    title: "Create Moodboard",
    status: "completed",
    project: "Circle - Dashboard, Stats, and UI Kit",
    assignees: ["ML", "JD"],
    completedLabel: "Completed Apr 23",
  },
  {
    id: "task-4",
    dateIso: "2025-04-23",
    title: "Wireframing",
    status: "completed",
    project: "Circle - Dashboard, Stats, and UI Kit",
    assignees: ["KA", "TR", "AI"],
    completedLabel: "Completed Apr 20",
  },
  {
    id: "task-5",
    dateIso: "2025-04-23",
    title: "Add overview section in Square portal",
    status: "completed",
    project: "Development - Square Website",
    assignees: ["AI"],
  },
  {
    id: "task-6",
    dateIso: "2025-04-29",
    title: "[Dev] Homepage - Circle website",
    status: "in-progress",
    project: "Development - Circle Website",
    assignees: ["JD"],
  },
  {
    id: "task-7",
    dateIso: "2025-04-30",
    title: "[Dev] About Us - Circle website",
    status: "pending",
    project: "Development - Circle Website",
    assignees: ["JD"],
  },
  {
    id: "task-8",
    dateIso: "2025-05-01",
    title: "Accessibility contrast audit",
    status: "in-progress",
    project: "Design Systems - Square",
    assignees: ["KA", "NS"],
  },
  {
    id: "task-9",
    dateIso: "2025-05-19",
    title: "Release Q2 design tokens",
    status: "pending",
    project: "Design Systems - Square",
    assignees: ["TR", "ML"],
  },
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function pad2(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function formatReadableDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  if (!y || !m || !d) return dateIso;
  return `${d} ${SHORT_MONTH_NAMES[m - 1]}, ${y}`;
}

function buildMonthCells(year: number, monthIndex: number) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<{ day: number | null; iso: string | null }> = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ day: null, iso: null });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, iso: toIsoDate(year, monthIndex, day) });
  }
  return cells;
}

/**
 * Split schedule workspace pairing a collapsible team sidebar, dual stacked
 * monthly mini calendars with density dots, and a date-grouped interactive task list.
 */
export function ScheduleTimelineCalendar({
  brandName = "Square",
  teams = DEFAULT_TEAMS,
  initialTasks = DEFAULT_TASKS,
  initialYear = 2025,
  initialMonth = 3,
  defaultSelectedDate = "2025-04-23",
  className,
  onTasksChange,
}: ScheduleTimelineCalendarProps) {
  const componentId = useId();
  const [teamList, setTeamList] = useState<ScheduleTeam[]>(teams);
  const [activeTeamId, setActiveTeamId] = useState(teams[0]?.id ?? "team-1");
  const [teamDropdownOpen, setTeamDropdownOpen] = useState(false);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");

  const [activeNav, setActiveNav] = useState<SidebarNavId>("schedule");
  const [scheduleMenuOpen, setScheduleMenuOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [tasks, setTasks] = useState<ScheduleTaskItem[]>(initialTasks);
  const [statusFilter, setStatusFilter] = useState<ScheduleFilter>("all");
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [showAllGroups, setShowAllGroups] = useState(false);

  const [baseMonthState, setBaseMonthState] = useState({
    year: initialYear,
    month: initialMonth,
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(
    defaultSelectedDate
  );
  const [filterByDate, setFilterByDate] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDate, setNewTaskDate] = useState(defaultSelectedDate);
  const [newTaskProject, setNewTaskProject] = useState(
    "Circle - Dashboard, Stats, and UI Kit"
  );
  const [newTaskStatus, setNewTaskStatus] =
    useState<ScheduleTaskStatus>("pending");

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileSidebarOpen(false);
        setTeamDropdownOpen(false);
        setFilterDropdownOpen(false);
        setShowNewTaskForm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleToggleTheme = () => {
    if (typeof document === "undefined") return;
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
  };

  const updateTasks = (
    updater: (prev: ScheduleTaskItem[]) => ScheduleTaskItem[]
  ) => {
    setTasks((prev) => {
      const next = updater(prev);
      onTasksChange?.(next);
      return next;
    });
  };

  const handleToggleTaskCompletion = (taskId: string) => {
    updateTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus: ScheduleTaskStatus =
          task.status === "completed" ? "in-progress" : "completed";
        return {
          ...task,
          status: nextStatus,
          completedLabel:
            nextStatus === "completed" ? "Completed today" : undefined,
        };
      })
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;

    const created: ScheduleTaskItem = {
      id: `task-${Date.now()}`,
      dateIso: newTaskDate || defaultSelectedDate,
      title,
      status: newTaskStatus,
      project: newTaskProject.trim() || "General Schedule",
      assignees: ["KA"],
      completedLabel:
        newTaskStatus === "completed" ? "Completed today" : undefined,
    };

    updateTasks((prev) => [...prev, created]);
    setNewTaskTitle("");
    setShowNewTaskForm(false);
    setSelectedDate(created.dateIso);
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newTeamName.trim();
    if (!name) return;
    const created: ScheduleTeam = {
      id: `team-${Date.now()}`,
      name,
      members: ["KA", "ML"],
    };
    setTeamList((prev) => [...prev, created]);
    setActiveTeamId(created.id);
    setNewTeamName("");
    setShowAddTeam(false);
  };

  const stepBaseMonth = (delta: number) => {
    setBaseMonthState((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  };

  const secondMonthState = useMemo(() => {
    const date = new Date(baseMonthState.year, baseMonthState.month + 1, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
  }, [baseMonthState]);

  const counts = useMemo(() => {
    let inProgress = 0;
    let pending = 0;
    let completed = 0;
    for (const task of tasks) {
      if (task.status === "in-progress") inProgress += 1;
      else if (task.status === "pending") pending += 1;
      else completed += 1;
    }
    return { inProgress, pending, completed };
  }, [tasks]);

  const taskDensityByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const task of tasks) {
      map[task.dateIso] = (map[task.dateIso] ?? 0) + 1;
    }
    return map;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (filterByDate && selectedDate && task.dateIso !== selectedDate) return false;
      if (
        q &&
        !task.title.toLowerCase().includes(q) &&
        !task.project.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, statusFilter, filterByDate, selectedDate, searchQuery]);

  const groupedDates = useMemo(() => {
    const groups = new Map<string, ScheduleTaskItem[]>();
    const sorted = [...filteredTasks].sort((a, b) =>
      a.dateIso.localeCompare(b.dateIso)
    );
    for (const item of sorted) {
      const existing = groups.get(item.dateIso) ?? [];
      existing.push(item);
      groups.set(item.dateIso, existing);
    }
    return Array.from(groups.entries());
  }, [filteredTasks]);

  const visibleGroups = showAllGroups ? groupedDates : groupedDates.slice(0, 5);
  const activeTeam =
    teamList.find((t) => t.id === activeTeamId) ?? teamList[0];

  const filterLabel =
    statusFilter === "all"
      ? "All Schedule"
      : statusFilter === "in-progress"
        ? "In Progress"
        : statusFilter === "pending"
          ? "Pending"
          : "Completed";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-5">
        {/* Brand & Team Switcher */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <CalendarIcon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-lg font-bold leading-normal text-foreground">
              {brandName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close workspace navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Team Switcher */}
        <div className="space-y-3 rounded-2xl border border-border bg-muted/30 p-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setTeamDropdownOpen((prev) => !prev)}
              aria-expanded={teamDropdownOpen}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span className="truncate">{activeTeam.name}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {teamDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="mt-1 space-y-1 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-md"
                >
                  {teamList.map((team) => (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => {
                        setActiveTeamId(team.id);
                        setTeamDropdownOpen(false);
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                        team.id === activeTeamId
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      )}
                    >
                      <span className="truncate">{team.name}</span>
                      {team.id === activeTeamId && (
                        <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center -space-x-2 px-2">
            {activeTeam.members.map((initials, idx) => (
              <span
                key={`${initials}-${idx}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold leading-normal text-secondary-foreground"
              >
                {initials}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddTeam((prev) => !prev)}
            className="inline-flex min-h-11 w-full items-center gap-2 rounded-xl px-2 text-sm font-semibold leading-normal text-primary transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Add New Team</span>
          </button>

          <AnimatePresence>
            {showAddTeam && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleCreateTeam}
                className="space-y-2 overflow-hidden pt-1"
              >
                <label htmlFor={`${componentId}-new-team`} className="sr-only">
                  New team name
                </label>
                <input
                  id={`${componentId}-new-team`}
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Team name..."
                  className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-3 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Create team
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace sections" className="space-y-1">
          {(
            [
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "messages", label: "Messages", icon: MessageSquare, badge: 3 },
              { id: "project", label: "Project", icon: FolderKanban },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${componentId}-nav-pill`}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-secondary"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {"badge" in item && (
                  <span className="relative z-10 rounded-full bg-destructive px-2.5 py-0.5 text-sm font-semibold leading-normal text-destructive-foreground">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Schedule submenu */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setActiveNav("schedule");
                setScheduleMenuOpen((prev) => !prev);
              }}
              aria-expanded={scheduleMenuOpen}
              className={cn(
                "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                activeNav === "schedule"
                  ? "text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {activeNav === "schedule" && (
                <motion.span
                  layoutId={`${componentId}-nav-pill`}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-secondary"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <CalendarIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Schedule</span>
              </span>
              <ChevronUp
                className={cn(
                  "relative z-10 h-4 w-4 shrink-0 transition-transform",
                  !scheduleMenuOpen && "rotate-180"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {scheduleMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1 overflow-hidden pl-4"
                >
                  {(
                    [
                      { key: "in-progress", label: "In Progress", count: counts.inProgress },
                      { key: "pending", label: "Pending", count: counts.pending },
                      { key: "completed", label: "Completed", count: counts.completed },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() =>
                        setStatusFilter((prev) => (prev === sub.key ? "all" : sub.key))
                      }
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        statusFilter === sub.key
                          ? "bg-primary/10 font-semibold text-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span>{sub.label}</span>
                      <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                        {sub.count}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {(
            [
              { id: "activity", label: "Activity", icon: Activity },
              { id: "settings", label: "Settings", icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "relative flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${componentId}-nav-pill`}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-secondary"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Theme Toggle */}
      <div className="border-t border-border pt-4">
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-pressed={isDark}
          className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <span className="flex items-center gap-2">
            {isDark ? (
              <Moon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
            <span>{isDark ? "Dark mode" : "Light mode"}</span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
              isDark ? "justify-end bg-primary" : "justify-start bg-muted"
            )}
          >
            <span className="h-5 w-5 rounded-full bg-card shadow-sm" />
          </span>
        </button>
      </div>
    </div>
  );

  const renderMiniCalendar = (
    year: number,
    monthIndex: number,
    showStepper: boolean
  ) => {
    const cells = buildMonthCells(year, monthIndex);
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold leading-normal text-foreground">
            {MONTH_NAMES[monthIndex]} {year}
          </h3>
          {showStepper && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepBaseMonth(-1)}
                aria-label="Previous month"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <ChevronUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepBaseMonth(1)}
                aria-label="Next month"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-1 text-sm font-medium leading-normal text-muted-foreground"
            >
              {day.slice(0, 2)}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return <div key={`empty-${idx}`} className="min-h-11" />;
            }
            const isSelected = selectedDate === cell.iso;
            const density = Math.min(3, taskDensityByDate[cell.iso] ?? 0);

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => {
                  if (filterByDate && selectedDate === cell.iso) {
                    setFilterByDate(false);
                    setSelectedDate(null);
                  } else {
                    setSelectedDate(cell.iso);
                    setFilterByDate(true);
                  }
                }}
                aria-label={`${cell.day} ${MONTH_NAMES[monthIndex]} ${year}`}
                aria-pressed={isSelected}
                className={cn(
                  "flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isSelected
                    ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                    : density > 0
                      ? "bg-secondary/60 text-foreground hover:bg-secondary"
                      : "text-foreground hover:bg-muted"
                )}
              >
                <span>{cell.day}</span>
                <span className="flex h-1.5 items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: density }).map((_, dotIdx) => (
                    <span
                      key={dotIdx}
                      className={cn(
                        "h-1 w-1 rounded-full",
                        isSelected ? "bg-primary-foreground" : "bg-primary"
                      )}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Schedule timeline calendar"
        className={cn(
          "relative flex w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card shadow-lg lg:hidden"
              >
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col bg-background/40">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open workspace navigation"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>

              <h2 className="text-xl font-bold leading-normal text-foreground">
                Schedule
              </h2>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setFilterDropdownOpen((prev) => !prev)}
                  aria-expanded={filterDropdownOpen}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <span className="text-muted-foreground">Show:</span>
                  <span className="font-semibold">{filterLabel}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {filterDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute left-0 z-20 mt-2 w-48 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
                    >
                      {(
                        [
                          { id: "all", label: "All Schedule" },
                          { id: "in-progress", label: "In Progress" },
                          { id: "pending", label: "Pending" },
                          { id: "completed", label: "Completed" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setStatusFilter(opt.id);
                            setFilterDropdownOpen(false);
                          }}
                          className={cn(
                            "flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                            statusFilter === opt.id
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          )}
                        >
                          <span>{opt.label}</span>
                          {statusFilter === opt.id && (
                            <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {filterByDate && selectedDate && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterByDate(false);
                    setSelectedDate(null);
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <span>{formatReadableDate(selectedDate)}</span>
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-expanded={searchOpen}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Search className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Find</span>
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowNewTaskForm((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>New</span>
              </motion.button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-destructive" />
              </button>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                KA
              </div>
            </div>
          </div>

          {/* Inline Search Bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-b border-border bg-card px-4 sm:px-6"
              >
                <div className="flex items-center gap-2 py-3">
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                  <label htmlFor={`${componentId}-find`} className="sr-only">
                    Search schedule tasks
                  </label>
                  <input
                    id={`${componentId}-find`}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter tasks by title or project..."
                    className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline New Task Creator */}
          <AnimatePresence>
            {showNewTaskForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleCreateTask}
                className="overflow-hidden border-b border-border bg-muted/40 px-4 sm:px-6"
              >
                <div className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div>
                    <label
                      htmlFor={`${componentId}-task-title`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Task title
                    </label>
                    <input
                      id={`${componentId}-task-title`}
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="e.g. Finalize sprint QA checklist"
                      className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${componentId}-task-date`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Schedule date
                    </label>
                    <input
                      id={`${componentId}-task-date`}
                      type="date"
                      value={newTaskDate}
                      onChange={(e) => setNewTaskDate(e.target.value)}
                      className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${componentId}-task-project`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Project
                    </label>
                    <input
                      id={`${componentId}-task-project`}
                      type="text"
                      value={newTaskProject}
                      onChange={(e) => setNewTaskProject(e.target.value)}
                      className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${componentId}-task-status`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Status
                    </label>
                    <select
                      id={`${componentId}-task-status`}
                      value={newTaskStatus}
                      onChange={(e) =>
                        setNewTaskStatus(e.target.value as ScheduleTaskStatus)
                      }
                      className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pb-4">
                  <button
                    type="button"
                    onClick={() => setShowNewTaskForm(false)}
                    className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Add task</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Split Schedule Card */}
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-sm xl:grid-cols-12">
              {/* Left Dual Stacked Monthly Mini Calendars */}
              <div className="space-y-6 border-b border-border p-4 sm:p-6 xl:col-span-5 xl:border-b-0 xl:border-r">
                {renderMiniCalendar(
                  baseMonthState.year,
                  baseMonthState.month,
                  true
                )}
                <div className="border-t border-border pt-6">
                  {renderMiniCalendar(
                    secondMonthState.year,
                    secondMonthState.month,
                    false
                  )}
                </div>
              </div>

              {/* Right Chronological Date-Grouped Task List */}
              <div className="flex flex-col justify-between p-4 sm:p-6 xl:col-span-7">
                {visibleGroups.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border p-8 text-center">
                    <Users className="h-6 w-6 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <p className="mt-3 text-base font-semibold leading-normal text-foreground">
                      No scheduled items match this view
                    </p>
                    <p className="mt-1 text-sm leading-normal text-muted-foreground">
                      Clear the selected date or status filter to view all upcoming milestones.
                    </p>
                    {filterByDate && selectedDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterByDate(false);
                          setSelectedDate(null);
                        }}
                        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        Show all dates
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {visibleGroups.map(([dateIso, groupTasks]) => (
                      <div
                        key={dateIso}
                        className="grid grid-cols-1 gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-12"
                      >
                        <div className="flex items-start gap-2 sm:col-span-4">
                          <CalendarIcon
                            className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-semibold leading-normal text-foreground">
                            {formatReadableDate(dateIso)}
                          </span>
                        </div>

                        <div className="space-y-3 sm:col-span-8">
                          {groupTasks.map((task) => {
                            const isCompleted = task.status === "completed";
                            return (
                              <motion.div
                                key={task.id}
                                layout
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-start gap-3"
                              >
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={isCompleted}
                                  aria-label={`Mark "${task.title}" as ${
                                    isCompleted ? "incomplete" : "completed"
                                  }`}
                                  onClick={() => handleToggleTaskCompletion(task.id)}
                                  className="inline-flex min-h-11 min-w-11 shrink-0 items-start justify-center pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-xl"
                                >
                                  <span
                                    className={cn(
                                      "flex h-5 w-5 items-center justify-center rounded-md border transition-colors",
                                      isCompleted
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-input bg-background hover:border-primary"
                                    )}
                                  >
                                    {isCompleted && (
                                      <Check
                                        className="h-4 w-4"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                      />
                                    )}
                                  </span>
                                </button>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={cn(
                                        "text-base font-medium leading-normal",
                                        isCompleted
                                          ? "text-foreground"
                                          : "text-foreground"
                                      )}
                                    >
                                      {task.title}
                                    </span>

                                    <div className="flex items-center -space-x-1.5">
                                      {task.assignees.map((initials, idx) => (
                                        <span
                                          key={`${task.id}-${initials}-${idx}`}
                                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-card bg-secondary text-sm font-semibold leading-normal text-secondary-foreground"
                                        >
                                          {initials}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  {task.completedLabel && (
                                    <p className="mt-0.5 flex items-center gap-1.5 text-sm leading-normal text-muted-foreground">
                                      <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                      <span>{task.completedLabel}</span>
                                    </p>
                                  )}

                                  <p className="mt-0.5 text-sm leading-normal text-muted-foreground">
                                    {task.project}
                                  </p>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {groupedDates.length > 5 && (
                  <div className="mt-6 flex justify-center border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAllGroups((prev) => !prev)}
                      className="inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold leading-normal text-primary transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      {showAllGroups
                        ? "Show Fewer Schedule"
                        : "Show More Schedule"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
