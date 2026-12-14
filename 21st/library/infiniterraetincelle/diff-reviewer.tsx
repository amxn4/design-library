"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, FileCode2, FileDiff, MessageSquarePlus, Send, Trash2, X } from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? reduce : false;
}

export type DiffLine = {
  id: string;
  /** Whether the line is unchanged, added or removed. */
  type: "context" | "add" | "remove";
  /** Old line number, null for added lines. */
  oldNumber: number | null;
  /** New line number, null for removed lines. */
  newNumber: number | null;
  /** Raw line content without the diff prefix. */
  content: string;
};

export type DiffFile = {
  id: string;
  /** Full path shown in the file list and diff header. */
  path: string;
  /** Change status of the file. */
  status: "modified" | "added" | "deleted";
  /** Diff lines in display order. */
  lines: DiffLine[];
};

export type DiffComment = {
  id: string;
  fileId: string;
  lineId: string;
  text: string;
};

export type DiffReviewerProps = React.ComponentProps<"div"> & {
  /** Changed files with their diff lines. */
  files: DiffFile[];
  /** Heading. @default "Review changes" */
  title?: string;
  /** Name shown on comments. @default "You" */
  author?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called with the final decision. */
  onDecision?: (decision: "approved" | "changes") => void;
};

/**
 * A code diff reviewer with a changed-file sidebar, review progress,
 * line-level comments and an inline composer, plus approve and
 * request-changes decisions.
 *
 * @requires react, motion/react, lucide-react
 */
export function DiffReviewer({
  files,
  title = "Review changes",
  author = "You",
  description,
  onDecision,
  className,
  ...props
}: DiffReviewerProps) {
  const reduce = useHydratedReducedMotion();
  const [activeId, setActiveId] = React.useState(files[0]?.id ?? "");
  const [comments, setComments] = React.useState<DiffComment[]>([]);
  const [selectedLine, setSelectedLine] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const [decision, setDecision] = React.useState<"pending" | "approved" | "changes">("pending");
  const [announcement, setAnnouncement] = React.useState("");
  const composerRef = React.useRef<HTMLTextAreaElement>(null);

  const active = files.find((file) => file.id === activeId) ?? files[0];
  const totals = files.reduce(
    (sum, file) => {
      for (const line of file.lines) {
        if (line.type === "add") sum.add += 1;
        else if (line.type === "remove") sum.remove += 1;
      }
      return sum;
    },
    { add: 0, remove: 0 },
  );

  React.useEffect(() => {
    if (selectedLine) composerRef.current?.focus();
  }, [selectedLine]);

  const addComment = () => {
    if (!selectedLine || !active || draft.trim().length === 0) return;
    setComments((current) => [
      ...current,
      { id: `c-${Date.now()}`, fileId: active.id, lineId: selectedLine, text: draft.trim() },
    ]);
    setAnnouncement("Comment added to the line.");
    setDraft("");
    setSelectedLine(null);
  };

  const decide = (next: "approved" | "changes") => {
    setDecision(next);
    setAnnouncement(next === "approved" ? "Changes approved." : "Changes requested from the author.");
    onDecision?.(next);
  };

  return (
    <div
      data-slot="diff-reviewer"
      data-decision={decision}
      data-comments={comments.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <FileDiff className="size-4" aria-hidden="true" />
            </span>
            <h2 className="min-w-0 text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          {decision !== "pending" ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                decision === "approved"
                  ? "bg-primary/10 text-primary"
                  : "bg-destructive/10 text-destructive",
              )}
            >
              {decision === "approved" ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <X className="size-3.5" aria-hidden="true" />
              )}
              {decision === "approved" ? "Approved" : "Changes requested"}
            </span>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground sm:pl-12">
          {files.length} files · <span className="text-primary">+{totals.add}</span>{" "}
          <span className="text-destructive">−{totals.remove}</span> · {comments.length} comment
          {comments.length === 1 ? "" : "s"}
        </p>
        {description ? (
          <p className="text-sm leading-5 text-muted-foreground sm:pl-12">{description}</p>
        ) : null}
      </header>
      <div className="grid min-h-80 gap-3 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col gap-1">
          <h3 className="px-1 text-xs font-medium text-muted-foreground">Changed files</h3>
          <div className="flex flex-wrap gap-1.5 lg:flex-col">
          {files.map((file) => {
            const additions = file.lines.filter((line) => line.type === "add").length;
            const removals = file.lines.filter((line) => line.type === "remove").length;
            const count = comments.filter((comment) => comment.fileId === file.id).length;
            return (
              <button
                key={file.id}
                type="button"
                aria-pressed={activeId === file.id}
                onClick={() => {
                  setActiveId(file.id);
                  setSelectedLine(null);
                  setDraft("");
                }}
                className={cn(
                  "flex w-[9.5rem] shrink-0 flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-auto lg:shrink",
                  activeId === file.id
                    ? "border-primary/40 bg-primary/5"
                    : "border-transparent hover:bg-muted/60",
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <FileCode2 className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{file.path.split("/").at(-1)}</span>
                  <span className="ml-auto flex items-center gap-1">
                    {count > 0 ? (
                      <span className="rounded-full bg-primary/10 px-1 text-xs font-semibold text-primary">
                        {count}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="truncate text-xs text-muted-foreground">{file.path}</span>
                <span className="flex gap-1.5 text-xs">
                  <span className="text-primary">+{additions}</span>
                  <span className="text-destructive">−{removals}</span>
                  <span className="ml-auto capitalize text-muted-foreground">{file.status}</span>
                </span>
              </button>
            );
          })}
          </div>
        </aside>
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border">
          <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-2.5 py-1.5">
            <span className="truncate font-mono text-xs">{active?.path}</span>
            <span className="shrink-0 rounded-full bg-background px-1.5 py-0.5 text-xs capitalize text-muted-foreground">
              {active?.status}
            </span>
          </div>

          <div className="max-h-[26rem] overflow-auto">
            {active?.lines.map((line) => {
              const lineComments = comments.filter(
                (comment) => comment.fileId === active.id && comment.lineId === line.id,
              );
              const selected = selectedLine === line.id;
              const lineNumber = line.newNumber ?? line.oldNumber ?? "?";
              return (
                <div key={line.id} className="border-b last:border-b-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLine(selected ? null : line.id);
                      setDraft("");
                    }}
                    aria-label={`Comment on line ${lineNumber}`}
                    aria-pressed={selected}
                    className={cn(
                      "group grid w-full grid-cols-[1.5rem_1.5rem_minmax(0,1fr)] items-start gap-1 px-1 py-0.5 text-left font-mono text-[11px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[2rem_2rem_minmax(0,1fr)] sm:text-xs",
                      line.type === "add" && "bg-primary/[0.06] hover:bg-primary/10",
                      line.type === "remove" && "bg-destructive/[0.06] hover:bg-destructive/10",
                      line.type === "context" && "hover:bg-muted/60",
                      selected && "ring-1 ring-inset ring-primary/50",
                    )}
                  >
                    <span className="select-none text-right text-muted-foreground">{line.oldNumber ?? ""}</span>
                    <span className="select-none text-right text-muted-foreground">{line.newNumber ?? ""}</span>
                    <span className="flex min-w-0 items-start gap-1">
                      <span
                        className={cn(
                          "w-2 shrink-0 select-none",
                          line.type === "add" && "text-primary",
                          line.type === "remove" && "text-destructive",
                        )}
                      >
                        {line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}
                      </span>
                      <span className="whitespace-pre-wrap break-words">{line.content || " "}</span>
                      {lineComments.length > 0 ? (
                        <span className="ml-auto mr-1 flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-1 text-xs font-semibold text-primary">
                          <MessageSquarePlus className="size-2" aria-hidden="true" />
                          {lineComments.length}
                        </span>
                      ) : (
                        <span className="ml-auto mr-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-100">
                          <MessageSquarePlus className="size-2.5 text-muted-foreground" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {lineComments.map((comment) => (
                      <motion.div
                        key={comment.id}
                        initial={reduce ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mx-2 my-1 ml-10 flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 px-2 py-1">
                          <MessageSquarePlus className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="text-xs font-semibold text-primary">{author}</span>
                            <span className="text-xs leading-5">{comment.text}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setComments((current) => current.filter((entry) => entry.id !== comment.id))
                            }
                            aria-label="Delete comment"
                            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="size-3" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                    {selected ? (
                      <motion.div
                        key="composer"
                        initial={reduce ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mx-2 my-1 ml-10 flex flex-col gap-1.5 rounded-md border bg-background p-2">
                          <label htmlFor="diff-comment" className="text-xs font-medium text-muted-foreground">
                            Comment on line {lineNumber}
                          </label>
                          <textarea
                            ref={composerRef}
                            id="diff-comment"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                setSelectedLine(null);
                                setDraft("");
                              }
                              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                                event.preventDefault();
                                addComment();
                              }
                            }}
                            rows={2}
                            placeholder="Leave a note for the author…"
                            className="resize-none rounded-md border bg-card px-2 py-1 text-xs outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLine(null);
                                setDraft("");
                              }}
                              className="rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={!draft.trim()}
                              onClick={addComment}
                              className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Send className="size-2.5" aria-hidden="true" />
                              Add comment
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
            {active?.lines.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">This file has no lines to review.</p>
            ) : null}
          </div>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <p className="text-xs text-muted-foreground">
          Click a line to comment. Ctrl/⌘ + Enter posts, Escape closes.
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => decide("changes")}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3" aria-hidden="true" />
            Request changes
          </button>
          <button
            type="button"
            onClick={() => decide("approved")}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Check className="size-3" aria-hidden="true" />
            Approve
          </button>
        </div>
      </footer>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default DiffReviewer;
