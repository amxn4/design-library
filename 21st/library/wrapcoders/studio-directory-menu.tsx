"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowUpRight, Globe, Instagram, Menu, Share2, X } from "lucide-react";

/**
 * Merge Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type StudioProjectStatus = "SOON" | "CASE STUDY" | "NEW";

export interface StudioProjectEntry {
  /** Unique identifier for the project entry. */
  id: string;
  /** Uppercase client or project title. */
  name: string;
  /** Optional status pill displayed inline. */
  status?: StudioProjectStatus;
  /** Short discipline summary shown on hover or selection. */
  discipline: string;
  /** Delivery year shown in the detail preview bar. */
  year: string;
  /** Destination URL for the project or case study. */
  href?: string;
}

export interface StudioPrimaryNavItem {
  /** Unique identifier for the primary navigation link. */
  id: string;
  /** Uppercase label such as HOME, PROJECTS, SERVICES. */
  label: string;
  /** Optional superscript count shown beside the label. */
  count?: number;
  /** Destination URL. */
  href?: string;
}

export interface StudioSocialLink {
  /** Unique identifier for the social channel. */
  id: string;
  /** Accessible channel name. */
  label: string;
  /** Destination URL. */
  href: string;
  /** Icon key rendered in the left rail. */
  icon: "globe" | "instagram" | "share";
}

export interface StudioDirectoryMenuProps {
  /** Studio brand name for accessible labels and collapsed header. */
  brandName?: string;
  /** Version pill displayed in the top-right corner. */
  versionLabel?: string;
  /** Primary vertical navigation stack on the left. */
  primaryNavItems?: StudioPrimaryNavItem[];
  /** Alphabetical list of studio projects displayed in 3 columns. */
  projects?: StudioProjectEntry[];
  /** Social icon links anchored at the bottom of the left rail. */
  socialLinks?: StudioSocialLink[];
  /** Whether the directory is expanded on initial render. */
  defaultOpen?: boolean;
  /** Primary navigation ID active on initial render. */
  defaultActiveNavId?: string;
  /** Status filter active on initial render ("ALL" | StudioProjectStatus). */
  defaultStatusFilter?: "ALL" | StudioProjectStatus;
  /** Callback when directory open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Callback when a primary navigation item is selected. */
  onSelectNav?: (item: StudioPrimaryNavItem) => void;
  /** Callback when a project row is clicked. */
  onSelectProject?: (project: StudioProjectEntry) => void;
  /** Additional Tailwind classes on the outer wrapper. */
  className?: string;
}

const DEFAULT_PRIMARY_NAV: StudioPrimaryNavItem[] = [
  { id: "home", label: "HOME", href: "#home" },
  { id: "projects", label: "PROJECTS", count: 36, href: "#projects" },
  { id: "services", label: "SERVICES", href: "#services" },
  { id: "team", label: "TEAM", href: "#team" },
  { id: "contact", label: "CONTACT", href: "#contact" },
];

const DEFAULT_SOCIAL_LINKS: StudioSocialLink[] = [
  { id: "website", label: "Studio Journal", href: "#journal", icon: "globe" },
  {
    id: "instagram",
    label: "Studio Instagram",
    href: "#instagram",
    icon: "instagram",
  },
  { id: "share", label: "Share Directory", href: "#share", icon: "share" },
];

const DEFAULT_PROJECTS: StudioProjectEntry[] = [
  {
    id: "alder-data",
    name: "ALDER DATA",
    discipline: "Data platform & brand system",
    year: "2025",
    href: "#alder-data",
  },
  {
    id: "arbor-labs",
    name: "ARBOR LABS",
    status: "SOON",
    discipline: "Spatial product launch",
    year: "2026",
    href: "#arbor-labs",
  },
  {
    id: "beacon-bay",
    name: "BEACON BAY",
    discipline: "Editorial commerce experience",
    year: "2024",
    href: "#work-beacon-bay",
  },
  {
    id: "blackstone-press",
    name: "BLACKSTONE PRESS",
    discipline: "Digital publication & archive",
    year: "2024",
    href: "#blackstone-press",
  },
  {
    id: "brightline",
    name: "BRIGHTLINE",
    discipline: "Identity & motion guidelines",
    year: "2025",
    href: "#brightline",
  },
  {
    id: "cedar-transit",
    name: "CEDAR TRANSIT",
    status: "CASE STUDY",
    discipline: "Booking app & design language",
    year: "2025",
    href: "#work-cedar-transit",
  },
  {
    id: "cobalt-ledger",
    name: "COBALT LEDGER",
    discipline: "Accounting workflow interface",
    year: "2024",
    href: "#cobalt-ledger",
  },
  {
    id: "daybreak",
    name: "DAYBREAK",
    status: "CASE STUDY",
    discipline: "Sleep hardware & companion UI",
    year: "2025",
    href: "#daybreak",
  },
  {
    id: "evergreen-grid",
    name: "EVERGREEN GRID",
    discipline: "Energy telemetry portal",
    year: "2024",
    href: "#evergreen-grid",
  },
  {
    id: "fieldwork-guild",
    name: "FIELDWORK GUILD",
    discipline: "Freelance talent directory",
    year: "2025",
    href: "#fieldwork-guild",
  },
  {
    id: "form-logic",
    name: "FORM LOGIC",
    discipline: "Interactive research platform",
    year: "2024",
    href: "#form-logic",
  },
  {
    id: "grain-house",
    name: "GRAIN HOUSE",
    discipline: "Roastery identity & packaging",
    year: "2024",
    href: "#grain-house",
  },
  {
    id: "harbor-team",
    name: "HARBOR TEAM",
    discipline: "HR onboarding workspace",
    year: "2025",
    href: "#harbor-team",
  },
  {
    id: "kinetic-reel",
    name: "KINETIC REEL",
    discipline: "Creator video studio",
    year: "2024",
    href: "#kinetic-reel",
  },
  {
    id: "lantern-jobs",
    name: "LANTERN JOBS",
    status: "CASE STUDY",
    discipline: "Campus hiring marketplace",
    year: "2025",
    href: "#lantern-jobs",
  },
  {
    id: "linden-stay",
    name: "LINDEN STAY",
    status: "CASE STUDY",
    discipline: "Boutique hospitality booking",
    year: "2025",
    href: "#linden-stay",
  },
  {
    id: "lumen-studio",
    name: "LUMEN STUDIO",
    discipline: "3D lighting configurator",
    year: "2024",
    href: "#lumen-studio",
  },
  {
    id: "marble-index",
    name: "MARBLE INDEX",
    status: "CASE STUDY",
    discipline: "Architectural material catalog",
    year: "2025",
    href: "#marble-index",
  },
  {
    id: "meridian-audio",
    name: "MERIDIAN AUDIO",
    discipline: "Sound hardware storefront",
    year: "2024",
    href: "#meridian-audio",
  },
  {
    id: "north-clinic",
    name: "NORTH CLINIC",
    status: "CASE STUDY",
    discipline: "Patient scheduling portal",
    year: "2025",
    href: "#north-clinic",
  },
  {
    id: "nova-compute",
    name: "NOVA COMPUTE",
    discipline: "Developer documentation hub",
    year: "2025",
    href: "#nova-compute",
  },
  {
    id: "oak-ventures",
    name: "OAK VENTURES",
    discipline: "Fund portfolio & editorial site",
    year: "2024",
    href: "#oak-ventures",
  },
  {
    id: "orbit-labs",
    name: "ORBIT LABS",
    status: "CASE STUDY",
    discipline: "Connected workspace suite",
    year: "2025",
    href: "#orbit-labs",
  },
  {
    id: "osprey-bio",
    name: "OSPREY BIO",
    discipline: "Research data visualization",
    year: "2024",
    href: "#osprey-bio",
  },
  {
    id: "parallel-pay",
    name: "PARALLEL PAY",
    discipline: "Treasury checkout interface",
    year: "2025",
    href: "#parallel-pay",
  },
  {
    id: "pillar-log",
    name: "PILLAR LOG",
    discipline: "Supply chain tracking dashboard",
    year: "2024",
    href: "#pillar-log",
  },
  {
    id: "quarry-bank",
    name: "QUARRY BANK",
    status: "CASE STUDY",
    discipline: "Business banking web platform",
    year: "2025",
    href: "#quarry-bank",
  },
  {
    id: "relay-spend",
    name: "RELAY SPEND",
    status: "NEW",
    discipline: "Expense workflow & card portal",
    year: "2026",
    href: "#relay-spend",
  },
  {
    id: "ridge-housing",
    name: "RIDGE HOUSING",
    discipline: "Property leasing architecture",
    year: "2024",
    href: "#ridge-housing",
  },
  {
    id: "sendflow",
    name: "SENDFLOW",
    status: "NEW",
    discipline: "Campaign automation studio",
    year: "2026",
    href: "#sendflow",
  },
  {
    id: "signal-call",
    name: "SIGNAL CALL",
    discipline: "Voice routing console",
    year: "2025",
    href: "#signal-call",
  },
  {
    id: "slate-metrics",
    name: "SLATE METRICS",
    status: "CASE STUDY",
    discipline: "Search analytics workspace",
    year: "2025",
    href: "#slate-metrics",
  },
  {
    id: "summit-mobility",
    name: "SUMMIT MOBILITY",
    status: "SOON",
    discipline: "Fleet dispatch system",
    year: "2026",
    href: "#summit-mobility",
  },
  {
    id: "verge-legal",
    name: "VERGE LEGAL",
    discipline: "Contract review platform",
    year: "2024",
    href: "#verge-legal",
  },
  {
    id: "waystone",
    name: "WAYSTONE",
    discipline: "Building maintenance telemetry",
    year: "2025",
    href: "#waystone",
  },
  {
    id: "zenith-grid",
    name: "ZENITH GRID",
    discipline: "Design system & token toolkit",
    year: "2025",
    href: "#zenith-grid",
  },
];

const SECONDARY_SECTIONS: Record<
  string,
  { heading: string; entries: { id: string; title: string; detail: string }[] }
> = {
  home: {
    heading: "SELECTED HIGHLIGHTS",
    entries: [
      { id: "h1", title: "2026 REEL", detail: "Motion & product archive" },
      { id: "h2", title: "MONOLITH INDEX", detail: "36 shipped client systems" },
      { id: "h3", title: "DESIGN TOKENS", detail: "Multi-brand UI architecture" },
      { id: "h4", title: "RECOGNITION", detail: "14 annual design citations" },
      { id: "h5", title: "OPEN SOURCE", detail: "Typography & motion tools" },
      { id: "h6", title: "STUDIO NOTES", detail: "Essays on product craft" },
    ],
  },
  services: {
    heading: "CAPABILITIES & CRAFT",
    entries: [
      { id: "s1", title: "BRAND ARCHITECTURE", detail: "Naming, marks, systems" },
      { id: "s2", title: "PRODUCT DESIGN", detail: "Web apps & mobile flows" },
      { id: "s3", title: "DESIGN SYSTEMS", detail: "Tokens & component kits" },
      { id: "s4", title: "FRONT-END ENGINEERING", detail: "React, motion, WebGL" },
      { id: "s5", title: "ART DIRECTION", detail: "Editorial & 3D campaigns" },
      { id: "s6", title: "INTERACTION MOTION", detail: "Micro-interactions & physics" },
      { id: "s7", title: "CONTENT STRATEGY", detail: "Information architecture" },
      { id: "s8", title: "ACCESSIBILITY AUDITS", detail: "WCAG AA compliance" },
      { id: "s9", title: "PROTOTYPING", detail: "Rapid validation sprints" },
    ],
  },
  team: {
    heading: "LEADERSHIP & PRACTICE",
    entries: [
      { id: "t1", title: "CLAIRE MOREAU", detail: "Managing Partner" },
      { id: "t2", title: "JULIAN VANCE", detail: "Executive Creative Director" },
      { id: "t3", title: "HANA TAKAHASHI", detail: "Head of Design Systems" },
      { id: "t4", title: "MARCUS LINDQVIST", detail: "Principal Engineer" },
      { id: "t5", title: "SOFIA ALVAREZ", detail: "Motion & 3D Lead" },
      { id: "t6", title: "DAVID CHEN", detail: "Product Strategy Lead" },
    ],
  },
  contact: {
    heading: "STUDIO LOCATIONS",
    entries: [
      { id: "c1", title: "PARIS STUDIO", detail: "14 Rue de Turenne, 75004" },
      { id: "c2", title: "NEW YORK STUDIO", detail: "48 Mercer Street, NY 10013" },
      { id: "c3", title: "TOKYO DESK", detail: "3-14 Minami-Aoyama, Minato" },
      { id: "c4", title: "NEW BUSINESS", detail: "hello@monolith.example" },
      { id: "c5", title: "PRESS & TALKS", detail: "press@monolith.example" },
      { id: "c6", title: "CAREERS", detail: "5 open studio roles" },
    ],
  },
};

function renderStatusBadge(status?: StudioProjectStatus) {
  if (!status) return null;
  if (status === "CASE STUDY") {
    return (
      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-primary">
        CASE STUDY
      </span>
    );
  }
  if (status === "NEW") {
    return (
      <span className="shrink-0 rounded-full border border-border bg-accent px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
        NEW
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      SOON
    </span>
  );
}

function renderSocialIcon(icon: StudioSocialLink["icon"]) {
  switch (icon) {
    case "globe":
      return <Globe className="h-4 w-4" strokeWidth={2} />;
    case "instagram":
      return <Instagram className="h-4 w-4" strokeWidth={2} />;
    case "share":
      return <Share2 className="h-4 w-4" strokeWidth={2} />;
  }
}

function StudioMonogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 28"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 26L14 2H22L10 26H2Z" fill="currentColor" />
      <path
        d="M14 2L20 14L26 2H34L22 26H14L20 14"
        fill="currentColor"
        opacity="0.72"
      />
      <path d="M28 2H36V26H28V2Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Expansive creative studio navigation directory with a left vertical rail,
 * geometric monogram header, primary navigation stack, and three-column
 * alphabetical client and project index.
 */
export function StudioDirectoryMenu({
  brandName = "Monolith Studio",
  versionLabel = "V.4",
  primaryNavItems = DEFAULT_PRIMARY_NAV,
  projects = DEFAULT_PROJECTS,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  defaultOpen = true,
  defaultActiveNavId = "projects",
  defaultStatusFilter = "ALL",
  onOpenChange,
  onSelectNav,
  onSelectProject,
  className,
}: StudioDirectoryMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const [activeNavId, setActiveNavId] = useState<string>(defaultActiveNavId);
  const [statusFilter, setStatusFilter] = useState<"ALL" | StudioProjectStatus>(
    defaultStatusFilter
  );
  const [hoveredProject, setHoveredProject] =
    useState<StudioProjectEntry | null>(projects[5] ?? projects[0] ?? null);

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsOpen(defaultOpen);
  }, [defaultOpen]);

  useEffect(() => {
    setActiveNavId(defaultActiveNavId);
  }, [defaultActiveNavId]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        onOpenChange?.(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onOpenChange]);

  const setDirectoryOpen = (next: boolean) => {
    setIsOpen(next);
    onOpenChange?.(next);
  };

  const filteredProjects =
    statusFilter === "ALL"
      ? projects
      : projects.filter((project) => project.status === statusFilter);

  const columns: StudioProjectEntry[][] = [[], [], []];
  const perColumn = Math.ceil(filteredProjects.length / 3) || 1;
  filteredProjects.forEach((project, idx) => {
    const colIdx = Math.min(2, Math.floor(idx / perColumn));
    columns[colIdx].push(project);
  });

  const secondarySection = SECONDARY_SECTIONS[activeNavId];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn(
          "w-full bg-background text-foreground font-sans",
          className
        )}
      >
        {!isOpen ? (
          <header className="w-full border-b border-border bg-background">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                aria-label="Open studio directory menu"
                aria-expanded={false}
                onClick={() => setDirectoryOpen(true)}
                className="inline-flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-xs font-semibold uppercase leading-normal tracking-widest text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Menu className="h-5 w-5" strokeWidth={2} />
                <span>MENU</span>
              </button>

              <a
                href="#home"
                aria-label={brandName}
                className="inline-flex items-center justify-center rounded-lg p-2 text-foreground transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <StudioMonogram className="h-6 w-9" />
              </a>

              <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                {versionLabel}
              </span>
            </div>
          </header>
        ) : (
          <AnimatePresence initial={false}>
            <motion.section
              key="studio-directory-overlay"
              aria-label={`${brandName} directory navigation`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full border-b border-border bg-background"
            >
              <div className="mx-auto flex min-h-96 max-w-7xl flex-col md:flex-row">
                {/* Mobile Top Rail */}
                <div className="flex items-center justify-between border-b border-border px-4 py-3 md:hidden">
                  <button
                    type="button"
                    aria-label="Close studio directory menu"
                    onClick={() => setDirectoryOpen(false)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <X className="h-5 w-5" strokeWidth={2} />
                    <span className="text-xs font-semibold uppercase tracking-widest">
                      MENU
                    </span>
                  </button>

                  <StudioMonogram className="h-6 w-9 text-foreground" />

                  <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    {versionLabel}
                  </span>
                </div>

                {/* Desktop Left Vertical Rail */}
                <aside
                  aria-label="Directory controls and social links"
                  className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-border/60 py-8 md:flex"
                >
                  <div className="flex flex-col items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex flex-col items-center gap-0.5 text-xs font-semibold leading-normal tracking-widest text-foreground"
                    >
                      <span>M</span>
                      <span>E</span>
                      <span>N</span>
                      <span>U</span>
                    </span>
                    <button
                      type="button"
                      aria-label="Close studio directory menu"
                      onClick={() => setDirectoryOpen(false)}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <X className="h-5 w-5" strokeWidth={2} />
                    </button>
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-px bg-border" aria-hidden="true" />
                    <div className="flex flex-col items-center gap-2">
                      {socialLinks.map((social) => (
                        <a
                          key={social.id}
                          href={social.href}
                          aria-label={social.label}
                          className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {renderSocialIcon(social.icon)}
                        </a>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* Main Directory Canvas */}
                <div className="flex flex-1 flex-col justify-between px-4 py-6 sm:px-8 md:py-8">
                  {/* Desktop Top Header */}
                  <div className="hidden items-center justify-between md:flex">
                    <div className="w-16" aria-hidden="true" />
                    <a
                      href="#home"
                      aria-label={brandName}
                      className="rounded-lg p-1 text-foreground transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <StudioMonogram className="h-7 w-10" />
                    </a>
                    <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                      {versionLabel}
                    </span>
                  </div>

                  {/* Directory Grid */}
                  <div className="my-auto grid grid-cols-1 gap-10 py-6 lg:grid-cols-12 lg:items-center lg:gap-8">
                    {/* Left Primary Nav Stack */}
                    <nav
                      aria-label="Primary studio sections"
                      className="lg:col-span-3"
                    >
                      <ul className="flex flex-col gap-3 sm:gap-4">
                        {primaryNavItems.map((item) => {
                          const isActive = item.id === activeNavId;
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNavId(item.id);
                                  onSelectNav?.(item);
                                }}
                                className="group flex min-h-11 w-full items-center gap-4 rounded-lg py-1 leading-normal text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <span
                                  className={cn(
                                    "h-px transition-colors",
                                    isActive
                                      ? "w-6 bg-foreground"
                                      : "w-0 bg-border group-hover:w-4"
                                  )}
                                  aria-hidden="true"
                                />
                                <span
                                  className={cn(
                                    "text-lg font-semibold tracking-wide transition-colors sm:text-xl",
                                    isActive
                                      ? "text-foreground"
                                      : "text-foreground/75 group-hover:text-foreground"
                                  )}
                                >
                                  {item.label}
                                  {typeof item.count === "number" && (
                                    <sup className="ml-1 text-xs font-medium tabular-nums text-muted-foreground">
                                      {item.count}
                                    </sup>
                                  )}
                                </span>
                                {isActive && (
                                  <span
                                    className="hidden h-px flex-1 bg-border sm:block"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>

                    {/* Right 3-Column Index */}
                    <div className="lg:col-span-9">
                      {activeNavId === "projects" || !secondarySection ? (
                        <div className="flex flex-col gap-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
                            <div
                              role="tablist"
                              aria-label="Filter projects by status"
                              className="flex flex-wrap items-center gap-1.5"
                            >
                              {(
                                [
                                  { id: "ALL", label: `All (${projects.length})` },
                                  { id: "CASE STUDY", label: "Case Study" },
                                  { id: "NEW", label: "New" },
                                  { id: "SOON", label: "Soon" },
                                ] as const
                              ).map((tab) => {
                                const selected = statusFilter === tab.id;
                                return (
                                  <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setStatusFilter(tab.id)}
                                    className={cn(
                                      "min-h-11 rounded-full px-4 py-2 text-xs font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                      selected
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                  >
                                    {tab.label}
                                  </button>
                                );
                              })}
                            </div>

                            {hoveredProject && (
                              <div className="flex items-center gap-2 text-xs font-normal leading-normal text-muted-foreground">
                                <span className="font-semibold text-foreground">
                                  {hoveredProject.name}
                                </span>
                                <span>{hoveredProject.discipline}</span>
                                <span className="tabular-nums">
                                  {hoveredProject.year}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-x-5 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            {columns.map((col, colIndex) => (
                              <ul
                                key={`col-${colIndex}`}
                                className="flex flex-col gap-1.5"
                              >
                                {col.map((project) => {
                                  const isHovered =
                                    hoveredProject?.id === project.id;
                                  return (
                                    <li key={project.id}>
                                      <a
                                        href={project.href ?? "#"}
                                        onMouseEnter={() =>
                                          setHoveredProject(project)
                                        }
                                        onFocus={() =>
                                          setHoveredProject(project)
                                        }
                                        onClick={(event) => {
                                          if (onSelectProject) {
                                            event.preventDefault();
                                            onSelectProject(project);
                                          }
                                        }}
                                        className={cn(
                                          "group flex min-h-11 items-center justify-between gap-1.5 rounded-lg px-2 py-2 text-xs font-medium leading-normal tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                          isHovered
                                            ? "bg-muted/70 text-foreground"
                                            : "text-foreground/85 hover:bg-muted/50 hover:text-foreground"
                                        )}
                                      >
                                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                          <span>{project.name}</span>
                                          {renderStatusBadge(project.status)}
                                        </span>
                                        <ArrowUpRight
                                          className="hidden h-4 w-4 shrink-0 text-muted-foreground group-hover:inline-flex"
                                          strokeWidth={2}
                                        />
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-5">
                          <p className="border-b border-border/60 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {secondarySection.heading}
                          </p>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {secondarySection.entries.map((entry) => (
                              <div
                                key={entry.id}
                                className="rounded-xl border border-border bg-card p-4"
                              >
                                <p className="text-xs font-semibold tracking-wider text-foreground">
                                  {entry.title}
                                </p>
                                <p className="mt-1 text-xs font-normal leading-normal text-muted-foreground">
                                  {entry.detail}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile Social Row */}
                  <div className="flex items-center justify-between border-t border-border pt-4 md:hidden">
                    <span className="text-xs font-medium leading-normal text-muted-foreground">
                      {brandName}
                    </span>
                    <div className="flex items-center gap-2">
                      {socialLinks.map((social) => (
                        <a
                          key={social.id}
                          href={social.href}
                          aria-label={social.label}
                          className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {renderSocialIcon(social.icon)}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          </AnimatePresence>
        )}
      </div>
    </MotionConfig>
  );
}

export default StudioDirectoryMenu;
