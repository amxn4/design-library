"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Award,
  BarChart3,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  CreditCard,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  Lightbulb,
  Menu,
  Pause,
  PiggyBank,
  Play,
  Receipt,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";

/**
 * Merge Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type SolutionIconName =
  | "landmark"
  | "piggy-bank"
  | "credit-card"
  | "award"
  | "building"
  | "graduation-cap"
  | "trophy"
  | "zap"
  | "briefcase"
  | "layers"
  | "book-open"
  | "compass"
  | "sun"
  | "sparkles"
  | "receipt"
  | "wallet"
  | "shield-check"
  | "bar-chart"
  | "users"
  | "calendar"
  | "globe";

export interface TabbedSolutionLink {
  /** Unique identifier for the solution item. */
  id: string;
  /** Visible solution label. */
  label: string;
  /** Target URL for the solution page. */
  href?: string;
  /** Icon key rendered beside the label. */
  icon?: SolutionIconName;
  /** Optional short badge shown next to the label, such as NEW. */
  badge?: string;
}

export interface TabbedSolutionVideo {
  /** Duration string shown on the thumbnail badge. */
  duration: string;
  /** Heading rendered below the video thumbnail. */
  title: string;
  /** Concise bullet points rendered below the video heading. */
  highlights: string[];
  /** Accessible label for the play button. */
  playLabel?: string;
}

export interface TabbedDirectionTab {
  /** Unique identifier for the direction tab. */
  id: string;
  /** Short tab title, such as Banking or Collect. */
  label: string;
  /** Supporting 1-2 line summary shown inside the direction tab. */
  description: string;
  /** Icon key displayed inside the tab pill. */
  icon?: SolutionIconName;
  /** Heading shown above the 2-column grid when this direction is active. */
  solutionsHeading: string;
  /** Two-column list of solutions for the active direction. */
  solutions: TabbedSolutionLink[];
  /** Featured video card content for the active direction. */
  video: TabbedSolutionVideo;
}

export interface TabbedNavItem {
  /** Unique identifier for the top-level nav item. */
  id: string;
  /** Visible label in the navigation bar. */
  label: string;
  /** Optional direct link when item does not open a mega menu. */
  href?: string;
  /** Optional mega menu identifier ("use-cases" or "features"). */
  menuId?: string;
}

export interface TabbedAnnouncementConfig {
  /** Short pill label such as NEWS. */
  badge: string;
  /** Main announcement text. */
  text: string;
  /** Optional destination URL. */
  href?: string;
}

export interface TabbedSolutionsNavbarProps {
  /** Brand display name. */
  brandName?: string;
  /** Optional custom brand href. */
  brandHref?: string;
  /** Optional top announcement strip configuration. */
  announcement?: TabbedAnnouncementConfig;
  /** Toggle visibility of the top announcement strip. */
  showAnnouncement?: boolean;
  /** Top-level navigation links. */
  navItems?: TabbedNavItem[];
  /** Vertical direction tabs shown inside the mega menu. */
  directions?: TabbedDirectionTab[];
  /** Login action label. */
  loginLabel?: string;
  /** Primary CTA label. */
  ctaLabel?: string;
  /** Bottom CTA strip title inside the mega menu. */
  enterpriseTitle?: string;
  /** Bottom CTA strip description inside the mega menu. */
  enterpriseDescription?: string;
  /** Bottom CTA strip button label. */
  enterpriseCtaLabel?: string;
  /** Mega menu ID open on initial render (e.g. "use-cases" or null). */
  defaultOpenMenu?: string | null;
  /** Direction tab ID selected on initial render. */
  defaultDirectionId?: string;
  /** Optional callback when a top nav link is selected. */
  onNavigate?: (item: TabbedNavItem) => void;
  /** Optional callback when a solution link is selected. */
  onSelectSolution?: (
    solution: TabbedSolutionLink,
    direction: TabbedDirectionTab
  ) => void;
  /** Optional callback when the announcement bar is clicked. */
  onAnnouncementClick?: () => void;
  /** Optional callback when Log In is clicked. */
  onLoginClick?: () => void;
  /** Optional callback when Get Started is clicked. */
  onCtaClick?: () => void;
  /** Optional callback when Talk to sales is clicked. */
  onEnterpriseCtaClick?: () => void;
  /** Additional classes for the outer header wrapper. */
  className?: string;
}

const DEFAULT_ANNOUNCEMENT: TabbedAnnouncementConfig = {
  badge: "NEWS",
  text: "Simplify your group's finances with a platform",
  href: "#announcement",
};

const DEFAULT_NAV_ITEMS: TabbedNavItem[] = [
  { id: "features", label: "Features", menuId: "features" },
  { id: "use-cases", label: "Use Cases", menuId: "use-cases" },
  { id: "prices", label: "Prices", href: "#prices" },
  { id: "customers", label: "Customers", href: "#customers" },
  { id: "about", label: "About", href: "#about" },
];

const DEFAULT_DIRECTIONS: TabbedDirectionTab[] = [
  {
    id: "banking",
    label: "Banking",
    description: "Store, manage, and move your funds safely.",
    icon: "landmark",
    solutionsHeading: "SOLUTIONS FOR BANKING",
    solutions: [
      {
        id: "fraternities-societies",
        label: "Fraternities & Societies",
        icon: "building",
        href: "#fraternities-societies",
      },
      {
        id: "multi-chapter-orgs",
        label: "Multi-chapter Orgs",
        icon: "layers",
        href: "#multi-chapter-orgs",
      },
      {
        id: "college-clubs",
        label: "College Clubs",
        icon: "graduation-cap",
        badge: "NEW",
        href: "#college-clubs",
      },
      {
        id: "ptas",
        label: "PTAs",
        icon: "book-open",
        href: "#ptas",
      },
      {
        id: "sports-clubs",
        label: "Sports Clubs",
        icon: "trophy",
        href: "#sports-clubs",
      },
      {
        id: "girl-scouts",
        label: "Girl Scouts",
        icon: "compass",
        href: "#girl-scouts",
      },
      {
        id: "booster-clubs",
        label: "Booster Clubs",
        icon: "zap",
        href: "#booster-clubs",
      },
      {
        id: "summer-camps",
        label: "Summer Camps",
        icon: "sun",
        href: "#summer-camps",
      },
      {
        id: "agency-companies",
        label: "Agency Companies",
        icon: "briefcase",
        href: "#agency-companies",
      },
      {
        id: "winter-camps",
        label: "Winter Camps",
        icon: "sparkles",
        href: "#winter-camps",
      },
    ],
    video: {
      duration: "4:27",
      title: "Learn more about our features",
      highlights: [
        "Making a lasting impression",
        "Types of product knowledge",
        "Offer practical experience",
      ],
      playLabel: "Play banking overview video",
    },
  },
  {
    id: "collect",
    label: "Collect",
    description: "Gather payments for dues, donations, events & more.",
    icon: "piggy-bank",
    solutionsHeading: "SOLUTIONS FOR COLLECT",
    solutions: [
      {
        id: "member-dues",
        label: "Recurring Dues",
        icon: "receipt",
        badge: "NEW",
        href: "#member-dues",
      },
      {
        id: "event-ticketing",
        label: "Event Ticketing",
        icon: "calendar",
        href: "#event-ticketing",
      },
      {
        id: "annual-campaigns",
        label: "Annual Campaigns",
        icon: "users",
        href: "#annual-campaigns",
      },
      {
        id: "alumni-giving",
        label: "Alumni Giving",
        icon: "graduation-cap",
        href: "#alumni-giving",
      },
      {
        id: "merch-checkout",
        label: "Merch Checkout",
        icon: "wallet",
        href: "#merch-checkout",
      },
      {
        id: "sponsor-invoices",
        label: "Sponsor Invoices",
        icon: "briefcase",
        href: "#sponsor-invoices",
      },
      {
        id: "camp-deposits",
        label: "Camp Deposits",
        icon: "sun",
        href: "#camp-deposits",
      },
      {
        id: "chapter-fees",
        label: "Chapter Fee Splits",
        icon: "layers",
        href: "#chapter-fees",
      },
    ],
    video: {
      duration: "3:45",
      title: "Automated dues and event collection",
      highlights: [
        "Instant payment links for members",
        "Automatic reminder schedules",
        "Zero manual spreadsheet tracking",
      ],
      playLabel: "Play collection overview video",
    },
  },
  {
    id: "spend",
    label: "Spend",
    description: "Control member spending with digital debit cards.",
    icon: "credit-card",
    solutionsHeading: "SOLUTIONS FOR SPEND",
    solutions: [
      {
        id: "virtual-cards",
        label: "Virtual Cards",
        icon: "credit-card",
        badge: "NEW",
        href: "#virtual-cards",
      },
      {
        id: "officer-budgets",
        label: "Officer Budgets",
        icon: "bar-chart",
        href: "#officer-budgets",
      },
      {
        id: "receipt-capture",
        label: "Receipt Capture",
        icon: "receipt",
        href: "#receipt-capture",
      },
      {
        id: "travel-stipends",
        label: "Travel Stipends",
        icon: "globe",
        href: "#travel-stipends",
      },
      {
        id: "vendor-controls",
        label: "Vendor Controls",
        icon: "shield-check",
        href: "#vendor-controls",
      },
      {
        id: "event-allowances",
        label: "Event Allowances",
        icon: "calendar",
        href: "#event-allowances",
      },
      {
        id: "reimbursements",
        label: "Fast Reimbursements",
        icon: "wallet",
        href: "#reimbursements",
      },
      {
        id: "approval-rules",
        label: "Approval Rules",
        icon: "layers",
        href: "#approval-rules",
      },
    ],
    video: {
      duration: "5:12",
      title: "Card limits built for student leaders",
      highlights: [
        "Issue single-use cards in seconds",
        "Set category and daily spend caps",
        "Match every receipt automatically",
      ],
      playLabel: "Play spend controls overview video",
    },
  },
  {
    id: "earn",
    label: "Earn",
    description:
      "Set up a passive fundraising program for consistent donations.",
    icon: "award",
    solutionsHeading: "SOLUTIONS FOR EARN",
    solutions: [
      {
        id: "treasury-yield",
        label: "Treasury Yield",
        icon: "landmark",
        badge: "NEW",
        href: "#treasury-yield",
      },
      {
        id: "donor-matching",
        label: "Donor Matching",
        icon: "users",
        href: "#donor-matching",
      },
      {
        id: "round-up-gifts",
        label: "Round-up Gifts",
        icon: "piggy-bank",
        href: "#round-up-gifts",
      },
      {
        id: "scholarship-pools",
        label: "Scholarship Pools",
        icon: "graduation-cap",
        href: "#scholarship-pools",
      },
      {
        id: "partner-rebates",
        label: "Partner Rebates",
        icon: "award",
        href: "#partner-rebates",
      },
      {
        id: "endowment-growth",
        label: "Endowment Growth",
        icon: "bar-chart",
        href: "#endowment-growth",
      },
    ],
    video: {
      duration: "2:58",
      title: "Passive fundraising for year-round clubs",
      highlights: [
        "Earn steady yield on idle balances",
        "Share transparent donor reporting",
        "Fund next season without extra drives",
      ],
      playLabel: "Play earn overview video",
    },
  },
];

function renderSolutionIcon(
  name: SolutionIconName | undefined,
  className: string
) {
  switch (name) {
    case "landmark":
      return <Landmark className={className} strokeWidth={2} />;
    case "piggy-bank":
      return <PiggyBank className={className} strokeWidth={2} />;
    case "credit-card":
      return <CreditCard className={className} strokeWidth={2} />;
    case "award":
      return <Award className={className} strokeWidth={2} />;
    case "building":
      return <Building2 className={className} strokeWidth={2} />;
    case "graduation-cap":
      return <GraduationCap className={className} strokeWidth={2} />;
    case "trophy":
      return <Trophy className={className} strokeWidth={2} />;
    case "zap":
      return <Zap className={className} strokeWidth={2} />;
    case "briefcase":
      return <Briefcase className={className} strokeWidth={2} />;
    case "layers":
      return <Layers className={className} strokeWidth={2} />;
    case "book-open":
      return <BookOpen className={className} strokeWidth={2} />;
    case "compass":
      return <Compass className={className} strokeWidth={2} />;
    case "sun":
      return <Sun className={className} strokeWidth={2} />;
    case "sparkles":
      return <Sparkles className={className} strokeWidth={2} />;
    case "receipt":
      return <Receipt className={className} strokeWidth={2} />;
    case "wallet":
      return <Wallet className={className} strokeWidth={2} />;
    case "shield-check":
      return <ShieldCheck className={className} strokeWidth={2} />;
    case "bar-chart":
      return <BarChart3 className={className} strokeWidth={2} />;
    case "users":
      return <Users className={className} strokeWidth={2} />;
    case "calendar":
      return <Calendar className={className} strokeWidth={2} />;
    case "globe":
      return <Globe className={className} strokeWidth={2} />;
    default:
      return <Landmark className={className} strokeWidth={2} />;
  }
}

/**
 * Announcement strip, navigation bar, and vertical tabbed solutions mega menu
 * with a two-column solutions grid, enterprise CTA strip, and interactive video card.
 */
export function TabbedSolutionsNavbar({
  brandName = "FinFlow",
  brandHref = "#home",
  announcement = DEFAULT_ANNOUNCEMENT,
  showAnnouncement = true,
  navItems = DEFAULT_NAV_ITEMS,
  directions = DEFAULT_DIRECTIONS,
  loginLabel = "Log In",
  ctaLabel = "Get Started",
  enterpriseTitle = "Need different solutions?",
  enterpriseDescription = "For teams of 300+ with advanced security, control, and support.",
  enterpriseCtaLabel = "Talk to sales",
  defaultOpenMenu = "use-cases",
  defaultDirectionId = "banking",
  onNavigate,
  onSelectSolution,
  onAnnouncementClick,
  onLoginClick,
  onCtaClick,
  onEnterpriseCtaClick,
  className,
}: TabbedSolutionsNavbarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(defaultOpenMenu);
  const [activeDirectionId, setActiveDirectionId] = useState<string>(
    defaultDirectionId
  );
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const patternId = useId();

  useEffect(() => {
    setOpenMenu(defaultOpenMenu);
  }, [defaultOpenMenu]);

  useEffect(() => {
    setActiveDirectionId(defaultDirectionId);
  }, [defaultDirectionId]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const activeDirection =
    directions.find((dir) => dir.id === activeDirectionId) ?? directions[0];

  const handleNavToggle = (item: TabbedNavItem) => {
    if (item.menuId) {
      setOpenMenu((prev) => (prev === item.menuId ? null : item.menuId ?? null));
      if (item.menuId === "features" && directions[2]) {
        setActiveDirectionId(directions[2].id);
      } else if (item.menuId === "use-cases" && directions[0]) {
        setActiveDirectionId(directions[0].id);
      }
    } else {
      setOpenMenu(null);
      onNavigate?.(item);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn(
          "relative w-full bg-background text-foreground font-sans",
          className
        )}
      >
        {showAnnouncement && announcement && (
          <div className="w-full bg-primary text-primary-foreground">
            <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2 sm:px-6 lg:px-8">
              <a
                href={announcement.href ?? "#announcement"}
                onClick={(event) => {
                  if (onAnnouncementClick) {
                    event.preventDefault();
                    onAnnouncementClick();
                  }
                }}
                className="group inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-medium leading-normal transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <span className="shrink-0 rounded-full border border-primary-foreground/30 bg-primary-foreground/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider">
                  {announcement.badge}
                </span>
                <span className="truncate">{announcement.text}</span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </a>
            </div>
          </div>
        )}

        <header className="w-full border-b border-border bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-8">
              <a
                href={brandHref}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-1 text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 11.5C6.5 7.5 11.5 5.5 16.5 6.5C13.5 9.5 11 12.5 10.5 17.5C7 17 4.5 14.5 4 11.5Z"
                      fill="currentColor"
                    />
                    <path
                      d="M12.5 18C14.5 14.5 17 12.5 20 12C19.5 15.5 16.5 18.5 12.5 18Z"
                      fill="currentColor"
                      opacity="0.7"
                    />
                  </svg>
                </span>
                <span className="text-base font-semibold tracking-tight">
                  {brandName}
                </span>
              </a>

              <nav
                aria-label="Primary navigation"
                className="hidden items-center gap-1 lg:flex"
              >
                {navItems.map((item) => {
                  const isOpen = Boolean(item.menuId && openMenu === item.menuId);
                  if (item.menuId) {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => handleNavToggle(item)}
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
                        />
                      </button>
                    );
                  }
                  return (
                    <a
                      key={item.id}
                      href={item.href ?? "#"}
                      onClick={(event) => {
                        if (onNavigate) {
                          event.preventDefault();
                          onNavigate(item);
                        }
                        setOpenMenu(null);
                      }}
                      className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="hidden items-center gap-3 lg:flex">
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {loginLabel}
              </button>
              <button
                type="button"
                onClick={onCtaClick}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {ctaLabel}
              </button>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                aria-label={
                  mobileOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={2} />
                )}
              </button>
            </div>
          </div>
        </header>

        <AnimatePresence initial={false}>
          {openMenu && activeDirection && (
            <motion.section
              key="tabbed-mega-menu"
              aria-label="Solutions mega menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="hidden border-b border-border bg-muted/40 lg:block"
            >
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-12 items-start gap-6">
                  <div className="col-span-3 flex flex-col gap-2">
                    <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      DIRECTIONS
                    </p>
                    <div
                      role="tablist"
                      aria-label="Solution directions"
                      className="flex flex-col gap-2"
                    >
                      {directions.map((dir) => {
                        const isSelected = dir.id === activeDirection.id;
                        return (
                          <button
                            key={dir.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => {
                              setActiveDirectionId(dir.id);
                              setVideoPlaying(false);
                            }}
                            className={cn(
                              "flex min-h-11 w-full items-start gap-3 rounded-2xl border p-4 text-left leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                              isSelected
                                ? "border-border bg-card shadow-sm"
                                : "border-transparent bg-transparent hover:bg-card/70"
                            )}
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                                isSelected
                                  ? "border-primary/20 bg-primary/10 text-primary"
                                  : "border-border bg-card text-muted-foreground"
                              )}
                            >
                              {renderSolutionIcon(dir.icon, "h-4 w-4")}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold leading-normal text-foreground">
                                {dir.label}
                              </span>
                              <span className="mt-1 block text-xs font-normal leading-normal text-muted-foreground">
                                {dir.description}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="col-span-9 rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <div className="grid grid-cols-12 gap-8">
                      <div className="col-span-8 flex flex-col justify-between gap-6">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {activeDirection.solutionsHeading}
                          </p>
                          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
                            {activeDirection.solutions.map((solution) => (
                              <a
                                key={solution.id}
                                href={solution.href ?? "#"}
                                onClick={(event) => {
                                  if (onSelectSolution) {
                                    event.preventDefault();
                                    onSelectSolution(solution, activeDirection);
                                  }
                                }}
                                className="group flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/70 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                                  {renderSolutionIcon(solution.icon, "h-4 w-4")}
                                </span>
                                <span className="truncate">
                                  {solution.label}
                                </span>
                                {solution.badge && (
                                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-primary">
                                    {solution.badge}
                                  </span>
                                )}
                              </a>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-normal text-foreground">
                              {enterpriseTitle}
                            </p>
                            <p className="mt-1 text-xs font-normal leading-normal text-muted-foreground">
                              {enterpriseDescription}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={onEnterpriseCtaClick}
                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {enterpriseCtaLabel}
                          </button>
                        </div>
                      </div>

                      <div className="col-span-4 flex flex-col justify-between gap-4 border-l border-border pl-6">
                        <div className="flex flex-col gap-4">
                          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
                            <svg
                              viewBox="0 0 320 180"
                              className="h-full w-full"
                              aria-hidden="true"
                            >
                              <defs>
                                <pattern
                                  id={patternId}
                                  width="24"
                                  height="24"
                                  patternUnits="userSpaceOnUse"
                                >
                                  <circle
                                    cx="2"
                                    cy="2"
                                    r="1"
                                    className="text-border"
                                    fill="currentColor"
                                  />
                                </pattern>
                              </defs>
                              <rect
                                width="320"
                                height="180"
                                fill={`url(#${patternId})`}
                              />
                              <path
                                d="M0 130 C70 60 140 165 220 95 C265 55 295 85 320 65 L320 180 L0 180 Z"
                                className="text-primary/15"
                                fill="currentColor"
                              />
                              <path
                                d="M0 70 C85 110 155 20 245 75 C275 95 300 45 320 35 L320 0 L0 0 Z"
                                className="text-primary/10"
                                fill="currentColor"
                              />
                              <circle
                                cx="252"
                                cy="52"
                                r="36"
                                className="text-primary/20"
                                fill="currentColor"
                              />
                            </svg>

                            <button
                              type="button"
                              aria-label={
                                videoPlaying
                                  ? "Pause feature video preview"
                                  : activeDirection.video.playLabel ??
                                    "Play feature video preview"
                              }
                              onClick={() => setVideoPlaying((prev) => !prev)}
                              className="absolute left-1/2 top-1/2 flex h-12 w-12 min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                              {videoPlaying ? (
                                <Pause className="h-5 w-5" strokeWidth={2} />
                              ) : (
                                <Play
                                  className="ml-0.5 h-5 w-5"
                                  strokeWidth={2}
                                />
                              )}
                            </button>

                            <span className="absolute bottom-2.5 left-2.5 rounded-full border border-border bg-card/90 px-2.5 py-0.5 text-xs font-medium tabular-nums text-foreground">
                              {videoPlaying
                                ? "Playing"
                                : activeDirection.video.duration}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-foreground">
                              {activeDirection.video.title}
                            </h3>
                            <ul className="mt-3 flex flex-col gap-2.5">
                              {activeDirection.video.highlights.map(
                                (highlight, index) => (
                                  <li
                                    key={highlight}
                                    className="flex items-center gap-2.5 text-xs font-normal leading-normal text-muted-foreground"
                                  >
                                    {index === 0 ? (
                                      <Lightbulb
                                        className="h-4 w-4 shrink-0 text-muted-foreground"
                                        strokeWidth={2}
                                      />
                                    ) : index === 1 ? (
                                      <Box
                                        className="h-4 w-4 shrink-0 text-muted-foreground"
                                        strokeWidth={2}
                                      />
                                    ) : (
                                      <Check
                                        className="h-4 w-4 shrink-0 text-muted-foreground"
                                        strokeWidth={2}
                                      />
                                    )}
                                    <span>{highlight}</span>
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden border-b border-border bg-card lg:hidden"
            >
              <div className="flex flex-col gap-4 px-4 py-5">
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <a
                      key={item.id}
                      href={item.href ?? "#"}
                      onClick={(event) => {
                        if (item.menuId) {
                          event.preventDefault();
                        } else if (onNavigate) {
                          event.preventDefault();
                          onNavigate(item);
                          setMobileOpen(false);
                        }
                      }}
                      className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span>{item.label}</span>
                      {item.menuId && (
                        <ChevronDown
                          className="h-4 w-4 text-muted-foreground"
                          strokeWidth={2}
                        />
                      )}
                    </a>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <p className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    DIRECTIONS
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {directions.map((dir) => {
                      const isSelected = dir.id === activeDirection?.id;
                      return (
                        <button
                          key={dir.id}
                          type="button"
                          onClick={() => setActiveDirectionId(dir.id)}
                          className={cn(
                            "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            isSelected
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          {renderSolutionIcon(dir.icon, "h-4 w-4 shrink-0")}
                          <span className="truncate">{dir.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {activeDirection && (
                    <div className="mt-3 flex flex-col gap-1 rounded-xl border border-border bg-muted/30 p-3">
                      <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {activeDirection.solutionsHeading}
                      </p>
                      {activeDirection.solutions.slice(0, 6).map((solution) => (
                        <a
                          key={solution.id}
                          href={solution.href ?? "#"}
                          onClick={(event) => {
                            if (onSelectSolution) {
                              event.preventDefault();
                              onSelectSolution(solution, activeDirection);
                            }
                            setMobileOpen(false);
                          }}
                          className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            {renderSolutionIcon(
                              solution.icon,
                              "h-4 w-4 shrink-0 text-muted-foreground"
                            )}
                            <span className="truncate">{solution.label}</span>
                          </span>
                          {solution.badge && (
                            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                              {solution.badge}
                            </span>
                          )}
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className="flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-background px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {loginLabel}
                  </button>
                  <button
                    type="button"
                    onClick={onCtaClick}
                    className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {ctaLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default TabbedSolutionsNavbar;
