"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Headphones,
  Inbox,
  LayoutGrid,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Trash2,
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
 * Semantic category tones for scheduled calendar events.
 */
export type ScheduleEventCategory =
  | "work"
  | "meeting"
  | "finance"
  | "personal"
  | "break";

/**
 * Individual event item rendered inside the monthly calendar grid and agenda.
 */
export interface ScheduleEventItem {
  /** Unique event identifier. */
  id: string;
  /** Short event title shown in the grid cell. */
  title: string;
  /** ISO date string in YYYY-MM-DD format. */
  date: string;
  /** Display time string such as "9:45am". */
  time: string;
  /** Category key determining semantic token styling and filtering. */
  category: ScheduleEventCategory;
  /** Optional location or meeting link label. */
  location?: string;
  /** Optional description shown inside the event inspector drawer. */
  notes?: string;
  /** Optional attendee initials shown in the detail drawer. */
  attendees?: string[];
}

/**
 * Sidebar navigation item definition.
 */
export interface ScheduleNavItem {
  /** Unique navigation item ID. */
  id: string;
  /** Display label. */
  label: string;
  /** Icon key rendered alongside the label. */
  icon: "dashboard" | "tasks" | "calendar" | "contacts" | "settings" | "support";
}

/**
 * Props for MonthlyScheduleCalendar.
 */
export interface MonthlyScheduleCalendarProps {
  /** Workspace brand label shown at the top of the sidebar. */
  workspaceName?: string;
  /** Main calendar heading. */
  title?: string;
  /** Subtitle beneath the main heading. */
  subtitle?: string;
  /** Initial month in YYYY-MM format (defaults to "2025-07"). */
  defaultMonth?: string;
  /** Initial scheduled events array. */
  events?: ScheduleEventItem[];
  /** Sidebar navigation items. */
  navItems?: ScheduleNavItem[];
  /** Controlled active navigation ID. */
  activeNavId?: string;
  /** Initial active navigation ID when uncontrolled. */
  defaultActiveNavId?: string;
  /** Unread inbox count shown in the sidebar. */
  inboxCount?: number;
  /** Unread notifications label shown in the sidebar. */
  notificationsBadge?: string;
  /** Current subscription plan label shown in the sidebar footer card. */
  planLabel?: string;
  /** Optional additional class names for the root container. */
  className?: string;
  /** Callback fired when an event is created. */
  onCreateEvent?: (event: ScheduleEventItem) => void;
  /** Callback fired when an event is deleted. */
  onDeleteEvent?: (eventId: string) => void;
  /** Callback fired when the upgrade button is clicked. */
  onUpgradePlan?: () => void;
}

const DEFAULT_NAV_ITEMS: ScheduleNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "contacts", label: "Contacts", icon: "contacts" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "support", label: "Support", icon: "support" },
];

const DEFAULT_EVENTS: ScheduleEventItem[] = [
  {
    id: "evt-1",
    title: "Project kickoff",
    date: "2025-07-01",
    time: "9:45am",
    category: "work",
    location: "Studio Room B",
    notes: "Align product, design, and engineering milestones for the Q3 release.",
    attendees: ["DR", "SN", "AK"],
  },
  {
    id: "evt-2",
    title: "Break",
    date: "2025-07-03",
    time: "12:00pm",
    category: "break",
    location: "Courtyard Cafe",
    notes: "Midday team coffee and step-away break.",
    attendees: ["DR", "DL"],
  },
  {
    id: "evt-3",
    title: "Sales Meeting",
    date: "2025-07-04",
    time: "3:30pm",
    category: "meeting",
    location: "Meet Link #14",
    notes: "Pipeline review for July enterprise renewals.",
    attendees: ["FK", "SR"],
  },
  {
    id: "evt-4",
    title: "Weekly sync",
    date: "2025-07-07",
    time: "8:30am",
    category: "work",
    location: "North Boardroom",
    notes: "Weekly sprint priorities and blocker triage.",
    attendees: ["DR", "SN", "FK", "DL"],
  },
  {
    id: "evt-5",
    title: "Break",
    date: "2025-07-09",
    time: "8:00am",
    category: "break",
    location: "Lounge",
    notes: "Morning reset before quarterly filings.",
    attendees: ["DR"],
  },
  {
    id: "evt-6",
    title: "File taxes",
    date: "2025-07-09",
    time: "11:00am",
    category: "finance",
    location: "Finance Portal",
    notes: "Submit Q2 payroll and state tax filings with accounting sign-off.",
    attendees: ["DR", "AK"],
  },
  {
    id: "evt-7",
    title: "Sales Meeting",
    date: "2025-07-10",
    time: "3:30pm",
    category: "meeting",
    location: "Conference Hall 2",
    notes: "Walk through partner pricing decks for Q3.",
    attendees: ["FK", "SR"],
  },
  {
    id: "evt-8",
    title: "Meet accounting",
    date: "2025-07-14",
    time: "8:30am",
    category: "finance",
    location: "Room 304",
    notes: "Monthly ledger reconciliation and vendor invoice check.",
    attendees: ["AK", "DR"],
  },
  {
    id: "evt-9",
    title: "Gia's birthday",
    date: "2025-07-15",
    time: "4:00pm",
    category: "personal",
    location: "Rooftop Terrace",
    notes: "Team celebration cake and card signing.",
    attendees: ["DR", "SN", "DL", "FK"],
  },
  {
    id: "evt-10",
    title: "Break",
    date: "2025-07-17",
    time: "12:00pm",
    category: "break",
    location: "Courtyard Cafe",
    notes: "No-meeting lunch hour.",
    attendees: ["DR"],
  },
  {
    id: "evt-11",
    title: "Meet accounting",
    date: "2025-07-18",
    time: "8:30am",
    category: "finance",
    location: "Room 304",
    notes: "Follow-up on travel expense approvals.",
    attendees: ["AK", "DR"],
  },
  {
    id: "evt-12",
    title: "Onboarding",
    date: "2025-07-22",
    time: "9:45am",
    category: "work",
    location: "Studio Room A",
    notes: "Welcome session and workspace setup for new design hire.",
    attendees: ["DR", "SN"],
  },
  {
    id: "evt-13",
    title: "Meet accounting",
    date: "2025-07-23",
    time: "8:30am",
    category: "finance",
    location: "Room 304",
    notes: "Close contractor payment batch.",
    attendees: ["AK", "DR"],
  },
  {
    id: "evt-14",
    title: "Sales Meeting",
    date: "2025-07-25",
    time: "3:30pm",
    category: "meeting",
    location: "Meet Link #14",
    notes: "End-of-month forecast review.",
    attendees: ["FK", "SR"],
  },
  {
    id: "evt-15",
    title: "Meet accounting",
    date: "2025-07-28",
    time: "8:30am",
    category: "finance",
    location: "Room 304",
    notes: "Prepare August budget allocation.",
    attendees: ["AK", "DR"],
  },
  {
    id: "evt-16",
    title: "Sales Meeting",
    date: "2025-07-30",
    time: "8:30am",
    category: "meeting",
    location: "Conference Hall 2",
    notes: "Close July deal desk approvals.",
    attendees: ["FK", "SR"],
  },
  {
    id: "evt-17",
    title: "Photoshoot",
    date: "2025-08-01",
    time: "2:30pm",
    category: "personal",
    location: "Studio Loft 4",
    notes: "Updated team portraits for the company handbook.",
    attendees: ["DR", "SN", "DL"],
  },
];

const CATEGORY_OPTIONS: Array<{
  id: "all" | ScheduleEventCategory;
  label: string;
}> = [
  { id: "all", label: "All" },
  { id: "work", label: "Work" },
  { id: "meeting", label: "Meetings" },
  { id: "finance", label: "Finance" },
  { id: "personal", label: "Personal" },
  { id: "break", label: "Break" },
];

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function parseYearMonth(ym: string): { year: number; month: number } {
  const parts = ym.split("-");
  const year = Number(parts[0]) || 2025;
  const month = Math.min(12, Math.max(1, Number(parts[1]) || 7)) - 1;
  return { year, month };
}

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getDay()];
  const monthShort = MONTH_NAMES[m - 1]?.slice(0, 3) ?? "";
  return `${weekday}, ${monthShort} ${d}, ${y}`;
}

interface CalendarDayCell {
  iso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, month: number): CalendarDayCell[] {
  const firstOfMonth = new Date(year, month, 1);
  // Convert Sun=0..Sat=6 into Mon=0..Sun=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startOffset + totalDaysInMonth > 35 ? 42 : 35;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      iso: formatIsoDate(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

function getCategoryStyles(category: ScheduleEventCategory): {
  pill: string;
  dot: string;
  badgeLabel: string;
} {
  switch (category) {
    case "work":
      return {
        pill: "border-primary/25 bg-primary/10 text-foreground hover:bg-primary/15",
        dot: "bg-primary",
        badgeLabel: "Work",
      };
    case "meeting":
      return {
        pill: "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
        dot: "bg-foreground/70",
        badgeLabel: "Meeting",
      };
    case "finance":
      return {
        pill: "border-primary/20 bg-accent text-accent-foreground hover:bg-accent/80",
        dot: "bg-primary/70",
        badgeLabel: "Finance",
      };
    case "personal":
      return {
        pill: "border-destructive/25 bg-destructive/10 text-foreground hover:bg-destructive/15",
        dot: "bg-destructive",
        badgeLabel: "Personal",
      };
    case "break":
    default:
      return {
        pill: "border-border bg-muted/70 text-muted-foreground hover:bg-muted",
        dot: "bg-muted-foreground",
        badgeLabel: "Break",
      };
  }
}

function renderNavIcon(icon: ScheduleNavItem["icon"]) {
  switch (icon) {
    case "dashboard":
      return <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calendar":
      return <CalendarIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "contacts":
      return <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "support":
      return <Headphones className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function WorkspaceLogoMark() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
      <CalendarIcon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

interface SidebarContentProps {
  workspaceName: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  inboxCount: number;
  notificationsBadge: string;
  navItems: ScheduleNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  planLabel: string;
  layoutNamespace: string;
  onUpgradePlan?: () => void;
  onCloseMobile?: () => void;
}

function SidebarContent({
  workspaceName,
  searchQuery,
  onSearchChange,
  inboxCount,
  notificationsBadge,
  navItems,
  activeNavId,
  onSelectNav,
  planLabel,
  layoutNamespace,
  onUpgradePlan,
  onCloseMobile,
}: SidebarContentProps) {
  const searchId = useId();

  return (
    <div className="flex h-full flex-col justify-between bg-muted/30 p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <WorkspaceLogoMark />
            <span className="text-base font-bold tracking-tight text-foreground">
              {workspaceName}
            </span>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            Quick search events
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Quick Search"
            className="min-h-11 w-full rounded-xl border border-input bg-card pl-10 pr-9 text-sm leading-normal text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="space-y-1 border-b border-border pb-4">
          <div className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-medium leading-normal text-foreground">
            <span className="flex items-center gap-2.5 text-muted-foreground">
              <Inbox className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Inbox</span>
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-semibold text-secondary-foreground">
              {inboxCount}
            </span>
          </div>
          <div className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-medium leading-normal text-foreground">
            <span className="flex items-center gap-2.5 text-muted-foreground">
              <Bell className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Notifications</span>
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
              {notificationsBadge}
            </span>
          </div>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile?.();
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${layoutNamespace}-active-nav`}
                    transition={SPRING_TRANSITION}
                    className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 flex items-center gap-3",
                    isActive && "text-primary"
                  )}
                >
                  {renderNavIcon(item.icon)}
                  <span className={cn(isActive && "font-semibold text-foreground")}>
                    {item.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Crown className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm leading-normal text-muted-foreground">Current Plan:</p>
            <p className="truncate text-sm font-bold leading-normal text-foreground">
              {planLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onUpgradePlan}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-semibold leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Crown className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
          <span>Upgrade to PRO</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Monthly team schedule calendar workspace with live event search, category filters,
 * responsive desktop month grid and mobile agenda, plus an interactive event inspector and creator drawer.
 */
export function MonthlyScheduleCalendar({
  workspaceName = "Studio Calendar",
  title = "Calendar",
  subtitle = "View and manage your scheduled events.",
  defaultMonth = "2025-07",
  events: initialEvents = DEFAULT_EVENTS,
  navItems = DEFAULT_NAV_ITEMS,
  activeNavId: controlledNavId,
  defaultActiveNavId = "calendar",
  inboxCount = 6,
  notificationsBadge = "11+",
  planLabel = "Free trial",
  className,
  onCreateEvent,
  onDeleteEvent,
  onUpgradePlan,
}: MonthlyScheduleCalendarProps) {
  const layoutNamespace = useId();
  const [events, setEvents] = useState<ScheduleEventItem[]>(initialEvents);
  const [currentYm, setCurrentYm] = useState(parseYearMonth(defaultMonth));
  const [uncontrolledNavId, setUncontrolledNavId] = useState(defaultActiveNavId);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ScheduleEventCategory
  >("all");
  const [selectedDateIso, setSelectedDateIso] = useState<string>("2025-07-09");
  const [inspectedEventId, setInspectedEventId] = useState<string | null>(null);
  const [createDrawerDate, setCreateDrawerDate] = useState<string | null>(null);
  const [planNotice, setPlanNotice] = useState<string | null>(null);

  // Event creation form state
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDate, setDraftDate] = useState("2025-07-09");
  const [draftTime, setDraftTime] = useState("10:00am");
  const [draftCategory, setDraftCategory] = useState<ScheduleEventCategory>("work");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  const activeNavId = controlledNavId ?? uncontrolledNavId;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setInspectedEventId(null);
        setCreateDrawerDate(null);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const gridCells = useMemo(
    () => buildMonthGrid(currentYm.year, currentYm.month),
    [currentYm.year, currentYm.month]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.location?.toLowerCase().includes(q) ?? false) ||
        (item.notes?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [events, searchQuery, selectedCategory]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleEventItem[]>();
    for (const item of filteredEvents) {
      const existing = map.get(item.date) ?? [];
      existing.push(item);
      map.set(item.date, existing);
    }
    return map;
  }, [filteredEvents]);

  const monthPrefix = `${currentYm.year}-${String(currentYm.month + 1).padStart(2, "0")}`;

  const mobileAgendaDays = useMemo(() => {
    const daysWithEvents = gridCells
      .filter((cell) => {
        const list = eventsByDate.get(cell.iso) ?? [];
        return cell.inCurrentMonth && list.length > 0;
      })
      .map((cell) => ({
        iso: cell.iso,
        label: formatReadableDate(cell.iso),
        items: eventsByDate.get(cell.iso) ?? [],
      }));
    if (daysWithEvents.length > 0) return daysWithEvents;
    return events
      .filter((item) => item.date.startsWith(monthPrefix))
      .map((item) => ({
        iso: item.date,
        label: formatReadableDate(item.date),
        items: [item],
      }));
  }, [gridCells, eventsByDate, events, monthPrefix]);

  const inspectedEvent = useMemo(
    () => events.find((e) => e.id === inspectedEventId) ?? null,
    [events, inspectedEventId]
  );

  function shiftMonth(delta: number) {
    setCurrentYm((prev) => {
      const dt = new Date(prev.year, prev.month + delta, 1);
      return { year: dt.getFullYear(), month: dt.getMonth() };
    });
  }

  function openCreateDrawer(isoDate: string) {
    setInspectedEventId(null);
    setDraftTitle("");
    setDraftDate(isoDate);
    setDraftTime("10:00am");
    setDraftCategory("work");
    setDraftLocation("");
    setDraftNotes("");
    setCreateDrawerDate(isoDate);
  }

  function handleSaveNewEvent(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = draftTitle.trim();
    if (!trimmedTitle) return;

    const created: ScheduleEventItem = {
      id: `evt-${Date.now()}`,
      title: trimmedTitle,
      date: draftDate,
      time: draftTime.trim() || "9:00am",
      category: draftCategory,
      location: draftLocation.trim() || undefined,
      notes: draftNotes.trim() || undefined,
      attendees: ["DR"],
    };

    setEvents((prev) => [...prev, created]);
    onCreateEvent?.(created);
    setCreateDrawerDate(null);
    setSelectedDateIso(draftDate);
  }

  function handleRemoveEvent(eventId: string) {
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
    onDeleteEvent?.(eventId);
    setInspectedEventId(null);
  }

  function handleUpgradeClick() {
    onUpgradePlan?.();
    setPlanNotice("PRO workspace upgrades include unlimited shared team calendars.");
  }

  const monthHeading = `${MONTH_NAMES[currentYm.month]} ${currentYm.year}`;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-md",
          className
        )}
      >
        {/* Desktop collapsible sidebar */}
        {!sidebarCollapsed && (
          <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
            <SidebarContent
              workspaceName={workspaceName}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              inboxCount={inboxCount}
              notificationsBadge={notificationsBadge}
              navItems={navItems}
              activeNavId={activeNavId}
              onSelectNav={setUncontrolledNavId}
              planLabel={planLabel}
              layoutNamespace={layoutNamespace}
              onUpgradePlan={handleUpgradeClick}
            />
          </aside>
        )}

        {/* Mobile slide-over sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex lg:hidden"
            >
              <button
                type="button"
                aria-label="Dismiss sidebar overlay"
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={SPRING_TRANSITION}
                className="relative z-10 h-full w-72 max-w-full border-r border-border bg-card shadow-lg"
              >
                <SidebarContent
                  workspaceName={workspaceName}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  inboxCount={inboxCount}
                  notificationsBadge={notificationsBadge}
                  navItems={navItems}
                  activeNavId={activeNavId}
                  onSelectNav={setUncontrolledNavId}
                  planLabel={planLabel}
                  layoutNamespace={layoutNamespace}
                  onUpgradePlan={handleUpgradeClick}
                  onCloseMobile={() => setMobileMenuOpen(false)}
                />
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main calendar workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top header bar */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/20 px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open workspace navigation"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <span className="truncate text-base font-bold text-foreground">
              {workspaceName}
            </span>
            <button
              type="button"
              onClick={() => openCreateDrawer(selectedDateIso)}
              aria-label="Add scheduled event"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Plus className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 sm:p-6">
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((prev) => !prev)}
                  aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  className="hidden min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
                <div>
                  <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground sm:text-3xl">
                    {title}
                  </h2>
                  <p className="text-sm leading-normal text-muted-foreground">
                    {subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openCreateDrawer(selectedDateIso)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Add Event</span>
                </button>
              </div>
            </div>

            {planNotice && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm leading-normal text-foreground">
                <span>{planNotice}</span>
                <button
                  type="button"
                  onClick={() => setPlanNotice(null)}
                  aria-label="Dismiss plan notice"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Month switcher and category filters */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold leading-normal text-foreground">
                  {monthHeading}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Filter events by category"
                className="flex flex-wrap items-center gap-1.5"
              >
                {CATEGORY_OPTIONS.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        "relative inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        isActive
                          ? "text-primary-foreground"
                          : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`${layoutNamespace}-category-pill`}
                          transition={SPRING_TRANSITION}
                          className="absolute inset-0 rounded-full bg-primary"
                        />
                      )}
                      <span className="relative z-10">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile responsive search bar (since sidebar collapses on mobile) */}
            <div className="mt-4 lg:hidden">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by title or place..."
                  aria-label="Search events by title or place"
                  className="min-h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            </div>

            {/* Desktop 7-column Mon-Sun calendar grid */}
            <div className="mt-5 hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
              <div className="grid grid-cols-7 border-b border-border bg-muted/40">
                {WEEKDAY_LABELS.map((day) => (
                  <div
                    key={day}
                    className="border-r border-border px-3 py-3 text-sm font-semibold leading-normal text-muted-foreground last:border-r-0"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {gridCells.map((cell, index) => {
                  const dayEvents = eventsByDate.get(cell.iso) ?? [];
                  const isSelected = cell.iso === selectedDateIso;
                  const isRightEdge = (index + 1) % 7 === 0;
                  const isLastRow = index >= gridCells.length - 7;

                  return (
                    <div
                      key={cell.iso}
                      className={cn(
                        "flex min-h-32 flex-col justify-between p-2 transition-colors",
                        !isRightEdge && "border-r border-border",
                        !isLastRow && "border-b border-border",
                        !cell.inCurrentMonth && "bg-muted/20",
                        isSelected && "bg-primary/5"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedDateIso(cell.iso)}
                          aria-label={`Select ${formatReadableDate(cell.iso)}`}
                          className={cn(
                            "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : cell.inCurrentMonth
                                ? "text-foreground hover:bg-muted"
                                : "text-muted-foreground/70 hover:bg-muted"
                          )}
                        >
                          {cell.dayNumber}
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateDrawer(cell.iso)}
                          aria-label={`Add event on ${formatReadableDate(cell.iso)}`}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground opacity-60 transition-colors hover:bg-muted hover:text-foreground hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-1 space-y-1.5">
                        {dayEvents.map((evt) => {
                          const tone = getCategoryStyles(evt.category);
                          return (
                            <motion.button
                              key={evt.id}
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => {
                                setSelectedDateIso(cell.iso);
                                setCreateDrawerDate(null);
                                setInspectedEventId(evt.id);
                              }}
                              className={cn(
                                "flex min-h-11 w-full flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                                tone.pill
                              )}
                            >
                              <div className="flex w-full items-center gap-1.5">
                                <span
                                  className={cn("h-2 w-2 shrink-0 rounded-full", tone.dot)}
                                  aria-hidden="true"
                                />
                                <span className="truncate text-sm font-semibold leading-normal">
                                  {evt.title}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-1 text-sm leading-normal text-muted-foreground">
                                <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span className="truncate">{evt.time}</span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile responsive agenda view (zero horizontal scroll at 320px) */}
            <div className="mt-5 space-y-3 md:hidden">
              {mobileAgendaDays.length === 0 ? (
                <div className="rounded-2xl border border-border bg-muted/20 p-6 text-center">
                  <p className="text-base font-semibold text-foreground">
                    No matching events
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Clear your search or filter to see events scheduled for {monthHeading}.
                  </p>
                </div>
              ) : (
                mobileAgendaDays.map((group) => (
                  <div
                    key={group.iso}
                    className="rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                      <span className="text-sm font-semibold leading-normal text-foreground">
                        {group.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => openCreateDrawer(group.iso)}
                        aria-label={`Add event on ${group.label}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      {group.items.map((evt) => {
                        const tone = getCategoryStyles(evt.category);
                        return (
                          <button
                            key={evt.id}
                            type="button"
                            onClick={() => {
                              setCreateDrawerDate(null);
                              setInspectedEventId(evt.id);
                            }}
                            className={cn(
                              "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              tone.pill
                            )}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn("h-2 w-2 shrink-0 rounded-full", tone.dot)}
                                  aria-hidden="true"
                                />
                                <span className="truncate text-sm font-semibold leading-normal">
                                  {evt.title}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-sm leading-normal text-muted-foreground">
                                <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{evt.time}</span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full border border-border bg-card px-2.5 py-0.5 text-sm font-medium text-foreground">
                              {tone.badgeLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Animated Event Detail Inspector / Creator Drawer */}
        <AnimatePresence>
          {(inspectedEvent || createDrawerDate) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex justify-end"
            >
              <button
                type="button"
                aria-label="Close event panel"
                onClick={() => {
                  setInspectedEventId(null);
                  setCreateDrawerDate(null);
                }}
                className="fixed inset-0 bg-background/70 backdrop-blur-sm"
              />

              <motion.section
                role="dialog"
                aria-modal="true"
                aria-label={inspectedEvent ? inspectedEvent.title : "New event"}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={SPRING_TRANSITION}
                className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-border bg-card p-6 text-card-foreground shadow-lg"
              >
                {inspectedEvent ? (
                  <div className="space-y-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
                          <span
                            className={cn(
                              "h-2 w-2 rounded-full",
                              getCategoryStyles(inspectedEvent.category).dot
                            )}
                            aria-hidden="true"
                          />
                          {getCategoryStyles(inspectedEvent.category).badgeLabel}
                        </span>
                        <h3 className="mt-3 text-2xl font-bold leading-normal text-foreground">
                          {inspectedEvent.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedEventId(null)}
                        aria-label="Close event details"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
                      <div className="flex items-center gap-3 text-sm leading-normal text-foreground">
                        <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        <span>{formatReadableDate(inspectedEvent.date)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm leading-normal text-foreground">
                        <Clock className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        <span>{inspectedEvent.time}</span>
                      </div>
                      {inspectedEvent.location && (
                        <div className="flex items-center gap-3 text-sm leading-normal text-foreground">
                          <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>{inspectedEvent.location}</span>
                        </div>
                      )}
                    </div>

                    {inspectedEvent.notes && (
                      <div>
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Notes
                        </h4>
                        <p className="mt-2 text-base leading-normal text-foreground">
                          {inspectedEvent.notes}
                        </p>
                      </div>
                    )}

                    {inspectedEvent.attendees && inspectedEvent.attendees.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Attendees
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {inspectedEvent.attendees.map((initials) => (
                            <span
                              key={initials}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground"
                            >
                              {initials}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSaveNewEvent} className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          Schedule entry
                        </p>
                        <h3 className="text-2xl font-bold leading-normal text-foreground">
                          New Event
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCreateDrawerDate(null)}
                        aria-label="Close new event form"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor={`${layoutNamespace}-title`}
                          className="block text-sm font-medium leading-normal text-foreground"
                        >
                          Event title
                        </label>
                        <input
                          id={`${layoutNamespace}-title`}
                          type="text"
                          required
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          placeholder="Design sprint review"
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-base leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`${layoutNamespace}-date`}
                            className="block text-sm font-medium leading-normal text-foreground"
                          >
                            Date
                          </label>
                          <input
                            id={`${layoutNamespace}-date`}
                            type="date"
                            required
                            value={draftDate}
                            onChange={(e) => setDraftDate(e.target.value)}
                            className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`${layoutNamespace}-time`}
                            className="block text-sm font-medium leading-normal text-foreground"
                          >
                            Time
                          </label>
                          <input
                            id={`${layoutNamespace}-time`}
                            type="text"
                            value={draftTime}
                            onChange={(e) => setDraftTime(e.target.value)}
                            placeholder="10:00am"
                            className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`${layoutNamespace}-category`}
                          className="block text-sm font-medium leading-normal text-foreground"
                        >
                          Category
                        </label>
                        <select
                          id={`${layoutNamespace}-category`}
                          value={draftCategory}
                          onChange={(e) =>
                            setDraftCategory(e.target.value as ScheduleEventCategory)
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="work">Work</option>
                          <option value="meeting">Meeting</option>
                          <option value="finance">Finance</option>
                          <option value="personal">Personal</option>
                          <option value="break">Break</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`${layoutNamespace}-location`}
                          className="block text-sm font-medium leading-normal text-foreground"
                        >
                          Location
                        </label>
                        <input
                          id={`${layoutNamespace}-location`}
                          type="text"
                          value={draftLocation}
                          onChange={(e) => setDraftLocation(e.target.value)}
                          placeholder="Studio Room B"
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${layoutNamespace}-notes`}
                          className="block text-sm font-medium leading-normal text-foreground"
                        >
                          Notes
                        </label>
                        <textarea
                          id={`${layoutNamespace}-notes`}
                          rows={3}
                          value={draftNotes}
                          onChange={(e) => setDraftNotes(e.target.value)}
                          placeholder="Agenda items or prep links..."
                          className="mt-1.5 w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setCreateDrawerDate(null)}
                        className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Save Event
                      </button>
                    </div>
                  </form>
                )}

                {inspectedEvent && (
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => handleRemoveEvent(inspectedEvent.id)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-4 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/20 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateDrawer(inspectedEvent.date)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Add Another</span>
                    </button>
                  </div>
                )}
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
