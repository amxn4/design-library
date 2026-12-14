"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Archive,
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderInput,
  GitBranch,
  Inbox,
  Link2,
  ListFilter,
  Mail,
  MailOpen,
  Paperclip,
  PenSquare,
  Presentation,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Triangle,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported folder identifiers for the split email client.
 */
export type EmailFolderId =
  | "inbox"
  | "sent"
  | "drafts"
  | "favorites"
  | "archive"
  | "deleted"
  | "spam"
  | "junk";

/**
 * Attachment metadata rendered inside an email message card.
 */
export interface EmailAttachment {
  /** Unique attachment ID. */
  id: string;
  /** File name with extension. */
  name: string;
  /** Human-readable file size. */
  size: string;
  /** File category used to select an icon. */
  kind: "slides" | "document" | "spreadsheet";
}

/**
 * Individual message within an email thread.
 */
export interface EmailMessage {
  /** Unique message ID. */
  id: string;
  /** Sender display name. */
  senderName: string;
  /** Sender email address. */
  senderEmail: string;
  /** Two-letter sender initials for avatar fallback. */
  senderInitials: string;
  /** Whether the sender shows a verified badge. */
  verified?: boolean;
  /** Timestamp label shown in the message header. */
  sentAt: string;
  /** Email subject line. */
  subject: string;
  /** Plain paragraphs for the message body. */
  paragraphs: string[];
  /** Optional attachments included with this message. */
  attachments?: EmailAttachment[];
}

/**
 * Email thread item shown in the list and reader panes.
 */
export interface EmailThread {
  /** Unique thread ID. */
  id: string;
  /** Folder where the thread currently lives. */
  folder: EmailFolderId;
  /** Sender display name. */
  senderName: string;
  /** Sender email address. */
  senderEmail: string;
  /** Two-letter avatar initials. */
  senderInitials: string;
  /** Whether the sender displays a verified icon. */
  verified?: boolean;
  /** Short date label shown on the list row. */
  dateLabel: string;
  /** Subject line for the thread. */
  subject: string;
  /** Short two-line preview text in the list. */
  snippet: string;
  /** Whether the thread is currently unread. */
  unread?: boolean;
  /** Whether the thread is starred/favorited. */
  starred?: boolean;
  /** Messages belonging to this thread, newest first. */
  messages: EmailMessage[];
}

/**
 * Folder tab definition in the top bar.
 */
export interface EmailFolderTab {
  /** Folder identifier. */
  id: EmailFolderId;
  /** Display label. */
  label: string;
  /** Optional count badge shown alongside the label. */
  countLabel?: string;
}

/**
 * Navigation icon entry in the slim left rail.
 */
export interface EmailRailItem {
  /** Unique rail ID. */
  id: string;
  /** Accessible label for the rail icon. */
  label: string;
  /** Icon key rendered in the rail. */
  icon: "assistant" | "archive" | "mail" | "folders" | "activity" | "workflows" | "docs";
}

/**
 * Props for SplitEmailClient.
 */
export interface SplitEmailClientProps {
  /** Header title displayed next to the mail icon. */
  title?: string;
  /** Total email count text rendered beside the title. */
  totalCountLabel?: string;
  /** Last sync label displayed at the top right. */
  lastUpdatedLabel?: string;
  /** Initial active folder ID. */
  defaultFolder?: EmailFolderId;
  /** Initial active left rail ID. */
  defaultActiveRailId?: string;
  /** Custom folder tabs to display in the top bar. */
  folders?: EmailFolderTab[];
  /** Custom email threads to populate the inbox. */
  initialThreads?: EmailThread[];
  /** Additional Tailwind classes for the outer container. */
  className?: string;
  /** Callback fired when a reply or new email is sent. */
  onSendMessage?: (payload: { to: string; subject: string; body: string; threadId?: string }) => void;
  /** Callback fired when a thread is moved to another folder. */
  onMoveThread?: (threadId: string, destination: EmailFolderId) => void;
}

const DEFAULT_RAIL_ITEMS: EmailRailItem[] = [
  { id: "assistant", label: "Smart triage", icon: "assistant" },
  { id: "archive", label: "Saved items", icon: "archive" },
  { id: "mail", label: "Inbox workspace", icon: "mail" },
  { id: "folders", label: "Labels and folders", icon: "folders" },
  { id: "activity", label: "Delivery analytics", icon: "activity" },
  { id: "workflows", label: "Routing rules", icon: "workflows" },
  { id: "docs", label: "Templates", icon: "docs" },
];

const DEFAULT_FOLDERS: EmailFolderTab[] = [
  { id: "inbox", label: "Inbox", countLabel: "14,171" },
  { id: "sent", label: "Sent items" },
  { id: "drafts", label: "Drafts" },
  { id: "favorites", label: "Favorites" },
  { id: "archive", label: "Archive" },
  { id: "deleted", label: "Deleted" },
  { id: "spam", label: "Spam" },
  { id: "junk", label: "Junk" },
];

const DEFAULT_THREADS: EmailThread[] = [
  {
    id: "thread-ux-feedback",
    folder: "inbox",
    senderName: "Rico Oktananda",
    senderEmail: "rico.oktananda1@gmail.com",
    senderInitials: "RO",
    verified: true,
    dateLabel: "May 16",
    subject: "Onboarding Flow Feedback Needed",
    snippet: "We finished the new checkout prototype and need your notes on the third step before Thursday.",
    unread: true,
    starred: true,
    messages: [
      {
        id: "msg-1",
        senderName: "Rico Oktananda",
        senderEmail: "rico.oktananda1@gmail.com",
        senderInitials: "RO",
        verified: true,
        sentAt: "May 16, 10:42 AM",
        subject: "Onboarding Flow Feedback Needed",
        paragraphs: [
          "Hi Team,",
          "We wrapped up the revised checkout prototype and need your concrete notes on the billing verification screen before Thursday's engineering handoff.",
          "Focus on field order, error phrasing, and whether the invoice preview slows down repeat buyers. Add comments directly on slide 4 or reply here with bullet points.",
          "Thanks,",
          "Rico",
        ],
        attachments: [
          { id: "att-1", name: "design-deck.pptx", size: "2 MB", kind: "slides" },
          { id: "att-2", name: "ux-notes.docx", size: "1.5 MB", kind: "document" },
          { id: "att-3", name: "funnel-data.xlsx", size: "234 KB", kind: "spreadsheet" },
        ],
      },
      {
        id: "msg-2",
        senderName: "Rico Oktananda",
        senderEmail: "rico.oktananda1@gmail.com",
        senderInitials: "RO",
        verified: true,
        sentAt: "May 14, 4:15 PM",
        subject: "Re: Onboarding Flow Kickoff Notes",
        paragraphs: [
          "Hi Team,",
          "Sharing the baseline drop-off numbers from last month so everyone has context ahead of Friday's review. Step 3 currently accounts for 38% of abandoned sessions.",
          "Let me know if you want raw session clips before the walkthrough.",
        ],
      },
    ],
  },
  {
    id: "thread-deel",
    folder: "inbox",
    senderName: "Alicia from Deel",
    senderEmail: "alicia@deel.support",
    senderInitials: "AD",
    verified: true,
    dateLabel: "Jun 29",
    subject: "Contractor Payout Dispatched",
    snippet: "Your USD withdrawal for June has cleared and is on its way to your linked checking account.",
    unread: false,
    messages: [
      {
        id: "msg-deel-1",
        senderName: "Alicia from Deel",
        senderEmail: "alicia@deel.support",
        senderInitials: "AD",
        verified: true,
        sentAt: "Jun 29, 9:18 AM",
        subject: "Contractor Payout Dispatched",
        paragraphs: [
          "Hi Rico,",
          "Your June withdrawal of $4,850.00 cleared processing and is en route to your primary USD checking account ending in 4921.",
          "Standard ACH settlement takes one to two business days. You can download the statement PDF anytime from your payout ledger.",
        ],
        attachments: [
          { id: "att-deel", name: "june-payout-statement.docx", size: "420 KB", kind: "document" },
        ],
      },
    ],
  },
  {
    id: "thread-substack",
    folder: "inbox",
    senderName: "Substack Read",
    senderEmail: "read@substack.com",
    senderInitials: "SR",
    verified: true,
    dateLabel: "Jun 29",
    subject: "Weekend Essay: Notes on Quiet Software",
    snippet: "Why small tools built for one specific job still outlast bloated suites ten years later.",
    unread: false,
    messages: [
      {
        id: "msg-sub-1",
        senderName: "Substack Read",
        senderEmail: "read@substack.com",
        senderInitials: "SR",
        verified: true,
        sentAt: "Jun 29, 7:30 AM",
        subject: "Weekend Essay: Notes on Quiet Software",
        paragraphs: [
          "Morning readers,",
          "This issue looks at three independent software tools that kept their original keyboard shortcuts and flat pricing for over a decade.",
          "Full archive links and reader replies are included in the digest below.",
        ],
      },
    ],
  },
  {
    id: "thread-mobbin",
    folder: "inbox",
    senderName: "Jiho from Mobbin",
    senderEmail: "jiho@mobbin.com",
    senderInitials: "JM",
    verified: true,
    dateLabel: "Jun 28",
    subject: "Six-Month Team Seat Renewal Offer",
    snippet: "Your workspace qualifies for an extra team seat credit when renewing before Friday.",
    unread: false,
    messages: [
      {
        id: "msg-mob-1",
        senderName: "Jiho from Mobbin",
        senderEmail: "jiho@mobbin.com",
        senderInitials: "JM",
        verified: true,
        sentAt: "Jun 28, 3:05 PM",
        subject: "Six-Month Team Seat Renewal Offer",
        paragraphs: [
          "Hi there,",
          "Your annual Mobbin Pro plan renews next week. Adding one editor seat before Friday locks in the existing rate for six months.",
          "Reply directly if you need a consolidated tax invoice for finance.",
        ],
      },
    ],
  },
  {
    id: "thread-medium",
    folder: "inbox",
    senderName: "Editorial Digest",
    senderEmail: "digest@editorial.co",
    senderInitials: "ED",
    verified: true,
    dateLabel: "Jun 29",
    subject: "Editing Your Own Product Copy",
    snippet: "Three practical cuts that turn vague feature announcements into clear release notes.",
    unread: false,
    messages: [
      {
        id: "msg-med-1",
        senderName: "Editorial Digest",
        senderEmail: "digest@editorial.co",
        senderInitials: "ED",
        verified: true,
        sentAt: "Jun 29, 6:00 AM",
        subject: "Editing Your Own Product Copy",
        paragraphs: [
          "Today's reading list covers concrete release note structure, cutting filler adjectives, and pairing changelog items with short screen captures.",
        ],
      },
    ],
  },
  {
    id: "thread-security",
    folder: "inbox",
    senderName: "Account Security",
    senderEmail: "security@cloudmail.net",
    senderInitials: "AS",
    verified: true,
    dateLabel: "Jun 28",
    subject: "Backup Phone Number Verified",
    snippet: "We verified the phone number ending in 50 for two-factor recovery on your workspace.",
    unread: false,
    messages: [
      {
        id: "msg-sec-1",
        senderName: "Account Security",
        senderEmail: "security@cloudmail.net",
        senderInitials: "AS",
        verified: true,
        sentAt: "Jun 28, 11:12 AM",
        subject: "Backup Phone Number Verified",
        paragraphs: [
          "Hello Rico,",
          "Your backup recovery phone number ending in 50 was verified at 11:12 AM UTC.",
          "If you did not request this change, revoke active sessions immediately from Account Security.",
        ],
      },
    ],
  },
  {
    id: "thread-sent-1",
    folder: "sent",
    senderName: "You -> Maya Lin",
    senderEmail: "maya.lin@acme.io",
    senderInitials: "ML",
    verified: true,
    dateLabel: "Jun 27",
    subject: "Q3 Pricing Page Copy Sign-off",
    snippet: "Sent the updated tier comparison table and removed the annual-only footnote.",
    unread: false,
    messages: [
      {
        id: "msg-sent-1",
        senderName: "You",
        senderEmail: "rico.oktananda1@gmail.com",
        senderInitials: "RO",
        verified: true,
        sentAt: "Jun 27, 5:40 PM",
        subject: "Q3 Pricing Page Copy Sign-off",
        paragraphs: [
          "Hi Maya,",
          "Attached the final pricing table wording. Monthly and annual toggles now show exact per-seat totals without hidden minimums.",
        ],
      },
    ],
  },
  {
    id: "thread-draft-1",
    folder: "drafts",
    senderName: "Draft -> Engineering Lead",
    senderEmail: "dev-leads@acme.io",
    senderInitials: "EL",
    verified: false,
    dateLabel: "Jun 26",
    subject: "Release Checklist for v2.4",
    snippet: "Pending final QA sign-off on mobile navigation and keyboard focus order.",
    unread: false,
    messages: [
      {
        id: "msg-draft-1",
        senderName: "You (Draft)",
        senderEmail: "rico.oktananda1@gmail.com",
        senderInitials: "RO",
        verified: false,
        sentAt: "Draft saved Jun 26",
        subject: "Release Checklist for v2.4",
        paragraphs: [
          "Team,",
          "Two items remain before tagging v2.4: verifying 320px viewport overflow on the inbox drawer and confirming dark-mode contrast on alert badges.",
        ],
      },
    ],
  },
];

function renderRailIcon(icon: EmailRailItem["icon"]) {
  switch (icon) {
    case "assistant":
      return <Sparkles className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "archive":
      return <Archive className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "mail":
      return <Mail className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "folders":
      return <Folder className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "activity":
      return <SlidersHorizontal className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "workflows":
      return <GitBranch className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
    case "docs":
      return <FileText className="h-5 w-5" strokeWidth={2} aria-hidden="true" />;
  }
}

function renderFolderIcon(id: EmailFolderId) {
  switch (id) {
    case "inbox":
      return <Inbox className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "sent":
      return <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "drafts":
      return <FileText className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "favorites":
      return <Star className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "archive":
      return <Archive className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "deleted":
      return <Trash2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "spam":
      return <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "junk":
      return <Folder className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function renderAttachmentIcon(kind: EmailAttachment["kind"]) {
  switch (kind) {
    case "slides":
      return <Presentation className="h-5 w-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />;
    case "document":
      return <FileText className="h-5 w-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />;
    case "spreadsheet":
      return <FileSpreadsheet className="h-5 w-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />;
  }
}

/**
 * Split-pane email client with slim workspace icon rail, animated folder pills,
 * searchable thread list, expandable message thread reader, attachments, and reply/compose drawers.
 */
export function SplitEmailClient({
  title = "Emails",
  totalCountLabel = "14,171 emails",
  lastUpdatedLabel = "Last update 3 days ago",
  defaultFolder = "inbox",
  defaultActiveRailId = "mail",
  folders = DEFAULT_FOLDERS,
  initialThreads = DEFAULT_THREADS,
  className,
  onSendMessage,
  onMoveThread,
}: SplitEmailClientProps) {
  const instanceId = useId();
  const [activeRailId, setActiveRailId] = useState(defaultActiveRailId);
  const [activeFolder, setActiveFolder] = useState<EmailFolderId>(defaultFolder);
  const [threads, setThreads] = useState<EmailThread[]>(initialThreads);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(initialThreads[0]?.id ?? "");
  const [mobileShowReader, setMobileShowReader] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [expandedMessages, setExpandedMessages] = useState<Record<string, boolean>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setActiveFolder(defaultFolder);
  }, [defaultFolder]);

  useEffect(() => {
    setActiveRailId(defaultActiveRailId);
  }, [defaultActiveRailId]);

  const visibleThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((thread) => {
      const matchesFolder =
        activeFolder === "favorites"
          ? Boolean(thread.starred) && thread.folder !== "deleted"
          : thread.folder === activeFolder;
      if (!matchesFolder) return false;
      if (unreadOnly && !thread.unread) return false;
      if (!q) return true;
      return (
        thread.senderName.toLowerCase().includes(q) ||
        thread.senderEmail.toLowerCase().includes(q) ||
        thread.subject.toLowerCase().includes(q) ||
        thread.snippet.toLowerCase().includes(q)
      );
    });
  }, [threads, activeFolder, unreadOnly, searchQuery]);

  const activeThread = useMemo(() => {
    return (
      visibleThreads.find((t) => t.id === selectedThreadId) ??
      visibleThreads[0] ??
      null
    );
  }, [visibleThreads, selectedThreadId]);

  const showToast = (text: string) => {
    setNotice(text);
  };

  const handleSelectThread = (thread: EmailThread) => {
    setSelectedThreadId(thread.id);
    setMobileShowReader(true);
    setShowSummary(false);
    if (thread.unread) {
      setThreads((prev) =>
        prev.map((item) => (item.id === thread.id ? { ...item, unread: false } : item))
      );
    }
  };

  const handleMoveActive = (destination: EmailFolderId, label: string) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id ? { ...item, folder: destination } : item
      )
    );
    onMoveThread?.(activeThread.id, destination);
    setMobileShowReader(false);
    showToast(`Moved "${activeThread.subject}" to ${label}`);
  };

  const handleToggleUnread = () => {
    if (!activeThread) return;
    const nextUnread = !activeThread.unread;
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id ? { ...item, unread: nextUnread } : item
      )
    );
    showToast(nextUnread ? "Marked thread as unread" : "Marked thread as read");
  };

  const handleToggleStar = (threadId: string) => {
    setThreads((prev) =>
      prev.map((item) =>
        item.id === threadId ? { ...item, starred: !item.starred } : item
      )
    );
  };

  const handleToggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyBody.trim()) return;
    const text = replyBody.trim();
    const newMsg: EmailMessage = {
      id: `reply-${Date.now()}`,
      senderName: "You",
      senderEmail: "rico.oktananda1@gmail.com",
      senderInitials: "YO",
      verified: true,
      sentAt: "Just now",
      subject: `Re: ${activeThread.subject}`,
      paragraphs: [text],
    };
    setThreads((prev) =>
      prev.map((item) =>
        item.id === activeThread.id
          ? {
              ...item,
              snippet: text,
              dateLabel: "Now",
              messages: [newMsg, ...item.messages],
            }
          : item
      )
    );
    onSendMessage?.({
      to: activeThread.senderEmail,
      subject: `Re: ${activeThread.subject}`,
      body: text,
      threadId: activeThread.id,
    });
    setReplyBody("");
    setReplyOpen(false);
    showToast(`Reply sent to ${activeThread.senderName}`);
  };

  const handleSendCompose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) return;
    const recipient = composeTo.trim();
    const subject = composeSubject.trim();
    const body = composeBody.trim();
    const newThread: EmailThread = {
      id: `sent-${Date.now()}`,
      folder: "sent",
      senderName: `You -> ${recipient}`,
      senderEmail: recipient,
      senderInitials: recipient.slice(0, 2).toUpperCase(),
      verified: true,
      dateLabel: "Now",
      subject,
      snippet: body,
      unread: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: "You",
          senderEmail: "rico.oktananda1@gmail.com",
          senderInitials: "YO",
          verified: true,
          sentAt: "Just now",
          subject,
          paragraphs: [body],
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    onSendMessage?.({ to: recipient, subject, body });
    setComposeTo("");
    setComposeSubject("");
    setComposeBody("");
    setComposeOpen(false);
    setActiveFolder("sent");
    setSelectedThreadId(newThread.id);
    showToast(`Email sent to ${recipient}`);
  };

  const currentFolderMeta = folders.find((f) => f.id === activeFolder) ?? folders[0];

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Split email client"
        className={cn(
          "relative flex w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Slim left workspace icon rail */}
        <aside
          aria-label="Workspace navigation"
          className="hidden md:flex md:w-16 md:shrink-0 md:flex-col md:items-center md:justify-between md:border-r md:border-border md:bg-muted/30 md:py-4"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-10 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Triangle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>

            <nav aria-label="Mail sections" className="mt-2 flex flex-col items-center gap-1">
              {DEFAULT_RAIL_ITEMS.map((item) => {
                const isActive = item.id === activeRailId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={isActive}
                    onClick={() => setActiveRailId(item.id)}
                    className={cn(
                      "relative flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`email-rail-pill-${instanceId}`}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{renderRailIcon(item.icon)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Connection links"
              onClick={() => showToast("Connected mail sync is active")}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Link2 className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </aside>

        {/* Main email shell */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top metadata header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <Mail className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
              <h2 className="text-base font-semibold leading-normal text-foreground">
                {title}
              </h2>
              <span className="text-sm leading-normal text-muted-foreground">
                · {totalCountLabel}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {notice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground"
                >
                  <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span className="truncate">{notice}</span>
                </span>
              )}
              <span className="text-sm leading-normal text-muted-foreground">
                {lastUpdatedLabel}
              </span>
            </div>
          </header>

          {/* Compose + folder tabs bar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-4 py-3 sm:px-6">
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setComposeOpen(true)}
              className="inline-flex h-10 min-h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <PenSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Compose</span>
            </motion.button>

            <div
              role="tablist"
              aria-label="Email folders"
              className="flex min-w-0 flex-1 flex-wrap items-center gap-1"
            >
              {folders.map((folder) => {
                const isActive = folder.id === activeFolder;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveFolder(folder.id);
                      setMobileShowReader(false);
                    }}
                    className={cn(
                      "relative inline-flex h-8 min-h-8 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`email-folder-pill-${instanceId}`}
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-full border border-border bg-card shadow-sm"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {renderFolderIcon(folder.id)}
                      <span>{folder.label}</span>
                      {folder.countLabel && (
                        <span className="text-sm font-semibold leading-normal text-muted-foreground">
                          {folder.countLabel}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split body: thread list + thread reader */}
          <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-12">
            {/* Thread list pane */}
            <div
              className={cn(
                "min-w-0 flex-col border-b border-border lg:col-span-5 lg:flex lg:border-b-0 lg:border-r xl:col-span-4",
                mobileShowReader ? "hidden lg:flex" : "flex"
              )}
            >
              {/* List filter & search bar */}
              <div className="flex flex-col gap-2 border-b border-border p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Select all visible emails"
                      onClick={() => {
                        if (checkedIds.length === visibleThreads.length) {
                          setCheckedIds([]);
                        } else {
                          setCheckedIds(visibleThreads.map((t) => t.id));
                        }
                      }}
                      className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded border",
                          checkedIds.length > 0 && checkedIds.length === visibleThreads.length
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background"
                        )}
                      >
                        {checkedIds.length > 0 && checkedIds.length === visibleThreads.length && (
                          <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                      </span>
                    </button>
                    <span className="text-base font-semibold leading-normal text-foreground">
                      {currentFolderMeta?.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Filter unread emails"
                    aria-pressed={unreadOnly}
                    onClick={() => setUnreadOnly((v) => !v)}
                    className={cn(
                      "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      unreadOnly
                        ? "border-primary/40 bg-primary/10 text-foreground"
                        : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <ListFilter className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">Unread</span>
                  </button>
                </div>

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
                    placeholder="Search sender or subject..."
                    aria-label="Search email threads"
                    className="min-h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </div>
              </div>

              {/* Scrollable thread rows */}
              <div className="flex flex-col divide-y divide-border">
                {visibleThreads.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <Inbox className="h-6 w-6 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    <p className="text-base font-medium leading-normal text-foreground">
                      No matching emails
                    </p>
                    <p className="text-sm leading-normal text-muted-foreground">
                      Try clearing your search or switching folders.
                    </p>
                  </div>
                ) : (
                  visibleThreads.map((thread) => {
                    const isSelected = activeThread?.id === thread.id;
                    const isChecked = checkedIds.includes(thread.id);
                    return (
                      <div
                        key={thread.id}
                        className={cn(
                          "group relative flex items-start gap-3 p-4 transition-colors",
                          isSelected ? "bg-accent/70" : "hover:bg-muted/40"
                        )}
                      >
                        <button
                          type="button"
                          aria-label={`Select ${thread.senderName}`}
                          onClick={() => handleToggleCheck(thread.id)}
                          className="mt-1 flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
                            {isChecked ? (
                              <Check className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                            ) : (
                              <span>{thread.senderInitials}</span>
                            )}
                            {thread.unread && (
                              <span
                                aria-label="Unread"
                                className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-card bg-primary"
                              />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectThread(thread)}
                          className="min-w-0 flex-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span
                                className={cn(
                                  "truncate text-base leading-normal text-foreground",
                                  thread.unread ? "font-semibold" : "font-medium"
                                )}
                              >
                                {thread.senderName}
                              </span>
                              {thread.verified && (
                                <BadgeCheck
                                  className="h-4 w-4 shrink-0 text-primary"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                            <span className="shrink-0 text-sm leading-normal text-muted-foreground">
                              {thread.dateLabel}
                            </span>
                          </div>

                          <p className="truncate text-sm leading-normal text-muted-foreground">
                            {thread.senderEmail}
                          </p>
                          <p className="mt-1 line-clamp-2 text-sm leading-normal text-muted-foreground">
                            {thread.snippet}
                          </p>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Thread reader pane */}
            <div
              className={cn(
                "min-w-0 flex-col bg-card lg:col-span-7 lg:flex xl:col-span-8",
                mobileShowReader ? "flex" : "hidden lg:flex"
              )}
            >
              {activeThread ? (
                <>
                  {/* Reader action toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2 sm:px-6">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setMobileShowReader(false)}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        aria-label="Toggle thread summary"
                        aria-pressed={showSummary}
                        onClick={() => setShowSummary((v) => !v)}
                        className={cn(
                          "flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          showSummary
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Sparkles className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Archive thread"
                        onClick={() => handleMoveActive("archive", "Archive")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Archive className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Snooze thread"
                        onClick={() => showToast("Thread snoozed until tomorrow 9:00 AM")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Clock className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Delete thread"
                        onClick={() => handleMoveActive("deleted", "Deleted")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label={activeThread.unread ? "Mark as read" : "Mark as unread"}
                        onClick={handleToggleUnread}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <MailOpen className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Move to spam"
                        onClick={() => handleMoveActive("spam", "Spam")}
                        className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <FolderInput className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label={activeThread.starred ? "Remove favorite" : "Add to favorites"}
                        aria-pressed={Boolean(activeThread.starred)}
                        onClick={() => handleToggleStar(activeThread.id)}
                        className={cn(
                          "flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          activeThread.starred
                            ? "text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Star
                          className="h-4 w-4"
                          strokeWidth={2}
                          fill={activeThread.starred ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label="Reply to thread"
                      onClick={() => setReplyOpen((v) => !v)}
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-secondary px-4 text-sm font-medium leading-normal text-secondary-foreground transition-colors hover:bg-secondary/80 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>Reply</span>
                    </button>
                  </div>

                  {/* Optional quick summary banner */}
                  <AnimatePresence initial={false}>
                    {showSummary && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-b border-border bg-muted/40"
                      >
                        <div className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6">
                          <div className="text-sm leading-normal text-foreground">
                            <span className="font-semibold">Thread summary: </span>
                            <span>
                              {activeThread.senderName} requested review before Thursday and attached{" "}
                              {activeThread.messages[0]?.attachments?.length ?? 0} files.
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-label="Close summary"
                            onClick={() => setShowSummary(false)}
                            className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Messages stack */}
                  <div className="flex flex-1 flex-col divide-y divide-border p-4 sm:p-6">
                    {activeThread.messages.map((message, idx) => {
                      const isExpanded = expandedMessages[message.id] ?? idx === 0;
                      return (
                        <article
                          key={message.id}
                          className={cn(idx > 0 ? "pt-6" : "pb-6")}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
                                {message.senderInitials}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-base font-semibold leading-normal text-foreground">
                                    {message.senderName}
                                  </span>
                                  {message.verified && (
                                    <BadgeCheck
                                      className="h-4 w-4 shrink-0 text-primary"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                                <p className="truncate text-sm leading-normal text-muted-foreground">
                                  From: {message.senderEmail}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm leading-normal text-muted-foreground">
                                {message.sentAt}
                              </span>
                              <button
                                type="button"
                                aria-label={isExpanded ? "Collapse message" : "Expand message"}
                                aria-expanded={isExpanded}
                                onClick={() =>
                                  setExpandedMessages((prev) => ({
                                    ...prev,
                                    [message.id]: !isExpanded,
                                  }))
                                }
                                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              >
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 transition-transform",
                                    isExpanded ? "rotate-180" : "rotate-0"
                                  )}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>

                          <h3 className="mt-4 text-xl font-bold leading-normal text-foreground">
                            {message.subject}
                          </h3>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="mt-3 space-y-3"
                              >
                                {message.paragraphs.map((paragraph, pIdx) => (
                                  <p
                                    key={pIdx}
                                    className="text-base leading-normal text-muted-foreground"
                                  >
                                    {paragraph}
                                  </p>
                                ))}

                                {message.attachments && message.attachments.length > 0 && (
                                  <div className="pt-4">
                                    <div className="mb-3 flex flex-wrap items-center gap-2 text-sm leading-normal">
                                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                                        <Paperclip className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                        <span>Attachment</span>
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                        <span>Verified by workspace scan</span>
                                        <ShieldCheck
                                          className="h-4 w-4 text-primary"
                                          strokeWidth={2}
                                          aria-hidden="true"
                                        />
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                      {message.attachments.map((att) => (
                                        <button
                                          key={att.id}
                                          type="button"
                                          onClick={() => showToast(`Downloading ${att.name} (${att.size})`)}
                                          className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3 text-left transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                        >
                                          <div className="flex min-w-0 items-center gap-3">
                                            {renderAttachmentIcon(att.kind)}
                                            <div className="min-w-0">
                                              <p className="truncate text-sm font-medium leading-normal text-foreground">
                                                {att.name}
                                              </p>
                                              <p className="text-sm leading-normal text-muted-foreground">
                                                {att.size}
                                              </p>
                                            </div>
                                          </div>
                                          <Download
                                            className="h-4 w-4 shrink-0 text-muted-foreground"
                                            strokeWidth={2}
                                            aria-hidden="true"
                                          />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </article>
                      );
                    })}

                    {/* Quick reply form */}
                    <AnimatePresence initial={false}>
                      {replyOpen && (
                        <motion.form
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.18 }}
                          onSubmit={handleSendReply}
                          className="mt-4 flex flex-col gap-3 pt-6"
                        >
                          <label
                            htmlFor={`reply-box-${instanceId}`}
                            className="text-sm font-semibold leading-normal text-foreground"
                          >
                            Reply to {activeThread.senderName} ({activeThread.senderEmail})
                          </label>
                          <textarea
                            id={`reply-box-${instanceId}`}
                            rows={3}
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Write your reply..."
                            className="w-full rounded-xl border border-input bg-background p-3 text-base leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          />
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReplyOpen(false)}
                              className="min-h-10 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                              <span>Send reply</span>
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                  <Mail className="h-8 w-8 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                  <p className="text-base font-medium leading-normal text-foreground">
                    Select an email thread
                  </p>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Choose a message from the list to read its full thread and attachments.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compose drawer modal */}
        <AnimatePresence>
          {composeOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end justify-end bg-background/80 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`compose-title-${instanceId}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3
                    id={`compose-title-${instanceId}`}
                    className="text-lg font-semibold leading-normal text-foreground"
                  >
                    New message
                  </h3>
                  <button
                    type="button"
                    aria-label="Close composer"
                    onClick={() => setComposeOpen(false)}
                    className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={handleSendCompose} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor={`compose-to-${instanceId}`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      To
                    </label>
                    <input
                      id={`compose-to-${instanceId}`}
                      type="email"
                      required
                      value={composeTo}
                      onChange={(e) => setComposeTo(e.target.value)}
                      placeholder="name@company.com"
                      className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`compose-subject-${instanceId}`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Subject
                    </label>
                    <input
                      id={`compose-subject-${instanceId}`}
                      type="text"
                      required
                      value={composeSubject}
                      onChange={(e) => setComposeSubject(e.target.value)}
                      placeholder="Quarterly design review"
                      className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`compose-body-${instanceId}`}
                      className="mb-1 block text-sm font-medium leading-normal text-foreground"
                    >
                      Message
                    </label>
                    <textarea
                      id={`compose-body-${instanceId}`}
                      rows={4}
                      required
                      value={composeBody}
                      onChange={(e) => setComposeBody(e.target.value)}
                      placeholder="Write your email..."
                      className="w-full rounded-xl border border-input bg-background p-3 text-base text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setComposeOpen(false)}
                      className="min-h-10 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Send className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>Send email</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
