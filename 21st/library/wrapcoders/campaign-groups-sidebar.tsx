"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart2,
  Check,
  ChevronsUpDown,
  CloudUpload,
  FileSpreadsheet,
  Folder,
  Globe,
  Home,
  Layers,
  LayoutGrid,
  Megaphone,
  Menu,
  Minus,
  Moon,
  PieChart,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Target,
  Users,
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
 * Supported Lucide icon keys for the primary vertical rail.
 */
export type CampaignRailIconKey =
  | "home"
  | "layers"
  | "pie"
  | "magic"
  | "folder"
  | "upload"
  | "settings";

/**
 * Supported Lucide icon keys for campaign section items.
 */
export type CampaignNavIconKey =
  | "overview"
  | "recommendations"
  | "insights"
  | "campaigns"
  | "keywords"
  | "reporting"
  | "ad-groups"
  | "extensions"
  | "landing-pages"
  | "settings"
  | "audiences";

/**
 * Single icon item rendered in the left campaign rail.
 */
export interface CampaignRailItem {
  /** Unique rail item identifier. */
  id: string;
  /** Accessible label for the rail icon button. */
  label: string;
  /** Icon key rendered inside the rail button. */
  icon: CampaignRailIconKey;
  /** Target URL or route hash. */
  href: string;
}

/**
 * Navigation item inside a collapsible campaign group.
 */
export interface CampaignNavItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered beside the label. */
  icon: CampaignNavIconKey;
  /** Target URL or route hash. */
  href: string;
  /** Optional numeric or short text badge. */
  badge?: string;
}

/**
 * Collapsible section group inside the expanded campaign panel.
 */
export interface CampaignSectionGroup {
  /** Unique section identifier. */
  id: string;
  /** Section heading label. */
  title: string;
  /** Items rendered when the section is expanded. */
  items: CampaignNavItem[];
}

/**
 * Workspace account option displayed in the bottom switcher.
 */
export interface CampaignWorkspace {
  /** Unique workspace identifier. */
  id: string;
  /** Workspace display name. */
  name: string;
  /** Account ID label shown below the workspace name. */
  accountId: string;
  /** Monogram letter shown in the circular mark. */
  monogram: string;
}

/**
 * Visual surface mode for the sidebar.
 */
export type CampaignSidebarSurface = "card" | "primary";

/**
 * Props for the CampaignGroupsSidebar component.
 */
export interface CampaignGroupsSidebarProps {
  /** Primary vertical icon rail items. */
  railItems?: CampaignRailItem[];
  /** Collapsible campaign, ad group, and audience sections. */
  sections?: CampaignSectionGroup[];
  /** Selectable workspaces in the bottom switcher. */
  workspaces?: CampaignWorkspace[];
  /** Initial active rail icon ID. */
  defaultRailId?: string;
  /** Initial active navigation item ID. */
  defaultActiveItemId?: string;
  /** Initial expanded section IDs. */
  defaultExpandedSectionIds?: string[];
  /** Initial active workspace ID. */
  defaultWorkspaceId?: string;
  /** Controlled or initial theme mode for the Sun/Moon rail toggle. */
  theme?: "light" | "dark";
  /** Surface styling variant using semantic tokens. */
  surface?: CampaignSidebarSurface;
  /** User avatar initials and accessible label. */
  userName?: string;
  /** Two-letter user initials rendered in the rail avatar. */
  userInitials?: string;
  /** Additional Tailwind classes applied to the root wrapper. */
  className?: string;
  /** Callback fired when a rail icon is selected. */
  onSelectRail?: (railId: string) => void;
  /** Callback fired when a section navigation item is selected. */
  onSelectItem?: (itemId: string, href: string) => void;
  /** Callback fired when the workspace selection changes. */
  onWorkspaceChange?: (workspace: CampaignWorkspace) => void;
  /** Callback fired when the Sun/Moon switch is toggled. */
  onThemeChange?: (nextTheme: "light" | "dark") => void;
}

const DEFAULT_RAIL_ITEMS: CampaignRailItem[] = [
  { id: "home", label: "Home", icon: "home", href: "#home" },
  { id: "campaigns", label: "Campaigns", icon: "layers", href: "#campaigns" },
  { id: "analytics", label: "Analytics", icon: "pie", href: "#analytics" },
  { id: "creative", label: "Creative studio", icon: "magic", href: "#creative" },
  { id: "assets", label: "Asset library", icon: "folder", href: "#assets" },
  { id: "imports", label: "Data imports", icon: "upload", href: "#imports" },
  { id: "settings", label: "Settings", icon: "settings", href: "#settings" },
];

const DEFAULT_SECTIONS: CampaignSectionGroup[] = [
  {
    id: "campaigns",
    title: "Campaigns",
    items: [
      {
        id: "campaigns-overview",
        label: "Overview",
        icon: "overview",
        href: "#campaigns-overview",
      },
      {
        id: "campaigns-recommendations",
        label: "Recommendations",
        icon: "recommendations",
        href: "#recommendations",
      },
      {
        id: "campaigns-insights",
        label: "Insights",
        icon: "insights",
        href: "#insights",
        badge: "10",
      },
      {
        id: "campaigns-list",
        label: "Campaigns",
        icon: "campaigns",
        href: "#campaigns-list",
      },
      {
        id: "campaigns-keywords",
        label: "Keywords",
        icon: "keywords",
        href: "#keywords",
      },
      {
        id: "campaigns-reporting",
        label: "Reporting",
        icon: "reporting",
        href: "#campaigns-reporting",
      },
    ],
  },
  {
    id: "ad-groups",
    title: "Ad groups",
    items: [
      {
        id: "ad-groups-overview",
        label: "Overview",
        icon: "overview",
        href: "#ad-groups-overview",
      },
      {
        id: "ad-groups-list",
        label: "Ad groups",
        icon: "ad-groups",
        href: "#ad-groups",
      },
      {
        id: "ad-groups-extensions",
        label: "Ads & extensions",
        icon: "extensions",
        href: "#ads-extensions",
      },
      {
        id: "ad-groups-landing",
        label: "Landing pages",
        icon: "landing-pages",
        href: "#landing-pages",
      },
      {
        id: "ad-groups-reporting",
        label: "Reporting",
        icon: "reporting",
        href: "#ad-groups-reporting",
      },
      {
        id: "ad-groups-settings",
        label: "Settings",
        icon: "settings",
        href: "#ad-groups-settings",
      },
    ],
  },
  {
    id: "audiences",
    title: "Audiences",
    items: [
      {
        id: "audiences-segments",
        label: "Custom segments",
        icon: "audiences",
        href: "#custom-segments",
      },
      {
        id: "audiences-lookalike",
        label: "Lookalike lists",
        icon: "audiences",
        href: "#lookalike-lists",
      },
      {
        id: "audiences-retargeting",
        label: "Retargeting pools",
        icon: "audiences",
        href: "#retargeting-pools",
      },
    ],
  },
];

const DEFAULT_WORKSPACES: CampaignWorkspace[] = [
  {
    id: "team-catalog",
    name: "Team Catalog",
    accountId: "ID 63066612",
    monogram: "C",
  },
  {
    id: "brand-growth",
    name: "Brand Growth",
    accountId: "ID 84920144",
    monogram: "B",
  },
  {
    id: "apac-search",
    name: "APAC Search",
    accountId: "ID 19402855",
    monogram: "A",
  },
];

function CampaignBrandMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12L12 5M5 17L17 5M10 19L19 10"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="1.5" fill="currentColor" />
    </svg>
  );
}

function renderRailIcon(icon: CampaignRailIconKey) {
  const iconClass = "h-5 w-5 shrink-0";
  switch (icon) {
    case "home":
      return <Home className={iconClass} strokeWidth={2} />;
    case "layers":
      return <Layers className={iconClass} strokeWidth={2} />;
    case "pie":
      return <PieChart className={iconClass} strokeWidth={2} />;
    case "magic":
      return <Wand2 className={iconClass} strokeWidth={2} />;
    case "folder":
      return <Folder className={iconClass} strokeWidth={2} />;
    case "upload":
      return <CloudUpload className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
  }
}

function renderNavIcon(icon: CampaignNavIconKey) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "overview":
      return <LayoutGrid className={iconClass} strokeWidth={2} />;
    case "recommendations":
      return <Sparkles className={iconClass} strokeWidth={2} />;
    case "insights":
      return <Target className={iconClass} strokeWidth={2} />;
    case "campaigns":
      return <Megaphone className={iconClass} strokeWidth={2} />;
    case "keywords":
      return <Search className={iconClass} strokeWidth={2} />;
    case "reporting":
      return <PieChart className={iconClass} strokeWidth={2} />;
    case "ad-groups":
      return <BarChart2 className={iconClass} strokeWidth={2} />;
    case "extensions":
      return <FileSpreadsheet className={iconClass} strokeWidth={2} />;
    case "landing-pages":
      return <Globe className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
    case "audiences":
      return <Users className={iconClass} strokeWidth={2} />;
  }
}

/**
 * Dual-rail marketing campaign sidebar featuring a left icon rail, a Sun/Moon
 * theme toggle, collapsible Campaigns/Ad groups/Audiences sections, and a
 * bottom workspace account switcher.
 */
export function CampaignGroupsSidebar({
  railItems = DEFAULT_RAIL_ITEMS,
  sections = DEFAULT_SECTIONS,
  workspaces = DEFAULT_WORKSPACES,
  defaultRailId = "campaigns",
  defaultActiveItemId = "campaigns-overview",
  defaultExpandedSectionIds = ["campaigns", "ad-groups"],
  defaultWorkspaceId = "team-catalog",
  theme = "light",
  surface = "card",
  userName = "Maya Lin",
  userInitials = "ML",
  className,
  onSelectRail,
  onSelectItem,
  onWorkspaceChange,
  onThemeChange,
}: CampaignGroupsSidebarProps) {
  const [activeRailId, setActiveRailId] = useState(defaultRailId);
  const [activeItemId, setActiveItemId] = useState(defaultActiveItemId);
  const [expandedSectionIds, setExpandedSectionIds] = useState<string[]>(
    defaultExpandedSectionIds
  );
  const [activeWorkspaceId, setActiveWorkspaceId] =
    useState(defaultWorkspaceId);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark">(theme);
  const [mobileOpen, setMobileOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const workspaceMenuId = useId();
  const drawerId = useId();
  const railSpringId = useId();
  const navSpringId = useId();
  const themeSpringId = useId();

  useEffect(() => {
    setActiveRailId(defaultRailId);
  }, [defaultRailId]);

  useEffect(() => {
    setActiveItemId(defaultActiveItemId);
  }, [defaultActiveItemId]);

  useEffect(() => {
    setActiveWorkspaceId(defaultWorkspaceId);
  }, [defaultWorkspaceId]);

  useEffect(() => {
    setCurrentTheme(theme);
  }, [theme]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setWorkspaceMenuOpen(false);
        setMobileOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setWorkspaceMenuOpen(false);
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

  const isPrimarySurface = surface === "primary";
  const activeWorkspace =
    workspaces.find((ws) => ws.id === activeWorkspaceId) ?? workspaces[0];

  const handleToggleSection = (sectionId: string) => {
    setExpandedSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleThemeSwitch = (nextTheme: "light" | "dark") => {
    setCurrentTheme(nextTheme);
    onThemeChange?.(nextTheme);
  };

  const renderDualRail = (isMobile = false) => (
    <div
      className={cn(
        "flex h-full min-h-full border-r",
        isPrimarySurface
          ? "border-primary-foreground/15 bg-primary text-primary-foreground"
          : "border-border bg-card text-card-foreground"
      )}
    >
      {/* Left Icon Rail */}
      <nav
        aria-label="Marketing rail"
        className={cn(
          "flex w-16 shrink-0 flex-col items-center justify-between border-r py-4",
          isPrimarySurface ? "border-primary-foreground/15" : "border-border"
        )}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl shadow-sm",
              isPrimarySurface
                ? "bg-primary-foreground/15 text-primary-foreground"
                : "bg-primary text-primary-foreground"
            )}
          >
            <CampaignBrandMark />
          </div>

          <div className="flex flex-col items-center gap-1">
            {railItems.map((item) => {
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
                    isPrimarySurface
                      ? isActive
                        ? "text-primary-foreground"
                        : "text-primary-foreground/75 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                      : isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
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
                      className={cn(
                        "absolute inset-0 rounded-xl",
                        isPrimarySurface
                          ? "bg-primary-foreground/20"
                          : "bg-primary/10"
                      )}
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

        <div className="flex flex-col items-center gap-4 pt-4">
          {/* Sun / Moon Theme Switch */}
          <div
            role="group"
            aria-label="Color theme"
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border p-1",
              isPrimarySurface
                ? "border-primary-foreground/20 bg-primary-foreground/10"
                : "border-border bg-muted/50"
            )}
          >
            {(["light", "dark"] as const).map((mode) => {
              const isModeActive = currentTheme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-label={`Switch to ${mode} mode`}
                  aria-pressed={isModeActive}
                  onClick={() => handleThemeSwitch(mode)}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isPrimarySurface
                      ? isModeActive
                        ? "text-primary-foreground"
                        : "text-primary-foreground/70 hover:text-primary-foreground"
                      : isModeActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isModeActive && (
                    <motion.span
                      layoutId={`${themeSpringId}-${isMobile ? "m" : "d"}`}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className={cn(
                        "absolute inset-0 rounded-xl shadow-sm",
                        isPrimarySurface
                          ? "bg-primary-foreground/20"
                          : "bg-background"
                      )}
                    />
                  )}
                  <span className="relative z-10">
                    {mode === "light" ? (
                      <Sun className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Moon className="h-4 w-4" strokeWidth={2} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            title={userName}
            aria-label={userName}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold leading-normal ring-1",
              isPrimarySurface
                ? "bg-primary-foreground/15 text-primary-foreground ring-primary-foreground/25"
                : "bg-secondary text-secondary-foreground ring-border"
            )}
          >
            {userInitials}
          </div>
        </div>
      </nav>

      {/* Right Expanded Sections Panel */}
      <aside
        aria-label="Campaign sections"
        className="flex w-64 shrink-0 flex-col justify-between px-4 py-4"
      >
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {isMobile && (
            <div className="flex items-center justify-between pb-1">
              <span className="text-base font-semibold leading-normal">
                Campaign navigation
              </span>
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
          )}

          {sections.map((section, index) => {
            const isExpanded = expandedSectionIds.includes(section.id);
            return (
              <div
                key={section.id}
                className={cn(
                  "flex flex-col",
                  index > 0 &&
                    (isPrimarySurface
                      ? "border-t border-primary-foreground/15 pt-4"
                      : "border-t border-border pt-4")
                )}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => handleToggleSection(section.id)}
                  className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-left transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span
                    className={cn(
                      "text-sm font-semibold leading-normal",
                      isPrimarySurface
                        ? "text-primary-foreground/85"
                        : "text-muted-foreground"
                    )}
                  >
                    {section.title}
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-md",
                      isPrimarySurface
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}
                  >
                    {isExpanded ? (
                      <Minus className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Plus className="h-4 w-4" strokeWidth={2} />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-1 flex flex-col gap-1">
                        {section.items.map((item) => {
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
                                isPrimarySurface
                                  ? isActive
                                    ? "text-primary-foreground"
                                    : "text-primary-foreground/85 hover:bg-primary-foreground/10"
                                  : isActive
                                  ? "text-primary"
                                  : "text-foreground hover:bg-accent"
                              )}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId={`${navSpringId}-${
                                    isMobile ? "m" : "d"
                                  }`}
                                  transition={{
                                    type: "spring",
                                    stiffness: 380,
                                    damping: 30,
                                  }}
                                  className={cn(
                                    "absolute inset-0 rounded-xl",
                                    isPrimarySurface
                                      ? "bg-primary-foreground/20"
                                      : "bg-primary/10"
                                  )}
                                />
                              )}
                              <span className="relative z-10 flex min-w-0 items-center gap-3">
                                <span
                                  className={cn(
                                    isPrimarySurface
                                      ? "text-primary-foreground/90"
                                      : isActive
                                      ? "text-primary"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {renderNavIcon(item.icon)}
                                </span>
                                <span className="truncate">{item.label}</span>
                              </span>

                              {item.badge && (
                                <span
                                  className={cn(
                                    "relative z-10 shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium leading-normal",
                                    isPrimarySurface
                                      ? "bg-primary-foreground/20 text-primary-foreground"
                                      : "bg-primary/10 text-primary"
                                  )}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Workspace Switcher */}
        {activeWorkspace && (
          <div className="relative mt-4 pt-2">
            <AnimatePresence initial={false}>
              {workspaceMenuOpen && (
                <motion.div
                  id={workspaceMenuId}
                  role="menu"
                  aria-label="Switch marketing workspace"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                >
                  {workspaces.map((ws) => {
                    const isSelected = ws.id === activeWorkspace.id;
                    return (
                      <button
                        key={ws.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActiveWorkspaceId(ws.id);
                          setWorkspaceMenuOpen(false);
                          onWorkspaceChange?.(ws);
                        }}
                        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold leading-normal text-foreground">
                            {ws.name}
                          </p>
                          <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                            {ws.accountId}
                          </p>
                        </div>
                        {isSelected && (
                          <Check
                            className="h-4 w-4 shrink-0 text-primary"
                            strokeWidth={2}
                          />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              aria-expanded={workspaceMenuOpen}
              aria-controls={workspaceMenuId}
              whileTap={{ scale: 0.98 }}
              onClick={() => setWorkspaceMenuOpen((prev) => !prev)}
              className={cn(
                "flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isPrimarySurface
                  ? "border-primary-foreground/20 bg-primary-foreground/10 hover:bg-primary-foreground/15"
                  : "border-border bg-background hover:bg-accent/50"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold leading-normal",
                    isPrimarySurface
                      ? "bg-primary-foreground text-primary"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {activeWorkspace.monogram}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-normal">
                    {activeWorkspace.name}
                  </p>
                  <p
                    className={cn(
                      "truncate text-sm font-normal leading-normal",
                      isPrimarySurface
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}
                  >
                    {activeWorkspace.accountId}
                  </p>
                </div>
              </div>
              <ChevronsUpDown
                className={cn(
                  "h-4 w-4 shrink-0",
                  isPrimarySurface
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground"
                )}
                strokeWidth={2}
              />
            </motion.button>
          </div>
        )}
      </aside>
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
              <CampaignBrandMark />
            </span>
            <span className="truncate text-base font-semibold leading-normal text-foreground">
              {activeWorkspace?.name ?? "Campaigns"}
            </span>
          </div>
          <button
            type="button"
            aria-label="Open campaign navigation drawer"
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
          {renderDualRail(false)}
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
                className="flex h-full max-w-full overflow-x-auto shadow-lg"
              >
                {renderDualRail(true)}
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

export default CampaignGroupsSidebar;
