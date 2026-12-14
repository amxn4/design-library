"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  FileText,
  HelpCircle,
  Home,
  LayoutGrid,
  Megaphone,
  Menu,
  Settings,
  Users,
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
 * Surface tone variants for WorkspaceSwitcherSidebar using semantic tokens only.
 */
export type WorkspaceSurfaceTone = "default" | "tinted" | "contrast";

/**
 * Supported Lucide icon keys for WorkspaceSwitcherSidebar items.
 */
export type WorkspaceSidebarIconKey =
  | "activity"
  | "tasks"
  | "overview"
  | "projects"
  | "calendar"
  | "campaign"
  | "teams"
  | "analytics"
  | "billing"
  | "help"
  | "settings";

/**
 * Workspace entry selectable in the dropdown switcher.
 */
export interface WorkspaceOption {
  /** Unique workspace ID. */
  id: string;
  /** Workspace display name. */
  name: string;
  /** Secondary descriptor line. */
  subtitle: string;
  /** Short monogram letter rendered inside the emblem. */
  monogram: string;
}

/**
 * Navigation item rendered in both the icon rail and expanded panel.
 */
export interface WorkspaceNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered beside the label. */
  icon: WorkspaceSidebarIconKey;
  /** Grouping section inside the sidebar. */
  group: "quick" | "main" | "footer";
  /** Optional numeric badge count. */
  badge?: number;
}

/**
 * Props for WorkspaceSwitcherSidebar.
 */
export interface WorkspaceSwitcherSidebarProps {
  /** Available workspaces in the dropdown switcher. */
  workspaces?: WorkspaceOption[];
  /** Controlled active workspace ID. */
  activeWorkspaceId?: string;
  /** Initial active workspace ID when uncontrolled. */
  defaultWorkspaceId?: string;
  /** Navigation items displayed in the dual rails. */
  items?: WorkspaceNavItem[];
  /** Controlled active navigation item ID. */
  activeItemId?: string;
  /** Initial active navigation item ID when uncontrolled. */
  defaultActiveItemId?: string;
  /** Controlled surface tone variant. */
  tone?: WorkspaceSurfaceTone;
  /** Initial surface tone when uncontrolled. */
  defaultTone?: WorkspaceSurfaceTone;
  /** Whether to display the inline surface tone switcher control. */
  showToneSwitcher?: boolean;
  /** Additional classes for the outer container. */
  className?: string;
  /** Callback fired when workspace selection changes. */
  onWorkspaceChange?: (workspace: WorkspaceOption) => void;
  /** Callback fired when a navigation item is selected. */
  onSelectItem?: (item: WorkspaceNavItem) => void;
  /** Callback fired when surface tone changes. */
  onToneChange?: (tone: WorkspaceSurfaceTone) => void;
}

const DEFAULT_WORKSPACES: WorkspaceOption[] = [
  { id: "acme", name: "Acme Workspace", subtitle: "Workspace", monogram: "A" },
  { id: "northstar", name: "Northstar Studio", subtitle: "Design Team", monogram: "N" },
  { id: "atlas", name: "Atlas Labs", subtitle: "Engineering", monogram: "L" },
];

const DEFAULT_ITEMS: WorkspaceNavItem[] = [
  { id: "activity", label: "Activity", icon: "activity", group: "quick" },
  { id: "tasks", label: "My Tasks", icon: "tasks", group: "quick", badge: 25 },
  { id: "overview", label: "Overview", icon: "overview", group: "main" },
  { id: "projects", label: "Projects", icon: "projects", group: "main" },
  { id: "calendar", label: "Calendar", icon: "calendar", group: "main" },
  { id: "campaign", label: "Campaign", icon: "campaign", group: "main" },
  { id: "teams", label: "Teams", icon: "teams", group: "main" },
  { id: "analytics", label: "Analytics", icon: "analytics", group: "main" },
  { id: "billing", label: "Billing", icon: "billing", group: "main" },
  { id: "help", label: "Help", icon: "help", group: "footer" },
  { id: "settings", label: "Settings", icon: "settings", group: "footer" },
];

const TONE_OPTIONS: { id: WorkspaceSurfaceTone; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "tinted", label: "Tinted" },
  { id: "contrast", label: "Contrast" },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderWorkspaceIcon(icon: WorkspaceSidebarIconKey) {
  switch (icon) {
    case "activity":
      return <Zap className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "overview":
      return <Home className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "projects":
      return <LayoutGrid className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calendar":
      return <Calendar className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "campaign":
      return <Megaphone className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "teams":
      return <Users className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "analytics":
      return <BarChart3 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "billing":
      return <FileText className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "help":
      return <HelpCircle className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function getToneClasses(tone: WorkspaceSurfaceTone) {
  switch (tone) {
    case "tinted":
      return {
        surface: "border-border bg-secondary text-secondary-foreground",
        divider: "border-border",
        mutedText: "text-muted-foreground",
        itemHover: "hover:bg-background/60 hover:text-foreground",
        activePill: "bg-background text-foreground ring-1 ring-border shadow-sm",
        activeText: "text-foreground",
        emblem: "bg-primary text-primary-foreground",
        switcherButton: "hover:bg-background/60 focus-visible:ring-offset-secondary",
        focusOffset: "focus-visible:ring-offset-secondary",
      };
    case "contrast":
      return {
        surface: "border-foreground bg-foreground text-background",
        divider: "border-background/20",
        mutedText: "text-background/70",
        itemHover: "hover:bg-background/10 hover:text-background",
        activePill: "bg-background/15 text-background ring-1 ring-background/25 shadow-sm",
        activeText: "text-background",
        emblem: "bg-background text-foreground",
        switcherButton: "hover:bg-background/10 focus-visible:ring-offset-foreground",
        focusOffset: "focus-visible:ring-offset-foreground",
      };
    case "default":
    default:
      return {
        surface: "border-border bg-card text-card-foreground",
        divider: "border-border",
        mutedText: "text-muted-foreground",
        itemHover: "hover:bg-muted/60 hover:text-foreground",
        activePill: "bg-primary/10 text-primary ring-1 ring-primary/20 shadow-sm",
        activeText: "text-primary",
        emblem: "bg-primary text-primary-foreground",
        switcherButton: "hover:bg-muted/60 focus-visible:ring-offset-card",
        focusOffset: "focus-visible:ring-offset-card",
      };
  }
}

interface DualRailViewProps {
  workspaces: WorkspaceOption[];
  selectedWorkspace: WorkspaceOption;
  items: WorkspaceNavItem[];
  resolvedItemId: string;
  resolvedTone: WorkspaceSurfaceTone;
  dropdownOpen: boolean;
  layoutNamespace: string;
  onToggleDropdown: () => void;
  onSelectWorkspace: (workspace: WorkspaceOption) => void;
  onSelectItem: (item: WorkspaceNavItem) => void;
  dropdownRef: React.RefObject<HTMLDivElement>;
}

function DualRailView({
  workspaces,
  selectedWorkspace,
  items,
  resolvedItemId,
  resolvedTone,
  dropdownOpen,
  layoutNamespace,
  onToggleDropdown,
  onSelectWorkspace,
  onSelectItem,
  dropdownRef,
}: DualRailViewProps) {
  const toneStyles = getToneClasses(resolvedTone);
  const quickItems = items.filter((item) => item.group === "quick");
  const mainItems = items.filter((item) => item.group === "main");
  const footerItems = items.filter((item) => item.group === "footer");

  const renderRailSection = (sectionItems: WorkspaceNavItem[], addTopDivider: boolean) => (
    <ul
      className={cn(
        "flex flex-col items-center gap-1",
        addTopDivider && cn("mt-3 border-t pt-3", toneStyles.divider)
      )}
    >
      {sectionItems.map((item) => {
        const isActive = item.id === resolvedItemId;
        return (
          <li key={item.id} className="relative flex items-center justify-center">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectItem(item)}
              aria-label={item.badge ? `${item.label} (${item.badge})` : item.label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                toneStyles.focusOffset,
                isActive ? toneStyles.activeText : cn(toneStyles.mutedText, toneStyles.itemHover)
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutNamespace}-rail-active`}
                  transition={SPRING_TRANSITION}
                  className={cn("absolute inset-0 rounded-xl", toneStyles.activePill)}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{renderWorkspaceIcon(item.icon)}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="absolute -right-1 top-1 z-20 inline-flex min-w-6 items-center justify-center rounded-full bg-destructive px-1 text-sm font-semibold leading-normal tabular-nums text-destructive-foreground shadow-sm">
                  {item.badge}
                </span>
              )}
            </motion.button>
          </li>
        );
      })}
    </ul>
  );

  const renderPanelSection = (sectionItems: WorkspaceNavItem[], addTopDivider: boolean) => (
    <ul
      className={cn(
        "flex flex-col gap-1",
        addTopDivider && cn("mt-3 border-t pt-3", toneStyles.divider)
      )}
    >
      {sectionItems.map((item) => {
        const isActive = item.id === resolvedItemId;
        return (
          <li key={item.id}>
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectItem(item)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                toneStyles.focusOffset,
                isActive ? toneStyles.activeText : cn(toneStyles.mutedText, toneStyles.itemHover)
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutNamespace}-panel-active`}
                  transition={SPRING_TRANSITION}
                  className={cn("absolute inset-0 rounded-xl", toneStyles.activePill)}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                {renderWorkspaceIcon(item.icon)}
                <span>{item.label}</span>
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="relative z-10 inline-flex min-w-8 items-center justify-center rounded-full bg-destructive px-2 text-sm font-semibold leading-normal tabular-nums text-destructive-foreground">
                  {item.badge}
                </span>
              )}
            </motion.button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex items-stretch justify-center gap-3">
      {/* Left icon rail */}
      <nav
        aria-label={`${selectedWorkspace.name} icon rail`}
        className={cn(
          "flex w-16 shrink-0 flex-col justify-between rounded-3xl border px-2 py-4 shadow-md transition-colors",
          toneStyles.surface
        )}
      >
        <div>
          <div className="mb-4 flex items-center justify-center">
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl text-base font-bold leading-normal shadow-sm",
                toneStyles.emblem
              )}
              aria-hidden="true"
            >
              {selectedWorkspace.monogram}
            </span>
          </div>
          {renderRailSection(quickItems, false)}
          {renderRailSection(mainItems, true)}
        </div>
        <div className="mt-4">{renderRailSection(footerItems, true)}</div>
      </nav>

      {/* Right expanded workspace panel */}
      <nav
        aria-label={`${selectedWorkspace.name} navigation`}
        className={cn(
          "flex w-64 max-w-full flex-col justify-between rounded-3xl border p-4 shadow-md transition-colors",
          toneStyles.surface
        )}
      >
        <div>
          {/* Workspace dropdown switcher */}
          <div ref={dropdownRef} className="relative mb-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onToggleDropdown}
              aria-expanded={dropdownOpen}
              aria-haspopup="listbox"
              className={cn(
                "flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl px-2 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                toneStyles.switcherButton
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold leading-normal shadow-sm",
                    toneStyles.emblem
                  )}
                  aria-hidden="true"
                >
                  {selectedWorkspace.monogram}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold leading-normal">
                    {selectedWorkspace.name}
                  </span>
                  <span className={cn("block truncate text-sm leading-normal", toneStyles.mutedText)}>
                    {selectedWorkspace.subtitle}
                  </span>
                </span>
              </span>
              <ChevronsUpDown
                className={cn("h-4 w-4 shrink-0", toneStyles.mutedText)}
                strokeWidth={2}
                aria-hidden="true"
              />
            </motion.button>

            <AnimatePresence initial={false}>
              {dropdownOpen && (
                <motion.ul
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  role="listbox"
                  aria-label="Select workspace"
                  className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                >
                  {workspaces.map((ws) => {
                    const isCurrent = ws.id === selectedWorkspace.id;
                    return (
                      <li key={ws.id} role="option" aria-selected={isCurrent}>
                        <button
                          type="button"
                          onClick={() => onSelectWorkspace(ws)}
                          className={cn(
                            "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                            isCurrent ? "bg-muted font-semibold text-foreground" : "text-foreground hover:bg-muted/60"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                              {ws.monogram}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{ws.name}</span>
                              <span className="block truncate text-sm text-muted-foreground">
                                {ws.subtitle}
                              </span>
                            </span>
                          </span>
                          {isCurrent && (
                            <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {renderPanelSection(quickItems, false)}
          {renderPanelSection(mainItems, true)}
        </div>

        <div className="mt-4">{renderPanelSection(footerItems, true)}</div>
      </nav>
    </div>
  );
}

/**
 * Dual-rail workspace sidebar with an interactive workspace dropdown switcher, task badges, and semantic surface tone switcher.
 */
export function WorkspaceSwitcherSidebar({
  workspaces = DEFAULT_WORKSPACES,
  activeWorkspaceId,
  defaultWorkspaceId = "acme",
  items = DEFAULT_ITEMS,
  activeItemId,
  defaultActiveItemId = "projects",
  tone,
  defaultTone = "default",
  showToneSwitcher = true,
  className,
  onWorkspaceChange,
  onSelectItem,
  onToneChange,
}: WorkspaceSwitcherSidebarProps) {
  const uid = useId();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [internalWorkspaceId, setInternalWorkspaceId] = useState(defaultWorkspaceId);
  const [internalItemId, setInternalItemId] = useState(defaultActiveItemId);
  const [internalTone, setInternalTone] = useState<WorkspaceSurfaceTone>(defaultTone);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const resolvedWorkspaceId = activeWorkspaceId ?? internalWorkspaceId;
  const resolvedItemId = activeItemId ?? internalItemId;
  const resolvedTone = tone ?? internalTone;

  const selectedWorkspace =
    workspaces.find((ws) => ws.id === resolvedWorkspaceId) ?? workspaces[0];

  const handleSelectWorkspace = (ws: WorkspaceOption) => {
    if (activeWorkspaceId === undefined) {
      setInternalWorkspaceId(ws.id);
    }
    setDropdownOpen(false);
    onWorkspaceChange?.(ws);
  };

  const handleSelectItem = (item: WorkspaceNavItem) => {
    if (activeItemId === undefined) {
      setInternalItemId(item.id);
    }
    onSelectItem?.(item);
    setMobileOpen(false);
  };

  const handleToneChange = (nextTone: WorkspaceSurfaceTone) => {
    if (tone === undefined) {
      setInternalTone(nextTone);
    }
    onToneChange?.(nextTone);
  };

  useEffect(() => {
    if (!dropdownOpen && !mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen, mobileOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("flex w-full flex-col items-center gap-4", className)}>
        {showToneSwitcher && (
          <div
            role="group"
            aria-label="Sidebar surface tone"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm"
          >
            {TONE_OPTIONS.map((option) => {
              const isSelected = option.id === resolvedTone;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleToneChange(option.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative min-h-11 rounded-full px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isSelected
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`${uid}-tone-pill`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-full bg-primary shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{option.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Mobile trigger bar */}
        <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
              {selectedWorkspace.monogram}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {selectedWorkspace.name}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {selectedWorkspace.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open workspace switcher menu"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile slide-over drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label={`${selectedWorkspace.name} drawer`}>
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
                    Workspace menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close workspace switcher menu"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <DualRailView
                    workspaces={workspaces}
                    selectedWorkspace={selectedWorkspace}
                    items={items}
                    resolvedItemId={resolvedItemId}
                    resolvedTone={resolvedTone}
                    dropdownOpen={dropdownOpen}
                    layoutNamespace={`${uid}-mobile`}
                    onToggleDropdown={() => setDropdownOpen((prev) => !prev)}
                    onSelectWorkspace={handleSelectWorkspace}
                    onSelectItem={handleSelectItem}
                    dropdownRef={dropdownRef}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Desktop view */}
        <div className="hidden md:flex md:justify-center">
          <DualRailView
            workspaces={workspaces}
            selectedWorkspace={selectedWorkspace}
            items={items}
            resolvedItemId={resolvedItemId}
            resolvedTone={resolvedTone}
            dropdownOpen={dropdownOpen}
            layoutNamespace={`${uid}-desktop`}
            onToggleDropdown={() => setDropdownOpen((prev) => !prev)}
            onSelectWorkspace={handleSelectWorkspace}
            onSelectItem={handleSelectItem}
            dropdownRef={dropdownRef}
          />
        </div>
      </div>
    </MotionConfig>
  );
}

export default WorkspaceSwitcherSidebar;
