"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  FileEdit,
  Headphones,
  HelpCircle,
  Home,
  Inbox,
  Mail,
  MessageSquare,
  MoreHorizontal,
  MoreVertical,
  Paperclip,
  Phone,
  Pin,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Smile,
  Sparkles,
  StickyNote,
  Tag,
  Trash2,
  Type,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Channel or folder category in the left inbox sidebar.
 */
export type InboxChannelId =
  | "assigned"
  | "unassigned"
  | "all-open"
  | "email"
  | "chat"
  | "calls"
  | "sent"
  | "closed"
  | "schedule"
  | "draft"
  | "spam"
  | "trash"
  | "subscriptions"
  | "labels";

/**
 * Segmented filter tab for the conversation list.
 */
export type InboxSegmentTab = "all" | "unread" | "draft" | "archived";

/**
 * Mobile pane selector for viewports under desktop width.
 */
export type MobileInboxPane = "folders" | "threads" | "messages" | "contact";

/**
 * Sidebar folder or channel entry.
 */
export interface InboxSidebarItem {
  /** Unique item identifier. */
  id: InboxChannelId;
  /** Display label. */
  label: string;
  /** Optional item count. */
  count?: number;
  /** Icon key rendered beside the label. */
  icon:
    | "assigned"
    | "unassigned"
    | "open"
    | "email"
    | "chat"
    | "calls"
    | "sent"
    | "closed"
    | "schedule"
    | "draft"
    | "spam"
    | "trash"
    | "subscriptions"
    | "labels";
}

/**
 * Individual chat message inside an omnichannel thread.
 */
export interface OmnichannelMessage {
  /** Unique message ID. */
  id: string;
  /** Whether the message was sent by the support agent or the contact. */
  senderRole: "contact" | "agent";
  /** Sender display name. */
  senderName: string;
  /** Two-letter initials for the message avatar. */
  senderInitials: string;
  /** Formatted timestamp label. */
  timestamp: string;
  /** Message body text. */
  body: string;
}

/**
 * Contact profile metadata rendered in the right details drawer.
 */
export interface OmnichannelContactProfile {
  /** Role and company line shown under the contact name. */
  roleTitle: string;
  /** Work email address. */
  workEmail: string;
  /** Direct phone number. */
  phone: string;
  /** City and country. */
  location: string;
  /** Spoken languages. */
  languages: string;
  /** Contact local timestamp. */
  localTime: string;
  /** First interaction date. */
  firstInteraction: string;
  /** Subscription preference summary. */
  subscriptionStatus: string;
}

/**
 * Conversation thread displayed in the omnichannel inbox.
 */
export interface OmnichannelThread {
  /** Unique thread ID. */
  id: string;
  /** Contact display name. */
  contactName: string;
  /** Two-letter avatar initials. */
  contactInitials: string;
  /** Primary channel for this conversation. */
  channel: "email" | "chat" | "calls";
  /** Whether this conversation is pinned to the top. */
  pinned?: boolean;
  /** Whether the conversation is currently unread. */
  unreadCount: number;
  /** Whether the conversation has a saved draft. */
  hasDraft?: boolean;
  /** Whether the conversation is archived. */
  archived?: boolean;
  /** Short timestamp displayed on the list row. */
  lastMessageTime: string;
  /** Preview snippet shown under the contact name. */
  preview: string;
  /** Date label displayed above the messages. */
  dateDivider: string;
  /** Ordered chat messages. */
  messages: OmnichannelMessage[];
  /** Right-panel contact metadata. */
  profile: OmnichannelContactProfile;
}

/**
 * Props for OmnichannelChatInbox.
 */
export interface OmnichannelChatInboxProps {
  /** Inbox title shown at the top left. */
  title?: string;
  /** Agent name used when sending new replies. */
  agentName?: string;
  /** Agent two-letter initials used in outgoing message avatars. */
  agentInitials?: string;
  /** Initial selected sidebar channel or folder ID. */
  defaultChannelId?: InboxChannelId;
  /** Initial active thread ID. */
  defaultThreadId?: string;
  /** Initial list of conversations. */
  initialThreads?: OmnichannelThread[];
  /** Additional Tailwind classes on the outer shell. */
  className?: string;
  /** Callback fired when an agent sends a message. */
  onSendMessage?: (payload: { threadId: string; body: string }) => void;
  /** Callback fired when a contact quick action is clicked. */
  onContactAction?: (payload: { threadId: string; action: string }) => void;
}

const ASSIGNMENT_ITEMS: InboxSidebarItem[] = [
  { id: "assigned", label: "Assigned to me", count: 50, icon: "assigned" },
  { id: "unassigned", label: "Unassigned", count: 2, icon: "unassigned" },
  { id: "all-open", label: "All open", count: 2, icon: "open" },
];

const CHANNEL_ITEMS: InboxSidebarItem[] = [
  { id: "email", label: "Email", count: 46, icon: "email" },
  { id: "chat", label: "Chat", count: 18, icon: "chat" },
  { id: "calls", label: "Calls", count: 12, icon: "calls" },
  { id: "sent", label: "Sent", count: 12, icon: "sent" },
  { id: "closed", label: "All Closed", count: 12, icon: "closed" },
];

const OTHER_ITEMS: InboxSidebarItem[] = [
  { id: "schedule", label: "Schedule", icon: "schedule" },
  { id: "draft", label: "Draft", icon: "draft" },
  { id: "spam", label: "Spam", icon: "spam" },
  { id: "trash", label: "Trash", icon: "trash" },
];

const TEAM_ITEMS: InboxSidebarItem[] = [
  { id: "subscriptions", label: "Manage Subscription", count: 1, icon: "subscriptions" },
  { id: "labels", label: "Manage Labels", count: 2, icon: "labels" },
];

const DEFAULT_THREADS: OmnichannelThread[] = [
  {
    id: "thread-mike",
    contactName: "Mike Banner",
    contactInitials: "MB",
    channel: "chat",
    pinned: true,
    unreadCount: 0,
    lastMessageTime: "10:23",
    preview: "Idea from competitor analysis on sustainable packaging...",
    dateDivider: "14 April",
    messages: [
      {
        id: "m1",
        senderRole: "contact",
        senderName: "Mike Banner",
        senderInitials: "MB",
        timestamp: "10:23 pm",
        body: "Hey Harry! I'm reviewing sustainable design options for our Q3 packaging rollout. Can you walk me through how your eco-material tiers work?",
      },
      {
        id: "m2",
        senderRole: "agent",
        senderName: "Harry Potter",
        senderInitials: "HP",
        timestamp: "10:25 pm",
        body: "Hey Mike, happy to help. Our sustainable tiers prioritize recycled substrates, low-ink print runs, and modular inserts that cut shipping weight by 18%.",
      },
      {
        id: "m3",
        senderRole: "contact",
        senderName: "Mike Banner",
        senderInitials: "MB",
        timestamp: "05:00 pm",
        body: "That aligns well with our brief. Does that mean we can keep our matte finish while still meeting EU recyclability thresholds?",
      },
      {
        id: "m4",
        senderRole: "agent",
        senderName: "Harry Potter",
        senderInitials: "HP",
        timestamp: "05:00 pm",
        body: "Yes. Water-based matte coatings pass standard de-inking checks without compromising durability or surface contrast.",
      },
    ],
    profile: {
      roleTitle: "Senior Product Manager at Closr CRM",
      workEmail: "mikebanner@revoult.com",
      phone: "+0794 9292403",
      location: "London, United Kingdom",
      languages: "English, French",
      localTime: "Mar 04, 2026 10:20 PM",
      firstInteraction: "Feb 24, 2026",
      subscriptionStatus: "Subscribed to product updates",
    },
  },
  {
    id: "thread-dianne",
    contactName: "Dianne Russell",
    contactInitials: "DR",
    channel: "chat",
    pinned: true,
    unreadCount: 2,
    lastMessageTime: "10:00",
    preview: "Yes, I can confirm the workshop schedule for Thursday.",
    dateDivider: "14 April",
    messages: [
      {
        id: "d1",
        senderRole: "contact",
        senderName: "Dianne Russell",
        senderInitials: "DR",
        timestamp: "09:58 am",
        body: "Yes, I can confirm the workshop schedule for Thursday at 2 PM GMT. Please send the calendar invite to our ops alias as well.",
      },
    ],
    profile: {
      roleTitle: "Operations Director at Northstar",
      workEmail: "dianne.russell@northstar.io",
      phone: "+0770 4418821",
      location: "Manchester, United Kingdom",
      languages: "English",
      localTime: "Mar 04, 2026 10:20 PM",
      firstInteraction: "Jan 18, 2026",
      subscriptionStatus: "Subscribed to onboarding emails",
    },
  },
  {
    id: "thread-tony",
    contactName: "Tony Stark",
    contactInitials: "TS",
    channel: "email",
    pinned: true,
    unreadCount: 0,
    lastMessageTime: "11:47",
    preview: "Sent over the revised API rate-limit requirements.",
    dateDivider: "14 April",
    messages: [
      {
        id: "t1",
        senderRole: "contact",
        senderName: "Tony Stark",
        senderInitials: "TS",
        timestamp: "11:47 am",
        body: "Sent over the revised API rate-limit requirements for our webhook ingestion service. Let us know when sandbox keys are ready.",
      },
    ],
    profile: {
      roleTitle: "VP Engineering at Foundry Labs",
      workEmail: "tony@foundrylabs.dev",
      phone: "+1 415 555 0149",
      location: "San Francisco, United States",
      languages: "English",
      localTime: "Mar 04, 2026 2:20 PM",
      firstInteraction: "Feb 02, 2026",
      subscriptionStatus: "Subscribed to developer alerts",
    },
  },
  {
    id: "thread-jordan",
    contactName: "Jordan Smith",
    contactInitials: "JS",
    channel: "chat",
    pinned: false,
    unreadCount: 2,
    lastMessageTime: "12:33",
    preview: "This is a quick reminder that our invoice PO is ready.",
    dateDivider: "14 April",
    messages: [
      {
        id: "j1",
        senderRole: "contact",
        senderName: "Jordan Smith",
        senderInitials: "JS",
        timestamp: "12:33 pm",
        body: "This is a quick reminder that our invoice PO 8841 is approved. Need your updated W-9 before finance releases payment.",
      },
    ],
    profile: {
      roleTitle: "Procurement Lead at HarborTech",
      workEmail: "jordan.smith@harbortech.com",
      phone: "+1 212 555 0192",
      location: "New York, United States",
      languages: "English, Spanish",
      localTime: "Mar 04, 2026 5:20 PM",
      firstInteraction: "Feb 12, 2026",
      subscriptionStatus: "Billing notifications only",
    },
  },
  {
    id: "thread-waker",
    contactName: "Waker Den",
    contactInitials: "WD",
    channel: "calls",
    pinned: false,
    unreadCount: 0,
    hasDraft: true,
    lastMessageTime: "02:30",
    preview: "I am testing the enterprise SSO callback in staging.",
    dateDivider: "14 April",
    messages: [
      {
        id: "w1",
        senderRole: "contact",
        senderName: "Waker Den",
        senderInitials: "WD",
        timestamp: "02:30 pm",
        body: "I am testing the enterprise SSO callback in staging and hit a redirect mismatch on port 8443.",
      },
    ],
    profile: {
      roleTitle: "Security Architect at Verve Systems",
      workEmail: "waker.den@vervesystems.io",
      phone: "+49 30 555 0183",
      location: "Berlin, Germany",
      languages: "English, German",
      localTime: "Mar 04, 2026 11:20 PM",
      firstInteraction: "Feb 19, 2026",
      subscriptionStatus: "Subscribed to release notes",
    },
  },
  {
    id: "thread-henry",
    contactName: "Henry Cavil",
    contactInitials: "HC",
    channel: "email",
    pinned: false,
    unreadCount: 0,
    archived: true,
    lastMessageTime: "03:00",
    preview: "Yes, I saw your message about seat expansion.",
    dateDivider: "13 April",
    messages: [
      {
        id: "h1",
        senderRole: "contact",
        senderName: "Henry Cavil",
        senderInitials: "HC",
        timestamp: "03:00 pm",
        body: "Yes, I saw your message about seat expansion. Add 12 seats to our EMEA workspace starting May 1.",
      },
    ],
    profile: {
      roleTitle: "Head of Support at MetricFlow",
      workEmail: "henry@metricflow.co",
      phone: "+0791 3348902",
      location: "Bristol, United Kingdom",
      languages: "English",
      localTime: "Mar 04, 2026 10:20 PM",
      firstInteraction: "Jan 29, 2026",
      subscriptionStatus: "Subscribed to all updates",
    },
  },
  {
    id: "thread-john",
    contactName: "John Harry",
    contactInitials: "JH",
    channel: "chat",
    pinned: false,
    unreadCount: 2,
    lastMessageTime: "03:25",
    preview: "Thank you for sending the product spec sheet.",
    dateDivider: "14 April",
    messages: [
      {
        id: "jh1",
        senderRole: "contact",
        senderName: "John Harry",
        senderInitials: "JH",
        timestamp: "03:25 pm",
        body: "Thank you for sending the product spec sheet. Our compliance team is reviewing section 4 today.",
      },
    ],
    profile: {
      roleTitle: "Solutions Consultant at BrightGrid",
      workEmail: "john.harry@brightgrid.ai",
      phone: "+1 312 555 0177",
      location: "Chicago, United States",
      languages: "English",
      localTime: "Mar 04, 2026 4:20 PM",
      firstInteraction: "Feb 27, 2026",
      subscriptionStatus: "Subscribed to product updates",
    },
  },
];

function renderSidebarIcon(icon: InboxSidebarItem["icon"]) {
  switch (icon) {
    case "assigned":
      return <UserCheck className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "unassigned":
      return <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "open":
      return <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "email":
      return <Mail className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "chat":
      return <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calls":
      return <Phone className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "sent":
      return <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "closed":
      return <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "schedule":
      return <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "draft":
      return <FileEdit className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "spam":
      return <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "trash":
      return <Trash2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "subscriptions":
      return <Headphones className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "labels":
      return <Tag className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

/**
 * Four-pane omnichannel support and sales inbox with channel folders,
 * segmented thread filters, live chat thread, reply composer, and contact details panel.
 */
export function OmnichannelChatInbox({
  title = "Inbox",
  agentName = "Harry Potter",
  agentInitials = "HP",
  defaultChannelId = "chat",
  defaultThreadId = "thread-mike",
  initialThreads = DEFAULT_THREADS,
  className,
  onSendMessage,
  onContactAction,
}: OmnichannelChatInboxProps) {
  const instanceId = useId();
  const [activeRailId, setActiveRailId] = useState("inbox");
  const [activeChannel, setActiveChannel] = useState<InboxChannelId>(defaultChannelId);
  const [activeSegment, setActiveSegment] = useState<InboxSegmentTab>("all");
  const [threads, setThreads] = useState<OmnichannelThread[]>(initialThreads);
  const [selectedThreadId, setSelectedThreadId] = useState(defaultThreadId);
  const [globalSearch, setGlobalSearch] = useState("");
  const [threadSearch, setThreadSearch] = useState("");
  const [replyText, setReplyText] = useState("");
  const [othersOpen, setOthersOpen] = useState(true);
  const [teamOpen, setTeamOpen] = useState(true);
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [recentOpen, setRecentOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [prefsOpen, setPrefsOpen] = useState(true);
  const [mobilePane, setMobilePane] = useState<MobileInboxPane>("messages");
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  useEffect(() => {
    setActiveChannel(defaultChannelId);
  }, [defaultChannelId]);

  useEffect(() => {
    setSelectedThreadId(defaultThreadId);
  }, [defaultThreadId]);

  const filteredThreads = useMemo(() => {
    const q = (threadSearch || globalSearch).trim().toLowerCase();
    return threads.filter((thread) => {
      if (activeChannel === "email" && thread.channel !== "email") return false;
      if (activeChannel === "calls" && thread.channel !== "calls") return false;
      if (activeSegment === "unread" && thread.unreadCount === 0) return false;
      if (activeSegment === "draft" && !thread.hasDraft) return false;
      if (activeSegment === "archived" && !thread.archived) return false;
      if (!q) return true;
      return (
        thread.contactName.toLowerCase().includes(q) ||
        thread.preview.toLowerCase().includes(q)
      );
    });
  }, [threads, activeChannel, activeSegment, threadSearch, globalSearch]);

  const pinnedThreads = filteredThreads.filter((t) => t.pinned);
  const recentThreads = filteredThreads.filter((t) => !t.pinned);

  const activeThread = useMemo(() => {
    return (
      threads.find((t) => t.id === selectedThreadId) ??
      filteredThreads[0] ??
      threads[0] ??
      null
    );
  }, [threads, selectedThreadId, filteredThreads]);

  const handleSelectThread = (thread: OmnichannelThread) => {
    setSelectedThreadId(thread.id);
    setMobilePane("messages");
    if (thread.unreadCount > 0) {
      setThreads((prev) =>
        prev.map((item) =>
          item.id === thread.id ? { ...item, unreadCount: 0 } : item
        )
      );
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    const body = replyText.trim();
    const nextMsg: OmnichannelMessage = {
      id: `msg-${Date.now()}`,
      senderRole: "agent",
      senderName: agentName,
      senderInitials: agentInitials,
      timestamp: "Just now",
      body,
    };
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              preview: body,
              lastMessageTime: "Now",
              messages: [...item.messages, nextMsg],
            }
          : item
      )
    );
    onSendMessage?.({ threadId: activeThread.id, body });
    setReplyText("");
  };

  const handleQuickAction = (action: string) => {
    if (!activeThread) return;
    setActionStatus(`${action} opened for ${activeThread.contactName}`);
    onContactAction?.({ threadId: activeThread.id, action });
  };

  const renderSidebarGroup = (items: InboxSidebarItem[]) => (
    <div className="space-y-1">
      {items.map((item) => {
        const isActive = item.id === activeChannel;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveChannel(item.id);
              setMobilePane("threads");
            }}
            className={cn(
              "relative flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`omni-channel-pill-${instanceId}`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-secondary shadow-sm"
              />
            )}
            <span className="relative z-10 flex min-w-0 items-center gap-2">
              {renderSidebarIcon(item.icon)}
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.count === "number" && (
              <span className="relative z-10 shrink-0 text-sm font-semibold leading-normal text-muted-foreground">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderThreadRow = (thread: OmnichannelThread) => {
    const isSelected = activeThread?.id === thread.id;
    return (
      <button
        key={thread.id}
        type="button"
        onClick={() => handleSelectThread(thread)}
        className={cn(
          "flex min-h-10 w-full items-start gap-3 rounded-xl p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isSelected ? "bg-accent" : "hover:bg-muted/50"
        )}
      >
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
          {thread.contactInitials}
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold leading-normal text-foreground">
              {thread.contactName}
            </span>
            <span className="shrink-0 text-sm leading-normal text-muted-foreground">
              {thread.lastMessageTime}
            </span>
          </div>

          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p className="truncate text-sm leading-normal text-muted-foreground">
              {thread.preview}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              {thread.unreadCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-semibold leading-none text-primary-foreground">
                  {thread.unreadCount}
                </span>
              )}
              {thread.pinned && (
                <Pin className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
              )}
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Omnichannel chat inbox"
        className={cn(
          "flex w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Leftmost workspace icon rail */}
        <aside
          aria-label="Workspace tools"
          className="hidden lg:flex lg:w-16 lg:shrink-0 lg:flex-col lg:items-center lg:justify-between lg:border-r lg:border-border lg:bg-muted/30 lg:py-4"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-10 w-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {agentInitials}
            </div>

            <nav aria-label="Workspace sections" className="mt-2 flex flex-col items-center gap-1">
              {[
                { id: "home", label: "Dashboard", icon: Home },
                { id: "contacts", label: "Contacts", icon: Users },
                { id: "inbox", label: "Inbox", icon: Inbox },
                { id: "messages", label: "Live chat", icon: MessageSquare },
                { id: "calls", label: "Voice calls", icon: Phone },
              ].map((rail) => {
                const Icon = rail.icon;
                const isActive = rail.id === activeRailId;
                return (
                  <button
                    key={rail.id}
                    type="button"
                    aria-label={rail.label}
                    aria-pressed={isActive}
                    onClick={() => setActiveRailId(rail.id)}
                    className={cn(
                      "relative flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`omni-rail-${instanceId}`}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Inbox settings"
              onClick={() => setActionStatus("Inbox routing preferences ready")}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Help documentation"
              onClick={() => setActionStatus("Keyboard shortcut: press / to search")}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <HelpCircle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </aside>

        {/* Main 4-pane workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold leading-normal text-foreground">
                {title}
              </h2>
              <div className="relative min-w-0 flex-1 sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search..."
                  aria-label="Global inbox search"
                  className="min-h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
              </div>
            </div>

            <div className="flex items-center gap-1">
              {actionStatus && (
                <span
                  role="status"
                  className="hidden rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground md:inline-flex"
                >
                  {actionStatus}
                </span>
              )}
              <button
                type="button"
                aria-label="Unread email notifications"
                onClick={() => setActionStatus("All email channels connected")}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Mail className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Scheduled follow-ups"
                onClick={() => setActionStatus("2 follow-ups scheduled today")}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Calendar className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Alerts"
                onClick={() => setActionStatus("No SLA alerts")}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Bell className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Mobile/tablet pane switcher (hidden on xl where all 4 panes sit side by side) */}
          <div
            role="tablist"
            aria-label="Inbox panes"
            className="flex flex-wrap gap-1 border-b border-border bg-muted/20 p-2 xl:hidden"
          >
            {(
              [
                { id: "folders", label: "Folders" },
                { id: "threads", label: "Chats" },
                { id: "messages", label: "Thread" },
                { id: "contact", label: "Contact" },
              ] as const
            ).map((tab) => {
              const active = mobilePane === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobilePane(tab.id)}
                  className={cn(
                    "inline-flex h-8 min-h-8 flex-1 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 4-pane responsive grid */}
          <div className="grid min-w-0 flex-1 grid-cols-1 xl:grid-cols-12">
            {/* Pane 1: Folder & channel sidebar */}
            <aside
              aria-label="Channel folders"
              className={cn(
                "min-w-0 flex-col gap-4 border-b border-border p-3 xl:col-span-2 xl:flex xl:border-b-0 xl:border-r",
                mobilePane === "folders" ? "flex" : "hidden xl:flex"
              )}
            >
              {renderSidebarGroup(ASSIGNMENT_ITEMS)}

              <div className="border-t border-border pt-3">
                {renderSidebarGroup(CHANNEL_ITEMS)}
              </div>

              <div className="border-t border-border pt-3">
                <button
                  type="button"
                  aria-expanded={othersOpen}
                  onClick={() => setOthersOpen((v) => !v)}
                  className="flex min-h-10 w-full items-center justify-between px-3 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                >
                  <span>Others</span>
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform", othersOpen ? "rotate-180" : "rotate-0")}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {othersOpen && <div className="mt-1">{renderSidebarGroup(OTHER_ITEMS)}</div>}
              </div>

              <div className="border-t border-border pt-3">
                <button
                  type="button"
                  aria-expanded={teamOpen}
                  onClick={() => setTeamOpen((v) => !v)}
                  className="flex min-h-10 w-full items-center justify-between px-3 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                >
                  <span>Team inboxes</span>
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform", teamOpen ? "rotate-180" : "rotate-0")}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {teamOpen && <div className="mt-1">{renderSidebarGroup(TEAM_ITEMS)}</div>}
              </div>
            </aside>

            {/* Pane 2: Conversation list */}
            <div
              className={cn(
                "min-w-0 flex-col border-b border-border xl:col-span-3 xl:flex xl:border-b-0 xl:border-r",
                mobilePane === "threads" ? "flex" : "hidden xl:flex"
              )}
            >
              <div className="space-y-3 border-b border-border p-3">
                <div className="flex min-h-10 items-center justify-between rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <span>All Chat</span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                </div>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={threadSearch}
                    onChange={(e) => setThreadSearch(e.target.value)}
                    placeholder="Search messages"
                    aria-label="Search messages"
                    className="min-h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </div>

                {/* Segmented tabs */}
                <div
                  role="tablist"
                  aria-label="Thread filters"
                  className="flex flex-wrap items-center justify-between gap-1"
                >
                  {(
                    [
                      { id: "all", label: "All (30)" },
                      { id: "unread", label: "Unread (10)" },
                      { id: "draft", label: "Draft (04)" },
                      { id: "archived", label: "Archived (05)" },
                    ] as const
                  ).map((seg) => {
                    const isActive = activeSegment === seg.id;
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveSegment(seg.id)}
                        className={cn(
                          "relative inline-flex h-8 min-h-8 items-center rounded-full px-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`omni-segment-${instanceId}`}
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-x-1 bottom-1 h-0.5 rounded-full bg-primary"
                          />
                        )}
                        <span className="relative z-10">{seg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1 space-y-3 p-2">
                {/* Pinned section */}
                <div>
                  <button
                    type="button"
                    aria-expanded={pinnedOpen}
                    onClick={() => setPinnedOpen((v) => !v)}
                    className="flex min-h-10 w-full items-center justify-between px-3 text-sm font-semibold text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                  >
                    <span>Pinned</span>
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", pinnedOpen ? "rotate-180" : "rotate-0")}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                  {pinnedOpen && (
                    <div className="space-y-1">
                      {pinnedThreads.map(renderThreadRow)}
                    </div>
                  )}
                </div>

                {/* Recent section */}
                <div>
                  <button
                    type="button"
                    aria-expanded={recentOpen}
                    onClick={() => setRecentOpen((v) => !v)}
                    className="flex min-h-10 w-full items-center justify-between px-3 text-sm font-semibold text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                  >
                    <span>Recent</span>
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", recentOpen ? "rotate-180" : "rotate-0")}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>
                  {recentOpen && (
                    <div className="space-y-1">
                      {recentThreads.map(renderThreadRow)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pane 3: Center live message thread */}
            <div
              className={cn(
                "min-w-0 flex-col border-b border-border xl:col-span-4 xl:flex xl:border-b-0 xl:border-r",
                mobilePane === "messages" ? "flex" : "hidden xl:flex"
              )}
            >
              {activeThread ? (
                <>
                  {/* Thread header */}
                  <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
                        {activeThread.contactInitials}
                      </div>
                      <span className="truncate text-base font-semibold leading-normal text-foreground">
                        {activeThread.contactName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Call ${activeThread.contactName}`}
                        onClick={() => handleQuickAction("Call")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Search in conversation"
                        onClick={() => setMobilePane("threads")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Contact details"
                        onClick={() => setMobilePane("contact")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Messages feed */}
                  <div className="flex-1 space-y-4 p-4">
                    <div className="flex justify-center">
                      <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-sm font-medium text-muted-foreground">
                        {activeThread.dateDivider}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {activeThread.messages.map((msg) => {
                        const isAgent = msg.senderRole === "agent";
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.18 }}
                            className={cn(
                              "flex flex-col gap-1.5",
                              isAgent ? "items-end" : "items-start"
                            )}
                          >
                            <div className="flex items-center gap-2 text-sm leading-normal">
                              {!isAgent && (
                                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
                                  {msg.senderInitials}
                                </span>
                              )}
                              <span className="font-semibold text-foreground">
                                {msg.senderName}
                              </span>
                              <span className="text-muted-foreground">{msg.timestamp}</span>
                              {isAgent && (
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                  {msg.senderInitials}
                                </span>
                              )}
                            </div>

                            <div
                              className={cn(
                                "max-w-md rounded-2xl px-4 py-3 text-base leading-normal",
                                isAgent
                                  ? "rounded-tr-sm border border-primary/25 bg-primary/10 text-foreground"
                                  : "rounded-tl-sm bg-muted text-foreground"
                              )}
                            >
                              {msg.body}
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Reply composer */}
                  <form
                    onSubmit={handleSendReply}
                    className="border-t border-border bg-card p-3"
                  >
                    <label htmlFor={`chat-reply-${instanceId}`} className="sr-only">
                      Write your reply
                    </label>
                    <textarea
                      id={`chat-reply-${instanceId}`}
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your reply..."
                      className="w-full resize-none rounded-xl border border-input bg-background p-3 text-base leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {[
                          { label: "Formatting", icon: Type },
                          { label: "Attach file", icon: Paperclip },
                          { label: "Insert emoji", icon: Smile },
                          { label: "Suggest reply", icon: Sparkles },
                        ].map((tool) => {
                          const Icon = tool.icon;
                          return (
                            <button
                              key={tool.label}
                              type="button"
                              aria-label={tool.label}
                              onClick={() => {
                                if (tool.label === "Suggest reply") {
                                  setReplyText(
                                    "I can share the updated specification PDF and certification summary right now."
                                  );
                                }
                              }}
                              className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>

                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span>Send Message</span>
                        <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      </motion.button>
                    </div>
                  </form>
                </>
              ) : null}
            </div>

            {/* Pane 4: Right Contact Details panel */}
            <aside
              aria-label="Contact details"
              className={cn(
                "min-w-0 flex-col gap-4 bg-muted/10 p-4 xl:col-span-3 xl:flex",
                mobilePane === "contact" ? "flex" : "hidden xl:flex"
              )}
            >
              {activeThread && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-base font-semibold text-secondary-foreground">
                      {activeThread.contactInitials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold leading-normal text-foreground">
                        {activeThread.contactName}
                      </h3>
                      <p className="text-sm leading-normal text-muted-foreground">
                        {activeThread.profile.roleTitle}
                      </p>
                    </div>
                  </div>

                  {/* Quick contact actions */}
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-3">
                    {[
                      { label: "Note", icon: StickyNote },
                      { label: "Email", icon: Mail },
                      { label: "Task", icon: Check },
                      { label: "Meeting", icon: Calendar },
                      { label: "More", icon: MoreHorizontal },
                    ].map((act) => {
                      const Icon = act.icon;
                      return (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => handleQuickAction(act.label)}
                          className="flex min-h-10 flex-col items-center justify-center gap-1 rounded-xl border border-border bg-card p-2 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                          <span>{act.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Collapsible Contact Details */}
                  <div className="border-t border-border pt-3">
                    <button
                      type="button"
                      aria-expanded={detailsOpen}
                      onClick={() => setDetailsOpen((v) => !v)}
                      className="flex min-h-10 w-full items-center justify-between text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                    >
                      <span>Contact Details</span>
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform", detailsOpen ? "rotate-180" : "rotate-0")}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>

                    {detailsOpen && (
                      <dl className="mt-2 space-y-3 text-sm leading-normal">
                        <div>
                          <dt className="text-muted-foreground">Work Email</dt>
                          <dd className="mt-1">
                            <span className="inline-block max-w-full truncate rounded-lg bg-primary/10 px-2.5 py-1 font-medium text-primary">
                              {activeThread.profile.workEmail}
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Phone</dt>
                          <dd className="mt-1">
                            <span className="inline-block rounded-lg bg-primary/10 px-2.5 py-1 font-medium text-primary">
                              {activeThread.profile.phone}
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Location</dt>
                          <dd className="font-medium text-foreground">
                            {activeThread.profile.location}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Languages</dt>
                          <dd className="font-medium text-foreground">
                            {activeThread.profile.languages}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Local Time</dt>
                          <dd className="font-medium text-foreground">
                            {activeThread.profile.localTime}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">First Interaction</dt>
                          <dd className="font-medium text-foreground">
                            {activeThread.profile.firstInteraction}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>

                  {/* Collapsible Communication Preferences */}
                  <div className="border-t border-border pt-3">
                    <button
                      type="button"
                      aria-expanded={prefsOpen}
                      onClick={() => setPrefsOpen((v) => !v)}
                      className="flex min-h-10 w-full items-center justify-between text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                    >
                      <span>Communication Preferences</span>
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform", prefsOpen ? "rotate-180" : "rotate-0")}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>

                    {prefsOpen && (
                      <div className="mt-2 space-y-2 text-sm leading-normal">
                        <p className="text-muted-foreground">
                          Manage the types of emails and updates this contact receives.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleQuickAction("Manage subscriptions")}
                          className="inline-flex h-10 min-h-10 items-center font-medium text-primary hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                        >
                          Manage subscriptions
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </aside>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
