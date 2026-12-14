// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

/**
 * Streaming Markdown Message
 *
 * Dependencies: framer-motion, lucide-react
 * One AI chat message that renders Markdown while it is still being written.
 * Keep the `content` prop up to date as text arrives and set `isStreaming` while
 * it does. Headings, lists, quotes, bold, italic, inline code, links and fenced
 * code blocks are supported, and half-finished Markdown never breaks the layout.
 * With no props it shows a short sample message.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, RefreshCw, Sparkles, Square, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Feedback = "up" | "down" | null;

export interface ComponentProps {
  /** The message so far, as Markdown. Shows a sample when left out. */
  content?: string;
  /** True while more text is still arriving. Shows a caret and a Stop button. */
  isStreaming?: boolean;
  /** Name shown above the message. */
  authorName?: string;
  /** Small note next to the name, for example "just now". */
  timestamp?: string;
  /** Called when the Stop button is pressed. The button only shows while streaming and when this is set. */
  onStop?: () => void;
  /** Called when Regenerate is pressed. The button only shows when this is set. */
  onRegenerate?: () => void;
  /** Called when the thumbs are pressed. Gives "up", "down" or null when the choice is taken back. */
  onFeedback?: (value: Feedback) => void;
  className?: string;
}

const SAMPLE = [
  "## A quick answer",
  "",
  "Here is **what to check** before you ship:",
  "",
  "- Test the page on a *small* phone",
  "- Run `npm run build` once",
  "- Read the [release notes](https://example.com)",
  "",
  "> Small habits beat big plans.",
].join("\n");



/* ------------------------------------------------------------------ */
/* Markdown, block level                                               */
/* ------------------------------------------------------------------ */

type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; lang: string; code: string; open: boolean }
  | { type: "rule" };

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  const isSpecial = (line: string) => /^(#{1,3}\s|```|>\s?|\s*[-*]\s+|\s*\d+\.\s+|---+\s*$)/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i++;
      continue;
    }

    // Fenced code. If the closing fence has not arrived yet the block stays open.
    const fence = /^```(\S*)/.exec(line);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      const open = i >= lines.length;
      i++;
      blocks.push({ type: "code", lang: fence[1], code: code.join("\n"), open });
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length as 1 | 2 | 3, text: heading[2] });
      i++;
      continue;
    }

    if (/^---+\s*$/.test(line)) {
      blocks.push({ type: "rule" });
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", text: quote.join(" ") });
      continue;
    }

    const bullet = /^\s*[-*]\s+/;
    const numbered = /^\s*\d+\.\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const pattern = ordered ? numbered : bullet;
      const items: string[] = [];
      while (i < lines.length && pattern.test(lines[i])) items.push(lines[i++].replace(pattern, ""));
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    // Anything else is a paragraph that runs until a blank line or another block
    const paragraph: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !isSpecial(lines[i])) paragraph.push(lines[i++]);
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}



/* ------------------------------------------------------------------ */
/* Markdown, inline level                                              */
/* ------------------------------------------------------------------ */

// Only normal web links, email links and page links are allowed
const SAFE_HREF = /^(https?:\/\/|mailto:|#|\/)/i;

function renderInline(text: string): React.ReactNode[] {
  // 1 inline code, 2 bold, 3 italic, 4 link
  const pattern = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\s][^*\n]*\*)|(\[[^\]\n]+\]\([^)\s]+\))/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = match.index;

    if (match[1]) {
      nodes.push(
        <code key={key} className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (match[2]) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    } else if (match[3]) {
      nodes.push(<em key={key}>{renderInline(token.slice(1, -1))}</em>);
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link && SAFE_HREF.test(link[2])) {
        nodes.push(
          <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {link[1]}
          </a>
        );
      } else {
        nodes.push(link ? link[1] : token);
      }
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}



/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for frames without clipboard access
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function useCopy() {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (text: string) => {
    if (!(await copyText(text))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return { copied, copy };
}

// The blinking bar at the end of the text while it streams
function Caret({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      animate={reduced ? { opacity: 1 } : { opacity: [1, 0.15, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
      className="ml-0.5 inline-block h-[1.05em] w-[3px] translate-y-[3px] rounded-sm bg-primary align-baseline"
    />
  );
}

function CodeBlock({ block, caret, reduced }: { block: Extract<Block, { type: "code" }>; caret: boolean; reduced: boolean }) {
  const { copied, copy } = useCopy();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-muted/50">
      <div className="flex items-center justify-between border-b border-border bg-muted px-3 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{block.lang || "text"}</span>
        <button
          type="button"
          onClick={() => copy(block.code)}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? <Check className="size-3.5 text-primary" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6">
        <code>
          {block.code}
          {caret && <Caret reduced={reduced} />}
        </code>
      </pre>
    </div>
  );
}

function BlockView({ block, caret, reduced }: { block: Block; caret: boolean; reduced: boolean }) {
  const tail = caret ? <Caret reduced={reduced} /> : null;

  switch (block.type) {
    case "heading": {
      const size = block.level === 1 ? "text-xl" : block.level === 2 ? "text-lg" : "text-base";
      const Tag = (block.level === 1 ? "h3" : block.level === 2 ? "h4" : "h5") as "h3" | "h4" | "h5";
      return (
        <Tag className={cn("pt-1 font-semibold tracking-tight", size)}>
          {renderInline(block.text)}
          {tail}
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p>
          {renderInline(block.text)}
          {tail}
        </p>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-primary/40 pl-4 italic text-muted-foreground">
          {renderInline(block.text)}
          {tail}
        </blockquote>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={cn("space-y-1.5 pl-5 marker:text-muted-foreground", block.ordered ? "list-decimal" : "list-disc")}>
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {renderInline(item)}
              {caret && i === block.items.length - 1 && tail}
            </li>
          ))}
        </List>
      );
    }
    case "code":
      return <CodeBlock block={block} caret={caret} reduced={reduced} />;
    case "rule":
      return <hr className="border-border" />;
  }
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({ content = SAMPLE, isStreaming = false, authorName = "Assistant", timestamp, onStop, onRegenerate, onFeedback, className }: ComponentProps) {
  const reduced = !!useReducedMotion();
  const { copied, copy } = useCopy();
  const [feedback, setFeedback] = React.useState<Feedback>(null);

  const blocks = React.useMemo(() => parseBlocks(content), [content]);
  const waiting = isStreaming && blocks.length === 0;
  const done = !isStreaming && blocks.length > 0;

  const vote = (value: "up" | "down") => {
    const next = feedback === value ? null : value;
    setFeedback(next);
    onFeedback?.(next);
  };

  const iconButton =
    "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <article aria-busy={isStreaming} className={cn("flex w-full max-w-2xl gap-3 text-foreground sm:gap-4", className)}>
      {/* Screen readers hear when the answer starts and ends, not every word */}
      <p className="sr-only" role="status">
        {isStreaming ? authorName + " is writing" : blocks.length > 0 ? authorName + " finished writing" : ""}
      </p>

      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/30">
        <Sparkles className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex h-8 items-center gap-2 text-sm">
          <span className="font-semibold">{authorName}</span>
          {timestamp && <span className="text-xs text-muted-foreground">{timestamp}</span>}

          <AnimatePresence>
            {isStreaming && onStop && (
              <motion.button
                type="button"
                onClick={onStop}
                initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: reduced ? 0 : 0.15 }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Square className="size-3 fill-current" aria-hidden="true" />
                Stop
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* The message itself */}
        <div className="mt-1 space-y-3 text-[15px] leading-7">
          {waiting && (
            <div className="flex h-7 items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1.5 rounded-full bg-muted-foreground"
                  animate={reduced ? { opacity: 0.6 } : { opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          )}

          {blocks.map((block, i) => (
            <motion.div key={i} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.25, ease: "easeOut" }}>
              <BlockView block={block} caret={isStreaming && i === blocks.length - 1} reduced={reduced} />
            </motion.div>
          ))}
        </div>

        {/* Actions, once the message is complete */}
        <AnimatePresence>
          {done && (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              className="mt-3 flex items-center gap-0.5"
            >
              <button type="button" onClick={() => copy(content)} aria-label={copied ? "Message copied" : "Copy message"} className={iconButton}>
                {copied ? <Check className="size-4 text-primary" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              </button>
              {onRegenerate && (
                <button type="button" onClick={onRegenerate} aria-label="Regenerate response" className={iconButton}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                </button>
              )}
              <button type="button" onClick={() => vote("up")} aria-pressed={feedback === "up"} aria-label="Good response" className={cn(iconButton, feedback === "up" && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary")}>
                <ThumbsUp className="size-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => vote("down")} aria-pressed={feedback === "down"} aria-label="Bad response" className={cn(iconButton, feedback === "down" && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary")}>
                <ThumbsDown className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}

export default Component;
