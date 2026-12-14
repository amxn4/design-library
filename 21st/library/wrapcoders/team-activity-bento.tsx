"use client";

import { useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  MapPin,
  MessageSquare,
  Plus,
  Repeat,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Top navigation tab keys for TeamActivityBento.
 */
export type BentoViewTab = "overview" | "calendar" | "todos";

/**
 * Status badge options for team events.
 */
export type TeamEventStatus = "upcoming" | "cancelled" | "pending" | "completed";

/**
 * Scheduled team event item displayed in the "Your events" feed.
 */
export interface TeamActivityEvent {
  /** Unique event identifier. */
  id: string;
  /** Event title. */
  title: string;
  /** Two-digit day number displayed in the left date badge. */
  dayNumber: string;
  /** Short weekday label displayed beneath the day number. */
  weekday: string;
  /** Calendar day of month (1-31) used to link dot markers in the mini calendar. */
  calendarDay: number;
  /** Formatted date and time label. */
  datetime: string;
  /** Street address or venue label. */
  location: string;
  /** Semantic status tag. */
  status: TeamEventStatus;
}

/**
 * Team notice or message row displayed in "Messages and notices".
 */
export interface TeamNoticeItem {
  /** Unique notice identifier. */
  id: string;
  /** Sender full name. */
  author: string;
  /** Two-letter initials used inside the avatar circle. */
  initials: string;
  /** Display timestamp string. */
  time: string;
  /** Message body text. */
  message: string;
  /** Whether the message is unread. */
  unread?: boolean;
  /** Whether the message is flagged as priority. */
  priority?: boolean;
}

/**
 * Nested subtask inside a Todo item.
 */
export interface TeamSubtodoItem {
  /** Unique subtask ID. */
  id: string;
  /** Subtask label. */
  label: string;
  /** Completion state. */
  completed: boolean;
}

/**
 * Parent todo item displayed in the "Todo list" bento card.
 */
export interface TeamTodoItem {
  /** Unique todo ID. */
  id: string;
  /** Task heading. */
  title: string;
  /** Short due date pill text such as "SEP 01". */
  dueDate: string;
  /** Completion state. */
  completed: boolean;
  /** Whether the task repeats on a schedule. */
  repeats?: boolean;
  /** Optional nested checklist items. */
  subtodos?: TeamSubtodoItem[];
}

/**
 * Props for TeamActivityBento.
 */
export interface TeamActivityBentoProps {
  /** User display name shown in the top-right profile summary. */
  userName?: string;
  /** User role subtitle shown under the display name. */
  userRole?: string;
  /** Initials shown in the user avatar circle. */
  userInitials?: string;
  /** Active top navigation view when controlled. */
  activeView?: BentoViewTab;
  /** Initial top navigation view when uncontrolled. */
  defaultView?: BentoViewTab;
  /** Initial events list. */
  events?: TeamActivityEvent[];
  /** Initial messages and notices list. */
  notices?: TeamNoticeItem[];
  /** Initial todo items list. */
  todos?: TeamTodoItem[];
  /** Optional additional class names on the outer wrapper. */
  className?: string;
  /** Callback fired when the top navigation tab changes. */
  onViewChange?: (view: BentoViewTab) => void;
  /** Callback fired when a new event is added. */
  onAddEvent?: (event: TeamActivityEvent) => void;
  /** Callback fired when a todo item or subtask changes state. */
  onToggleTodo?: (todoId: string, completed: boolean) => void;
}

const DEFAULT_EVENTS: TeamActivityEvent[] = [
  {
    id: "te-1",
    title: "Global Summit 2025",
    dayNumber: "20",
    weekday: "FRI",
    calendarDay: 20,
    datetime: "Dec 20 at 08:05 am",
    location: "3890 Poplar Dr.",
    status: "upcoming",
  },
  {
    id: "te-2",
    title: "Elite Athlete Invitational",
    dayNumber: "22",
    weekday: "SUN",
    calendarDay: 22,
    datetime: "Dec 22 at 01:49 pm",
    location: "8558 Green Rd.",
    status: "cancelled",
  },
  {
    id: "te-3",
    title: "World Design Challenge",
    dayNumber: "25",
    weekday: "WED",
    calendarDay: 25,
    datetime: "Dec 25 at 12:10 am",
    location: "775 Rolling Green Rd.",
    status: "pending",
  },
  {
    id: "te-4",
    title: "Ultimate Development Showdown",
    dayNumber: "03",
    weekday: "MON",
    calendarDay: 3,
    datetime: "Dec 03 at 08:05 am",
    location: "8080 Railroad St.",
    status: "completed",
  },
];

const DEFAULT_NOTICES: TeamNoticeItem[] = [
  {
    id: "msg-1",
    author: "Savannah Nguyen",
    initials: "SN",
    time: "10:04 AM",
    message: "Practice starts at 6 PM sharp tomorrow. Bring indoor shoes and water.",
    unread: true,
    priority: true,
  },
  {
    id: "msg-2",
    author: "Francisco Kristin",
    initials: "FK",
    time: "10:04 AM",
    message: "Our next strategy meeting is scheduled for Saturday at 3 PM in Room B.",
    unread: true,
  },
  {
    id: "msg-3",
    author: "Devon Lane",
    initials: "DL",
    time: "10:04 AM",
    message: "All players, please make sure your travel gear is packed and labeled.",
    unread: false,
  },
  {
    id: "msg-4",
    author: "Soham Randall",
    initials: "SR",
    time: "10:04 AM",
    message: "A mandatory team sync is scheduled for Thursday at 9:30 AM.",
    unread: false,
    priority: true,
  },
];

const DEFAULT_TODOS: TeamTodoItem[] = [
  {
    id: "td-1",
    title: "Organize equipment inventory",
    dueDate: "SEP 01",
    completed: false,
    repeats: true,
    subtodos: [
      {
        id: "sub-1",
        label: "Plan training drills for the week",
        completed: true,
      },
      {
        id: "sub-2",
        label: "Review game footage for analysis",
        completed: false,
      },
    ],
  },
  {
    id: "td-2",
    title: "Plan a team-building activity",
    dueDate: "SEP 02",
    completed: false,
  },
  {
    id: "td-3",
    title: "Set up a nutrition plan for athletes",
    dueDate: "SEP 12",
    completed: false,
  },
];

const MINI_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const MINI_CALENDAR_MONTHS = [
  { label: "November", year: 2025, startOffset: 6, daysInMonth: 30, prevDays: 31 },
  { label: "December", year: 2025, startOffset: 1, daysInMonth: 31, prevDays: 30 },
  { label: "January", year: 2026, startOffset: 4, daysInMonth: 31, prevDays: 31 },
];

const DEFAULT_MARKER_DAYS = new Set([2, 3, 6, 8, 11, 14, 17, 20, 22, 25]);

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function getEventStatusMeta(status: TeamEventStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case "upcoming":
      return {
        label: "Upcoming",
        classes: "border-primary/30 bg-primary/10 text-primary",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        classes: "border-destructive/40 bg-destructive/15 text-foreground",
      };
    case "pending":
      return {
        label: "Pending",
        classes: "border-border bg-accent text-accent-foreground",
      };
    case "completed":
    default:
      return {
        label: "Completed",
        classes: "border-border bg-secondary text-secondary-foreground",
      };
  }
}

/**
 * Bento team activity workspace combining top pill navigation, a mini calendar paired with
 * an interactive event feed, team notices, and a nested checkable todo list.
 */
export function TeamActivityBento({
  userName = "Dianne Russell",
  userRole = "Team manager",
  userInitials = "DR",
  activeView: controlledView,
  defaultView = "overview",
  events: initialEvents = DEFAULT_EVENTS,
  notices: initialNotices = DEFAULT_NOTICES,
  todos: initialTodos = DEFAULT_TODOS,
  className,
  onViewChange,
  onAddEvent,
  onToggleTodo,
}: TeamActivityBentoProps) {
  const layoutNamespace = useId();
  const [uncontrolledView, setUncontrolledView] =
    useState<BentoViewTab>(defaultView);
  const [monthIndex, setMonthIndex] = useState(1); // December 2025
  const [selectedDay, setSelectedDay] = useState<number>(20);
  const [events, setEvents] = useState<TeamActivityEvent[]>(initialEvents);
  const [eventFilter, setEventFilter] = useState<"all" | TeamEventStatus>("all");
  const [showEventCreator, setShowEventCreator] = useState(false);

  // Event creator draft
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventTime, setNewEventTime] = useState("Dec 28 at 10:00 am");
  const [newEventLocation, setNewEventLocation] = useState("Main Court");
  const [newEventStatus, setNewEventStatus] =
    useState<TeamEventStatus>("upcoming");

  // Notices state
  const [notices, setNotices] = useState<TeamNoticeItem[]>(initialNotices);
  const [noticeFilter, setNoticeFilter] = useState<"all" | "unread" | "priority">("all");
  const [expandedNoticeId, setExpandedNoticeId] = useState<string | null>(null);

  // Todos state
  const [todos, setTodos] = useState<TeamTodoItem[]>(initialTodos);
  const [showTodoCreator, setShowTodoCreator] = useState(false);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newSubtodoForId, setNewSubtodoForId] = useState<string | null>(null);
  const [newSubtodoText, setNewSubtodoText] = useState("");

  const activeView = controlledView ?? uncontrolledView;

  function handleSelectView(tab: BentoViewTab) {
    setUncontrolledView(tab);
    onViewChange?.(tab);
  }

  const activeMonth = MINI_CALENDAR_MONTHS[monthIndex];

  const miniCalendarCells = useMemo(() => {
    const cells: Array<{
      key: string;
      day: number;
      inMonth: boolean;
      hasMarker: boolean;
    }> = [];

    for (let i = activeMonth.startOffset - 1; i >= 0; i -= 1) {
      cells.push({
        key: `prev-${i}`,
        day: activeMonth.prevDays - i,
        inMonth: false,
        hasMarker: false,
      });
    }

    const eventDays = new Set(events.map((e) => e.calendarDay));
    for (let d = 1; d <= activeMonth.daysInMonth; d += 1) {
      cells.push({
        key: `cur-${d}`,
        day: d,
        inMonth: true,
        hasMarker: DEFAULT_MARKER_DAYS.has(d) || eventDays.has(d),
      });
    }

    const remaining = (7 - (cells.length % 7)) % 7;
    for (let next = 1; next <= remaining; next += 1) {
      cells.push({
        key: `next-${next}`,
        day: next,
        inMonth: false,
        hasMarker: next === 3,
      });
    }
    return cells;
  }, [activeMonth, events]);

  const filteredEvents = useMemo(() => {
    return events.filter((item) => {
      if (eventFilter !== "all" && item.status !== eventFilter) return false;
      return true;
    });
  }, [events, eventFilter]);

  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      if (noticeFilter === "unread") return Boolean(n.unread);
      if (noticeFilter === "priority") return Boolean(n.priority);
      return true;
    });
  }, [notices, noticeFilter]);

  const unreadNoticeCount = useMemo(
    () => notices.filter((n) => n.unread).length,
    [notices]
  );

  function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    const title = newEventTitle.trim();
    if (!title) return;

    const weekdayIdx = (activeMonth.startOffset + selectedDay - 1) % 7;
    const created: TeamActivityEvent = {
      id: `te-${Date.now()}`,
      title,
      dayNumber: String(selectedDay).padStart(2, "0"),
      weekday: MINI_WEEKDAYS[weekdayIdx] ?? "MON",
      calendarDay: selectedDay,
      datetime: newEventTime.trim() || `${activeMonth.label.slice(0, 3)} ${selectedDay} at 09:00 am`,
      location: newEventLocation.trim() || "Main Venue",
      status: newEventStatus,
    };

    setEvents((prev) => [created, ...prev]);
    onAddEvent?.(created);
    setNewEventTitle("");
    setShowEventCreator(false);
  }

  function handleToggleNoticeRead(id: string) {
    setExpandedNoticeId((prev) => (prev === id ? null : id));
    setNotices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  }

  function handleToggleParentTodo(todoId: string) {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== todoId) return t;
        const nextCompleted = !t.completed;
        onToggleTodo?.(todoId, nextCompleted);
        return { ...t, completed: nextCompleted };
      })
    );
  }

  function handleToggleSubtodo(todoId: string, subId: string) {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== todoId || !t.subtodos) return t;
        return {
          ...t,
          subtodos: t.subtodos.map((s) =>
            s.id === subId ? { ...s, completed: !s.completed } : s
          ),
        };
      })
    );
  }

  function handleToggleRepeat(todoId: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === todoId ? { ...t, repeats: !t.repeats } : t))
    );
  }

  function handleCreateTodo(e: React.FormEvent) {
    e.preventDefault();
    const title = newTodoTitle.trim();
    if (!title) return;
    const created: TeamTodoItem = {
      id: `td-${Date.now()}`,
      title,
      dueDate: "SEP 18",
      completed: false,
      subtodos: [],
    };
    setTodos((prev) => [created, ...prev]);
    setNewTodoTitle("");
    setShowTodoCreator(false);
  }

  function handleAddSubtodo(e: React.FormEvent, todoId: string) {
    e.preventDefault();
    const label = newSubtodoText.trim();
    if (!label) return;
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todoId
          ? {
              ...t,
              subtodos: [
                ...(t.subtodos ?? []),
                { id: `sub-${Date.now()}`, label, completed: false },
              ],
            }
          : t
      )
    );
    setNewSubtodoText("");
    setNewSubtodoForId(null);
  }

  const showCalendarCard = activeView === "overview" || activeView === "calendar";
  const showNoticesCard = activeView === "overview" || activeView === "todos";
  const showTodoCard = activeView === "overview" || activeView === "todos";

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "w-full rounded-3xl border border-border bg-muted/30 p-4 text-foreground shadow-sm sm:p-6",
          className
        )}
      >
        {/* Top bar: pill navigation + profile and alert controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Team activity sections"
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-muted/70 p-1.5"
          >
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "calendar", label: "Calendar" },
                { id: "todos", label: "Todo list" },
              ] as Array<{ id: BentoViewTab; label: string }>
            ).map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectView(tab.id)}
                  className={cn(
                    "relative inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutNamespace}-top-tab`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-full border border-border bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                handleSelectView("overview");
                setNoticeFilter("all");
              }}
              aria-label="Jump to team messages"
              className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                handleSelectView("overview");
                setNoticeFilter((prev) => (prev === "unread" ? "all" : "unread"));
              }}
              aria-label={`Filter unread notifications (${unreadNoticeCount})`}
              className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              {unreadNoticeCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-destructive"
                />
              )}
            </button>
            <div className="flex min-h-11 items-center gap-3 rounded-full border border-border bg-card py-1 pl-1.5 pr-4 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                {userInitials}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold leading-normal text-foreground">
                  {userName}
                </p>
                <p className="text-sm leading-normal text-muted-foreground">
                  {userRole}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bento grid */}
        <div className="mt-5 space-y-5">
          {/* Top wide bento card: Mini calendar + Your events */}
          {showCalendarCard && (
            <section
              aria-label="Monthly calendar and events"
              className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Mini monthly calendar */}
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold leading-normal text-foreground">
                      {activeMonth.label}{" "}
                      <span className="font-normal text-muted-foreground">
                        {activeMonth.year}
                      </span>
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMonthIndex((i) => Math.max(0, i - 1))}
                        disabled={monthIndex === 0}
                        aria-label="Previous calendar month"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMonthIndex((i) =>
                            Math.min(MINI_CALENDAR_MONTHS.length - 1, i + 1)
                          )
                        }
                        disabled={monthIndex === MINI_CALENDAR_MONTHS.length - 1}
                        aria-label="Next calendar month"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                    {MINI_WEEKDAYS.map((day, idx) => (
                      <div
                        key={day}
                        className={cn(
                          "rounded-xl py-2 text-sm font-medium leading-normal",
                          idx === 5
                            ? "bg-muted font-semibold text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {day.slice(0, 3)}
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-1.5">
                    {miniCalendarCells.map((cell) => {
                      const isSelected = cell.inMonth && cell.day === selectedDay;
                      return (
                        <button
                          key={cell.key}
                          type="button"
                          disabled={!cell.inMonth}
                          onClick={() => setSelectedDay(cell.day)}
                          aria-label={`${activeMonth.label} ${cell.day}, ${activeMonth.year}`}
                          aria-pressed={isSelected}
                          className={cn(
                            "relative flex min-h-11 flex-col items-center justify-center rounded-2xl border text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-sm"
                              : cell.inMonth
                                ? "border-border bg-muted/30 text-foreground hover:bg-muted"
                                : "border-transparent bg-transparent text-muted-foreground/50 cursor-default"
                          )}
                        >
                          {cell.hasMarker && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "mb-0.5 h-1.5 w-1.5 rounded-full",
                                isSelected
                                  ? "bg-primary-foreground"
                                  : cell.inMonth
                                    ? "bg-primary"
                                    : "bg-muted-foreground/50"
                              )}
                            />
                          )}
                          <span>{cell.day}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Your events feed */}
                <div className="flex flex-col justify-between lg:col-span-7 lg:border-l lg:border-border lg:pl-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-bold leading-normal text-foreground">
                        Your events
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <label htmlFor={`${layoutNamespace}-event-filter`} className="sr-only">
                          Filter events by status
                        </label>
                        <select
                          id={`${layoutNamespace}-event-filter`}
                          value={eventFilter}
                          onChange={(e) =>
                            setEventFilter(e.target.value as "all" | TeamEventStatus)
                          }
                          className="min-h-11 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="all">All</option>
                          <option value="upcoming">Upcoming</option>
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowEventCreator((prev) => !prev)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Add new</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline event creator */}
                    <AnimatePresence>
                      {showEventCreator && (
                        <motion.form
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleCreateEvent}
                          className="mt-4 overflow-hidden rounded-2xl border border-border bg-muted/40 p-4"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              required
                              value={newEventTitle}
                              onChange={(e) => setNewEventTitle(e.target.value)}
                              placeholder={`Event title for ${activeMonth.label} ${selectedDay}`}
                              aria-label="New event title"
                              className="min-h-11 rounded-xl border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-2"
                            />
                            <input
                              type="text"
                              value={newEventTime}
                              onChange={(e) => setNewEventTime(e.target.value)}
                              placeholder="Dec 28 at 10:00 am"
                              aria-label="New event date and time"
                              className="min-h-11 rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <input
                              type="text"
                              value={newEventLocation}
                              onChange={(e) => setNewEventLocation(e.target.value)}
                              placeholder="Location"
                              aria-label="New event location"
                              className="min-h-11 rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                          </div>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <select
                              value={newEventStatus}
                              onChange={(e) =>
                                setNewEventStatus(e.target.value as TeamEventStatus)
                              }
                              aria-label="New event status"
                              className="min-h-11 rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <option value="upcoming">Upcoming</option>
                              <option value="pending">Pending</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setShowEventCreator(false)}
                                className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    <div className="mt-4 space-y-3">
                      {filteredEvents.map((evt) => {
                        const statusMeta = getEventStatusMeta(evt.status);
                        const isHighlighted = evt.calendarDay === selectedDay;
                        return (
                          <motion.div
                            key={evt.id}
                            layout
                            whileHover={{ y: -1 }}
                            className={cn(
                              "flex flex-col gap-3 rounded-2xl border p-3.5 transition-colors sm:flex-row sm:items-center",
                              isHighlighted
                                ? "border-primary/40 bg-primary/5"
                                : "border-border bg-background"
                            )}
                          >
                            <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-muted/70 px-2 py-2 text-center">
                              <span className="text-lg font-bold leading-normal text-foreground">
                                {evt.dayNumber}
                              </span>
                              <span className="text-sm font-medium leading-normal text-muted-foreground">
                                {evt.weekday}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate text-base font-semibold leading-normal text-foreground">
                                {evt.title}
                              </h3>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm leading-normal text-muted-foreground">
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold",
                                    statusMeta.classes
                                  )}
                                >
                                  {statusMeta.label}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <CalendarIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                  <span>{evt.datetime}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                  <span className="truncate">{evt.location}</span>
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Bottom row: Messages and notices + Todo list */}
          {(showNoticesCard || showTodoCard) && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {showNoticesCard && (
                <section
                  aria-label="Messages and notices"
                  className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6 lg:col-span-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold leading-normal text-foreground">
                      Messages and notices
                    </h2>
                    <div>
                      <label htmlFor={`${layoutNamespace}-notice-filter`} className="sr-only">
                        Filter messages and notices
                      </label>
                      <select
                        id={`${layoutNamespace}-notice-filter`}
                        value={noticeFilter}
                        onChange={(e) =>
                          setNoticeFilter(
                            e.target.value as "all" | "unread" | "priority"
                          )
                        }
                        className="min-h-11 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="all">All</option>
                        <option value="unread">Unread</option>
                        <option value="priority">Priority</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {filteredNotices.map((notice) => {
                      const isExpanded = expandedNoticeId === notice.id;
                      return (
                        <button
                          key={notice.id}
                          type="button"
                          onClick={() => handleToggleNoticeRead(notice.id)}
                          className={cn(
                            "flex min-h-11 w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            notice.unread
                              ? "border-primary/25 bg-primary/5 hover:bg-primary/10"
                              : "border-transparent bg-background hover:border-border hover:bg-muted/40"
                          )}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-bold text-secondary-foreground">
                            {notice.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span className="text-sm font-semibold leading-normal text-foreground">
                                {notice.author}
                              </span>
                              <span className="text-sm leading-normal text-muted-foreground">
                                {notice.time}
                              </span>
                              {notice.unread && (
                                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-sm font-semibold text-primary">
                                  New
                                </span>
                              )}
                            </div>
                            <p
                              className={cn(
                                "mt-0.5 text-sm leading-normal text-muted-foreground",
                                !isExpanded && "line-clamp-1"
                              )}
                            >
                              {notice.message}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {showTodoCard && (
                <section
                  aria-label="Todo list"
                  className="rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6 lg:col-span-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold leading-normal text-foreground">
                      Todo list
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowTodoCreator((prev) => !prev)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Add new</span>
                    </button>
                  </div>

                  <AnimatePresence>
                    {showTodoCreator && (
                      <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleCreateTodo}
                        className="mt-4 flex flex-wrap items-center gap-2 overflow-hidden"
                      >
                        <input
                          type="text"
                          required
                          value={newTodoTitle}
                          onChange={(e) => setNewTodoTitle(e.target.value)}
                          placeholder="Add a team task..."
                          aria-label="New todo title"
                          className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <button
                          type="submit"
                          className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowTodoCreator(false)}
                          aria-label="Cancel adding todo"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  <div className="mt-4 space-y-3">
                    {todos.map((todo) => {
                      const hasSubtodos = Boolean(todo.subtodos && todo.subtodos.length > 0);
                      return (
                        <div
                          key={todo.id}
                          className="rounded-2xl border border-border bg-background p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={todo.completed}
                              onClick={() => handleToggleParentTodo(todo.id)}
                              className="flex min-h-11 flex-1 items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                            >
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                  todo.completed
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-input bg-card"
                                )}
                              >
                                {todo.completed && (
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                )}
                              </span>
                              <span
                                className={cn(
                                  "text-sm font-semibold leading-normal",
                                  todo.completed
                                    ? "text-muted-foreground line-through"
                                    : "text-foreground"
                                )}
                              >
                                {todo.title}
                              </span>
                            </button>
                            <span className="shrink-0 rounded-full border border-border bg-accent px-2.5 py-1 text-sm font-semibold text-accent-foreground">
                              {todo.dueDate}
                            </span>
                          </div>

                          {hasSubtodos && (
                            <div className="mt-2 space-y-1.5 border-l-2 border-border pl-4 ml-2.5">
                              {todo.subtodos?.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={sub.completed}
                                  onClick={() => handleToggleSubtodo(todo.id, sub.id)}
                                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <span
                                    className={cn(
                                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                      sub.completed
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-input bg-card"
                                    )}
                                  >
                                    {sub.completed && (
                                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                    )}
                                  </span>
                                  <span
                                    className={cn(
                                      "text-sm leading-normal",
                                      sub.completed
                                        ? "text-muted-foreground line-through"
                                        : "text-foreground"
                                    )}
                                  >
                                    {sub.label}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setNewSubtodoForId((prev) =>
                                  prev === todo.id ? null : todo.id
                                )
                              }
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <CirclePlus className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                              <span>Subtodo</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleRepeat(todo.id)}
                              aria-pressed={Boolean(todo.repeats)}
                              className={cn(
                                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                todo.repeats
                                  ? "border-primary/30 bg-primary/10 text-primary"
                                  : "border-border bg-background text-muted-foreground hover:bg-muted"
                              )}
                            >
                              <Repeat className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              <span>Repeat</span>
                            </button>
                          </div>

                          {newSubtodoForId === todo.id && (
                            <form
                              onSubmit={(e) => handleAddSubtodo(e, todo.id)}
                              className="mt-3 flex items-center gap-2"
                            >
                              <input
                                type="text"
                                required
                                value={newSubtodoText}
                                onChange={(e) => setNewSubtodoText(e.target.value)}
                                placeholder="Subtask title..."
                                aria-label="New subtask title"
                                className="min-h-11 flex-1 rounded-xl border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              />
                              <button
                                type="submit"
                                className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Add
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
