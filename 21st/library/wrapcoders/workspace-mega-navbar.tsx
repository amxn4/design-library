"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Command,
  Flag,
  History,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Pause,
  Play,
  PlayCircle,
  Settings,
  Smile,
  TrendingUp,
  User,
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
 * Supported Lucide icon keys for Products mega-menu items.
 */
export type WorkspaceMenuIconKey =
  | "analytics"
  | "engage"
  | "retain"
  | "blog"
  | "stories"
  | "tutorials"
  | "about"
  | "press"
  | "careers";

/**
 * Thumbnail illustration variant for Resources blog post cards.
 */
export type WorkspaceThumbnailVariant =
  | "grid"
  | "research"
  | "contrast"
  | "blocks"
  | "accessibility"
  | "sprint"
  | "chart"
  | "type"
  | "metrics";

/**
 * Link item inside the Products 3-column mega menu.
 */
export interface WorkspaceProductMenuItem {
  /** Unique item identifier. */
  id: string;
  /** Visible link title. */
  title: string;
  /** Supporting two-line description. */
  description: string;
  /** Destination URL. */
  href: string;
  /** Optional pill badge text such as "We're hiring". */
  badge?: string;
  /** Lucide icon key. */
  icon: WorkspaceMenuIconKey;
}

/**
 * Column inside the Products mega menu.
 */
export interface WorkspaceProductColumn {
  /** Unique column identifier. */
  id: string;
  /** Column header label. */
  heading: string;
  /** Items rendered in this column. */
  items: WorkspaceProductMenuItem[];
}

/**
 * Featured product update video card in the Products mega menu.
 */
export interface WorkspaceUpdateCard {
  /** Card title. */
  title: string;
  /** Card description copy. */
  description: string;
  /** Video preview duration label. */
  duration: string;
  /** Preview caption shown while playing. */
  previewCaption: string;
  /** Changelog link label. */
  changelogLabel: string;
  /** Changelog destination URL. */
  changelogHref: string;
}

/**
 * Blog post card inside the Resources 3x3 mega menu.
 */
export interface WorkspaceBlogPostItem {
  /** Unique post identifier. */
  id: string;
  /** Post headline. */
  title: string;
  /** Concise excerpt below the headline. */
  excerpt: string;
  /** Post destination URL. */
  href: string;
  /** Vector thumbnail variant. */
  thumbnail: WorkspaceThumbnailVariant;
}

/**
 * Signed-in account profile information.
 */
export interface WorkspaceUserProfile {
  /** Display name. */
  name: string;
  /** Email address. */
  email: string;
}

/**
 * Account dropdown action identifiers.
 */
export type WorkspaceAccountAction =
  | "profile"
  | "settings"
  | "shortcuts"
  | "changelog"
  | "community"
  | "support"
  | "api"
  | "logout";

/**
 * Props for the WorkspaceMegaNavbar component.
 */
export interface WorkspaceMegaNavbarProps {
  /** Brand wordmark shown beside the logo icon. */
  brandName?: string;
  /** Brand destination URL. */
  brandHref?: string;
  /** Toggles between signed-out CTAs and signed-in avatar dropdown. */
  signedIn?: boolean;
  /** Signed-in user details shown in the account menu header. */
  user?: WorkspaceUserProfile;
  /** Three columns rendered in the Products mega menu. */
  productColumns?: WorkspaceProductColumn[];
  /** Featured update video card rendered on the right side of Products menu. */
  featuredUpdate?: WorkspaceUpdateCard;
  /** Blog posts rendered in the 3x3 Resources mega menu grid. */
  blogPosts?: WorkspaceBlogPostItem[];
  /** Bottom CTA label in the Resources mega menu. */
  allPostsLabel?: string;
  /** Bottom CTA href in the Resources mega menu. */
  allPostsHref?: string;
  /** Which mega menu is open initially: "products", "resources", or null. */
  defaultOpenMenu?: "products" | "resources" | null;
  /** Whether the signed-in account dropdown starts open. */
  defaultUserMenuOpen?: boolean;
  /** Optional extra classes for the outer header wrapper. */
  className?: string;
  /** Callback fired when any menu item or post is clicked. */
  onSelectItem?: (id: string, href: string) => void;
  /** Callback fired when an account dropdown item is clicked. */
  onUserAction?: (action: WorkspaceAccountAction) => void;
  /** Callback fired when Log in or Sign up is clicked in signed-out mode. */
  onAuthClick?: (kind: "login" | "signup") => void;
  /** Callback fired when the featured update card is dismissed. */
  onDismissUpdate?: () => void;
}

const DEFAULT_USER: WorkspaceUserProfile = {
  name: "Elena Vance",
  email: "elena@lattice.app",
};

const DEFAULT_PRODUCT_COLUMNS: WorkspaceProductColumn[] = [
  {
    id: "use-cases",
    heading: "Use cases",
    items: [
      {
        id: "analytics",
        title: "Analytics",
        description: "Analyze conversion rates and improve your sales.",
        href: "#analytics",
        icon: "analytics",
      },
      {
        id: "engage",
        title: "Engage",
        description: "Measure active usage and target areas for improvement.",
        href: "#engage",
        icon: "engage",
      },
      {
        id: "retain",
        title: "Retain",
        description: "Find retention drivers and keep customers active.",
        href: "#retain",
        icon: "retain",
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
        description: "The latest industry news, updates, and field notes.",
        href: "#blog",
        icon: "blog",
      },
      {
        id: "customer-stories",
        title: "Customer stories",
        description: "Learn how our customers are shipping faster.",
        href: "#customer-stories",
        icon: "stories",
      },
      {
        id: "video-tutorials",
        title: "Video tutorials",
        description: "Get up and running on new features quickly.",
        href: "#video-tutorials",
        icon: "tutorials",
      },
    ],
  },
  {
    id: "company",
    heading: "Company",
    items: [
      {
        id: "about-us",
        title: "About us",
        description: "Learn about our story and our mission statement.",
        href: "#about-us",
        icon: "about",
      },
      {
        id: "press",
        title: "Press",
        description: "News and writings, press releases, and press kits.",
        href: "#press",
        icon: "press",
      },
      {
        id: "careers",
        title: "Careers",
        description: "We are always looking for talented team members.",
        href: "#careers",
        badge: "We're hiring",
        icon: "careers",
      },
    ],
  },
];

const DEFAULT_FEATURED_UPDATE: WorkspaceUpdateCard = {
  title: "We just released an update!",
  description: "Check out the new dashboard view. Pages now load faster.",
  duration: "01:45",
  previewCaption: "Dashboard 2.4 walkthrough: instant filters and faster tables",
  changelogLabel: "Changelog",
  changelogHref: "#changelog",
};

const DEFAULT_BLOG_POSTS: WorkspaceBlogPostItem[] = [
  {
    id: "auto-layout",
    title: "Auto-layout explained",
    excerpt: "Jump right in and get an overview of grid basics and spacing.",
    href: "#post-auto-layout",
    thumbnail: "grid",
  },
  {
    id: "research-process",
    title: "Simplify your user research process",
    excerpt: "As a user research team of two, clear notes keep findings usable.",
    href: "#post-research-process",
    thumbnail: "research",
  },
  {
    id: "dark-mode-contrast",
    title: "Designing accessible dark themes",
    excerpt: "Token hierarchy and surface elevation for crisp low-light UI.",
    href: "#post-dark-mode-contrast",
    thumbnail: "contrast",
  },
  {
    id: "product-design",
    title: "Top techniques to sharpen your product UI",
    excerpt: "The latest habits for readable density and clear visual hierarchy.",
    href: "#post-product-design",
    thumbnail: "blocks",
  },
  {
    id: "inclusive-ux",
    title: "How to build inclusive UX research",
    excerpt: "Practical steps for running accessible usability sessions.",
    href: "#post-inclusive-ux",
    thumbnail: "accessibility",
  },
  {
    id: "calm-retros",
    title: "Running calm weekly sprint reviews",
    excerpt: "Keep team check-ins focused on shipped outcomes and blockers.",
    href: "#post-calm-retros",
    thumbnail: "sprint",
  },
  {
    id: "synthesize-data",
    title: "Synthesize data like a pro through affinity",
    excerpt: "Synthesis turns raw interview quotes into clear product priorities.",
    href: "#post-synthesize-data",
    thumbnail: "chart",
  },
  {
    id: "anatomy-storytelling",
    title: "The anatomy of clear product writing",
    excerpt: "Concise labels and active verbs help users finish tasks faster.",
    href: "#post-anatomy-storytelling",
    thumbnail: "type",
  },
  {
    id: "roadmap-metrics",
    title: "Metrics that guide roadmap choices",
    excerpt: "Measure weekly retention cohorts instead of vanity totals.",
    href: "#post-roadmap-metrics",
    thumbnail: "metrics",
  },
];

function renderProductIcon(icon: WorkspaceMenuIconKey) {
  const iconProps = {
    className: "h-4 w-4 shrink-0",
    strokeWidth: 2,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "analytics":
      return <CheckCircle2 {...iconProps} />;
    case "engage":
      return <Smile {...iconProps} />;
    case "retain":
      return <TrendingUp {...iconProps} />;
    case "blog":
      return <BookOpen {...iconProps} />;
    case "stories":
      return <Zap {...iconProps} />;
    case "tutorials":
      return <PlayCircle {...iconProps} />;
    case "about":
      return <Flag {...iconProps} />;
    case "press":
      return <Newspaper {...iconProps} />;
    case "careers":
      return <Users {...iconProps} />;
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
      <circle cx="14" cy="14" r="11" fill="currentColor" fillOpacity="0.14" />
      <circle cx="14" cy="14" r="7" fill="currentColor" fillOpacity="0.4" />
      <circle cx="16" cy="12" r="4" fill="currentColor" />
    </svg>
  );
}

function AvatarBadge() {
  return (
    <svg viewBox="0 0 36 36" className="h-full w-full" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="18" className="fill-muted" />
      <circle cx="18" cy="13.5" r="5.5" className="fill-foreground/75" />
      <path
        d="M8.5 30.5C9.8 24.8 13.4 22 18 22C22.6 22 26.2 24.8 27.5 30.5"
        className="fill-foreground/75"
      />
    </svg>
  );
}

function UpdatePreviewArtwork({ isPlaying }: { isPlaying: boolean }) {
  return (
    <svg
      viewBox="0 0 280 158"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <rect width="280" height="158" className="fill-muted" />
      <rect x="18" y="18" width="110" height="122" rx="8" className="fill-card" />
      <rect x="28" y="30" width="54" height="8" rx="4" className="fill-primary/35" />
      <rect x="28" y="46" width="88" height="6" rx="3" className="fill-muted-foreground/25" />
      <rect x="28" y="58" width="76" height="6" rx="3" className="fill-muted-foreground/20" />
      <rect x="28" y="76" width="88" height="52" rx="6" className="fill-primary/15" />
      <circle
        cx="196"
        cy="66"
        r="24"
        className={isPlaying ? "fill-primary/25" : "fill-foreground/15"}
      />
      <circle cx="196" cy="64" r="17" className="fill-foreground/80" />
      <path
        d="M158 158C162 122 177 104 196 104C215 104 230 122 234 158H158Z"
        className="fill-foreground/85"
      />
    </svg>
  );
}

function BlogThumbnail({ variant }: { variant: WorkspaceThumbnailVariant }) {
  return (
    <svg viewBox="0 0 96 64" className="h-full w-full" fill="none" aria-hidden="true">
      <rect width="96" height="64" className="fill-muted" />
      {variant === "grid" && (
        <>
          <rect x="12" y="12" width="32" height="18" rx="4" className="fill-card" />
          <rect x="52" y="12" width="32" height="18" rx="4" className="fill-primary/25" />
          <rect x="12" y="36" width="72" height="16" rx="4" className="fill-card" />
        </>
      )}
      {variant === "research" && (
        <>
          <circle cx="32" cy="28" r="12" className="fill-primary/30" />
          <rect x="50" y="16" width="34" height="8" rx="3" className="fill-foreground/70" />
          <rect x="50" y="30" width="26" height="6" rx="3" className="fill-muted-foreground/40" />
          <rect x="18" y="46" width="60" height="6" rx="3" className="fill-card" />
        </>
      )}
      {variant === "contrast" && (
        <>
          <rect x="10" y="10" width="76" height="44" rx="6" className="fill-foreground/85" />
          <circle cx="32" cy="32" r="10" className="fill-primary" />
          <rect x="50" y="24" width="26" height="5" rx="2.5" className="fill-card" />
          <rect x="50" y="34" width="18" height="5" rx="2.5" className="fill-card/60" />
        </>
      )}
      {variant === "blocks" && (
        <>
          <rect x="12" y="12" width="22" height="40" rx="5" className="fill-primary/70" />
          <rect x="38" y="12" width="22" height="24" rx="5" className="fill-primary/35" />
          <rect x="64" y="12" width="20" height="40" rx="5" className="fill-foreground/75" />
          <rect x="38" y="40" width="22" height="12" rx="4" className="fill-card" />
        </>
      )}
      {variant === "accessibility" && (
        <>
          <rect x="16" y="14" width="64" height="36" rx="6" className="fill-primary/20" />
          <circle cx="48" cy="27" r="7" className="fill-primary" />
          <path d="M32 45C35 37 41 35 48 35C55 35 61 37 64 45" className="fill-foreground/75" />
        </>
      )}
      {variant === "sprint" && (
        <>
          <rect x="12" y="14" width="22" height="36" rx="4" className="fill-card" />
          <rect x="37" y="14" width="22" height="36" rx="4" className="fill-card" />
          <rect x="62" y="14" width="22" height="36" rx="4" className="fill-primary/25" />
          <rect x="16" y="20" width="14" height="5" rx="2" className="fill-primary" />
          <rect x="41" y="26" width="14" height="5" rx="2" className="fill-foreground/60" />
          <rect x="66" y="20" width="14" height="5" rx="2" className="fill-primary" />
        </>
      )}
      {variant === "chart" && (
        <>
          <rect x="12" y="10" width="72" height="44" rx="6" className="fill-card" />
          <path
            d="M20 42L36 30L50 35L68 20L76 24"
            className="stroke-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="68" cy="20" r="3" className="fill-primary" />
        </>
      )}
      {variant === "type" && (
        <>
          <rect x="12" y="12" width="72" height="40" rx="6" className="fill-foreground/85" />
          <rect x="20" y="22" width="38" height="6" rx="3" className="fill-card" />
          <rect x="20" y="33" width="52" height="4" rx="2" className="fill-card/65" />
          <rect x="20" y="41" width="30" height="4" rx="2" className="fill-primary" />
        </>
      )}
      {variant === "metrics" && (
        <>
          <rect x="16" y="34" width="12" height="18" rx="3" className="fill-primary/40" />
          <rect x="33" y="24" width="12" height="28" rx="3" className="fill-primary/65" />
          <rect x="50" y="16" width="12" height="36" rx="3" className="fill-primary" />
          <rect x="67" y="28" width="12" height="24" rx="3" className="fill-foreground/70" />
        </>
      )}
    </svg>
  );
}

/**
 * Dual-mode workspace navigation header with signed-out auth CTAs or a signed-in
 * account dropdown menu, switchable Products and Resources mega menus, and mobile drawer.
 */
export function WorkspaceMegaNavbar({
  brandName = "Lattice Workspace",
  brandHref = "#home",
  signedIn = true,
  user = DEFAULT_USER,
  productColumns = DEFAULT_PRODUCT_COLUMNS,
  featuredUpdate = DEFAULT_FEATURED_UPDATE,
  blogPosts = DEFAULT_BLOG_POSTS,
  allPostsLabel = "View all blog posts",
  allPostsHref = "#all-blog-posts",
  defaultOpenMenu = null,
  defaultUserMenuOpen = false,
  className,
  onSelectItem,
  onUserAction,
  onAuthClick,
  onDismissUpdate,
}: WorkspaceMegaNavbarProps) {
  const [isSignedIn, setIsSignedIn] = useState(signedIn);
  const [openMenu, setOpenMenu] = useState<"products" | "resources" | null>(
    defaultOpenMenu
  );
  const [userMenuOpen, setUserMenuOpen] = useState(defaultUserMenuOpen);
  const [activeProductId, setActiveProductId] = useState<string>("analytics");
  const [updateVisible, setUpdateVisible] = useState(true);
  const [updatePlaying, setUpdatePlaying] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<
    "products" | "resources" | null
  >(defaultOpenMenu);

  const rootRef = useRef<HTMLDivElement>(null);
  const megaMenuId = useId();
  const userMenuId = useId();
  const mobileDrawerId = useId();

  useEffect(() => {
    setIsSignedIn(signedIn);
  }, [signedIn]);

  useEffect(() => {
    setOpenMenu(defaultOpenMenu);
    setMobileAccordion(defaultOpenMenu);
  }, [defaultOpenMenu]);

  useEffect(() => {
    setUserMenuOpen(defaultUserMenuOpen);
  }, [defaultUserMenuOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setUserMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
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

  const handleToggleMenu = (target: "products" | "resources") => {
    setUserMenuOpen(false);
    setOpenMenu((prev) => (prev === target ? null : target));
  };

  const handleAccountAction = (action: WorkspaceAccountAction) => {
    setUserMenuOpen(false);
    if (action === "logout") {
      setIsSignedIn(false);
    }
    onUserAction?.(action);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn("relative w-full font-sans text-foreground", className)}
      >
        <header className="w-full border-b border-border bg-card">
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
                <li>
                  <a
                    href="#home"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectItem?.("home", "#home");
                    }}
                    className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Home
                  </a>
                </li>

                <li>
                  <button
                    type="button"
                    aria-expanded={openMenu === "products"}
                    aria-controls={megaMenuId}
                    onClick={() => handleToggleMenu("products")}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      openMenu === "products"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <span>Products</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        openMenu === "products" && "rotate-180"
                      )}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    aria-expanded={openMenu === "resources"}
                    aria-controls={megaMenuId}
                    onClick={() => handleToggleMenu("resources")}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      openMenu === "resources"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <span>Resources</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        openMenu === "resources" && "rotate-180"
                      )}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                </li>

                <li>
                  <a
                    href="#pricing"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectItem?.("pricing", "#pricing");
                    }}
                    className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Pricing
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-2.5">
              {!isSignedIn ? (
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignedIn(true);
                      onAuthClick?.("login");
                    }}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignedIn(true);
                      onAuthClick?.("signup");
                    }}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Sign up
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Open workspace account menu"
                    aria-expanded={userMenuOpen}
                    aria-controls={userMenuId}
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="relative inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-muted transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span className="h-full w-full overflow-hidden rounded-full">
                      <AvatarBadge />
                    </span>
                    <span
                      className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-card"
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        id={userMenuId}
                        role="menu"
                        aria-label="Workspace account menu"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                      >
                        <div className="flex items-center gap-3 px-2.5 py-2">
                          <div className="relative h-10 w-10 shrink-0 rounded-full border border-border">
                            <span className="block h-full w-full overflow-hidden rounded-full">
                              <AvatarBadge />
                            </span>
                            <span
                              className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-popover"
                              aria-hidden="true"
                            />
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
                          onClick={() => handleAccountAction("profile")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <User className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>View profile</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("settings")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Settings className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>Settings</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("shortcuts")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Command className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>Keyboard shortcuts</span>
                        </button>

                        <div className="my-1.5 border-t border-border" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("changelog")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <History className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>Changelog</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("community")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <MessageSquare className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>Community</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("support")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <LifeBuoy className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>Support</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("api")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Code2 className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>API</span>
                        </button>

                        <div className="my-1.5 border-t border-border" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleAccountAction("logout")}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <LogOut className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Log out</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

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
            {openMenu === "products" && (
              <motion.div
                id={megaMenuId}
                key="products"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="hidden border-t border-border bg-card lg:block"
              >
                <div className="mx-auto grid max-w-7xl grid-cols-12">
                  <div
                    className={cn(
                      "grid grid-cols-3 gap-6 px-6 py-8 lg:px-8",
                      updateVisible ? "col-span-8" : "col-span-12"
                    )}
                  >
                    {productColumns.map((column) => (
                      <div key={column.id} className="space-y-3">
                        <p className="px-3 text-xs font-semibold tracking-wide text-primary">
                          {column.heading}
                        </p>
                        <ul className="space-y-1">
                          {column.items.map((item) => {
                            const isActive = activeProductId === item.id;
                            return (
                              <li key={item.id}>
                                <a
                                  href={item.href}
                                  onMouseEnter={() =>
                                    setActiveProductId(item.id)
                                  }
                                  onFocus={() => setActiveProductId(item.id)}
                                  onClick={() => {
                                    setActiveProductId(item.id);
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
                                    {renderProductIcon(item.icon)}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-semibold text-foreground">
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
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {updateVisible && (
                    <div className="col-span-4 border-l border-border bg-muted/40 p-6">
                      <div className="space-y-4">
                        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-card">
                          <UpdatePreviewArtwork isPlaying={updatePlaying} />

                          {updatePlaying && (
                            <div className="absolute inset-x-0 top-0 bg-background/90 px-3 py-2 text-xs backdrop-blur-sm">
                              <p className="truncate font-medium text-foreground">
                                {featuredUpdate.previewCaption}
                              </p>
                            </div>
                          )}

                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
                            <button
                              type="button"
                              onClick={() =>
                                setUpdatePlaying((prev) => !prev)
                              }
                              aria-label={
                                updatePlaying
                                  ? "Pause release preview"
                                  : "Play release preview"
                              }
                              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/95 px-4 py-2 text-xs font-semibold leading-normal text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                              {updatePlaying ? (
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
                                {updatePlaying ? "Pause" : "Preview"}
                              </span>
                            </button>
                            <span className="rounded-full bg-background/90 px-2 py-0.5 font-mono text-xs text-foreground">
                              {featuredUpdate.duration}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-sm font-semibold leading-normal text-foreground">
                            {featuredUpdate.title}
                          </p>
                          <p className="text-xs leading-normal text-muted-foreground">
                            {featuredUpdate.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              setUpdateVisible(false);
                              onDismissUpdate?.();
                            }}
                            className="inline-flex min-h-11 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            Dismiss
                          </button>
                          <a
                            href={featuredUpdate.changelogHref}
                            onClick={() =>
                              onSelectItem?.(
                                "changelog",
                                featuredUpdate.changelogHref
                              )
                            }
                            className="inline-flex min-h-11 items-center rounded-sm text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {featuredUpdate.changelogLabel}
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {openMenu === "resources" && (
              <motion.div
                id={megaMenuId}
                key="resources"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="hidden border-t border-border bg-card lg:block"
              >
                <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
                  <div className="grid grid-cols-3 gap-5">
                    {blogPosts.map((post) => (
                      <a
                        key={post.id}
                        href={post.href}
                        onClick={() => onSelectItem?.(post.id, post.href)}
                        className="group flex items-start gap-3.5 rounded-xl p-2.5 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          <BlogThumbnail variant={post.thumbnail} />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-sm font-semibold leading-normal text-foreground group-hover:text-primary transition-colors">
                            {post.title}
                          </p>
                          <p className="line-clamp-2 text-xs leading-normal text-muted-foreground">
                            {post.excerpt}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                <a
                  href={allPostsHref}
                  onClick={() => onSelectItem?.("all-blog-posts", allPostsHref)}
                  className="flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-6 py-3 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span>{allPostsLabel}</span>
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </a>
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
                  <a
                    href="#home"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onSelectItem?.("home", "#home");
                    }}
                    className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Home
                  </a>

                  <div className="rounded-xl border border-border bg-background/50">
                    <button
                      type="button"
                      aria-expanded={mobileAccordion === "products"}
                      onClick={() =>
                        setMobileAccordion((prev) =>
                          prev === "products" ? null : "products"
                        )
                      }
                      className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span>Products</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          mobileAccordion === "products" && "rotate-180"
                        )}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileAccordion === "products" && (
                      <div className="space-y-3 border-t border-border px-3 py-3">
                        {productColumns.map((column) => (
                          <div key={column.id} className="space-y-1">
                            <p className="px-1 text-xs font-semibold text-primary">
                              {column.heading}
                            </p>
                            {column.items.map((item) => (
                              <a
                                key={item.id}
                                href={item.href}
                                onClick={() => {
                                  setMobileDrawerOpen(false);
                                  onSelectItem?.(item.id, item.href);
                                }}
                                className="flex min-h-11 items-start gap-2.5 rounded-xl px-2 py-2 leading-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                                  {renderProductIcon(item.icon)}
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-sm font-medium text-foreground">
                                    {item.title}
                                  </span>
                                  <span className="block text-xs text-muted-foreground">
                                    {item.description}
                                  </span>
                                </span>
                              </a>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background/50">
                    <button
                      type="button"
                      aria-expanded={mobileAccordion === "resources"}
                      onClick={() =>
                        setMobileAccordion((prev) =>
                          prev === "resources" ? null : "resources"
                        )
                      }
                      className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span>Resources</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          mobileAccordion === "resources" && "rotate-180"
                        )}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileAccordion === "resources" && (
                      <div className="space-y-2 border-t border-border px-3 py-3">
                        {blogPosts.slice(0, 4).map((post) => (
                          <a
                            key={post.id}
                            href={post.href}
                            onClick={() => {
                              setMobileDrawerOpen(false);
                              onSelectItem?.(post.id, post.href);
                            }}
                            className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 leading-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                              <BlogThumbnail variant={post.thumbnail} />
                            </div>
                            <span className="text-sm font-medium text-foreground">
                              {post.title}
                            </span>
                          </a>
                        ))}
                        <a
                          href={allPostsHref}
                          onClick={() => {
                            setMobileDrawerOpen(false);
                            onSelectItem?.("all-blog-posts", allPostsHref);
                          }}
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <span>{allPostsLabel}</span>
                          <ArrowRight
                            className="h-4 w-4"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    )}
                  </div>

                  <a
                    href="#pricing"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onSelectItem?.("pricing", "#pricing");
                    }}
                    className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Pricing
                  </a>

                  {!isSignedIn && (
                    <div className="grid grid-cols-1 gap-2 border-t border-border pt-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignedIn(true);
                          setMobileDrawerOpen(false);
                          onAuthClick?.("login");
                        }}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        Log in
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignedIn(true);
                          setMobileDrawerOpen(false);
                          onAuthClick?.("signup");
                        }}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        Sign up
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
    </MotionConfig>
  );
}

export default WorkspaceMegaNavbar;
