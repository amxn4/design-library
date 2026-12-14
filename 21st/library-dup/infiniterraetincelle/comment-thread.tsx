"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bold,
  CheckCircle2,
  ChevronDown,
  Code,
  Heart,
  Italic,
  Lightbulb,
  MessageSquare,
  Pencil,
  PartyPopper,
  Plus,
  Send,
  ThumbsUp,
  Trash2,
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

export type CommentReactionType = "thumbs" | "party" | "insight";

export type CommentReaction = {
  type: CommentReactionType;
  count: number;
};

export type Comment = {
  id: string;
  author: string;
  body: string;
  /** ISO date or date-time string. */
  createdAt: string;
  likes?: number;
  replies?: Comment[];
  /** Small label next to the author, e.g. "Author". */
  badge?: string;
  /** Optional role or team shown under the author name. */
  role?: string;
  /** Optional avatar image; initials are used when omitted. */
  avatarUrl?: string;
  /** Shows a presence dot on the avatar. */
  online?: boolean;
  /** Extra reactions (beyond the heart like) already attached to the comment. */
  reactions?: CommentReaction[];
};

export type CommentSort = "newest" | "oldest" | "top";

export type CommentFilter = "all" | "unanswered" | "mine" | "resolved";

export type CommentThreadVariant = "card" | "glass" | "plain";

export type CommentThreadProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  comments: Comment[];
  /** Thread heading. */
  title?: string;
  /** Optional sentence under the heading. */
  description?: string;
  /** Name used for the composer avatar and new comments. */
  currentUser?: string;
  /** Called after a top-level comment or a reply is posted. */
  onPost?: (body: string, parentId: string | null) => void;
  /** Called after a like is toggled. */
  onLike?: (id: string, liked: boolean) => void;
  /** Called after an extra reaction is toggled. */
  onReact?: (
    id: string,
    reaction: CommentReactionType,
    active: boolean,
  ) => void;
  /** Called when a comment is marked as resolved or cleared. */
  onResolve?: (id: string | null) => void;
  /** Called after the current user edits a comment. */
  onEdit?: (id: string, body: string) => void;
  /** Called after the current user deletes a comment. */
  onDelete?: (id: string) => void;
  /** Replaces the default rich text rendering of a comment body. */
  renderBody?: (comment: Comment) => React.ReactNode;
  /** Visual frame: card, translucent glass or borderless. @default "card" */
  variant?: CommentThreadVariant;
  /** Sort selected on first render. @default "newest" */
  defaultSort?: CommentSort;
  /** Filter selected on first render. @default "all" */
  defaultFilter?: CommentFilter;
  /** Comment ids liked on first render, useful for demos. */
  defaultLikedIds?: string[];
  /** Extra reactions on first render using `commentId:type` keys. */
  defaultReactedIds?: string[];
  /** Comment ids collapsed on first render, useful for demos. */
  defaultCollapsedIds?: string[];
  /** Comment id marked as resolved on first render. */
  defaultResolvedId?: string | null;
  /** Comment id whose reply composer is open on first render. */
  defaultReplyingTo?: string | null;
  /** Text pre-filled in the open reply composer. */
  defaultReplyDraft?: string;
  /** Text pre-filled in the top-level composer. */
  defaultDraft?: string;
  /** Show the filter switcher. @default true */
  showFilter?: boolean;
  /** Show the participant avatar stack in the header. @default true */
  showParticipants?: boolean;
  /** Allow marking a single comment as resolved. @default true */
  allowResolve?: boolean;
  /** Allow editing and deleting comments authored by the current user. @default true */
  allowEdit?: boolean;
  /** Empty state title. */
  emptyLabel?: string;
  /** Empty state hint. */
  emptyHint?: string;
};

const AVATAR_GRADIENTS = [
  "bg-gradient-to-br from-sky-400 to-indigo-500",
  "bg-gradient-to-br from-violet-400 to-fuchsia-500",
  "bg-gradient-to-br from-amber-400 to-orange-500",
  "bg-gradient-to-br from-emerald-400 to-teal-500",
  "bg-gradient-to-br from-rose-400 to-pink-500",
];

const REACTIONS: {
  type: CommentReactionType;
  label: string;
  Icon: typeof ThumbsUp;
  activeClass: string;
}[] = [
  {
    type: "thumbs",
    label: "thumbs up",
    Icon: ThumbsUp,
    activeClass: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  },
  {
    type: "party",
    label: "celebration",
    Icon: PartyPopper,
    activeClass:
      "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  },
  {
    type: "insight",
    label: "insightful",
    Icon: Lightbulb,
    activeClass:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  },
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function gradientFor(value: string): string {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 9973;
  }
  return (
    AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length] ?? AVATAR_GRADIENTS[0]!
  );
}

function Avatar({
  name,
  src,
  online = false,
  size = "size-8",
}: {
  name: string;
  src?: string;
  online?: boolean;
  size?: string;
}) {
  return (
    <span className="relative inline-flex shrink-0 self-start">
      <span
        className={cn(
          "grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white ring-1 ring-black/5 dark:ring-white/10",
          size,
          gradientFor(name),
        )}
        aria-hidden="true"
      >
        {src ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <span className="text-[10px]">{initials(name)}</span>
        )}
      </span>
      {online ? (
        <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-background bg-emerald-500" />
      ) : null}
    </span>
  );
}

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|@[A-Za-z0-9._-]+(?:\s+[A-Z][A-Za-z0-9._-]*)*|https?:\/\/[^\s]+)/g;

function renderRichText(text: string): React.ReactNode {
  return text.split(INLINE_PATTERN).map((part, index) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("@")) {
      return (
        <span
          key={index}
          className="rounded bg-primary/10 px-1 font-medium text-primary"
        >
          {part}
        </span>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="font-medium underline decoration-border underline-offset-2 hover:text-foreground"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

function countAll(comments: Comment[]): number {
  return comments.reduce(
    (total, comment) => total + 1 + countAll(comment.replies ?? []),
    0,
  );
}

function score(comment: Comment): number {
  return (comment.likes ?? 0) + countAll(comment.replies ?? []);
}

function containsComment(list: Comment[], id: string | null): boolean {
  if (!id) return false;
  return list.some(
    (comment) =>
      comment.id === id || containsComment(comment.replies ?? [], id),
  );
}

function findComment(list: Comment[], id: string | null): Comment | null {
  if (!id) return null;
  for (const comment of list) {
    if (comment.id === id) return comment;
    const nested = findComment(comment.replies ?? [], id);
    if (nested) return nested;
  }
  return null;
}

function collectAuthors(list: Comment[], seen = new Map<string, Comment>()) {
  for (const comment of list) {
    if (!seen.has(comment.author)) seen.set(comment.author, comment);
    collectAuthors(comment.replies ?? [], seen);
  }
  return [...seen.values()];
}

function addReply(
  list: Comment[],
  parentId: string,
  reply: Comment,
): Comment[] {
  return list.map((comment) => {
    if (comment.id === parentId) {
      return { ...comment, replies: [...(comment.replies ?? []), reply] };
    }
    if (comment.replies && comment.replies.length > 0) {
      return { ...comment, replies: addReply(comment.replies, parentId, reply) };
    }
    return comment;
  });
}

function updateComment(
  list: Comment[],
  id: string,
  update: (comment: Comment) => Comment,
): Comment[] {
  return list.map((comment) => {
    if (comment.id === id) return update(comment);
    if (comment.replies && comment.replies.length > 0) {
      return { ...comment, replies: updateComment(comment.replies, id, update) };
    }
    return comment;
  });
}

type CommentRemoval = {
  comment: Comment;
  parentId: string | null;
  index: number;
};

function detachComment(
  list: Comment[],
  id: string,
): { list: Comment[]; removal: CommentRemoval | null } {
  for (let index = 0; index < list.length; index += 1) {
    const comment = list[index];
    if (!comment) continue;
    if (comment.id === id) {
      return {
        list: [...list.slice(0, index), ...list.slice(index + 1)],
        removal: { comment, parentId: null, index },
      };
    }
    if (comment.replies && comment.replies.length > 0) {
      const nested = detachComment(comment.replies, id);
      if (nested.removal) {
        const next = [...list];
        next[index] = { ...comment, replies: nested.list };
        return { list: next, removal: { ...nested.removal, parentId: comment.id } };
      }
    }
  }
  return { list, removal: null };
}

function attachComment(list: Comment[], removal: CommentRemoval): Comment[] {
  if (removal.parentId === null) {
    const next = [...list];
    next.splice(removal.index, 0, removal.comment);
    return next;
  }
  return list.map((comment) => {
    if (comment.id === removal.parentId) {
      const replies = [...(comment.replies ?? [])];
      replies.splice(removal.index, 0, removal.comment);
      return { ...comment, replies };
    }
    if (comment.replies && comment.replies.length > 0) {
      return { ...comment, replies: attachComment(comment.replies, removal) };
    }
    return comment;
  });
}

function CommentComposer({
  author,
  value,
  onChange,
  onSubmit,
  onCancel,
  placeholder,
  submitLabel,
  autoFocus = false,
  compact = false,
}: {
  author: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  placeholder: string;
  submitLabel: string;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  const submit = () => {
    if (value.trim().length === 0) return;
    onSubmit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      submit();
      return;
    }
    if (event.key === "Escape" && onCancel) {
      event.preventDefault();
      onCancel();
    }
  };

  const applyFormat = (marker: string) => {
    const field = textareaRef.current;
    const start = field?.selectionStart ?? value.length;
    const end = field?.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || "text";
    const next = `${value.slice(0, start)}${marker}${selected}${marker}${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(
        start + marker.length,
        start + marker.length + selected.length,
      );
    });
  };

  return (
    <div className="flex gap-2.5">
      <Avatar name={author} size="size-8" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <label className="flex flex-col">
          <span className="sr-only">{placeholder}</span>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={compact ? 2 : 2}
            className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm leading-5 outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </label>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => applyFormat("**")}
              aria-label="Bold"
              title="Bold"
              className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Bold className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("*")}
              aria-label="Italic"
              title="Italic"
              className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Italic className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("`")}
              aria-label="Inline code"
              title="Inline code"
              className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Code className="size-3.5" aria-hidden="true" />
            </button>
            <span className="ml-1 hidden text-[10px] text-muted-foreground sm:inline">
              Ctrl or ⌘ + Enter to send
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {value.length > 0 ? (
              <span className="text-[10px] tabular-nums text-muted-foreground">
                {value.length}
              </span>
            ) : null}
            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
                Cancel
              </button>
            ) : null}
            <button
              type="button"
              onClick={submit}
              disabled={value.trim().length === 0}
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Send className="size-3" aria-hidden="true" />
              {submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

type SharedThreadState = {
  liked: Set<string>;
  reacted: Set<string>;
  reactionMenu: string | null;
  collapsed: Set<string>;
  replyingTo: string | null;
  replyDraft: string;
  editingId: string | null;
  editDraft: string;
  editedIds: Set<string>;
  resolvedId: string | null;
  reduce: boolean;
  dateFormatter: Intl.DateTimeFormat;
  currentUser: string;
  allowResolve: boolean;
  allowEdit: boolean;
  renderBody?: (comment: Comment) => React.ReactNode;
  onToggleLike: (id: string) => void;
  onToggleReaction: (id: string, reaction: CommentReactionType) => void;
  onOpenReactionMenu: (id: string | null) => void;
  onToggleCollapse: (id: string) => void;
  onStartReply: (id: string) => void;
  onCancelReply: () => void;
  onReplyDraft: (value: string) => void;
  onSubmitReply: (parentId: string) => void;
  onToggleResolve: (id: string) => void;
  onStartEdit: (comment: Comment) => void;
  onEditDraft: (value: string) => void;
  onSubmitEdit: (id: string) => void;
  onCancelEdit: () => void;
  onDelete: (comment: Comment) => void;
};

function CommentNode({
  comment,
  shared,
}: {
  comment: Comment;
  shared: SharedThreadState;
}) {
  const replies = comment.replies ?? [];
  const isCollapsed = shared.collapsed.has(comment.id);
  const isLiked = shared.liked.has(comment.id);
  const likeCount = (comment.likes ?? 0) + (isLiked ? 1 : 0);
  const replying = shared.replyingTo === comment.id;
  const editing = shared.editingId === comment.id;
  const isResolved = shared.resolvedId === comment.id;
  const canManage = shared.allowEdit && comment.author === shared.currentUser;
  const menuOpen = shared.reactionMenu === comment.id;

  const reactions = REACTIONS.map((reaction) => {
    const base =
      comment.reactions?.find((entry) => entry.type === reaction.type)?.count ??
      0;
    const active = shared.reacted.has(`${comment.id}:${reaction.type}`);
    return { ...reaction, active, count: base + (active ? 1 : 0) };
  });

  return (
    <motion.li
      layout={shared.reduce ? false : true}
      initial={shared.reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        shared.reduce
          ? { opacity: 0 }
          : { opacity: 0, y: -6, transition: { duration: 0.16 } }
      }
      transition={{ duration: shared.reduce ? 0 : 0.28, ease: EASE }}
      className={cn("flex flex-col gap-2", menuOpen && "relative z-20")}
      data-comment-id={comment.id}
      data-resolved={isResolved ? "true" : "false"}
    >
      <div
        className={cn(
          "flex gap-3",
          isResolved &&
            "rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-3 shadow-[0_1px_2px_rgba(16,185,129,0.06)] dark:bg-emerald-500/[0.08]",
        )}
      >
        <Avatar
          name={comment.author}
          src={comment.avatarUrl}
          online={comment.online}
          size="size-8"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span className="text-sm font-semibold">{comment.author}</span>
            {comment.badge ? (
              <span className="rounded-full bg-primary/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-primary">
                {comment.badge}
              </span>
            ) : null}
            {comment.role ? (
              <span className="text-xs text-muted-foreground">
                {comment.role}
              </span>
            ) : null}
            <time
              dateTime={comment.createdAt}
              className="text-xs text-muted-foreground"
            >
              {shared.dateFormatter.format(new Date(comment.createdAt))}
            </time>
            {shared.editedIds.has(comment.id) ? (
              <span className="text-[10px] italic text-muted-foreground">
                Edited
              </span>
            ) : null}
            {isResolved ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-px text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-2.5" aria-hidden="true" />
                Resolved
              </span>
            ) : null}
          </div>

          {editing ? (
            <div className="mt-2">
              <CommentComposer
                author={shared.currentUser}
                value={shared.editDraft}
                onChange={shared.onEditDraft}
                onSubmit={() => shared.onSubmitEdit(comment.id)}
                onCancel={shared.onCancelEdit}
                placeholder="Edit your comment…"
                submitLabel="Save"
                autoFocus
                compact
              />
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-foreground/90">
              {shared.renderBody
                ? shared.renderBody(comment)
                : renderRichText(comment.body)}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => shared.onToggleLike(comment.id)}
              aria-pressed={isLiked}
              aria-label={
                isLiked
                  ? `Remove like from ${comment.author}`
                  : `Like the comment by ${comment.author}`
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isLiked
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <motion.span
                key={isLiked ? "on" : "off"}
                initial={shared.reduce ? false : { scale: isLiked ? 0.6 : 1 }}
                animate={{ scale: 1 }}
                transition={
                  shared.reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 520, damping: 18 }
                }
              >
                <Heart
                  className="size-3.5"
                  fill={isLiked ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              </motion.span>
              {likeCount > 0 ? (
                <span className="tabular-nums">{likeCount}</span>
              ) : (
                <span>Like</span>
              )}
            </button>

            {reactions.map((reaction) =>
              reaction.count > 0 || reaction.active ? (
                <button
                  key={reaction.type}
                  type="button"
                  onClick={() =>
                    shared.onToggleReaction(comment.id, reaction.type)
                  }
                  aria-pressed={reaction.active}
                  aria-label={`React with ${reaction.label} to the comment by ${comment.author}`}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    reaction.active
                      ? reaction.activeClass
                      : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <reaction.Icon className="size-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{reaction.count}</span>
                </button>
              ) : null,
            )}

            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() =>
                  shared.onOpenReactionMenu(menuOpen ? null : comment.id)
                }
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={`Add a reaction to the comment by ${comment.author}`}
                className="grid size-6 place-items-center rounded-full border border-dashed border-border text-muted-foreground transition-colors hover:border-solid hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </button>
              <AnimatePresence>
                {menuOpen ? (
                  <motion.div
                    key="reaction-menu"
                    role="menu"
                    aria-label={`React to ${comment.author}`}
                    initial={shared.reduce ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shared.reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    transition={{ duration: shared.reduce ? 0 : 0.16 }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.stopPropagation();
                        shared.onOpenReactionMenu(null);
                      }
                    }}
                    className="absolute left-0 top-full z-30 mt-1 flex items-center gap-0.5 rounded-full border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                  >
                    {REACTIONS.map((reaction) => {
                      const active = shared.reacted.has(
                        `${comment.id}:${reaction.type}`,
                      );
                      return (
                        <button
                          key={reaction.type}
                          type="button"
                          role="menuitemcheckbox"
                          aria-checked={active}
                          aria-label={reaction.label}
                          onClick={() => {
                            shared.onToggleReaction(comment.id, reaction.type);
                            shared.onOpenReactionMenu(null);
                          }}
                          className={cn(
                            "grid size-7 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? reaction.activeClass
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <reaction.Icon className="size-4" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() =>
                replying
                  ? shared.onCancelReply()
                  : shared.onStartReply(comment.id)
              }
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageSquare className="size-3.5" aria-hidden="true" />
              Reply
            </button>

            {shared.allowResolve ? (
              <button
                type="button"
                onClick={() => shared.onToggleResolve(comment.id)}
                aria-pressed={isResolved}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isResolved
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                {isResolved ? "Resolved" : "Resolve"}
              </button>
            ) : null}

            {canManage ? (
              <>
                <button
                  type="button"
                  onClick={() => shared.onStartEdit(comment)}
                  aria-label={`Edit comment by ${comment.author}`}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => shared.onDelete(comment)}
                  aria-label={`Delete comment by ${comment.author}`}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
              </>
            ) : null}

            {replies.length > 0 ? (
              <button
                type="button"
                onClick={() => shared.onToggleCollapse(comment.id)}
                aria-expanded={!isCollapsed}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <motion.span
                  animate={{ rotate: isCollapsed ? -90 : 0 }}
                  transition={
                    shared.reduce
                      ? { duration: 0 }
                      : { duration: 0.18, ease: EASE }
                  }
                >
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </motion.span>
                {isCollapsed
                  ? `Show ${replies.length} ${replies.length === 1 ? "reply" : "replies"}`
                  : `Hide ${replies.length} ${replies.length === 1 ? "reply" : "replies"}`}
              </button>
            ) : null}
          </div>

          <AnimatePresence initial={false}>
            {replying ? (
              <motion.div
                key="reply-composer"
                initial={shared.reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={shared.reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: shared.reduce ? 0 : 0.24, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="pt-2">
                  <CommentComposer
                    author={shared.currentUser}
                    value={shared.replyDraft}
                    onChange={shared.onReplyDraft}
                    onSubmit={() => shared.onSubmitReply(comment.id)}
                    onCancel={shared.onCancelReply}
                    placeholder={`Reply to ${comment.author}`}
                    submitLabel="Reply"
                    autoFocus
                    compact
                  />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {replies.length > 0 && !isCollapsed ? (
        <div className="ml-4 border-l border-border/70 pl-3 sm:ml-11 sm:pl-4">
          <ul className="flex flex-col gap-3 pt-1">
            <AnimatePresence initial={false}>
              {replies.map((reply) => (
                <CommentNode key={reply.id} comment={reply} shared={shared} />
              ))}
            </AnimatePresence>
          </ul>
        </div>
      ) : null}
    </motion.li>
  );
}

const SORTS: { id: CommentSort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "top", label: "Top" },
];

const FILTERS: { id: CommentFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unanswered", label: "Unanswered" },
  { id: "mine", label: "Mine" },
  { id: "resolved", label: "Resolved" },
];

const EMPTY_COPY: Record<
  CommentFilter,
  { label: string; hint: string }
> = {
  all: {
    label: "No comments yet",
    hint: "Start the conversation with a question or a decision.",
  },
  unanswered: {
    label: "Everything has an answer",
    hint: "Switch back to All to read the full discussion.",
  },
  mine: {
    label: "No comments from you",
    hint: "Add a note to join the conversation.",
  },
  resolved: {
    label: "Nothing resolved yet",
    hint: "Mark the comment that settled the discussion.",
  },
};

/**
 * A complete discussion panel with a composer, nested replies, collapsible
 * branches, likes plus extra reactions, keyboard-friendly sort and filter
 * switches, a highlighted resolved answer, participant stack, inline editing
 * and undoable deletion. Bodies support lightweight **bold**, *italic*, inline
 * `code`, @mentions and links. Reply and edit composers include a formatting
 * toolbar and support Ctrl or Command plus Enter to send and Escape to cancel.
 *
 * @requires react, motion/react, lucide-react
 */
export function CommentThread({
  comments,
  title = "Discussion",
  description,
  currentUser = "You",
  onPost,
  onLike,
  onReact,
  onResolve,
  onEdit,
  onDelete,
  renderBody,
  variant = "card",
  defaultSort = "newest",
  defaultFilter = "all",
  defaultLikedIds = [],
  defaultReactedIds = [],
  defaultCollapsedIds = [],
  defaultResolvedId = null,
  defaultReplyingTo = null,
  defaultReplyDraft = "",
  defaultDraft = "",
  showFilter = true,
  showParticipants = true,
  allowResolve = true,
  allowEdit = true,
  emptyLabel,
  emptyHint,
  className,
  ...props
}: CommentThreadProps) {
  const reduce = useHydratedReducedMotion();
  const [thread, setThread] = React.useState<Comment[]>(comments);
  const [draft, setDraft] = React.useState(defaultDraft);
  const [replyDraft, setReplyDraft] = React.useState(defaultReplyDraft);
  const [replyingTo, setReplyingTo] = React.useState<string | null>(
    defaultReplyingTo,
  );
  const [editDraft, setEditDraft] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [liked, setLiked] = React.useState<Set<string>>(
    () => new Set(defaultLikedIds),
  );
  const [reacted, setReacted] = React.useState<Set<string>>(
    () => new Set(defaultReactedIds),
  );
  const [reactionMenu, setReactionMenu] = React.useState<string | null>(null);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(
    () => new Set(defaultCollapsedIds),
  );
  const [editedIds, setEditedIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [resolvedId, setResolvedId] = React.useState<string | null>(
    defaultResolvedId,
  );
  const [sort, setSort] = React.useState<CommentSort>(defaultSort);
  const [filter, setFilter] = React.useState<CommentFilter>(defaultFilter);
  const [announcement, setAnnouncement] = React.useState("");
  const [removal, setRemoval] = React.useState<{
    entry: CommentRemoval;
    wasResolved: string | null;
  } | null>(null);
  const sortRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const filterRefs = React.useRef(new Map<string, HTMLButtonElement>());

  React.useEffect(() => {
    setThread(comments);
  }, [comments]);

  const dateFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [],
  );

  const filterCounts = React.useMemo<Record<CommentFilter, number>>(
    () => ({
      all: countAll(thread),
      unanswered: thread.filter(
        (comment) => (comment.replies?.length ?? 0) === 0,
      ).length,
      mine: thread.filter((comment) => comment.author === currentUser).length,
      resolved: containsComment(thread, resolvedId) ? 1 : 0,
    }),
    [thread, currentUser, resolvedId],
  );

  const visible = React.useMemo(() => {
    const list = thread.filter((comment) => {
      if (filter === "unanswered") return (comment.replies?.length ?? 0) === 0;
      if (filter === "mine") return comment.author === currentUser;
      if (filter === "resolved") return containsComment([comment], resolvedId);
      return true;
    });
    const time = (comment: Comment) => new Date(comment.createdAt).getTime();
    if (sort === "top") {
      list.sort(
        (left, right) => score(right) - score(left) || time(right) - time(left),
      );
    } else if (sort === "newest") {
      list.sort((left, right) => time(right) - time(left));
    } else {
      list.sort((left, right) => time(left) - time(right));
    }
    return list;
  }, [thread, sort, filter, currentUser, resolvedId]);

  const total = countAll(thread);
  const resolvedComment = React.useMemo(
    () => findComment(thread, resolvedId),
    [thread, resolvedId],
  );
  const participants = React.useMemo(() => collectAuthors(thread), [thread]);

  const toggleLike = (id: string) => {
    const nextLiked = !liked.has(id);
    setLiked((current) => {
      const next = new Set(current);
      if (nextLiked) next.add(id);
      else next.delete(id);
      return next;
    });
    onLike?.(id, nextLiked);
  };

  const toggleReaction = (id: string, reaction: CommentReactionType) => {
    const key = `${id}:${reaction}`;
    const nextActive = !reacted.has(key);
    setReacted((current) => {
      const next = new Set(current);
      if (nextActive) next.add(key);
      else next.delete(key);
      return next;
    });
    onReact?.(id, reaction, nextActive);
    setAnnouncement(nextActive ? "Reaction added." : "Reaction removed.");
  };

  React.useEffect(() => {
    if (!reactionMenu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setReactionMenu(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [reactionMenu]);

  const toggleCollapse = (id: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const startReply = (id: string) => {
    setReplyingTo(id);
    setReplyDraft("");
    setEditingId(null);
    setCollapsed((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  };

  const postTopLevel = () => {
    const body = draft.trim();
    if (body.length === 0) return;
    const comment: Comment = {
      id: `comment-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      author: currentUser,
      body,
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: [],
    };
    setThread((current) => [comment, ...current]);
    setDraft("");
    setFilter("all");
    setRemoval(null);
    onPost?.(body, null);
    setAnnouncement("Comment posted.");
  };

  const submitReply = (parentId: string) => {
    const body = replyDraft.trim();
    if (body.length === 0) return;
    const reply: Comment = {
      id: `reply-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      author: currentUser,
      body,
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: [],
    };
    setThread((current) => addReply(current, parentId, reply));
    setReplyDraft("");
    setReplyingTo(null);
    setRemoval(null);
    onPost?.(body, parentId);
    setAnnouncement("Reply posted.");
  };

  const toggleResolve = (id: string) => {
    const next = resolvedId === id ? null : id;
    setResolvedId(next);
    onResolve?.(next);
    setAnnouncement(
      next ? "Comment marked as resolved." : "Resolution cleared.",
    );
  };

  const startEdit = (comment: Comment) => {
    setEditingId(comment.id);
    setEditDraft(comment.body);
    setReplyingTo(null);
  };

  const submitEdit = (id: string) => {
    const body = editDraft.trim();
    if (body.length === 0) return;
    setThread((current) =>
      updateComment(current, id, (comment) => ({ ...comment, body })),
    );
    setEditedIds((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });
    setEditingId(null);
    setEditDraft("");
    setRemoval(null);
    onEdit?.(id, body);
    setAnnouncement("Comment updated.");
  };

  const deleteComment = (comment: Comment) => {
    const result = detachComment(thread, comment.id);
    if (!result.removal) return;
    const wasResolved = containsComment([comment], resolvedId)
      ? resolvedId
      : null;
    if (wasResolved) {
      setResolvedId(null);
      onResolve?.(null);
    }
    if (replyingTo === comment.id) setReplyingTo(null);
    if (editingId === comment.id) setEditingId(null);
    setThread(result.list);
    setRemoval({ entry: result.removal, wasResolved });
    onDelete?.(comment.id);
    setAnnouncement("Comment deleted. Undo is available.");
  };

  const undoDelete = () => {
    if (!removal) return;
    setThread((current) => attachComment(current, removal.entry));
    if (removal.wasResolved) {
      setResolvedId(removal.wasResolved);
      onResolve?.(removal.wasResolved);
    }
    setRemoval(null);
    setAnnouncement("Comment restored.");
  };

  const handleSortKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: CommentSort,
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const index = SORTS.findIndex((entry) => entry.id === id);
    const offset =
      event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = SORTS[(index + offset + SORTS.length) % SORTS.length];
    if (next) {
      setSort(next.id);
      sortRefs.current.get(next.id)?.focus();
    }
  };

  const handleFilterKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: CommentFilter,
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const index = FILTERS.findIndex((entry) => entry.id === id);
    const offset =
      event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = FILTERS[(index + offset + FILTERS.length) % FILTERS.length];
    if (next) {
      setFilter(next.id);
      filterRefs.current.get(next.id)?.focus();
    }
  };

  const shared: SharedThreadState = {
    liked,
    reacted,
    reactionMenu,
    collapsed,
    replyingTo,
    replyDraft,
    editingId,
    editDraft,
    editedIds,
    resolvedId,
    reduce,
    dateFormatter,
    currentUser,
    allowResolve,
    allowEdit,
    renderBody,
    onToggleLike: toggleLike,
    onToggleReaction: toggleReaction,
    onOpenReactionMenu: setReactionMenu,
    onToggleCollapse: toggleCollapse,
    onStartReply: startReply,
    onCancelReply: () => {
      setReplyingTo(null);
      setReplyDraft("");
    },
    onReplyDraft: setReplyDraft,
    onSubmitReply: submitReply,
    onToggleResolve: toggleResolve,
    onStartEdit: startEdit,
    onEditDraft: setEditDraft,
    onSubmitEdit: submitEdit,
    onCancelEdit: () => {
      setEditingId(null);
      setEditDraft("");
    },
    onDelete: deleteComment,
  };

  const frame =
    variant === "plain"
      ? "text-foreground"
      : variant === "glass"
        ? "rounded-2xl border border-border/60 bg-card/60 p-4 text-card-foreground shadow-sm backdrop-blur sm:p-6"
        : "rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6";

  const empty = EMPTY_COPY[filter];
  const visibleEmpty = {
    label: emptyLabel ?? empty.label,
    hint: emptyHint ?? empty.hint,
  };

  return (
    <div
      data-slot="comment-thread"
      data-variant={variant}
      data-sort={sort}
      data-filter={filter}
      data-resolved={resolvedId ?? ""}
      className={cn(
        "flex w-full max-w-2xl flex-col gap-4",
        frame,
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {showParticipants && participants.length > 0 ? (
            <div className="flex shrink-0 items-center -space-x-2">
              {participants.slice(0, 3).map((participant) => (
                <span
                  key={participant.author}
                  className="rounded-full ring-2 ring-background"
                >
                  <Avatar
                    name={participant.author}
                    src={participant.avatarUrl}
                    size="size-7"
                  />
                </span>
              ))}
              {participants.length > 3 ? (
                <span className="grid size-7 place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground ring-2 ring-background">
                  +{participants.length - 3}
                </span>
              ) : null}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">
              {title}
            </h3>
            {description ? (
              <p className="text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              {total} {total === 1 ? "comment" : "comments"} ·{" "}
              {participants.length}{" "}
              {participants.length === 1 ? "participant" : "participants"}
              {resolvedComment
                ? ` · resolved by ${resolvedComment.author}`
                : null}
            </p>
          </div>
        </div>
        <div
          role="radiogroup"
          aria-label="Sort comments"
          className="inline-flex shrink-0 self-start rounded-lg bg-muted p-0.5"
        >
          {SORTS.map((option) => {
            const selected = sort === option.id;
            return (
              <button
                key={option.id}
                ref={(element) => {
                  if (element) sortRefs.current.set(option.id, element);
                  else sortRefs.current.delete(option.id);
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setSort(option.id)}
                onKeyDown={(event) => handleSortKeyDown(event, option.id)}
                className={cn(
                  "relative rounded-md px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-muted",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="comment-sort-pill"
                    className="absolute inset-0 rounded-md bg-background shadow-sm"
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                  />
                ) : null}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {showFilter ? (
        <div
          role="radiogroup"
          aria-label="Filter comments"
          className="flex flex-wrap items-center gap-1"
        >
          {FILTERS.map((option) => {
            const selected = filter === option.id;
            const count = filterCounts[option.id];
            return (
              <button
                key={option.id}
                ref={(element) => {
                  if (element) filterRefs.current.set(option.id, element);
                  else filterRefs.current.delete(option.id);
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                aria-label={`${option.label} comments, ${count}`}
                onClick={() => setFilter(option.id)}
                onKeyDown={(event) => handleFilterKeyDown(event, option.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-border hover:text-foreground",
                )}
              >
                {option.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] tabular-nums",
                    selected
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="rounded-xl border border-border bg-background p-3">
        <CommentComposer
          author={currentUser}
          value={draft}
          onChange={setDraft}
          onSubmit={postTopLevel}
          placeholder="Add to the discussion…"
          submitLabel="Post comment"
        />
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-10 text-center">
          <MessageSquare
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">{visibleEmpty.label}</p>
          <p className="text-xs text-muted-foreground">{visibleEmpty.hint}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {visible.map((comment) => (
              <CommentNode key={comment.id} comment={comment} shared={shared} />
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AnimatePresence initial={false}>
        {removal ? (
          <motion.div
            key="undo-delete"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs"
          >
            <span className="text-muted-foreground">Comment deleted.</span>
            <button
              type="button"
              onClick={undoDelete}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default CommentThread;
