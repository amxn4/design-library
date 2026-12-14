"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart2,
  BookOpen,
  Code2,
  ExternalLink,
  FileBarChart,
  Home,
  Keyboard,
  Layers,
  LifeBuoy,
  LogOut,
  Menu,
  MessageCircle,
  Minus,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  PlusSquare,
  Send,
  Settings,
  ShoppingBag,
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
 * Supported Lucide icon keys for the primary vertical rail.
 */
export type StoreAdminRailIconKey =
  | "home"
  | "analytics"
  | "store"
  | "create"
  | "catalog"
  | "customers"
  | "support"
  | "settings"
  | "developer"
  | "help";

/**
 * Supported Lucide icon keys for the secondary store panel.
 */
export type StoreAdminPanelIconKey =
  | "overview"
  | "store"
  | "emails"
  | "reports"
  | "design"
  | "settings"
  | "guide";

/**
 * Supported icon keys for the user shortcut popover.
 */
export type StoreAdminUserActionIconKey =
  | "profile"
  | "settings"
  | "shortcuts"
  | "updates"
  | "logout";

/**
 * Single icon item in the primary left navigation rail.
 */
export interface StoreAdminRailItem {
  /** Unique rail item identifier. */
  id: string;
  /** Accessible label and tooltip text. */
  label: string;
  /** Icon key rendered inside the rail button. */
  icon: StoreAdminRailIconKey;
  /** Target URL or route hash. */
  href: string;
  /** Placement group inside the rail. */
  section?: "top" | "bottom";
}

/**
 * Tab entry in the secondary panel header.
 */
export interface StoreAdminTab {
  /** Unique tab identifier. */
  id: string;
  /** Short visible tab label. */
  label: string;
}

/**
 * Nested link rendered under an expandable navigation row.
 */
export interface StoreAdminSubItem {
  /** Unique sub-item identifier. */
  id: string;
  /** Visible sub-item label. */
  label: string;
  /** Target URL or route hash. */
  href: string;
}

/**
 * Navigation item inside the expanded secondary sidebar panel.
 */
export interface StoreAdminNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Icon key rendered next to the label. */
  icon: StoreAdminPanelIconKey;
  /** Target URL or route hash. */
  href: string;
  /** Tab ID this item belongs to. */
  tab: string;
  /** Optional expandable child items. */
  children?: StoreAdminSubItem[];
}

/**
 * Action row inside the user account shortcut popover.
 */
export interface StoreAdminUserAction {
  /** Unique action identifier. */
  id: string;
  /** Action label. */
  label: string;
  /** Keyboard shortcut hint. */
  shortcut: string;
  /** Icon key for the action row. */
  icon: StoreAdminUserActionIconKey;
  /** Whether a divider is rendered above this action. */
  dividerBefore?: boolean;
}

/**
 * User profile summary rendered in the bottom rail trigger and popover header.
 */
export interface StoreAdminUser {
  /** Display name. */
  name: string;
  /** Account email address. */
  email: string;
  /** Two-letter avatar initials. */
  initials: string;
  /** Whether the green online status dot is visible. */
  online?: boolean;
}

/**
 * Props for the StoreAdminSidebar component.
 */
export interface StoreAdminSidebarProps {
  /** Title displayed at the top of the expanded panel. */
  panelTitle?: string;
  /** Primary vertical icon rail items. */
  railItems?: StoreAdminRailItem[];
  /** Two-tab switcher items in the expanded panel. */
  tabs?: StoreAdminTab[];
  /** Navigation rows shown across the panel tabs. */
  navItems?: StoreAdminNavItem[];
  /** User summary for the avatar button and popover header. */
  user?: StoreAdminUser;
  /** Interactive shortcut actions inside the user popover. */
  userActions?: StoreAdminUserAction[];
  /** Initial active rail item ID. */
  defaultRailId?: string;
  /** Initial active tab ID. */
  defaultTabId?: string;
  /** Initial active navigation or sub-navigation item ID. */
  defaultActiveItemId?: string;
  /** Initial expanded accordion group IDs. */
  defaultExpandedGroupIds?: string[];
  /** Whether the secondary panel starts expanded on desktop. */
  defaultPanelOpen?: boolean;
  /** Whether the user shortcut popover starts open. */
  defaultUserMenuOpen?: boolean;
  /** Additional Tailwind classes applied to the outer wrapper. */
  className?: string;
  /** Callback fired when a rail icon is selected. */
  onSelectRail?: (railId: string) => void;
  /** Callback fired when a panel tab is selected. */
  onSelectTab?: (tabId: string) => void;
  /** Callback fired when a navigation or sub-navigation item is selected. */
  onSelectItem?: (itemId: string, href: string) => void;
  /** Callback fired when a user popover action is clicked. */
  onUserAction?: (actionId: string) => void;
  /** Callback fired when the secondary panel external/collapse header button is clicked. */
  onPanelToggle?: (open: boolean) => void;
}

const DEFAULT_RAIL_ITEMS: StoreAdminRailItem[] = [
  { id: "home", label: "Home", icon: "home", href: "#home", section: "top" },
  {
    id: "analytics",
    label: "Analytics",
    icon: "analytics",
    href: "#analytics",
    section: "top",
  },
  {
    id: "store",
    label: "Online store",
    icon: "store",
    href: "#store",
    section: "top",
  },
  {
    id: "create",
    label: "New entry",
    icon: "create",
    href: "#create",
    section: "top",
  },
  {
    id: "catalog",
    label: "Catalog",
    icon: "catalog",
    href: "#catalog",
    section: "top",
  },
  {
    id: "customers",
    label: "Customers",
    icon: "customers",
    href: "#customers",
    section: "top",
  },
  {
    id: "support",
    label: "Feedback",
    icon: "support",
    href: "#feedback",
    section: "top",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "settings",
    href: "#settings",
    section: "top",
  },
  {
    id: "developer",
    label: "Developer tools",
    icon: "developer",
    href: "#developer",
    section: "bottom",
  },
  {
    id: "help",
    label: "Help center",
    icon: "help",
    href: "#help",
    section: "bottom",
  },
];

const DEFAULT_TABS: StoreAdminTab[] = [
  { id: "overview", label: "Overview" },
  { id: "guides", label: "Guides" },
];

const DEFAULT_NAV_ITEMS: StoreAdminNavItem[] = [
  {
    id: "overview-root",
    label: "Overview",
    icon: "overview",
    href: "#overview",
    tab: "overview",
  },
  {
    id: "store-group",
    label: "Store",
    icon: "store",
    href: "#store",
    tab: "overview",
    children: [
      { id: "products", label: "Products", href: "#products" },
      { id: "orders", label: "Orders", href: "#orders" },
      { id: "subscriptions", label: "Subscriptions", href: "#subscriptions" },
      { id: "customers", label: "Customers", href: "#customers" },
      { id: "discounts", label: "Discounts", href: "#discounts" },
      { id: "licenses", label: "Licenses", href: "#licenses" },
    ],
  },
  {
    id: "emails-group",
    label: "Emails",
    icon: "emails",
    href: "#emails",
    tab: "overview",
    children: [
      { id: "email-campaigns", label: "Campaigns", href: "#email-campaigns" },
      { id: "email-flows", label: "Automations", href: "#email-flows" },
    ],
  },
  {
    id: "reports-group",
    label: "Reports",
    icon: "reports",
    href: "#reports",
    tab: "overview",
    children: [
      { id: "revenue-report", label: "Revenue", href: "#revenue" },
      { id: "cohort-report", label: "Cohorts", href: "#cohorts" },
    ],
  },
  {
    id: "design-group",
    label: "Design",
    icon: "design",
    href: "#design",
    tab: "overview",
    children: [
      { id: "themes", label: "Themes", href: "#themes" },
      { id: "checkout-ui", label: "Checkout", href: "#checkout" },
    ],
  },
  {
    id: "settings-group",
    label: "Settings",
    icon: "settings",
    href: "#store-settings",
    tab: "overview",
    children: [
      { id: "general-settings", label: "General", href: "#general" },
      { id: "payments-settings", label: "Payments", href: "#payments" },
    ],
  },
  {
    id: "guide-catalog",
    label: "Catalog setup",
    icon: "guide",
    href: "#guide-catalog",
    tab: "guides",
  },
  {
    id: "guide-checkout",
    label: "Checkout flow",
    icon: "guide",
    href: "#guide-checkout",
    tab: "guides",
  },
  {
    id: "guide-tax",
    label: "Tax regions",
    icon: "guide",
    href: "#guide-tax",
    tab: "guides",
  },
  {
    id: "guide-shipping",
    label: "Shipping zones",
    icon: "guide",
    href: "#guide-shipping",
    tab: "guides",
  },
];

const DEFAULT_USER: StoreAdminUser = {
  name: "Sophia Munn",
  email: "sophia@meridianstore.io",
  initials: "SM",
  online: true,
};

const DEFAULT_USER_ACTIONS: StoreAdminUserAction[] = [
  {
    id: "profile",
    label: "View profile",
    shortcut: "Cmd+K -> P",
    icon: "profile",
  },
  {
    id: "settings",
    label: "Account settings",
    shortcut: "Cmd+S",
    icon: "settings",
  },
  {
    id: "shortcuts",
    label: "Keyboard shortcuts",
    shortcut: "?",
    icon: "shortcuts",
  },
  {
    id: "updates",
    label: "Updates",
    shortcut: "Cmd+A",
    icon: "updates",
  },
  {
    id: "logout",
    label: "Log out",
    shortcut: "Opt+Shift+Q",
    icon: "logout",
    dividerBefore: true,
  },
];

function BrandLatticeMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-8 w-8 text-foreground"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2" />
      <circle
        cx="16"
        cy="16"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M16 4V10.5M16 21.5V28M4 16H10.5M21.5 16H28M7.5 7.5L12.1 12.1M19.9 19.9L24.5 24.5M24.5 7.5L19.9 12.1M12.1 19.9L7.5 24.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AvatarPortrait({ initials }: { initials: string }) {
  return (
    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold leading-normal text-secondary-foreground ring-1 ring-border">
      {initials}
    </span>
  );
}

function renderRailIcon(icon: StoreAdminRailIconKey) {
  const iconClass = "h-5 w-5 shrink-0";
  switch (icon) {
    case "home":
      return <Home className={iconClass} strokeWidth={2} />;
    case "analytics":
      return <BarChart2 className={iconClass} strokeWidth={2} />;
    case "store":
      return <ShoppingBag className={iconClass} strokeWidth={2} />;
    case "create":
      return <PlusSquare className={iconClass} strokeWidth={2} />;
    case "catalog":
      return <Layers className={iconClass} strokeWidth={2} />;
    case "customers":
      return <Users className={iconClass} strokeWidth={2} />;
    case "support":
      return <MessageCircle className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
    case "developer":
      return <Code2 className={iconClass} strokeWidth={2} />;
    case "help":
      return <LifeBuoy className={iconClass} strokeWidth={2} />;
  }
}

function renderPanelIcon(icon: StoreAdminPanelIconKey) {
  const iconClass = "h-5 w-5 shrink-0";
  switch (icon) {
    case "overview":
      return <BarChart2 className={iconClass} strokeWidth={2} />;
    case "store":
      return <ShoppingBag className={iconClass} strokeWidth={2} />;
    case "emails":
      return <Send className={iconClass} strokeWidth={2} />;
    case "reports":
      return <FileBarChart className={iconClass} strokeWidth={2} />;
    case "design":
      return <Layers className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
    case "guide":
      return <BookOpen className={iconClass} strokeWidth={2} />;
  }
}

function renderActionIcon(icon: StoreAdminUserActionIconKey) {
  const iconClass = "h-4 w-4 shrink-0";
  switch (icon) {
    case "profile":
      return <User className={iconClass} strokeWidth={2} />;
    case "settings":
      return <Settings className={iconClass} strokeWidth={2} />;
    case "shortcuts":
      return <Keyboard className={iconClass} strokeWidth={2} />;
    case "updates":
      return <Package className={iconClass} strokeWidth={2} />;
    case "logout":
      return <LogOut className={iconClass} strokeWidth={2} />;
  }
}

/**
 * Ecommerce admin dual-rail sidebar featuring an icon rail, expandable store tree,
 * two-tab header switcher, interactive user shortcut popover, and responsive mobile drawer.
 */
export function StoreAdminSidebar({
  panelTitle = "Online store",
  railItems = DEFAULT_RAIL_ITEMS,
  tabs = DEFAULT_TABS,
  navItems = DEFAULT_NAV_ITEMS,
  user = DEFAULT_USER,
  userActions = DEFAULT_USER_ACTIONS,
  defaultRailId = "store",
  defaultTabId = "overview",
  defaultActiveItemId = "customers",
  defaultExpandedGroupIds = ["store-group"],
  defaultPanelOpen = true,
  defaultUserMenuOpen = false,
  className,
  onSelectRail,
  onSelectTab,
  onSelectItem,
  onUserAction,
  onPanelToggle,
}: StoreAdminSidebarProps) {
  const [activeRailId, setActiveRailId] = useState(defaultRailId);
  const [activeTabId, setActiveTabId] = useState(defaultTabId);
  const [activeItemId, setActiveItemId] = useState(defaultActiveItemId);
  const [expandedGroupIds, setExpandedGroupIds] = useState<string[]>(
    defaultExpandedGroupIds
  );
  const [panelOpen, setPanelOpen] = useState(defaultPanelOpen);
  const [userMenuOpen, setUserMenuOpen] = useState(defaultUserMenuOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const drawerId = useId();
  const railSpringId = useId();
  const tabSpringId = useId();
  const itemSpringId = useId();

  useEffect(() => {
    setActiveRailId(defaultRailId);
  }, [defaultRailId]);

  useEffect(() => {
    setActiveTabId(defaultTabId);
  }, [defaultTabId]);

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
  const visibleNavItems = navItems.filter((item) => item.tab === activeTabId);

  const handleToggleGroup = (groupId: string) => {
    setExpandedGroupIds((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleRailSelect = (item: StoreAdminRailItem) => {
    setActiveRailId(item.id);
    if (!panelOpen) {
      setPanelOpen(true);
      onPanelToggle?.(true);
    }
    onSelectRail?.(item.id);
  };

  const handleItemSelect = (id: string, href: string) => {
    setActiveItemId(id);
    onSelectItem?.(id, href);
  };

  const handleTogglePanel = () => {
    const next = !panelOpen;
    setPanelOpen(next);
    onPanelToggle?.(next);
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="relative flex h-full min-h-full bg-card text-card-foreground">
      {/* Primary Icon Rail */}
      <nav
        aria-label="Store primary rail"
        className="flex w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-muted/40 py-4"
      >
        <div className="flex flex-col items-center gap-4">
          <a
            href="#home"
            aria-label={panelTitle}
            onClick={(event) => {
              event.preventDefault();
              handleItemSelect("overview-root", "#home");
            }}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BrandLatticeMark />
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
                  onClick={() => handleRailSelect(item)}
                  className={cn(
                    "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "text-primary-foreground"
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
                      className="absolute inset-0 rounded-xl bg-primary shadow-sm"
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
                onClick={() => handleRailSelect(item)}
                className={cn(
                  "relative flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive
                    ? "text-primary-foreground"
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
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {renderRailIcon(item.icon)}
                </span>
              </motion.button>
            );
          })}

          <div className="relative pt-1">
            <motion.button
              type="button"
              aria-label={`Open account menu for ${user.name}`}
              aria-expanded={userMenuOpen}
              aria-controls={popoverId}
              whileTap={{ scale: 0.96 }}
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <AvatarPortrait initials={user.initials} />
              {user.online && (
                <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-card bg-primary" />
              )}
            </motion.button>

            <AnimatePresence initial={false}>
              {userMenuOpen && (
                <motion.div
                  id={popoverId}
                  role="menu"
                  aria-label="Account shortcuts"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute bottom-0 left-14 z-40 w-72 max-w-xs rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                >
                  <div className="flex items-center gap-3 border-b border-border px-3 py-3">
                    <div className="relative shrink-0">
                      <AvatarPortrait initials={user.initials} />
                      {user.online && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-popover bg-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold leading-normal text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-1">
                    {userActions.map((action) => (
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
                            onUserAction?.(action.id);
                            setUserMenuOpen(false);
                          }}
                          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-muted-foreground">
                              {renderActionIcon(action.icon)}
                            </span>
                            <span>{action.label}</span>
                          </span>
                          <span className="rounded-md bg-muted px-2 py-0.5 text-sm font-normal leading-normal text-muted-foreground">
                            {action.shortcut}
                          </span>
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* Secondary Expanded Store Panel */}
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
            <div className="flex h-full w-64 flex-col px-4 py-4">
              {/* Panel Header */}
              <div className="flex items-center justify-between gap-2 pb-2">
                <h2 className="truncate text-lg font-semibold leading-normal tracking-tight text-foreground">
                  {panelTitle}
                </h2>
                {!isMobile ? (
                  <button
                    type="button"
                    aria-label="Collapse store panel"
                    onClick={handleTogglePanel}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={2} />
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

              {/* 2-Tab Switcher */}
              <div
                role="tablist"
                aria-label="Store workspace tabs"
                className="flex items-center gap-4 border-b border-border"
              >
                {tabs.map((tab) => {
                  const isTabActive = activeTabId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isTabActive}
                      onClick={() => {
                        setActiveTabId(tab.id);
                        onSelectTab?.(tab.id);
                      }}
                      className={cn(
                        "relative flex min-h-11 items-center px-1 text-sm font-semibold leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isTabActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span>{tab.label}</span>
                      {isTabActive && (
                        <motion.span
                          layoutId={`${tabSpringId}-${isMobile ? "m" : "d"}`}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Navigation Tree */}
              <nav
                aria-label="Store navigation"
                className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto pr-1"
              >
                {visibleNavItems.map((item) => {
                  const hasChildren = Boolean(item.children?.length);
                  const isExpanded = expandedGroupIds.includes(item.id);
                  const isRowActive = activeItemId === item.id;

                  return (
                    <div key={item.id} className="flex flex-col">
                      <div
                        className={cn(
                          "group flex min-h-11 items-center justify-between rounded-xl px-3 transition-colors",
                          isExpanded || isRowActive
                            ? "bg-accent/70 text-foreground"
                            : "text-foreground hover:bg-accent/60"
                        )}
                      >
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            if (hasChildren) {
                              handleToggleGroup(item.id);
                            } else {
                              handleItemSelect(item.id, item.href);
                              if (isMobile) setMobileOpen(false);
                            }
                          }}
                          className="flex min-h-11 flex-1 items-center gap-3 text-left text-sm font-medium leading-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <span className="text-muted-foreground">
                            {renderPanelIcon(item.icon)}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </motion.button>

                        {hasChildren && (
                          <button
                            type="button"
                            aria-label={`${
                              isExpanded ? "Collapse" : "Expand"
                            } ${item.label}`}
                            aria-expanded={isExpanded}
                            onClick={() => handleToggleGroup(item.id)}
                            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            {isExpanded ? (
                              <Minus className="h-4 w-4" strokeWidth={2} />
                            ) : (
                              <Plus className="h-4 w-4" strokeWidth={2} />
                            )}
                          </button>
                        )}
                      </div>

                      <AnimatePresence initial={false}>
                        {hasChildren && isExpanded && item.children && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <div className="ml-5 mt-1 flex flex-col gap-1 border-l border-border pl-4">
                              {item.children.map((sub) => {
                                const isSubActive = activeItemId === sub.id;
                                return (
                                  <motion.button
                                    key={sub.id}
                                    type="button"
                                    aria-current={
                                      isSubActive ? "page" : undefined
                                    }
                                    whileHover={{ x: 2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                      handleItemSelect(sub.id, sub.href);
                                      if (isMobile) setMobileOpen(false);
                                    }}
                                    className={cn(
                                      "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                      isSubActive
                                        ? "text-foreground"
                                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                                    )}
                                  >
                                    {isSubActive && (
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
                                    <span
                                      className={cn(
                                        "relative z-10 h-2 w-2 shrink-0 rounded-full transition-opacity",
                                        isSubActive
                                          ? "bg-primary opacity-100"
                                          : "bg-muted-foreground opacity-0"
                                      )}
                                    />
                                    <span className="relative z-10 truncate">
                                      {sub.label}
                                    </span>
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
              </nav>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Expand Panel Button when collapsed on desktop */}
      {!isMobile && !panelOpen && (
        <div className="flex flex-col items-center border-r border-border bg-card p-2">
          <button
            type="button"
            aria-label="Expand store panel"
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
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2 md:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLatticeMark />
            <span className="truncate text-base font-semibold leading-normal text-foreground">
              {panelTitle}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Toggle ${panelTitle} drawer`}
              aria-expanded={mobileOpen}
              aria-controls={drawerId}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {mobileOpen ? (
                <PanelLeftClose className="h-5 w-5" strokeWidth={2} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden h-full min-h-full md:flex">
          {renderSidebarContent(false)}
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
                {renderSidebarContent(true)}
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

export default StoreAdminSidebar;
