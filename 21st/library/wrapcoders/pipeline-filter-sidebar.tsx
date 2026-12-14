"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Archive,
  BadgePercent,
  Briefcase,
  CheckCircle2,
  CircleDot,
  CircleEllipsis,
  Home,
  Layers,
  ListFilter,
  Menu,
  Plus,
  Settings,
  Tag,
  Target,
  TrendingUp,
  Wand2,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for rail and filter items.
 */
export type PipelineFilterIconKey =
  | "home"
  | "analytics"
  | "opportunities"
  | "deals"
  | "settings"
  | "all"
  | "archived"
  | "new"
  | "open"
  | "solved"
  | "marketing"
  | "sales"
  | "design"
  | "tag"
  | "layers";

/**
 * Single navigation entry on the left high-contrast icon rail.
 */
export interface PipelineRailItem {
  /** Unique identifier for the rail item. */
  id: string;
  /** Accessible label and tooltip text. */
  label: string;
  /** Icon key rendered in the rail tile. */
  icon: PipelineFilterIconKey;
}

/**
 * Single filter row inside a sidebar section.
 */
export interface PipelineFilterItem {
  /** Unique filter identifier. */
  id: string;
  /** Display label for the filter. */
  label: string;
  /** Item count aligned to the right. */
  count: number;
  /** Icon key rendered before the label. */
  icon: PipelineFilterIconKey;
  /** Filter category used for workspace filtering. */
  category: "overview" | "status" | "group";
}

/**
 * Props for the PipelineFilterSidebar component.
 */
export interface PipelineFilterSidebarProps {
  /** Workspace brand name used for accessible labels. */
  brandName?: string;
  /** Heading displayed at the top of the filter panel. */
  panelTitle?: string;
  /** Items rendered in the left high-contrast icon rail. */
  railItems?: PipelineRailItem[];
  /** Top-level overview filters such as All and Archived. */
  overviewItems?: PipelineFilterItem[];
  /** Status filter rows shown under the Status heading. */
  statusItems?: PipelineFilterItem[];
  /** Group filter rows shown under the Group heading. */
  groupItems?: PipelineFilterItem[];
  /** Initially active rail item identifier. */
  defaultRailId?: string;
  /** Initially active filter item identifier. */
  defaultFilterId?: string;
  /** Allow users to add custom status rows inline. */
  allowAddStatus?: boolean;
  /** Allow users to add custom group rows inline. */
  allowAddGroup?: boolean;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when a rail icon is selected. */
  onSelectRail?: (railId: string) => void;
  /** Callback fired when a filter item is selected. */
  onSelectFilter?: (filter: PipelineFilterItem) => void;
  /** Callback fired when a new status item is created. */
  onAddStatus?: (item: PipelineFilterItem) => void;
  /** Callback fired when a new group item is created. */
  onAddGroup?: (item: PipelineFilterItem) => void;
}

const DEFAULT_RAIL_ITEMS: PipelineRailItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "analytics", label: "Pipeline analytics", icon: "analytics" },
  { id: "opportunities", label: "Opportunities", icon: "opportunities" },
  { id: "deals", label: "Deal rooms", icon: "deals" },
  { id: "settings", label: "Workspace settings", icon: "settings" },
];

const DEFAULT_OVERVIEW_ITEMS: PipelineFilterItem[] = [
  { id: "all", label: "All", count: 4, icon: "all", category: "overview" },
  {
    id: "archived",
    label: "Archived",
    count: 0,
    icon: "archived",
    category: "overview",
  },
];

const DEFAULT_STATUS_ITEMS: PipelineFilterItem[] = [
  { id: "new", label: "New", count: 5, icon: "new", category: "status" },
  { id: "open", label: "Open", count: 2, icon: "open", category: "status" },
  {
    id: "solved",
    label: "Solved",
    count: 1,
    icon: "solved",
    category: "status",
  },
];

const DEFAULT_GROUP_ITEMS: PipelineFilterItem[] = [
  {
    id: "marketing",
    label: "Marketing",
    count: 3,
    icon: "marketing",
    category: "group",
  },
  { id: "sales", label: "Sales", count: 1, icon: "sales", category: "group" },
  {
    id: "design",
    label: "Design",
    count: 4,
    icon: "design",
    category: "group",
  },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderIcon(icon: PipelineFilterIconKey, className?: string) {
  const iconClass = cn("h-4 w-4 shrink-0", className);
  switch (icon) {
    case "home":
      return <Home className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "analytics":
      return (
        <TrendingUp className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "opportunities":
      return (
        <CircleDot className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "deals":
      return (
        <Briefcase className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "settings":
      return (
        <Settings className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "all":
      return (
        <ListFilter className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "archived":
      return (
        <Archive className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "new":
      return (
        <CircleDot className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "open":
      return (
        <CircleEllipsis
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "solved":
      return (
        <CheckCircle2
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "marketing":
      return (
        <Target className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "sales":
      return (
        <BadgePercent
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "design":
      return <Wand2 className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "layers":
      return (
        <Layers className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "tag":
    default:
      return <Tag className={iconClass} strokeWidth={2} aria-hidden="true" />;
  }
}

function BrandSquareMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4 4h8v8H4V4zm8 8h8v8h-8v-8z" />
      <path d="M12 4h8l-8 8V4zM4 12l8 8H4v-8z" opacity="0.6" />
    </svg>
  );
}

interface FilterRowButtonProps {
  item: PipelineFilterItem;
  isActive: boolean;
  pillLayoutId: string;
  onSelect: (item: PipelineFilterItem) => void;
}

function FilterRowButton({
  item,
  isActive,
  pillLayoutId,
  onSelect,
}: FilterRowButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(item)}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={isActive}
      className={cn(
        "relative flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
        isActive
          ? "font-medium text-foreground"
          : "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
    >
      {isActive && (
        <motion.span
          layoutId={pillLayoutId}
          transition={SPRING_TRANSITION}
          className="absolute inset-0 rounded-xl border border-border bg-muted shadow-sm"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 flex min-w-0 items-center gap-3">
        {renderIcon(
          item.icon,
          isActive ? "text-foreground" : "text-muted-foreground"
        )}
        <span className="truncate">{item.label}</span>
      </span>
      <span className="relative z-10 ml-2 shrink-0 text-sm font-normal tabular-nums leading-normal text-muted-foreground">
        {item.count}
      </span>
    </motion.button>
  );
}

interface InlineAddFormProps {
  placeholder: string;
  label: string;
  onSubmitName: (name: string) => void;
  onCancel: () => void;
}

function InlineAddForm({
  placeholder,
  label,
  onSubmitName,
  onCancel,
}: InlineAddFormProps) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmitName(trimmed);
    setValue("");
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      onSubmit={handleSubmit}
      className="overflow-hidden pt-2"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              onCancel();
            }
          }}
          className="min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          className="min-h-11 shrink-0 rounded-xl bg-primary px-3 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Add
        </motion.button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel adding item"
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </motion.form>
  );
}

/**
 * CRM opportunities filter sidebar featuring a left high-contrast icon rail,
 * overview/status/group counters, and inline item creation.
 */
export function PipelineFilterSidebar({
  brandName = "PulseCRM",
  panelTitle = "Opportunities",
  railItems = DEFAULT_RAIL_ITEMS,
  overviewItems = DEFAULT_OVERVIEW_ITEMS,
  statusItems: initialStatusItems = DEFAULT_STATUS_ITEMS,
  groupItems: initialGroupItems = DEFAULT_GROUP_ITEMS,
  defaultRailId = "opportunities",
  defaultFilterId = "all",
  allowAddStatus = true,
  allowAddGroup = true,
  className,
  onSelectRail,
  onSelectFilter,
  onAddStatus,
  onAddGroup,
}: PipelineFilterSidebarProps) {
  const uid = useId();
  const [activeRailId, setActiveRailId] = useState(defaultRailId);
  const [activeFilterId, setActiveFilterId] = useState(defaultFilterId);
  const [statusItems, setStatusItems] =
    useState<PipelineFilterItem[]>(initialStatusItems);
  const [groupItems, setGroupItems] =
    useState<PipelineFilterItem[]>(initialGroupItems);
  const [addingStatus, setAddingStatus] = useState(false);
  const [addingGroup, setAddingGroup] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setStatusItems(initialStatusItems);
  }, [initialStatusItems]);

  useEffect(() => {
    setGroupItems(initialGroupItems);
  }, [initialGroupItems]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const allFilters = [...overviewItems, ...statusItems, ...groupItems];
  const activeFilter =
    allFilters.find((item) => item.id === activeFilterId) ?? overviewItems[0];

  function handleRailClick(railId: string) {
    setActiveRailId(railId);
    onSelectRail?.(railId);
  }

  function handleFilterClick(item: PipelineFilterItem) {
    setActiveFilterId(item.id);
    onSelectFilter?.(item);
    setMobileOpen(false);
  }

  function handleCreateStatus(name: string) {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const nextItem: PipelineFilterItem = {
      id: `status-${slug || Date.now()}-${statusItems.length + 1}`,
      label: name,
      count: 0,
      icon: "tag",
      category: "status",
    };
    setStatusItems((prev) => [...prev, nextItem]);
    setActiveFilterId(nextItem.id);
    setAddingStatus(false);
    onAddStatus?.(nextItem);
    onSelectFilter?.(nextItem);
  }

  function handleCreateGroup(name: string) {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const nextItem: PipelineFilterItem = {
      id: `group-${slug || Date.now()}-${groupItems.length + 1}`,
      label: name,
      count: 0,
      icon: "layers",
      category: "group",
    };
    setGroupItems((prev) => [...prev, nextItem]);
    setActiveFilterId(nextItem.id);
    setAddingGroup(false);
    onAddGroup?.(nextItem);
    onSelectFilter?.(nextItem);
  }

  function renderSidebarContent(layoutSuffix: string, showMobileClose: boolean) {
    const railLayoutId = `${uid}-rail-${layoutSuffix}`;
    const pillLayoutId = `${uid}-pill-${layoutSuffix}`;

    return (
      <div className="flex w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
        <aside
          aria-label={`${brandName} primary rail`}
          className="flex w-16 shrink-0 flex-col items-center bg-primary px-2 py-4 text-primary-foreground"
        >
          <div
            aria-label={brandName}
            className="mb-8 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-primary-foreground"
          >
            <BrandSquareMark />
          </div>

          <nav aria-label="Workspace sections" className="flex flex-1 flex-col gap-2">
            {railItems.map((item) => {
              const isSelected = activeRailId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleRailClick(item.id)}
                  whileTap={{ scale: 0.96 }}
                  aria-label={item.label}
                  aria-pressed={isSelected}
                  title={item.label}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
                    isSelected
                      ? "text-primary-foreground"
                      : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={railLayoutId}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 shadow-md"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {renderIcon(item.icon, "h-5 w-5")}
                  </span>
                </motion.button>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-2 px-3">
            <h2 className="truncate text-lg font-semibold leading-normal tracking-tight text-foreground">
              {panelTitle}
            </h2>
            {showMobileClose && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation drawer"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1">
            {overviewItems.map((item) => (
              <FilterRowButton
                key={item.id}
                item={item}
                isActive={activeFilterId === item.id}
                pillLayoutId={pillLayoutId}
                onSelect={handleFilterClick}
              />
            ))}
          </div>

          <div className="my-4 border-t border-border" />

          <section aria-label="Status filters" className="flex flex-col gap-1">
            <h3 className="mb-1 px-3 text-sm font-medium leading-normal text-muted-foreground">
              Status
            </h3>
            {statusItems.map((item) => (
              <FilterRowButton
                key={item.id}
                item={item}
                isActive={activeFilterId === item.id}
                pillLayoutId={pillLayoutId}
                onSelect={handleFilterClick}
              />
            ))}

            {allowAddStatus && (
              <AnimatePresence initial={false} mode="wait">
                {addingStatus ? (
                  <InlineAddForm
                    key="status-form"
                    placeholder="Status name"
                    label="New status name"
                    onSubmitName={handleCreateStatus}
                    onCancel={() => setAddingStatus(false)}
                  />
                ) : (
                  <motion.button
                    key="status-trigger"
                    type="button"
                    onClick={() => {
                      setAddingGroup(false);
                      setAddingStatus(true);
                    }}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-normal leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Plus
                      className="h-4 w-4 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Add Status</span>
                  </motion.button>
                )}
              </AnimatePresence>
            )}
          </section>

          <div className="my-4 border-t border-border" />

          <section aria-label="Group filters" className="flex flex-col gap-1">
            <h3 className="mb-1 px-3 text-sm font-medium leading-normal text-muted-foreground">
              Group
            </h3>
            {groupItems.map((item) => (
              <FilterRowButton
                key={item.id}
                item={item}
                isActive={activeFilterId === item.id}
                pillLayoutId={pillLayoutId}
                onSelect={handleFilterClick}
              />
            ))}

            {allowAddGroup && (
              <AnimatePresence initial={false} mode="wait">
                {addingGroup ? (
                  <InlineAddForm
                    key="group-form"
                    placeholder="Group name"
                    label="New group name"
                    onSubmitName={handleCreateGroup}
                    onCancel={() => setAddingGroup(false)}
                  />
                ) : (
                  <motion.button
                    key="group-trigger"
                    type="button"
                    onClick={() => {
                      setAddingStatus(false);
                      setAddingGroup(true);
                    }}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-normal leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Plus
                      className="h-4 w-4 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Add Group</span>
                  </motion.button>
                )}
              </AnimatePresence>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full md:w-80 shrink-0 font-sans", className)}>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BrandSquareMark />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {panelTitle}
              </p>
              <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                {activeFilter ? `${activeFilter.label} (${activeFilter.count})` : "All"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open pipeline filter sidebar"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="hidden md:block">
          {renderSidebarContent("desktop", false)}
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm"
                aria-hidden="true"
              />
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={SPRING_TRANSITION}
                className="relative z-10 flex h-full w-80 max-w-full overflow-y-auto p-3"
              >
                {renderSidebarContent("mobile", true)}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default PipelineFilterSidebar;
