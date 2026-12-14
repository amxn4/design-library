"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  FileText,
  Home,
  Menu,
  MessageSquare,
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
 * Supported Lucide icon keys for the left rail in CandidateFilterSidebar.
 */
export type CandidateRailIconKey =
  | "home"
  | "candidates"
  | "jobs"
  | "messages"
  | "notifications"
  | "documents";

/**
 * Navigation item in the left icon rail.
 */
export interface CandidateRailItem {
  /** Unique rail item ID. */
  id: string;
  /** Accessible label and tooltip text. */
  label: string;
  /** Icon key rendered in the rail. */
  icon: CandidateRailIconKey;
}

/**
 * Top candidate status summary row.
 */
export interface CandidateStatusCount {
  /** Unique status key. */
  id: string;
  /** Status label. */
  label: string;
  /** Total candidate count. */
  count: number;
}

/**
 * Semantic tone for checked filter checkboxes.
 */
export type CandidateCheckboxTone = "primary" | "destructive" | "contrast" | "secondary";

/**
 * Individual filter checkbox option.
 */
export interface CandidateFilterOption {
  /** Unique option ID. */
  id: string;
  /** Visible option label. */
  label: string;
  /** Formatted count string or number. */
  count: string | number;
  /** Semantic tone applied when checked. */
  tone?: CandidateCheckboxTone;
}

/**
 * Collapsible group of filter checkboxes.
 */
export interface CandidateFilterGroup {
  /** Unique group ID. */
  id: string;
  /** Group heading label. */
  label: string;
  /** Checkbox options inside this group. */
  options: CandidateFilterOption[];
}

/**
 * Applied filter snapshot returned on Apply or Clear.
 */
export interface CandidateFilterSelection {
  /** Active top status row ID. */
  statusView: string;
  /** Selected checkbox IDs keyed by group ID. */
  groups: Record<string, string[]>;
}

/**
 * Props for CandidateFilterSidebar.
 */
export interface CandidateFilterSidebarProps {
  /** Panel heading title. */
  title?: string;
  /** Left icon rail entries. */
  railItems?: CandidateRailItem[];
  /** Active rail item ID. */
  activeRailId?: string;
  /** Initial active rail item ID. */
  defaultActiveRailId?: string;
  /** Top status summary counters. */
  statusCounts?: CandidateStatusCount[];
  /** Initial selected top status counter ID. */
  defaultStatusView?: string;
  /** Collapsible filter checkbox groups. */
  filterGroups?: CandidateFilterGroup[];
  /** Initial checked option IDs per group. */
  defaultSelectedFilters?: Record<string, string[]>;
  /** Additional classes for the root container. */
  className?: string;
  /** Callback fired when a rail item is selected. */
  onSelectRail?: (item: CandidateRailItem) => void;
  /** Callback fired when Apply is clicked. */
  onApplyFilters?: (selection: CandidateFilterSelection) => void;
  /** Callback fired when Clear is clicked. */
  onClearFilters?: (selection: CandidateFilterSelection) => void;
}

const DEFAULT_RAIL_ITEMS: CandidateRailItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "candidates", label: "Candidates", icon: "candidates" },
  { id: "jobs", label: "Jobs", icon: "jobs" },
  { id: "messages", label: "Messages", icon: "messages" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "documents", label: "Documents", icon: "documents" },
];

const DEFAULT_STATUS_COUNTS: CandidateStatusCount[] = [
  { id: "active", label: "Active", count: 102 },
  { id: "offline", label: "Offline", count: 12 },
  { id: "not-connected", label: "Not connected", count: 33 },
  { id: "followed", label: "Followed", count: 18 },
];

const DEFAULT_FILTER_GROUPS: CandidateFilterGroup[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { id: "new", label: "New", count: 345, tone: "primary" },
      { id: "qualified", label: "Qualified", count: 39, tone: "primary" },
      { id: "rejected", label: "Rejected", count: 81, tone: "primary" },
    ],
  },
  {
    id: "stage",
    label: "Stage",
    options: [
      { id: "hired", label: "Hired", count: "04", tone: "destructive" },
      { id: "offer-given", label: "Offer Given", count: 12, tone: "primary" },
      { id: "interview", label: "Interview", count: 38, tone: "contrast" },
      { id: "in-discussion", label: "In Discussion", count: 55, tone: "secondary" },
      { id: "applied", label: "Applied", count: 739, tone: "primary" },
    ],
  },
];

const DEFAULT_SELECTED_FILTERS: Record<string, string[]> = {
  status: ["qualified"],
  stage: ["hired", "offer-given", "interview", "in-discussion"],
};

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderRailIcon(icon: CandidateRailIconKey) {
  switch (icon) {
    case "home":
      return <Home className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "candidates":
      return <Users className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "jobs":
      return <Briefcase className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "messages":
      return <MessageSquare className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "notifications":
      return <Bell className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "documents":
      return <FileText className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function getCheckedStyle(tone: CandidateCheckboxTone = "primary") {
  switch (tone) {
    case "destructive":
      return "border-destructive bg-destructive text-destructive-foreground";
    case "contrast":
      return "border-foreground bg-foreground text-background";
    case "secondary":
      return "border-primary bg-primary/15 text-primary";
    case "primary":
    default:
      return "border-primary bg-primary text-primary-foreground";
  }
}

function RecruitmentMark() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M12 3L19 7V17L12 21L5 17V7L12 3Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
    </span>
  );
}

interface PanelBodyProps {
  title: string;
  railItems: CandidateRailItem[];
  resolvedRailId: string;
  statusCounts: CandidateStatusCount[];
  statusView: string;
  filterGroups: CandidateFilterGroup[];
  selectedFilters: Record<string, string[]>;
  openGroups: Record<string, boolean>;
  layoutNamespace: string;
  onSelectRailItem: (item: CandidateRailItem) => void;
  onSelectStatusView: (id: string) => void;
  onToggleGroupOpen: (groupId: string) => void;
  onClearGroup: (groupId: string) => void;
  onToggleOption: (groupId: string, optionId: string) => void;
  onApply: () => void;
  onClearAll: () => void;
}

function PanelBody({
  title,
  railItems,
  resolvedRailId,
  statusCounts,
  statusView,
  filterGroups,
  selectedFilters,
  openGroups,
  layoutNamespace,
  onSelectRailItem,
  onSelectStatusView,
  onToggleGroupOpen,
  onClearGroup,
  onToggleOption,
  onApply,
  onClearAll,
}: PanelBodyProps) {
  return (
    <div className="flex w-full max-w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-md md:w-96">
      {/* Left icon rail */}
      <nav
        aria-label="Workspace sections"
        className="flex w-16 shrink-0 flex-col items-center border-r border-border bg-muted/30 py-4"
      >
        <div className="mb-6 flex items-center justify-center">
          <RecruitmentMark />
        </div>
        <ul className="flex flex-col items-center gap-2">
          {railItems.map((item) => {
            const isActive = item.id === resolvedRailId;
            return (
              <li key={item.id}>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectRailItem(item)}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutNamespace}-rail-pill`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{renderRailIcon(item.icon)}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Right filter panel */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-lg font-semibold leading-normal tracking-tight text-foreground">
              {title}
            </h2>
          </div>

          {/* Top status counters */}
          <div className="border-b border-border px-4 py-3">
            <p className="mb-1 px-2 text-sm font-medium leading-normal text-muted-foreground">
              All
            </p>
            <ul className="flex flex-col gap-1">
              {statusCounts.map((row) => {
                const isSelected = row.id === statusView;
                return (
                  <li key={row.id}>
                    <motion.button
                      type="button"
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectStatusView(row.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isSelected
                          ? "text-primary"
                          : "text-foreground hover:bg-muted/60"
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={`${layoutNamespace}-status-pill`}
                          transition={SPRING_TRANSITION}
                          className="absolute inset-0 rounded-xl bg-primary/10 ring-1 ring-primary/20"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{row.label}</span>
                      <span
                        className={cn(
                          "relative z-10 text-sm font-semibold tabular-nums",
                          isSelected ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        {row.count}
                      </span>
                    </motion.button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Collapsible filter groups */}
          <div className="px-4 py-3">
            <p className="mb-2 px-2 text-sm font-medium leading-normal text-muted-foreground">
              Filters
            </p>
            <div className="flex flex-col gap-2">
              {filterGroups.map((group) => {
                const isOpen = openGroups[group.id] ?? true;
                const checkedList = selectedFilters[group.id] ?? [];

                return (
                  <div key={group.id} className="rounded-2xl border border-border/70 bg-muted/20 p-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleGroupOpen(group.id)}
                        aria-expanded={isOpen}
                        className="flex min-h-11 flex-1 items-center gap-2 rounded-xl px-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                            isOpen ? "rotate-0" : "-rotate-90"
                          )}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{group.label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onClearGroup(group.id)}
                        aria-label={`Clear ${group.label} filters`}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <X className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden pt-1"
                        >
                          {group.options.map((option) => {
                            const isChecked = checkedList.includes(option.id);
                            return (
                              <li key={option.id}>
                                <motion.button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={isChecked}
                                  whileHover={{ x: 2 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => onToggleOption(group.id, option.id)}
                                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-left text-sm leading-normal transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                                >
                                  <span className="flex items-center gap-3">
                                    <span
                                      className={cn(
                                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                        isChecked
                                          ? getCheckedStyle(option.tone)
                                          : "border-input bg-background"
                                      )}
                                      aria-hidden="true"
                                    >
                                      {isChecked && (
                                        <Check className="h-4 w-4 shrink-0" strokeWidth={2} />
                                      )}
                                    </span>
                                    <span
                                      className={cn(
                                        "font-medium",
                                        isChecked ? "text-foreground" : "text-muted-foreground"
                                      )}
                                    >
                                      {option.label}
                                    </span>
                                  </span>
                                  <span className="text-sm font-medium tabular-nums text-muted-foreground">
                                    {option.count}
                                  </span>
                                </motion.button>
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action footer */}
        <div className="flex items-center gap-3 border-t border-border px-4 py-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onApply}
            className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Apply
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onClearAll}
            className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-border bg-secondary px-4 text-sm font-semibold leading-normal text-secondary-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Clear
          </motion.button>
        </div>
      </div>
    </div>
  );
}

/**
 * Dual-pane candidate recruitment filter sidebar with status counts, collapsible filter groups, and apply controls.
 */
export function CandidateFilterSidebar({
  title = "Candidates",
  railItems = DEFAULT_RAIL_ITEMS,
  activeRailId,
  defaultActiveRailId = "candidates",
  statusCounts = DEFAULT_STATUS_COUNTS,
  defaultStatusView = "active",
  filterGroups = DEFAULT_FILTER_GROUPS,
  defaultSelectedFilters = DEFAULT_SELECTED_FILTERS,
  className,
  onSelectRail,
  onApplyFilters,
  onClearFilters,
}: CandidateFilterSidebarProps) {
  const uid = useId();
  const [internalRailId, setInternalRailId] = useState(defaultActiveRailId);
  const [statusView, setStatusView] = useState(defaultStatusView);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>(
    defaultSelectedFilters
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(filterGroups.map((group) => [group.id, true]))
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const resolvedRailId = activeRailId ?? internalRailId;

  const handleSelectRailItem = (item: CandidateRailItem) => {
    if (activeRailId === undefined) {
      setInternalRailId(item.id);
    }
    onSelectRail?.(item);
  };

  const handleToggleGroupOpen = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !(prev[groupId] ?? true),
    }));
  };

  const handleClearGroup = (groupId: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [groupId]: [],
    }));
  };

  const handleToggleOption = (groupId: string, optionId: string) => {
    setSelectedFilters((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(optionId);
      return {
        ...prev,
        [groupId]: exists
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      };
    });
  };

  const handleApply = () => {
    onApplyFilters?.({
      statusView,
      groups: selectedFilters,
    });
    setMobileOpen(false);
  };

  const handleClearAll = () => {
    const emptyGroups = Object.fromEntries(filterGroups.map((group) => [group.id, []]));
    setSelectedFilters(emptyGroups);
    setStatusView(statusCounts[0]?.id ?? "active");
    onClearFilters?.({
      statusView: statusCounts[0]?.id ?? "active",
      groups: emptyGroups,
    });
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const selectedFilterCount = Object.values(selectedFilters).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        {/* Mobile trigger bar */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex items-center gap-3">
            <RecruitmentMark />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {title}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {selectedFilterCount} filters active
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open candidate filters"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile slide-over drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={`${title} filters`}>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={SPRING_TRANSITION}
                className="relative z-10 flex h-full w-full max-w-sm flex-col bg-background p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold leading-normal text-muted-foreground">
                    Filter panel
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close candidate filters"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <PanelBody
                    title={title}
                    railItems={railItems}
                    resolvedRailId={resolvedRailId}
                    statusCounts={statusCounts}
                    statusView={statusView}
                    filterGroups={filterGroups}
                    selectedFilters={selectedFilters}
                    openGroups={openGroups}
                    layoutNamespace={`${uid}-mobile`}
                    onSelectRailItem={handleSelectRailItem}
                    onSelectStatusView={setStatusView}
                    onToggleGroupOpen={handleToggleGroupOpen}
                    onClearGroup={handleClearGroup}
                    onToggleOption={handleToggleOption}
                    onApply={handleApply}
                    onClearAll={handleClearAll}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Desktop view */}
        <div className="hidden md:flex md:justify-center">
          <PanelBody
            title={title}
            railItems={railItems}
            resolvedRailId={resolvedRailId}
            statusCounts={statusCounts}
            statusView={statusView}
            filterGroups={filterGroups}
            selectedFilters={selectedFilters}
            openGroups={openGroups}
            layoutNamespace={`${uid}-desktop`}
            onSelectRailItem={handleSelectRailItem}
            onSelectStatusView={setStatusView}
            onToggleGroupOpen={handleToggleGroupOpen}
            onClearGroup={handleClearGroup}
            onToggleOption={handleToggleOption}
            onApply={handleApply}
            onClearAll={handleClearAll}
          />
        </div>
      </div>
    </MotionConfig>
  );
}

export default CandidateFilterSidebar;
