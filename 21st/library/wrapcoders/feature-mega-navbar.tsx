"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  CircleDollarSign,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  PieChart,
  PlayCircle,
  Rocket,
  Settings,
  ShieldCheck,
  Smile,
  TrendingUp,
  User,
  Users,
  Workflow,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for menu items.
 */
export type FeatureMegaIconKey =
  | "reports"
  | "dashboard"
  | "segmentation"
  | "analytics"
  | "convert"
  | "engage"
  | "retain"
  | "grow"
  | "blog"
  | "stories"
  | "tutorials"
  | "docs"
  | "layers"
  | "workflow"
  | "shield";

/**
 * Supported custom geometric integration mark keys.
 */
export type FeatureIntegrationIconKey =
  | "canvas"
  | "vector"
  | "specflow"
  | "protolab";

/**
 * Top announcement banner configuration.
 */
export interface FeatureAnnouncementConfig {
  /** Whether the announcement bar is shown initially. */
  enabled?: boolean;
  /** Primary announcement text before the link. */
  text: string;
  /** Clickable link text inside the announcement bar. */
  linkLabel: string;
  /** Target URL for the announcement link. */
  href: string;
}

/**
 * Single entry inside a mega-menu column.
 */
export interface FeatureMegaMenuItem {
  /** Unique item identifier. */
  id: string;
  /** Short item title. */
  title: string;
  /** Concise one-line item description. */
  description: string;
  /** Target URL for the item. */
  href: string;
  /** Optional pill badge text such as "New". */
  badge?: string;
  /** Icon key rendered beside the item title. */
  icon: FeatureMegaIconKey;
}

/**
 * Column of links inside the mega-menu panel.
 */
export interface FeatureMegaMenuColumn {
  /** Unique column identifier. */
  id: string;
  /** Column header label. */
  heading: string;
  /** Items displayed inside this column. */
  items: FeatureMegaMenuItem[];
}

/**
 * Integration shortcut item shown in the right-hand mega-menu column.
 */
export interface FeatureIntegrationItem {
  /** Unique integration identifier. */
  id: string;
  /** Integration name. */
  name: string;
  /** Target URL for the integration. */
  href: string;
  /** Geometric SVG mark key. */
  icon: FeatureIntegrationIconKey;
}

/**
 * Complete mega-menu panel payload mapped to a dropdown nav item.
 */
export interface FeatureMegaMenuPanel {
  /** Three primary link columns on the left. */
  columns: FeatureMegaMenuColumn[];
  /** Title for the right-hand integrations column. */
  integrationsHeading: string;
  /** Featured integration items. */
  integrations: FeatureIntegrationItem[];
  /** Primary button label below integrations. */
  integrationsCtaLabel: string;
  /** Primary button href below integrations. */
  integrationsCtaHref: string;
}

/**
 * Top-level navigation item configuration.
 */
export interface FeatureNavItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Target URL when item is a direct link. */
  href: string;
  /** Optional mega-menu panel attached to this navigation item. */
  menu?: FeatureMegaMenuPanel;
}

/**
 * Signed-in user profile summary for the right-side avatar trigger.
 */
export interface FeatureNavbarUser {
  /** Display name. */
  name: string;
  /** Email address. */
  email: string;
  /** Short role or workspace label. */
  role: string;
}

/**
 * Props for the FeatureMegaNavbar component.
 */
export interface FeatureMegaNavbarProps {
  /** Brand display name next to the geometric mark. */
  brandName?: string;
  /** Brand link href. */
  brandHref?: string;
  /** Dismissible top announcement banner configuration. */
  announcement?: FeatureAnnouncementConfig;
  /** Top-level navigation items. */
  navItems?: FeatureNavItem[];
  /** Signed-in user info shown in the avatar menu. */
  user?: FeatureNavbarUser;
  /** Mega-menu key open on initial mount, or null for closed. */
  defaultOpenMenu?: string | null;
  /** Item id highlighted inside the mega-menu by default. */
  defaultActiveItemId?: string;
  /** Integration id highlighted inside the integrations column by default. */
  defaultActiveIntegrationId?: string;
  /** Optional extra classes on the outer header wrapper. */
  className?: string;
  /** Callback fired when the announcement bar is dismissed. */
  onDismissAnnouncement?: () => void;
  /** Callback fired when a mega-menu or nav item is clicked. */
  onSelectItem?: (itemId: string, href: string) => void;
  /** Callback fired when the integrations CTA button is clicked. */
  onViewAllIntegrations?: () => void;
  /** Callback fired when a user menu action is selected. */
  onUserAction?: (action: "profile" | "settings" | "signout") => void;
}

const DEFAULT_ANNOUNCEMENT: FeatureAnnouncementConfig = {
  enabled: true,
  text: "We just launched a new feature! Check out the",
  linkLabel: "new dashboard.",
  href: "#new-dashboard",
};

const HOW_IT_WORKS_PANEL: FeatureMegaMenuPanel = {
  columns: [
    {
      id: "capture",
      heading: "Data capture",
      items: [
        {
          id: "sdk-setup",
          title: "Lightweight SDK",
          description: "Track page views and events in minutes.",
          href: "#sdk-setup",
          icon: "layers",
        },
        {
          id: "schema-sync",
          title: "Schema validation",
          description: "Keep incoming event payloads clean.",
          href: "#schema-sync",
          icon: "shield",
        },
        {
          id: "flow-routing",
          title: "Live event routing",
          description: "Forward streams to downstream tools.",
          href: "#flow-routing",
          icon: "workflow",
        },
        {
          id: "workspace-roles",
          title: "Role permissions",
          description: "Control access across product squads.",
          href: "#workspace-roles",
          icon: "analytics",
        },
      ],
    },
    {
      id: "analyze",
      heading: "Analysis",
      items: [
        {
          id: "funnels",
          title: "Conversion funnels",
          description: "Inspect every drop-off step clearly.",
          href: "#funnels",
          icon: "convert",
        },
        {
          id: "cohorts",
          title: "Cohort retention",
          description: "Compare weekly active customer groups.",
          href: "#cohorts",
          icon: "retain",
        },
        {
          id: "alerts",
          title: "Anomaly alerts",
          description: "Catch sudden metric shifts early.",
          href: "#alerts",
          badge: "New",
          icon: "grow",
        },
        {
          id: "exports",
          title: "Scheduled exports",
          description: "Send CSV summaries to stakeholders.",
          href: "#exports",
          icon: "reports",
        },
      ],
    },
    {
      id: "guides",
      heading: "Onboarding",
      items: [
        {
          id: "quickstart",
          title: "Quickstart guide",
          description: "Deploy your first workspace project.",
          href: "#quickstart",
          icon: "docs",
        },
        {
          id: "walkthroughs",
          title: "Video walkthroughs",
          description: "Short clips for common reporting setups.",
          href: "#walkthroughs",
          icon: "tutorials",
        },
        {
          id: "benchmarks",
          title: "Industry benchmarks",
          description: "Compare activation and churn medians.",
          href: "#benchmarks",
          icon: "blog",
        },
        {
          id: "office-hours",
          title: "Live office hours",
          description: "Weekly Q&A with solution engineers.",
          href: "#office-hours",
          icon: "stories",
        },
      ],
    },
  ],
  integrationsHeading: "Integrations",
  integrations: [
    { id: "canvas", name: "Canvas Studio", href: "#canvas-studio", icon: "canvas" },
    { id: "vector", name: "Vector Pro", href: "#vector-pro", icon: "vector" },
    { id: "specflow", name: "SpecFlow", href: "#specflow", icon: "specflow" },
    { id: "protolab", name: "ProtoLab", href: "#protolab", icon: "protolab" },
  ],
  integrationsCtaLabel: "View all",
  integrationsCtaHref: "#integrations",
};

const PRODUCTS_PANEL: FeatureMegaMenuPanel = {
  columns: [
    {
      id: "products",
      heading: "Products",
      items: [
        {
          id: "interactive-reports",
          title: "Interactive reports",
          description: "Learn about your users.",
          href: "#interactive-reports",
          icon: "reports",
        },
        {
          id: "team-dashboard",
          title: "Team dashboard",
          description: "Monitor your metrics.",
          href: "#team-dashboard",
          icon: "dashboard",
        },
        {
          id: "limitless-segmentation",
          title: "Limitless segmentation",
          description: "Surface hidden trends.",
          href: "#limitless-segmentation",
          icon: "segmentation",
        },
        {
          id: "group-analytics",
          title: "Group analytics",
          description: "Measure B2B account health.",
          href: "#group-analytics",
          icon: "analytics",
        },
      ],
    },
    {
      id: "use-cases",
      heading: "Use cases",
      items: [
        {
          id: "convert",
          title: "Convert",
          description: "Analyze conversion rates.",
          href: "#convert",
          icon: "convert",
        },
        {
          id: "engage",
          title: "Engage",
          description: "Measure active usage.",
          href: "#engage",
          icon: "engage",
        },
        {
          id: "retain",
          title: "Retain",
          description: "Find retention drivers.",
          href: "#retain",
          icon: "retain",
        },
        {
          id: "grow",
          title: "Grow",
          description: "Grow your user base faster.",
          href: "#grow",
          badge: "New",
          icon: "grow",
        },
      ],
    },
    {
      id: "resources",
      heading: "Resources",
      items: [
        {
          id: "blog",
          title: "Blog",
          description: "The latest industry news.",
          href: "#blog",
          icon: "blog",
        },
        {
          id: "customer-stories",
          title: "Customer stories",
          description: "Learn how our customers work.",
          href: "#customer-stories",
          icon: "stories",
        },
        {
          id: "video-tutorials",
          title: "Video tutorials",
          description: "New features and techniques.",
          href: "#video-tutorials",
          badge: "New",
          icon: "tutorials",
        },
        {
          id: "documentation",
          title: "Documentation",
          description: "Setup guides and API specs.",
          href: "#documentation",
          icon: "docs",
        },
      ],
    },
  ],
  integrationsHeading: "Integrations",
  integrations: [
    { id: "canvas", name: "Canvas Studio", href: "#canvas-studio", icon: "canvas" },
    { id: "vector", name: "Vector Pro", href: "#vector-pro", icon: "vector" },
    { id: "specflow", name: "SpecFlow", href: "#specflow", icon: "specflow" },
    { id: "protolab", name: "ProtoLab", href: "#protolab", icon: "protolab" },
  ],
  integrationsCtaLabel: "View all",
  integrationsCtaHref: "#integrations",
};

const DEFAULT_NAV_ITEMS: FeatureNavItem[] = [
  { id: "home", label: "Home", href: "#home" },
  {
    id: "how-it-works",
    label: "How it works",
    href: "#how-it-works",
    menu: HOW_IT_WORKS_PANEL,
  },
  {
    id: "products",
    label: "Products",
    href: "#products",
    menu: PRODUCTS_PANEL,
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
];

const DEFAULT_USER: FeatureNavbarUser = {
  name: "Daniel Mercer",
  email: "daniel@northstar.app",
  role: "Product Lead",
};

function renderMenuIcon(icon: FeatureMegaIconKey) {
  const iconProps = {
    className: "h-4 w-4 shrink-0",
    strokeWidth: 2,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "reports":
      return <BarChart3 {...iconProps} />;
    case "dashboard":
      return <LayoutDashboard {...iconProps} />;
    case "segmentation":
      return <PieChart {...iconProps} />;
    case "analytics":
      return <Users {...iconProps} />;
    case "convert":
      return <CircleDollarSign {...iconProps} />;
    case "engage":
      return <MessageCircle {...iconProps} />;
    case "retain":
      return <TrendingUp {...iconProps} />;
    case "grow":
      return <Rocket {...iconProps} />;
    case "blog":
      return <FileText {...iconProps} />;
    case "stories":
      return <Smile {...iconProps} />;
    case "tutorials":
      return <PlayCircle {...iconProps} />;
    case "docs":
      return <BookOpen {...iconProps} />;
    case "layers":
      return <Layers {...iconProps} />;
    case "workflow":
      return <Workflow {...iconProps} />;
    case "shield":
      return <ShieldCheck {...iconProps} />;
  }
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 28 28"
      className="h-7 w-7 shrink-0 text-primary"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="7"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M7 18.5C9.5 13 13 9.5 21 8.5C18.5 14.5 14.5 18 7 18.5Z"
        fill="currentColor"
      />
      <path
        d="M9 20.5C12.5 17 16 14.5 20.5 13.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IntegrationMark({ icon }: { icon: FeatureIntegrationIconKey }) {
  switch (icon) {
    case "canvas":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary" fill="none" aria-hidden="true">
          <rect x="4" y="3" width="7" height="7" rx="3.5" fill="currentColor" />
          <rect x="13" y="3" width="7" height="7" rx="3.5" fill="currentColor" fillOpacity="0.45" />
          <rect x="4" y="12" width="7" height="7" rx="3.5" fill="currentColor" fillOpacity="0.7" />
          <circle cx="16.5" cy="15.5" r="3.5" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );
    case "vector":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-foreground" fill="none" aria-hidden="true">
          <polygon
            points="12,3 21,9.5 12,21 3,9.5"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M3 9.5H21" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "specflow":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-foreground" fill="none" aria-hidden="true">
          <path
            d="M4 15.5C7 9.5 13.5 6.5 20 8.5C17 14.5 11.5 18 4 15.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="11.5" r="1.75" fill="currentColor" />
        </svg>
      );
    case "protolab":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary" fill="none" aria-hidden="true">
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="4.5"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <circle cx="9.25" cy="9.5" r="1.25" fill="currentColor" />
          <path
            d="M9.25 12.25V16.5M12.75 16.5V13.5C12.75 12.5 13.5 11.75 14.5 11.75C15.5 11.75 16.25 12.5 16.25 13.5V16.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function AvatarPortrait() {
  return (
    <svg viewBox="0 0 36 36" className="h-full w-full" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="18" className="fill-muted" />
      <circle cx="18" cy="14" r="5.5" className="fill-foreground/75" />
      <path
        d="M8.5 30.5C9.8 24.8 13.4 22 18 22C22.6 22 26.2 24.8 27.5 30.5"
        className="fill-foreground/75"
      />
    </svg>
  );
}

/**
 * Full-width feature navigation bar with a dismissible top announcement banner,
 * dropdown mega-menu panels, integrations rail, user account menu, and mobile drawer.
 */
export function FeatureMegaNavbar({
  brandName = "Northstar UI",
  brandHref = "#home",
  announcement = DEFAULT_ANNOUNCEMENT,
  navItems = DEFAULT_NAV_ITEMS,
  user = DEFAULT_USER,
  defaultOpenMenu = null,
  defaultActiveItemId = "team-dashboard",
  defaultActiveIntegrationId = "canvas",
  className,
  onDismissAnnouncement,
  onSelectItem,
  onViewAllIntegrations,
  onUserAction,
}: FeatureMegaNavbarProps) {
  const [bannerVisible, setBannerVisible] = useState(
    announcement?.enabled ?? true
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(defaultOpenMenu);
  const [activeItemId, setActiveItemId] = useState<string>(defaultActiveItemId);
  const [activeIntegrationId, setActiveIntegrationId] = useState<string>(
    defaultActiveIntegrationId
  );
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileAccordionId, setMobileAccordionId] = useState<string | null>(
    defaultOpenMenu
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const megaMenuId = useId();
  const userMenuId = useId();
  const mobileDrawerId = useId();

  useEffect(() => {
    setOpenMenuId(defaultOpenMenu);
    setMobileAccordionId(defaultOpenMenu);
  }, [defaultOpenMenu]);

  useEffect(() => {
    setBannerVisible(announcement?.enabled ?? true);
  }, [announcement?.enabled]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setUserMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
        setUserMenuOpen(false);
        setMobileDrawerOpen(false);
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

  const activeNav = navItems.find((item) => item.id === openMenuId);
  const activePanel = activeNav?.menu ?? null;

  const handleToggleMenu = (id: string) => {
    setUserMenuOpen(false);
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  const handleDismissBanner = () => {
    setBannerVisible(false);
    onDismissAnnouncement?.();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn(
          "relative w-full font-sans text-foreground",
          className
        )}
      >
        <header className="w-full border-b border-border bg-card">
          <AnimatePresence initial={false}>
            {bannerVisible && announcement && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden bg-primary text-primary-foreground"
              >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
                  <div className="hidden w-11 sm:block" aria-hidden="true" />
                  <p className="flex-1 text-center text-xs font-medium leading-normal sm:text-sm">
                    <span>{announcement.text} </span>
                    <a
                      href={announcement.href}
                      onClick={() =>
                        onSelectItem?.("announcement", announcement.href)
                      }
                      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary rounded-sm"
                    >
                      {announcement.linkLabel}
                    </a>
                  </p>
                  <button
                    type="button"
                    onClick={handleDismissBanner}
                    aria-label="Dismiss announcement"
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <nav
            aria-label="Primary navigation"
            className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
          >
            <div className="flex items-center gap-8">
              <a
                href={brandHref}
                onClick={() => onSelectItem?.("brand", brandHref)}
                className="inline-flex items-center gap-2.5 rounded-lg py-1 text-base font-semibold tracking-tight text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <BrandMark />
                <span>{brandName}</span>
              </a>

              <ul className="hidden items-center gap-1 lg:flex">
                {navItems.map((item) => {
                  const hasMenu = Boolean(item.menu);
                  const isOpen = openMenuId === item.id;

                  if (!hasMenu) {
                    return (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          onClick={() => {
                            setOpenMenuId(null);
                            onSelectItem?.(item.id, item.href);
                          }}
                          className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {item.label}
                        </a>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={megaMenuId}
                        onClick={() => handleToggleMenu(item.id)}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          isOpen
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            isOpen && "rotate-180"
                          )}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  aria-controls={userMenuId}
                  onClick={() => {
                    setOpenMenuId(null);
                    setUserMenuOpen((prev) => !prev);
                  }}
                  className="inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center overflow-hidden rounded-full border border-border bg-muted transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <AvatarPortrait />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      id={userMenuId}
                      role="menu"
                      aria-label="Account options"
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                    >
                      <div className="flex items-center gap-3 px-2.5 py-2">
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border">
                          <AvatarPortrait />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="my-1.5 border-t border-border" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onUserAction?.("profile");
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <User
                          className="h-4 w-4 text-muted-foreground"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Profile</span>
                        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs leading-normal text-muted-foreground">
                          {user.role}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onUserAction?.("settings");
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <Settings
                          className="h-4 w-4 text-muted-foreground"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Workspace settings</span>
                      </button>

                      <div className="my-1.5 border-t border-border" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onUserAction?.("signout");
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <LogOut
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Sign out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                aria-label={
                  mobileDrawerOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
                aria-expanded={mobileDrawerOpen}
                aria-controls={mobileDrawerId}
                onClick={() => setMobileDrawerOpen((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
              >
                {mobileDrawerOpen ? (
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          <AnimatePresence initial={false}>
            {activePanel && (
              <motion.div
                id={megaMenuId}
                key={activeNav?.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="hidden border-t border-border bg-card lg:block"
              >
                <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6 px-6 py-8 lg:px-8">
                  <div className="col-span-9 grid grid-cols-3 gap-6">
                    {activePanel.columns.map((column) => (
                      <div key={column.id} className="space-y-3">
                        <p className="px-3 text-xs font-semibold tracking-wide text-primary">
                          {column.heading}
                        </p>
                        <ul className="space-y-1">
                          {column.items.map((item) => {
                            const isActive = activeItemId === item.id;
                            return (
                              <li key={item.id}>
                                <a
                                  href={item.href}
                                  onMouseEnter={() => setActiveItemId(item.id)}
                                  onFocus={() => setActiveItemId(item.id)}
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    onSelectItem?.(item.id, item.href);
                                  }}
                                  className={cn(
                                    "group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                    isActive
                                      ? "bg-muted/80 text-foreground"
                                      : "hover:bg-muted/60"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                                      isActive
                                        ? "border-primary/25 bg-background text-primary"
                                        : "border-border bg-muted/40 text-muted-foreground group-hover:text-foreground"
                                    )}
                                  >
                                    {renderMenuIcon(item.icon)}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-semibold leading-normal text-foreground">
                                        {item.title}
                                      </span>
                                      {item.badge && (
                                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                          {item.badge}
                                        </span>
                                      )}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-normal text-muted-foreground">
                                      {item.description}
                                    </span>
                                  </span>
                                  <ArrowRight
                                    className={cn(
                                      "mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-opacity",
                                      isActive
                                        ? "opacity-100 text-foreground"
                                        : "opacity-0 group-hover:opacity-100"
                                    )}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="col-span-3 flex flex-col justify-between gap-4 border-l border-border pl-6">
                    <div className="space-y-3">
                      <p className="px-3 text-xs font-semibold tracking-wide text-primary">
                        {activePanel.integrationsHeading}
                      </p>
                      <ul className="space-y-1.5">
                        {activePanel.integrations.map((integration) => {
                          const isActive =
                            activeIntegrationId === integration.id;
                          return (
                            <li key={integration.id}>
                              <a
                                href={integration.href}
                                onMouseEnter={() =>
                                  setActiveIntegrationId(integration.id)
                                }
                                onFocus={() =>
                                  setActiveIntegrationId(integration.id)
                                }
                                onClick={() => {
                                  setActiveIntegrationId(integration.id);
                                  onSelectItem?.(
                                    integration.id,
                                    integration.href
                                  );
                                }}
                                className={cn(
                                  "group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  isActive
                                    ? "bg-muted/80 text-foreground"
                                    : "hover:bg-muted/60"
                                )}
                              >
                                <span className="flex items-center gap-3">
                                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                                    <IntegrationMark icon={integration.icon} />
                                  </span>
                                  <span className="text-sm font-semibold text-foreground">
                                    {integration.name}
                                  </span>
                                </span>
                                <ArrowRight
                                  className={cn(
                                    "h-4 w-4 shrink-0 text-muted-foreground transition-opacity",
                                    isActive
                                      ? "opacity-100 text-foreground"
                                      : "opacity-0 group-hover:opacity-100"
                                  )}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <a
                      href={activePanel.integrationsCtaHref}
                      onClick={() => onViewAllIntegrations?.()}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span>{activePanel.integrationsCtaLabel}</span>
                      <ArrowRight
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {mobileDrawerOpen && (
              <motion.div
                id={mobileDrawerId}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-border bg-card lg:hidden"
              >
                <div className="space-y-2 px-4 py-4">
                  {navItems.map((item) => {
                    const hasMenu = Boolean(item.menu);
                    const isExpanded = mobileAccordionId === item.id;

                    if (!hasMenu) {
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            setMobileDrawerOpen(false);
                            onSelectItem?.(item.id, item.href);
                          }}
                          className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {item.label}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-border bg-background/50"
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setMobileAccordionId((prev) =>
                              prev === item.id ? null : item.id
                            )
                          }
                          className="flex min-h-11 w-full items-center justify-between px-3 py-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              isExpanded && "rotate-180"
                            )}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </button>

                        {isExpanded && item.menu && (
                          <div className="space-y-4 border-t border-border px-3 py-3">
                            {item.menu.columns.map((column) => (
                              <div key={column.id} className="space-y-1.5">
                                <p className="px-1 text-xs font-semibold text-primary">
                                  {column.heading}
                                </p>
                                <div className="space-y-1">
                                  {column.items.map((subItem) => (
                                    <a
                                      key={subItem.id}
                                      href={subItem.href}
                                      onClick={() => {
                                        setActiveItemId(subItem.id);
                                        setMobileDrawerOpen(false);
                                        onSelectItem?.(
                                          subItem.id,
                                          subItem.href
                                        );
                                      }}
                                      className="flex min-h-11 items-start gap-3 rounded-xl px-2 py-2 leading-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                                        {renderMenuIcon(subItem.icon)}
                                      </span>
                                      <span className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                                          <span>{subItem.title}</span>
                                          {subItem.badge && (
                                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                              {subItem.badge}
                                            </span>
                                          )}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                          {subItem.description}
                                        </span>
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <div className="space-y-2 border-t border-border pt-3">
                              <p className="px-1 text-xs font-semibold text-primary">
                                {item.menu.integrationsHeading}
                              </p>
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {item.menu.integrations.map((integration) => (
                                  <a
                                    key={integration.id}
                                    href={integration.href}
                                    onClick={() => {
                                      setMobileDrawerOpen(false);
                                      onSelectItem?.(
                                        integration.id,
                                        integration.href
                                      );
                                    }}
                                    className="flex min-h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  >
                                    <IntegrationMark icon={integration.icon} />
                                    <span>{integration.name}</span>
                                  </a>
                                ))}
                              </div>
                              <a
                                href={item.menu.integrationsCtaHref}
                                onClick={() => {
                                  setMobileDrawerOpen(false);
                                  onViewAllIntegrations?.();
                                }}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <span>{item.menu.integrationsCtaLabel}</span>
                                <ArrowRight
                                  className="h-4 w-4"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
    </MotionConfig>
  );
}

export default FeatureMegaNavbar;
