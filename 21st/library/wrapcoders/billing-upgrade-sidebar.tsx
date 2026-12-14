"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart2,
  Bell,
  Building2,
  Check,
  ChevronsUpDown,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Inbox,
  LayoutGrid,
  Menu,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  TrendingUp,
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
 * Supported Lucide icon keys for Pointsale rail and menu navigation.
 */
export type BillingSidebarIconKey =
  | "inbox"
  | "notifications"
  | "dashboard"
  | "analytics"
  | "reporting"
  | "orders"
  | "invoices"
  | "manufacturers"
  | "trash"
  | "preferences"
  | "themes"
  | "help";

/**
 * Navigation item inside the Pointsale sidebar.
 */
export interface BillingNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered alongside the label. */
  icon: BillingSidebarIconKey;
  /** Optional counter badge such as "12" or "15+". */
  badge?: string;
}

/**
 * Plan status shown inside the upgrade card and footer.
 */
export interface BillingPlanInfo {
  /** Current plan name such as "Pro trial". */
  planName: string;
  /** Short upgrade description text. */
  description: string;
  /** Call-to-action button label. */
  ctaLabel: string;
}

/**
 * User summary shown in the sidebar footer.
 */
export interface BillingUserProfile {
  /** Display name. */
  name: string;
  /** Two-letter initials fallback for the avatar badge. */
  initials: string;
  /** Plan or role subtitle. */
  subtitle: string;
}

/**
 * Props for the BillingUpgradeSidebar component.
 */
export interface BillingUpgradeSidebarProps {
  /** Workspace brand title shown in the panel header. */
  brandName?: string;
  /** Alert items shown above the main Menu section. */
  alertItems?: BillingNavItem[];
  /** Main Menu navigation items. */
  menuItems?: BillingNavItem[];
  /** Utility items shown above the user profile footer. */
  utilityItems?: BillingNavItem[];
  /** Plan upgrade card configuration. */
  plan?: BillingPlanInfo;
  /** User profile summary rendered in the footer. */
  user?: BillingUserProfile;
  /** Initially active navigation item identifier. */
  defaultActiveId?: string;
  /** Whether the expanded panel starts open on desktop. */
  defaultPanelOpen?: boolean;
  /** Controlled or initial dark mode switch state. */
  darkMode?: boolean;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when any navigation item is selected. */
  onSelectItem?: (item: BillingNavItem) => void;
  /** Callback fired when the Upgrade to Pro CTA is activated. */
  onUpgradeClick?: () => void;
  /** Callback fired when the dark mode switch is toggled. */
  onToggleDarkMode?: (nextDark: boolean) => void;
  /** Callback fired when the user profile footer is clicked. */
  onProfileClick?: () => void;
}

const DEFAULT_ALERT_ITEMS: BillingNavItem[] = [
  { id: "inbox", label: "Inbox", icon: "inbox", badge: "12" },
  {
    id: "notifications",
    label: "Notifications",
    icon: "notifications",
    badge: "15+",
  },
];

const DEFAULT_MENU_ITEMS: BillingNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "product-analytics", label: "Product analytics", icon: "analytics" },
  { id: "reporting", label: "Reporting", icon: "reporting" },
  { id: "order-summary", label: "Order summary", icon: "orders" },
  { id: "invoices", label: "Invoices", icon: "invoices" },
  { id: "manufacturers", label: "Manufacturers", icon: "manufacturers" },
  { id: "trash", label: "Trash", icon: "trash" },
];

const DEFAULT_UTILITY_ITEMS: BillingNavItem[] = [
  { id: "preferences", label: "Preferences", icon: "preferences" },
  { id: "themes", label: "Themes", icon: "themes" },
  { id: "help", label: "Help", icon: "help" },
];

const DEFAULT_PLAN: BillingPlanInfo = {
  planName: "Pro trial",
  description: "Upgrade to Pro to get the latest and exclusive features",
  ctaLabel: "Upgrade to Pro",
};

const DEFAULT_USER: BillingUserProfile = {
  name: "Brooklyn",
  initials: "BR",
  subtitle: "Pro trial",
};

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderBillingIcon(icon: BillingSidebarIconKey, className?: string) {
  const iconClass = cn("h-4 w-4 shrink-0", className);
  switch (icon) {
    case "inbox":
      return <Inbox className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "notifications":
      return <Bell className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "dashboard":
      return (
        <LayoutGrid className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "analytics":
      return (
        <BarChart2 className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "reporting":
      return (
        <TrendingUp className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "orders":
      return (
        <FileText className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "invoices":
      return (
        <FileSpreadsheet
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "manufacturers":
      return (
        <Building2 className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "trash":
      return (
        <Trash2 className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "preferences":
      return (
        <SlidersHorizontal
          className={iconClass}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "themes":
      return (
        <Palette className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
    case "help":
    default:
      return (
        <HelpCircle className={iconClass} strokeWidth={2} aria-hidden="true" />
      );
  }
}

function RadialBurstMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2l1.6 6.2L18.8 4l-2.8 5.6L22 12l-6 2.4 2.8 5.6-5.2-4.2L12 22l-1.6-6.2L5.2 20l2.8-5.6L2 12l6-2.4L5.2 4l5.2 4.2L12 2z" />
    </svg>
  );
}

/**
 * SaaS billing and Pro upgrade sidebar featuring a collapsed icon rail,
 * quick search filter, plan upgrade card, interactive dark mode switch, and account footer.
 */
export function BillingUpgradeSidebar({
  brandName = "Pointsale",
  alertItems = DEFAULT_ALERT_ITEMS,
  menuItems = DEFAULT_MENU_ITEMS,
  utilityItems = DEFAULT_UTILITY_ITEMS,
  plan = DEFAULT_PLAN,
  user = DEFAULT_USER,
  defaultActiveId = "dashboard",
  defaultPanelOpen = true,
  darkMode: controlledDarkMode,
  className,
  onSelectItem,
  onUpgradeClick,
  onToggleDarkMode,
  onProfileClick,
}: BillingUpgradeSidebarProps) {
  const uid = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [activeId, setActiveId] = useState(defaultActiveId);
  const [panelOpen, setPanelOpen] = useState(defaultPanelOpen);
  const [searchQuery, setSearchQuery] = useState("");
  const [internalDarkMode, setInternalDarkMode] = useState(false);
  const [upgraded, setUpgraded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkMode =
    controlledDarkMode !== undefined ? controlledDarkMode : internalDarkMode;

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

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMenuItems = normalizedQuery
    ? menuItems.filter((item) =>
        item.label.toLowerCase().includes(normalizedQuery)
      )
    : menuItems;

  const allItems = [...alertItems, ...menuItems, ...utilityItems];
  const activeItem =
    allItems.find((item) => item.id === activeId) ?? menuItems[0];

  function handleSelectNav(item: BillingNavItem) {
    setActiveId(item.id);
    onSelectItem?.(item);
    setMobileOpen(false);
  }

  function handleFocusSearch() {
    if (!panelOpen) {
      setPanelOpen(true);
    }
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
  }

  function handleToggleDark() {
    const next = !isDarkMode;
    if (controlledDarkMode === undefined) {
      setInternalDarkMode(next);
    }
    onToggleDarkMode?.(next);
  }

  function handleUpgrade() {
    setUpgraded((prev) => !prev);
    onUpgradeClick?.();
  }

  function renderNavRow(
    item: BillingNavItem,
    pillLayoutId: string,
    compactRail: boolean
  ) {
    const isActive = activeId === item.id;
    if (compactRail) {
      return (
        <motion.button
          key={item.id}
          type="button"
          onClick={() => handleSelectNav(item)}
          whileTap={{ scale: 0.96 }}
          aria-label={item.label}
          aria-pressed={isActive}
          title={item.label}
          className={cn(
            "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            isActive
              ? "text-foreground"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {isActive && (
            <motion.span
              layoutId={pillLayoutId}
              transition={SPRING_TRANSITION}
              className="absolute inset-0 rounded-xl border border-border bg-background shadow-sm"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">
            {renderBillingIcon(item.icon, "h-5 w-5")}
          </span>
        </motion.button>
      );
    }

    return (
      <motion.button
        key={item.id}
        type="button"
        onClick={() => handleSelectNav(item)}
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.98 }}
        aria-pressed={isActive}
        className={cn(
          "relative flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
          isActive
            ? "font-medium text-foreground"
            : "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        )}
      >
        {isActive && (
          <motion.span
            layoutId={pillLayoutId}
            transition={SPRING_TRANSITION}
            className="absolute inset-0 rounded-xl border border-border bg-background shadow-sm"
            aria-hidden="true"
          />
        )}
        <span className="relative z-10 flex min-w-0 items-center gap-3">
          {renderBillingIcon(
            item.icon,
            isActive ? "text-foreground" : "text-muted-foreground"
          )}
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge && (
          <span className="relative z-10 ml-2 shrink-0 text-sm font-normal tabular-nums leading-normal text-muted-foreground">
            {item.badge}
          </span>
        )}
      </motion.button>
    );
  }

  function renderSidebarShell(suffix: string, showMobileClose: boolean) {
    const railLayoutId = `${uid}-rail-${suffix}`;
    const panelLayoutId = `${uid}-panel-${suffix}`;

    return (
      <div className="flex w-full items-stretch gap-3">
        <aside
          aria-label={`${brandName} compact rail`}
          className="hidden sm:flex w-16 shrink-0 flex-col items-center rounded-2xl border border-border bg-card px-2 py-3 text-card-foreground shadow-sm"
        >
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-label={`Toggle ${brandName} panel`}
            aria-expanded={panelOpen}
            className="mb-2 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RadialBurstMark />
          </button>

          <button
            type="button"
            onClick={handleFocusSearch}
            aria-label="Quick search"
            title="Quick search"
            className="mb-1 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Search className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center gap-1">
            {alertItems.map((item) => renderNavRow(item, railLayoutId, true))}
          </div>

          <div className="my-2 w-8 border-t border-border" />

          <nav
            aria-label="Rail menu"
            className="flex flex-1 flex-col items-center gap-1"
          >
            {menuItems.map((item) => renderNavRow(item, railLayoutId, true))}
          </nav>

          <motion.button
            type="button"
            onClick={handleUpgrade}
            whileTap={{ scale: 0.96 }}
            aria-label={plan.ctaLabel}
            title={plan.ctaLabel}
            className={cn(
              "mt-4 flex min-h-11 min-w-11 items-center justify-center rounded-full border shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
              upgraded
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-primary hover:bg-muted"
            )}
          >
            <Sparkles className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </motion.button>

          <div className="my-2 w-8 border-t border-border" />

          <div className="flex flex-col items-center gap-1">
            {renderNavRow(utilityItems[0], railLayoutId, true)}
            <button
              type="button"
              onClick={handleToggleDark}
              aria-label={
                isDarkMode ? "Disable dark mode" : "Enable dark mode"
              }
              aria-pressed={isDarkMode}
              title="Dark mode"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
            {utilityItems.slice(1).map((item) =>
              renderNavRow(item, railLayoutId, true)
            )}
          </div>

          <button
            type="button"
            onClick={() => onProfileClick?.()}
            aria-label={`${user.name} account`}
            className="mt-2 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {user.initials}
          </button>
        </aside>

        <AnimatePresence initial={false}>
          {(panelOpen || showMobileClose) && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="flex w-full min-w-0 flex-1 overflow-hidden sm:w-72 sm:flex-none"
            >
              <div className="flex w-full min-w-0 flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-primary">
                      <RadialBurstMark />
                    </span>
                    <h2 className="truncate text-lg font-semibold leading-normal tracking-tight text-foreground">
                      {brandName}
                    </h2>
                  </div>

                  {showMobileClose ? (
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close billing sidebar"
                      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <X
                        className="h-5 w-5"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPanelOpen(false)}
                      aria-label="Collapse sidebar panel"
                      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <PanelLeftClose
                        className="h-5 w-5"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                <div className="border-b border-border px-3 py-1">
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Quick search"
                      aria-label="Quick search navigation"
                      className="min-h-11 w-full rounded-xl bg-transparent pl-10 pr-10 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear quick search"
                        className="absolute right-0 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <X
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1 border-b border-border p-2">
                  {alertItems.map((item) =>
                    renderNavRow(item, panelLayoutId, false)
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-2">
                  <section aria-label="Main menu" className="flex flex-col gap-1">
                    <h3 className="px-3 py-1 text-sm font-medium leading-normal text-muted-foreground">
                      Menu
                    </h3>
                    {filteredMenuItems.length > 0 ? (
                      filteredMenuItems.map((item) =>
                        renderNavRow(item, panelLayoutId, false)
                      )
                    ) : (
                      <p className="px-3 py-3 text-sm font-normal leading-normal text-muted-foreground">
                        No matching pages found.
                      </p>
                    )}
                  </section>

                  <div className="rounded-2xl border border-border bg-muted/60 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-border bg-background text-primary shadow-sm">
                        <Sparkles
                          className="h-5 w-5"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-normal leading-normal text-muted-foreground">
                          Current plan:
                        </p>
                        <p className="truncate text-sm font-semibold leading-normal text-foreground">
                          {upgraded ? "Pro workspace" : plan.planName}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-normal leading-normal text-muted-foreground">
                      {upgraded
                        ? "Pro features are active on this workspace."
                        : plan.description}
                    </p>

                    <motion.button
                      type="button"
                      onClick={handleUpgrade}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold leading-normal shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        upgraded
                          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      )}
                    >
                      {upgraded ? (
                        <Check
                          className="h-4 w-4 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      ) : (
                        <Zap
                          className="h-4 w-4 shrink-0 text-primary"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {upgraded ? "Pro plan active" : plan.ctaLabel}
                      </span>
                    </motion.button>
                  </div>
                </div>

                <div className="flex flex-col gap-1 border-t border-border p-2">
                  {renderNavRow(utilityItems[0], panelLayoutId, false)}

                  <div className="flex min-h-11 items-center justify-between rounded-xl px-3">
                    <span className="flex items-center gap-3 text-sm font-normal leading-normal text-muted-foreground">
                      {isDarkMode ? (
                        <Sun
                          className="h-4 w-4 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      ) : (
                        <Moon
                          className="h-4 w-4 shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      )}
                      <span>Dark mode</span>
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isDarkMode}
                      aria-label="Toggle dark mode"
                      onClick={handleToggleDark}
                      className="flex min-h-11 min-w-11 items-center justify-end rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span
                        className={cn(
                          "flex h-6 w-11 items-center rounded-full border border-border p-1 transition-colors",
                          isDarkMode ? "bg-primary" : "bg-muted"
                        )}
                      >
                        <motion.span
                          animate={{ x: isDarkMode ? 20 : 0 }}
                          transition={SPRING_TRANSITION}
                          className={cn(
                            "h-4 w-4 rounded-full shadow-sm",
                            isDarkMode
                              ? "bg-primary-foreground"
                              : "bg-background"
                          )}
                        />
                      </span>
                    </button>
                  </div>

                  {utilityItems.slice(1).map((item) =>
                    renderNavRow(item, panelLayoutId, false)
                  )}
                </div>

                <div className="border-t border-border p-2">
                  <button
                    type="button"
                    onClick={() => onProfileClick?.()}
                    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-2 py-1 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold leading-normal text-foreground">
                        {user.initials}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold leading-normal text-foreground">
                          {user.name}
                        </span>
                        <span className="block truncate text-sm font-normal leading-normal text-muted-foreground">
                          {upgraded ? "Pro workspace" : user.subtitle}
                        </span>
                      </span>
                    </span>
                    <ChevronsUpDown
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!panelOpen && !showMobileClose && (
          <div className="hidden sm:flex items-start pt-3">
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-label="Expand sidebar panel"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <PanelLeftOpen
                className="h-5 w-5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("w-full md:w-auto shrink-0 font-sans", className)}>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary">
              <RadialBurstMark />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {brandName}
              </p>
              <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                {activeItem?.label ?? "Dashboard"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open Pointsale navigation drawer"
            aria-expanded={mobileOpen}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="hidden md:flex">
          {renderSidebarShell("desktop", false)}
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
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
                className="relative z-10 flex h-full w-full max-w-sm overflow-y-auto p-3"
              >
                {renderSidebarShell("mobile", true)}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default BillingUpgradeSidebar;
