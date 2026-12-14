"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Folder,
  Globe,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Link2,
  ListPlus,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  PanelLeft,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Main workspace content tab identifier.
 */
export type CrmWorkspaceTab =
  | "activity"
  | "emails"
  | "notes"
  | "tasks"
  | "files";

/**
 * Right-hand inspector panel tab identifier.
 */
export type CrmInspectorTab = "details" | "comments";

/**
 * Attachment chip rendered beneath an email timeline card.
 */
export interface CrmEmailAttachment {
  /** Unique attachment identifier. */
  id: string;
  /** Visible file or URL label. */
  label: string;
  /** File type determining the leading Lucide icon. */
  kind: "slides" | "doc" | "sheet" | "link" | "pdf";
}

/**
 * Single email thread card rendered inside the Emails timeline.
 */
export interface CrmEmailThread {
  /** Unique email thread identifier. */
  id: string;
  /** Email subject line. */
  subject: string;
  /** Sender name and title/company summary. */
  senderLine: string;
  /** Sender initials for avatar badge. */
  initials: string;
  /** Formatted short date label. */
  dateLabel: string;
  /** Clean preview body sentence. */
  preview: string;
  /** Attached file or reference chips. */
  attachments: CrmEmailAttachment[];
  /** Whether the email was verified by the workspace domain. */
  verified?: boolean;
}

/**
 * Task item displayed inside the Tasks tab.
 */
export interface CrmCompanyTask {
  /** Unique task identifier. */
  id: string;
  /** Task summary title. */
  title: string;
  /** Assignee display name. */
  assignee: string;
  /** Due date label. */
  dueDate: string;
  /** Completion status. */
  completed: boolean;
}

/**
 * Team comment rendered in the right inspector Comments tab.
 */
export interface CrmInspectorComment {
  /** Unique comment identifier. */
  id: string;
  /** Comment author name. */
  author: string;
  /** Relative time string. */
  timeLabel: string;
  /** Comment text body. */
  body: string;
}

/**
 * Company record details and deal metadata shown in the right inspector.
 */
export interface CrmCompanyRecord {
  /** Company display name. */
  name: string;
  /** Primary web domain. */
  domain: string;
  /** Current account pipeline status. */
  status: "Negotiation" | "Qualified" | "Closed Won";
  /** Concise company summary. */
  description: string;
  /** Office street address. */
  location: string;
  /** Primary point of contact name. */
  contactName: string;
  /** Industry and model tags. */
  categories: string[];
  /** Headcount tier label. */
  employerRange: string;
  /** Annual revenue shown when "Show all values" is expanded. */
  annualRevenue: string;
  /** Year founded shown when "Show all values" is expanded. */
  foundedYear: string;
  /** Sales list name. */
  listName: string;
  /** Current deal stage. */
  stage: "Meeting" | "Proposal" | "Legal Review";
  /** Priority label. */
  priority: "Medium" | "High" | "Low";
  /** Account owner name. */
  owner: string;
  /** Formatted contract value. */
  contractValue: string;
  /** Target close date string. */
  closeDate: string;
  /** Close confidence rating from 1 to 5. */
  closeConfidence: number;
}

/**
 * Props accepted by the CrmCompanyWorkspace component.
 */
export interface CrmCompanyWorkspaceProps {
  /** Workspace organization title in the sidebar header. */
  workspaceName?: string;
  /** Company record metadata and deal details. */
  company?: CrmCompanyRecord;
  /** Initial email timeline threads. */
  emails?: CrmEmailThread[];
  /** Controlled active center tab. */
  activeTab?: CrmWorkspaceTab;
  /** Default center tab when uncontrolled. */
  defaultTab?: CrmWorkspaceTab;
  /** Optional class name on the outer container. */
  className?: string;
  /** Fired when a new email is composed and sent. */
  onSendEmail?: (email: CrmEmailThread) => void;
  /** Fired when the close confidence rating changes. */
  onConfidenceChange?: (rating: number) => void;
}

const DEFAULT_COMPANY: CrmCompanyRecord = {
  name: "Slack",
  domain: "slack.com",
  status: "Negotiation",
  description:
    "Team communication platform for engineering, product, and customer operations.",
  location: "San Francisco, 500 Howard Street, US",
  contactName: "Ethan Clarke",
  categories: ["B2B", "B2C", "Communication"],
  employerRange: "1K-5K",
  annualRevenue: "$1.5B+",
  foundedYear: "2009",
  listName: "Sales",
  stage: "Meeting",
  priority: "Medium",
  owner: "Ethan Clarke",
  contractValue: "$240,000",
  closeDate: "Oct 29, 2024",
  closeConfidence: 3,
};

const DEFAULT_EMAILS: CrmEmailThread[] = [
  {
    id: "e-1",
    subject: "Schedule a Call to Review Q4 Renewal Terms",
    senderLine: "Steve Lauda, Operations Lead at Northstar Corp.",
    initials: "SL",
    dateLabel: "24 Jul",
    preview:
      "Sharing the updated SOC 2 packet and seat breakdown before Thursday's procurement review. Let us know if legal needs any redlines.",
    verified: true,
    attachments: [
      { id: "att-1", label: "renewal-deck.pptx", kind: "slides" },
      { id: "att-2", label: "redline-notes.docx", kind: "doc" },
      { id: "att-3", label: "seat-pricing.xlsx", kind: "sheet" },
    ],
  },
  {
    id: "e-2",
    subject: "SSO Group Provisioning for Engineering Rollout",
    senderLine: "Sarah Lee, Account Lead at Pinecrest Ltd.",
    initials: "SL",
    dateLabel: "24 Jul",
    preview:
      "Confirmed SAML group mapping for 340 incoming seats. Your IT admins can test the staging directory link starting Monday morning.",
    verified: true,
    attachments: [
      { id: "att-4", label: "sso-directory.link", kind: "link" },
      { id: "att-5", label: "rollout-plan.pptx", kind: "slides" },
      { id: "att-6", label: "seat-roster.pdf", kind: "pdf" },
    ],
  },
  {
    id: "e-3",
    subject: "Webhook Rate Cap Increase Confirmed for Workspace",
    senderLine: "Alex Mercer, Infrastructure Manager at Kestrel Corp.",
    initials: "AM",
    dateLabel: "24 Jul",
    preview:
      "We raised your workspace webhook limit to 1,200 events per minute and verified zero queued retries across staging runs.",
    verified: true,
    attachments: [
      { id: "att-7", label: "status-page.link", kind: "link" },
      { id: "att-8", label: "quota-report.xlsx", kind: "sheet" },
      { id: "att-9", label: "webhook-spec.pptx", kind: "slides" },
    ],
  },
  {
    id: "e-4",
    subject: "Order Form & Annual Net-30 Billing Approval",
    senderLine: "Rico Oktananda, Finance Manager at Kestrel Corp.",
    initials: "RO",
    dateLabel: "24 Jul",
    preview:
      "Attached the countersigned order form with net-30 billing terms. Accounting can issue the invoice once your PO number is added.",
    verified: true,
    attachments: [
      { id: "att-10", label: "billing-portal.link", kind: "link" },
      { id: "att-11", label: "order-form.pptx", kind: "slides" },
    ],
  },
];

const DEFAULT_TASKS: CrmCompanyTask[] = [
  {
    id: "task-1",
    title: "Send updated SOC 2 packet to procurement",
    assignee: "Ethan Clarke",
    dueDate: "Tomorrow",
    completed: false,
  },
  {
    id: "task-2",
    title: "Confirm SAML staging credentials with IT",
    assignee: "Sarah Lee",
    dueDate: "Fri, Jul 26",
    completed: true,
  },
  {
    id: "task-3",
    title: "Collect PO number for annual invoice",
    assignee: "Rico Oktananda",
    dueDate: "Mon, Jul 29",
    completed: false,
  },
];

const DEFAULT_COMMENTS: CrmInspectorComment[] = [
  {
    id: "cm-1",
    author: "Ethan Clarke",
    timeLabel: "2h ago",
    body: "Legal cleared the data processing addendum. Ready to finalize PO before Friday.",
  },
  {
    id: "cm-2",
    author: "Sarah Lee",
    timeLabel: "Yesterday",
    body: "IT confirmed SAML testing passed with zero attribute errors.",
  },
];

const PRIMARY_NAV = [
  { id: "notifications", label: "Notifications", icon: Bell, badge: "12" },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "assigned", label: "Assigned to me", icon: User },
  { id: "task", label: "Task", icon: CheckSquare },
  { id: "projects", label: "Projects", icon: Folder },
  { id: "drafts", label: "Drafts", icon: FileText },
  { id: "schedule", label: "Schedule", icon: Calendar },
  { id: "customers", label: "Customers", icon: Users },
  { id: "companies", label: "Companies", icon: Building2 },
];

const WORKSPACE_NAV = [
  { id: "attachment", label: "Attachment", icon: Paperclip },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "ws-emails", label: "Emails", icon: Mail },
  { id: "ws-projects", label: "Projects", icon: Folder },
];

function AttachmentIcon({ kind }: { kind: CrmEmailAttachment["kind"] }) {
  if (kind === "sheet") {
    return (
      <FileSpreadsheet
        className="h-4 w-4 shrink-0 text-primary"
        strokeWidth={2}
        aria-hidden="true"
      />
    );
  }
  if (kind === "link") {
    return (
      <Link2
        className="h-4 w-4 shrink-0 text-muted-foreground"
        strokeWidth={2}
        aria-hidden="true"
      />
    );
  }
  return (
    <FileText
      className="h-4 w-4 shrink-0 text-foreground"
      strokeWidth={2}
      aria-hidden="true"
    />
  );
}

/**
 * Three-column CRM company workspace with collapsible sidebar navigation,
 * email timeline, inline composer, record metadata inspector, and confidence rating.
 */
export function CrmCompanyWorkspace({
  workspaceName = "Acme Inc",
  company: initialCompany = DEFAULT_COMPANY,
  emails: initialEmails = DEFAULT_EMAILS,
  activeTab: controlledTab,
  defaultTab = "emails",
  className,
  onSendEmail,
  onConfidenceChange,
}: CrmCompanyWorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("companies");
  const [workspaceSectionOpen, setWorkspaceSectionOpen] = useState(true);
  const [navSearch, setNavSearch] = useState("");

  const [company, setCompany] = useState<CrmCompanyRecord>(initialCompany);
  const [starred, setStarred] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [workflowNotice, setWorkflowNotice] = useState<string | null>(null);

  const [internalTab, setInternalTab] = useState<CrmWorkspaceTab>(defaultTab);
  useEffect(() => {
    if (controlledTab === undefined) {
      setInternalTab(defaultTab);
    }
  }, [defaultTab, controlledTab]);
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: CrmWorkspaceTab) => {
    if (controlledTab === undefined) setInternalTab(tab);
  };

  const [inspectorTab, setInspectorTab] = useState<CrmInspectorTab>("details");
  const [emails, setEmails] = useState<CrmEmailThread[]>(initialEmails);
  const [emailTotalCount, setEmailTotalCount] = useState(143);
  const [emailFilterOpen, setEmailFilterOpen] = useState(false);
  const [emailFilterQuery, setEmailFilterQuery] = useState("");
  const [accessNoticeOpen, setAccessNoticeOpen] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");

  const [tasks, setTasks] = useState<CrmCompanyTask[]>(DEFAULT_TASKS);
  const [notes, setNotes] = useState<string[]>([
    "Procurement requested SOC 2 report and annual net-30 invoice template.",
    "Security review passed with SAML group mapping verified.",
  ]);
  const [newNote, setNewNote] = useState("");

  const [showAllValues, setShowAllValues] = useState(false);
  const [closeLostReason, setCloseLostReason] = useState("");
  const [comments, setComments] =
    useState<CrmInspectorComment[]>(DEFAULT_COMMENTS);
  const [commentInput, setCommentInput] = useState("");

  const filteredNav = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return PRIMARY_NAV;
    return PRIMARY_NAV.filter((item) => item.label.toLowerCase().includes(q));
  }, [navSearch]);

  const filteredEmails = useMemo(() => {
    const q = emailFilterQuery.trim().toLowerCase();
    if (!q) return emails;
    return emails.filter(
      (item) =>
        item.subject.toLowerCase().includes(q) ||
        item.senderLine.toLowerCase().includes(q) ||
        item.preview.toLowerCase().includes(q)
    );
  }, [emails, emailFilterQuery]);

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeSubject.trim() || !composeBody.trim()) return;
    const created: CrmEmailThread = {
      id: `e-${Date.now()}`,
      subject: composeSubject.trim(),
      senderLine: `You to ${company.contactName} (${company.domain})`,
      initials: "YO",
      dateLabel: "Just now",
      preview: composeBody.trim(),
      verified: true,
      attachments: [],
    };
    setEmails((prev) => [created, ...prev]);
    setEmailTotalCount((prev) => prev + 1);
    setComposeSubject("");
    setComposeBody("");
    setComposerOpen(false);
    setActiveTab("emails");
    onSendEmail?.(created);
  };

  const handleCycleStatus = () => {
    const statuses: CrmCompanyRecord["status"][] = [
      "Negotiation",
      "Qualified",
      "Closed Won",
    ];
    const next =
      statuses[(statuses.indexOf(company.status) + 1) % statuses.length];
    setCompany((prev) => ({ ...prev, status: next }));
  };

  const handleCycleStage = () => {
    const stages: CrmCompanyRecord["stage"][] = [
      "Meeting",
      "Proposal",
      "Legal Review",
    ];
    const next = stages[(stages.indexOf(company.stage) + 1) % stages.length];
    setCompany((prev) => ({ ...prev, stage: next }));
  };

  const handleSetConfidence = (rating: number) => {
    setCompany((prev) => ({ ...prev, closeConfidence: rating }));
    onConfidenceChange?.(rating);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setComments((prev) => [
      {
        id: `cm-${Date.now()}`,
        author: "You",
        timeLabel: "Just now",
        body: commentInput.trim(),
      },
      ...prev,
    ]);
    setCommentInput("");
  };

  const tabs: Array<{
    id: CrmWorkspaceTab;
    label: string;
    count?: number;
    icon: typeof Activity;
  }> = [
    { id: "activity", label: "Activity", icon: Activity },
    { id: "emails", label: "Emails", count: emailTotalCount, icon: Mail },
    { id: "notes", label: "Notes", count: notes.length + 10, icon: FileText },
    { id: "tasks", label: "Tasks", count: tasks.length, icon: CheckSquare },
    { id: "files", label: "Files", count: 4, icon: Folder },
  ];

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between gap-4 p-3">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              {workspaceName.slice(0, 1)}
            </span>
            <span className="truncate text-sm font-semibold leading-normal text-foreground">
              {workspaceName}
            </span>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
            EC
          </span>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search anything"
            aria-label="Search workspace navigation"
            className="min-h-10 w-full rounded-xl border border-input bg-background pl-9 pr-8 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 text-sm leading-normal text-muted-foreground">
            /
          </span>
        </div>

        <nav aria-label="Workspace primary navigation" className="flex flex-col gap-1">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNavId(item.id);
                  const navToTab: Record<string, CrmWorkspaceTab> = {
                    task: "tasks",
                    drafts: "notes",
                    notifications: "activity",
                    companies: "emails",
                  };
                  if (navToTab[item.id]) {
                    setActiveTab(navToTab[item.id]);
                  }
                  setWorkflowNotice(`Viewing ${item.label}`);
                  setMobileNavOpen(false);
                }}
                className={cn(
                  "relative flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="crm-sidebar-active"
                    className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span className="relative z-10 rounded-full bg-destructive px-2 py-0.5 text-sm font-semibold leading-normal text-destructive-foreground">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border pt-2">
          <button
            type="button"
            aria-expanded={workspaceSectionOpen}
            onClick={() => setWorkspaceSectionOpen((prev) => !prev)}
            className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold leading-normal text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>Workspace</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                !workspaceSectionOpen && "-rotate-90"
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {workspaceSectionOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.16 }}
                className="mt-1 flex flex-col gap-1 overflow-hidden"
              >
                {WORKSPACE_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNavId(item.id)}
                      className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-1 border-t border-border pt-2">
        {[
          { id: "help", label: "Help center", icon: HelpCircle },
          { id: "sub", label: "Sub accounts", icon: Users },
          { id: "billing", label: "Billing", icon: CreditCard },
          { id: "avail", label: "Availability", icon: Send },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setWorkflowNotice(`Opened ${item.label}.`)}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm lg:flex-row",
          className
        )}
      >
        {/* Collapsible desktop left sidebar */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.18 }}
              aria-label="Workspace sidebar"
              className="hidden shrink-0 overflow-hidden border-r border-border bg-muted/25 lg:block lg:w-64"
            >
              {renderSidebarBody()}
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Mobile sidebar drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="border-b border-border bg-muted/25 lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-2">
                <span className="text-sm font-semibold text-foreground">
                  Navigation
                </span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              {renderSidebarBody()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center company workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top breadcrumb bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
            <div className="flex min-w-0 items-center gap-2 text-sm leading-normal">
              <button
                type="button"
                aria-label="Toggle workspace navigation"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Menu className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Toggle desktop sidebar"
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <PanelLeft
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Building2
                  className="h-4 w-4 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Companies</span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-primary"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{company.name}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm leading-normal text-muted-foreground">
                Last update 3 days ago
              </span>
              <div className="flex items-center -space-x-1.5">
                {["EC", "SL", "RO"].map((initials) => (
                  <span
                    key={initials}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground ring-2 ring-card"
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShareCopied((prev) => !prev)}
                className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Share2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{shareCopied ? "Link copied" : "Share"}</span>
              </button>
            </div>
          </div>

          {/* Company banner & actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h2 className="text-xl font-bold leading-normal text-foreground">
                {company.name}
              </h2>
              <button
                type="button"
                aria-label={starred ? "Remove from favorites" : "Add to favorites"}
                aria-pressed={starred}
                onClick={() => setStarred((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  starred ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Star
                  className={cn("h-4 w-4", starred && "fill-primary")}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setWorkflowNotice(`Added ${company.name} to ${company.listName} list.`)
                }
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ListPlus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Add to list</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setWorkflowNotice(
                    `Triggered renewal check workflow for ${company.name}.`
                  )
                }
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Zap className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Run workflow</span>
              </button>
              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Compose email</span>
              </button>
            </div>
          </div>

          {/* Workflow toast banner */}
          <AnimatePresence initial={false}>
            {workflowNotice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-b border-border bg-primary/5"
              >
                <div className="flex items-center justify-between gap-2 px-4 py-2 text-sm text-foreground">
                  <span>{workflowNotice}</span>
                  <button
                    type="button"
                    aria-label="Dismiss notice"
                    onClick={() => setWorkflowNotice(null)}
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main + Inspector split */}
          <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
            {/* Center tab area */}
            <div className="flex min-w-0 flex-1 flex-col border-b border-border xl:border-b-0 xl:border-r">
              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Company timeline sections"
                className="flex flex-wrap items-center gap-1 border-b border-border bg-card px-4 pt-2"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative inline-flex h-8 min-h-8 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{tab.label}</span>
                      {tab.count !== undefined && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-sm font-medium text-muted-foreground">
                          {tab.count}
                        </span>
                      )}
                      {isActive && (
                        <motion.span
                          layoutId="crm-main-tab"
                          className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-primary"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Inline Compose Email Drawer */}
              <AnimatePresence initial={false}>
                {composerOpen && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleSendEmail}
                    className="overflow-hidden border-b border-border bg-muted/30"
                  >
                    <div className="flex flex-col gap-3 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          New email to {company.contactName} ({company.domain})
                        </span>
                        <button
                          type="button"
                          aria-label="Close email composer"
                          onClick={() => setComposerOpen(false)}
                          className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={composeSubject}
                        onChange={(e) => setComposeSubject(e.target.value)}
                        placeholder="Email subject..."
                        aria-label="Email subject"
                        className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                      <textarea
                        rows={3}
                        value={composeBody}
                        onChange={(e) => setComposeBody(e.target.value)}
                        placeholder="Write your update..."
                        aria-label="Email body"
                        className="w-full resize-none rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setComposerOpen(false)}
                          className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!composeSubject.trim() || !composeBody.trim()}
                          className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Send email</span>
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Tab body */}
              <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                {/* Subheader */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold leading-normal capitalize text-foreground">
                    {activeTab}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={emailFilterOpen}
                      onClick={() => setEmailFilterOpen((prev) => !prev)}
                      className={cn(
                        "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        emailFilterOpen
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      )}
                    >
                      <SlidersHorizontal
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Filters</span>
                    </button>
                    <button
                      type="button"
                      aria-expanded={accessNoticeOpen}
                      onClick={() => setAccessNoticeOpen((prev) => !prev)}
                      className={cn(
                        "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        accessNoticeOpen
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      )}
                    >
                      <Settings
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Manage access</span>
                    </button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {emailFilterOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <input
                        type="search"
                        value={emailFilterQuery}
                        onChange={(e) => setEmailFilterQuery(e.target.value)}
                        placeholder="Filter emails by sender, subject, or keyword..."
                        aria-label="Filter email threads"
                        className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {accessNoticeOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden rounded-xl border border-border bg-muted/40 p-3 text-sm leading-normal text-foreground"
                    >
                      Workspace visibility: Shared with Sales &amp; Operations (3 active editors).
                    </motion.div>
                  )}
                </AnimatePresence>

                {activeTab === "emails" && (
                  <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
                    {filteredEmails.length === 0 ? (
                      <div className="p-6 text-center text-sm text-muted-foreground">
                        No email threads match your filter.
                      </div>
                    ) : (
                      filteredEmails.map((email) => (
                        <article
                          key={email.id}
                          className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/25"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                {email.initials}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h4 className="text-base font-semibold leading-normal text-foreground">
                                    {email.subject}
                                  </h4>
                                  {email.verified && (
                                    <span
                                      aria-label="Verified sender"
                                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary"
                                    >
                                      <Check
                                        className="h-3.5 w-3.5"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                      />
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm leading-normal text-muted-foreground">
                                  {email.senderLine}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 text-sm leading-normal text-muted-foreground">
                              {email.dateLabel}
                            </span>
                          </div>

                          <p className="text-sm leading-normal text-foreground/90">
                            {email.preview}
                          </p>

                          {email.attachments.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              {email.attachments.map((att) => (
                                <span
                                  key={att.id}
                                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-sm leading-normal text-foreground"
                                >
                                  <AttachmentIcon kind={att.kind} />
                                  <span>{att.label}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </article>
                      ))
                    )}
                  </div>
                )}

                {activeTab === "tasks" && (
                  <div className="flex flex-col gap-2">
                    {tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() =>
                          setTasks((prev) =>
                            prev.map((item) =>
                              item.id === task.id
                                ? { ...item, completed: !item.completed }
                                : item
                            )
                          )
                        }
                        className="flex min-h-10 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
                              task.completed
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-input bg-background"
                            )}
                          >
                            {task.completed && (
                              <Check
                                className="h-4 w-4"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <div>
                            <p
                              className={cn(
                                "text-sm font-medium leading-normal",
                                task.completed
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              )}
                            >
                              {task.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {task.assignee} · Due {task.dueDate}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {activeTab === "notes" && (
                  <div className="flex flex-col gap-3">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newNote.trim()) return;
                        setNotes((prev) => [newNote.trim(), ...prev]);
                        setNewNote("");
                      }}
                      className="flex flex-wrap gap-2"
                    >
                      <input
                        type="text"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add an account note..."
                        aria-label="New account note"
                        className="min-h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                      <button
                        type="submit"
                        className="inline-flex h-10 min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Save note
                      </button>
                    </form>
                    {notes.map((note, idx) => (
                      <div
                        key={`note-${idx}`}
                        className="rounded-xl border border-border bg-card p-3 text-sm leading-normal text-foreground"
                      >
                        {note}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 text-sm leading-normal">
                    <p className="font-medium text-foreground">
                      Ethan Clarke updated stage to {company.stage} · 2h ago
                    </p>
                    <p className="text-muted-foreground">
                      Steve Lauda sent renewal-deck.pptx · 24 Jul
                    </p>
                    <p className="text-muted-foreground">
                      Sarah Lee verified SAML staging group mapping · 24 Jul
                    </p>
                  </div>
                )}

                {activeTab === "files" && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {emails.flatMap((e) => e.attachments).slice(0, 6).map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm text-foreground"
                      >
                        <AttachmentIcon kind={att.kind} />
                        <span className="truncate font-medium">{att.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right inspector panel */}
            <aside
              aria-label="Company details inspector"
              className="flex w-full shrink-0 flex-col bg-card xl:w-96"
            >
              {/* Inspector tabs */}
              <div className="flex items-center gap-2 border-b border-border px-4 pt-2">
                <button
                  type="button"
                  onClick={() => setInspectorTab("details")}
                  className={cn(
                    "relative inline-flex h-8 min-h-8 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    inspectorTab === "details"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileText className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Details</span>
                  {inspectorTab === "details" && (
                    <motion.span
                      layoutId="crm-inspector-tab"
                      className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setInspectorTab("comments")}
                  className={cn(
                    "relative inline-flex h-8 min-h-8 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    inspectorTab === "comments"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MessageSquare
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>Comments</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-sm text-muted-foreground">
                    {comments.length + 10}
                  </span>
                  {inspectorTab === "comments" && (
                    <motion.span
                      layoutId="crm-inspector-tab"
                      className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                    />
                  )}
                </button>
              </div>

              {inspectorTab === "details" ? (
                <div className="flex flex-col divide-y divide-border p-4">
                  {/* Record details */}
                  <div className="flex flex-col gap-3 pb-4">
                    <h3 className="text-base font-semibold leading-normal text-foreground">
                      Record details
                    </h3>

                    <dl className="flex flex-col gap-3 text-sm leading-normal">
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Building2
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Company</span>
                        </dt>
                        <dd className="font-semibold text-foreground sm:col-span-2">
                          {company.name}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Globe
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Domains</span>
                        </dt>
                        <dd className="flex items-center gap-1 font-medium text-foreground sm:col-span-2">
                          <span>{company.domain}</span>
                          <ArrowUpRight
                            className="h-4 w-4 text-muted-foreground"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Inbox
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Status</span>
                        </dt>
                        <dd className="sm:col-span-2">
                          <button
                            type="button"
                            onClick={handleCycleStatus}
                            className={cn(
                              "inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              company.status === "Negotiation"
                                ? "border-destructive/40 bg-destructive/15 text-foreground hover:bg-destructive/25"
                                : "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                            )}
                          >
                            <span>{company.status}</span>
                          </button>
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-start">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <FileText
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Description</span>
                        </dt>
                        <dd className="text-foreground/90 sm:col-span-2">
                          {company.description}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-start">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <MapPin
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Location</span>
                        </dt>
                        <dd className="text-foreground/90 sm:col-span-2">
                          {company.location}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <User
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Contact</span>
                        </dt>
                        <dd className="font-medium text-foreground sm:col-span-2">
                          {company.contactName}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-start">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Tag
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Categories</span>
                        </dt>
                        <dd className="flex flex-wrap gap-1.5 sm:col-span-2">
                          {company.categories.map((cat) => (
                            <span
                              key={cat}
                              className="rounded-lg border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground"
                            >
                              {cat}
                            </span>
                          ))}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="flex items-center gap-2 text-muted-foreground">
                          <Users
                            className="h-4 w-4 shrink-0"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Employer range</span>
                        </dt>
                        <dd className="sm:col-span-2">
                          <span className="inline-flex rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary">
                            {company.employerRange}
                          </span>
                        </dd>
                      </div>

                      {showAllValues && (
                        <>
                          <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                            <dt className="text-muted-foreground">
                              Annual revenue
                            </dt>
                            <dd className="font-medium text-foreground sm:col-span-2">
                              {company.annualRevenue}
                            </dd>
                          </div>
                          <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                            <dt className="text-muted-foreground">Founded</dt>
                            <dd className="font-medium text-foreground sm:col-span-2">
                              {company.foundedYear}
                            </dd>
                          </div>
                        </>
                      )}
                    </dl>

                    <button
                      type="button"
                      onClick={() => setShowAllValues((prev) => !prev)}
                      className="inline-flex h-10 min-h-10 items-center gap-1 self-start rounded-full px-2 text-sm font-medium text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span>
                        {showAllValues ? "Hide extra values" : "Show all values"}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 transition-transform",
                          showAllValues && "rotate-90"
                        )}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Lists deal card */}
                  <div className="flex flex-col gap-3 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold leading-normal text-foreground">
                        Lists
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setWorkflowNotice(`Viewing ${company.listName} pipeline list.`)
                        }
                        className="inline-flex h-10 min-h-10 items-center gap-1 rounded-full px-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span>Go to lists</span>
                        <ArrowUpRight
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <dl className="flex flex-col gap-3 text-sm leading-normal">
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">List name</dt>
                        <dd className="sm:col-span-2">
                          <span className="inline-flex rounded-lg border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                            {company.listName}
                          </span>
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">Stage</dt>
                        <dd className="sm:col-span-2">
                          <button
                            type="button"
                            onClick={handleCycleStage}
                            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-muted px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <span className="h-2 w-2 rounded-full bg-primary" />
                            <span>{company.stage}</span>
                          </button>
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">Priority</dt>
                        <dd className="sm:col-span-2">
                          <span className="inline-flex rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary">
                            {company.priority}
                          </span>
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">Owner</dt>
                        <dd className="font-medium text-foreground sm:col-span-2">
                          {company.owner}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">Contract</dt>
                        <dd className="font-semibold text-foreground sm:col-span-2">
                          {company.contractValue}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:items-center">
                        <dt className="text-muted-foreground">Close date</dt>
                        <dd className="font-medium text-foreground sm:col-span-2">
                          {company.closeDate}
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1">
                        <dt className="text-muted-foreground">
                          Close confidence
                        </dt>
                        <dd className="flex flex-wrap items-center gap-1">
                          {[1, 2, 3, 4, 5].map((rating) => {
                            const active = rating <= company.closeConfidence;
                            return (
                              <button
                                key={rating}
                                type="button"
                                aria-label={`Set close confidence to ${rating} out of 5`}
                                aria-pressed={active}
                                onClick={() => handleSetConfidence(rating)}
                                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              >
                                <Star
                                  className={cn(
                                    "h-5 w-5",
                                    active
                                      ? "fill-primary text-primary"
                                      : "text-muted-foreground"
                                  )}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <dt className="text-muted-foreground">
                          Close-lost reason
                        </dt>
                        <dd>
                          <input
                            type="text"
                            value={closeLostReason}
                            onChange={(e) => setCloseLostReason(e.target.value)}
                            placeholder="Set close-lost reason here..."
                            aria-label="Close-lost reason"
                            className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          />
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 p-4">
                  <form onSubmit={handleAddComment} className="flex flex-col gap-2">
                    <textarea
                      rows={2}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Write a comment for teammates..."
                      aria-label="New inspector comment"
                      className="w-full resize-none rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 min-h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Post comment
                    </button>
                  </form>
                  {comments.map((cm) => (
                    <div
                      key={cm.id}
                      className="rounded-xl border border-border bg-muted/30 p-3 text-sm leading-normal"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {cm.author}
                        </span>
                        <span className="text-muted-foreground">
                          {cm.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-foreground/90">{cm.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default CrmCompanyWorkspace;
