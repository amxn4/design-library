"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * SELECTION ACTIONS — a contextual AI bar under selected text
 *
 * A pill toolbar anchors beneath the last line of a highlighted
 * passage and stays centred on it while the text reflows. Type
 * an instruction or pick an action; the bar morphs into a
 * shimmering "Improving…" state, the rewrite streams into the
 * highlight out of a soft blur, and Keep / Discard / Retry
 * appear. A chevron reveals more actions. The bar's width
 * animates between every state.
 *
 * Keyboard: Tab through controls, Enter submits the instruction,
 * Esc collapses the extra actions, clears the instruction, or
 * discards a pending rewrite.
 *
 * Props
 *   lead        plain text before the selection
 *   original    the selected text
 *   rewrite     default text streamed in by an action
 *   actions     { primary, more } action buttons (icon + label)
 *   labels      copy for Keep / Discard / input placeholder
 *   onAction    called with the action name when one runs
 *   onKeep / onDiscard   called with the resolved text
 *
 * Themed with the shadcn variables (popover, foreground, muted,
 * accent, border, primary, ring) for light and dark.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes sa-pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@keyframes sa-shimmer{from{background-position:150% center}to{background-position:-50% center}}
@keyframes sa-caret{0%,100%{opacity:1}50%{opacity:0}}
@keyframes sa-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){[style*="sa-pop"],[style*="sa-shimmer"],[style*="sa-caret"]{animation:none!important}}
`;

const EASE = "cubic-bezier(0.23,1,0.32,1)";

/** A single action in the bar. With `action` it runs an edit (`busyLabel` is the gerund shown
 *  while it runs, `result` overrides `rewrite`); without it the button only calls `onAction(id)`. */
export type SelectionAction = {
  id: string;
  label: string;
  icon: ReactNode;
  action?: string;
  busyLabel?: string;
  result?: string;
};

/** `primary` actions are always visible; `more` reveal behind the chevron. */
export type SelectionActionSet = {
  primary: SelectionAction[];
  more: SelectionAction[];
};

export type SelectionActionsLabels = {
  keep: string;
  discard: string;
  retry: string;
  placeholder: string;
  send: string;
  working: string;
  moreActions: string;
  fewerActions: string;
};

export type SelectionActionsProps = {
  /** plain text shown before the selection */
  lead?: string;
  /** the highlighted (selected) text */
  original: string;
  /** default text streamed into the selection when an action runs */
  rewrite: string;
  /** the AI actions offered in the bar */
  actions: SelectionActionSet;
  /** copy for buttons and the instruction input */
  labels?: Partial<SelectionActionsLabels>;
  /** delay before the bar appears, ms */
  revealDelay?: number;
  /** "thinking" time before the rewrite starts streaming, ms */
  thinkMs?: number;
  /** called with the action name (or typed instruction) whenever an edit runs */
  onAction?: (action: string) => void;
  /** called with the accepted text */
  onKeep?: (text: string) => void;
  /** called with the restored text */
  onDiscard?: (text: string) => void;
  className?: string;
};

const DEFAULT_LABELS: SelectionActionsLabels = {
  keep: "Keep",
  discard: "Discard",
  retry: "Try again",
  placeholder: "Describe edits",
  send: "Send edit instruction",
  working: "Editing",
  moreActions: "Show more actions",
  fewerActions: "Show fewer actions",
};

type Mode = "idle" | "thinking" | "streaming" | "result";

/** 14px stroke icon wrapper for action icons supplied by the demo. */
export function ActionIcon({ children, size = 14, strokeWidth = 1.8 }: { children: ReactNode; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const ui = {
  send: <ActionIcon size={16} strokeWidth={2.4}><path d="M12 19V5M5 12l7-7 7 7" /></ActionIcon>,
  chevron: <ActionIcon><path d="M9 6l6 6-6 6" /></ActionIcon>,
  check: <ActionIcon strokeWidth={2.2}><path d="M5 13l4 4L19 7" /></ActionIcon>,
  close: <ActionIcon><path d="M6 6l12 12M18 6L6 18" /></ActionIcon>,
  retry: <ActionIcon><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /></ActionIcon>,
};

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const quiet = `inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[12px] leading-none text-foreground transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.96] ${ring}`;

/* ---------- inline atoms ---------- */

function Shimmer({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-block bg-gradient-to-r from-muted-foreground via-foreground to-muted-foreground bg-clip-text text-transparent"
      style={{ backgroundSize: "200% 100%", animation: "sa-shimmer 1.8s linear infinite" }}
    >
      {children}
    </span>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Reveals text quickly; the leading edge resolves out of a soft blur. */
function StreamText({ text, onProgress, onDone, charsPerTick = 2, tickMs = 9, blurTail = 6 }: { text: string; onProgress?: () => void; onDone?: () => void; charsPerTick?: number; tickMs?: number; blurTail?: number }) {
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(0);
  const progressRef = useRef(onProgress);
  const doneRef = useRef(onDone);
  progressRef.current = onProgress;
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced) {
      setCount(text.length);
      progressRef.current?.();
      doneRef.current?.();
      return;
    }
    setCount(0);
    let i = 0;
    const id = setInterval(() => {
      i = Math.min(i + charsPerTick, text.length);
      setCount(i);
      progressRef.current?.();
      if (i >= text.length) {
        clearInterval(id);
        doneRef.current?.();
      }
    }, tickMs);
    return () => clearInterval(id);
  }, [text, charsPerTick, tickMs, reduced]);

  const streaming = count < text.length;
  const shown = text.slice(0, count);
  const split = streaming ? Math.max(0, shown.length - blurTail) : shown.length;

  return (
    <span>
      {shown.slice(0, split)}
      {split < shown.length && (
        <span style={{ filter: "blur(1.6px)", WebkitMaskImage: "linear-gradient(to right, #000 20%, rgba(0,0,0,.2))", maskImage: "linear-gradient(to right, #000 20%, rgba(0,0,0,.2))" }}>
          {shown.slice(split)}
        </span>
      )}
      <span
        aria-hidden
        className="ml-[1.5px] inline-block h-[1.05em] w-[2px] translate-y-[-0.5px] rounded-[1px] bg-foreground align-text-bottom"
        style={{ animation: streaming ? "none" : "sa-caret 1s step-end infinite" }}
      />
    </span>
  );
}

/* ---------- bar ---------- */

export default function SelectionActions({
  lead = "",
  original,
  rewrite,
  actions,
  labels,
  revealDelay = 280,
  thinkMs = 700,
  onAction,
  onKeep,
  onDiscard,
  className = "",
}: SelectionActionsProps) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const [current, setCurrent] = useState(original);
  const [result, setResult] = useState(rewrite);
  const [shown, setShown] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [action, setAction] = useState("");
  const [prompt, setPrompt] = useState("");
  const [typingWidth, setTypingWidth] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0 });
  const [positioned, setPositioned] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<number | null>(null);
  const previousModeRef = useRef<Mode>("idle");
  const lastWidthRef = useRef(0);
  const widthAnimationRef = useRef<Animation | null>(null);

  useEffect(() => setCurrent(original), [original]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShown(true), revealDelay);
    return () => window.clearTimeout(timer);
  }, [revealDelay]);

  useEffect(() => {
    if (mode !== "thinking") return;
    const timer = window.setTimeout(() => setMode("streaming"), thinkMs);
    return () => window.clearTimeout(timer);
  }, [mode, thinkMs]);

  /* move focus to Keep once the rewrite lands, if the edit was started from the bar */
  const hadFocusRef = useRef(false);
  useEffect(() => {
    if (mode === "result" && hadFocusRef.current) keepRef.current?.focus({ preventScroll: true });
  }, [mode]);

  /* attach beneath the final selected line, centred on the whole selection;
     rAF batches measurements while streaming text reflows */
  const place = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const host = hostRef.current;
      const selection = selectionRef.current;
      if (!host || !selection) return;
      const bounds = selection.getBoundingClientRect();
      const lines = Array.from(selection.getClientRects());
      const lastLine = lines[lines.length - 1];
      if (!lastLine) return;
      const hostBounds = host.getBoundingClientRect();
      const next = {
        x: Math.round(bounds.left - hostBounds.left + bounds.width / 2),
        y: Math.round(lastLine.bottom - hostBounds.top + 8),
      };
      setAnchor((c) => (c.x === next.x && c.y === next.y ? c : next));
      setPositioned(true);
    });
  }, []);

  useLayoutEffect(() => {
    place();
  }, [mode, current, place]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(place);
    observer.observe(host);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [place]);

  /* when the content swaps between idle / busy / result, animate from the last
     rendered width to the new intrinsic width before the browser paints */
  useLayoutEffect(() => {
    const bar = barRef.current;
    const content = contentRef.current;
    if (!bar || !content) return;
    const nextWidth = Math.ceil(content.getBoundingClientRect().width) + 8;
    const previousWidth = lastWidthRef.current || Math.ceil(bar.getBoundingClientRect().width);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && previousModeRef.current !== mode && Math.abs(nextWidth - previousWidth) > 1) {
      widthAnimationRef.current?.cancel();
      const animation = bar.animate([{ width: `${previousWidth}px` }, { width: `${nextWidth}px` }], { duration: 320, easing: EASE });
      widthAnimationRef.current = animation;
      animation.onfinish = () => {
        lastWidthRef.current = nextWidth;
        widthAnimationRef.current = null;
      };
    } else {
      lastWidthRef.current = nextWidth;
    }
    previousModeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => {
      if (widthAnimationRef.current?.playState === "running") return;
      lastWidthRef.current = Math.ceil(content.getBoundingClientRect().width) + 8;
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
      widthAnimationRef.current?.cancel();
    };
  }, []);

  const all = [...actions.primary, ...actions.more];

  const run = (nextAction: string) => {
    const match = all.find((a) => a.action === nextAction);
    hadFocusRef.current = !!barRef.current?.contains(document.activeElement);
    setResult(match?.result ?? rewrite);
    setAction(nextAction);
    setExpanded(false);
    setMode("thinking");
    onAction?.(nextAction);
  };

  const backToIdle = () => {
    setExpanded(false);
    setPrompt("");
    setTypingWidth(null);
    setMode("idle");
  };
  const keep = () => {
    setCurrent(result);
    onKeep?.(result);
    backToIdle();
  };
  const discard = () => {
    onDiscard?.(current);
    backToIdle();
  };

  const busy = mode === "thinking" || mode === "streaming";
  const visible = shown && positioned;
  const hasPrompt = prompt.trim().length > 0;
  const busyLabel = all.find((a) => a.action === action)?.busyLabel ?? copy.working;

  const renderAction = (item: SelectionAction, hidden = false) => (
    <button key={item.id} type="button" tabIndex={hidden ? -1 : undefined} className={quiet} onClick={item.action ? () => run(item.action!) : () => onAction?.(item.id)}>
      {item.icon}
      {item.label}
    </button>
  );

  return (
    <div className={`w-full max-w-[460px] ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <div ref={hostRef} className="relative pb-14">
        <p className="text-[13.5px] leading-relaxed text-foreground">
          {lead}
          <span ref={selectionRef} className="rounded-[3px] bg-primary/10 text-foreground [box-decoration-break:clone] [-webkit-box-decoration-break:clone] dark:bg-primary/20">
            {mode === "streaming" ? (
              <StreamText text={result} onProgress={place} onDone={() => setMode("result")} />
            ) : mode === "result" ? (
              result
            ) : (
              current
            )}
          </span>
        </p>
        <span className="sr-only" aria-live="polite">
          {mode === "thinking" ? `${busyLabel}…` : mode === "result" ? result : ""}
        </span>

        <div
          className="absolute left-0 top-0 z-10"
          style={{
            transform: `translate3d(${anchor.x}px, ${anchor.y}px, 0) translateX(-50%)`,
            transition: "transform 320ms cubic-bezier(0.77,0,0.175,1), opacity 180ms ease-out",
            opacity: visible ? 1 : 0,
            pointerEvents: visible ? "auto" : "none",
            willChange: "transform",
          }}
        >
          {/* a 36px pill wraps 28px controls at a 4px inset, so the radii stay concentric */}
          <div
            ref={barRef}
            role="toolbar"
            aria-label="Edit selection"
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              if (mode === "result") discard();
              else if (expanded) setExpanded(false);
              else if (prompt) {
                setPrompt("");
                setTypingWidth(null);
              } else return;
              e.preventDefault();
            }}
            className="flex h-9 w-fit max-w-[calc(100vw-48px)] items-center justify-center gap-0.5 overflow-hidden rounded-full bg-popover p-1 text-popover-foreground shadow-[0_10px_30px_-8px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.06)] ring-1 ring-border dark:shadow-[0_10px_30px_-6px_rgba(0,0,0,0.6)] dark:ring-white/10"
            style={{
              width: mode === "idle" && hasPrompt && typingWidth ? typingWidth : undefined,
              ...(visible ? { animation: `sa-pop 220ms ${EASE} both` } : {}),
            }}
          >
            <div
              ref={contentRef}
              className="flex w-fit shrink-0 items-center justify-center gap-0.5"
              style={{ width: mode === "idle" && hasPrompt && typingWidth ? typingWidth - 8 : undefined }}
            >
              {busy && (
                <span className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap px-2.5 text-[12.5px] text-muted-foreground">
                  <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-full border-[1.5px] border-border border-t-muted-foreground"
                    style={{ animation: "sa-spin 700ms linear infinite" }}
                  />
                  {mode === "thinking" ? <Shimmer>{busyLabel}…</Shimmer> : <span>{busyLabel}…</span>}
                </span>
              )}

              {mode === "result" && (
                <>
                  <button
                    ref={keepRef}
                    type="button"
                    onClick={keep}
                    className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 text-[12.5px] leading-none text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover`}
                  >
                    {ui.check}
                    {copy.keep}
                  </button>
                  <button type="button" className={quiet} onClick={discard}>
                    {ui.close}
                    {copy.discard}
                  </button>
                  <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border" />
                  <button
                    type="button"
                    aria-label={copy.retry}
                    title={copy.retry}
                    onClick={() => run(action)}
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground active:scale-[0.96] ${ring}`}
                  >
                    {ui.retry}
                  </button>
                </>
              )}

              {mode === "idle" && (
                <>
                  <div
                    className="flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,transform] duration-[400ms]"
                    style={{
                      maxWidth: expanded ? 0 : hasPrompt && typingWidth ? typingWidth - 40 : 145,
                      opacity: expanded ? 0 : 1,
                      transform: expanded ? "translateX(-8px)" : "translateX(0)",
                      transitionTimingFunction: EASE,
                    }}
                  >
                    <form
                      className="flex h-7 shrink-0 items-center transition-[width] duration-[400ms]"
                      style={{ width: hasPrompt && typingWidth ? typingWidth - 40 : 145, transitionTimingFunction: EASE }}
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (hasPrompt) run(prompt.trim());
                      }}
                    >
                      <input
                        value={prompt}
                        tabIndex={expanded ? -1 : 0}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (!prompt.trim() && next.trim()) setTypingWidth(Math.ceil(barRef.current?.getBoundingClientRect().width ?? 0));
                          else if (!next.trim()) setTypingWidth(null);
                          setPrompt(next);
                        }}
                        aria-label={copy.placeholder}
                        placeholder={copy.placeholder}
                        className="h-7 w-full rounded-full bg-transparent pl-3 pr-2.5 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:bg-muted/60"
                      />
                    </form>
                  </div>

                  <div
                    className="flex min-w-0 items-center gap-0.5 overflow-hidden transition-[max-width,opacity,transform] duration-[400ms]"
                    style={{
                      maxWidth: hasPrompt ? 0 : expanded ? 480 : 240,
                      opacity: hasPrompt ? 0 : 1,
                      transform: hasPrompt ? "translateX(-8px)" : "translateX(0)",
                      transitionTimingFunction: EASE,
                    }}
                    aria-hidden={hasPrompt || undefined}
                  >
                    {!expanded && <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-border" />}
                    {actions.primary.map((item) => renderAction(item, hasPrompt))}

                    <div
                      className="flex min-w-0 items-center gap-0.5 overflow-hidden transition-[max-width,opacity,margin] duration-[400ms]"
                      style={{ maxWidth: expanded ? 280 : 0, opacity: expanded ? 1 : 0, marginLeft: expanded ? 2 : 0, transitionTimingFunction: EASE }}
                      aria-hidden={!expanded || undefined}
                    >
                      {actions.more.map((item) => renderAction(item, !expanded || hasPrompt))}
                    </div>

                    {actions.more.length > 0 && (
                      <>
                        <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-border" />
                        <button
                          type="button"
                          aria-label={expanded ? copy.fewerActions : copy.moreActions}
                          aria-expanded={expanded}
                          tabIndex={hasPrompt ? -1 : undefined}
                          onClick={() => setExpanded((v) => !v)}
                          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-foreground transition-[background-color,transform] duration-200 hover:bg-accent active:scale-[0.96] ${ring}`}
                        >
                          <span className="flex transition-transform duration-[400ms]" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transitionTimingFunction: EASE }}>
                            {ui.chevron}
                          </span>
                        </button>
                      </>
                    )}
                  </div>

                  <div
                    className="flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,transform] duration-[400ms]"
                    style={{
                      maxWidth: hasPrompt ? 30 : 0,
                      opacity: hasPrompt ? 1 : 0,
                      transform: hasPrompt ? "scale(1)" : "scale(0.88)",
                      transitionTimingFunction: EASE,
                    }}
                  >
                    <button
                      type="button"
                      aria-label={copy.send}
                      tabIndex={hasPrompt ? 0 : -1}
                      onClick={() => hasPrompt && run(prompt.trim())}
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[opacity,transform] duration-200 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {ui.send}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
