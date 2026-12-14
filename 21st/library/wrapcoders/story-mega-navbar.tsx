"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  FileText,
  Flag,
  Layers,
  Menu,
  MessageSquare,
  Pause,
  Play,
  PlayCircle,
  Scale,
  Smile,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for story mega-menu entries.
 */
export type StoryMegaIconKey =
  | "blog"
  | "stories"
  | "tutorials"
  | "docs"
  | "about"
  | "careers"
  | "community"
  | "legal"
  | "layers"
  | "terminal"
  | "sparkles"
  | "compass"
  | "file";

/**
 * Top dismissible announcement banner configuration.
 */
export interface StoryAnnouncementConfig {
  /** Whether the announcement bar is visible on initial mount. */
  enabled?: boolean;
  /** Main announcement copy. */
  text: string;
  /** Action link label inside the banner. */
  linkLabel: string;
  /** Action link destination. */
  href: string;
}

/**
 * Single link entry inside a StoryMegaNavbar menu column.
 */
export interface StoryMegaMenuItem {
  /** Unique item identifier. */
  id: string;
  /** Visible item title. */
  title: string;
  /** Supporting two-line description. */
  description: string;
  /** Target URL. */
  href: string;
  /** Optional pill badge shown beside the title (e.g. "We're hiring"). */
  badge?: string;
  /** Lucide icon key. */
  icon: StoryMegaIconKey;
}

/**
 * Column grouping inside the expanded mega menu.
 */
export interface StoryMegaMenuColumn {
  /** Unique column identifier. */
  id: string;
  /** Uppercase column heading. */
  heading: string;
  /** Menu items inside the column. */
  items: StoryMegaMenuItem[];
}

/**
 * Featured video story card shown on the right side of the mega menu.
 */
export interface StoryFeaturedVideo {
  /** Eyebrow label above the story card. */
  eyebrow: string;
  /** Link label in the top-right corner of the card. */
  allLinkLabel: string;
  /** Target URL for the top-right link. */
  allLinkHref: string;
  /** Featured customer or topic name. */
  companyName: string;
  /** Concise summary excerpt. */
  summary: string;
  /** Speaker name shown when video preview mode is active. */
  speakerName: string;
  /** Speaker role shown when video preview mode is active. */
  speakerRole: string;
  /** Formatted total duration string. */
  duration: string;
  /** Preview highlight caption shown during playback. */
  previewCaption: string;
}

/**
 * Mega-menu payload mapped to a dropdown nav item.
 */
export interface StoryMegaMenuPanel {
  /** Two link columns rendered on the left side. */
  columns: [StoryMegaMenuColumn, StoryMegaMenuColumn];
  /** Featured video card rendered on the right side. */
  featured: StoryFeaturedVideo;
}

/**
 * Top-level navigation item configuration.
 */
export interface StoryNavItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible link or trigger label. */
  label: string;
  /** Destination URL when clicked as a link. */
  href: string;
  /** Optional mega-menu panel configuration. */
  menu?: StoryMegaMenuPanel;
}

/**
 * Auth action button configuration for Log in and Create account CTAs.
 */
export interface StoryAuthAction {
  /** Button label. */
  label: string;
  /** Destination URL. */
  href: string;
}

/**
 * Props for the StoryMegaNavbar component.
 */
export interface StoryMegaNavbarProps {
  /** Brand display name next to the geometric icon. */
  brandName?: string;
  /** Brand destination URL. */
  brandHref?: string;
  /** Top announcement bar configuration. */
  announcement?: StoryAnnouncementConfig;
  /** Top-level navigation links and dropdowns. */
  navItems?: StoryNavItem[];
  /** Secondary auth button configuration. */
  loginAction?: StoryAuthAction;
  /** Primary CTA button configuration. */
  signupAction?: StoryAuthAction;
  /** Mega-menu key open on initial render, or null for closed. */
  defaultOpenMenu?: string | null;
  /** Menu item id highlighted on initial render. */
  defaultActiveItemId?: string;
  /** Whether the featured story preview starts in active play state. */
  defaultPlaying?: boolean;
  /** Optional additional classes for the outer container. */
  className?: string;
  /** Callback fired when the announcement bar is dismissed. */
  onDismissAnnouncement?: () => void;
  /** Callback fired when any nav or mega-menu link is selected. */
  onSelectItem?: (itemId: string, href: string) => void;
  /** Callback fired when Log in or Create account is clicked. */
  onAuthClick?: (kind: "login" | "signup") => void;
  /** Callback fired when the featured video play/preview toggle is clicked. */
  onToggleVideo?: (playing: boolean) => void;
}

const DEFAULT_ANNOUNCEMENT: StoryAnnouncementConfig = {
  enabled: true,
  text: "Beacon Cloud is now available for iOS!",
  linkLabel: "Download the app",
  href: "#ios-app",
};

const RESOURCES_PANEL: StoryMegaMenuPanel = {
  columns: [
    {
      id: "resources",
      heading: "RESOURCES",
      items: [
        {
          id: "blog",
          title: "Blog",
          description:
            "The latest industry news, updates, interesting articles, and engineering notes.",
          href: "#blog",
          icon: "blog",
        },
        {
          id: "user-stories",
          title: "User stories",
          description:
            "Learn how our customers are shipping faster with steady team cadence.",
          href: "#user-stories",
          icon: "stories",
        },
        {
          id: "video-tutorials",
          title: "Video tutorials",
          description:
            "Get up and running on new features and techniques with guided clips.",
          href: "#video-tutorials",
          icon: "tutorials",
        },
        {
          id: "documentation",
          title: "Documentation",
          description:
            "Setup guides and reference pages written directly by our product team.",
          href: "#documentation",
          icon: "docs",
        },
      ],
    },
    {
      id: "company",
      heading: "COMPANY",
      items: [
        {
          id: "about-us",
          title: "About us",
          description:
            "Learn about our story, mission statement, and public roadmap.",
          href: "#about-us",
          icon: "about",
        },
        {
          id: "careers",
          title: "Careers",
          description:
            "We are always looking for talented people. Join our 100% remote team.",
          href: "#careers",
          badge: "We're hiring",
          icon: "careers",
        },
        {
          id: "community",
          title: "Community",
          description:
            "Join our growing community channels, release rooms, and support forums.",
          href: "#community",
          icon: "community",
        },
        {
          id: "legal",
          title: "Legal",
          description:
            "Read our licensing agreements, privacy policy, and service terms.",
          href: "#legal",
          icon: "legal",
        },
      ],
    },
  ],
  featured: {
    eyebrow: "USER STORIES",
    allLinkLabel: "ALL USER STORIES",
    allLinkHref: "#all-user-stories",
    companyName: "Helios Labs",
    summary:
      "Using Beacon Cloud helped Helios Labs reduce their sprint cycle to two weeks after raising their Series A.",
    speakerName: "Maya Lin",
    speakerRole: "VP Engineering, Helios Labs",
    duration: "02:14",
    previewCaption: "How Helios Labs automated sprint triage across 6 squads",
  },
};

const PRODUCTS_PANEL: StoryMegaMenuPanel = {
  columns: [
    {
      id: "platform",
      heading: "PLATFORM",
      items: [
        {
          id: "workspace-hub",
          title: "Workspace hub",
          description:
            "Organize active releases, sprint boards, and product specs in one place.",
          href: "#workspace-hub",
          icon: "layers",
        },
        {
          id: "release-cli",
          title: "Release CLI",
          description:
            "Run automated deployment checks directly from your terminal.",
          href: "#release-cli",
          icon: "terminal",
        },
        {
          id: "smart-triage",
          title: "Smart triage",
          description:
            "Route incoming customer reports to the right engineering squad.",
          href: "#smart-triage",
          badge: "New",
          icon: "sparkles",
        },
        {
          id: "roadmap-view",
          title: "Roadmap view",
          description:
            "Share quarterly milestones cleanly with internal and external teams.",
          href: "#roadmap-view",
          icon: "compass",
        },
      ],
    },
    {
      id: "workflows",
      heading: "SOLUTIONS",
      items: [
        {
          id: "product-teams",
          title: "Product teams",
          description:
            "Align design specs, issue tracking, and launch checklists.",
          href: "#product-teams",
          icon: "about",
        },
        {
          id: "engineering",
          title: "Engineering",
          description:
            "Connect pull requests, CI previews, and release notes cleanly.",
          href: "#engineering",
          icon: "docs",
        },
        {
          id: "customer-ops",
          title: "Customer ops",
          description:
            "Link support tickets to shipped fixes with full audit history.",
          href: "#customer-ops",
          icon: "community",
        },
        {
          id: "security-review",
          title: "Security and compliance",
          description:
            "Maintain role controls and exportable workspace audit logs.",
          href: "#security-review",
          icon: "legal",
        },
      ],
    },
  ],
  featured: {
    eyebrow: "PRODUCT TOUR",
    allLinkLabel: "WATCH FULL DEMO",
    allLinkHref: "#product-tour",
    companyName: "Beacon Cloud 3.4",
    summary:
      "See how multi-team planning boards and automated release notes stay synchronized.",
    speakerName: "Owen Patel",
    speakerRole: "Product Lead, Beacon Cloud",
    duration: "03:08",
    previewCaption: "Live tour: planning cycles, triage queues, and mobile sync",
  },
};

const BLOG_PANEL: StoryMegaMenuPanel = {
  columns: [
    {
      id: "topics",
      heading: "TOPICS",
      items: [
        {
          id: "engineering-notes",
          title: "Engineering notes",
          description:
            "Architecture write-ups on low-latency sync and local storage.",
          href: "#engineering-notes",
          icon: "docs",
        },
        {
          id: "design-systems",
          title: "Design systems",
          description:
            "Practical patterns for accessible components and keyboard navigation.",
          href: "#design-systems",
          icon: "layers",
        },
        {
          id: "product-releases",
          title: "Product releases",
          description:
            "Monthly changelogs covering desktop, web, and iOS updates.",
          href: "#product-releases",
          badge: "Updated",
          icon: "file",
        },
        {
          id: "team-culture",
          title: "Remote culture",
          description:
            "How distributed product teams run calm weekly planning sessions.",
          href: "#team-culture",
          icon: "community",
        },
      ],
    },
    {
      id: "featured-series",
      heading: "GUIDES",
      items: [
        {
          id: "sprint-playbook",
          title: "Two-week sprint playbook",
          description:
            "Templates for scoping, estimating, and reviewing product cycles.",
          href: "#sprint-playbook",
          icon: "blog",
        },
        {
          id: "incident-reviews",
          title: "Calm incident reviews",
          description:
            "Checklists for clear post-mortems and follow-up action items.",
          href: "#incident-reviews",
          icon: "about",
        },
        {
          id: "api-patterns",
          title: "Webhook reliability",
          description:
            "Idempotency keys, exponential retries, and signature checks.",
          href: "#api-patterns",
          icon: "terminal",
        },
        {
          id: "changelog-guide",
          title: "Writing clear changelogs",
          description:
            "How to communicate breaking changes without noisy announcements.",
          href: "#changelog-guide",
          icon: "tutorials",
        },
      ],
    },
  ],
  featured: {
    eyebrow: "EDITOR PICK",
    allLinkLabel: "READ ALL ARTICLES",
    allLinkHref: "#blog-archive",
    companyName: "Quarterly Dispatch",
    summary:
      "Inside our move to offline-first workspace sync and sub-50ms search indexing.",
    speakerName: "Nora Chen",
    speakerRole: "Staff Systems Engineer",
    duration: "04:15",
    previewCaption: "Walkthrough: local query caching and conflict resolution",
  },
};

const DEFAULT_NAV_ITEMS: StoryNavItem[] = [
  { id: "features", label: "Features", href: "#features" },
  {
    id: "products",
    label: "Products",
    href: "#products",
    menu: PRODUCTS_PANEL,
  },
  {
    id: "resources",
    label: "Resources",
    href: "#resources",
    menu: RESOURCES_PANEL,
  },
  {
    id: "blog",
    label: "Blog",
    href: "#blog",
    menu: BLOG_PANEL,
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "docs", label: "Docs", href: "#docs" },
];

function renderStoryIcon(icon: StoryMegaIconKey) {
  const iconProps = {
    className: "h-4 w-4 shrink-0",
    strokeWidth: 2,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "blog":
      return <BookOpen {...iconProps} />;
    case "stories":
      return <Smile {...iconProps} />;
    case "tutorials":
      return <PlayCircle {...iconProps} />;
    case "docs":
      return <Code2 {...iconProps} />;
    case "about":
      return <Flag {...iconProps} />;
    case "careers":
      return <Briefcase {...iconProps} />;
    case "community":
      return <MessageSquare {...iconProps} />;
    case "legal":
      return <Scale {...iconProps} />;
    case "layers":
      return <Layers {...iconProps} />;
    case "terminal":
      return <Terminal {...iconProps} />;
    case "sparkles":
      return <Sparkles {...iconProps} />;
    case "compass":
      return <Compass {...iconProps} />;
    case "file":
      return <FileText {...iconProps} />;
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
      <circle
        cx="11"
        cy="14"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle
        cx="17"
        cy="14"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

function FeaturedCompanyMark() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0 text-primary"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 13.5L9.5 4.5H15.5L10 13.5H4Z"
        fill="currentColor"
      />
      <path
        d="M9.5 15.5L12.5 10.5H16.5L13.5 15.5H9.5Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </svg>
  );
}

function StoryVideoArtwork({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg
      viewBox="0 0 320 200"
      className="h-full w-full object-cover"
      fill="none"
      aria-hidden="true"
    >
      <rect width="320" height="200" className="fill-muted" />
      <g className="text-primary" opacity="0.22">
        {[0, 1, 2, 3, 4, 5, 6].map((col) =>
          [0, 1, 2, 3].map((row) => (
            <path
              key={`${col}-${row}`}
              d={`M${34 + col * 38} ${44 + row * 38}l8-11h7l-8 11h-7z`}
              fill="currentColor"
            />
          ))
        )}
      </g>
      <circle
        cx="160"
        cy="82"
        r="28"
        className={isPlaying ? "fill-primary/25" : "fill-foreground/15"}
      />
      <circle cx="160" cy="80" r="22" className="fill-foreground/80" />
      <path
        d="M114 200C118 156 136 134 160 134C184 134 202 156 206 200H114Z"
        className="fill-foreground/85"
      />
      <path
        d="M142 68C148 58 172 58 178 68"
        className="stroke-card"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Navigation bar with a dismissible top announcement strip, account CTAs,
 * multi-column mega menu, and an interactive user story video preview card.
 */
export function StoryMegaNavbar({
  brandName = "Beacon Cloud",
  brandHref = "#home",
  announcement = DEFAULT_ANNOUNCEMENT,
  navItems = DEFAULT_NAV_ITEMS,
  loginAction = { label: "Log in", href: "#login" },
  signupAction = { label: "Create account", href: "#create-account" },
  defaultOpenMenu = null,
  defaultActiveItemId = "user-stories",
  defaultPlaying = false,
  className,
  onDismissAnnouncement,
  onSelectItem,
  onAuthClick,
  onToggleVideo,
}: StoryMegaNavbarProps) {
  const [bannerVisible, setBannerVisible] = useState(
    announcement?.enabled ?? true
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(defaultOpenMenu);
  const [activeItemId, setActiveItemId] = useState<string>(defaultActiveItemId);
  const [isPlaying, setIsPlaying] = useState<boolean>(defaultPlaying);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileAccordionId, setMobileAccordionId] = useState<string | null>(
    defaultOpenMenu
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const megaMenuId = useId();
  const mobileDrawerId = useId();

  useEffect(() => {
    setOpenMenuId(defaultOpenMenu);
    setMobileAccordionId(defaultOpenMenu);
  }, [defaultOpenMenu]);

  useEffect(() => {
    setBannerVisible(announcement?.enabled ?? true);
  }, [announcement?.enabled]);

  useEffect(() => {
    setIsPlaying(defaultPlaying);
  }, [defaultPlaying]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setMobileDrawerOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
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
    setOpenMenuId((prev) => (prev === id ? null : id));
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      onToggleVideo?.(next);
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn("relative w-full font-sans text-foreground", className)}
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
                  <p className="flex flex-1 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs font-medium leading-normal sm:text-sm">
                    <span>{announcement.text}</span>
                    <a
                      href={announcement.href}
                      onClick={() =>
                        onSelectItem?.("announcement", announcement.href)
                      }
                      className="inline-flex min-h-11 items-center gap-0.5 rounded-sm font-semibold text-primary-foreground/90 underline-offset-4 transition-opacity hover:underline hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                    >
                      <span>{announcement.linkLabel}</span>
                      <ChevronRight
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </a>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBannerVisible(false);
                      onDismissAnnouncement?.();
                    }}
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
            <div className="flex items-center gap-6">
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
                          "inline-flex min-h-11 items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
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

            <div className="flex items-center gap-2.5">
              <a
                href={loginAction.href}
                onClick={() => onAuthClick?.("login")}
                className="hidden min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex"
              >
                {loginAction.label}
              </a>
              <a
                href={signupAction.href}
                onClick={() => onAuthClick?.("signup")}
                className="hidden min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex"
              >
                {signupAction.label}
              </a>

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
                  {activePanel.columns.map((column) => (
                    <div key={column.id} className="col-span-4 space-y-3">
                      <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
                                  {renderStoryIcon(item.icon)}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-semibold text-foreground">
                                      {item.title}
                                    </span>
                                    {item.badge && (
                                      <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground">
                                        {item.badge}
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-1 block text-xs leading-normal text-muted-foreground">
                                    {item.description}
                                  </span>
                                </span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}

                  <div className="col-span-4">
                    <div className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {activePanel.featured.eyebrow}
                          </span>
                          <a
                            href={activePanel.featured.allLinkHref}
                            onClick={() =>
                              onSelectItem?.(
                                "all-stories",
                                activePanel.featured.allLinkHref
                              )
                            }
                            className="inline-flex items-center gap-0.5 rounded-sm text-xs font-semibold uppercase tracking-wider text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <span>{activePanel.featured.allLinkLabel}</span>
                            <ChevronRight
                              className="h-4 w-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </a>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <FeaturedCompanyMark />
                            <span className="text-sm font-semibold leading-normal text-foreground">
                              {activePanel.featured.companyName}
                            </span>
                          </div>
                          <p className="text-xs leading-normal text-muted-foreground">
                            {activePanel.featured.summary}
                          </p>
                        </div>
                      </div>

                      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-card">
                        <StoryVideoArtwork isPlaying={isPlaying} />

                        {isPlaying && (
                          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-background/90 px-3 py-2 text-xs backdrop-blur-sm">
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-foreground">
                                {activePanel.featured.speakerName}
                              </p>
                              <p className="truncate text-muted-foreground">
                                {activePanel.featured.speakerRole}
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
                              00:42 / {activePanel.featured.duration}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
                          <button
                            type="button"
                            onClick={handleTogglePlay}
                            aria-label={
                              isPlaying
                                ? "Pause user story preview"
                                : "Play user story preview"
                            }
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/95 px-4 py-2 text-xs font-semibold leading-normal text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {isPlaying ? (
                              <Pause
                                className="h-4 w-4 text-primary"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            ) : (
                              <Play
                                className="h-4 w-4 text-primary"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isPlaying ? "Pause preview" : "Watch story"}
                            </span>
                          </button>

                          <span className="rounded-full bg-background/90 px-2 py-1 font-mono text-xs font-medium text-foreground">
                            {activePanel.featured.duration}
                          </span>
                        </div>
                      </div>

                      {isPlaying && (
                        <p className="text-xs text-muted-foreground">
                          {activePanel.featured.previewCaption}
                        </p>
                      )}
                    </div>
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
                <div className="space-y-3 px-4 py-4">
                  <div className="space-y-1.5">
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
                            className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                                  <p className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
                                          {renderStoryIcon(subItem.icon)}
                                        </span>
                                        <span className="min-w-0">
                                          <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                                            <span>{subItem.title}</span>
                                            {subItem.badge && (
                                              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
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
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-2 border-t border-border pt-3 sm:grid-cols-2">
                    <a
                      href={loginAction.href}
                      onClick={() => {
                        setMobileDrawerOpen(false);
                        onAuthClick?.("login");
                      }}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {loginAction.label}
                    </a>
                    <a
                      href={signupAction.href}
                      onClick={() => {
                        setMobileDrawerOpen(false);
                        onAuthClick?.("signup");
                      }}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {signupAction.label}
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
    </MotionConfig>
  );
}

export default StoryMegaNavbar;
