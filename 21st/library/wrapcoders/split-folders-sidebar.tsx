"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Archive,
  Box,
  Compass,
  Contact,
  CreditCard,
  FileCode2,
  Folder,
  FolderHeart,
  Home,
  Inbox,
  Menu,
  Minus,
  Pin,
  Plus,
  PlusSquare,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys across the three sidebar columns.
 */
export type SplitFoldersIconKey =
  | "home"
  | "messages"
  | "integrations"
  | "finance"
  | "threads"
  | "contacts"
  | "explore"
  | "archive"
  | "favorites"
  | "code"
  | "folder";

/**
 * Single item in the left collapsed icon rail.
 */
export interface SplitRailNavItem {
  /** Unique identifier for the rail item. */
  id: string;
  /** Accessible label and tooltip text. */
  label: string;
  /** Icon key rendered inside the rail pill. */
  icon: SplitFoldersIconKey;
  /** Optional unread dot indicator. */
  hasIndicator?: boolean;
  /** Visual group placement above or below the divider. */
  section: "primary" | "secondary";
}

/**
 * Child thread item rendered under the expandable Threads group.
 */
export interface SplitThreadChildItem {
  /** Unique identifier for the thread folder. */
  id: string;
  /** Thread folder display name. */
  label: string;
}

/**
 * Primary menu entry inside the middle column.
 */
export interface SplitMenuNavItem {
  /** Unique identifier for the menu entry. */
  id: string;
  /** Menu item display label. */
  label: string;
  /** Icon key rendered before the label. */
  icon: SplitFoldersIconKey;
  /** Optional numeric badge aligned to the right. */
  badgeCount?: number;
  /** Optional unread indicator dot on the icon. */
  hasIndicator?: boolean;
  /** Renders a trailing add action button next to the item. */
  hasAddAction?: boolean;
  /** Nested folder items when this entry acts as a tree group. */
  children?: SplitThreadChildItem[];
}

/**
 * Folder entry inside the right-hand explorer column.
 */
export interface SplitFolderEntry {
  /** Unique folder identifier. */
  id: string;
  /** Folder display name. */
  label: string;
  /** Icon key rendered before the folder name. */
  icon: SplitFoldersIconKey;
}

/**
 * Props for the SplitFoldersSidebar component.
 */
export interface SplitFoldersSidebarProps {
  /** Heading shown next to the brand mark in the expanded menu column. */
  menuTitle?: string;
  /** Items displayed in the left collapsed icon rail. */
  railItems?: SplitRailNavItem[];
  /** Items displayed in the middle menu column. */
  menuItems?: SplitMenuNavItem[];
  /** Top-level quick folders shown at the top of the right column. */
  quickFolders?: SplitFolderEntry[];
  /** Pinned draft folders shown under the Drafts heading. */
  draftFolders?: SplitFolderEntry[];
  /** Project folders shown under the Folders heading. */
  projectFolders?: SplitFolderEntry[];
  /** Initially active rail item identifier. */
  defaultRailId?: string;
  /** Initially active menu item identifier. */
  defaultMenuItemId?: string;
  /** Initially active folder or thread child identifier. */
  defaultSelectedFolderId?: string;
  /** Whether the Threads nested tree is expanded by default. */
  defaultThreadsExpanded?: boolean;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when a rail item is selected. */
  onSelectRail?: (railId: string) => void;
  /** Callback fired when a menu or folder item is selected. */
  onSelectItem?: (itemId: string, label: string) => void;
  /** Callback fired when an inline add button is clicked. */
  onTriggerAdd?: (parentId: string) => void;
}

const DEFAULT_RAIL_ITEMS: SplitRailNavItem[] = [
  { id: "home", label: "Home", icon: "home", section: "primary" },
  {
    id: "messages",
    label: "Messages",
    icon: "messages",
    hasIndicator: true,
    section: "primary",
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: "integrations",
    section: "primary",
  },
  { id: "finance", label: "Finance", icon: "finance", section: "primary" },
  { id: "threads", label: "Threads", icon: "threads", section: "primary" },
  { id: "contacts", label: "Contacts", icon: "contacts", section: "secondary" },
  { id: "explore", label: "Explore", icon: "explore", section: "secondary" },
];

const DEFAULT_MENU_ITEMS: SplitMenuNavItem[] = [
  { id: "home", label: "Home", icon: "home" },
  {
    id: "messages",
    label: "Messages",
    icon: "messages",
    badgeCount: 2,
    hasIndicator: true,
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: "integrations",
    hasAddAction: true,
  },
  { id: "finance", label: "Finance", icon: "finance" },
  {
    id: "threads",
    label: "Threads",
    icon: "threads",
    children: [
      { id: "vector-kit", label: "Vector Kit" },
      { id: "system-core", label: "System Core" },
      { id: "icon-pack", label: "Icon Pack" },
    ],
  },
  { id: "contacts", label: "Contacts", icon: "contacts" },
  { id: "explore", label: "Explore", icon: "explore", hasAddAction: true },
];

const DEFAULT_QUICK_FOLDERS: SplitFolderEntry[] = [
  { id: "archive", label: "Archive", icon: "archive" },
  { id: "favorites", label: "Favorites", icon: "favorites" },
];

const DEFAULT_DRAFT_FOLDERS: SplitFolderEntry[] = [
  { id: "general", label: "General", icon: "code" },
  { id: "drafts-main", label: "Drafts", icon: "code" },
  { id: "feedback", label: "Feedback", icon: "code" },
];

const DEFAULT_PROJECT_FOLDERS: SplitFolderEntry[] = [
  { id: "stroke-llc", label: "Stroke LLC", icon: "folder" },
  { id: "duotone", label: "Duotone", icon: "folder" },
  { id: "solid", label: "Solid", icon: "folder" },
  { id: "animations", label: "Animations", icon: "folder" },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderSplitIcon(icon: SplitFoldersIconKey, className?: string) {
  const iconClass = cn("h-4 w-4 shrink-0", className);
  switch (icon) {
    case "home":
      return <Home className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "messages":
      return <Inbox className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "integrations":
      return (
        <PlusSquare className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "finance":
      return (
        <CreditCard className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "threads":
      return <Box className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "contacts":
      return (
        <Contact className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "explore":
      return (
        <Compass className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "archive":
      return (
        <Archive className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "favorites":
      return (
        <FolderHeart
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "code":
      return (
        <FileCode2 className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "folder":
    default:
      return (
        <Folder className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
  }
}

function StarBrandMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

/**
 * Three-column split navigation rail, expandable thread tree, and folder explorer sidebar.
 */
export function SplitFoldersSidebar({
  menuTitle = "Menu",
  railItems = DEFAULT_RAIL_ITEMS,
  menuItems = DEFAULT_MENU_ITEMS,
  quickFolders = DEFAULT_QUICK_FOLDERS,
  draftFolders = DEFAULT_DRAFT_FOLDERS,
  projectFolders = DEFAULT_PROJECT_FOLDERS,
  defaultRailId = "threads",
  defaultMenuItemId = "threads",
  defaultSelectedFolderId = "duotone",
  defaultThreadsExpanded = true,
  className,
  onSelectRail,
  onSelectItem,
  onTriggerAdd,
}: SplitFoldersSidebarProps) {
  const uid = useId();
  const [activeRailId, setActiveRailId] = useState(defaultRailId);
  const [activeMenuId, setActiveMenuId] = useState(defaultMenuItemId);
  const [activeThreadId, setActiveThreadId] = useState("system-core");
  const [activeFolderId, setActiveFolderId] = useState(defaultSelectedFolderId);
  const [threadsOpen, setThreadsOpen] = useState(defaultThreadsExpanded);
  const [draftsPinned, setDraftsPinned] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const primaryRail = railItems.filter((item) => item.section === "primary");
  const secondaryRail = railItems.filter(
    (item) => item.section === "secondary"
  );

  const allSelectableLabels = [
    ...menuItems.map((m) => ({ id: m.id, label: m.label })),
    ...(menuItems.find((m) => m.children)?.children ?? []),
    ...quickFolders,
    ...draftFolders,
    ...projectFolders,
  ];
  const currentSummary =
    allSelectableLabels.find((item) => item.id === activeFolderId)?.label ??
    allSelectableLabels.find((item) => item.id === activeThreadId)?.label ??
    "Duotone";

  function handleRailSelect(item: SplitRailNavItem) {
    setActiveRailId(item.id);
    if (menuItems.some((m) => m.id === item.id)) {
      setActiveMenuId(item.id);
    }
    onSelectRail?.(item.id);
  }

  function handleMenuSelect(item: SplitMenuNavItem) {
    setActiveMenuId(item.id);
    if (item.children && item.children.length > 0) {
      setThreadsOpen((prev) => !prev);
    }
    onSelectItem?.(item.id, item.label);
  }

  function handleThreadSelect(child: SplitThreadChildItem) {
    setActiveMenuId("threads");
    setActiveThreadId(child.id);
    onSelectItem?.(child.id, child.label);
    setMobileOpen(false);
  }

  function handleFolderSelect(folder: SplitFolderEntry) {
    setActiveFolderId(folder.id);
    onSelectItem?.(folder.id, folder.label);
    setMobileOpen(false);
  }

  function renderFolderItem(
    folder: SplitFolderEntry,
    folderPillLayoutId: string
  ) {
    const isActive = activeFolderId === folder.id;
    return (
      <motion.button
        key={folder.id}
        type="button"
        onClick={() => handleFolderSelect(folder)}
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.98 }}
        aria-pressed={isActive}
        className={cn(
          "relative flex min-h-11 w-full items-center gap-3 rounded-full px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
          isActive
            ? "font-medium text-foreground"
            : "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        )}
      >
        {isActive && (
          <motion.span
            layoutId={folderPillLayoutId}
            transition={SPRING_TRANSITION}
            className="absolute inset-0 rounded-full border border-border bg-background shadow-sm"
            aria-hidden="true"
          />
        )}
        <span className="relative z-10 flex min-w-0 items-center gap-3">
          {renderSplitIcon(
            folder.icon,
            isActive ? "text-foreground" : "text-muted-foreground"
          )}
          <span className="truncate">{folder.label}</span>
        </span>
      </motion.button>
    );
  }

  function renderSplitColumns(suffix: string, showMobileClose: boolean) {
    const railLayoutId = `${uid}-rail-${suffix}`;
    const threadLayoutId = `${uid}-thread-${suffix}`;
    const folderLayoutId = `${uid}-folder-${suffix}`;

    return (
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-stretch">
        <aside
          aria-label="Workspace icon rail"
          className="hidden sm:flex w-16 shrink-0 flex-col items-center rounded-3xl border border-border bg-card px-2 py-4 shadow-sm"
        >
          <div
            aria-label={menuTitle}
            className="mb-6 flex min-h-11 min-w-11 items-center justify-center rounded-full text-foreground"
          >
            <StarBrandMark />
          </div>

          <nav aria-label="Primary rail links" className="flex flex-col items-center gap-2">
            {primaryRail.map((item) => {
              const isSelected = activeRailId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleRailSelect(item)}
                  whileTap={{ scale: 0.96 }}
                  aria-label={item.label}
                  aria-pressed={isSelected}
                  title={item.label}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={railLayoutId}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-full border border-border bg-background shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {renderSplitIcon(item.icon, "h-5 w-5")}
                    {item.hasIndicator && (
                      <span
                        className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </motion.button>
              );
            })}
          </nav>

          <div
            aria-hidden="true"
            className="my-4 flex flex-1 flex-col items-center justify-center py-2"
          >
            <div className="h-6 w-px bg-border" />
            <div className="my-1 h-2 w-2 rounded-full bg-muted-foreground/50" />
            <div className="h-6 w-px bg-border" />
          </div>

          <nav
            aria-label="Secondary rail links"
            className="flex flex-col items-center gap-2"
          >
            {secondaryRail.map((item) => {
              const isSelected = activeRailId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleRailSelect(item)}
                  whileTap={{ scale: 0.96 }}
                  aria-label={item.label}
                  aria-pressed={isSelected}
                  title={item.label}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={railLayoutId}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-full border border-border bg-background shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {renderSplitIcon(item.icon, "h-5 w-5")}
                  </span>
                </motion.button>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col p-4">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-3 px-2">
                <span className="text-foreground">
                  <StarBrandMark />
                </span>
                <h2 className="text-lg font-semibold leading-normal tracking-tight text-foreground">
                  {menuTitle}
                </h2>
              </div>
              {showMobileClose && (
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close split folders drawer"
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            <nav aria-label="Primary menu" className="flex flex-col gap-1">
              {menuItems.map((item) => {
                const isThreads = Boolean(item.children?.length);
                const isSelected = activeMenuId === item.id;

                if (isThreads && item.children) {
                  return (
                    <div key={item.id} className="flex flex-col">
                      <motion.button
                        type="button"
                        onClick={() => handleMenuSelect(item)}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        aria-expanded={threadsOpen}
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between rounded-full px-3 text-left text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          isSelected || threadsOpen
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-foreground hover:bg-muted/60"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          {renderSplitIcon(
                            item.icon,
                            isSelected || threadsOpen
                              ? "text-primary-foreground"
                              : "text-muted-foreground"
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {threadsOpen ? (
                          <Minus
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        ) : (
                          <Plus
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        )}
                      </motion.button>

                      <AnimatePresence initial={false}>
                        {threadsOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="ml-5 mt-2 flex flex-col gap-1 border-l border-border pl-3 pb-1">
                              {item.children.map((child) => {
                                const childActive = activeThreadId === child.id;
                                return (
                                  <motion.button
                                    key={child.id}
                                    type="button"
                                    onClick={() => handleThreadSelect(child)}
                                    whileHover={{ x: 2 }}
                                    whileTap={{ scale: 0.98 }}
                                    aria-pressed={childActive}
                                    className={cn(
                                      "relative flex min-h-11 w-full items-center gap-3 rounded-full px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                      childActive
                                        ? "font-medium text-foreground"
                                        : "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                    )}
                                  >
                                    {childActive && (
                                      <motion.span
                                        layoutId={threadLayoutId}
                                        transition={SPRING_TRANSITION}
                                        className="absolute inset-0 rounded-full border border-border bg-background shadow-sm"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="relative z-10 flex min-w-0 items-center gap-3">
                                      <Folder
                                        className={cn(
                                          "h-4 w-4 shrink-0",
                                          childActive
                                            ? "text-foreground"
                                            : "text-muted-foreground"
                                        )}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                      />
                                      <span className="truncate">
                                        {child.label}
                                      </span>
                                    </span>
                                  </motion.button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <div key={item.id} className="flex items-center gap-1">
                    <motion.button
                      type="button"
                      onClick={() => handleMenuSelect(item)}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex min-h-11 min-w-0 flex-1 items-center justify-between rounded-full px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isSelected
                          ? "bg-muted font-medium text-foreground"
                          : "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="relative">
                          {renderSplitIcon(
                            item.icon,
                            isSelected
                              ? "text-foreground"
                              : "text-muted-foreground"
                          )}
                          {item.hasIndicator && (
                            <span
                              className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badgeCount === "number" && (
                        <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-sm font-medium tabular-nums leading-normal text-primary-foreground">
                          {item.badgeCount}
                        </span>
                      )}
                    </motion.button>

                    {item.hasAddAction && (
                      <button
                        type="button"
                        onClick={() => {
                          onTriggerAdd?.(item.id);
                          onSelectItem?.(item.id, `Add ${item.label}`);
                        }}
                        aria-label={`Add item in ${item.label}`}
                        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <Plus
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex min-w-0 flex-1 flex-col border-t border-border bg-muted/20 p-4 sm:border-l sm:border-t-0">
            <div className="flex flex-col gap-1">
              {quickFolders.map((folder) =>
                renderFolderItem(folder, folderLayoutId)
              )}
            </div>

            <div className="my-3 border-t border-border" />

            <section aria-label="Draft folders" className="flex flex-col gap-1">
              <div className="mb-1 flex items-center justify-between px-3">
                <h3 className="text-sm font-medium leading-normal text-muted-foreground">
                  Drafts ({draftFolders.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setDraftsPinned((prev) => !prev)}
                  aria-label={
                    draftsPinned ? "Unpin draft folders" : "Pin draft folders"
                  }
                  aria-pressed={draftsPinned}
                  className={cn(
                    "flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    draftsPinned
                      ? "text-foreground hover:bg-muted"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Pin className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              {draftFolders.map((folder) =>
                renderFolderItem(folder, folderLayoutId)
              )}
            </section>

            <div className="my-3 border-t border-border" />

            <section
              aria-label="Project folders"
              className="flex flex-col gap-1"
            >
              <div className="mb-1 flex items-center justify-between px-3 py-2">
                <h3 className="text-sm font-medium leading-normal text-muted-foreground">
                  Folders ({projectFolders.length + 2})
                </h3>
                <Folder
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
              {projectFolders.map((folder) =>
                renderFolderItem(folder, folderLayoutId)
              )}
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full lg:w-auto shrink-0 font-sans", className)}>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
              <StarBrandMark />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {menuTitle}
              </p>
              <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                {currentSummary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open split folders sidebar"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="hidden lg:flex lg:w-full">
          {renderSplitColumns("desktop", false)}
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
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
                className="relative z-10 flex h-full w-full max-w-lg overflow-y-auto p-3"
              >
                {renderSplitColumns("mobile", true)}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default SplitFoldersSidebar;
