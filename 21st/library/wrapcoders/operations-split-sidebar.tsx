"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  CircleDollarSign,
  Download,
  Factory,
  Menu,
  Package,
  PanelLeft,
  PieChart,
  ScanLine,
  Search,
  Tag,
  User,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for the primary ERP navigation panel.
 */
export type OperationsPrimaryIconKey =
  | "contacts"
  | "products"
  | "sales"
  | "purchase"
  | "shipping"
  | "receiving"
  | "inventory"
  | "manufacturing"
  | "financials";

/**
 * Single navigation row inside the primary inverted operations panel.
 */
export interface OperationsPrimaryItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered beside the label. */
  icon: OperationsPrimaryIconKey;
  /** Single-key shortcut badge text. */
  shortcut: string;
  /** Target URL or route hash. */
  href: string;
}

/**
 * Section grouping inside the primary ERP navigation panel.
 */
export interface OperationsPrimarySection {
  /** Unique section identifier. */
  id: string;
  /** Section heading label. */
  title: string;
  /** Items belonging to this section. */
  items: OperationsPrimaryItem[];
}

/**
 * Row item inside the secondary Views or Channels list.
 */
export interface OperationsFilterItem {
  /** Unique filter identifier. */
  id: string;
  /** Filter label. */
  label: string;
  /** Optional formatted count badge. */
  count?: string;
  /** Whether the label uses primary accent emphasis. */
  accent?: boolean;
}

/**
 * Custom saved view option inside the User defined views selector.
 */
export interface OperationsSavedView {
  /** Unique saved view identifier. */
  id: string;
  /** Display label in the dropdown list. */
  label: string;
}

/**
 * Props for the OperationsSplitSidebar component.
 */
export interface OperationsSplitSidebarProps {
  /** Brand wordmark displayed in the primary header. */
  brandName?: string;
  /** Search shortcut badge label. */
  searchShortcut?: string;
  /** User initials displayed in the header avatar. */
  userInitials?: string;
  /** User full name for accessible avatar label. */
  userName?: string;
  /** Sections rendered in the inverted primary sidebar. */
  primarySections?: OperationsPrimarySection[];
  /** Status filter rows in the Views section. */
  views?: OperationsFilterItem[];
  /** Channel filter rows in the Channels section. */
  channels?: OperationsFilterItem[];
  /** Saved view options in the User defined views dropdown. */
  savedViews?: OperationsSavedView[];
  /** Initial active primary item ID. */
  defaultPrimaryId?: string;
  /** Initial active view or channel ID in the secondary panel. */
  defaultViewId?: string;
  /** Initial selected saved view ID. */
  defaultSavedViewId?: string | null;
  /** Whether the primary panel starts collapsed to an icon rail. */
  defaultCollapsed?: boolean;
  /** Additional Tailwind classes applied to the root wrapper. */
  className?: string;
  /** Callback fired when a primary navigation item is selected. */
  onSelectPrimary?: (itemId: string, href: string) => void;
  /** Callback fired when a view or channel filter is selected. */
  onSelectView?: (viewId: string) => void;
  /** Callback fired when a user-defined saved view is selected. */
  onSelectSavedView?: (savedView: OperationsSavedView) => void;
  /** Callback fired when the search query changes. */
  onSearchChange?: (query: string) => void;
  /** Callback fired when the primary panel collapses or expands. */
  onCollapseChange?: (collapsed: boolean) => void;
}

const DEFAULT_PRIMARY_SECTIONS: OperationsPrimarySection[] = [
  {
    id: "label",
    title: "Label",
    items: [
      {
        id: "contacts",
        label: "Contacts",
        icon: "contacts",
        shortcut: "C",
        href: "#contacts",
      },
      {
        id: "products",
        label: "Products",
        icon: "products",
        shortcut: "D",
        href: "#products",
      },
      {
        id: "sales",
        label: "Sales",
        icon: "sales",
        shortcut: "S",
        href: "#sales",
      },
    ],
  },
  {
    id: "inventory",
    title: "Inventory",
    items: [
      {
        id: "purchase",
        label: "Purchase",
        icon: "purchase",
        shortcut: "P",
        href: "#purchase",
      },
      {
        id: "shipping",
        label: "Shipping",
        icon: "shipping",
        shortcut: "S",
        href: "#shipping",
      },
      {
        id: "receiving",
        label: "Receiving",
        icon: "receiving",
        shortcut: "R",
        href: "#receiving",
      },
      {
        id: "inventory-stock",
        label: "Inventory",
        icon: "inventory",
        shortcut: "I",
        href: "#inventory",
      },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    items: [
      {
        id: "manufacturing",
        label: "Manufacturing",
        icon: "manufacturing",
        shortcut: "M",
        href: "#manufacturing",
      },
      {
        id: "financials",
        label: "Financials",
        icon: "financials",
        shortcut: "F",
        href: "#financials",
      },
    ],
  },
];

const DEFAULT_VIEWS: OperationsFilterItem[] = [
  { id: "all-unshipped", label: "All unshipped", count: "258" },
  { id: "draft", label: "Draft", count: "5" },
  { id: "quotation", label: "Quotation" },
  { id: "confirmed", label: "Confirmed" },
  { id: "processing", label: "Processing", count: "15", accent: true },
  { id: "done", label: "Done", count: "2,254" },
];

const DEFAULT_CHANNELS: OperationsFilterItem[] = [
  { id: "exceptions", label: "Exceptions", count: "3" },
  { id: "provisional", label: "Provisional", count: "5" },
  { id: "failed", label: "Failed" },
  { id: "ignored", label: "Ignored" },
];

const DEFAULT_SAVED_VIEWS: OperationsSavedView[] = [
  { id: "priority-backorders", label: "Priority backorders" },
  { id: "same-day-dispatch", label: "Same-day dispatch" },
  { id: "supplier-holds", label: "Supplier holds" },
  { id: "warehouse-audit", label: "Warehouse B audit" },
];

function OperationsLogoMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="4" rx="1.5" fill="currentColor" />
      <rect
        x="3"
        y="10.5"
        width="12"
        height="4"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <rect
        x="3"
        y="17"
        width="6"
        height="4"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.7"
      />
    </svg>
  );
}

function renderPrimaryIcon(icon: OperationsPrimaryIconKey) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "contacts":
      return <User className={iconClass} strokeWidth={2} />;
    case "products":
      return <Package className={iconClass} strokeWidth={2} />;
    case "sales":
      return <CircleDollarSign className={iconClass} strokeWidth={2} />;
    case "purchase":
      return <Tag className={iconClass} strokeWidth={2} />;
    case "shipping":
      return <Box className={iconClass} strokeWidth={2} />;
    case "receiving":
      return <Download className={iconClass} strokeWidth={2} />;
    case "inventory":
      return <ScanLine className={iconClass} strokeWidth={2} />;
    case "manufacturing":
      return <Factory className={iconClass} strokeWidth={2} />;
    case "financials":
      return <PieChart className={iconClass} strokeWidth={2} />;
  }
}

/**
 * Split ERP operations sidebar pairing a collapsible inverted primary rail
 * with keyboard shortcut hints and a secondary Views & Channels filter panel.
 */
export function OperationsSplitSidebar({
  brandName = "Northstar Ops",
  searchShortcut = "Cmd+K",
  userInitials = "DR",
  userName = "Daniel Reed",
  primarySections = DEFAULT_PRIMARY_SECTIONS,
  views = DEFAULT_VIEWS,
  channels = DEFAULT_CHANNELS,
  savedViews = DEFAULT_SAVED_VIEWS,
  defaultPrimaryId = "products",
  defaultViewId = "draft",
  defaultSavedViewId = null,
  defaultCollapsed = false,
  className,
  onSelectPrimary,
  onSelectView,
  onSelectSavedView,
  onSearchChange,
  onCollapseChange,
}: OperationsSplitSidebarProps) {
  const [activePrimaryId, setActivePrimaryId] = useState(defaultPrimaryId);
  const [activeViewId, setActiveViewId] = useState(defaultViewId);
  const [selectedSavedViewId, setSelectedSavedViewId] = useState<string | null>(
    defaultSavedViewId
  );
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedViewMenuOpen, setSavedViewMenuOpen] = useState(false);
  const [hoveredRailId, setHoveredRailId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const savedMenuId = useId();
  const drawerId = useId();
  const primarySpringId = useId();
  const viewSpringId = useId();

  useEffect(() => {
    setActivePrimaryId(defaultPrimaryId);
  }, [defaultPrimaryId]);

  useEffect(() => {
    setActiveViewId(defaultViewId);
  }, [defaultViewId]);

  useEffect(() => {
    setSelectedSavedViewId(defaultSavedViewId);
  }, [defaultSavedViewId]);

  useEffect(() => {
    setCollapsed(defaultCollapsed);
  }, [defaultCollapsed]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSavedViewMenuOpen(false);
        setMobileOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setSavedViewMenuOpen(false);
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

  const selectedSavedView =
    savedViews.find((sv) => sv.id === selectedSavedViewId) ?? null;

  const filteredSections = primarySections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ),
    }))
    .filter((section) => section.items.length > 0);

  const handleToggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    if (next) setSearchOpen(false);
    onCollapseChange?.(next);
  };

  const renderSplitPanels = (isMobile = false) => {
    const isRailOnly = isMobile ? true : collapsed;

    return (
      <div className="flex h-full min-h-full bg-card text-card-foreground">
        {/* Inverted Primary Operations Navigation */}
        <motion.nav
          aria-label="Operations modules"
          initial={false}
          animate={{ width: isRailOnly ? 64 : 288 }}
          transition={{ duration: 0.2 }}
          className="relative flex shrink-0 flex-col bg-primary text-primary-foreground"
        >
          {/* Header */}
          <div
            className={cn(
              "flex items-center gap-2 border-b border-primary-foreground/15 px-3 py-4",
              isRailOnly ? "flex-col justify-center" : "justify-between"
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-primary-foreground">
                <OperationsLogoMark />
              </span>
              {!isRailOnly && (
                <span className="truncate text-base font-semibold leading-normal tracking-tight">
                  {brandName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <span
                title={userName}
                aria-label={userName}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20 text-sm font-semibold leading-normal text-primary-foreground"
              >
                {userInitials}
              </span>
              {!isMobile && (
                <button
                  type="button"
                  aria-label={
                    collapsed
                      ? "Expand operations panel"
                      : "Collapse operations panel"
                  }
                  onClick={handleToggleCollapse}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {collapsed ? (
                    <PanelLeft className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Search Row */}
          <div className="border-b border-primary-foreground/15 px-2 py-2">
            {isRailOnly ? (
              <button
                type="button"
                aria-label="Expand and search operations"
                onClick={() => {
                  if (!isMobile) {
                    setCollapsed(false);
                    setSearchOpen(true);
                    onCollapseChange?.(false);
                  }
                }}
                className="flex min-h-11 w-full items-center justify-center rounded-xl text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Search className="h-4 w-4" strokeWidth={2} />
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setSearchOpen((prev) => !prev)}
                  className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-medium leading-normal text-primary-foreground/85 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span className="flex items-center gap-3">
                    <Search className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span>Search</span>
                  </span>
                  <span className="text-sm font-normal leading-normal text-primary-foreground/70">
                    {searchShortcut}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {searchOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="overflow-hidden px-1 pb-1"
                    >
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => {
                          setSearchQuery(event.target.value);
                          onSearchChange?.(event.target.value);
                        }}
                        placeholder="Filter modules..."
                        aria-label="Filter operations modules"
                        className="min-h-11 w-full rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3 text-sm leading-normal text-primary-foreground placeholder:text-primary-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Primary Sections */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 py-4">
            {filteredSections.map((section, idx) => (
              <div
                key={section.id}
                className={cn(
                  "flex flex-col gap-1",
                  idx > 0 && "border-t border-primary-foreground/15 pt-4"
                )}
              >
                {!isRailOnly && (
                  <p className="px-3 pb-1 text-sm font-medium leading-normal text-primary-foreground/65">
                    {section.title}
                  </p>
                )}

                {section.items.map((item) => {
                  const isActive = activePrimaryId === item.id;
                  const showTooltip =
                    isRailOnly && hoveredRailId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="relative"
                      onMouseEnter={() => setHoveredRailId(item.id)}
                      onMouseLeave={() => setHoveredRailId(null)}
                    >
                      <motion.button
                        type="button"
                        aria-label={isRailOnly ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        whileHover={isRailOnly ? undefined : { x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onFocus={() => setHoveredRailId(item.id)}
                        onBlur={() => setHoveredRailId(null)}
                        onClick={() => {
                          setActivePrimaryId(item.id);
                          onSelectPrimary?.(item.id, item.href);
                        }}
                        className={cn(
                          "relative flex min-h-11 w-full items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isRailOnly
                            ? "justify-center px-2"
                            : "justify-between px-3",
                          isActive
                            ? "text-primary-foreground"
                            : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`${primarySpringId}-${
                              isMobile ? "m" : "d"
                            }`}
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-xl bg-primary-foreground/20"
                          />
                        )}
                        <span className="relative z-10 flex min-w-0 items-center gap-3">
                          {renderPrimaryIcon(item.icon)}
                          {!isRailOnly && (
                            <span className="truncate text-sm font-medium leading-normal">
                              {item.label}
                            </span>
                          )}
                        </span>

                        {!isRailOnly && (
                          <span className="relative z-10 shrink-0 text-sm font-normal leading-normal text-primary-foreground/65">
                            {item.shortcut}
                          </span>
                        )}
                      </motion.button>

                      <AnimatePresence initial={false}>
                        {showTooltip && (
                          <motion.div
                            role="tooltip"
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -4 }}
                            transition={{ duration: 0.14 }}
                            className="pointer-events-none absolute left-full top-1/2 z-40 ml-3 -translate-y-1/2 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-1.5 text-sm font-semibold leading-normal text-popover-foreground shadow-md"
                          >
                            {item.label}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </motion.nav>

        {/* Secondary Views & Channels Panel */}
        <aside
          aria-label="Views and channels"
          className="flex w-64 shrink-0 flex-col justify-between border-r border-border bg-card px-4 py-4 text-card-foreground"
        >
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto">
            {isMobile && (
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-base font-semibold leading-normal text-foreground">
                  {brandName}
                </span>
                <button
                  type="button"
                  aria-label="Close operations drawer"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>
            )}

            {/* Views Group */}
            <div className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-sm font-medium leading-normal text-muted-foreground">
                Views
              </p>
              {views.map((view) => {
                const isActive = activeViewId === view.id;
                return (
                  <motion.button
                    key={view.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveViewId(view.id);
                      onSelectView?.(view.id);
                      if (isMobile) setMobileOpen(false);
                    }}
                    className={cn(
                      "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      view.accent
                        ? "font-semibold text-primary"
                        : isActive
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground hover:bg-accent/60"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${viewSpringId}-${isMobile ? "m" : "d"}`}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-xl bg-accent"
                      />
                    )}
                    <span className="relative z-10 truncate">{view.label}</span>
                    {view.count && (
                      <span
                        className={cn(
                          "relative z-10 shrink-0 text-sm font-medium leading-normal",
                          view.accent
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                      >
                        {view.count}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Channels Group */}
            <div className="flex flex-col gap-1 border-t border-border pt-4">
              <p className="px-3 pb-1 text-sm font-medium leading-normal text-muted-foreground">
                Channels
              </p>
              {channels.map((channel) => {
                const isActive = activeViewId === channel.id;
                return (
                  <motion.button
                    key={channel.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveViewId(channel.id);
                      onSelectView?.(channel.id);
                      if (isMobile) setMobileOpen(false);
                    }}
                    className={cn(
                      "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground hover:bg-accent/60"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${viewSpringId}-${isMobile ? "m" : "d"}`}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-xl bg-accent"
                      />
                    )}
                    <span className="relative z-10 truncate">
                      {channel.label}
                    </span>
                    {channel.count && (
                      <span className="relative z-10 shrink-0 text-sm font-medium leading-normal text-muted-foreground">
                        {channel.count}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* User Defined Views Dropdown */}
            <div className="relative border-t border-border pt-4">
              <p className="px-1 pb-2 text-sm font-medium leading-normal text-muted-foreground">
                User defined views
              </p>

              <button
                type="button"
                aria-expanded={savedViewMenuOpen}
                aria-controls={savedMenuId}
                onClick={() => setSavedViewMenuOpen((prev) => !prev)}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 text-left text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="truncate">
                  {selectedSavedView ? selectedSavedView.label : "Select view"}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                    savedViewMenuOpen && "rotate-180"
                  )}
                  strokeWidth={2}
                />
              </button>

              <AnimatePresence initial={false}>
                {savedViewMenuOpen && (
                  <motion.div
                    id={savedMenuId}
                    role="listbox"
                    aria-label="Saved custom views"
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="mt-2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                  >
                    {savedViews.map((sv) => {
                      const isSelected = selectedSavedViewId === sv.id;
                      return (
                        <button
                          key={sv.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedSavedViewId(sv.id);
                            setSavedViewMenuOpen(false);
                            onSelectSavedView?.(sv);
                          }}
                          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <span className="truncate">{sv.label}</span>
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
            </div>
          </div>
        </aside>
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn("font-sans text-foreground", className)}
      >
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2 md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <OperationsLogoMark />
            </span>
            <span className="truncate text-base font-semibold leading-normal text-foreground">
              {brandName}
            </span>
          </div>
          <button
            type="button"
            aria-label="Open operations navigation drawer"
            aria-expanded={mobileOpen}
            aria-controls={drawerId}
            onClick={() => setMobileOpen(true)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Desktop Split Sidebar */}
        <div className="hidden h-full min-h-full md:flex">
          {renderSplitPanels(false)}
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
                {renderSplitPanels(true)}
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

export default OperationsSplitSidebar;
