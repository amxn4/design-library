"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CornerUpLeft,
  FileText,
  HelpCircle,
  Inbox,
  Layers,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  X,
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
 * Ticket priority levels supported by the support inbox.
 */
export type SupportTicketPriority = "Urgent" | "High" | "Normal" | "Low";

/**
 * Ticket workflow statuses supported by the support inbox.
 */
export type SupportTicketStatus =
  | "Needs first response"
  | "Waiting for customer"
  | "In progress"
  | "Resolved";

/**
 * Tag item rendered beneath a support ticket preview row.
 */
export interface SupportTicketTag {
  /** Unique tag identifier. */
  id: string;
  /** Visible tag text. */
  label: string;
  /** Visual role mapped to semantic tokens. */
  tone?: "default" | "alert" | "category";
}

/**
 * Individual message or internal note inside a support thread.
 */
export interface SupportThreadMessage {
  /** Unique message identifier. */
  id: string;
  /** Sender display name. */
  author: string;
  /** Initials shown inside the sender avatar. */
  initials: string;
  /** Formatted timestamp label. */
  timestamp: string;
  /** Optional email subject line for the opening message. */
  subject?: string;
  /** Recipient and sender address summary. */
  addressLine?: string;
  /** Body paragraphs rendered in reading order. */
  paragraphs: string[];
  /** Whether the entry is an internal teammate note. */
  isInternalNote?: boolean;
}

/**
 * Chronological audit event shown in the Today activity log.
 */
export interface SupportAuditEvent {
  /** Unique audit event identifier. */
  id: string;
  /** Event category determining the icon. */
  kind: "priority" | "status" | "reply" | "note";
  /** Lead-in action phrase. */
  prefix: string;
  /** Highlighted target value. */
  value: string;
  /** Relative time string. */
  timeLabel: string;
}

/**
 * Full support thread item displayed in the queue and conversation pane.
 */
export interface SupportThreadItem {
  /** Ticket identifier (e.g. T-1953). */
  id: string;
  /** Organization or workspace name. */
  organization: string;
  /** Reporter display name. */
  reporter: string;
  /** Ticket title shown in queue and header. */
  title: string;
  /** Metadata subtitle in the conversation header. */
  openedMeta: string;
  /** Current workflow status. */
  status: SupportTicketStatus;
  /** Current ticket priority. */
  priority: SupportTicketPriority;
  /** Channel used to open the ticket. */
  channel: string;
  /** Whether the ticket counts toward the open Todo queue. */
  isTodo?: boolean;
  /** Classification tags shown on the queue card. */
  tags: SupportTicketTag[];
  /** Ordered messages and notes in this conversation. */
  messages: SupportThreadMessage[];
  /** Audit trail entries for today. */
  auditEvents: SupportAuditEvent[];
  /** Concise digest text shown in the Summary card. */
  summary: string;
  /** Suggested draft text used by the Sidekick assistant action. */
  sidekickDraft: string;
}

/**
 * Props accepted by the SupportThreadInbox component.
 */
export interface SupportThreadInboxProps {
  /** Heading for the queue column. */
  queueTitle?: string;
  /** Initial list of support threads. */
  threads?: SupportThreadItem[];
  /** Controlled active thread ID. */
  activeThreadId?: string;
  /** Default selected thread ID when uncontrolled. */
  defaultActiveThreadId?: string;
  /** Optional class name on the outer shell. */
  className?: string;
  /** Fired whenever the active thread changes. */
  onSelectThread?: (thread: SupportThreadItem) => void;
  /** Fired when a reply or internal note is submitted. */
  onSubmitMessage?: (payload: {
    threadId: string;
    mode: "reply" | "note";
    body: string;
  }) => void;
  /** Fired when summary feedback thumbs-up or thumbs-down is clicked. */
  onSummaryFeedback?: (payload: {
    threadId: string;
    helpful: "up" | "down";
  }) => void;
}

const DEFAULT_THREADS: SupportThreadItem[] = [
  {
    id: "T-5",
    organization: "Lumora",
    reporter: "JAppleseed",
    title: "Brand Kit Order Tracking",
    openedMeta: "Opened 2h ago via Email",
    status: "Needs first response",
    priority: "Urgent",
    channel: "Email",
    isTodo: true,
    tags: [
      { id: "growth", label: "Growth", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "api", label: "API", tone: "category" },
    ],
    messages: [
      {
        id: "m-1",
        author: "JAppleseed",
        initials: "J",
        timestamp: "Oct 21, 9:14 AM",
        subject: "Webhooks going missing during peak traffic",
        addressLine: "to: support@yourproduct.io, from: johnappleseed@lumora.io",
        paragraphs: [
          "Hi there,",
          "Since your deploy last week, some of our webhook events just never arrive. It only happens when traffic goes above roughly 200 events a minute — no error on our side or yours, the events simply disappear.",
          "Our onboarding automations depend on these, so a handful of new customers didn't get their welcome emails yesterday. Could someone take a look today?",
          "Thanks, John",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1",
        kind: "priority",
        prefix: "You set priority to",
        value: "Urgent",
        timeLabel: "Just now",
      },
      {
        id: "a-2",
        kind: "priority",
        prefix: "You set priority to",
        value: "Normal",
        timeLabel: "Just now",
      },
      {
        id: "a-3",
        kind: "status",
        prefix: "You changed status to",
        value: "Waiting for customer",
        timeLabel: "Just now",
      },
      {
        id: "a-4",
        kind: "status",
        prefix: "You changed status to",
        value: "Needs first response",
        timeLabel: "Just now",
      },
    ],
    summary:
      "JAppleseed reported webhook events silently dropping during traffic spikes since last week's deploy, which caused some of Lumora's new customers to miss onboarding emails. He confirmed thread.status_updated and customer.created are affected. He has a campaign going out Thursday and wants to know today whether to throttle on their side.",
    sidekickDraft:
      "Hi John, we checked our ingestion queue for bursts over 200 events/min and found a worker rate limit introduced last week. We have raised your workspace burst cap and replayed yesterday's dropped customer.created events. No throttling is needed on your side for Thursday's campaign.",
  },
  {
    id: "T-1953",
    organization: "Lumora",
    reporter: "Ida Keeling",
    title: '"My threads" filter ignores team',
    openedMeta: "Opened 3h ago via Email",
    status: "Needs first response",
    priority: "High",
    channel: "Email",
    isTodo: true,
    tags: [
      { id: "growth", label: "Growth", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "api", label: "API", tone: "category" },
    ],
    messages: [
      {
        id: "m-1953",
        author: "Ida Keeling",
        initials: "IK",
        timestamp: "Oct 21, 8:05 AM",
        subject: 'Saved view "My threads" shows unassigned items',
        addressLine: "to: support@yourproduct.io, from: ida@lumora.io",
        paragraphs: [
          "When switching between teams in the sidebar, the My threads filter keeps showing tickets assigned to our billing squad.",
          "Refreshing the browser clears it temporarily, then it returns after opening two threads.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1953-1",
        kind: "status",
        prefix: "You changed status to",
        value: "Needs first response",
        timeLabel: "18m ago",
      },
    ],
    summary:
      "Ida Keeling noticed the My threads filter ignores active team scoping after switching squads. Engineering confirmed the client cache key omits teamId.",
    sidekickDraft:
      "Hi Ida, thanks for flagging this. Our frontend team reproduced the stale cache key when switching squads and is shipping a fix today.",
  },
  {
    id: "T-1290",
    organization: "Kestrel",
    reporter: "Ida Keeling",
    title: "Long label remove icon",
    openedMeta: "Opened 4h ago via Slack",
    status: "In progress",
    priority: "Normal",
    channel: "Slack",
    isTodo: true,
    tags: [
      { id: "enterprise", label: "Enterprise", tone: "default" },
      { id: "account", label: "Account Issue", tone: "category" },
      { id: "bug", label: "Bug", tone: "alert" },
    ],
    messages: [
      {
        id: "m-1290",
        author: "Ida Keeling",
        initials: "IK",
        timestamp: "Oct 21, 7:12 AM",
        subject: "Tag chip clips close icon on narrow viewports",
        addressLine: "channel: #kestrel-support",
        paragraphs: [
          "Labels longer than 24 characters push the remove button outside the pill border inside the ticket sidebar.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1290-1",
        kind: "status",
        prefix: "You changed status to",
        value: "In progress",
        timeLabel: "1h ago",
      },
    ],
    summary:
      "Long tag labels overflow inside the Kestrel workspace detail drawer and hide the close button.",
    sidekickDraft:
      "Hi Ida, we updated the label chip layout to truncate text cleanly while keeping the remove button pinned on the right.",
  },
  {
    id: "T-1292",
    organization: "Pinecrest",
    reporter: "Lars Ritter",
    title: "Feature requests: date & user",
    openedMeta: "Opened 5h ago via Email",
    status: "Needs first response",
    priority: "Normal",
    channel: "Email",
    isTodo: true,
    tags: [
      { id: "enterprise", label: "Enterprise", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "notifications", label: "Notifications", tone: "category" },
    ],
    messages: [
      {
        id: "m-1292",
        author: "Lars Ritter",
        initials: "LR",
        timestamp: "Oct 21, 6:40 AM",
        subject: "Export CSV omits created_at and requester columns",
        addressLine: "to: support@yourproduct.io, from: lars@pinecrest.io",
        paragraphs: [
          "Our quarterly roadmap review needs both the request submission date and the submitting user email in CSV exports.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1292-1",
        kind: "priority",
        prefix: "You set priority to",
        value: "Normal",
        timeLabel: "2h ago",
      },
    ],
    summary:
      "Lars Ritter requested adding submission date and requester columns to the feature request CSV export for Pinecrest's quarterly review.",
    sidekickDraft:
      "Hi Lars, both created_at and requester_email are available in the API export today, and we are adding them to the CSV columns this week.",
  },
  {
    id: "T-1295",
    organization: "Kestrel",
    reporter: "Ray McConnell",
    title: "Getting error 4725-cecf-42e7 on export",
    openedMeta: "Opened 6h ago via Portal",
    status: "Waiting for customer",
    priority: "High",
    channel: "Portal",
    isTodo: false,
    tags: [
      { id: "enterprise", label: "Enterprise", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "dashboard", label: "Dashboard", tone: "category" },
    ],
    messages: [
      {
        id: "m-1295",
        author: "Ray McConnell",
        initials: "RM",
        timestamp: "Oct 21, 5:50 AM",
        subject: "Dashboard PDF export fails after 90s timeout",
        addressLine: "portal ticket T-1295",
        paragraphs: [
          "Whenever our weekly ops report includes more than 50,000 rows, the PDF generator returns error 4725-cecf-42e7.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1295-1",
        kind: "status",
        prefix: "You changed status to",
        value: "Waiting for customer",
        timeLabel: "3h ago",
      },
    ],
    summary:
      "Ray McConnell hit a 90s timeout (4725-cecf-42e7) when exporting 50k+ row reports. We suggested filtering by week while async PDF generation rolls out.",
    sidekickDraft:
      "Hi Ray, checking in to see if splitting the export into weekly ranges cleared error 4725-cecf-42e7 on your end.",
  },
  {
    id: "T-1298",
    organization: "Kestrel",
    reporter: "Profeeder",
    title: "Request to discuss demo",
    openedMeta: "Opened 7h ago via Email",
    status: "In progress",
    priority: "Low",
    channel: "Email",
    isTodo: false,
    tags: [
      { id: "enterprise", label: "Enterprise", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "api", label: "API", tone: "category" },
    ],
    messages: [
      {
        id: "m-1298",
        author: "Profeeder",
        initials: "PR",
        timestamp: "Oct 21, 4:30 AM",
        subject: "Sandbox API keys for solution demo",
        addressLine: "to: support@yourproduct.io, from: team@profeeder.io",
        paragraphs: [
          "Could you enable sandbox webhook testing on our staging org ahead of Friday's engineering walkthrough?",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1298-1",
        kind: "priority",
        prefix: "You set priority to",
        value: "Low",
        timeLabel: "4h ago",
      },
    ],
    summary:
      "Profeeder requested sandbox webhook keys for Kestrel's staging workspace before Friday's walkthrough.",
    sidekickDraft:
      "Hi team, we enabled sandbox webhook signing on your staging workspace and sent the test secret to your admin email.",
  },
  {
    id: "T-1307",
    organization: "Pinecrest",
    reporter: "Zackary Wall",
    title: "Webhook retries never stop",
    openedMeta: "Opened 8h ago via Email",
    status: "Needs first response",
    priority: "Urgent",
    channel: "Email",
    isTodo: false,
    tags: [
      { id: "growth", label: "Growth", tone: "default" },
      { id: "bug", label: "Bug", tone: "alert" },
      { id: "notifications", label: "Notifications", tone: "category" },
    ],
    messages: [
      {
        id: "m-1307",
        author: "Zackary Wall",
        initials: "ZW",
        timestamp: "Oct 21, 3:15 AM",
        subject: "Endpoint returning 410 continues receiving retries",
        addressLine: "to: support@yourproduct.io, from: zack@pinecrest.io",
        paragraphs: [
          "We retired an old webhook consumer that returns HTTP 410 Gone, yet deliveries are still retrying every 15 minutes.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1307-1",
        kind: "priority",
        prefix: "You set priority to",
        value: "Urgent",
        timeLabel: "5h ago",
      },
    ],
    summary:
      "Pinecrest reports HTTP 410 responses are not halting webhook retry backoff, creating repeated delivery attempts.",
    sidekickDraft:
      "Hi Zackary, we disabled the retired endpoint on our side and filed a fix so HTTP 410 immediately halts retries.",
  },
  {
    id: "T-1321",
    organization: "Kestrel",
    reporter: "Elias Berg",
    title: "Long label remove icon",
    openedMeta: "Opened 9h ago via Slack",
    status: "Resolved",
    priority: "Normal",
    channel: "Slack",
    isTodo: false,
    tags: [
      { id: "enterprise", label: "Enterprise", tone: "default" },
      { id: "account", label: "Account Issue", tone: "category" },
      { id: "bug", label: "Bug", tone: "alert" },
    ],
    messages: [
      {
        id: "m-1321",
        author: "Elias Berg",
        initials: "EB",
        timestamp: "Oct 20, 6:10 PM",
        subject: "Workspace tag overflow in billing settings",
        addressLine: "channel: #kestrel-billing",
        paragraphs: [
          "Confirming the overflow fix looks clean in production now.",
        ],
      },
    ],
    auditEvents: [
      {
        id: "a-1321-1",
        kind: "status",
        prefix: "You changed status to",
        value: "Resolved",
        timeLabel: "6h ago",
      },
    ],
    summary:
      "Elias Berg verified that long billing workspace labels now wrap cleanly with accessible remove buttons.",
    sidekickDraft:
      "Thanks for confirming, Elias! Let us know if any other tag views need attention.",
  },
];

const PRIORITY_ORDER: SupportTicketPriority[] = [
  "Urgent",
  "High",
  "Normal",
  "Low",
];

const STATUS_ORDER: SupportTicketStatus[] = [
  "Needs first response",
  "Waiting for customer",
  "In progress",
  "Resolved",
];

/**
 * Split support thread inbox with slim navigation rail, searchable ticket queue,
 * live audit trail, collapsible summary card with feedback, and inline composer.
 */
export function SupportThreadInbox({
  queueTitle = "Threads",
  threads: initialThreads = DEFAULT_THREADS,
  activeThreadId: controlledActiveId,
  defaultActiveThreadId,
  className,
  onSelectThread,
  onSubmitMessage,
  onSummaryFeedback,
}: SupportThreadInboxProps) {
  const [threads, setThreads] = useState<SupportThreadItem[]>(initialThreads);
  const [internalActiveId, setInternalActiveId] = useState<string>(
    defaultActiveThreadId ?? initialThreads[0]?.id ?? ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [displayPanelOpen, setDisplayPanelOpen] = useState(false);
  const [todoOnly, setTodoOnly] = useState(false);
  const [showTags, setShowTags] = useState(true);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [summaryOpenMap, setSummaryOpenMap] = useState<Record<string, boolean>>(
    {}
  );
  const [detailsOpenMap, setDetailsOpenMap] = useState<Record<string, boolean>>(
    {}
  );
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, "up" | "down" | undefined>
  >({});
  const [composerMode, setComposerMode] = useState<
    "reply" | "note" | "sidekick" | null
  >(null);
  const [composerText, setComposerText] = useState("");
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const activeId = controlledActiveId ?? internalActiveId;

  useEffect(() => {
    if (controlledActiveId === undefined && defaultActiveThreadId) {
      setInternalActiveId(defaultActiveThreadId);
    }
  }, [defaultActiveThreadId, controlledActiveId]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((item) => {
      if (todoOnly && !item.isTodo) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.reporter.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.tags.some((t) => t.label.toLowerCase().includes(q))
      );
    });
  }, [threads, searchQuery, todoOnly]);

  const activeThread = useMemo(
    () =>
      threads.find((t) => t.id === activeId) ??
      filteredThreads[0] ??
      threads[0],
    [threads, activeId, filteredThreads]
  );

  const todoCount = useMemo(
    () => threads.filter((t) => t.isTodo).length,
    [threads]
  );

  const isSummaryOpen = activeThread
    ? summaryOpenMap[activeThread.id] ?? true
    : true;
  const isDetailsOpen = activeThread
    ? detailsOpenMap[activeThread.id] ?? false
    : false;
  const currentFeedback = activeThread
    ? feedbackMap[activeThread.id]
    : undefined;

  const handleSelectThread = (thread: SupportThreadItem) => {
    if (controlledActiveId === undefined) {
      setInternalActiveId(thread.id);
    }
    setComposerMode(null);
    setComposerText("");
    setMoreMenuOpen(false);
    onSelectThread?.(thread);
  };

  const stepThread = (direction: -1 | 1) => {
    if (filteredThreads.length === 0 || !activeThread) return;
    const currentIndex = filteredThreads.findIndex(
      (t) => t.id === activeThread.id
    );
    const baseIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex =
      (baseIndex + direction + filteredThreads.length) % filteredThreads.length;
    handleSelectThread(filteredThreads[nextIndex]);
  };

  const handleCyclePriority = () => {
    if (!activeThread) return;
    const currentIndex = PRIORITY_ORDER.indexOf(activeThread.priority);
    const nextPriority =
      PRIORITY_ORDER[(currentIndex + 1) % PRIORITY_ORDER.length];
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              priority: nextPriority,
              auditEvents: [
                ...item.auditEvents,
                {
                  id: `a-${Date.now()}`,
                  kind: "priority",
                  prefix: "You set priority to",
                  value: nextPriority,
                  timeLabel: "Just now",
                },
              ],
            }
          : item
      )
    );
  };

  const handleCycleStatus = () => {
    if (!activeThread) return;
    const currentIndex = STATUS_ORDER.indexOf(activeThread.status);
    const nextStatus = STATUS_ORDER[(currentIndex + 1) % STATUS_ORDER.length];
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              status: nextStatus,
              isTodo: nextStatus !== "Resolved",
              auditEvents: [
                ...item.auditEvents,
                {
                  id: `a-${Date.now()}`,
                  kind: "status",
                  prefix: "You changed status to",
                  value: nextStatus,
                  timeLabel: "Just now",
                },
              ],
            }
          : item
      )
    );
  };

  const openComposer = (mode: "reply" | "note" | "sidekick") => {
    setMoreMenuOpen(false);
    setComposerMode((prev) => {
      if (prev === mode) {
        setComposerText("");
        return null;
      }
      if (mode === "sidekick" && activeThread) {
        setComposerText(activeThread.sidekickDraft);
      } else {
        setComposerText("");
      }
      return mode;
    });
  };

  const handleSubmitComposer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !composerText.trim() || !composerMode) return;
    const normalizedMode: "reply" | "note" =
      composerMode === "note" ? "note" : "reply";
    const trimmed = composerText.trim();

    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              status:
                normalizedMode === "reply"
                  ? "Waiting for customer"
                  : item.status,
              messages: [
                ...item.messages,
                {
                  id: `m-${Date.now()}`,
                  author:
                    normalizedMode === "note"
                      ? "Support Team (Internal Note)"
                      : "Support Team",
                  initials: "ST",
                  timestamp: "Just now",
                  paragraphs: [trimmed],
                  isInternalNote: normalizedMode === "note",
                },
              ],
              auditEvents: [
                ...item.auditEvents,
                {
                  id: `a-${Date.now()}`,
                  kind: normalizedMode,
                  prefix:
                    normalizedMode === "note"
                      ? "You added an internal"
                      : "You sent a public",
                  value: normalizedMode === "note" ? "Note" : "Reply",
                  timeLabel: "Just now",
                },
              ],
            }
          : item
      )
    );

    onSubmitMessage?.({
      threadId: activeThread.id,
      mode: normalizedMode,
      body: trimmed,
    });
    setComposerText("");
    setComposerMode(null);
  };

  const handleFeedback = (helpful: "up" | "down") => {
    if (!activeThread) return;
    setFeedbackMap((prev) => ({ ...prev, [activeThread.id]: helpful }));
    onSummaryFeedback?.({ threadId: activeThread.id, helpful });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        openComposer("reply");
      } else if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        openComposer("note");
      } else if (event.key === "b" || event.key === "B") {
        event.preventDefault();
        openComposer("sidekick");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!activeThread) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm lg:flex-row",
          className
        )}
      >
        {/* Slim left rail */}
        <aside
          aria-label="Inbox navigation rail"
          className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-border bg-muted/20 p-2 lg:w-16 lg:flex-col lg:border-b-0 lg:border-r lg:py-3"
        >
          <div className="flex flex-row items-center gap-1 lg:flex-col">
            <button
              type="button"
              aria-label={railCollapsed ? "Expand rail labels" : "Toggle queue"}
              onClick={() => setRailCollapsed((prev) => !prev)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ChevronLeft
                className={cn(
                  "h-4 w-4 transition-transform",
                  railCollapsed && "rotate-180"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              aria-label="Previous thread"
              onClick={() => stepThread(-1)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ChevronUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next thread"
              onClick={() => stepThread(1)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Toggle Todo queue filter"
              aria-pressed={todoOnly}
              onClick={() => setTodoOnly((prev) => !prev)}
              className={cn(
                "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                todoOnly
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Inbox className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-row items-center gap-1 lg:flex-col">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setDisplayPanelOpen((prev) => !prev)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Toggle summary digest"
              onClick={() =>
                setSummaryOpenMap((prev) => ({
                  ...prev,
                  [activeThread.id]: !(prev[activeThread.id] ?? true),
                }))
              }
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </aside>

        {/* Searchable & selectable ticket queue */}
        <section
          aria-label="Support thread queue"
          className="flex w-full min-w-0 shrink-0 flex-col border-b border-border bg-card lg:w-80 xl:w-96 lg:border-b-0 lg:border-r"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold leading-normal text-foreground">
                {queueTitle}
              </h2>
              <p className="text-sm leading-normal text-muted-foreground">
                Todo {todoCount}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={displayPanelOpen}
                onClick={() => setDisplayPanelOpen((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  displayPanelOpen
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <SlidersHorizontal
                  className="h-4 w-4 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Display</span>
              </button>
              <button
                type="button"
                aria-label="Filter open Todo threads"
                aria-pressed={todoOnly}
                onClick={() => setTodoOnly((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  todoOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                V
              </button>
            </div>
          </div>

          {/* Search input & collapsible display options */}
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search threads, orgs, or IDs..."
                aria-label="Search support threads"
                className="min-h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
            </div>

            <AnimatePresence initial={false}>
              {displayPanelOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 p-2">
                    <button
                      type="button"
                      onClick={() => setTodoOnly((prev) => !prev)}
                      className={cn(
                        "inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        todoOnly
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-foreground hover:bg-muted"
                      )}
                    >
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Todo only</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTags((prev) => !prev)}
                      className={cn(
                        "inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        showTags
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-foreground hover:bg-muted"
                      )}
                    >
                      <Tag className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Show tags</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Ticket list */}
          <div className="flex flex-col gap-2 p-3">
            {filteredThreads.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm leading-normal text-muted-foreground">
                No threads match your current filter.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.id === activeThread.id;
                return (
                  <motion.button
                    key={thread.id}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleSelectThread(thread)}
                    aria-current={isSelected ? "true" : undefined}
                    className={cn(
                      "relative flex min-h-10 w-full flex-col gap-2 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isSelected
                        ? "border-primary/40 bg-accent/70 shadow-sm"
                        : "border-border bg-card hover:bg-muted/40"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="support-queue-active-pill"
                        className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-secondary-foreground">
                          <Building2
                            className="h-4 w-4"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="truncate text-sm font-semibold leading-normal text-foreground">
                          {thread.organization}
                        </span>
                        <span className="truncate text-sm leading-normal text-muted-foreground">
                          {thread.reporter}
                        </span>
                      </div>

                      <span
                        aria-label={`Priority ${thread.priority}`}
                        className={cn(
                          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                          thread.priority === "Urgent"
                            ? "border-destructive/40 bg-destructive/15 text-foreground"
                            : "border-border bg-muted text-muted-foreground"
                        )}
                      >
                        <Sparkles
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="shrink-0 text-sm font-medium leading-normal text-muted-foreground">
                        {thread.id}
                      </span>
                      <span className="truncate text-sm font-semibold leading-normal text-foreground">
                        {thread.title}
                      </span>
                    </div>

                    {showTags && (
                      <div className="flex flex-wrap items-center gap-2">
                        {thread.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-sm leading-normal",
                              tag.tone === "alert"
                                ? "border-destructive/40 bg-destructive/15 text-foreground"
                                : "border-border bg-secondary/60 text-secondary-foreground"
                            )}
                          >
                            {tag.tone === "default" ? (
                              <Layers
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            ) : tag.tone === "alert" ? (
                              <AlertCircle
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            ) : (
                              <Tag
                                className="h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                            <span>{tag.label}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })
            )}
          </div>
        </section>

        {/* Right conversation pane */}
        <section
          aria-label="Active support conversation"
          className="flex min-w-0 flex-1 flex-col justify-between bg-background/40"
        >
          {/* Thread header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card p-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/15 text-foreground">
                <Sparkles className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold leading-normal text-foreground">
                  {activeThread.title}
                </h3>
                <p className="text-sm leading-normal text-muted-foreground">
                  {activeThread.id} · {activeThread.openedMeta}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCyclePriority}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  activeThread.priority === "Urgent"
                    ? "border-destructive/40 bg-destructive/15 text-foreground hover:bg-destructive/25"
                    : "border-border bg-secondary text-secondary-foreground hover:bg-accent"
                )}
              >
                <AlertCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{activeThread.priority}</span>
              </button>

              <button
                type="button"
                onClick={handleCycleStatus}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <MessageSquare
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{activeThread.status}</span>
              </button>

              <button
                type="button"
                aria-label="Toggle summary card"
                onClick={() =>
                  setSummaryOpenMap((prev) => ({
                    ...prev,
                    [activeThread.id]: !isSummaryOpen,
                  }))
                }
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <PanelRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Conversation body & Today audit trail */}
          <div className="flex flex-col gap-6 p-4 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeThread.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col gap-6"
              >
                {activeThread.messages.map((msg) => (
                  <article
                    key={msg.id}
                    className={cn(
                      "rounded-2xl border p-4 sm:p-5",
                      msg.isInternalNote
                        ? "border-primary/30 bg-primary/5"
                        : "border-border bg-card"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
                          {msg.initials}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold leading-normal text-foreground">
                              {msg.author}
                            </span>
                            <span className="text-sm leading-normal text-muted-foreground">
                              {msg.timestamp}
                            </span>
                          </div>
                          {msg.addressLine && (
                            <p className="text-sm leading-normal text-muted-foreground">
                              {msg.addressLine}
                            </p>
                          )}
                        </div>
                      </div>

                      {msg.isInternalNote && (
                        <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium leading-normal text-foreground">
                          Internal note
                        </span>
                      )}
                    </div>

                    {msg.subject && (
                      <h4 className="mt-4 text-base font-semibold leading-normal text-foreground">
                        {msg.subject}
                      </h4>
                    )}

                    <div className="mt-3 flex flex-col gap-3 text-base leading-normal text-foreground/90">
                      {msg.paragraphs.map((paragraph, index) => (
                        <p key={`${msg.id}-p-${index}`}>{paragraph}</p>
                      ))}
                    </div>
                  </article>
                ))}

                {/* Today audit trail log */}
                <div className="flex flex-col gap-3 px-1">
                  <h4 className="text-sm font-semibold leading-normal text-foreground">
                    Today
                  </h4>
                  <ul className="flex flex-col gap-2">
                    {activeThread.auditEvents.map((event) => (
                      <li
                        key={event.id}
                        className="flex flex-wrap items-center gap-2 text-sm leading-normal text-muted-foreground"
                      >
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                            event.value === "Urgent"
                              ? "border-destructive/40 bg-destructive/15 text-foreground"
                              : "border-border bg-muted text-muted-foreground"
                          )}
                        >
                          {event.kind === "priority" ? (
                            <AlertCircle
                              className="h-4 w-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          ) : event.kind === "note" ? (
                            <FileText
                              className="h-4 w-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          ) : (
                            <MessageSquare
                              className="h-4 w-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span>{event.prefix}</span>
                        <span className="font-semibold text-foreground">
                          {event.value}
                        </span>
                        <span>· {event.timeLabel}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Collapsible Summary digest card */}
                <div className="overflow-hidden rounded-2xl border border-border bg-muted/40">
                  <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/70 px-4 py-3 text-sm leading-normal">
                    <Sparkles
                      className="h-4 w-4 shrink-0 text-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-foreground">
                      {activeThread.reporter}
                    </span>
                    <span className="text-muted-foreground">
                      {activeThread.status === "Needs first response"
                        ? "is waiting for a first response"
                        : `is ${activeThread.status.toLowerCase()}`}{" "}
                      · Just now by you
                    </span>
                  </div>

                  <AnimatePresence initial={false}>
                    {isSummaryOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="m-3 rounded-xl border border-border bg-card p-4">
                          <div className="flex items-center gap-2">
                            <Sparkles
                              className="h-4 w-4 text-primary"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <h4 className="text-base font-semibold leading-normal text-foreground">
                              Summary
                            </h4>
                          </div>

                          <p className="mt-2 text-sm leading-normal text-muted-foreground">
                            {activeThread.summary}
                          </p>

                          <AnimatePresence initial={false}>
                            {isDetailsOpen && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.16 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/40 p-3 text-sm leading-normal sm:grid-cols-3">
                                  <div>
                                    <span className="text-muted-foreground">
                                      Channel:{" "}
                                    </span>
                                    <span className="font-medium text-foreground">
                                      {activeThread.channel}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">
                                      Priority:{" "}
                                    </span>
                                    <span className="font-medium text-foreground">
                                      {activeThread.priority}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">
                                      Org:{" "}
                                    </span>
                                    <span className="font-medium text-foreground">
                                      {activeThread.organization}
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                            <button
                              type="button"
                              onClick={() =>
                                setDetailsOpenMap((prev) => ({
                                  ...prev,
                                  [activeThread.id]: !isDetailsOpen,
                                }))
                              }
                              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <span>
                                {isDetailsOpen
                                  ? "Hide conversation details"
                                  : "Show conversation details"}
                              </span>
                              <ChevronDown
                                className={cn(
                                  "h-4 w-4 transition-transform",
                                  isDetailsOpen && "rotate-180"
                                )}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            </button>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm leading-normal text-muted-foreground">
                                Was this summary helpful?
                              </span>
                              <button
                                type="button"
                                aria-label="Mark summary helpful"
                                aria-pressed={currentFeedback === "up"}
                                onClick={() => handleFeedback("up")}
                                className={cn(
                                  "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                  currentFeedback === "up"
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                              >
                                <ThumbsUp
                                  className="h-4 w-4"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                aria-label="Mark summary not helpful"
                                aria-pressed={currentFeedback === "down"}
                                onClick={() => handleFeedback("down")}
                                className={cn(
                                  "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                  currentFeedback === "down"
                                    ? "border-destructive/40 bg-destructive/15 text-foreground"
                                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                              >
                                <ThumbsDown
                                  className="h-4 w-4"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() =>
                      setSummaryOpenMap((prev) => ({
                        ...prev,
                        [activeThread.id]: !isSummaryOpen,
                      }))
                    }
                    className="flex min-h-10 w-full items-center justify-center gap-2 px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span>
                      {isSummaryOpen ? "Hide Summary" : "Show Summary"}
                    </span>
                    <ChevronUp
                      className={cn(
                        "h-4 w-4 transition-transform",
                        !isSummaryOpen && "rotate-180"
                      )}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive inline composer + bottom action bar */}
          <footer className="border-t border-border bg-card p-4">
            <AnimatePresence initial={false}>
              {composerMode && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleSubmitComposer}
                  className="mb-3 overflow-hidden"
                >
                  <div className="rounded-2xl border border-border bg-background p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground">
                        {composerMode === "note"
                          ? "Internal teammate note"
                          : composerMode === "sidekick"
                          ? "Sidekick suggested reply"
                          : `Reply to ${activeThread.reporter}`}
                      </span>
                      <button
                        type="button"
                        aria-label="Close composer"
                        onClick={() => {
                          setComposerMode(null);
                          setComposerText("");
                        }}
                        className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      placeholder={
                        composerMode === "note"
                          ? "Write an internal note for your team..."
                          : "Write a reply to the customer..."
                      }
                      aria-label="Composer message"
                      className="w-full resize-none rounded-xl border border-input bg-card p-3 text-base leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setComposerMode(null);
                          setComposerText("");
                        }}
                        className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!composerText.trim()}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Send
                          className="h-4 w-4"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>
                          {composerMode === "note" ? "Save note" : "Send reply"}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {moreMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 p-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      handleCycleStatus();
                      setMoreMenuOpen(false);
                    }}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span>Cycle status</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleCyclePriority();
                      setMoreMenuOpen(false);
                    }}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span>Cycle priority</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => openComposer("reply")}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  composerMode === "reply"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <CornerUpLeft
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Reply</span>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                  R
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => openComposer("note")}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  composerMode === "note"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <FileText
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Note</span>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                  N
                </kbd>
              </button>

              <button
                type="button"
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  moreMenuOpen
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <MoreHorizontal
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>More</span>
              </button>

              <button
                type="button"
                onClick={() => openComposer("sidekick")}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  composerMode === "sidekick"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <PanelRight
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Sidekick</span>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                  B
                </kbd>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </MotionConfig>
  );
}

export default SupportThreadInbox;
