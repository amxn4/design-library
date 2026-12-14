"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Compass,
  FileText,
  Filter,
  Flag,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  Link2,
  ListChecks,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Utensils,
  Wrench,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Day index from Monday (0) through Sunday (6).
 */
export type ShiftDayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Semantic status of an assigned shift block.
 */
export type ShiftStatus =
  | "regular"
  | "switch"
  | "covering"
  | "sick"
  | "conflict"
  | "overtime";

/**
 * Individual shift block spanning one or more consecutive days.
 */
export interface ShiftBlock {
  /** Unique shift identifier. */
  id: string;
  /** Shift title and time label, e.g. "Morning & Afternoon Shifts (8:00 AM - 4:00 PM)". */
  label: string;
  /** Starting day index (0 = Mon, 6 = Sun). */
  startDay: ShiftDayIndex;
  /** Number of consecutive days covered (1 to 7). */
  span: number;
  /** Semantic category used for badges and legend filtering. */
  status: ShiftStatus;
  /** Optional shift notes shown in the inspector. */
  notes?: string;
}

/**
 * Employee row inside a department schedule table.
 */
export interface ShiftEmployee {
  /** Unique employee identifier. */
  id: string;
  /** Employee full name. */
  name: string;
  /** Two-letter initials displayed in the avatar badge. */
  initials: string;
  /** Weekly scheduled hours. */
  hours: number;
  /** Role or shift classification tag. */
  role: string;
  /** Location identifier for location filtering. */
  locationId: string;
  /** Day indices marked explicitly as OFF. */
  offDays: ShiftDayIndex[];
  /** Assigned shift blocks for this employee. */
  shifts: ShiftBlock[];
}

/**
 * Department or division card containing multiple employee rows.
 */
export interface ShiftDepartment {
  /** Unique department identifier. */
  id: string;
  /** Department display name. */
  name: string;
  /** Icon key rendered beside the department title. */
  icon: "cook" | "barista";
  /** Employees belonging to this department. */
  employees: ShiftEmployee[];
}

/**
 * Weekly date range option for the timeline toolbar.
 */
export interface ShiftWeekRange {
  /** Unique week identifier. */
  id: string;
  /** Start date label. */
  startLabel: string;
  /** End date label. */
  endLabel: string;
}

/**
 * Active warning summary entry.
 */
export interface ShiftWarningItem {
  /** Unique warning identifier. */
  id: string;
  /** Warning category. */
  kind: "conflict" | "overtime";
  /** Employee affected by this warning. */
  employeeName: string;
  /** Department ID of the affected employee. */
  departmentId: string;
  /** Short explanation of the schedule issue. */
  summary: string;
  /** Whether the warning has been resolved. */
  resolved: boolean;
}

/**
 * Props for the ShiftTimelineScheduler component.
 */
export interface ShiftTimelineSchedulerProps {
  /** Workspace name shown at the top of the sidebar. */
  workspaceName?: string;
  /** Available locations in the location dropdown. */
  locations?: { id: string; label: string }[];
  /** Weekly date ranges available in the date switcher. */
  weekRanges?: ShiftWeekRange[];
  /** Initial department schedule cards. */
  defaultDepartments?: ShiftDepartment[];
  /** Initial schedule warnings. */
  defaultWarnings?: ShiftWarningItem[];
  /** Optional extra Tailwind classes on the outer shell. */
  className?: string;
  /** Callback fired when the schedule is published. */
  onPublishSchedule?: (departments: ShiftDepartment[], week: ShiftWeekRange) => void;
  /** Callback fired when a shift is updated or swapped. */
  onUpdateShift?: (employeeId: string, shift: ShiftBlock) => void;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const DEFAULT_LOCATIONS = [
  { id: "all", label: "Acme inc" },
  { id: "downtown", label: "Downtown Kitchen" },
  { id: "roastery", label: "Harbor Roastery" },
];

const DEFAULT_WEEK_RANGES: ShiftWeekRange[] = [
  { id: "w1", startLabel: "Sep 28, 2025", endLabel: "Oct 4, 2025" },
  { id: "w2", startLabel: "Oct 5, 2025", endLabel: "Oct 11, 2025" },
  { id: "w3", startLabel: "Oct 12, 2025", endLabel: "Oct 18, 2025" },
];

const DEFAULT_DEPARTMENTS: ShiftDepartment[] = [
  {
    id: "cook-dept",
    name: "Cook Department",
    icon: "cook",
    employees: [
      {
        id: "emp-leonard",
        name: "Leonard Kim",
        initials: "LK",
        hours: 35,
        role: "Regular Shift",
        locationId: "downtown",
        offDays: [6],
        shifts: [
          {
            id: "sh-1",
            label: "Morning & Afternoon Shifts (8:00 AM - 4:00 PM)",
            startDay: 0,
            span: 4,
            status: "regular",
            notes: "Lead prep and lunch service coverage.",
          },
        ],
      },
      {
        id: "emp-james",
        name: "James Park",
        initials: "JP",
        hours: 25,
        role: "Support Cook",
        locationId: "downtown",
        offDays: [],
        shifts: [
          {
            id: "sh-2",
            label: "Midday Support (10:00 AM - 3:00 PM)",
            startDay: 1,
            span: 4,
            status: "switch",
            notes: "Swapped Tuesday opening for midday support.",
          },
          {
            id: "sh-3",
            label: "Short Evening Shift (5:00 PM - 9:00 PM)",
            startDay: 5,
            span: 2,
            status: "conflict",
            notes: "Overlaps 30 minutes with closing cleanup.",
          },
        ],
      },
      {
        id: "emp-mina",
        name: "Mina Choi",
        initials: "MC",
        hours: 20,
        role: "Evening Line Cook",
        locationId: "roastery",
        offDays: [0, 2],
        shifts: [
          {
            id: "sh-4",
            label: "Evening Shifts",
            startDay: 1,
            span: 1,
            status: "covering",
            notes: "Covering Tuesday dinner line.",
          },
          {
            id: "sh-5",
            label: "Evening Shifts (4:00 PM - 9:00 PM)",
            startDay: 3,
            span: 4,
            status: "regular",
            notes: "Standard evening grill station.",
          },
        ],
      },
      {
        id: "emp-david",
        name: "David Lim",
        initials: "DL",
        hours: 18,
        role: "Prep Cook",
        locationId: "downtown",
        offDays: [],
        shifts: [
          {
            id: "sh-6",
            label: "Early Prep (6:00 AM - 12:00 PM)",
            startDay: 0,
            span: 3,
            status: "covering",
            notes: "Early morning stock and sauce prep.",
          },
          {
            id: "sh-7",
            label: "Evening Shifts (4:00 PM - 9:00 PM)",
            startDay: 5,
            span: 2,
            status: "sick",
            notes: "Pending replacement confirmation.",
          },
        ],
      },
    ],
  },
  {
    id: "barista-div",
    name: "Barista Division",
    icon: "barista",
    employees: [
      {
        id: "emp-sophie",
        name: "Sophie Tan",
        initials: "ST",
        hours: 34,
        role: "Senior Barista",
        locationId: "roastery",
        offDays: [6],
        shifts: [
          {
            id: "sh-8",
            label: "Morning & Afternoon (7:00 AM - 3:00 PM)",
            startDay: 0,
            span: 4,
            status: "regular",
            notes: "Espresso bar lead and dial-in.",
          },
          {
            id: "sh-9",
            label: "Evenings (5:00 PM - 11:00 PM)",
            startDay: 4,
            span: 2,
            status: "overtime",
            notes: "Approaching 38h weekly cap.",
          },
        ],
      },
      {
        id: "emp-ryan",
        name: "Ryan Lee",
        initials: "RL",
        hours: 20,
        role: "Junior Barista",
        locationId: "roastery",
        offDays: [1],
        shifts: [
          {
            id: "sh-10",
            label: "Afternoon (12:00 PM - 6:00 PM)",
            startDay: 2,
            span: 3,
            status: "regular",
            notes: "POS and cold bar rotation.",
          },
          {
            id: "sh-11",
            label: "Morning & Afternoon (7:00 AM - 3:00 PM)",
            startDay: 5,
            span: 2,
            status: "switch",
            notes: "Swapped weekend morning shift.",
          },
        ],
      },
      {
        id: "emp-hannah",
        name: "Hannah Kim",
        initials: "HK",
        hours: 25,
        role: "Barista",
        locationId: "downtown",
        offDays: [6],
        shifts: [
          {
            id: "sh-12",
            label: "Afternoon (12:00 PM - 6:00 PM)",
            startDay: 0,
            span: 2,
            status: "regular",
            notes: "Afternoon rush coverage.",
          },
          {
            id: "sh-13",
            label: "Evening Shift (3:00 PM - 9:00 PM)",
            startDay: 2,
            span: 3,
            status: "covering",
            notes: "Covering midweek closing bar.",
          },
        ],
      },
    ],
  },
];

const DEFAULT_WARNINGS: ShiftWarningItem[] = [
  {
    id: "warn-1",
    kind: "conflict",
    employeeName: "James Park",
    departmentId: "cook-dept",
    summary: "Weekend evening shift overlaps closing prep window.",
    resolved: false,
  },
  {
    id: "warn-2",
    kind: "conflict",
    employeeName: "David Lim",
    departmentId: "cook-dept",
    summary: "Saturday evening shift marked sick without a backup.",
    resolved: false,
  },
  {
    id: "warn-3",
    kind: "conflict",
    employeeName: "Mina Choi",
    departmentId: "cook-dept",
    summary: "Back-to-back dinner shifts fall under 10h rest gap.",
    resolved: false,
  },
  {
    id: "warn-4",
    kind: "overtime",
    employeeName: "Sophie Tan",
    departmentId: "barista-div",
    summary: "Projected 42h exceeds 38h senior barista threshold.",
    resolved: false,
  },
  {
    id: "warn-5",
    kind: "overtime",
    employeeName: "Leonard Kim",
    departmentId: "cook-dept",
    summary: "Extra prep hours push total close to overtime cap.",
    resolved: false,
  },
];

const SIDEBAR_TOP_LINKS = [
  { id: "explore", label: "Explore", icon: Compass },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "resources", label: "Resources", icon: Link2 },
] as const;

const SIDEBAR_REPORT_ITEMS = [
  { id: "all-reports", label: "All Reports", icon: FileText },
  { id: "performance", label: "Performance Trends", icon: TrendingUp },
  { id: "growth", label: "Growth Scenarios", icon: Sparkles },
  { id: "impact", label: "Project Impact", icon: BarChart3 },
  { id: "hiring", label: "Hiring Threshold", icon: SlidersHorizontal },
] as const;

const SIDEBAR_SECONDARY_LINKS = [
  { id: "workflows", label: "Workflows", icon: ArrowLeftRight },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "locations", label: "Locations", icon: MapPin },
  { id: "action-items", label: "Action Items", icon: ListChecks },
] as const;

const SHIFT_STATUS_META: Record<
  ShiftStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  regular: {
    label: "Regular",
    badgeClass: "border-primary/20 bg-primary/10 text-foreground hover:bg-primary/15",
    dotClass: "bg-primary",
  },
  switch: {
    label: "Switch a Shift",
    badgeClass: "border-border bg-secondary text-secondary-foreground hover:bg-accent",
    dotClass: "bg-primary",
  },
  covering: {
    label: "Covering a Shift",
    badgeClass: "border-primary/30 bg-primary/15 text-foreground hover:bg-primary/20",
    dotClass: "bg-foreground",
  },
  sick: {
    label: "Sick",
    badgeClass: "border-destructive/40 bg-destructive/20 text-foreground hover:bg-destructive/30",
    dotClass: "bg-destructive",
  },
  conflict: {
    label: "Conflict",
    badgeClass: "border-destructive/40 bg-destructive/20 text-foreground hover:bg-destructive/30",
    dotClass: "bg-destructive",
  },
  overtime: {
    label: "Overtime",
    badgeClass: "border-border bg-muted text-foreground hover:bg-accent",
    dotClass: "bg-foreground",
  },
};

function getGridSpanStyle(startDay: number, span: number) {
  const safeStart = Math.max(0, Math.min(6, startDay));
  const safeSpan = Math.max(1, Math.min(7 - safeStart, span));
  return {
    gridColumn: `${safeStart + 1} / span ${safeSpan}`,
  };
}

/**
 * Workforce shift timeline planner with responsive navigation sidebar, warning controls,
 * department schedule cards, interactive shift inspection, and weekly calendar navigation.
 */
export function ShiftTimelineScheduler({
  workspaceName = "Acme inc",
  locations = DEFAULT_LOCATIONS,
  weekRanges = DEFAULT_WEEK_RANGES,
  defaultDepartments = DEFAULT_DEPARTMENTS,
  defaultWarnings = DEFAULT_WARNINGS,
  className,
  onPublishSchedule,
  onUpdateShift,
}: ShiftTimelineSchedulerProps) {
  const layoutGroupId = useId();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("timelines");
  const [reportsOpen, setReportsOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [weekIndex, setWeekIndex] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [legendFilter, setLegendFilter] = useState<ShiftStatus | "all">("all");
  const [departments, setDepartments] = useState<ShiftDepartment[]>(defaultDepartments);
  const [warnings, setWarnings] = useState<ShiftWarningItem[]>(defaultWarnings);
  const [warningsDrawerOpen, setWarningsDrawerOpen] = useState(false);
  const [addShiftOpen, setAddShiftOpen] = useState(false);
  const [publishedToast, setPublishedToast] = useState(false);
  const [selectedShift, setSelectedShift] = useState<{
    departmentId: string;
    employeeId: string;
    employeeName: string;
    shift: ShiftBlock;
  } | null>(null);

  // Add-shift form state
  const [newDeptId, setNewDeptId] = useState(defaultDepartments[0]?.id ?? "");
  const [newEmployeeId, setNewEmployeeId] = useState(
    defaultDepartments[0]?.employees[0]?.id ?? ""
  );
  const [newShiftLabel, setNewShiftLabel] = useState("Morning Shift (8:00 AM - 2:00 PM)");
  const [newStartDay, setNewStartDay] = useState<ShiftDayIndex>(0);
  const [newSpan, setNewSpan] = useState(2);
  const [newStatus, setNewStatus] = useState<ShiftStatus>("regular");

  const activeWeek = weekRanges[weekIndex] ?? weekRanges[0];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        setWarningsDrawerOpen(false);
        setAddShiftOpen(false);
        setSelectedShift(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const conflictCount = useMemo(
    () => warnings.filter((w) => w.kind === "conflict" && !w.resolved).length,
    [warnings]
  );
  const overtimeCount = useMemo(
    () => warnings.filter((w) => w.kind === "overtime" && !w.resolved).length,
    [warnings]
  );
  const resolvedCount = useMemo(
    () => warnings.filter((w) => w.resolved).length,
    [warnings]
  );

  const filteredDepartments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return departments
      .filter((dept) => selectedDepartment === "all" || dept.id === selectedDepartment)
      .map((dept) => ({
        ...dept,
        employees: dept.employees.filter((emp) => {
          const matchesLoc =
            selectedLocation === "all" || emp.locationId === selectedLocation;
          const matchesQuery =
            !query ||
            emp.name.toLowerCase().includes(query) ||
            emp.role.toLowerCase().includes(query) ||
            emp.shifts.some((s) => s.label.toLowerCase().includes(query));
          return matchesLoc && matchesQuery;
        }),
      }))
      .filter((dept) => dept.employees.length > 0);
  }, [departments, searchQuery, selectedDepartment, selectedLocation]);

  const handleResolveWarning = (warningId: string) => {
    setWarnings((prev) =>
      prev.map((w) => (w.id === warningId ? { ...w, resolved: true } : w))
    );
  };

  const handleResolveAllWarnings = () => {
    setWarnings((prev) => prev.map((w) => ({ ...w, resolved: true })));
    setDepartments((prev) =>
      prev.map((dept) => ({
        ...dept,
        employees: dept.employees.map((emp) => ({
          ...emp,
          shifts: emp.shifts.map((s) =>
            s.status === "conflict" || s.status === "overtime"
              ? { ...s, status: "regular" as const }
              : s
          ),
        })),
      }))
    );
  };

  const handleUpdateSelectedShiftStatus = (status: ShiftStatus) => {
    if (!selectedShift) return;
    const updatedShift: ShiftBlock = { ...selectedShift.shift, status };
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === selectedShift.departmentId
          ? {
              ...dept,
              employees: dept.employees.map((emp) =>
                emp.id === selectedShift.employeeId
                  ? {
                      ...emp,
                      shifts: emp.shifts.map((s) =>
                        s.id === updatedShift.id ? updatedShift : s
                      ),
                    }
                  : emp
              ),
            }
          : dept
      )
    );
    setSelectedShift({ ...selectedShift, shift: updatedShift });
    onUpdateShift?.(selectedShift.employeeId, updatedShift);
  };

  const handleCreateShift = () => {
    const targetDept = departments.find((d) => d.id === newDeptId) ?? departments[0];
    if (!targetDept) return;
    const targetEmp =
      targetDept.employees.find((e) => e.id === newEmployeeId) ??
      targetDept.employees[0];
    if (!targetEmp) return;

    const created: ShiftBlock = {
      id: `sh-${Date.now()}`,
      label: newShiftLabel.trim() || "Custom Shift",
      startDay: newStartDay,
      span: Math.max(1, Math.min(7 - newStartDay, newSpan)),
      status: newStatus,
      notes: "Added directly from timeline planner.",
    };

    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === targetDept.id
          ? {
              ...dept,
              employees: dept.employees.map((emp) =>
                emp.id === targetEmp.id
                  ? {
                      ...emp,
                      hours: emp.hours + created.span * 4,
                      shifts: [...emp.shifts, created],
                    }
                  : emp
              ),
            }
          : dept
      )
    );
    onUpdateShift?.(targetEmp.id, created);
    setAddShiftOpen(false);
  };

  const handlePublish = () => {
    setPublishedToast(true);
    onPublishSchedule?.(departments, activeWeek);
    window.setTimeout(() => setPublishedToast(false), 3200);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between gap-4 p-4">
      <div className="flex flex-col gap-3">
        {/* Workspace header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold leading-normal text-primary-foreground">
              {workspaceName.slice(0, 1).toUpperCase()}
            </span>
            <span className="truncate text-sm font-semibold leading-normal text-foreground">
              {workspaceName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* + New timeline button */}
        <button
          type="button"
          onClick={() => {
            setAddShiftOpen(true);
            setMobileNavOpen(false);
          }}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>New timeline</span>
        </button>

        {/* Top utility links */}
        <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
          {SIDEBAR_TOP_LINKS.map((item) => {
            const Icon = item.icon;
            const active = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNavId(item.id)}
                className={cn(
                  "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "bg-card text-foreground shadow-sm border border-border"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border pt-2">
          <nav aria-label="Planner sections" className="flex flex-col gap-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
              { id: "timelines", label: "Timelines", icon: Calendar },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    active
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${layoutGroupId}-nav`}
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
        </div>

        {/* Reports submenu */}
        <div className="border-t border-border pt-2">
          <button
            type="button"
            aria-expanded={reportsOpen}
            onClick={() => setReportsOpen((prev) => !prev)}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted/70 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="flex items-center gap-3">
              <FileText className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Reports</span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                reportsOpen ? "rotate-180" : ""
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {reportsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden pl-4 pt-1"
              >
                <div className="flex flex-col gap-1 border-l border-border pl-2">
                  {SIDEBAR_REPORT_ITEMS.map((sub) => {
                    const SubIcon = sub.icon;
                    const active = activeNavId === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveNavId(sub.id)}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          active
                            ? "bg-card text-foreground shadow-sm border border-border"
                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                        )}
                      >
                        <SubIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Secondary links */}
        <div className="border-t border-border pt-2">
          <nav aria-label="Operations links" className="flex flex-col gap-1">
            {SIDEBAR_SECONDARY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    active
                      ? "bg-card text-foreground shadow-sm border border-border"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom footer links */}
      <div className="flex flex-col gap-1 border-t border-border pt-3">
        {[
          { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
          { id: "invite", label: "Invite Members", icon: UserPlus },
          { id: "help", label: "Help & Support", icon: HelpCircle },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNavId(item.id)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const selectedDeptForForm =
    departments.find((d) => d.id === newDeptId) ?? departments[0];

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
          {renderSidebarContent()}
        </aside>

        {/* Mobile Sidebar Drawer */}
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
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-border bg-card shadow-xl"
              >
                {renderSidebarContent()}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Timeline Workspace */}
        <div className="flex min-w-0 flex-1 flex-col bg-background">
          {/* Top Search & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="relative min-w-0 flex-1 max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search employees or shifts"
                  aria-label="Search employees or shifts"
                  className="min-h-11 w-full rounded-xl border border-input bg-background pl-10 pr-10 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground"
                >
                  /
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setAddShiftOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Add</span>
              </motion.button>

              <button
                type="button"
                onClick={() => setWarningsDrawerOpen((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-muted/60 px-3 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-label={`${resolvedCount} of ${warnings.length} warnings addressed`}
              >
                <Flag className="h-4 w-4 shrink-0 text-destructive" strokeWidth={2} aria-hidden="true" />
                <span>
                  {resolvedCount}/{warnings.length}
                </span>
              </button>

              <button
                type="button"
                aria-label="Schedule messages"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Schedule notifications"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Date Range + Warnings + Publish Toolbar */}
          <div className="flex flex-col gap-3 border-b border-border bg-card/70 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {/* Date Range Switcher */}
                <div className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-1 py-0.5">
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() =>
                      setWeekIndex((prev) =>
                        prev === 0 ? weekRanges.length - 1 : prev - 1
                      )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <div className="flex items-center gap-1.5 px-1.5 text-sm font-medium leading-normal text-foreground">
                    <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {activeWeek.startLabel} - {activeWeek.endLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Next week"
                    onClick={() =>
                      setWeekIndex((prev) => (prev + 1) % weekRanges.length)
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                {/* Shift Warnings Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-sm font-medium leading-normal text-foreground">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" strokeWidth={2} aria-hidden="true" />
                    <span>Shift Warnings</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setWarningsDrawerOpen((prev) => !prev)}
                    className="inline-flex min-h-11 items-center rounded-full border border-destructive/40 bg-destructive/20 px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-destructive/30 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {conflictCount} Conflicts
                  </button>

                  <button
                    type="button"
                    onClick={() => setWarningsDrawerOpen((prev) => !prev)}
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-secondary px-3 text-sm font-medium leading-normal text-secondary-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {overtimeCount} Overtime
                  </button>

                  <button
                    type="button"
                    onClick={() => setWarningsDrawerOpen((prev) => !prev)}
                    className="inline-flex min-h-11 items-center rounded-full px-2 text-sm font-medium leading-normal text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Fix warnings
                  </button>
                </div>
              </div>

              {/* Publish & Quick Tools */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Schedule templates"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Briefcase className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Auto-balance shifts"
                  onClick={handleResolveAllWarnings}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Wrench className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePublish}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{publishedToast ? "Published" : "Publish schedule"}</span>
                </motion.button>
              </div>
            </div>

            {/* Filter Dropdowns Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="relative inline-flex min-h-11 items-center">
                  <MapPin
                    className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <select
                    aria-label="Filter by location"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="min-h-11 appearance-none rounded-xl border border-input bg-background pl-9 pr-8 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </label>

                <label className="relative inline-flex min-h-11 items-center">
                  <Users
                    className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <select
                    aria-label="Filter by department"
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="min-h-11 appearance-none rounded-xl border border-input bg-background pl-9 pr-8 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="all">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => setLegendFilter("all")}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                <span>Feedback</span>
              </button>
            </div>
          </div>

          {/* Interactive Warnings Resolver Panel */}
          <AnimatePresence>
            {warningsDrawerOpen && (
              <motion.section
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                aria-label="Shift warnings panel"
                className="overflow-hidden border-b border-border bg-muted/40"
              >
                <div className="flex flex-col gap-3 p-4 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold leading-normal text-foreground">
                      Schedule warnings ({conflictCount + overtimeCount} open)
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResolveAllWarnings}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Resolve all</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setWarningsDrawerOpen(false)}
                        aria-label="Close warnings panel"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {warnings.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-normal text-foreground">
                            {w.employeeName}{" "}
                            <span className="font-normal text-muted-foreground">
                              · {w.kind === "conflict" ? "Conflict" : "Overtime"}
                            </span>
                          </p>
                          <p className="text-sm leading-normal text-muted-foreground">
                            {w.summary}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={w.resolved}
                          onClick={() => handleResolveWarning(w.id)}
                          className={cn(
                            "inline-flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            w.resolved
                              ? "border border-border bg-muted text-muted-foreground"
                              : "border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20"
                          )}
                        >
                          {w.resolved ? "Resolved" : "Fix"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Department Schedule Cards */}
          <div className="flex flex-col gap-5 p-4 sm:p-6">
            {filteredDepartments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center">
                <p className="text-base font-medium leading-normal text-foreground">
                  No matching shifts found
                </p>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  Clear the search query or switch the department and location filters.
                </p>
              </div>
            ) : (
              filteredDepartments.map((dept) => (
                <section
                  key={dept.id}
                  aria-label={dept.name}
                  className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  {/* Department Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                        {dept.icon === "cook" ? (
                          <Utensils className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Coffee className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                      </span>
                      <h2 className="text-base font-semibold leading-normal text-foreground">
                        {dept.name}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setNewDeptId(dept.id);
                          setNewEmployeeId(dept.employees[0]?.id ?? "");
                          setAddShiftOpen(true);
                        }}
                        aria-label={`Edit ${dept.name}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Grid view for ${dept.name}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <LayoutGrid className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Expand ${dept.name}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontally Scrollable Weekly Grid */}
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-max">
                      {/* Matrix Header */}
                      <div className="flex border-b border-border bg-muted/40">
                        <div className="flex w-48 shrink-0 items-center justify-between border-r border-border px-3 py-2">
                          <span className="text-sm font-medium leading-normal text-muted-foreground">
                            Employee
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setNewDeptId(dept.id);
                                setNewEmployeeId(dept.employees[0]?.id ?? "");
                                setAddShiftOpen(true);
                              }}
                              aria-label={`Add shift in ${dept.name}`}
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setLegendFilter("all")}
                              aria-label={`Reset shift filter for ${dept.name}`}
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Filter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid flex-1 grid-cols-7">
                          {DAY_LABELS.map((day) => (
                            <div
                              key={day}
                              className="flex min-w-24 items-center justify-center border-r border-border px-2 py-3 text-sm font-medium leading-normal text-muted-foreground last:border-r-0"
                            >
                              {day}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Employee Rows */}
                      {dept.employees.map((emp) => (
                        <div
                          key={emp.id}
                          className="flex border-b border-border last:border-b-0"
                        >
                          {/* Employee Identity Cell */}
                          <div className="flex w-48 shrink-0 flex-col justify-center gap-1.5 border-r border-border px-3 py-3">
                            <div className="flex items-center gap-2">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                                {emp.initials}
                              </span>
                              <span className="truncate text-sm font-semibold leading-normal text-foreground">
                                {emp.name}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-sm leading-normal text-muted-foreground">
                                <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{emp.hours} hrs</span>
                              </span>
                              <span className="rounded-lg border border-border bg-muted px-2 py-0.5 text-sm font-medium leading-normal text-foreground">
                                {emp.role}
                              </span>
                            </div>
                          </div>

                          {/* 7-Day Shift Matrix */}
                          <div className="relative grid flex-1 grid-cols-7 items-center gap-1.5 px-2 py-3">
                            {/* OFF Day Pills */}
                            {emp.offDays.map((offDay) => (
                              <div
                                key={`${emp.id}-off-${offDay}`}
                                style={{ gridColumn: `${offDay + 1} / span 1` }}
                                className="row-start-1 flex justify-center"
                              >
                                <span className="inline-flex min-h-11 items-center rounded-xl border border-border bg-muted/60 px-3 text-sm font-medium leading-normal text-muted-foreground">
                                  OFF
                                </span>
                              </div>
                            ))}

                            {/* Shift Pills */}
                            {emp.shifts
                              .filter(
                                (s) => legendFilter === "all" || s.status === legendFilter
                              )
                              .map((shift) => {
                                const meta = SHIFT_STATUS_META[shift.status];
                                return (
                                  <motion.button
                                    key={shift.id}
                                    type="button"
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.99 }}
                                    style={getGridSpanStyle(shift.startDay, shift.span)}
                                    onClick={() =>
                                      setSelectedShift({
                                        departmentId: dept.id,
                                        employeeId: emp.id,
                                        employeeName: emp.name,
                                        shift,
                                      })
                                    }
                                    className={cn(
                                      "row-start-1 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border px-2.5 text-center text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                      meta.badgeClass
                                    )}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={cn("h-2 w-2 shrink-0 rounded-full", meta.dotClass)}
                                    />
                                    <span className="truncate">{shift.label}</span>
                                  </motion.button>
                                );
                              })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Legend Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {(["switch", "covering", "sick"] as const).map((statusKey) => {
                        const meta = SHIFT_STATUS_META[statusKey];
                        const active = legendFilter === statusKey;
                        return (
                          <button
                            key={statusKey}
                            type="button"
                            onClick={() =>
                              setLegendFilter((prev) =>
                                prev === statusKey ? "all" : statusKey
                              )
                            }
                            className={cn(
                              "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              active
                                ? "border-primary bg-primary/10 text-foreground"
                                : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn("h-2.5 w-2.5 rounded-full", meta.dotClass)}
                            />
                            <span>{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLegendFilter("all")}
                      aria-label="Show all shift types"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </section>
              ))
            )}
          </div>
        </div>

        {/* Shift Inspection / Swap Modal */}
        <AnimatePresence>
          {selectedShift && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedShift(null)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Inspect shift"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative z-10 w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium leading-normal text-muted-foreground">
                      {selectedShift.employeeName}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold leading-normal text-foreground">
                      {selectedShift.shift.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedShift(null)}
                    aria-label="Close shift details"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-normal text-muted-foreground">
                  {selectedShift.shift.notes ||
                    `Scheduled ${DAY_LABELS[selectedShift.shift.startDay]} (${selectedShift.shift.span} day span).`}
                </p>

                <div className="mt-4">
                  <p className="text-sm font-medium leading-normal text-foreground">
                    Update shift classification
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      ["regular", "switch", "covering", "sick"] as const
                    ).map((statusOption) => {
                      const active = selectedShift.shift.status === statusOption;
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => handleUpdateSelectedShiftStatus(statusOption)}
                          className={cn(
                            "inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          {SHIFT_STATUS_META[statusOption].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Shift Modal */}
        <AnimatePresence>
          {addShiftOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setAddShiftOpen(false)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Add timeline shift"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative z-10 w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold leading-normal text-foreground">
                    Add shift to timeline
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAddShiftOpen(false)}
                    aria-label="Close add shift dialog"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Department
                    </span>
                    <select
                      value={newDeptId}
                      onChange={(e) => {
                        const nextDept = departments.find(
                          (d) => d.id === e.target.value
                        );
                        setNewDeptId(e.target.value);
                        setNewEmployeeId(nextDept?.employees[0]?.id ?? "");
                      }}
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Employee
                    </span>
                    <select
                      value={newEmployeeId}
                      onChange={(e) => setNewEmployeeId(e.target.value)}
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {(selectedDeptForForm?.employees ?? []).map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Shift label
                    </span>
                    <input
                      type="text"
                      value={newShiftLabel}
                      onChange={(e) => setNewShiftLabel(e.target.value)}
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-sm font-medium leading-normal text-foreground">
                        Start day
                      </span>
                      <select
                        value={newStartDay}
                        onChange={(e) =>
                          setNewStartDay(Number(e.target.value) as ShiftDayIndex)
                        }
                        className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {DAY_LABELS.map((day, idx) => (
                          <option key={day} value={idx}>
                            {day}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-sm font-medium leading-normal text-foreground">
                        Days span
                      </span>
                      <select
                        value={newSpan}
                        onChange={(e) => setNewSpan(Number(e.target.value))}
                        className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "day" : "days"}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Status
                    </span>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as ShiftStatus)}
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="regular">Regular</option>
                      <option value="switch">Switch a Shift</option>
                      <option value="covering">Covering a Shift</option>
                      <option value="sick">Sick</option>
                    </select>
                  </label>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddShiftOpen(false)}
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateShift}
                    className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Save shift
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
