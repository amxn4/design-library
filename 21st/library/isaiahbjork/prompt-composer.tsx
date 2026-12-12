"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { Paperclip } from "lucide-react";
import { LiveRegion } from "@/components/bjork-ui/_core/a11y";
import { springs } from "@/components/bjork-ui/_core/motion";
import {
  FOCUS_RING,
  PRESS,
  formatBytes,
  formatTokens,
  useAiTone,
  useControllable,
  useReduceMotion,
  type BjorkTone,
} from "@/components/bjork-ui/ai/_shared";
import { StrokeMorphIcon } from "@/components/bjork-ui/utilities/stroke-morph-icon";
import { cn } from "@/lib/utils";

export interface ComposerAttachment {
  id: string;
  name: string;
  /** Size in bytes. */
  size: number;
  type?: string;
  /** The picked, pasted or dropped file. Absent for attachments restored from elsewhere. */
  file?: File;
}

export interface SlashCommand {
  /** Typed after the slash, without it: "summarize". */
  name: string;
  description: string;
  /** Argument hint shown in mono, such as "[language]". */
  hint?: string;
}

export interface PromptSubmission {
  /** The message without the leading command. */
  text: string;
  attachments: ComposerAttachment[];
  /** The slash command the message starts with, if any. */
  command?: SlashCommand;
}

export interface PromptComposerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (submission: PromptSubmission) => void;
  /** While `streaming`, the send button becomes a stop button that calls this. */
  onStop?: () => void;
  streaming?: boolean;
  /** Commands offered after a "/" at the start of a line. Defaults to SAMPLE_COMMANDS. Pass [] to turn the menu off. */
  commands?: SlashCommand[];
  attachments?: ComposerAttachment[];
  defaultAttachments?: ComposerAttachment[];
  onAttachmentsChange?: (attachments: ComposerAttachment[]) => void;
  /** Footer slot for a model picker or similar control. */
  modelSlot?: ReactNode;
  placeholder?: string;
  /** Rows the textarea grows to before it scrolls. Default 8. */
  maxRows?: number;
  /** Passed to the file input. */
  accept?: string;
  disabled?: boolean;
  /** Accessible name of the textarea. Default "Message". */
  label?: string;
  tone?: BjorkTone;
  className?: string;
}

export const SAMPLE_COMMANDS: SlashCommand[] = [
  { name: "summarize", description: "Condense the thread into key points", hint: "[length]" },
  { name: "rewrite", description: "Rewrite the selection in a new tone", hint: "[tone]" },
  { name: "translate", description: "Translate the message", hint: "[language]" },
  { name: "explain", description: "Explain step by step, for a beginner" },
  { name: "search", description: "Search connected sources first", hint: "[query]" },
  { name: "table", description: "Answer as a table" },
];

const LINE = 20;
const PAD_Y = 10;

/** The "/token" the caret sits in, when it starts a line. */
function slashAt(text: string, caret: number): { start: number; query: string } | null {
  const lineStart = text.lastIndexOf("\n", caret - 1) + 1;
  const before = text.slice(lineStart, caret);
  const m = /^\/([\w-]*)$/.exec(before);
  return m ? { start: lineStart, query: m[1].toLowerCase() } : null;
}

function filterCommands(commands: SlashCommand[], q: string): SlashCommand[] {
  if (!q) return commands;
  const starts = commands.filter((c) => c.name.toLowerCase().startsWith(q));
  const rest = commands.filter(
    (c) => !starts.includes(c) && (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)),
  );
  return [...starts, ...rest];
}

function extOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "file";
}

/**
 * A chat input. The textarea grows with its content, files arrive by button, paste or drop, a "/" at the start of
 * a line opens a command list, and the send button turns into stop while a reply streams.
 */
export function PromptComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  streaming = false,
  commands = SAMPLE_COMMANDS,
  attachments,
  defaultAttachments = [],
  onAttachmentsChange,
  modelSlot,
  placeholder = "Ask anything. Type / for commands",
  maxRows = 8,
  accept,
  disabled = false,
  label = "Message",
  tone: toneProp,
  className,
}: PromptComposerProps) {
  const { style } = useAiTone(toneProp);
  const reduce = useReduceMotion();
  const [text, setText] = useControllable(value, defaultValue, onValueChange);
  const [files, setFiles] = useControllable(attachments, defaultAttachments, onAttachmentsChange);
  const [caret, setCaret] = useState(defaultValue.length);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState("");

  const areaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const dragDepth = useRef(0);
  const idSeq = useRef(0);
  const baseId = useId();
  const menuId = `${baseId}-commands`;
  const hintId = `${baseId}-hint`;

  const slash = commands.length > 0 ? slashAt(text, Math.min(caret, text.length)) : null;
  const matches = slash ? filterCommands(commands, slash.query) : [];
  const menuOpen = slash !== null && dismissedAt !== slash.start && !disabled;
  const active = matches.length ? Math.min(activeIndex, matches.length - 1) : -1;

  const trimmed = text.trim();
  const canSend = !disabled && !streaming && (trimmed.length > 0 || files.length > 0);
  const tokens = Math.ceil(text.length / 4);

  // Autosize: grow with the content up to maxRows, then scroll.
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const max = maxRows * LINE + PAD_Y * 2;
    el.style.height = "auto";
    const h = Math.min(el.scrollHeight, max);
    el.style.height = `${h}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  }, [text, maxRows]);

  // Restore the caret after a command is inserted.
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el || pendingCaret.current === null) return;
    el.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  }, [text]);

  const addFiles = (list: FileList | File[]) => {
    const picked = Array.from(list);
    if (!picked.length || disabled) return;
    const next = picked.map((f) => {
      idSeq.current += 1;
      return { id: `${baseId}-f${idSeq.current}`, name: f.name || "pasted-image.png", size: f.size, type: f.type, file: f };
    });
    setFiles([...files, ...next]);
    setAnnounce(next.length === 1 ? `Attached ${next[0].name}` : `Attached ${next.length} files`);
  };

  const removeFile = (file: ComposerAttachment) => {
    setFiles(files.filter((f) => f.id !== file.id));
    setAnnounce(`Removed ${file.name}`);
    areaRef.current?.focus();
  };

  const insertCommand = (cmd: SlashCommand) => {
    if (!slash) return;
    const insert = `/${cmd.name} `;
    const next = text.slice(0, slash.start) + insert + text.slice(caret);
    const at = slash.start + insert.length;
    pendingCaret.current = at;
    setCaret(at);
    setText(next);
    setActiveIndex(0);
  };

  const submit = () => {
    if (!canSend) return;
    const m = /^\/([\w-]+)\s*/.exec(trimmed);
    const command = m ? commands.find((c) => c.name === m[1]) : undefined;
    onSubmit?.({ text: command && m ? trimmed.slice(m[0].length) : trimmed, attachments: files, command });
    setText("");
    setCaret(0);
    setFiles([]);
    setAnnounce("Message sent");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // IME composition owns Enter and the arrows until it commits.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (menuOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!matches.length) return;
        const delta = e.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((active + delta + matches.length) % matches.length);
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey && active >= 0) {
        e.preventDefault();
        insertCommand(matches[active]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setDismissedAt(slash.start);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      submit();
    }
  };

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setCaret(e.target.selectionStart);
    setActiveIndex(0);
    // Leaving the slash token clears an Escape, so the next "/" opens the menu again.
    if (!slashAt(e.target.value, e.target.selectionStart)) setDismissedAt(null);
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.files.length === 0) return;
    e.preventDefault();
    addFiles(e.clipboardData.files);
  };

  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");
  const dragHandlers = {
    onDragEnter: (e: DragEvent<HTMLDivElement>) => {
      if (!hasFiles(e) || disabled) return;
      e.preventDefault();
      dragDepth.current += 1;
      setDragging(true);
    },
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      if (!hasFiles(e) || disabled) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: () => {
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragging(false);
    },
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      addFiles(e.dataTransfer.files);
    },
  };

  return (
    <div
      className={cn("@container relative w-full max-w-[680px] font-bjork-alpha text-[color:var(--bjork-text)]", className)}
      style={style}
    >
      {menuOpen && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-[calc(100%+8px)] z-30 overflow-hidden rounded-[14px] border border-[color:var(--bjork-border)] bg-[color:var(--bjork-menu)] shadow-[var(--bjork-shadow-menu)] backdrop-blur-md",
            !reduce && "origin-bottom motion-safe:animate-[bjork-composer-pop_160ms_cubic-bezier(0.23,1,0.32,1)]",
          )}
        >
          <style href="bjork-composer-pop" precedence="default">
            {"@keyframes bjork-composer-pop{from{opacity:0;transform:translateY(4px) scale(0.98)}to{opacity:1;transform:none}}"}
          </style>
          <div className="flex h-8 items-center justify-between gap-3 border-b border-[color:var(--bjork-border)] px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[color:var(--bjork-text-faint)]">
            <span>Commands</span>
            <span aria-hidden="true" className="hidden normal-case tracking-normal @[380px]:inline">
              ↑↓ · ↵ or tab to insert · esc
            </span>
          </div>
          <ul id={menuId} role="listbox" aria-label="Commands" className="max-h-[232px] overflow-y-auto p-1.5">
            {matches.length === 0 && (
              <li role="presentation" className="px-2.5 py-3 text-[13px] text-[color:var(--bjork-text-muted)]">
                No command matches “/{slash?.query}”
              </li>
            )}
            {matches.map((cmd, i) => (
              <li
                key={cmd.name}
                id={`${menuId}-${cmd.name}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActiveIndex(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => insertCommand(cmd)}
                className={cn(
                  "flex h-9 cursor-pointer items-center gap-3 rounded-[8px] px-2.5 transition-colors duration-100",
                  i === active && "bg-[color:var(--bjork-surface-active)]",
                )}
              >
                <span className="w-[84px] shrink-0 truncate font-mono text-[12px] text-[color:var(--bjork-text)]">
                  <span className="text-[color:var(--bjork-accent-ink)]">/</span>
                  {cmd.name}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-[color:var(--bjork-text-muted)]">
                  {cmd.description}
                </span>
                {cmd.hint && (
                  <span className="hidden shrink-0 font-mono text-[11px] text-[color:var(--bjork-text-faint)] @[420px]:inline">
                    {cmd.hint}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div
        {...dragHandlers}
        className={cn(
          "relative rounded-[18px] border bg-[color:var(--bjork-field)] shadow-[var(--bjork-shadow-surface)] transition-[border-color,opacity] duration-150",
          "border-[color:var(--bjork-border)] focus-within:border-[color:var(--bjork-border-strong)]",
          disabled && "opacity-55",
        )}
      >
        {files.length > 0 && (
          <ul aria-label="Attachments" className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
            {files.map((f) => (
              <motion.li
                key={f.id}
                initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={reduce ? { duration: 0 } : springs.blurIn}
                className="flex h-9 max-w-full items-center gap-2 rounded-[10px] border border-[color:var(--bjork-border)] bg-[color:var(--bjork-surface)] pl-1.5 pr-0.5"
              >
                <span
                  aria-hidden="true"
                  className="grid h-6 min-w-6 place-items-center rounded-[6px] bg-[color:var(--bjork-surface-active)] px-1 font-mono text-[10px] font-semibold uppercase text-[color:var(--bjork-text-medium)]"
                >
                  {extOf(f.name).slice(0, 4)}
                </span>
                <span className="max-w-[150px] truncate text-[12.5px] leading-4">{f.name}</span>
                <span className="font-mono text-[11px] tabular-nums text-[color:var(--bjork-text-faint)]">
                  {formatBytes(f.size)}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeFile(f)}
                  aria-label={`Remove ${f.name}`}
                  className={cn(
                    "grid size-7 cursor-pointer place-items-center rounded-full text-[color:var(--bjork-text-faint)] transition-colors duration-150 hover:bg-[color:var(--bjork-surface-active)] hover:text-[color:var(--bjork-text)]",
                    FOCUS_RING,
                    PRESS,
                  )}
                >
                  <StrokeMorphIcon name="close" size={11} strokeWidth={1.75} />
                </button>
              </motion.li>
            ))}
          </ul>
        )}

        <textarea
          ref={areaRef}
          rows={1}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={label}
          aria-describedby={hintId}
          aria-controls={menuOpen ? menuId : undefined}
          aria-autocomplete={commands.length ? "list" : undefined}
          aria-activedescendant={menuOpen && active >= 0 ? `${menuId}-${matches[active].name}` : undefined}
          onChange={onChange}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => slash && setDismissedAt(slash.start)}
          onFocus={() => setDismissedAt(null)}
          className="block w-full resize-none bg-transparent px-4 text-[14px] leading-5 text-[color:var(--bjork-text)] outline-none placeholder:text-[color:var(--bjork-text-soft)] disabled:cursor-not-allowed"
          style={{ paddingTop: PAD_Y, paddingBottom: PAD_Y, minHeight: LINE + PAD_Y * 2 }}
        />

        <div className="flex items-center gap-1.5 px-2 pb-2">
          <input
            ref={fileRef}
            type="file"
            multiple
            accept={accept}
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileRef.current?.click()}
            aria-label="Attach files"
            className={cn(
              "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[color:var(--bjork-text-muted)] transition-colors duration-150 hover:bg-[color:var(--bjork-surface-active)] hover:text-[color:var(--bjork-text)] disabled:cursor-not-allowed",
              FOCUS_RING,
              PRESS,
            )}
          >
            <Paperclip aria-hidden="true" size={16} strokeWidth={1.75} />
          </button>
          {modelSlot && <div className="flex min-w-0 shrink items-center">{modelSlot}</div>}
          <span
            id={hintId}
            className="ml-auto hidden whitespace-nowrap font-mono text-[11px] tabular-nums text-[color:var(--bjork-text-faint)] @[400px]:inline"
          >
            {text.length > 0 ? (
              <>
                <span className="inline-block min-w-[3ch] text-right">{text.length.toLocaleString("en-US")}</span> chars · ~
                {formatTokens(tokens)} tok
              </>
            ) : (
              "⇧↵ new line"
            )}
          </span>
          <button
            type="button"
            onClick={streaming ? onStop : submit}
            disabled={streaming ? disabled : !canSend}
            aria-label={streaming ? "Stop generating" : "Send message"}
            className={cn(
              "ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full disabled:cursor-not-allowed @[400px]:ml-1",
              streaming
                ? "bg-[color:var(--bjork-text)] text-[color:var(--bjork-ring-offset)]"
                : canSend
                  ? "bg-[color:var(--bjork-accent)] text-[color:var(--bjork-accent-foreground)]"
                  : "bg-[color:var(--bjork-surface-active)] text-[color:var(--bjork-text-faint)]",
              FOCUS_RING,
              PRESS,
            )}
          >
            <StrokeMorphIcon name={streaming ? "pause" : "arrow-up"} size={16} strokeWidth={2} />
          </button>
        </div>

        {dragging && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 grid place-items-center rounded-[14px] border border-dashed border-[color:var(--bjork-accent)] text-[13px] font-medium text-[color:var(--bjork-accent-ink)]"
            style={{ background: "color-mix(in srgb, var(--bjork-field) 86%, var(--bjork-accent))" }}
          >
            Drop files to attach
          </div>
        )}
      </div>
      <LiveRegion message={announce} />
    </div>
  );
}
import type { ReactNode } from "react";

// Text for assistive tech only.
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>;
}

// Announces `message` when it changes. Same text re-rendered does not re-announce.
export function LiveRegion({
  message,
  politeness = "polite",
}: {
  message: string;
  politeness?: "polite" | "assertive";
}) {
  return (
    <span role="status" aria-live={politeness} aria-atomic="true" className="sr-only">
      {message}
    </span>
  );
}
// Shared springs, easings and durations. Components import these instead of inventing values.

export const springs = {
  press: { type: "spring", stiffness: 500, damping: 30, mass: 0.6 },
  snappy: { type: "spring", stiffness: 400, damping: 25, mass: 1 },
  standard: { type: "spring", stiffness: 300, damping: 30, mass: 0.8 },
  soft: { type: "spring", stiffness: 200, damping: 25, mass: 1.2 },
  settle: { type: "spring", stiffness: 380, damping: 30, mass: 0.8 },
  blurIn: { type: "spring", stiffness: 400, damping: 28, mass: 0.6 },
} as const;

export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
} as const;

export const easeCss = {
  out: "cubic-bezier(0.23,1,0.32,1)",
  inOut: "cubic-bezier(0.77,0,0.175,1)",
  drawer: "cubic-bezier(0.32,0.72,0,1)",
} as const;

export const durations = { press: 140, tooltip: 160, menu: 200, panel: 280 } as const; // ms

// Cubic bezier easing for canvas and rAF code. Returns progress y for input x in [0, 1].
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sampleY = (s: number) => ((ay * s + by) * s + cy) * s;
  const sampleDX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;

  const solveX = (x: number) => {
    let s = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(s) - x;
      if (Math.abs(err) < 1e-6) return s;
      const d = sampleDX(s);
      if (Math.abs(d) < 1e-6) break;
      s -= err / d;
    }
    let lo = 0;
    let hi = 1;
    s = x;
    while (lo < hi) {
      const v = sampleX(s);
      if (Math.abs(v - x) < 1e-6) return s;
      if (x > v) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
      if (hi - lo < 1e-7) break;
    }
    return s;
  };

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return sampleY(solveX(t));
  };
}
"use client";

// Shared plumbing for the bjork-ui AI components: tone tokens, reduced motion, controllable state and
// number formatting. Every AI component imports from here so they read as one family.

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { useReducedMotion } from "framer-motion";
import { BJORK_PALETTE, type BjorkTone } from "@/components/bjork-ui/_core/palette";
import { useBjorkTone } from "@/components/bjork-ui/_core/tone";
import { surfaceVars } from "@/components/bjork-ui/_core/surface";

export type { BjorkTone };
export type BjorkPalette = (typeof BJORK_PALETTE)[BjorkTone];

const noopSubscribe = () => () => {};

/** False on the server and the first client render, true after hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Hydration-safe reduced motion: both sides report "not reduced" until mount, then the real value applies. */
export function useReduceMotion(): boolean {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  return hydrated && reduced === true;
}

/**
 * Resolves the tone and returns the CSS custom properties for it. Spread `style` on the component root so an
 * explicit `tone` prop wins over the page theme, and status colours (success, warning, error) are always defined.
 */
export function useAiTone(toneProp?: BjorkTone) {
  const tone = useBjorkTone(toneProp);
  const pal = BJORK_PALETTE[tone];
  const style = {
    ...surfaceVars(tone),
    "--bjork-text": pal.text,
    "--bjork-text-medium": pal.textMedium,
    "--bjork-text-muted": pal.textMuted,
    "--bjork-text-soft": pal.textSoft,
    "--bjork-text-faint": pal.textFaint,
    "--bjork-hair": pal.hair,
    "--bjork-border": pal.border,
    "--bjork-border-strong": pal.borderStrong,
    "--bjork-surface": pal.surface,
    "--bjork-raised": pal.raised,
    "--bjork-surface-active": pal.active,
    "--bjork-accent": pal.accent,
    "--bjork-accent-ink": pal.accentInk,
    "--bjork-accent-fill": pal.accentFill,
    "--bjork-accent-soft": pal.accentSoft,
    "--bjork-accent-muted": pal.accentMuted,
    "--bjork-accent-foreground": pal.accentFg,
    "--bjork-success": pal.success,
    "--bjork-warning": pal.warning,
    "--bjork-error": pal.error,
    "--bjork-ring-offset": pal.bg,
    colorScheme: tone,
  } as CSSProperties;
  return { tone, pal, style };
}

/** Classes for the shared keyboard focus ring. */
export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--bjork-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--bjork-ring-offset)]";

/** Classes for the shared press feedback. */
export const PRESS = "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none";

/**
 * Controlled-or-uncontrolled state. Pass `value` to control it; `onChange` fires for every change either way.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const current = controlled ? value : inner;
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [current, set];
}

/** 1234 -> "1,234", 18400 -> "18.4k", 1_200_000 -> "1.2M". */
export function formatTokens(n: number): string {
  if (n < 10_000) return Math.round(n).toLocaleString("en-US");
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 100_000 ? 1 : 0).replace(/\.0$/, "")}k`;
  return `${(n / 1_000_000).toFixed(n < 10_000_000 ? 2 : 1).replace(/\.?0+$/, "")}M`;
}

/** US dollars with sub-cent precision when it matters: 0.0042 -> "$0.0042", 12.5 -> "$12.50". */
export function formatCost(usd: number): string {
  if (usd === 0) return "$0.00";
  if (Math.abs(usd) < 0.01) return `$${usd.toFixed(4)}`;
  if (Math.abs(usd) < 1) return `$${usd.toFixed(3)}`;
  return `$${usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** 640 -> "640ms", 4200 -> "4.2s", 95000 -> "1m 35s". */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const m = Math.floor(ms / 60_000);
  const s = Math.round((ms % 60_000) / 1000);
  return `${m}m ${s}s`;
}

/** 2_400_000 bytes -> "2.4 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
}

/** Shimmer keyframes for "working" text. Mount once with <style href=... precedence="default">. */
export const SHIMMER_TEXT_CSS =
  "@keyframes bjork-ai-shimmer{from{background-position:100% 0}to{background-position:0% 0}}" +
  ".bjork-ai-shimmer{background-image:linear-gradient(90deg,var(--bjork-text-muted) 0%,var(--bjork-text-muted) 40%,var(--bjork-text) 50%,var(--bjork-text-muted) 60%,var(--bjork-text-muted) 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:bjork-ai-shimmer 1.8s linear infinite}" +
  "@media (prefers-reduced-motion: reduce){.bjork-ai-shimmer{animation:none;background:none;color:var(--bjork-text-muted)}}";

/** CANON §2. Panel = a component's own root surface; Card = a standalone card; Tile = a card inside a panel; Well = recessed code/field. */
export const AI_PANEL = "rounded-[20px] border border-[color:var(--bjork-border-muted)] bg-[color:var(--bjork-surface)] p-4 shadow-[var(--bjork-shadow-surface)]";
export const AI_CARD = "rounded-[18px] border border-[color:var(--bjork-border-muted)] bg-[color:var(--bjork-surface)] shadow-[var(--bjork-shadow-surface)]";
export const AI_TILE = "rounded-[12px] border border-[color:var(--bjork-border-muted)] bg-[color:var(--bjork-surface)] shadow-[var(--bjork-shadow-surface)]";
export const AI_WELL = "rounded-[8px] border border-[color:var(--bjork-border)] bg-[color:var(--bjork-field-inset)] shadow-[var(--bjork-shadow-inset)]";
export type BjorkTone = "dark" | "light";

// Canvas, WebGL and SVG attribute colours. DOM code uses the CSS tokens with these as fallbacks.
export const BJORK_PALETTE = {
  dark: {
    bg: "#050505", stage: "#111111", surface: "#121212", raised: "#161616", active: "#202020",
    border: "#232323", borderStrong: "#343434",
    text: "#ededed", textMedium: "rgba(237,237,237,0.72)", textMuted: "rgba(237,237,237,0.6)",
    textSoft: "rgba(237,237,237,0.5)", textFaint: "rgba(237,237,237,0.22)", hair: "rgba(237,237,237,0.12)",
    accent: "#ec5c13", accentInk: "#ec5c13", accentFill: "#b84a12", accentSoft: "rgba(236,92,19,0.12)", accentMuted: "rgba(236,92,19,0.24)",
    accentFg: "#fff2ea", success: "#4cc38a", warning: "#f2b544", error: "#ff5c4d",
  },
  light: {
    bg: "#f7f5ef", stage: "#f7f5ef", surface: "#fffcf6", raised: "#f5efe3", active: "#efe7d8",
    border: "#eee6db", borderStrong: "#e1d7c8",
    text: "#171717", textMedium: "rgba(23,23,23,0.78)", textMuted: "rgba(23,23,23,0.68)",
    textSoft: "rgba(23,23,23,0.62)", textFaint: "rgba(23,23,23,0.22)", hair: "rgba(23,23,23,0.10)",
    accent: "#ec7d43", accentInk: "#b4531f", accentFill: "#ec7d43", accentSoft: "rgba(236,125,67,0.10)", accentMuted: "rgba(236,125,67,0.20)",
    accentFg: "#3f2112", success: "#1f8a55", warning: "#a86b00", error: "#c8361f",
  },
} as const;
"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import type { BjorkTone } from "./palette";

const subscribeNoop = () => () => {};
const getMounted = () => true;
const getServerMounted = () => false;

/**
 * Resolves the tone for a component. An explicit `tone` always wins.
 * Otherwise it follows next-themes' resolved theme, but only after mount,
 * so the server render and first client render agree on dark.
 */
export function useBjorkTone(tone?: BjorkTone): BjorkTone {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNoop, getMounted, getServerMounted);
  if (tone) return tone;
  if (!mounted) return "dark";
  return resolvedTheme === "light" ? "light" : "dark";
}
import type { CSSProperties } from "react";
import type { BjorkTone } from "./palette";

// The library surface (CANON.md §1). Values mirror app/globals.css :root and .dark. Change both together.
export const BJORK_SURFACE = {
  light: {
    surface: "#fffcf6", surfaceMuted: "rgba(250, 246, 237, 0.94)", surfaceHover: "#f5efe3", surfaceActive: "#efe7d8",
    panel: "#f8f2e7", menu: "rgba(255, 252, 246, 0.98)", field: "rgba(255, 252, 246, 0.96)",
    fieldMuted: "rgba(248, 242, 231, 0.82)", fieldInset: "rgba(239, 231, 216, 0.72)",
    border: "#eee6db", borderMuted: "#f5ede2", borderStrong: "#e1d7c8",
    shadowSurface: "inset 0 7px 14px rgba(88, 72, 49, 0.045), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.92), inset 1px 0 0 rgba(88, 72, 49, 0.026), inset -1px 0 0 rgba(255, 255, 255, 0.68), 0 14px 22px -9px rgba(66, 52, 33, 0.11)",
    shadowSoft: "inset 0 1px 0 rgba(88, 72, 49, 0.045), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.86)",
    shadowPanel: "inset 0 1px 0 rgba(88, 72, 49, 0.04), inset 1px 0 0 rgba(88, 72, 49, 0.024), inset -1px 0 0 rgba(255, 255, 255, 0.64), 0 18px 38px -30px rgba(66, 52, 33, 0.2)",
    shadowMenu: "inset 0 1px 0 rgba(88, 72, 49, 0.04), inset 0 12px 24px rgba(88, 72, 49, 0.022), inset 1px 0 0 rgba(88, 72, 49, 0.024), inset -1px 0 0 rgba(255, 255, 255, 0.62), 0 22px 44px -26px rgba(66, 52, 33, 0.22)",
    shadowInset: "inset 0 1px 10px rgba(88, 72, 49, 0.12), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.72)",
  },
  dark: {
    surface: "#121212", surfaceMuted: "rgba(22, 22, 22, 0.92)", surfaceHover: "#161616", surfaceActive: "#202020",
    panel: "#0d0d0d", menu: "rgba(18, 18, 18, 0.98)", field: "rgba(18, 18, 18, 0.95)",
    fieldMuted: "rgba(18, 18, 18, 0.55)", fieldInset: "rgba(9, 9, 9, 0.75)",
    border: "#232323", borderMuted: "#1c1c1c", borderStrong: "#343434",
    shadowSurface: "inset 0 7px 14px rgba(255, 255, 255, 0.03), inset 0 0.5px 0.5px rgba(255, 255, 255, 0.06), 0 14px 20px -6px rgba(0, 0, 0, 0.45)",
    shadowSoft: "inset 0 1px 0 rgba(255, 255, 255, 0.045)",
    shadowPanel: "inset 0 1px 0 rgba(255, 255, 255, 0.035), 0 18px 36px -28px rgba(0, 0, 0, 0.9)",
    shadowMenu: "inset 0 1px 0 rgba(255, 255, 255, 0.055), inset 0 12px 24px rgba(255, 255, 255, 0.018), inset 0 -18px 26px rgba(0, 0, 0, 0.24), 0 22px 42px -22px rgba(0, 0, 0, 0.9)",
    shadowInset: "inset 0 1px 10px rgba(0, 0, 0, 0.45)",
  },
} as const;

/** Writes the surface tokens for a pinned tone as --bjork-* custom properties. Spread first; kit-specific keys may override. */
export function surfaceVars(tone: BjorkTone): CSSProperties {
  const s = BJORK_SURFACE[tone];
  return {
    "--bjork-surface": s.surface, "--bjork-surface-muted": s.surfaceMuted, "--bjork-surface-hover": s.surfaceHover,
    "--bjork-surface-active": s.surfaceActive, "--bjork-panel": s.panel, "--bjork-menu": s.menu, "--bjork-field": s.field,
    "--bjork-field-muted": s.fieldMuted, "--bjork-field-inset": s.fieldInset, "--bjork-border": s.border,
    "--bjork-border-muted": s.borderMuted, "--bjork-border-strong": s.borderStrong,
    "--bjork-shadow-surface": s.shadowSurface, "--bjork-shadow-soft": s.shadowSoft, "--bjork-shadow-panel": s.shadowPanel,
    "--bjork-shadow-menu": s.shadowMenu, "--bjork-shadow-inset": s.shadowInset,
  } as CSSProperties;
}
"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useVisibleLoop } from "@/components/bjork-ui/_core/loop";
import { stepSpring, type SpringState } from "@/components/bjork-ui/_core/spring";
import { easeCss } from "@/components/bjork-ui/_core/motion";

export type StrokeIconName =
  | "menu"
  | "equal"
  | "minus"
  | "plus"
  | "close"
  | "chevron-down"
  | "chevron-up"
  | "chevron-right"
  | "chevron-left"
  | "arrow-right"
  | "arrow-down"
  | "arrow-left"
  | "arrow-up"
  | "check"
  | "play"
  | "pause"
  | "dot"
  | "ellipsis"
  | "busy"
  | (string & {});

// Three line segments in a 24 x 24 box. `hidden` lines render at opacity 0 and collapse
// onto the centroid of the visible endpoints. `group` icons share geometry and only rotate.
export interface StrokeIconDef {
  lines: [number, number, number, number][];
  hidden?: [boolean, boolean, boolean];
  group?: string;
  rotation?: number;
  spin?: boolean;
  strokeScale?: number;
}

export interface StrokeMorphIconProps {
  name: StrokeIconName;
  size?: number;
  strokeWidth?: number;
  color?: string;
  spring?: { stiffness: number; damping: number; mass: number };
  spin?: boolean;
  label?: string;
  className?: string;
}

type Seg = [number, number, number, number];

const DEFAULT_SPRING = { stiffness: 380, damping: 30, mass: 0.7 };
const CROSS_LINES: StrokeIconDef["lines"] = [
  [12, 5, 12, 19],
  [5, 12, 19, 12],
  [12, 12, 12, 12],
];
const CHEVRON_LINES: StrokeIconDef["lines"] = [
  [6, 9, 12, 15],
  [12, 15, 18, 9],
  [12, 15, 12, 15],
];
const ARROW_LINES: StrokeIconDef["lines"] = [
  [5, 12, 19, 12],
  [13, 6, 19, 12],
  [13, 18, 19, 12],
];

export const strokeIcons: Record<string, StrokeIconDef> = {
  menu: {
    lines: [
      [4, 7, 20, 7],
      [4, 12, 20, 12],
      [4, 17, 20, 17],
    ],
  },
  equal: {
    lines: [
      [5, 9, 19, 9],
      [5, 15, 19, 15],
      [12, 12, 12, 12],
    ],
    hidden: [false, false, true],
  },
  minus: {
    lines: [
      [5, 12, 19, 12],
      [12, 12, 12, 12],
      [12, 12, 12, 12],
    ],
    hidden: [false, true, true],
  },
  plus: { lines: CROSS_LINES, hidden: [false, false, true], group: "cross", rotation: 0 },
  close: { lines: CROSS_LINES, hidden: [false, false, true], group: "cross", rotation: 45 },
  "chevron-down": { lines: CHEVRON_LINES, hidden: [false, false, true], group: "chevron", rotation: 0 },
  "chevron-up": { lines: CHEVRON_LINES, hidden: [false, false, true], group: "chevron", rotation: 180 },
  "chevron-right": { lines: CHEVRON_LINES, hidden: [false, false, true], group: "chevron", rotation: -90 },
  "chevron-left": { lines: CHEVRON_LINES, hidden: [false, false, true], group: "chevron", rotation: 90 },
  "arrow-right": { lines: ARROW_LINES, group: "arrow", rotation: 0 },
  "arrow-down": { lines: ARROW_LINES, group: "arrow", rotation: 90 },
  "arrow-left": { lines: ARROW_LINES, group: "arrow", rotation: 180 },
  "arrow-up": { lines: ARROW_LINES, group: "arrow", rotation: -90 },
  check: {
    lines: [
      [5, 12.5, 10, 17.5],
      [10, 17.5, 19, 7],
      [10, 17.5, 10, 17.5],
    ],
    hidden: [false, false, true],
  },
  // The +0.75px optical x nudge is already in these coordinates (OPTICAL-ALIGNMENT R2).
  play: {
    lines: [
      [8.75, 5, 8.75, 19],
      [8.75, 5, 19.75, 12],
      [8.75, 19, 19.75, 12],
    ],
  },
  pause: {
    lines: [
      [9, 6, 9, 18],
      [15, 6, 15, 18],
      [12, 12, 12, 12],
    ],
    hidden: [false, false, true],
  },
  dot: {
    lines: [
      [12, 12, 12, 12],
      [12, 12, 12, 12],
      [12, 12, 12, 12],
    ],
    hidden: [false, true, true],
    strokeScale: 1.6,
  },
  ellipsis: {
    lines: [
      [6, 12, 6, 12],
      [12, 12, 12, 12],
      [18, 12, 18, 12],
    ],
  },
  busy: {
    lines: [
      [12, 12, 12, 5],
      [12, 12, 18.06, 15.5],
      [12, 12, 5.94, 15.5],
    ],
    group: "busy",
    rotation: 0,
    spin: true,
  },
};

// Optical nudges, in the icon's own frame (the group rotation carries them with the icon).
// Measured with the blur test (OPTICAL-ALIGNMENT R1 / checklist 1 and 4): arrows carry their
// visual weight toward the head, so they move back toward the tail; the check's weight sits low.
const OPTICAL_NUDGE = new Map<StrokeIconDef, [number, number]>([
  [strokeIcons["arrow-right"], [-1.6, 0]], // arrow-right: weight +1.63 units right of centre
  [strokeIcons["arrow-down"], [-1.6, 0]],
  [strokeIcons["arrow-left"], [-1.6, 0]],
  [strokeIcons["arrow-up"], [-1.6, 0]],
  [strokeIcons.check, [0, -0.9]], // check: weight +0.94 units below centre
]);

function nudgeOf(def: StrokeIconDef): [number, number] {
  return OPTICAL_NUDGE.get(def) ?? [0, 0];
}

function isSeg(v: unknown): v is Seg {
  return Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === "number" && Number.isFinite(n));
}

// Registers a custom icon. Throws a TypeError unless it has exactly three finite line segments.
export function defineStrokeIcon(name: string, def: StrokeIconDef): void {
  if (!name) throw new TypeError("defineStrokeIcon: name must be a non-empty string");
  if (!Array.isArray(def.lines) || def.lines.length !== 3 || !def.lines.every(isSeg)) {
    throw new TypeError(`defineStrokeIcon("${name}"): lines must be exactly 3 [x1, y1, x2, y2] segments`);
  }
  if (def.hidden !== undefined && (!Array.isArray(def.hidden) || def.hidden.length !== 3)) {
    throw new TypeError(`defineStrokeIcon("${name}"): hidden must have exactly 3 booleans`);
  }
  strokeIcons[name] = def;
}

const warnedNames = new Set<string>();

function resolveStrokeIcon(name: string): StrokeIconDef {
  if (Object.prototype.hasOwnProperty.call(strokeIcons, name)) return strokeIcons[name];
  if (process.env.NODE_ENV !== "production" && !warnedNames.has(name)) {
    warnedNames.add(name);
    console.warn(`StrokeMorphIcon: unknown name "${name}", rendering "dot" instead.`);
  }
  return strokeIcons.dot;
}

// Effective geometry: hidden lines collapse onto the centroid of the visible endpoints.
const effCache = new WeakMap<StrokeIconDef, Seg[]>();

function effOf(def: StrokeIconDef): Seg[] {
  const cached = effCache.get(def);
  if (cached) return cached;
  const visible = [0, 1, 2].map((i) => !def.hidden?.[i]);
  let sx = 0;
  let sy = 0;
  let n = 0;
  def.lines.forEach(([x1, y1, x2, y2], i) => {
    if (!visible[i]) return;
    sx += x1 + x2;
    sy += y1 + y2;
    n += 2;
  });
  const cx = n ? sx / n : 12;
  const cy = n ? sy / n : 12;
  const eff = def.lines.map((seg, i): Seg => (visible[i] ? seg : [cx, cy, cx, cy]));
  effCache.set(def, eff);
  return eff;
}

function visibleOf(def: StrokeIconDef): boolean[] {
  return [0, 1, 2].map((i) => !def.hidden?.[i]);
}

interface Assignment {
  perm: number[]; // source line i goes to target line perm[i]
  flip: boolean[]; // swap that line's endpoints
}

const PERMS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

// Best endpoint matching: 6 permutations, and per line the cheaper of the 2 endpoint flips
// (the 8 flip combinations reduce to this because each line's flip is independent).
function bestAssignment(src: Seg[], dst: Seg[]): Assignment {
  let best: Assignment = { perm: [0, 1, 2], flip: [false, false, false] };
  let bestCost = Infinity;
  for (const perm of PERMS) {
    let total = 0;
    const flip: boolean[] = [];
    for (let i = 0; i < 3; i++) {
      const [ax1, ay1, ax2, ay2] = src[i];
      const [bx1, by1, bx2, by2] = dst[perm[i]];
      const straight = (ax1 - bx1) ** 2 + (ay1 - by1) ** 2 + (ax2 - bx2) ** 2 + (ay2 - by2) ** 2;
      const crossed = (ax1 - bx2) ** 2 + (ay1 - by2) ** 2 + (ax2 - bx1) ** 2 + (ay2 - by1) ** 2;
      flip.push(crossed < straight);
      total += Math.min(straight, crossed);
    }
    if (total < bestCost) {
      bestCost = total;
      best = { perm: [...perm], flip };
    }
  }
  return best;
}

// Memoised per (from, to) pair of defs. Used when the icon has settled on `from`.
const matchCache = new WeakMap<StrokeIconDef, WeakMap<StrokeIconDef, Assignment>>();

function canonicalMatch(from: StrokeIconDef, to: StrokeIconDef): Assignment {
  let inner = matchCache.get(from);
  if (!inner) {
    inner = new WeakMap();
    matchCache.set(from, inner);
  }
  const cached = inner.get(to);
  if (cached) return cached;
  const result = bestAssignment(effOf(from), effOf(to));
  inner.set(to, result);
  return result;
}

// Shortest signed rotation from `from` to `to` (degrees), in (-180, 180].
function shortestDelta(from: number, to: number): number {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

// Attributes are written to 2 decimals (0.005 of a 24-unit box). Finer precision only adds settle time.
const fmt = (v: number) => String(Math.round(v * 100) / 100);
const COORDS = ["x1", "y1", "x2", "y2"] as const;

interface MorphEls {
  group: SVGGElement;
  lines: (SVGLineElement | null)[];
}

// Owns the imperative morph. React renders once; every frame writes attributes through refs.
class Morph {
  private els: MorphEls | null = null;
  private cur = new Float64Array(12);
  private from = new Float64Array(12);
  private to = new Float64Array(12);
  private curAngle: number;
  private fromAngle: number;
  private toAngle: number;
  private curScale = 1;
  private fromScale = 1;
  private toScale = 1;
  private curNudge: [number, number];
  private fromNudge: [number, number];
  private toNudge: [number, number];
  private slotLine = [0, 1, 2]; // settled: element s shows canonical line slotLine[s]
  private targetLine = [0, 1, 2];
  private visibleTo = [true, true, true];
  private spring: SpringState = { x: 0, v: 0 };
  private written: (string | undefined)[] = [];
  private strokeWidth = 2;
  private active = false;
  private cfg = DEFAULT_SPRING;
  target: StrokeIconDef;

  constructor(def: StrokeIconDef) {
    this.target = def;
    effOf(def).forEach((seg, s) => this.to.set(seg, s * 4));
    this.cur.set(this.to);
    this.from.set(this.to);
    this.curAngle = this.fromAngle = this.toAngle = def.rotation ?? 0;
    this.curScale = this.fromScale = this.toScale = def.strokeScale ?? 1;
    this.curNudge = this.fromNudge = this.toNudge = nudgeOf(def);
  }

  bind(els: MorphEls) {
    this.els = els;
    this.paint(1);
  }

  setConfig(cfg: { stiffness: number; damping: number; mass: number }) {
    this.cfg = cfg;
  }

  setStrokeWidth(strokeWidth: number) {
    this.strokeWidth = strokeWidth;
    this.paint(this.active ? this.spring.x : 1);
  }

  retarget(next: StrokeIconDef, reduce: boolean) {
    const prev = this.target;
    const sameGroup = !!next.group && next.group === prev.group;
    this.target = next;

    if (!sameGroup) {
      let assignment: Assignment;
      if (this.active) {
        // Mid-flight: match from the current lerped geometry, not from a settled def.
        const current: Seg[] = [0, 1, 2].map((s) => [
          this.cur[s * 4],
          this.cur[s * 4 + 1],
          this.cur[s * 4 + 2],
          this.cur[s * 4 + 3],
        ]);
        assignment = bestAssignment(current, effOf(next));
      } else {
        assignment = canonicalMatch(prev, next);
      }
      const eff = effOf(next);
      const visible = visibleOf(next);
      for (let s = 0; s < 3; s++) {
        const c = this.active ? s : this.slotLine[s];
        const t = this.active ? assignment.perm[s] : assignment.perm[c];
        const flip = this.active ? assignment.flip[s] : assignment.flip[c];
        this.targetLine[s] = t;
        const [x1, y1, x2, y2] = eff[t];
        const seg: Seg = flip ? [x2, y2, x1, y1] : [x1, y1, x2, y2];
        this.to.set(seg, s * 4);
        this.visibleTo[s] = visible[t];
      }
      // A line that changes visibility fades over 120ms ease-out, or instantly when reduced.
      this.applyVisibility(reduce);
    }

    this.fromAngle = this.curAngle;
    this.fromScale = this.curScale;
    this.fromNudge = [this.curNudge[0], this.curNudge[1]];
    this.from.set(this.cur);
    this.toAngle = this.curAngle + shortestDelta(this.curAngle, next.rotation ?? 0);
    this.toScale = next.strokeScale ?? 1;
    this.toNudge = nudgeOf(next);

    if (reduce) {
      this.settle();
      return;
    }
    this.spring.x = 0; // keep the velocity so an interrupted move carries its momentum
    this.active = true;
  }

  private applyVisibility(reduce: boolean) {
    const els = this.els;
    if (!els) return;
    for (let s = 0; s < 3; s++) {
      const line = els.lines[s];
      if (!line) continue;
      line.style.transition = reduce ? "none" : `opacity 120ms ${easeCss.out}`;
      line.style.opacity = this.visibleTo[s] ? "1" : "0";
    }
  }

  // Frame step for useVisibleLoop. Returns false when idle.
  step(dt: number): boolean {
    if (!this.active) return false;
    stepSpring(this.spring, 1, this.cfg, dt);
    if (Math.abs(this.spring.x - 1) < 5e-4 && Math.abs(this.spring.v) < 5e-3) {
      this.settle();
      return false;
    }
    this.paint(this.spring.x);
    return true;
  }

  // Snap to the exact canonical geometry of the target and go idle.
  private settle() {
    const eff = effOf(this.target);
    for (let s = 0; s < 3; s++) {
      this.slotLine[s] = this.targetLine[s];
      const seg = eff[this.targetLine[s]];
      this.to.set(seg, s * 4);
    }
    this.from.set(this.to);
    this.fromAngle = this.toAngle;
    this.curAngle = this.toAngle;
    this.fromScale = this.toScale;
    this.curScale = this.toScale;
    this.fromNudge = [this.toNudge[0], this.toNudge[1]];
    this.curNudge = [this.toNudge[0], this.toNudge[1]];
    this.active = false;
    this.spring.x = 1;
    this.spring.v = 0;
    this.paint(1);
  }

  private paint(p: number) {
    const els = this.els;
    if (!els) return;
    for (let s = 0; s < 3; s++) {
      const line = els.lines[s];
      for (let k = 0; k < 4; k++) {
        const i = s * 4 + k;
        const v = this.from[i] + (this.to[i] - this.from[i]) * p;
        this.cur[i] = v;
        const str = fmt(v);
        if (line && this.written[i] !== str) {
          line.setAttribute(COORDS[k], str);
          this.written[i] = str;
        }
      }
    }
    this.curAngle = this.fromAngle + (this.toAngle - this.fromAngle) * p;
    this.curScale = this.fromScale + (this.toScale - this.fromScale) * p;
    const nx = this.fromNudge[0] + (this.toNudge[0] - this.fromNudge[0]) * p;
    const ny = this.fromNudge[1] + (this.toNudge[1] - this.fromNudge[1]) * p;
    this.curNudge = [nx, ny];
    const transform = `rotate(${fmt(this.curAngle)} 12 12) translate(${fmt(nx)} ${fmt(ny)})`;
    if (this.written[12] !== transform) {
      els.group.setAttribute("transform", transform);
      this.written[12] = transform;
    }
    const sw = fmt(this.strokeWidth * this.curScale);
    if (this.written[13] !== sw) {
      els.group.setAttribute("stroke-width", sw);
      this.written[13] = sw;
    }
  }
}

export function StrokeMorphIcon({
  name,
  size = 24,
  strokeWidth = 2,
  color = "currentColor",
  spring,
  spin,
  label,
  className,
}: StrokeMorphIconProps) {
  const reduceMotion = useReducedMotion() === true;
  const def = resolveStrokeIcon(name);

  // Initial markup only. After mount, attributes are owned by the Morph, so these
  // constants never change and React never overwrites an in-flight frame.
  const [initial] = useState(() => {
    const eff = effOf(def);
    const visible = visibleOf(def);
    return {
      segs: eff,
      visible,
      transform: `rotate(${def.rotation ?? 0} 12 12) translate(${nudgeOf(def).map(fmt).join(" ")})`,
      strokeWidth: fmt(strokeWidth * (def.strokeScale ?? 1)),
    };
  });
  const [morph] = useState(() => new Morph(def));

  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([null, null, null]);

  // The <svg> stays the root (icon-with-label rules target `>svg`). The loop hook only reads
  // the element's box and dataset, which SVG elements also have.
  const loop = useVisibleLoop(svgRef as RefObject<HTMLElement | null>, (dt) => morph.step(dt));

  useLayoutEffect(() => {
    if (!groupRef.current) return;
    morph.bind({ group: groupRef.current, lines: lineRefs.current });
  }, [morph]);

  useLayoutEffect(() => {
    morph.setConfig(spring ?? DEFAULT_SPRING);
  });

  useLayoutEffect(() => {
    if (morph.target === def) return;
    morph.retarget(def, reduceMotion);
    if (!reduceMotion) loop.wake();
  }, [def, reduceMotion, morph, loop]);

  useLayoutEffect(() => {
    morph.setStrokeWidth(strokeWidth);
  }, [morph, strokeWidth]);

  const spinning = (spin ?? def.spin) === true;

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0", className)}
    >
      <g
        className={spinning ? "motion-safe:animate-spin" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "12px 12px" }}
      >
        <g ref={groupRef} strokeWidth={initial.strokeWidth} transform={initial.transform}>
          {initial.segs.map(([x1, y1, x2, y2], i) => (
            <line
              key={i}
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              style={{ opacity: initial.visible[i] ? 1 : 0 }}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
"use client";

import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";

export interface VisibleLoopOptions {
  enabled?: boolean;
  fpsCap?: number;
  rootMargin?: string;
}

/**
 * Runs `frame(dt, t)` on requestAnimationFrame while the element is near the viewport,
 * the tab is visible and `enabled` is not false. Return `false` from `frame` to go idle
 * until `wake()` is called. Writes `data-loop` on the element: running, idle or paused.
 */
export function useVisibleLoop(
  ref: RefObject<HTMLElement | null>,
  frame: (dt: number, t: number) => boolean | void,
  opts?: VisibleLoopOptions,
): { wake: () => void } {
  const enabled = opts?.enabled !== false;
  const fpsCap = opts?.fpsCap ?? 0;
  const rootMargin = opts?.rootMargin ?? "96px";

  const frameRef = useRef(frame);
  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  const wakeRef = useRef<() => void>(() => {});
  const wake = useCallback(() => wakeRef.current(), []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    let wants = true; // false once the frame callback returns false
    let inView = false;
    let raf = 0;
    let last = 0;
    let t = 0;
    const minFrame = fpsCap > 0 ? 1000 / fpsCap : 0;

    const canRun = () => enabled && inView && document.visibilityState === "visible";
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const update = () => {
      if (!enabled) {
        stop();
        el.dataset.loop = "paused";
        return;
      }
      if (!wants) {
        stop();
        el.dataset.loop = "idle";
        return;
      }
      if (!canRun()) {
        stop();
        el.dataset.loop = "paused";
        return;
      }
      el.dataset.loop = "running";
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!canRun() || !wants) {
        update();
        return;
      }
      const elapsed = now - last;
      if (minFrame && elapsed < minFrame - 0.5) {
        raf = requestAnimationFrame(tick);
        return;
      }
      last = now;
      const dt = Math.min(0.05, Math.max(0, elapsed / 1000));
      t += dt;
      const keep = frameRef.current(dt, t);
      if (keep === false) {
        wants = false;
        update();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { rootMargin },
    );
    observer.observe(el);

    const onVisibility = () => update();
    document.addEventListener("visibilitychange", onVisibility);

    wakeRef.current = () => {
      wants = true;
      update();
    };

    update();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wakeRef.current = () => {};
    };
  }, [ref, enabled, fpsCap, rootMargin]);

  return useMemo(() => ({ wake }), [wake]);
}

// matchMedia based check. False on the server.
export function isCoarsePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}
// Pure spring math, no React. Units: stiffness k, damping d (coefficient), mass m, time in seconds.

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SpringState {
  x: number;
  v: number;
}

// Damping ratio zeta = d / (2 * sqrt(k * m)).
export function dampingRatio(c: SpringConfig): number {
  return c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
}

// Exact solution of y'' = -(k/m) y - (d/m) y' for displacement y0 and velocity v0 at time t.
// Returns displacement and velocity together so stepping can be exact, not integrated.
function solveLinear(t: number, c: SpringConfig, y0: number, v0: number): { y: number; v: number } {
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const z = dampingRatio(c);

  if (Math.abs(z - 1) < 1e-9) {
    // Critically damped.
    const e = Math.exp(-w0 * t);
    const b = v0 + w0 * y0;
    return { y: e * (y0 + b * t), v: e * (b - w0 * (y0 + b * t)) };
  }
  if (z < 1) {
    // Underdamped.
    const wd = w0 * Math.sqrt(1 - z * z);
    const a = z * w0;
    const B = (v0 + a * y0) / wd;
    const e = Math.exp(-a * t);
    const cos = Math.cos(wd * t);
    const sin = Math.sin(wd * t);
    return {
      y: e * (y0 * cos + B * sin),
      v: e * (-a * (y0 * cos + B * sin) + wd * (-y0 * sin + B * cos)),
    };
  }
  // Overdamped.
  const s = w0 * Math.sqrt(z * z - 1);
  const r1 = -z * w0 + s;
  const r2 = -z * w0 - s;
  const B = (v0 - r1 * y0) / (r2 - r1);
  const A = y0 - B;
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return { y: A * e1 + B * e2, v: A * r1 * e1 + B * r2 * e2 };
}

// Analytic position at time t for a spring from `from` to `to` with initial velocity v0.
export function springAt(t: number, c: SpringConfig, from = 0, to = 1, v0 = 0): number {
  return to + solveLinear(t, c, from - to, v0).y;
}

// Overshoot as a fraction of the total travel. Zero when critically or overdamped.
export function overshoot(c: SpringConfig): number {
  const z = dampingRatio(c);
  if (z >= 1) return 0;
  return Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z));
}

// Seconds until the spring stays within epsilon of its target (fraction of travel).
// Found by scanning backwards from a bound derived from the slowest decay rate.
export function settleTime(c: SpringConfig, epsilon = 0.001): number {
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const z = dampingRatio(c);
  const slowest = z < 1 ? z * w0 : (z - Math.sqrt(z * z - 1)) * w0;
  const tEnd = (Math.log(1 / epsilon) / slowest) * 1.5 + 0.05;
  const steps = 4000;
  const dt = tEnd / steps;
  const band = epsilon;
  let last = 0;
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    if (Math.abs(springAt(t, c, 1, 0, 0)) >= band) last = t;
  }
  return last + dt;
}

// Advances the state by dt towards `target`. Uses the exact solution of the linear spring
// (no integration), so it tracks springAt to rounding error at any step size and stays stable
// for stiff configs where a fixed-step integrator drifts.
export function stepSpring(s: SpringState, target: number, c: SpringConfig, dt: number): void {
  if (dt <= 0) return;
  const r = solveLinear(dt, c, s.x - target, s.v);
  s.x = target + r.y;
  s.v = r.v;
}
