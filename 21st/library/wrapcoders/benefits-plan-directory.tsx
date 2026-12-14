"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BriefcaseMedical,
  Calendar,
  Check,
  ChevronDown,
  ChevronsLeft,
  Clock,
  Dumbbell,
  Eye,
  FileText,
  Heart,
  HelpCircle,
  LayoutGrid,
  Menu,
  MoreVertical,
  Pencil,
  PiggyBank,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Publication status of an employee benefit plan.
 */
export type BenefitPlanStatus = "ACTIVE" | "DRAFT";

/**
 * Supported Lucide icon keys for benefit plan cards.
 */
export type BenefitPlanIconKey =
  | "health"
  | "vision"
  | "retirement"
  | "life"
  | "wellness";

/**
 * Individual employee benefit plan item displayed in the directory grid.
 */
export interface BenefitPlan {
  /** Unique benefit plan identifier. */
  id: string;
  /** Benefit plan title. */
  title: string;
  /** Short plan summary displayed on the card. */
  description: string;
  /** Plan lifecycle status. */
  status: BenefitPlanStatus;
  /** Number of enrolled employees (null when draft/projected). */
  enrolledCount: number | null;
  /** Icon key rendered inside the top-left badge. */
  icon: BenefitPlanIconKey;
  /** Semantic accent variant for the icon badge. */
  tone: "primary" | "secondary" | "destructive";
}

/**
 * Props for the BenefitsPlanDirectory component.
 */
export interface BenefitsPlanDirectoryProps {
  /** Brand workspace name shown in the sidebar header. */
  brandName?: string;
  /** Signed-in HR administrator display name. */
  userName?: string;
  /** Initial list of employee benefit plans. */
  defaultPlans?: BenefitPlan[];
  /** Optional extra Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when plans are added or edited. */
  onPlansChange?: (plans: BenefitPlan[]) => void;
}

const DEFAULT_PLANS: BenefitPlan[] = [
  {
    id: "plan-health",
    title: "Health Insurance - Platinum Plan",
    description:
      "Medical coverage including dental and vision with low-deductible family tiers.",
    status: "ACTIVE",
    enrolledCount: 142,
    icon: "health",
    tone: "primary",
  },
  {
    id: "plan-dental",
    title: "Dental & Vision",
    description:
      "Dental care and vision correction coverage with annual exams and frames.",
    status: "ACTIVE",
    enrolledCount: 135,
    icon: "vision",
    tone: "secondary",
  },
  {
    id: "plan-401k",
    title: "401(k) Retirement Fund",
    description:
      "Standard 401(k) plan with up to 5% employer matching and quarterly rebalancing.",
    status: "ACTIVE",
    enrolledCount: 89,
    icon: "retirement",
    tone: "primary",
  },
  {
    id: "plan-life",
    title: "Life Insurance",
    description:
      "Group term life insurance provided at no cost to employees with optional tiers.",
    status: "ACTIVE",
    enrolledCount: 150,
    icon: "life",
    tone: "secondary",
  },
  {
    id: "plan-gym",
    title: "Gym Membership",
    description:
      "Corporate discount program for local gyms and studio classes across all offices.",
    status: "DRAFT",
    enrolledCount: null,
    icon: "wellness",
    tone: "destructive",
  },
];

const PLAN_ICON_MAP = {
  health: BriefcaseMedical,
  vision: Eye,
  retirement: PiggyBank,
  life: Users,
  wellness: Dumbbell,
} as const;

const ICON_TONE_CLASS = {
  primary: "border-primary/20 bg-primary/10 text-primary",
  secondary: "border-border bg-secondary text-secondary-foreground",
  destructive: "border-destructive/20 bg-destructive/10 text-destructive",
} as const;

const OPERATIONS_LINKS = [
  { id: "schedule", label: "Schedule", icon: Calendar },
  { id: "timecard", label: "Timecard", icon: Clock },
  { id: "payroll", label: "Payroll", icon: Wallet },
] as const;

const HR_LINKS = [
  { id: "employees", label: "Employees", icon: Users },
  { id: "benefits", label: "Benefits", icon: Heart },
  { id: "documents", label: "Documents", icon: FileText },
] as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * HR employee benefits directory with navigation sidebar, search and status filtering,
 * enrollment summary cards, and an inline/drawer plan creator and editor.
 */
export function BenefitsPlanDirectory({
  brandName = "DrewHub",
  userName = "Asley G.",
  defaultPlans = DEFAULT_PLANS,
  className,
  onPlansChange,
}: BenefitsPlanDirectoryProps) {
  const layoutGroupId = useId();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("benefits");
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [benefitSearch, setBenefitSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | BenefitPlanStatus>(
    "ALL"
  );
  const [plans, setPlans] = useState<BenefitPlan[]>(defaultPlans);

  // Plan editor / creator drawer state
  const [drawerMode, setDrawerMode] = useState<"create" | "edit" | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState<BenefitPlanStatus>("ACTIVE");
  const [formEnrolled, setFormEnrolled] = useState("45");
  const [formIcon, setFormIcon] = useState<BenefitPlanIconKey>("health");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setDrawerMode(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredPlans = useMemo(() => {
    const query = (benefitSearch || globalSearch).trim().toLowerCase();
    return plans.filter((plan) => {
      if (statusFilter !== "ALL" && plan.status !== statusFilter) return false;
      if (!query) return true;
      return (
        plan.title.toLowerCase().includes(query) ||
        plan.description.toLowerCase().includes(query)
      );
    });
  }, [plans, benefitSearch, globalSearch, statusFilter]);

  const openCreateDrawer = () => {
    setDrawerMode("create");
    setEditingPlanId(null);
    setFormTitle("");
    setFormDescription("");
    setFormStatus("DRAFT");
    setFormEnrolled("0");
    setFormIcon("health");
  };

  const openEditDrawer = (plan: BenefitPlan) => {
    setDrawerMode("edit");
    setEditingPlanId(plan.id);
    setFormTitle(plan.title);
    setFormDescription(plan.description);
    setFormStatus(plan.status);
    setFormEnrolled(plan.enrolledCount !== null ? String(plan.enrolledCount) : "");
    setFormIcon(plan.icon);
  };

  const handleSavePlan = () => {
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) return;
    const parsedCount =
      formStatus === "DRAFT"
        ? null
        : Math.max(0, Number.parseInt(formEnrolled || "0", 10) || 0);

    const nextTone: BenefitPlan["tone"] =
      formStatus === "DRAFT"
        ? "destructive"
        : formIcon === "vision" || formIcon === "life"
        ? "secondary"
        : "primary";

    if (drawerMode === "edit" && editingPlanId) {
      setPlans((prev) => {
        const next = prev.map((p) =>
          p.id === editingPlanId
            ? {
                ...p,
                title: cleanTitle,
                description:
                  formDescription.trim() || "Employee benefit program details.",
                status: formStatus,
                enrolledCount: parsedCount,
                icon: formIcon,
                tone: nextTone,
              }
            : p
        );
        onPlansChange?.(next);
        return next;
      });
    } else {
      const created: BenefitPlan = {
        id: `plan-${Date.now()}`,
        title: cleanTitle,
        description:
          formDescription.trim() || "New employee benefit coverage option.",
        status: formStatus,
        enrolledCount: parsedCount,
        icon: formIcon,
        tone: nextTone,
      };
      setPlans((prev) => {
        const next = [...prev, created];
        onPlansChange?.(next);
        return next;
      });
    }
    setDrawerMode(null);
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col justify-between gap-4 p-4">
      <div className="flex flex-col gap-4">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold leading-normal text-primary-foreground">
              {brandName.slice(0, 1)}
            </span>
            <span className="truncate text-base font-bold leading-normal text-foreground">
              {brandName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Collapse sidebar"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronsLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Global Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Global Search"
            aria-label="Global Search"
            className="min-h-11 w-full rounded-xl border border-input bg-muted/60 pl-10 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {/* Dashboard & Bookmarks */}
        <nav aria-label="General workspace" className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setActiveNavId("dashboard")}
            className={cn(
              "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activeNavId === "dashboard"
                ? "bg-primary/15 font-semibold text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            aria-expanded={bookmarksOpen}
            onClick={() => setBookmarksOpen((prev) => !prev)}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-3">
              <Bookmark className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Bookmarks</span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 transition-transform",
                bookmarksOpen ? "rotate-180" : ""
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
          <AnimatePresence initial={false}>
            {bookmarksOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden pl-9"
              >
                <button
                  type="button"
                  onClick={() => setStatusFilter("ACTIVE")}
                  className="flex min-h-11 w-full items-center rounded-xl px-2 text-sm leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Open Enrollment Plans
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Operations */}
        <div>
          <p className="px-3 pb-1 text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground">
            Operations
          </p>
          <nav aria-label="Operations" className="flex flex-col gap-1">
            {OPERATIONS_LINKS.map((item) => {
              const Icon = item.icon;
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${layoutGroupId}-hr-nav`}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-primary/15"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Human Resources */}
        <div>
          <p className="px-3 pb-1 text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground">
            Human Resources
          </p>
          <nav aria-label="Human Resources" className="flex flex-col gap-1">
            {HR_LINKS.map((item) => {
              const Icon = item.icon;
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${layoutGroupId}-hr-nav`}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-primary/15"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Utility & User Profile */}
      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setActiveNavId("settings")}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Settings className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Settings</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNavId("notifications")}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-3">
            <Bell className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Notifications</span>
          </span>
          <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-sm font-semibold leading-normal text-primary-foreground">
            23
          </span>
        </button>

        <div className="mt-1 flex min-h-11 items-center justify-between gap-2 rounded-2xl border border-border bg-muted/40 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold leading-normal text-primary">
              {getInitials(userName)}
            </span>
            <span className="truncate text-sm font-semibold leading-normal text-foreground">
              {userName}
            </span>
          </div>
          <ChevronDown
            className="h-4 w-4 shrink-0 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>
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
        <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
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

        {/* Main Benefits Content */}
        <div className="flex min-w-0 flex-1 flex-col bg-background p-4 sm:p-6">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground sm:text-3xl">
                Benefits
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Benefits help"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="More benefits actions"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Search, Filters & Primary CTA Row */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-0 flex-1 sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={benefitSearch}
                  onChange={(e) => setBenefitSearch(e.target.value)}
                  placeholder="Search for benefits..."
                  aria-label="Search for benefits"
                  className="min-h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  statusFilter !== "ALL"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted"
                )}
              >
                <span>
                  {statusFilter === "ALL" ? "Filters" : `Status: ${statusFilter}`}
                </span>
                <SlidersHorizontal className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={openCreateDrawer}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Add Benefit Plan</span>
            </motion.button>
          </div>

          {/* Status Filter Strip */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-muted/40 p-3">
                  <span className="text-sm font-medium leading-normal text-muted-foreground">
                    Plan status:
                  </span>
                  {(["ALL", "ACTIVE", "DRAFT"] as const).map((status) => {
                    const active = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-muted"
                        )}
                      >
                        {status === "ALL"
                          ? "All Plans"
                          : status === "ACTIVE"
                          ? "Active"
                          : "Draft"}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3-Column Benefit Plan Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false}>
              {filteredPlans.map((plan) => {
                const Icon = PLAN_ICON_MAP[plan.icon];
                const isDraft = plan.status === "DRAFT";
                return (
                  <motion.article
                    key={plan.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -2 }}
                    className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm transition-colors hover:border-primary/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border",
                            ICON_TONE_CLASS[plan.tone]
                          )}
                        >
                          <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                        </span>

                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold leading-normal",
                            isDraft
                              ? "border-border bg-muted text-muted-foreground"
                              : "border-primary/20 bg-primary/10 text-primary"
                          )}
                        >
                          {plan.status}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold leading-normal text-foreground">
                        {plan.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-normal text-muted-foreground">
                        {plan.description}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground">
                          {isDraft ? "Projected" : "Enrolled"}
                        </p>
                        <p className="mt-0.5 text-xl font-bold leading-normal text-foreground">
                          {plan.enrolledCount !== null ? plan.enrolledCount : "--"}{" "}
                          <span className="text-sm font-normal text-muted-foreground">
                            Employees
                          </span>
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => openEditDrawer(plan)}
                        aria-label={
                          isDraft
                            ? `Edit ${plan.title}`
                            : `Inspect ${plan.title}`
                        }
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground transition-colors hover:bg-primary hover:text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {isDraft ? (
                          <Pencil className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {/* Create New Benefit Plan Card */}
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={openCreateDrawer}
              className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm">
                <Plus className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-base font-medium leading-normal text-muted-foreground">
                Create New Benefit Plan
              </span>
            </motion.button>
          </div>
        </div>

        {/* Create / Edit Benefit Plan Drawer */}
        <AnimatePresence>
          {drawerMode && (
            <div className="fixed inset-0 z-50 flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerMode(null)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={
                  drawerMode === "create"
                    ? "Create benefit plan"
                    : "Edit benefit plan"
                }
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-border bg-card p-6 text-card-foreground shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold leading-normal text-foreground">
                      {drawerMode === "create"
                        ? "Create benefit plan"
                        : "Benefit plan details"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setDrawerMode(null)}
                      aria-label="Close benefit plan editor"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-medium leading-normal text-foreground">
                        Plan name
                      </span>
                      <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="e.g. Commuter Transit Stipend"
                        className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-medium leading-normal text-foreground">
                        Coverage summary
                      </span>
                      <textarea
                        rows={3}
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        placeholder="Describe eligibility, employer match, or monthly allowance."
                        className="rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium leading-normal text-foreground">
                          Status
                        </span>
                        <select
                          value={formStatus}
                          onChange={(e) =>
                            setFormStatus(e.target.value as BenefitPlanStatus)
                          }
                          className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="DRAFT">Draft</option>
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium leading-normal text-foreground">
                          Category icon
                        </span>
                        <select
                          value={formIcon}
                          onChange={(e) =>
                            setFormIcon(e.target.value as BenefitPlanIconKey)
                          }
                          className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="health">Health</option>
                          <option value="vision">Dental & Vision</option>
                          <option value="retirement">Retirement</option>
                          <option value="life">Life Insurance</option>
                          <option value="wellness">Wellness</option>
                        </select>
                      </label>
                    </div>

                    {formStatus === "ACTIVE" && (
                      <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium leading-normal text-foreground">
                          Enrolled employees
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={formEnrolled}
                          onChange={(e) => setFormEnrolled(e.target.value)}
                          className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setDrawerMode(null)}
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePlan}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>{drawerMode === "create" ? "Create plan" : "Save changes"}</span>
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
