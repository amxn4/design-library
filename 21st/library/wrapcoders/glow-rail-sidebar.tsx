"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart3,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Folder,
  Home,
  Menu,
  MessageSquare,
  Settings,
  UserCircle,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for GlowRailSidebar navigation items.
 */
export type GlowRailIconKey =
  | "home"
  | "projects"
  | "messages"
  | "calendar"
  | "archive"
  | "analytics"
  | "account"
  | "settings";

/**
 * Single navigation item inside GlowRailSidebar.
 */
export interface GlowRailNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered for the item. */
  icon: GlowRailIconKey;
  /** Optional target href. */
  href?: string;
  /** Optional numeric or short badge count. */
  badge?: number;
}

/**
 * Group of navigation items separated by a subtle divider.
 */
export interface GlowRailNavGroup {
  /** Unique group identifier. */
  id: string;
  /** Accessible group label. */
  label: string;
  /** Items rendered inside this group. */
  items: GlowRailNavItem[];
  /** Whether to push this group to the bottom of the sidebar. */
  alignBottom?: boolean;
}

/**
 * Display mode for GlowRailSidebar.
 */
export type GlowRailDisplayMode = "dual" | "toggleable";

/**
 * Props for GlowRailSidebar.
 */
export interface GlowRailSidebarProps {
  /** Workspace title displayed at the top of the expanded sidebar. */
  workspaceName?: string;
  /** Navigation groups separated by dividers. */
  groups?: GlowRailNavGroup[];
  /** Controlled active item ID. */
  activeId?: string;
  /** Initial active item ID when uncontrolled. */
  defaultActiveId?: string;
  /** Display mode: side-by-side dual preview or single toggleable sidebar. */
  displayMode?: GlowRailDisplayMode;
  /** Controlled collapsed state when in toggleable mode. */
  collapsed?: boolean;
  /** Initial collapsed state when uncontrolled in toggleable mode. */
  defaultCollapsed?: boolean;
  /** Whether to show item labels tooltip on collapsed rail hover/focus. */
  showTooltips?: boolean;
  /** Additional classes for the root container. */
  className?: string;
  /** Callback fired when an item is selected. */
  onSelectItem?: (item: GlowRailNavItem) => void;
  /** Callback fired when collapsed state changes. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

const DEFAULT_GROUPS: GlowRailNavGroup[] = [
  {
    id: "primary",
    label: "Workspace",
    items: [
      { id: "home", label: "Home", icon: "home", href: "#home" },
      { id: "projects", label: "Projects", icon: "projects", href: "#projects" },
    ],
  },
  {
    id: "activity",
    label: "Collaboration",
    items: [
      { id: "messages", label: "Messages", icon: "messages", href: "#messages", badge: 3 },
      { id: "calendar", label: "Calendar", icon: "calendar", href: "#calendar" },
      { id: "archive", label: "Archive", icon: "archive", href: "#archive" },
      { id: "analytics", label: "Analytics", icon: "analytics", href: "#analytics" },
    ],
  },
  {
    id: "preferences",
    label: "Preferences",
    alignBottom: true,
    items: [
      { id: "account", label: "Account", icon: "account", href: "#account" },
      { id: "settings", label: "Settings", icon: "settings", href: "#settings" },
    ],
  },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderGlowIcon(icon: GlowRailIconKey) {
  switch (icon) {
    case "home":
      return <Home className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "projects":
      return <Briefcase className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "messages":
      return <MessageSquare className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calendar":
      return <Calendar className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "archive":
      return <Folder className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "analytics":
      return <BarChart3 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "account":
      return <UserCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function BrandEmblem() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          d="M7 5L12 11L17 5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 11L12 19L18 11"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

interface SidebarSurfaceProps {
  workspaceName: string;
  groups: GlowRailNavGroup[];
  activeId: string;
  isCollapsed: boolean;
  showTooltips: boolean;
  showCollapseToggle: boolean;
  layoutNamespace: string;
  onSelect: (item: GlowRailNavItem) => void;
  onToggleCollapse?: () => void;
}

function SidebarSurface({
  workspaceName,
  groups,
  activeId,
  isCollapsed,
  showTooltips,
  showCollapseToggle,
  layoutNamespace,
  onSelect,
  onToggleCollapse,
}: SidebarSurfaceProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const topGroups = groups.filter((group) => !group.alignBottom);
  const bottomGroups = groups.filter((group) => group.alignBottom);

  const renderGroupList = (groupList: GlowRailNavGroup[], showTopDivider: boolean) =>
    groupList.map((group, groupIndex) => (
      <div
        key={group.id}
        role="group"
        aria-label={group.label}
        className={cn(
          (showTopDivider || groupIndex > 0) && "border-t border-border pt-3 mt-3"
        )}
      >
        <ul className="flex flex-col gap-1">
          {group.items.map((item) => {
            const isActive = item.id === activeId;
            const isHovered = item.id === hoveredId;

            if (isCollapsed) {
              return (
                <li key={item.id} className="relative flex items-center justify-center">
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutNamespace}-rail-bar`}
                      transition={SPRING_TRANSITION}
                      className="absolute left-0 h-5 w-1 rounded-full bg-primary shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onSelect(item)}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-label={item.badge ? `${item.label} (${item.badge} unread)` : item.label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 min-w-11 items-center justify-center rounded-full text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${layoutNamespace}-rail-pill`}
                        transition={SPRING_TRANSITION}
                        className="absolute inset-0 rounded-full bg-primary/10 ring-1 ring-primary/30 shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-center">
                      {renderGlowIcon(item.icon)}
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className="absolute right-1 top-1 z-10 h-2 w-2 rounded-full bg-primary ring-2 ring-card"
                        aria-hidden="true"
                      />
                    )}
                  </motion.button>

                  <AnimatePresence initial={false}>
                    {showTooltips && isHovered && (
                      <motion.div
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -4 }}
                        transition={{ duration: 0.15 }}
                        role="tooltip"
                        className="pointer-events-none absolute left-full z-30 ml-3 flex items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-2 text-sm font-medium leading-normal text-popover-foreground shadow-md"
                      >
                        <span>{item.label}</span>
                        {typeof item.badge === "number" && item.badge > 0 && (
                          <span className="rounded-full bg-primary/10 px-2 text-sm font-semibold text-primary">
                            {item.badge}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            }

            return (
              <li key={item.id} className="relative flex items-center">
                {isActive && (
                  <motion.span
                    layoutId={`${layoutNamespace}-expanded-bar`}
                    transition={SPRING_TRANSITION}
                    className="absolute -left-3 h-6 w-1 rounded-full bg-primary shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelect(item)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-full px-4 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutNamespace}-expanded-pill`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-full bg-primary/10 ring-1 ring-primary/30 shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {renderGlowIcon(item.icon)}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="relative z-10 inline-flex min-w-6 items-center justify-center rounded-full border border-border bg-muted px-2 text-sm font-medium tabular-nums text-foreground">
                      {item.badge}
                    </span>
                  )}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    ));

  return (
    <nav
      aria-label={isCollapsed ? `${workspaceName} icon rail` : `${workspaceName} navigation`}
      className={cn(
        "flex flex-col justify-between rounded-3xl border border-border bg-card text-card-foreground shadow-md transition-colors",
        isCollapsed ? "w-16 px-2 py-4" : "w-64 max-w-full p-4"
      )}
    >
      <div>
        <div
          className={cn(
            "mb-4 flex items-center",
            isCollapsed ? "flex-col gap-2" : "justify-between gap-2 px-1"
          )}
        >
          <div className="flex items-center gap-3">
            <BrandEmblem />
            {!isCollapsed && (
              <span className="text-base font-semibold leading-normal tracking-tight text-foreground">
                {workspaceName}
              </span>
            )}
          </div>
          {showCollapseToggle && onToggleCollapse && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
            </motion.button>
          )}
        </div>

        {renderGroupList(topGroups, false)}
      </div>

      {bottomGroups.length > 0 && (
        <div className="mt-4">{renderGroupList(bottomGroups, true)}</div>
      )}
    </nav>
  );
}

/**
 * Dual-state glowing active-pill sidebar supporting both collapsed icon rail and expanded workspace modes.
 */
export function GlowRailSidebar({
  workspaceName = "Rabbits",
  groups = DEFAULT_GROUPS,
  activeId,
  defaultActiveId = "home",
  displayMode = "dual",
  collapsed,
  defaultCollapsed = false,
  showTooltips = true,
  className,
  onSelectItem,
  onCollapsedChange,
}: GlowRailSidebarProps) {
  const uid = useId();
  const [internalActiveId, setInternalActiveId] = useState(defaultActiveId);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const resolvedActiveId = activeId ?? internalActiveId;
  const resolvedCollapsed = collapsed ?? internalCollapsed;

  const handleSelect = (item: GlowRailNavItem) => {
    if (activeId === undefined) {
      setInternalActiveId(item.id);
    }
    onSelectItem?.(item);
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

  const activeItem = groups
    .flatMap((group) => group.items)
    .find((item) => item.id === resolvedActiveId);

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full", className)}>
        {/* Mobile header bar and slide-over drawer */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex items-center gap-3">
            <BrandEmblem />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {workspaceName}
              </p>
              {activeItem && (
                <p className="truncate text-sm leading-normal text-muted-foreground">
                  {activeItem.label}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open workspace navigation"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={`${workspaceName} menu`}>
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
                className="relative z-10 flex h-full max-w-full flex-col justify-between bg-background p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold leading-normal text-muted-foreground">
                    Navigation
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close workspace navigation"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <SidebarSurface
                    workspaceName={workspaceName}
                    groups={groups}
                    activeId={resolvedActiveId}
                    isCollapsed={false}
                    showTooltips={false}
                    showCollapseToggle={false}
                    layoutNamespace={`${uid}-mobile`}
                    onSelect={handleSelect}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Desktop view */}
        <div className="hidden md:flex md:items-stretch md:justify-center md:gap-6">
          {displayMode === "dual" ? (
            <>
              <SidebarSurface
                workspaceName={workspaceName}
                groups={groups}
                activeId={resolvedActiveId}
                isCollapsed={true}
                showTooltips={showTooltips}
                showCollapseToggle={false}
                layoutNamespace={`${uid}-rail`}
                onSelect={handleSelect}
              />
              <SidebarSurface
                workspaceName={workspaceName}
                groups={groups}
                activeId={resolvedActiveId}
                isCollapsed={false}
                showTooltips={false}
                showCollapseToggle={false}
                layoutNamespace={`${uid}-panel`}
                onSelect={handleSelect}
              />
            </>
          ) : (
            <SidebarSurface
              workspaceName={workspaceName}
              groups={groups}
              activeId={resolvedActiveId}
              isCollapsed={resolvedCollapsed}
              showTooltips={showTooltips}
              showCollapseToggle={true}
              layoutNamespace={`${uid}-single`}
              onSelect={handleSelect}
              onToggleCollapse={handleToggleCollapse}
            />
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

export default GlowRailSidebar;
