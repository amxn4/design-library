"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  Circle,
  Clock3,
  CornerDownLeft,
  Inbox,
  Mail,
  MessageSquarePlus,
  Search,
  Sparkles,
  Tag,
  Undo2,
  X,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type SupportStatus = "open" | "pending" | "resolved";
export type SupportPriority = "urgent" | "high" | "normal";
export type SupportAuthor = "customer" | "agent";

export type SupportMessage = {
  id: string;
  author: SupportAuthor;
  body: string;
  time: string;
};

export type SupportCustomer = {
  name: string;
  email: string;
  company?: string;
  plan?: string;
};

export type SupportConversation = {
  id: string;
  subject: string;
  customer: SupportCustomer;
  status: SupportStatus;
  priority: SupportPriority;
  tags: string[];
  unread: boolean;
  updatedAt: string;
  messages: SupportMessage[];
};

export type SupportInboxProps = React.ComponentProps<"div"> & {
  conversations: SupportConversation[];
  title?: string;
  description?: string;
  /** Replies offered by the composer. */
  cannedReplies?: string[];
  onSend?: (conversationId: string, body: string) => void;
  onStatusChange?: (conversationId: string, status: SupportStatus) => void;
};

const STATUS_LABEL: Record<SupportStatus, string> = {
  open: "Open",
  pending: "Pending",
  resolved: "Resolved",
};

const STATUS_STYLE: Record<SupportStatus, string> = {
  open: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  resolved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
};

const PRIORITY_LABEL: Record<SupportPriority, string> = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
};

const PRIORITY_STYLE: Record<SupportPriority, string> = {
  urgent: "text-rose-600 dark:text-rose-300",
  high: "text-amber-600 dark:text-amber-300",
  normal: "text-muted-foreground",
};

const STATUS_ORDER: SupportStatus[] = ["open", "pending", "resolved"];
const PRIORITY_ORDER: SupportPriority[] = ["urgent", "high", "normal"];

function radioKeys<T extends string>(
  event: React.KeyboardEvent,
  options: readonly T[],
  value: T,
  select: (next: T) => void,
) {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
    return;
  }
  event.preventDefault();
  const group = event.currentTarget.closest('[role="radiogroup"]');
  const last = options.length - 1;
  const index = Math.max(0, options.indexOf(value));
  let nextIndex = index;
  if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = last;
  else if (event.key === "ArrowRight" || event.key === "ArrowDown")
    nextIndex = index === last ? 0 : index + 1;
  else nextIndex = index === 0 ? last : index - 1;
  const next = options[nextIndex];
  if (!next) return;
  select(next);
  group?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex]?.focus();
}

const FILTERS: Array<{ id: "all" | SupportStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "pending", label: "Pending" },
  { id: "resolved", label: "Resolved" },
];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function preview(conversation: SupportConversation): string {
  const last = conversation.messages[conversation.messages.length - 1];
  return last ? last.body : "No messages yet.";
}

export function SupportInbox({
  conversations,
  title = "Support inbox",
  description = "Triage requests, keep the context and answer without leaving the queue.",
  cannedReplies = [
    "Thanks for the details — I can reproduce this and I am looking into it now.",
    "I have reset the workspace settings. Could you refresh and try again?",
    "That is fixed on our side. I will keep this open until you confirm.",
  ],
  onSend,
  onStatusChange,
  className,
  ...props
}: SupportInboxProps) {
  const reduce = useHydratedReducedMotion();
  const [threads, setThreads] = React.useState<SupportConversation[]>(conversations);
  const [activeId, setActiveId] = React.useState<string | null>(
    conversations.find((conversation) => conversation.unread)?.id ??
      conversations[0]?.id ??
      null,
  );
  const [filter, setFilter] = React.useState<"all" | SupportStatus>("all");
  const [query, setQuery] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [cannedOpen, setCannedOpen] = React.useState(false);
  const [undo, setUndo] = React.useState<{
    conversationId: string;
    previous: SupportStatus;
    subject: string;
  } | null>(null);
  const [notice, setNotice] = React.useState("");
  const undoTimer = React.useRef<number | null>(null);
  const noticeTimer = React.useRef<number | null>(null);
  const composerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const filterRefs = React.useRef(new Map<string, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const active = threads.find((conversation) => conversation.id === activeId) ?? null;

  const needle = query.trim().toLowerCase();
  const filtered = threads.filter((conversation) => {
    const statusMatch = filter === "all" || conversation.status === filter;
    if (!statusMatch) return false;
    if (!needle) return true;
    return (
      conversation.subject.toLowerCase().includes(needle) ||
      conversation.customer.name.toLowerCase().includes(needle) ||
      conversation.customer.email.toLowerCase().includes(needle) ||
      conversation.tags.some((tag) => tag.toLowerCase().includes(needle)) ||
      preview(conversation).toLowerCase().includes(needle)
    );
  });

  const counts = React.useMemo(() => {
    const base: Record<"all" | SupportStatus, number> = {
      all: threads.length,
      open: 0,
      pending: 0,
      resolved: 0,
    };
    for (const conversation of threads) base[conversation.status] += 1;
    return base;
  }, [threads]);

  const unreadCount = threads.filter((conversation) => conversation.unread).length;

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3600);
  };

  const selectThread = (id: string) => {
    setActiveId(id);
    setCannedOpen(false);
    setThreads((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, unread: false } : conversation,
      ),
    );
  };

  const sendReply = () => {
    if (!active) return;
    const body = draft.trim();
    if (!body) return;
    const message: SupportMessage = {
      id: `${active.id}-agent-${Date.now()}`,
      author: "agent",
      body,
      time: "Just now",
    };
    setThreads((current) =>
      current.map((conversation) =>
        conversation.id === active.id
          ? {
              ...conversation,
              messages: [...conversation.messages, message],
              updatedAt: "Just now",
              unread: false,
            }
          : conversation,
      ),
    );
    setDraft("");
    setCannedOpen(false);
    announce(`Reply sent to ${active.customer.name}.`);
    onSend?.(active.id, body);
  };

  const changeStatus = (status: SupportStatus) => {
    if (!active || active.status === status) return;
    const previous = active.status;
    setThreads((current) =>
      current.map((conversation) =>
        conversation.id === active.id ? { ...conversation, status } : conversation,
      ),
    );
    if (status === "resolved") {
      setUndo({ conversationId: active.id, previous, subject: active.subject });
    } else {
      setUndo(null);
    }
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 5000);
    announce(`${active.subject} marked ${STATUS_LABEL[status].toLowerCase()}.`);
    onStatusChange?.(active.id, status);
  };

  const undoStatus = () => {
    if (!undo) return;
    setThreads((current) =>
      current.map((conversation) =>
        conversation.id === undo.conversationId
          ? { ...conversation, status: undo.previous }
          : conversation,
      ),
    );
    announce(`${undo.subject} restored to ${STATUS_LABEL[undo.previous].toLowerCase()}.`);
    setUndo(null);
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
  };

  const onFilterKey = (event: React.KeyboardEvent, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const last = FILTERS.length - 1;
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else next = index === 0 ? last : index - 1;
    const target = FILTERS[next];
    if (!target) return;
    setFilter(target.id);
    filterRefs.current.get(target.id)?.focus();
  };

  return (
    <div
      data-slot="support-inbox"
      data-unread-count={unreadCount}
      data-active-status={active?.status ?? ""}
      className={cn(
        "flex w-full max-w-6xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Inbox className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 font-medium tabular-nums">
            <span className="size-1.5 rounded-full bg-sky-500" aria-hidden="true" />
            {counts.open} open
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 font-medium tabular-nums">
            <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            {counts.pending} pending
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 font-medium tabular-nums">
            <Mail className="size-3" aria-hidden="true" />
            {unreadCount} unread
          </span>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <section className="flex min-h-[460px] flex-col rounded-xl border border-border bg-background">
          <div className="space-y-2 border-b border-border p-3">
            <label className="relative flex items-center">
              <span className="sr-only">Search conversations</span>
              <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search subject, person or tag"
                className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-8 text-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear conversation search"
                  className="absolute right-1.5 grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              ) : null}
            </label>

            <div role="radiogroup" aria-label="Filter conversations" className="flex flex-wrap gap-1">
              {FILTERS.map((item, index) => {
                const checked = filter === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      if (node) filterRefs.current.set(item.id, node);
                      else filterRefs.current.delete(item.id);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => setFilter(item.id)}
                    onKeyDown={(event) => onFilterKey(event, index)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      checked
                        ? "border-primary/40 bg-primary/10 text-foreground"
                        : "border-transparent bg-muted/60 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                    <span className="tabular-nums opacity-70">{counts[item.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="flex-1 space-y-1 overflow-y-auto p-2" style={{ maxHeight: 420 }}>
            <AnimatePresence initial={false}>
              {filtered.map((conversation) => {
                const isActive = conversation.id === activeId;
                return (
                  <motion.li
                    key={conversation.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                  >
                    <button
                      type="button"
                      onClick={() => selectThread(conversation.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "w-full rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                        isActive
                          ? "border-primary/35 bg-primary/[0.06]"
                          : "border-transparent hover:bg-muted/50",
                      )}
                    >
                      <span className="flex items-start gap-2">
                        <span className="relative mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
                          {initials(conversation.customer.name)}
                          {conversation.unread ? (
                            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary ring-2 ring-background" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold">
                              {conversation.customer.name}
                            </span>
                            <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                              {conversation.updatedAt}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] font-medium text-foreground/90">
                            {conversation.subject}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5">
                            <span className={cn("inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[9px] font-medium", STATUS_STYLE[conversation.status])}>
                              <Circle className="size-1 fill-current" aria-hidden="true" />
                              {STATUS_LABEL[conversation.status]}
                            </span>
                            <span className={cn("inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide", PRIORITY_STYLE[conversation.priority])}>
                              {PRIORITY_LABEL[conversation.priority]}
                            </span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {filtered.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 py-8 text-center">
              <Inbox className="size-4 text-muted-foreground" aria-hidden="true" />
              <p className="text-xs font-medium">No conversations match</p>
              <p className="text-[11px] text-muted-foreground">Try another status or a shorter search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="mt-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear filters
              </button>
            </div>
          ) : null}
        </section>

        <section className="flex min-h-[460px] flex-col rounded-xl border border-border bg-background">
          {active ? (
            <>
              <header className="space-y-2 border-b border-border p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold">{active.subject}</h4>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {active.customer.name}
                      {active.customer.company ? ` · ${active.customer.company}` : ""}
                      {active.customer.plan ? ` · ${active.customer.plan}` : ""}
                    </p>
                  </div>
                  <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium", STATUS_STYLE[active.status])}>
                    <Circle className="size-1.5 fill-current" aria-hidden="true" />
                    {STATUS_LABEL[active.status]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div role="radiogroup" aria-label="Conversation status" className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
                    {STATUS_ORDER.map((status) => (
                      <button
                        key={status}
                        type="button"
                        role="radio"
                        aria-checked={active.status === status}
                        tabIndex={active.status === status ? 0 : -1}
                        onClick={() => changeStatus(status)}
                        onKeyDown={(event) =>
                          radioKeys(event, STATUS_ORDER, active.status, changeStatus)
                        }
                        className={cn(
                          "rounded-md px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active.status === status
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {STATUS_LABEL[status]}
                      </button>
                    ))}
                  </div>

                  <div role="radiogroup" aria-label="Conversation priority" className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5">
                    {PRIORITY_ORDER.map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        role="radio"
                        aria-checked={active.priority === priority}
                        tabIndex={active.priority === priority ? 0 : -1}
                        onKeyDown={(event) =>
                          radioKeys(event, PRIORITY_ORDER, active.priority, (next) =>
                            setThreads((current) =>
                              current.map((conversation) =>
                                conversation.id === active.id
                                  ? { ...conversation, priority: next }
                                  : conversation,
                              ),
                            ),
                          )
                        }
                        onClick={() =>
                          setThreads((current) =>
                            current.map((conversation) =>
                              conversation.id === active.id
                                ? { ...conversation, priority }
                                : conversation,
                            ),
                          )
                        }
                        className={cn(
                          "rounded-md px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active.priority === priority
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {PRIORITY_LABEL[priority]}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {active.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        <Tag className="size-2.5" aria-hidden="true" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto p-3.5" style={{ maxHeight: 280 }}>
                <AnimatePresence initial={false}>
                  {active.messages.map((message) => {
                    const agent = message.author === "agent";
                    return (
                      <motion.div
                        key={message.id}
                        layout={reduce ? false : true}
                        initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                        className={cn("flex", agent ? "justify-end" : "justify-start")}
                      >
                        <div
                          className={cn(
                            "max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-5",
                            agent
                              ? "rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-bl-sm border border-border bg-muted/50 text-foreground",
                          )}
                        >
                          <p className="whitespace-pre-wrap">{message.body}</p>
                          <p className={cn("mt-1 text-[9px] tabular-nums", agent ? "text-primary-foreground/70" : "text-muted-foreground")}>
                            {agent ? "You" : active.customer.name.split(" ")[0]} · {message.time}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div className="relative border-t border-border p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="support-reply" className="text-[11px] font-medium text-muted-foreground">
                    Reply to {active.customer.name}
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setCannedOpen((open) => !open)}
                      aria-expanded={cannedOpen}
                      aria-haspopup="listbox"
                      className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Sparkles className="size-3" aria-hidden="true" />
                      Canned replies
                      <ChevronDown className={cn("size-3 transition-transform", cannedOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                    <AnimatePresence>
                      {cannedOpen ? (
                        <motion.ul
                          role="listbox"
                          aria-label="Canned replies"
                          initial={reduce ? false : { opacity: 0, y: -4, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                          transition={{ duration: reduce ? 0 : 0.16 }}
                          className="absolute right-0 bottom-full z-20 mb-1 w-64 space-y-0.5 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                          onKeyDown={(event) => {
                            if (event.key === "Escape") {
                              event.stopPropagation();
                              setCannedOpen(false);
                            }
                          }}
                        >
                          {cannedReplies.map((reply) => (
                            <li key={reply} role="option" aria-selected={false}>
                              <button
                                type="button"
                                onClick={() => {
                                  setDraft(reply);
                                  setCannedOpen(false);
                                  composerRef.current?.focus();
                                }}
                                className="w-full rounded px-2 py-1.5 text-left text-[11px] leading-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {reply}
                              </button>
                            </li>
                          ))}
                        </motion.ul>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </div>
                <textarea
                  id="support-reply"
                  ref={composerRef}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                      event.preventDefault();
                      sendReply();
                    }
                    if (event.key === "Escape") {
                      setCannedOpen(false);
                      event.currentTarget.blur();
                    }
                  }}
                  placeholder="Write a reply…"
                  rows={2}
                  className="w-full resize-none rounded-lg border border-border bg-background px-2.5 py-2 text-xs leading-5 outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <CornerDownLeft className="size-3" aria-hidden="true" />
                    Ctrl or ⌘ + Enter to send
                  </p>
                  <button
                    type="button"
                    onClick={sendReply}
                    disabled={draft.trim().length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <MessageSquarePlus className="size-3.5" aria-hidden="true" />
                    Send reply
                  </button>
                </div>

                <AnimatePresence>
                  {undo ? (
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                      className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Check className="size-3 text-emerald-500" aria-hidden="true" />
                        Marked resolved
                      </span>
                      <button
                        type="button"
                        onClick={undoStatus}
                        className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Undo2 className="size-3" aria-hidden="true" />
                        Undo
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <Clock3 className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-medium">Pick a conversation</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                The thread, customer context and reply tools appear here.
              </p>
            </div>
          )}
        </section>
      </div>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default SupportInbox;
