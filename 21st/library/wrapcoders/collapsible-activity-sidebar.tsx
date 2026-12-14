"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart2,
  CheckSquare,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  HelpCircle,
  Home,
  Menu,
  Settings,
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
 * Supported Lucide icon keys for CollapsibleActivitySidebar items.
 */
export type ActivitySidebarIconKey =
  | "home"
  | "activity"
  | "tasks"
  | "reporting"
  | "users"
  | "help"
  | "settings";

/**
 * Semantic indicator dot style for Activity sub-items.
 */
export type ActivityDotTone = "primary" | "accent" | "destructive";

/**
 * Sub-item nested under an expandable accordion item.
 */
export interface ActivitySubItem {
  /** Unique sub-item identifier. */
  id: string;
  /** Visible label. */
  label: string;
  /** Semantic tone for the indicator dot. */
  dotTone: ActivityDotTone;
  /** Optional href target. */
  href?: string;
}

/**
 * Navigation entry inside CollapsibleActivitySidebar.
 */
export interface ActivityNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered beside the label. */
  icon: ActivitySidebarIconKey;
  /** Section heading group. */
  section: "menu" | "other";
  /** Optional numeric badge count. */
  badge?: number;
  /** Optional accordion sub-items. */
  children?: ActivitySubItem[];
  /** Optional href target. */
  href?: string;
}

/**
 * Display mode for CollapsibleActivitySidebar.
 */
export type ActivitySidebarDisplayMode = "dual" | "toggleable";

/**
 * Props for CollapsibleActivitySidebar.
 */
export interface CollapsibleActivitySidebarProps {
  /** Brand title displayed next to the emblem. */
  brandName?: string;
  /** Navigation items grouped into menu and other sections. */
  items?: ActivityNavItem[];
  /** Controlled active item or sub-item ID. */
  activeId?: string;
  /** Initial active item or sub-item ID when uncontrolled. */
  defaultActiveId?: string;
  /** Controlled collapsed state when in toggleable mode. */
  collapsed?: boolean;
  /** Initial collapsed state when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Whether the Activity accordion is expanded initially. */
  defaultAccordionOpen?: boolean;
  /** Display mode: side-by-side dual states or single toggleable sidebar. */
  displayMode?: ActivitySidebarDisplayMode;
  /** Optional collapsed rail item ID to keep its tooltip visible until another item is hovered. */
  defaultPinnedTooltipId?: string | null;
  /** Additional classes for the outer container. */
  className?: string;
  /** Callback fired when an item or sub-item is selected. */
  onSelectItem?: (itemId: string, label: string) => void;
  /** Callback fired when collapsed state changes. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

const DEFAULT_ITEMS: ActivityNavItem[] = [
  { id: "home", label: "Home", icon: "home", section: "menu", href: "#home" },
  {
    id: "activity",
    label: "Activity",
    icon: "activity",
    section: "menu",
    children: [
      { id: "overview", label: "Overview", dotTone: "primary", href: "#overview" },
      { id: "analytics", label: "Analytics", dotTone: "accent", href: "#analytics" },
      { id: "projects", label: "Projects", dotTone: "destructive", href: "#projects" },
    ],
  },
  { id: "tasks", label: "Tasks", icon: "tasks", section: "menu", href: "#tasks" },
  { id: "reporting", label: "Reporting", icon: "reporting", section: "menu", href: "#reporting" },
  { id: "users", label: "Users", icon: "users", section: "menu", badge: 3, href: "#users" },
  { id: "help", label: "Help", icon: "help", section: "other", href: "#help" },
  { id: "settings", label: "Settings", icon: "settings", section: "other", href: "#settings" },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderActivityIcon(icon: ActivitySidebarIconKey) {
  switch (icon) {
    case "home":
      return <Home className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "activity":
      return <BarChart2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckSquare className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "reporting":
      return <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "users":
      return <Users className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "help":
      return <HelpCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function getDotToneClass(tone: ActivityDotTone) {
  switch (tone) {
    case "primary":
      return "bg-primary";
    case "accent":
      return "bg-foreground/70 ring-2 ring-primary/40";
    case "destructive":
      return "bg-destructive";
  }
}

function TwinLoopMark() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <circle cx="9" cy="12" r="4" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="15" cy="12" r="4" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    </span>
  );
}

interface SidebarColumnProps {
  brandName: string;
  items: ActivityNavItem[];
  activeId: string;
  isCollapsed: boolean;
  accordionOpen: boolean;
  layoutNamespace: string;
  pinnedTooltipId: string | null;
  onSelect: (id: string, label: string) => void;
  onToggleAccordion: () => void;
  onToggleCollapse?: () => void;
}

function SidebarColumn({
  brandName,
  items,
  activeId,
  isCollapsed,
  accordionOpen,
  layoutNamespace,
  pinnedTooltipId,
  onSelect,
  onToggleAccordion,
  onToggleCollapse,
}: SidebarColumnProps) {
  const [hoveredTooltipId, setHoveredTooltipId] = useState<string | null>(pinnedTooltipId);

  useEffect(() => {
    setHoveredTooltipId(pinnedTooltipId);
  }, [pinnedTooltipId]);

  const menuItems = items.filter((item) => item.section === "menu");
  const otherItems = items.filter((item) => item.section === "other");

  const renderSection = (sectionItems: ActivityNavItem[], heading: string, isOther: boolean) => (
    <div className={cn(isOther && "mt-4 border-t border-border pt-4")}>
      <p
        className={cn(
          "mb-2 text-sm font-semibold uppercase leading-normal text-muted-foreground",
          isCollapsed ? "text-center" : "px-3 tracking-wider"
        )}
      >
        {heading}
      </p>
      <ul className="flex flex-col gap-1">
        {sectionItems.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          const isChildActive = item.children?.some((child) => child.id === activeId) ?? false;
          const isActive = item.id === activeId || (hasChildren && isChildActive);

          if (isCollapsed) {
            return (
              <li key={item.id} className="flex flex-col items-center gap-1">
                <div className="relative flex items-center justify-center">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      if (hasChildren) {
                        onToggleAccordion();
                      } else {
                        onSelect(item.id, item.label);
                      }
                    }}
                    onMouseEnter={() => setHoveredTooltipId(item.id)}
                    onMouseLeave={() => setHoveredTooltipId(null)}
                    onFocus={() => setHoveredTooltipId(item.id)}
                    onBlur={() => setHoveredTooltipId(null)}
                    aria-label={item.badge ? `${item.label} (${item.badge})` : item.label}
                    aria-expanded={hasChildren ? accordionOpen : undefined}
                    aria-current={item.id === activeId ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${layoutNamespace}-rail-active`}
                        transition={SPRING_TRANSITION}
                        className="absolute inset-0 rounded-xl bg-muted ring-1 ring-border"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{renderActivityIcon(item.icon)}</span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="absolute -right-2 top-1 z-20 inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-sm font-semibold leading-normal tabular-nums text-primary-foreground shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </motion.button>

                  <AnimatePresence initial={false}>
                    {hoveredTooltipId === item.id && (
                      <motion.div
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -4 }}
                        transition={{ duration: 0.15 }}
                        role="tooltip"
                        className="pointer-events-none absolute left-full z-30 ml-3 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-2 text-sm font-medium leading-normal text-popover-foreground shadow-md"
                      >
                        {item.label}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {hasChildren && (
                  <AnimatePresence initial={false}>
                    {accordionOpen && item.children && (
                      <motion.ul
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col items-center gap-1"
                      >
                        {item.children.map((child) => {
                          const childSelected = child.id === activeId;
                          const tooltipOpen = hoveredTooltipId === child.id;
                          return (
                            <li key={child.id} className="relative flex items-center justify-center">
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.06 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => onSelect(child.id, child.label)}
                                onMouseEnter={() => setHoveredTooltipId(child.id)}
                                onMouseLeave={() => setHoveredTooltipId(null)}
                                onFocus={() => setHoveredTooltipId(child.id)}
                                onBlur={() => setHoveredTooltipId(null)}
                                aria-label={child.label}
                                aria-current={childSelected ? "page" : undefined}
                                className={cn(
                                  "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                  childSelected
                                    ? "bg-muted ring-1 ring-border"
                                    : "hover:bg-muted/60"
                                )}
                              >
                                <span
                                  className={cn("h-3 w-3 rounded-full", getDotToneClass(child.dotTone))}
                                  aria-hidden="true"
                                />
                              </motion.button>

                              <AnimatePresence initial={false}>
                                {tooltipOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -4 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -4 }}
                                    transition={{ duration: 0.15 }}
                                    role="tooltip"
                                    className="pointer-events-none absolute left-full z-30 ml-3 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-2 text-sm font-medium leading-normal text-popover-foreground shadow-md"
                                  >
                                    {child.label}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                )}
              </li>
            );
          }

          return (
            <li key={item.id} className="flex flex-col">
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (hasChildren) {
                    onToggleAccordion();
                  } else {
                    onSelect(item.id, item.label);
                  }
                }}
                aria-expanded={hasChildren ? accordionOpen : undefined}
                aria-current={item.id === activeId ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${layoutNamespace}-expanded-active`}
                    transition={SPRING_TRANSITION}
                    className="absolute inset-0 rounded-xl bg-muted ring-1 ring-border"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {renderActivityIcon(item.icon)}
                  <span>{item.label}</span>
                </span>
                {hasChildren ? (
                  <ChevronDown
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0 transition-transform",
                      accordionOpen ? "rotate-180" : "rotate-0"
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : typeof item.badge === "number" && item.badge > 0 ? (
                  <span className="relative z-10 inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-sm font-semibold leading-normal tabular-nums text-primary-foreground">
                    {item.badge}
                  </span>
                ) : null}
              </motion.button>

              {hasChildren && (
                <AnimatePresence initial={false}>
                  {accordionOpen && item.children && (
                    <motion.ul
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden pl-4 pt-1"
                    >
                      {item.children.map((child) => {
                        const childSelected = child.id === activeId;
                        return (
                          <li key={child.id}>
                            <motion.button
                              type="button"
                              whileHover={{ x: 2 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => onSelect(child.id, child.label)}
                              aria-current={childSelected ? "page" : undefined}
                              className={cn(
                                "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                childSelected
                                  ? "bg-primary/10 text-foreground"
                                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                              )}
                            >
                              <span
                                className={cn("h-2 w-2 shrink-0 rounded-full", getDotToneClass(child.dotTone))}
                                aria-hidden="true"
                              />
                              <span>{child.label}</span>
                            </motion.button>
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <nav
      aria-label={isCollapsed ? `${brandName} collapsed navigation` : `${brandName} navigation`}
      className={cn(
        "flex flex-col justify-between overflow-visible rounded-3xl border border-border bg-card text-card-foreground shadow-md transition-colors",
        isCollapsed ? "w-16 px-2 py-4" : "w-64 max-w-full p-4"
      )}
    >
      <div>
        <div
          className={cn(
            "mb-4 flex items-center border-b border-border pb-4",
            isCollapsed ? "justify-center" : "justify-between gap-2"
          )}
        >
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <TwinLoopMark />
              <span className="text-base font-semibold leading-normal tracking-tight text-foreground">
                {brandName}
              </span>
            </div>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand workspace sidebar" : "Collapse workspace sidebar"}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {isCollapsed ? (
              <ChevronsRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ChevronsLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
          </motion.button>
        </div>

        {renderSection(menuItems, "Menu", false)}
      </div>

      {renderSection(otherItems, "Other", true)}
    </nav>
  );
}

/**
 * Collapsible workspace sidebar with expandable Activity accordion, semantic status dots, and floating hover tooltips.
 */
export function CollapsibleActivitySidebar({
  brandName = "eevo.team",
  items = DEFAULT_ITEMS,
  activeId,
  defaultActiveId = "analytics",
  collapsed,
  defaultCollapsed = false,
  defaultAccordionOpen = true,
  displayMode = "dual",
  defaultPinnedTooltipId = "analytics",
  className,
  onSelectItem,
  onCollapsedChange,
}: CollapsibleActivitySidebarProps) {
  const uid = useId();
  const [internalActiveId, setInternalActiveId] = useState(defaultActiveId);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const [accordionOpen, setAccordionOpen] = useState(defaultAccordionOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const resolvedActiveId = activeId ?? internalActiveId;
  const resolvedCollapsed = collapsed ?? internalCollapsed;

  const handleSelect = (id: string, label: string) => {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    onSelectItem?.(id, label);
    setMobileOpen(false);
  };

  const handleToggleCollapse = () => {
    const next = !resolvedCollapsed;
    if (collapsed === undefined) {
      setInternalCollapsed(next);
    }
    onCollapsedChange?.(next);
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

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        {/* Mobile header bar and drawer */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex items-center gap-3">
            <TwinLoopMark />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {brandName}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {resolvedActiveId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open activity sidebar"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={`${brandName} menu`}>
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
                className="relative z-10 flex h-full max-w-full flex-col bg-background p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold leading-normal text-muted-foreground">
                    Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close activity sidebar"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <SidebarColumn
                    brandName={brandName}
                    items={items}
                    activeId={resolvedActiveId}
                    isCollapsed={false}
                    accordionOpen={accordionOpen}
                    layoutNamespace={`${uid}-mobile`}
                    pinnedTooltipId={null}
                    onSelect={handleSelect}
                    onToggleAccordion={() => setAccordionOpen((prev) => !prev)}
                    onToggleCollapse={() => setMobileOpen(false)}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Desktop view */}
        <div className="hidden md:flex md:items-stretch md:justify-center md:gap-8">
          {displayMode === "dual" ? (
            <>
              <SidebarColumn
                brandName={brandName}
                items={items}
                activeId={resolvedActiveId}
                isCollapsed={false}
                accordionOpen={accordionOpen}
                layoutNamespace={`${uid}-expanded`}
                pinnedTooltipId={null}
                onSelect={handleSelect}
                onToggleAccordion={() => setAccordionOpen((prev) => !prev)}
                onToggleCollapse={handleToggleCollapse}
              />
              <SidebarColumn
                brandName={brandName}
                items={items}
                activeId={resolvedActiveId}
                isCollapsed={true}
                accordionOpen={accordionOpen}
                layoutNamespace={`${uid}-collapsed`}
                pinnedTooltipId={defaultPinnedTooltipId}
                onSelect={handleSelect}
                onToggleAccordion={() => setAccordionOpen((prev) => !prev)}
                onToggleCollapse={handleToggleCollapse}
              />
            </>
          ) : (
            <SidebarColumn
              brandName={brandName}
              items={items}
              activeId={resolvedActiveId}
              isCollapsed={resolvedCollapsed}
              accordionOpen={accordionOpen}
              layoutNamespace={`${uid}-toggle`}
              pinnedTooltipId={resolvedCollapsed ? defaultPinnedTooltipId : null}
              onSelect={handleSelect}
              onToggleAccordion={() => setAccordionOpen((prev) => !prev)}
              onToggleCollapse={handleToggleCollapse}
            />
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

export default CollapsibleActivitySidebar;
