"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock,
  Edit3,
  FileText,
  GitBranch,
  Globe,
  GripVertical,
  LayoutDashboard,
  Link2,
  ListPlus,
  Mail,
  Menu,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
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
 * Navigation icon keys supported in the CRM sidebar.
 */
export type CrmSidebarIconKey =
  | "dashboard"
  | "companies"
  | "contacts"
  | "deals"
  | "tasks"
  | "meetings"
  | "activities"
  | "reports"
  | "analytics"
  | "workflows"
  | "settings"
  | "security";

/**
 * Single sidebar navigation item.
 */
export interface CrmNavItem {
  /** Unique item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Lucide icon identifier. */
  icon: CrmSidebarIconKey;
}

/**
 * Collapsible sidebar navigation section.
 */
export interface CrmNavSection {
  /** Unique section identifier. */
  id: string;
  /** Uppercase section label. */
  label: string;
  /** Whether the section starts expanded. */
  defaultExpanded?: boolean;
  /** Child navigation entries. */
  items: CrmNavItem[];
}

/**
 * Favorite record pinned in the CRM sidebar.
 */
export interface CrmFavoriteItem {
  /** Unique record identifier. */
  id: string;
  /** Record display name. */
  name: string;
  /** Short 1-2 character monogram for the badge. */
  monogram: string;
}

/**
 * Recent chat entry shown in the sidebar.
 */
export interface CrmRecentChatItem {
  /** Unique chat identifier. */
  id: string;
  /** Concise chat subject line. */
  title: string;
}

/**
 * Phone entry displayed in Contact Information.
 */
export interface CrmPhoneEntry {
  /** Formatted phone number. */
  number: string;
  /** Category label such as Work or Mobile. */
  label: string;
}

/**
 * Contact profile details displayed in the header and left column.
 */
export interface CrmContactRecord {
  /** Full display name of the contact. */
  name: string;
  /** Two-letter initials used in the avatar badge. */
  initials: string;
  /** Job title and company role. */
  role: string;
  /** City or region label. */
  location: string;
  /** Primary email address. */
  email: string;
  /** List of phone numbers with labels. */
  phones: CrmPhoneEntry[];
  /** Mailing or office street address. */
  address: string;
  /** CRM lifecycle stage. */
  lifecycleStage: string;
  /** Current contact status label. */
  status: string;
  /** Preferred outreach channel. */
  preferredMethod: string;
  /** Formatted local time string. */
  localTime: string;
  /** Formatted local date string. */
  localDate: string;
  /** Spoken languages summary. */
  languages: string;
  /** Biographical summary text. */
  description: string;
}

/**
 * Activity timeline item category.
 */
export type CrmActivityKind = "call" | "meeting" | "note" | "follow-up";

/**
 * Single timeline entry inside the Activity card.
 */
export interface CrmActivityEntry {
  /** Unique activity identifier. */
  id: string;
  /** Activity category controlling the icon badge. */
  kind: CrmActivityKind;
  /** Activity headline. */
  title: string;
  /** Formatted date and time string. */
  timestamp: string;
  /** Concise activity summary. */
  summary: string;
}

/**
 * Task completion status.
 */
export type CrmTaskStatus = "Todo" | "In Progress" | "Done";

/**
 * Task urgency priority.
 */
export type CrmTaskPriority = "High" | "Medium" | "Low";

/**
 * Interactive task record displayed in the Tasks checklist.
 */
export interface CrmTaskItem {
  /** Unique task identifier. */
  id: string;
  /** Icon category matching timeline types. */
  kind: CrmActivityKind;
  /** Task headline. */
  title: string;
  /** Due or logged date string. */
  timestamp: string;
  /** Detailed task instructions. */
  description: string;
  /** Current workflow status. */
  status: CrmTaskStatus;
  /** Urgency level. */
  priority: CrmTaskPriority;
  /** Whether the task checkbox is completed. */
  completed: boolean;
}

/**
 * Logged call entry for the Call tab.
 */
export interface CrmCallLogItem {
  /** Unique call identifier. */
  id: string;
  /** Call subject. */
  title: string;
  /** Timestamp label. */
  timestamp: string;
  /** Call duration label. */
  duration: string;
  /** Call outcome summary. */
  outcome: string;
}

/**
 * Associated deal entry for the Deals tab.
 */
export interface CrmDealItem {
  /** Unique deal identifier. */
  id: string;
  /** Deal title. */
  name: string;
  /** Pipeline stage label. */
  stage: string;
  /** Formatted contract value. */
  amount: string;
  /** Expected close date string. */
  closeDate: string;
}

/**
 * Associated email thread entry for the Email tab.
 */
export interface CrmEmailThreadItem {
  /** Unique email thread identifier. */
  id: string;
  /** Email subject line. */
  subject: string;
  /** Formatted sent/received date. */
  timestamp: string;
  /** Short message preview. */
  preview: string;
}

/**
 * Associated company metadata rendered in the right column.
 */
export interface CrmCompanyRecord {
  /** Company legal or display name. */
  name: string;
  /** Two-letter or single-letter monogram. */
  monogram: string;
  /** One-line positioning tagline. */
  tagline: string;
  /** Full company overview paragraph. */
  description: string;
  /** Founding year. */
  foundedYear: string;
  /** Employee headcount text. */
  employees: string;
  /** Subsidiaries count text. */
  subsidiaries: string;
  /** Standard Industrial Classification code. */
  sicCode: string;
  /** North American Industry Classification System code. */
  naicsCode: string;
  /** Industry classification pills. */
  industries: string[];
  /** Searchable keyword tags. */
  keywords: string[];
}

/**
 * Center workspace tab identifiers.
 */
export type CrmCenterTabId = "activity" | "tasks" | "call" | "deals" | "email";

/**
 * Props for CrmContactProfile.
 */
export interface CrmContactProfileProps {
  /** Workspace brand name displayed in the sidebar header. */
  workspaceName?: string;
  /** Breadcrumb root section label. */
  sectionLabel?: string;
  /** Breadcrumb current page label. */
  pageLabel?: string;
  /** Primary sidebar navigation items. */
  primaryNav?: CrmNavItem[];
  /** Collapsible sidebar sections. */
  navSections?: CrmNavSection[];
  /** Pinned favorite records. */
  favorites?: CrmFavoriteItem[];
  /** Recent conversation titles. */
  recentChats?: CrmRecentChatItem[];
  /** Signed-in operator name in the sidebar footer. */
  managerName?: string;
  /** Signed-in operator role in the sidebar footer. */
  managerRole?: string;
  /** Contact record displayed across header and left column. */
  contact?: CrmContactRecord;
  /** Initial activity timeline items. */
  activities?: CrmActivityEntry[];
  /** Initial task checklist items. */
  initialTasks?: CrmTaskItem[];
  /** Call logs displayed in the Call tab. */
  calls?: CrmCallLogItem[];
  /** Deals displayed in the Deals tab. */
  deals?: CrmDealItem[];
  /** Email threads displayed in the Email tab. */
  emails?: CrmEmailThreadItem[];
  /** Associated company profile shown in the right column. */
  company?: CrmCompanyRecord;
  /** Initial active sidebar item ID. */
  defaultActiveNavId?: string;
  /** Initial active center tab ID. */
  defaultActiveTab?: CrmCenterTabId;
  /** Optional outer container class name. */
  className?: string;
  /** Callback invoked when a quick action or primary create button is clicked. */
  onAction?: (action: string) => void;
  /** Callback invoked whenever tasks are updated or added. */
  onTasksChange?: (tasks: CrmTaskItem[]) => void;
}

const DEFAULT_PRIMARY_NAV: CrmNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "companies", label: "Companies", icon: "companies" },
  { id: "contacts", label: "Contacts", icon: "contacts" },
  { id: "deals", label: "Deals", icon: "deals" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "meetings", label: "Meetings", icon: "meetings" },
];

const DEFAULT_NAV_SECTIONS: CrmNavSection[] = [
  {
    id: "insight-control",
    label: "Insight & Control",
    defaultExpanded: true,
    items: [
      { id: "activities", label: "Activities", icon: "activities" },
      { id: "reports", label: "Reports", icon: "reports" },
      { id: "analytics", label: "Analytics", icon: "analytics" },
      { id: "workflows", label: "Workflows", icon: "workflows" },
    ],
  },
  {
    id: "system",
    label: "System",
    defaultExpanded: false,
    items: [
      { id: "permissions", label: "Permissions", icon: "security" },
      { id: "workspace-settings", label: "Preferences", icon: "settings" },
    ],
  },
];

const DEFAULT_FAVORITES: CrmFavoriteItem[] = [
  { id: "fav-stripe", name: "Stripe", monogram: "S" },
  { id: "fav-dzen", name: "Dzen.ru", monogram: "D" },
  { id: "fav-patreon", name: "Patreon", monogram: "P" },
];

const DEFAULT_RECENT_CHATS: CrmRecentChatItem[] = [
  { id: "chat-1", title: "Email outreach to enterprise leads" },
  { id: "chat-2", title: "Q3 renewal pricing follow-up" },
];

const DEFAULT_CONTACT: CrmContactRecord = {
  name: "Patrick Collison",
  initials: "PC",
  role: "Co-Founder at Stripe",
  location: "New York",
  email: "patrick@collison.ie",
  phones: [
    { number: "+1 (555) 234-5678", label: "Work" },
    { number: "+1 (555) 987-6543", label: "Mobile" },
  ],
  address: "123 Maple St, Springfield, IL",
  lifecycleStage: "Customer",
  status: "Active",
  preferredMethod: "Email",
  localTime: "11:58 PM EST",
  localDate: "January 6, 2026",
  languages: "English",
  description:
    "Patrick Collison is the CEO and Co-founder of Stripe. He oversees strategic product direction, global financial infrastructure partnerships, and executive sponsor alignment across enterprise accounts.",
};

const DEFAULT_ACTIVITIES: CrmActivityEntry[] = [
  {
    id: "act-1",
    kind: "call",
    title: "Call",
    timestamp: "Jul 4, 2025 at 12:00",
    summary: "Discussed pricing tiers and rollout timeline for the custom integration project.",
  },
  {
    id: "act-2",
    kind: "meeting",
    title: "Meeting",
    timestamp: "Jun 30, 2025 at 17:50",
    summary: "Reviewed Annual Software License terms and onboarding milestones.",
  },
  {
    id: "act-3",
    kind: "note",
    title: "Note",
    timestamp: "May 25, 2025 at 13:00",
    summary: "Logged technical requirements for the Enterprise Platform Migration phase.",
  },
  {
    id: "act-4",
    kind: "follow-up",
    title: "Follow-up",
    timestamp: "Apr 10, 2025 at 08:15",
    summary: "Shared updated scope for the Consulting Services Package.",
  },
];

const DEFAULT_TASKS: CrmTaskItem[] = [
  {
    id: "task-1",
    kind: "follow-up",
    title: "Follow up with Sarah Johnson",
    timestamp: "Mar 5, 2025 at 16:30",
    description:
      "Send a follow-up email to confirm next steps for the Enterprise Platform Migration deal.",
    status: "In Progress",
    priority: "High",
    completed: false,
  },
  {
    id: "task-2",
    kind: "note",
    title: "Prepare compliance documentation",
    timestamp: "Feb 20, 2025 at 11:45",
    description:
      "Compile SOC 2 and ISO 27001 compliance documentation for executive security review.",
    status: "Todo",
    priority: "Medium",
    completed: false,
  },
  {
    id: "task-3",
    kind: "meeting",
    title: "Schedule Q1 business review",
    timestamp: "Jan 15, 2025 at 09:00",
    description:
      "Coordinate calendar invites with account sponsors and technical leads.",
    status: "Done",
    priority: "Low",
    completed: true,
  },
];

const DEFAULT_CALLS: CrmCallLogItem[] = [
  {
    id: "call-1",
    title: "Integration scope alignment",
    timestamp: "Jul 4, 2025 at 12:00",
    duration: "28m",
    outcome: "Approved sandbox API rollout for two regional billing entities.",
  },
  {
    id: "call-2",
    title: "Procurement & security check-in",
    timestamp: "Jun 12, 2025 at 14:15",
    duration: "19m",
    outcome: "Confirmed legal sign-off timeline and DPA addendum delivery.",
  },
];

const DEFAULT_DEALS: CrmDealItem[] = [
  {
    id: "deal-1",
    name: "Enterprise Platform Migration",
    stage: "Negotiation",
    amount: "$148,000",
    closeDate: "Aug 15, 2025",
  },
  {
    id: "deal-2",
    name: "Annual Software License Expansion",
    stage: "Proposal Sent",
    amount: "$64,500",
    closeDate: "Sep 30, 2025",
  },
];

const DEFAULT_EMAILS: CrmEmailThreadItem[] = [
  {
    id: "email-1",
    subject: "Re: Enterprise Platform Migration timeline",
    timestamp: "Jul 3, 2025 at 09:42",
    preview:
      "Thanks for sharing the updated migration schedule. Our engineering team reviewed phase two and is ready to proceed.",
  },
  {
    id: "email-2",
    subject: "Security compliance packet & SOC 2 summary",
    timestamp: "Jun 22, 2025 at 16:10",
    preview:
      "Attached is the latest SOC 2 Type II report along with architecture notes for the treasury webhook endpoints.",
  },
];

const DEFAULT_COMPANY: CrmCompanyRecord = {
  name: "Stripe, Inc",
  monogram: "S",
  tagline: "Financial infrastructure platform",
  description:
    "Stripe, Inc. builds programmable payment and financial infrastructure for internet businesses of every size. Founded in 2010 by brothers John and Patrick Collison, the company operates dual headquarters in San Francisco and Dublin.",
  foundedYear: "2010",
  employees: "8,500 Employees",
  subsidiaries: "22 Subsidiaries",
  sicCode: "7375",
  naicsCode: "54151",
  industries: ["Financial infrastructure", "Payments", "Internet", "Fintech"],
  keywords: [
    "Payments",
    "Infrastructure",
    "Credit cards",
    "Internet",
    "Cloud",
    "Enterprise",
    "56+",
  ],
};

function renderSidebarIcon(icon: CrmSidebarIconKey) {
  const cls = "h-4 w-4 shrink-0";
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className={cls} strokeWidth={2} aria-hidden="true" />;
    case "companies":
      return <Building2 className={cls} strokeWidth={2} aria-hidden="true" />;
    case "contacts":
      return <Users className={cls} strokeWidth={2} aria-hidden="true" />;
    case "deals":
      return <Briefcase className={cls} strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckSquare className={cls} strokeWidth={2} aria-hidden="true" />;
    case "meetings":
      return <Calendar className={cls} strokeWidth={2} aria-hidden="true" />;
    case "activities":
      return <Activity className={cls} strokeWidth={2} aria-hidden="true" />;
    case "reports":
      return <FileText className={cls} strokeWidth={2} aria-hidden="true" />;
    case "analytics":
      return <BarChart3 className={cls} strokeWidth={2} aria-hidden="true" />;
    case "workflows":
      return <GitBranch className={cls} strokeWidth={2} aria-hidden="true" />;
    case "security":
      return <ShieldCheck className={cls} strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className={cls} strokeWidth={2} aria-hidden="true" />;
  }
}

function renderActivityBadge(kind: CrmActivityKind) {
  const iconCls = "h-4 w-4 shrink-0";
  switch (kind) {
    case "call":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
          <Phone className={iconCls} strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case "meeting":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-secondary-foreground">
          <Video className={iconCls} strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case "note":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground">
          <FileText className={iconCls} strokeWidth={2} aria-hidden="true" />
        </span>
      );
    case "follow-up":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
          <Clock className={iconCls} strokeWidth={2} aria-hidden="true" />
        </span>
      );
  }
}

/**
 * Three-column CRM contact details workspace with collapsible navigation sidebar,
 * profile banner, activity timeline, interactive task checklist, and company metadata.
 */
export function CrmContactProfile({
  workspaceName = "CloseCRM",
  sectionLabel = "Contacts",
  pageLabel = "Contact Details",
  primaryNav = DEFAULT_PRIMARY_NAV,
  navSections = DEFAULT_NAV_SECTIONS,
  favorites = DEFAULT_FAVORITES,
  recentChats = DEFAULT_RECENT_CHATS,
  managerName = "Tanjim",
  managerRole = "Manager",
  contact = DEFAULT_CONTACT,
  activities = DEFAULT_ACTIVITIES,
  initialTasks = DEFAULT_TASKS,
  calls = DEFAULT_CALLS,
  deals = DEFAULT_DEALS,
  emails = DEFAULT_EMAILS,
  company = DEFAULT_COMPANY,
  defaultActiveNavId = "contacts",
  defaultActiveTab = "activity",
  className,
  onAction,
  onTasksChange,
}: CrmContactProfileProps) {
  const instanceId = useId();
  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {
      favorites: true,
      "recent-chats": true,
    };
    for (const section of navSections) {
      initial[section.id] = section.defaultExpanded ?? true;
    }
    return initial;
  });
  const [showAllFavorites, setShowAllFavorites] = useState(false);
  const [activeTab, setActiveTab] = useState<CrmCenterTabId>(defaultActiveTab);
  const [tasks, setTasks] = useState<CrmTaskItem[]>(initialTasks);
  const [taskComposerOpen, setTaskComposerOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<CrmTaskPriority>("Medium");
  const [showFullBio, setShowFullBio] = useState(false);
  const [showFullCompanyDesc, setShowFullCompanyDesc] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    setActiveNavId(defaultActiveNavId);
  }, [defaultActiveNavId]);

  useEffect(() => {
    setActiveTab(defaultActiveTab);
  }, [defaultActiveTab]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const triggerAction = (actionLabel: string) => {
    setStatusFeedback(actionLabel);
    onAction?.(actionLabel);
  };

  const toggleTaskCompletion = (taskId: string) => {
    setTasks((prev) => {
      const next = prev.map((task) => {
        if (task.id !== taskId) return task;
        const completed = !task.completed;
        return {
          ...task,
          completed,
          status: (completed ? "Done" : "In Progress") as CrmTaskStatus,
        };
      });
      onTasksChange?.(next);
      return next;
    });
  };

  const handleAddTask = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    const created: CrmTaskItem = {
      id: `task-${Date.now()}`,
      kind: "follow-up",
      title: trimmed,
      timestamp: "Just now",
      description: `Assigned to ${contact.name} (${company.name}).`,
      status: "Todo",
      priority: newTaskPriority,
      completed: false,
    };
    setTasks((prev) => {
      const next = [created, ...prev];
      onTasksChange?.(next);
      return next;
    });
    setNewTaskTitle("");
    setTaskComposerOpen(false);
    setStatusFeedback(`Created task: ${trimmed}`);
  };

  const visibleFavorites = showAllFavorites ? favorites : favorites.slice(0, 3);
  const openTasksCount = tasks.filter((t) => !t.completed).length;

  const tabs: { id: CrmCenterTabId; label: string; count?: number }[] = [
    { id: "activity", label: "Activity", count: activities.length },
    { id: "tasks", label: "Tasks", count: tasks.length },
    { id: "call", label: "Call" },
    { id: "deals", label: "Deals", count: deals.length },
    { id: "email", label: "Email" },
  ];

  const renderSidebarContent = (isDrawer: boolean) => {
    const compact = !isDrawer && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col justify-between gap-4 p-3">
        <div className="space-y-4">
          {/* Workspace Brand & Collapse Toggle */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <CircleDot className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              {!compact && (
                <span className="truncate text-lg font-bold tracking-tight text-foreground">
                  {workspaceName}
                </span>
              )}
            </div>
            {isDrawer ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {compact ? (
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Primary CRM navigation" className="space-y-1">
            {primaryNav.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNavId(item.id);
                    const navToTab: Record<string, CrmCenterTabId> = {
                      tasks: "tasks",
                      deals: "deals",
                      meetings: "call",
                      contacts: "activity",
                    };
                    if (navToTab[item.id]) {
                      setActiveTab(navToTab[item.id]);
                    }
                    triggerAction(`Switched to ${item.label}`);
                    if (isDrawer) setMobileMenuOpen(false);
                  }}
                  aria-label={compact ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    compact && "justify-center px-0",
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${instanceId}-sidebar-active`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {renderSidebarIcon(item.icon)}
                    {!compact && <span className="truncate">{item.label}</span>}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Collapsible Navigation Sections */}
          {!compact &&
            navSections.map((section) => {
              const isOpen = !!expandedSections[section.id];
              return (
                <div key={section.id} className="space-y-1 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-10 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span className="truncate">{section.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform",
                        isOpen ? "rotate-0" : "-rotate-90"
                      )}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden space-y-1"
                      >
                        {section.items.map((item) => {
                          const isActive = activeNavId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActiveNavId(item.id);
                                if (isDrawer) setMobileMenuOpen(false);
                              }}
                              className={cn(
                                "relative flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                isActive
                                  ? "bg-secondary text-secondary-foreground font-semibold"
                                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                              )}
                            >
                              {renderSidebarIcon(item.icon)}
                              <span className="truncate">{item.label}</span>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

          {/* Favorites */}
          {!compact && (
            <div className="space-y-1 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => toggleSection("favorites")}
                aria-expanded={!!expandedSections.favorites}
                className="flex min-h-10 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>Favorites</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform",
                    expandedSections.favorites ? "rotate-0" : "-rotate-90"
                  )}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
              {expandedSections.favorites && (
                <div className="space-y-1">
                  {visibleFavorites.map((fav) => (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => triggerAction(`Opened favorite: ${fav.name}`)}
                      className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted/70 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-sm font-bold text-primary">
                        {fav.monogram}
                      </span>
                      <span className="truncate">{fav.name}</span>
                    </button>
                  ))}
                  {favorites.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setShowAllFavorites((prev) => !prev)}
                      className="flex min-h-10 w-full items-center px-2.5 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {showAllFavorites ? "Show Less" : "See More"}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Recent Chats */}
          {!compact && (
            <div className="space-y-1 border-t border-border pt-3">
              <div className="flex items-center justify-between px-2">
                <span className="text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground">
                  Recent Chats
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("email");
                    triggerAction("Started a new outreach thread");
                  }}
                  aria-label="Start new chat"
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-1">
                {recentChats.map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => {
                      setActiveTab("email");
                      triggerAction(`Opened chat: ${chat.title}`);
                    }}
                    className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-sm leading-normal text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span className="truncate">{chat.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Upgrade Card & Manager Footer */}
        <div className="space-y-3 pt-2">
          {!compact && (
            <div className="rounded-2xl border border-border bg-muted/40 p-3.5">
              <p className="text-sm leading-normal text-muted-foreground">
                Upgrade to Pro to enable automated lead scoring and enrichment.
              </p>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => triggerAction("Opened Pro plan options")}
                className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold leading-normal text-foreground shadow-sm transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Zap className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                <span>Upgrade to Pro</span>
              </motion.button>
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-2.5",
              compact && "justify-center p-2"
            )}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
              {managerName.slice(0, 2).toUpperCase()}
            </span>
            {!compact && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-normal text-foreground">
                  {managerName}
                </p>
                <p className="truncate text-sm leading-normal text-muted-foreground">
                  {managerRole}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const bioPreview =
    contact.description.length > 155 && !showFullBio
      ? `${contact.description.slice(0, 155)}...`
      : contact.description;

  const companyDescPreview =
    company.description.length > 130 && !showFullCompanyDesc
      ? `${company.description.slice(0, 130)}...`
      : company.description;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        <div className="flex min-w-0 flex-col lg:flex-row">
          {/* Desktop Left Sidebar */}
          <aside
            className={cn(
              "hidden shrink-0 border-r border-border bg-muted/20 transition-colors lg:block",
              sidebarCollapsed ? "w-20" : "w-56"
            )}
          >
            {renderSidebarContent(false)}
          </aside>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-50 flex lg:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-background/80 backdrop-blur-sm"
                />
                <motion.aside
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-border bg-card shadow-lg"
                >
                  {renderSidebarContent(true)}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {/* Main Workspace Area */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </button>
                <div className="hidden items-center gap-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => triggerAction("Navigated back")}
                    aria-label="Previous record"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAction("Navigated forward")}
                    aria-label="Next record"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="flex min-w-0 items-center gap-2 text-sm leading-normal">
                  <Users className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate text-muted-foreground">{sectionLabel}</span>
                  <span className="text-muted-foreground" aria-hidden="true">
                    /
                  </span>
                  <span className="truncate font-semibold text-foreground">{pageLabel}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {statusFeedback && (
                  <span className="hidden rounded-full border border-border bg-muted px-3 py-1 text-sm leading-normal text-muted-foreground md:inline-flex">
                    {statusFeedback}
                  </span>
                )}
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setActiveTab("tasks");
                    setTaskComposerOpen(true);
                    triggerAction("Create new item");
                  }}
                  className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Create</span>
                </motion.button>
              </div>
            </div>

            {/* Workspace Content */}
            <div className="space-y-4 p-4 sm:p-6">
              {/* Contact Header Banner */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/70 p-4 xl:flex-row xl:items-center sm:p-5">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/15 text-lg font-bold text-primary">
                    {contact.initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-bold leading-normal tracking-tight text-foreground">
                      {contact.name}
                    </h2>
                    <p className="truncate text-sm leading-normal text-muted-foreground">
                      {contact.role}, {contact.location}
                    </p>
                  </div>
                </div>

                {/* Quick Action Toolbar */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("email");
                      triggerAction(`Composing email to ${contact.email}`);
                    }}
                    aria-label="Send email"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("call");
                      triggerAction(`Calling ${contact.phones[0]?.number ?? contact.name}`);
                    }}
                    aria-label="Call contact"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAction(`Scheduled video meeting with ${contact.name}`)}
                    aria-label="Start video call"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Video className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tasks");
                      setTaskComposerOpen(true);
                    }}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <CheckSquare className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <span>Create task</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAction(`Added ${contact.name} to VIP Founders list`)}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <ListPlus className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <span>Add to list</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAction(`Editing ${contact.name}`)}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Edit3 className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAction("Opened additional contact actions")}
                    aria-label="More contact options"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <MoreHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 3-Column Responsive Workspace Grid */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                {/* Left Column: Contact Info + About */}
                <div className="space-y-4 xl:col-span-3">
                  <section className="rounded-2xl border border-border bg-background/70 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                      <h3 className="text-base font-semibold leading-normal text-foreground">
                        Contact information
                      </h3>
                    </div>

                    <dl className="space-y-3 text-sm leading-normal">
                      <div>
                        <dt className="text-sm text-muted-foreground">Email</dt>
                        <dd className="mt-0.5 break-all font-medium text-foreground">
                          {contact.email}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Phone</dt>
                        <dd className="mt-1 space-y-1.5">
                          {contact.phones.map((phone) => (
                            <div
                              key={phone.number}
                              className="flex flex-wrap items-center justify-between gap-2"
                            >
                              <span className="font-medium text-foreground">{phone.number}</span>
                              <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                                {phone.label}
                              </span>
                            </div>
                          ))}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Address</dt>
                        <dd className="mt-0.5 font-medium text-foreground">{contact.address}</dd>
                      </div>
                    </dl>
                  </section>

                  <section className="rounded-2xl border border-border bg-background/70 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                      <h3 className="text-base font-semibold leading-normal text-foreground">
                        About
                      </h3>
                    </div>

                    <dl className="space-y-3 text-sm leading-normal">
                      <div>
                        <dt className="text-sm text-muted-foreground">Lifecycle Stage</dt>
                        <dd className="mt-0.5 font-medium text-foreground">
                          {contact.lifecycleStage}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Status</dt>
                        <dd className="mt-1">
                          <span className="inline-flex rounded-full border border-primary/30 bg-primary/15 px-3 py-0.5 text-sm font-semibold text-foreground">
                            {contact.status}
                          </span>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Preferred Contact Method</dt>
                        <dd className="mt-0.5 font-medium text-foreground">
                          {contact.preferredMethod}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Local time</dt>
                        <dd className="mt-0.5 font-semibold text-foreground">{contact.localTime}</dd>
                        <dd className="text-sm text-muted-foreground">{contact.localDate}</dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Languages</dt>
                        <dd className="mt-0.5 font-medium text-foreground">{contact.languages}</dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Description</dt>
                        <dd className="mt-1 text-sm leading-normal text-foreground">{bioPreview}</dd>
                        {contact.description.length > 155 && (
                          <button
                            type="button"
                            onClick={() => setShowFullBio((prev) => !prev)}
                            className="mt-1 inline-flex min-h-10 items-center text-sm font-semibold leading-normal text-primary hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {showFullBio ? "Show less" : "Show more"}
                          </button>
                        )}
                      </div>
                    </dl>
                  </section>
                </div>

                {/* Center Column: Tabs, Activity Feed, Tasks Checklist */}
                <div className="space-y-4 xl:col-span-6">
                  {/* Animated Tabs Strip */}
                  <div
                    role="tablist"
                    aria-label="Contact record sections"
                    className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-muted/40 p-1.5"
                  >
                    {tabs.map((tab) => {
                      const isSelected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setActiveTab(tab.id)}
                          className={cn(
                            "relative inline-flex h-8 min-h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            isSelected
                              ? "text-foreground font-semibold"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId={`${instanceId}-center-tab`}
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full border border-border bg-card shadow-sm"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1.5">
                            <span>{tab.label}</span>
                            {typeof tab.count === "number" && (
                              <span className="rounded-full bg-muted px-2 py-0.5 text-sm font-semibold text-foreground">
                                {tab.count}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Tab Panels */}
                  <AnimatePresence mode="wait" initial={false}>
                    {activeTab === "activity" && (
                      <motion.div
                        key="tab-activity"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-4"
                      >
                        {/* Activity Timeline Card */}
                        <section className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <h3 className="text-base font-semibold leading-normal text-foreground">
                              Activity
                            </h3>
                            <span className="text-sm font-medium leading-normal text-muted-foreground">
                              {activities.length} Total
                            </span>
                          </div>
                          <ul className="divide-y divide-border">
                            {activities.map((item) => (
                              <li key={item.id} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                                {renderActivityBadge(item.kind)}
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="text-sm font-semibold leading-normal text-foreground">
                                      {item.title}
                                    </span>
                                    <span className="text-sm leading-normal text-muted-foreground">
                                      {item.timestamp}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                                    {item.summary}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </section>

                        {/* Interactive Tasks Card */}
                        <section className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-semibold leading-normal text-foreground">
                                Tasks
                              </h3>
                              <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
                                {openTasksCount} open
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTaskComposerOpen((prev) => !prev)}
                              className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                              <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                              <span>Add task</span>
                            </button>
                          </div>

                          <AnimatePresence>
                            {taskComposerOpen && (
                              <motion.form
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                onSubmit={handleAddTask}
                                className="mb-4 overflow-hidden rounded-2xl border border-border bg-card p-3"
                              >
                                <div className="flex flex-col gap-2 sm:flex-row">
                                  <input
                                    type="text"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    placeholder="Write a follow-up task..."
                                    aria-label="New task title"
                                    className="min-h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  />
                                  <select
                                    value={newTaskPriority}
                                    onChange={(e) =>
                                      setNewTaskPriority(e.target.value as CrmTaskPriority)
                                    }
                                    aria-label="Task priority"
                                    className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  >
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                  </select>
                                  <button
                                    type="submit"
                                    className="inline-flex h-10 min-h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  >
                                    Save
                                  </button>
                                </div>
                              </motion.form>
                            )}
                          </AnimatePresence>

                          <ul className="divide-y divide-border">
                            {tasks.map((task) => (
                              <li key={task.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                                {renderActivityBadge(task.kind)}
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <button
                                      type="button"
                                      role="checkbox"
                                      aria-checked={task.completed}
                                      onClick={() => toggleTaskCompletion(task.id)}
                                      className="group flex min-h-10 items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
                                    >
                                      <span
                                        className={cn(
                                          "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                          task.completed
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-input bg-background group-hover:border-primary"
                                        )}
                                      >
                                        {task.completed && (
                                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                        )}
                                      </span>
                                      <span>
                                        <span
                                          className={cn(
                                            "block text-sm font-semibold leading-normal",
                                            task.completed
                                              ? "line-through text-muted-foreground"
                                              : "text-foreground"
                                          )}
                                        >
                                          {task.title}
                                        </span>
                                        <span className="block text-sm leading-normal text-muted-foreground">
                                          {task.timestamp}
                                        </span>
                                      </span>
                                    </button>
                                  </div>

                                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                                    {task.description}
                                  </p>

                                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                    <span
                                      className={cn(
                                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium leading-normal",
                                        task.status === "In Progress"
                                          ? "border-primary/30 bg-primary/15 text-foreground"
                                          : task.status === "Done"
                                          ? "border-border bg-secondary text-secondary-foreground"
                                          : "border-border bg-muted text-foreground"
                                      )}
                                    >
                                      {task.status}
                                    </span>
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm font-medium leading-normal",
                                        task.priority === "High"
                                          ? "border-destructive/40 bg-destructive/15 text-foreground"
                                          : "border-border bg-muted/60 text-foreground"
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "h-2 w-2 rounded-full",
                                          task.priority === "High" ? "bg-destructive" : "bg-primary"
                                        )}
                                        aria-hidden="true"
                                      />
                                      <span>{task.priority}</span>
                                    </span>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </motion.div>
                    )}

                    {activeTab === "tasks" && (
                      <motion.div
                        key="tab-tasks"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5"
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-base font-semibold leading-normal text-foreground">
                              Assigned Tasks ({tasks.length})
                            </h3>
                            <p className="text-sm leading-normal text-muted-foreground">
                              Check off completed items or add a new action item below.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setTaskComposerOpen((prev) => !prev)}
                            className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-3.5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                            <span>New task</span>
                          </button>
                        </div>

                        {taskComposerOpen && (
                          <form
                            onSubmit={handleAddTask}
                            className="mb-4 rounded-2xl border border-border bg-card p-3"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row">
                              <input
                                type="text"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="Write a follow-up task..."
                                aria-label="New task title"
                                className="min-h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              />
                              <select
                                value={newTaskPriority}
                                onChange={(e) =>
                                  setNewTaskPriority(e.target.value as CrmTaskPriority)
                                }
                                aria-label="Task priority"
                                className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                              </select>
                              <button
                                type="submit"
                                className="inline-flex h-10 min-h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                Save
                              </button>
                            </div>
                          </form>
                        )}

                        <ul className="divide-y divide-border">
                          {tasks.map((task) => (
                            <li key={task.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                              {renderActivityBadge(task.kind)}
                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={task.completed}
                                  onClick={() => toggleTaskCompletion(task.id)}
                                  className="flex min-h-10 items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
                                >
                                  <span
                                    className={cn(
                                      "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                      task.completed
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-input bg-background"
                                    )}
                                  >
                                    {task.completed && (
                                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                    )}
                                  </span>
                                  <span>
                                    <span
                                      className={cn(
                                        "block text-sm font-semibold leading-normal",
                                        task.completed
                                          ? "line-through text-muted-foreground"
                                          : "text-foreground"
                                      )}
                                    >
                                      {task.title}
                                    </span>
                                    <span className="block text-sm leading-normal text-muted-foreground">
                                      {task.timestamp}
                                    </span>
                                  </span>
                                </button>
                                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                                  {task.description}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {activeTab === "call" && (
                      <motion.div
                        key="tab-call"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Call History
                          </h3>
                          <span className="text-sm text-muted-foreground">{calls.length} logged</span>
                        </div>
                        <ul className="divide-y divide-border">
                          {calls.map((call) => (
                            <li key={call.id} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                              {renderActivityBadge("call")}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-sm font-semibold leading-normal text-foreground">
                                    {call.title}
                                  </span>
                                  <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                                    {call.duration}
                                  </span>
                                </div>
                                <p className="text-sm leading-normal text-muted-foreground">
                                  {call.timestamp}
                                </p>
                                <p className="mt-1 text-sm leading-normal text-foreground">
                                  {call.outcome}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {activeTab === "deals" && (
                      <motion.div
                        key="tab-deals"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Associated Deals
                          </h3>
                          <span className="text-sm text-muted-foreground">{deals.length} active</span>
                        </div>
                        <div className="space-y-3">
                          {deals.map((deal) => (
                            <div
                              key={deal.id}
                              className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold leading-normal text-foreground">
                                  {deal.name}
                                </p>
                                <p className="text-sm leading-normal text-muted-foreground">
                                  Stage: {deal.stage} · Close {deal.closeDate}
                                </p>
                              </div>
                              <span className="inline-flex w-fit items-center rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-sm font-semibold text-foreground">
                                {deal.amount}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === "email" && (
                      <motion.div
                        key="tab-email"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-base font-semibold leading-normal text-foreground">
                            Email Threads
                          </h3>
                          <span className="text-sm text-muted-foreground">{emails.length} threads</span>
                        </div>
                        <ul className="divide-y divide-border">
                          {emails.map((thread) => (
                            <li key={thread.id} className="py-3.5 first:pt-0 last:pb-0">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="text-sm font-semibold leading-normal text-foreground">
                                  {thread.subject}
                                </p>
                                <span className="text-sm leading-normal text-muted-foreground">
                                  {thread.timestamp}
                                </span>
                              </div>
                              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                                {thread.preview}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right Column: Company Information */}
                <div className="xl:col-span-3">
                  <section className="rounded-2xl border border-border bg-background/70 p-4">
                    <div className="mb-4 flex items-center justify-between gap-1">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        <h3 className="text-base font-semibold leading-normal text-foreground">
                          Company information
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerAction(`Opened ${company.name} record`)}
                        aria-label={`Open ${company.name} details`}
                        className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    {/* Company Header */}
                    <div className="mb-4 flex items-center gap-3">
                      <span className="flex h-10 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                        {company.monogram}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold leading-normal text-foreground">
                          {company.name}
                        </p>
                        <p className="truncate text-sm leading-normal text-muted-foreground">
                          {company.tagline}
                        </p>
                      </div>
                    </div>

                    <dl className="space-y-3.5 text-sm leading-normal">
                      <div>
                        <dt className="text-sm text-muted-foreground">Description</dt>
                        <dd className="mt-1 text-sm leading-normal text-foreground">
                          {companyDescPreview}
                        </dd>
                        {company.description.length > 130 && (
                          <button
                            type="button"
                            onClick={() => setShowFullCompanyDesc((prev) => !prev)}
                            className="mt-1 inline-flex min-h-10 items-center text-sm font-semibold leading-normal text-primary hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {showFullCompanyDesc ? "Show Less" : "Show More"}
                          </button>
                        )}
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Founded year</dt>
                        <dd className="mt-0.5 font-medium text-foreground">{company.foundedYear}</dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Number of employees</dt>
                        <dd className="mt-0.5 font-medium text-foreground">{company.employees}</dd>
                      </div>

                      <div>
                        <dt className="text-sm text-muted-foreground">Subsidiaries</dt>
                        <dd className="mt-0.5 font-medium text-foreground">{company.subsidiaries}</dd>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <dt className="text-sm text-muted-foreground">SIC codes</dt>
                          <dd className="mt-0.5 font-medium text-foreground">{company.sicCode}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-muted-foreground">NAICS codes</dt>
                          <dd className="mt-0.5 font-medium text-foreground">{company.naicsCode}</dd>
                        </div>
                      </div>

                      <div>
                        <dt className="mb-1.5 text-sm text-muted-foreground">Industry</dt>
                        <dd className="flex flex-wrap gap-1.5">
                          {company.industries.map((industry) => (
                            <span
                              key={industry}
                              className="rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-sm font-medium leading-normal text-foreground"
                            >
                              {industry}
                            </span>
                          ))}
                        </dd>
                      </div>

                      <div>
                        <dt className="mb-1.5 text-sm text-muted-foreground">Keywords</dt>
                        <dd className="flex flex-wrap gap-1.5">
                          {company.keywords.map((keyword) => (
                            <span
                              key={keyword}
                              className="rounded-lg border border-border bg-secondary px-2.5 py-1 text-sm font-medium leading-normal text-secondary-foreground"
                            >
                              {keyword}
                            </span>
                          ))}
                        </dd>
                      </div>

                      <div>
                        <dt className="mb-1.5 text-sm text-muted-foreground">Links</dt>
                        <dd className="flex flex-wrap items-center gap-1.5">
                          {[
                            { label: "Company website", icon: Globe },
                            { label: "Share company profile", icon: Share2 },
                            { label: "Search company news", icon: Search },
                            { label: "Copy profile link", icon: Link2 },
                            { label: "Company insights", icon: Sparkles },
                          ].map(({ label, icon: Icon }) => (
                            <button
                              key={label}
                              type="button"
                              aria-label={label}
                              onClick={() => triggerAction(label)}
                              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
