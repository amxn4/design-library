"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BadgePercent,
  Briefcase,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Compass,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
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
 * Supported Lucide icon keys for sidebar navigation sections.
 */
export type FlyoutAccordionIconKey =
  | "dashboard"
  | "bookings"
  | "services"
  | "community"
  | "promotions";

/**
 * Display mode for desktop layouts.
 */
export type FlyoutAccordionLayout = "dual" | "rail" | "expanded";

/**
 * Child link rendered inside an accordion tree and floating flyout submenu.
 */
export interface FlyoutAccordionSubItem {
  /** Unique child item identifier. */
  id: string;
  /** Visible link label. */
  label: string;
  /** Target URL or anchor. */
  href: string;
}

/**
 * Top-level navigation section with optional nested submenu items.
 */
export interface FlyoutAccordionSection {
  /** Unique section identifier. */
  id: string;
  /** Visible section label. */
  label: string;
  /** Target URL when section is a direct link. */
  href: string;
  /** Icon key rendered in the icon rail and accordion header. */
  icon: FlyoutAccordionIconKey;
  /** Highlights this section as the primary top action pill. */
  featured?: boolean;
  /** Nested submenu items displayed in both the flyout card and accordion tree. */
  items?: FlyoutAccordionSubItem[];
}

/**
 * Props for the FlyoutAccordionSidebar component.
 */
export interface FlyoutAccordionSidebarProps {
  /** Accessible workspace brand label for the emblem button. */
  brandLabel?: string;
  /** Navigation sections rendered in both the collapsed flyout rail and expanded accordion. */
  sections?: FlyoutAccordionSection[];
  /** Desktop layout preset: side-by-side dual preview, collapsed rail, or expanded accordion. */
  defaultLayout?: FlyoutAccordionLayout;
  /** Initial active child or section item identifier. */
  defaultActiveItemId?: string;
  /** Section identifiers expanded initially in the accordion sidebar. */
  defaultExpandedSectionIds?: string[];
  /** Section identifier whose floating flyout card is open initially on the rail. */
  defaultFlyoutSectionId?: string | null;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Fired when any section or sub-item is selected. */
  onSelectItem?: (itemId: string, label: string, href: string) => void;
  /** Fired when the layout mode changes between dual, rail, and expanded. */
  onLayoutChange?: (layout: FlyoutAccordionLayout) => void;
}

const DEFAULT_SECTIONS: FlyoutAccordionSection[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "#dashboard",
    icon: "dashboard",
    featured: true,
    items: [
      { id: "overview", label: "Overview", href: "#overview" },
      { id: "live-activity", label: "Live Activity", href: "#live-activity" },
    ],
  },
  {
    id: "bookings",
    label: "Bookings",
    href: "#bookings",
    icon: "bookings",
    items: [
      {
        id: "available-options",
        label: "View Available Options",
        href: "#available-options",
      },
      { id: "calendar", label: "Calendar", href: "#calendar" },
      { id: "floor-plan", label: "Floor Plan", href: "#floor-plan" },
    ],
  },
  {
    id: "services",
    label: "Products and Services",
    href: "#products-services",
    icon: "services",
  },
  {
    id: "community",
    label: "Community",
    href: "#community",
    icon: "community",
    items: [
      {
        id: "discussion-boards",
        label: "Discussion Boards",
        href: "#discussion-boards",
      },
      {
        id: "virtual-rooms",
        label: "Virtual Rooms",
        href: "#virtual-rooms",
      },
      { id: "articles", label: "Articles", href: "#articles" },
      { id: "events", label: "Events", href: "#events" },
      { id: "directory", label: "Directory", href: "#directory" },
    ],
  },
  {
    id: "promotions",
    label: "Promotions",
    href: "#promotions",
    icon: "promotions",
    items: [
      { id: "member-passes", label: "Member Passes", href: "#member-passes" },
      { id: "discount-codes", label: "Discount Codes", href: "#discount-codes" },
    ],
  },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderSectionIcon(icon: FlyoutAccordionIconKey) {
  const props = { className: "h-5 w-5 shrink-0", strokeWidth: 2 };
  switch (icon) {
    case "dashboard":
      return <Compass {...props} />;
    case "bookings":
      return <CalendarClock {...props} />;
    case "services":
      return <Briefcase {...props} />;
    case "community":
      return <Users {...props} />;
    case "promotions":
      return <BadgePercent {...props} />;
  }
}

function BrandStarburstMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 shrink-0 text-current"
    >
      <path
        d="M12 3V9M12 15V21M3 12H9M15 12H21M5.6 5.6L9.8 9.8M14.2 14.2L18.4 18.4M18.4 5.6L14.2 9.8M9.8 14.2L5.6 18.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Dual-mode hover flyout and accordion sidebar featuring a collapsed icon rail
 * with floating submenu cards alongside an expandable nested tree panel.
 */
export function FlyoutAccordionSidebar({
  brandLabel = "Hub Workspace",
  sections = DEFAULT_SECTIONS,
  defaultLayout = "dual",
  defaultActiveItemId = "virtual-rooms",
  defaultExpandedSectionIds = ["bookings", "community"],
  defaultFlyoutSectionId = "community",
  className,
  onSelectItem,
  onLayoutChange,
}: FlyoutAccordionSidebarProps) {
  const baseId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState<FlyoutAccordionLayout>(defaultLayout);
  const [activeItemId, setActiveItemId] = useState(defaultActiveItemId);
  const [expandedSectionIds, setExpandedSectionIds] = useState<string[]>(
    defaultExpandedSectionIds
  );
  const [flyoutSectionId, setFlyoutSectionId] = useState<string | null>(
    defaultFlyoutSectionId
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFlyoutSectionId(null);
        setMobileDrawerOpen(false);
      }
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setFlyoutSectionId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const updateLayout = (next: FlyoutAccordionLayout) => {
    setLayout(next);
    onLayoutChange?.(next);
  };

  const handleSelect = (
    itemId: string,
    label: string,
    href: string,
    parentSectionId?: string
  ) => {
    setActiveItemId(itemId);
    if (
      parentSectionId &&
      !expandedSectionIds.includes(parentSectionId)
    ) {
      setExpandedSectionIds((prev) => [...prev, parentSectionId]);
    }
    onSelectItem?.(itemId, label, href);
  };

  const toggleAccordionSection = (section: FlyoutAccordionSection) => {
    if (!section.items || section.items.length === 0) {
      handleSelect(section.id, section.label, section.href);
      return;
    }
    setExpandedSectionIds((prev) =>
      prev.includes(section.id)
        ? prev.filter((id) => id !== section.id)
        : [...prev, section.id]
    );
  };

  const sectionContainsActive = (section: FlyoutAccordionSection) =>
    activeItemId === section.id ||
    Boolean(section.items?.some((item) => item.id === activeItemId));

  const renderExpandedAccordionBody = (scopeId: string, showClose: boolean) => (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground">
            <BrandStarburstMark />
          </div>
          <span className="text-base font-semibold leading-normal text-foreground">
            {brandLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showClose) {
              setMobileDrawerOpen(false);
            } else {
              updateLayout(layout === "expanded" ? "rail" : "rail");
            }
          }}
          aria-label={showClose ? "Close sidebar menu" : "Collapse sidebar to icon rail"}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {showClose ? (
            <X className="h-4 w-4" strokeWidth={2} />
          ) : (
            <PanelLeftClose className="h-4 w-4" strokeWidth={2} />
          )}
        </button>
      </div>

      <nav aria-label="Accordion workspace navigation" className="space-y-1.5">
        {sections.map((section) => {
          const hasChildren = Boolean(section.items && section.items.length > 0);
          const isExpanded = expandedSectionIds.includes(section.id);
          const isSectionActive = sectionContainsActive(section);

          if (section.featured) {
            return (
              <div key={section.id} className="space-y-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleAccordionSection(section)}
                  aria-expanded={hasChildren ? isExpanded : undefined}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-primary px-3 text-sm font-medium leading-normal text-primary-foreground shadow-sm transition-opacity hover:opacity-95 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <span className="flex items-center gap-3">
                    {renderSectionIcon(section.icon)}
                    <span>{section.label}</span>
                  </span>
                  {hasChildren &&
                    (isExpanded ? (
                      <ChevronUp className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <ChevronDown className="h-4 w-4" strokeWidth={2} />
                    ))}
                </motion.button>

                <AnimatePresence initial={false}>
                  {hasChildren && isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="ml-5 space-y-1 overflow-hidden border-l border-border pl-3 pt-1"
                    >
                      {section.items?.map((subItem) => {
                        const isChildActive = activeItemId === subItem.id;
                        return (
                          <motion.button
                            key={subItem.id}
                            type="button"
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              handleSelect(
                                subItem.id,
                                subItem.label,
                                subItem.href,
                                section.id
                              )
                            }
                            className={cn(
                              "relative flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                              isChildActive
                                ? "font-medium text-foreground"
                                : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                            )}
                          >
                            {isChildActive && (
                              <motion.span
                                layoutId={`${baseId}-${scopeId}-sub-active`}
                                transition={SPRING_TRANSITION}
                                className="absolute inset-0 rounded-xl bg-muted"
                              />
                            )}
                            <span className="relative z-10 truncate">
                              {subItem.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }

          return (
            <div key={section.id} className="space-y-1">
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleAccordionSection(section)}
                aria-expanded={hasChildren ? isExpanded : undefined}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isSectionActive
                    ? "bg-muted/80 font-medium text-foreground"
                    : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {renderSectionIcon(section.icon)}
                  <span className="truncate">{section.label}</span>
                </span>
                {hasChildren &&
                  (isExpanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0" strokeWidth={2} />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={2} />
                  ))}
              </motion.button>

              <AnimatePresence initial={false}>
                {hasChildren && isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="ml-5 space-y-1 overflow-hidden border-l border-border pl-3 pt-1"
                  >
                    {section.items?.map((subItem) => {
                      const isChildActive = activeItemId === subItem.id;
                      return (
                        <motion.button
                          key={subItem.id}
                          type="button"
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            handleSelect(
                              subItem.id,
                              subItem.label,
                              subItem.href,
                              section.id
                            )
                          }
                          className={cn(
                            "relative flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                            isChildActive
                              ? "font-medium text-foreground"
                              : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                          )}
                        >
                          {isChildActive && (
                            <motion.span
                              layoutId={`${baseId}-${scopeId}-sub-active`}
                              transition={SPRING_TRANSITION}
                              className="absolute inset-0 rounded-xl bg-muted"
                            />
                          )}
                          <span className="relative z-10 truncate">
                            {subItem.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
    </div>
  );

  const showRail = layout === "dual" || layout === "rail";
  const showExpanded = layout === "dual" || layout === "expanded";

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={containerRef}
        aria-label="Dual-mode flyout and accordion navigation sidebar"
        className={cn("w-full max-w-full font-sans", className)}
      >
        {/* Mobile header bar (< 768px) */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground">
              <BrandStarburstMark />
            </div>
            <span className="text-base font-semibold leading-normal text-foreground">
              {brandLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Mobile slide-over drawer */}
        <AnimatePresence initial={false}>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex md:hidden"
            >
              <button
                type="button"
                aria-label="Dismiss navigation drawer"
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 bg-foreground/20 backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              <motion.aside
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-label="Mobile navigation drawer"
                className="relative z-10 h-full w-80 max-w-full overflow-y-auto border-r border-border bg-card shadow-lg"
              >
                {renderExpandedAccordionBody("mobile", true)}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop mode switcher bar */}
        <div className="hidden md:flex md:flex-col md:items-center md:gap-6">
          <div
            role="group"
            aria-label="Sidebar preview mode"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted p-1"
          >
            {(
              [
                { id: "dual", label: "Dual view" },
                { id: "rail", label: "Flyout rail" },
                { id: "expanded", label: "Expanded tree" },
              ] as const
            ).map((option) => {
              const selected = layout === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateLayout(option.id)}
                  aria-pressed={selected}
                  className={cn(
                    "relative min-h-11 rounded-lg px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
                    selected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`${baseId}-layout-tab`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-lg bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{option.label}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop dual or single panel stage */}
          <div
            className={cn(
              "flex w-full items-start justify-center",
              layout === "dual" ? "gap-64" : "gap-6"
            )}
          >
            {showRail && (
              <aside
                aria-label="Collapsed flyout icon rail"
                className="relative flex w-16 shrink-0 flex-col items-center gap-2 rounded-2xl border border-border bg-card p-2.5 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateLayout(layout === "rail" ? "dual" : "expanded")
                  }
                  aria-label="Expand accordion sidebar"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={2} />
                </button>

                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground"
                >
                  <BrandStarburstMark />
                </div>

                <div className="h-px w-8 bg-border" />

                {sections.map((section) => {
                  const hasFlyout = Boolean(
                    section.items && section.items.length > 0
                  );
                  const isFlyoutOpen = flyoutSectionId === section.id;
                  const isSectionActive = sectionContainsActive(section);

                  return (
                    <div
                      key={section.id}
                      className="relative flex items-center"
                      onMouseEnter={() => setFlyoutSectionId(section.id)}
                    >
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          if (hasFlyout) {
                            setFlyoutSectionId((prev) =>
                              prev === section.id ? null : section.id
                            );
                          } else {
                            setFlyoutSectionId(null);
                            handleSelect(
                              section.id,
                              section.label,
                              section.href
                            );
                          }
                        }}
                        onFocus={() => setFlyoutSectionId(section.id)}
                        aria-label={section.label}
                        aria-expanded={hasFlyout ? isFlyoutOpen : undefined}
                        className={cn(
                          "relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          section.featured
                            ? "bg-primary text-primary-foreground shadow-sm hover:opacity-95"
                            : isFlyoutOpen || isSectionActive
                              ? "bg-muted text-foreground"
                              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                        )}
                      >
                        {renderSectionIcon(section.icon)}
                      </motion.button>

                      <AnimatePresence initial={false}>
                        {isFlyoutOpen && (
                          <motion.div
                            initial={{ opacity: 0, x: -6, scale: 0.97 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -6, scale: 0.97 }}
                            transition={{ duration: 0.16 }}
                            className="absolute left-14 top-0 z-30 flex flex-col items-start gap-2"
                          >
                            <span className="ml-2 whitespace-nowrap rounded-lg bg-foreground px-3 py-1 text-sm font-medium leading-normal text-background shadow-md">
                              {section.label}
                            </span>

                            {hasFlyout && (
                              <div
                                role="menu"
                                aria-label={`${section.label} submenu`}
                                className="w-56 rounded-2xl border border-border bg-popover p-2 shadow-lg"
                              >
                                <div className="space-y-1">
                                  {section.items?.map((subItem) => {
                                    const isChildActive =
                                      activeItemId === subItem.id;
                                    return (
                                      <motion.button
                                        key={subItem.id}
                                        type="button"
                                        role="menuitem"
                                        whileHover={{ x: 2 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() =>
                                          handleSelect(
                                            subItem.id,
                                            subItem.label,
                                            subItem.href,
                                            section.id
                                          )
                                        }
                                        className={cn(
                                          "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                                          isChildActive
                                            ? "bg-muted font-medium text-foreground"
                                            : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                                        )}
                                      >
                                        <span className="truncate">
                                          {subItem.label}
                                        </span>
                                      </motion.button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </aside>
            )}

            {showExpanded && (
              <aside
                aria-label="Expanded accordion navigation"
                className="w-72 shrink-0 rounded-2xl border border-border bg-card shadow-sm"
              >
                {renderExpandedAccordionBody("desktop", false)}
              </aside>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default FlyoutAccordionSidebar;
