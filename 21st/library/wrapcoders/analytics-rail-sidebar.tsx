"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart2,
  BarChart3,
  BadgeCheck,
  CheckSquare,
  Compass,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Home,
  Layers,
  LayoutGrid,
  LifeBuoy,
  LineChart,
  LogOut,
  Menu,
  MoreVertical,
  PanelLeftOpen,
  PieChart,
  ScanLine,
  Settings,
  Shield,
  Tag,
  User,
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
 * Supported Lucide icon keys for the primary high-contrast rail.
 */
export type AnalyticsRailIconKey =
  | "home"
  | "charts"
  | "events"
  | "tasks"
  | "reports"
  | "team"
  | "support"
  | "settings";

/**
 * Supported Lucide icon keys for the Dashboards panel items.
 */
export type AnalyticsPanelIconKey =
  | "overview"
  | "analyze"
  | "charts"
  | "projects"
  | "events"
  | "labels"
  | "live"
  | "access"
  | "settings"
  | "support";

/**
 * Single icon item in the primary high-contrast rail.
 */
export interface AnalyticsRailItem {
  /** Unique rail item identifier. */
  id: string;
  /** Accessible label for the icon button. */
  label: string;
  /** Icon key rendered inside the rail button. */
  icon: AnalyticsRailIconKey;
  /** Target URL or route hash. */
  href: string;
  /** Placement group inside the rail. */
  section?: "top" | "bottom";
}

/**
 * Navigation entry inside the expanded Dashboards sidebar.
 */
export interface AnalyticsPanelItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered beside the label. */
  icon: AnalyticsPanelIconKey;
  /** Target URL or route hash. */
  href: string;
  /** Whether to show a trailing external-link icon. */
  external?: boolean;
}

/**
 * User summary rendered in the bottom footer card and rail avatar.
 */
export interface AnalyticsSidebarUser {
  /** Display name. */
  name: string;
  /** Contact email address. */
  email: string;
  /** Two-letter avatar initials. */
  initials: string;
  /** Whether the verified badge is displayed on the rail avatar. */
  verified?: boolean;
}

/**
 * Action item inside the bottom user menu popover.
 */
export interface AnalyticsUserMenuItem {
  /** Unique action identifier. */
  id: string;
  /** Visible menu action label. */
  label: string;
  /** Icon key for the action row. */
  icon: "profile" | "security" | "billing" | "logout";
  /** Whether a divider renders above this row. */
  dividerBefore?: boolean;
}

/**
 * Props for the AnalyticsRailSidebar component.
 */
export interface AnalyticsRailSidebarProps {
  /** Title displayed at the top of the expanded sidebar. */
  panelTitle?: string;
  /** Primary vertical rail icon definitions. */
  railItems?: AnalyticsRailItem[];
  /** Expanded panel navigation items. */
  panelItems?: AnalyticsPanelItem[];
  /** User summary displayed in the footer card. */
  user?: AnalyticsSidebarUser;
  /** Actions inside the user footer popover menu. */
  userMenuItems?: AnalyticsUserMenuItem[];
  /** Initial active rail item ID. */
  defaultRailId?: string;
  /** Initial active panel navigation item ID. */
  defaultActiveItemId?: string;
  /** Whether the expanded panel starts open on desktop. */
  defaultPanelOpen?: boolean;
  /** Whether the user popover menu starts open. */
  defaultUserMenuOpen?: boolean;
  /** Additional Tailwind classes applied to the root wrapper. */
  className?: string;
  /** Callback fired when a rail icon is selected. */
  onSelectRail?: (railId: string) => void;
  /** Callback fired when a panel item is selected. */
  onSelectItem?: (itemId: string, href: string) => void;
  /** Callback fired when a user popover menu action is clicked. */
  onUserMenuAction?: (actionId: string) => void;
  /** Callback fired when the expanded panel is collapsed or opened. */
  onPanelToggle?: (open: boolean) => void;
}

const DEFAULT_RAIL_ITEMS: AnalyticsRailItem[] = [
  { id: "home", label: "Home", icon: "home", href: "#home", section: "top" },
  {
    id: "dashboards",
    label: "Dashboards",
    icon: "charts",
    href: "#dashboards",
    section: "top",
  },
  {
    id: "events",
    label: "Events",
    icon: "events",
    href: "#events",
    section: "top",
  },
  {
    id: "tasks",
    label: "Saved checks",
    icon: "tasks",
    href: "#tasks",
    section: "top",
  },
  {
    id: "reports",
    label: "Reports",
    icon: "reports",
    href: "#reports",
    section: "top",
  },
  {
    id: "team",
    label: "Members",
    icon: "team",
    href: "#team",
    section: "top",
  },
  {
    id: "support",
    label: "Support",
    icon: "support",
    href: "#support",
    section: "bottom",
  },
  {
    id: "settings",
    label: "Preferences",
    icon: "settings",
    href: "#preferences",
    section: "bottom",
  },
];

const DEFAULT_PANEL_ITEMS: AnalyticsPanelItem[] = [
  { id: "overview", label: "Overview", icon: "overview", href: "#overview" },
  { id: "analyze", label: "Analyze", icon: "analyze", href: "#analyze" },
  { id: "all-charts", label: "All charts", icon: "charts", href: "#charts" },
  {
    id: "all-projects",
    label: "All projects",
    icon: "projects",
    href: "#projects",
  },
  {
    id: "explore-events",
    label: "Explore events",
    icon: "events",
    href: "#explore-events",
  },
  {
    id: "visual-labels",
    label: "Visual labels",
    icon: "labels",
    href: "#visual-labels",
  },
  {
    id: "live-data-feed",
    label: "Live data feed",
    icon: "live",
    href: "#live-data-feed",
  },
  {
    id: "manage-access",
    label: "Manage access",
    icon: "access",
    href: "#manage-access",
  },
  { id: "settings", label: "Settings", icon: "settings", href: "#settings" },
  {
    id: "support",
    label: "Support",
    icon: "support",
    href: "#support",
    external: true,
  },
];

const DEFAULT_USER: AnalyticsSidebarUser = {
  name: "Florence Shaw",
  email: "hi@florenceshaw.io",
  initials: "FS",
  verified: true,
};

const DEFAULT_USER_MENU_ITEMS: AnalyticsUserMenuItem[] = [
  { id: "profile", label: "Account profile", icon: "profile" },
  { id: "security", label: "Security & keys", icon: "security" },
  { id: "billing", label: "Billing & usage", icon: "billing" },
  { id: "logout", label: "Sign out", icon: "logout", dividerBefore: true },
];

function HexCubeEmblem() {
  return (
    <svg
      viewBox="0 0 28 28"
      className="h-7 w-7"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 3L23.5 8.5V19.5L14 25L4.5 19.5V8.5L14 3Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M14 9L19 12V18L14 21L9 18V12L14 9Z"
        fill="currentColor"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderRailIcon(icon: AnalyticsRailIconKey) {
  const iconClass = "h-5 w-5 shrink-0";
  switch (icon) {
    case "home":
      return <Home className={iconClass} strokeWidth={2} />;
    case "charts":
      return <BarChart2 className={iconClass} strokeWidth={2} />;
    case "events":
      return <Layers className={iconClass} strokeWidth={2} />;
    case "tasks":
      return <CheckSquare className={iconClass} strokeWidth={2} />;
    case "reports":
      return <PieChart className={iconClass} strokeWidth={2} />;
    case "team":
      return <Users className={iconClass} strokeWidth={2} />;
    case "support":
      return <LifeBuoy className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
  }
}

function renderPanelIcon(icon: AnalyticsPanelIconKey) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "overview":
      return <BarChart3 className={iconClass} strokeWidth={2} />;
    case "analyze":
      return <Compass className={iconClass} strokeWidth={2} />;
    case "charts":
      return <LineChart className={iconClass} strokeWidth={2} />;
    case "projects":
      return <LayoutGrid className={iconClass} strokeWidth={2} />;
    case "events":
      return <Layers className={iconClass} strokeWidth={2} />;
    case "labels":
      return <Tag className={iconClass} strokeWidth={2} />;
    case "live":
      return <ScanLine className={iconClass} strokeWidth={2} />;
    case "access":
      return <Users className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
    case "support":
      return <HelpCircle className={iconClass} strokeWidth={2} />;
  }
}

function renderMenuActionIcon(icon: AnalyticsUserMenuItem["icon"]) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "profile":
      return <User className={iconClass} strokeWidth={2} />;
    case "security":
      return <Shield className={iconClass} strokeWidth={2} />;
    case "billing":
      return <CreditCard className={iconClass} strokeWidth={2} />;
    case "logout":
      return <LogOut className={iconClass} strokeWidth={2} />;
  }
}

/**
 * High-contrast analytics icon rail paired with a collapsible Dashboards sidebar
 * and interactive bottom user card menu.
 */
export function AnalyticsRailSidebar({
  panelTitle = "Dashboards",
  railItems = DEFAULT_RAIL_ITEMS,
  panelItems = DEFAULT_PANEL_ITEMS,
  user = DEFAULT_USER,
  userMenuItems = DEFAULT_USER_MENU_ITEMS,
  defaultRailId = "dashboards",
  defaultActiveItemId = "settings",
  defaultPanelOpen = true,
  defaultUserMenuOpen = false,
  className,
  onSelectRail,
  onSelectItem,
  onUserMenuAction,
  onPanelToggle,
}: AnalyticsRailSidebarProps) {
  const [activeRailId, setActiveRailId] = useState(defaultRailId);
  const [activeItemId, setActiveItemId] = useState(defaultActiveItemId);
  const [panelOpen, setPanelOpen] = useState(defaultPanelOpen);
  const [userMenuOpen, setUserMenuOpen] = useState(defaultUserMenuOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const userMenuId = useId();
  const drawerId = useId();
  const railSpringId = useId();
  const itemSpringId = useId();

  useEffect(() => {
    setActiveRailId(defaultRailId);
  }, [defaultRailId]);

  useEffect(() => {
    setActiveItemId(defaultActiveItemId);
  }, [defaultActiveItemId]);

  useEffect(() => {
    setPanelOpen(defaultPanelOpen);
  }, [defaultPanelOpen]);

  useEffect(() => {
    setUserMenuOpen(defaultUserMenuOpen);
  }, [defaultUserMenuOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, []);

  const topRailItems = railItems.filter((item) => item.section !== "bottom");
  const bottomRailItems = railItems.filter((item) => item.section === "bottom");

  const handleTogglePanel = () => {
    const next = !panelOpen;
    setPanelOpen(next);
    onPanelToggle?.(next);
  };

  const renderDualSidebar = (isMobile = false) => (
    <div className="flex h-full min-h-full bg-card text-card-foreground">
      {/* High-Contrast Primary Icon Rail */}
      <nav
        aria-label="Analytics primary rail"
        className="flex w-16 shrink-0 flex-col items-center justify-between bg-primary py-4 text-primary-foreground"
      >
        <div className="flex flex-col items-center gap-4">
          <a
            href="#overview"
            aria-label={panelTitle}
            onClick={(event) => {
              event.preventDefault();
              setActiveRailId("dashboards");
              setActiveItemId("overview");
              onSelectItem?.("overview", "#overview");
            }}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-primary-foreground transition-colors hover:bg-primary-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <HexCubeEmblem />
          </a>

          <div className="flex flex-col items-center gap-1">
            {topRailItems.map((item) => {
              const isActive = activeRailId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  title={item.label}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setActiveRailId(item.id);
                    if (!panelOpen) {
                      setPanelOpen(true);
                      onPanelToggle?.(true);
                    }
                    onSelectRail?.(item.id);
                  }}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "text-primary-foreground"
                      : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${railSpringId}-${isMobile ? "m" : "d"}`}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-primary-foreground/20"
                    />
                  )}
                  <span className="relative z-10">
                    {renderRailIcon(item.icon)}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 pt-4">
          {bottomRailItems.map((item) => {
            const isActive = activeRailId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setActiveRailId(item.id);
                  onSelectRail?.(item.id);
                }}
                className={cn(
                  "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive
                    ? "text-primary-foreground"
                    : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${railSpringId}-${isMobile ? "m" : "d"}`}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className="absolute inset-0 rounded-xl bg-primary-foreground/20"
                  />
                )}
                <span className="relative z-10">
                  {renderRailIcon(item.icon)}
                </span>
              </motion.button>
            );
          })}

          <button
            type="button"
            aria-label={`Account menu for ${user.name}`}
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/20 text-sm font-semibold leading-normal text-primary-foreground">
              {user.initials}
            </span>
            {user.verified && (
              <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <BadgeCheck className="h-4 w-4" strokeWidth={2} />
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Secondary Dashboards Sidebar */}
      <AnimatePresence initial={false}>
        {(panelOpen || isMobile) && (
          <motion.aside
            aria-label={panelTitle}
            initial={isMobile ? false : { width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col overflow-hidden border-r border-border bg-card"
          >
            <div className="flex h-full w-64 flex-col justify-between px-4 py-4">
              <div className="flex flex-1 flex-col overflow-hidden">
                {/* Panel Header */}
                <div className="flex items-center justify-between gap-2 pb-4">
                  <h2 className="truncate text-lg font-semibold leading-normal tracking-tight text-foreground">
                    {panelTitle}
                  </h2>
                  {!isMobile ? (
                    <button
                      type="button"
                      aria-label="Collapse dashboards panel"
                      onClick={handleTogglePanel}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <LayoutGrid className="h-4 w-4" strokeWidth={2} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label="Close navigation drawer"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <X className="h-5 w-5" strokeWidth={2} />
                    </button>
                  )}
                </div>

                {/* Panel Links */}
                <nav
                  aria-label="Dashboard sections"
                  className="flex flex-1 flex-col gap-1 overflow-y-auto"
                >
                  {panelItems.map((item) => {
                    const isActive = activeItemId === item.id;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setActiveItemId(item.id);
                          onSelectItem?.(item.id, item.href);
                          if (isMobile) setMobileOpen(false);
                        }}
                        className={cn(
                          "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`${itemSpringId}-${
                              isMobile ? "m" : "d"
                            }`}
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-xl bg-accent"
                          />
                        )}
                        <span className="relative z-10 flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              isActive
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {renderPanelIcon(item.icon)}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </span>

                        {item.external && (
                          <ExternalLink
                            className="relative z-10 h-4 w-4 shrink-0 text-muted-foreground"
                            strokeWidth={2}
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom User Card + Menu Popover */}
              <div className="relative mt-4 border-t border-border pt-3">
                <AnimatePresence initial={false}>
                  {userMenuOpen && (
                    <motion.div
                      id={userMenuId}
                      role="menu"
                      aria-label="User account actions"
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                    >
                      {userMenuItems.map((action) => (
                        <div key={action.id}>
                          {action.dividerBefore && (
                            <div className="my-1 border-t border-border" />
                          )}
                          <motion.button
                            type="button"
                            role="menuitem"
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              onUserMenuAction?.(action.id);
                              setUserMenuOpen(false);
                            }}
                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <span className="text-muted-foreground">
                              {renderMenuActionIcon(action.icon)}
                            </span>
                            <span className="truncate">{action.label}</span>
                          </motion.button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-normal text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Open menu for ${user.name}`}
                    aria-expanded={userMenuOpen}
                    aria-controls={userMenuId}
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <MoreVertical className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Expand Trigger when panel is collapsed on desktop */}
      {!isMobile && !panelOpen && (
        <div className="flex flex-col items-center border-r border-border bg-card p-2">
          <button
            type="button"
            aria-label="Expand dashboards panel"
            onClick={handleTogglePanel}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PanelLeftOpen className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn("font-sans text-foreground", className)}
      >
        {/* Mobile Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2 md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <HexCubeEmblem />
            </span>
            <span className="truncate text-base font-semibold leading-normal text-foreground">
              {panelTitle}
            </span>
          </div>
          <button
            type="button"
            aria-label="Open analytics navigation drawer"
            aria-expanded={mobileOpen}
            aria-controls={drawerId}
            onClick={() => setMobileOpen(true)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden h-full min-h-full md:flex">
          {renderDualSidebar(false)}
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id={drawerId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex bg-background/80 backdrop-blur-sm md:hidden"
            >
              <motion.div
                initial={{ x: -24 }}
                animate={{ x: 0 }}
                exit={{ x: -24 }}
                transition={{ duration: 0.2 }}
                className="flex h-full max-w-full overflow-x-auto bg-card shadow-lg"
              >
                {renderDualSidebar(true)}
              </motion.div>
              <button
                type="button"
                aria-label="Close overlay"
                onClick={() => setMobileOpen(false)}
                className="flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default AnalyticsRailSidebar;
