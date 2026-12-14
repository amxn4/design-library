"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "@/lib/utils"
import { createPortal } from "react-dom"

// ---- inlined from packages/registry/registry/lib/motion.ts ----
/**
 * Motiq shared primitives — small, dependency-free hooks/utilities reused
 * across workflow components so each one doesn't re-implement reduced-motion,
 * offscreen pausing, or locale number formatting. Installs as editable source
 * (`@motiq/primitives`). No React import of `motion` here — this is engine-
 * agnostic. Clean-room original.
 */

/**
 * SSR-safe `prefers-reduced-motion`. Reads synchronously on the client so a
 * reduced-motion user never sees a frame of motion; the value is never rendered
 * into markup, so there is no hydration-mismatch risk.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * Scroll `el` into view within its NEAREST scrollable ancestor only — never the
 * window/page. `element.scrollIntoView()` bubbles through every scroll container
 * up to the document, so a live feed/timeline that follows its active row would
 * yank the WHOLE PAGE to itself (e.g. a "Running" demo advancing steps inside a
 * catalog card). This scrolls just the owning scroll region and no-ops when the
 * element has no scrollable ancestor, so it can never move the page.
 */
export function scrollIntoViewWithin(
  el: HTMLElement | null | undefined,
  { smooth = false, margin = 8 }: { smooth?: boolean; margin?: number } = {},
): void {
  if (!el || typeof el.getBoundingClientRect !== "function" || typeof window === "undefined") return;
  let c: HTMLElement | null = el.parentElement;
  while (c) {
    const oy = getComputedStyle(c).overflowY;
    if ((oy === "auto" || oy === "scroll") && c.scrollHeight > c.clientHeight + 1) break;
    c = c.parentElement;
  }
  if (!c) return; // no inner scroll region → do nothing (never scroll the page)
  const er = el.getBoundingClientRect();
  const cr = c.getBoundingClientRect();
  let delta = 0;
  if (er.top < cr.top + margin) delta = er.top - cr.top - margin;
  else if (er.bottom > cr.bottom - margin) delta = er.bottom - cr.bottom + margin;
  if (delta === 0) return;
  if (smooth && typeof c.scrollTo === "function") c.scrollTo({ top: c.scrollTop + delta, behavior: "smooth" });
  else c.scrollTop += delta;
}

/**
 * Returns whether the referenced element is currently worth animating — i.e.
 * on-screen AND the tab is visible. Use it to pause per-frame work, autoplay,
 * or streaming when the component scrolls away or the tab is backgrounded.
 */
export function useVisibilityPause<T extends Element>(
  ref: React.RefObject<T | null>,
  { threshold = 0.1 }: { threshold?: number } = {},
): boolean {
  const [onScreen, setOnScreen] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setOnScreen(entries.some((e) => e.isIntersecting)),
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState !== "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return onScreen && tabVisible;
}

export interface FormatNumberOptions {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** "standard" | "compact" (e.g. 12.3K, 4.1M). */
  notation?: Intl.NumberFormatOptions["notation"];
  prefix?: string;
  suffix?: string;
  signDisplay?: Intl.NumberFormatOptions["signDisplay"];
  /** Shorthand for a currency format. */
  currency?: string;
}

/** Locale-aware number formatting with prefix/suffix and compact notation. */
export function formatNumber(value: number, opts: FormatNumberOptions = {}): string {
  const { locale, prefix = "", suffix = "", currency, ...intl } = opts;
  const core = new Intl.NumberFormat(locale, {
    ...intl,
    ...(currency ? { style: "currency", currency } : {}),
  }).format(value);
  return `${prefix}${core}${suffix}`;
}

/**
 * Drives an eased numeric transition from a previous value to the next with
 * requestAnimationFrame; returns the current display value. Respects reduced
 * motion (snaps instantly) and cleans up on unmount/interruption.
 */
export function useAnimatedNumber(
  value: number,
  { durationMs = 700, disabled = false }: { durationMs?: number; disabled?: boolean } = {},
): number {
  const [display, setDisplay] = React.useState(value);
  const displayRef = React.useRef(value);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (disabled || typeof requestAnimationFrame === "undefined" || durationMs <= 0) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }
    const from = displayRef.current; // interruption resumes from what's on screen
    const to = value;
    if (from === to) return;
    const start = performance.now();
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const next = from + (to - from) * easeOut(t);
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs, disabled]);

  return display;
}

/* -------------------------------------------------------------------------- */
/* Workflow foundations — shared by status/stream/activity/table components.   */
/* -------------------------------------------------------------------------- */

export type StatusTone = "success" | "warning" | "error" | "info" | "neutral" | "active";

export interface StatusMeta {
  label: string;
  tone: StatusTone;
}

/** Broad status vocabulary shared across workflow components (open string too). */
export type WorkflowStatus =
  | "idle" | "queued" | "pending" | "active" | "running" | "in_progress"
  | "success" | "completed" | "passed" | "approved" | "published"
  | "warning" | "waiting" | "waiting_approval"
  | "error" | "failed" | "rejected"
  | "cancelled" | "skipped" | "paused" | "archived"
  | (string & {});

const STATUS_TABLE: Record<string, StatusMeta> = {
  idle: { label: "Idle", tone: "neutral" },
  queued: { label: "Queued", tone: "neutral" },
  pending: { label: "Pending", tone: "neutral" },
  active: { label: "Active", tone: "active" },
  running: { label: "Running", tone: "active" },
  in_progress: { label: "In progress", tone: "active" },
  success: { label: "Success", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  passed: { label: "Passed", tone: "success" },
  approved: { label: "Approved", tone: "success" },
  published: { label: "Published", tone: "success" },
  warning: { label: "Warning", tone: "warning" },
  waiting: { label: "Waiting", tone: "warning" },
  waiting_approval: { label: "Waiting for approval", tone: "warning" },
  error: { label: "Error", tone: "error" },
  failed: { label: "Failed", tone: "error" },
  rejected: { label: "Rejected", tone: "error" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  skipped: { label: "Skipped", tone: "neutral" },
  paused: { label: "Paused", tone: "neutral" },
  archived: { label: "Archived", tone: "neutral" },
};

function humanize(s: string): string {
  const t = s.replace(/[_-]+/g, " ").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : s;
}

/** Resolve a status string to a display label + semantic tone. */
export function getStatusMeta(status: string, overrides?: Record<string, Partial<StatusMeta>>): StatusMeta {
  const key = status.toLowerCase();
  const base = STATUS_TABLE[key] ?? { label: humanize(status), tone: "neutral" as StatusTone };
  const over = overrides?.[status] ?? overrides?.[key];
  return { ...base, ...over };
}

const TONE_VAR: Record<StatusTone, string> = {
  success: "#22b46e",
  warning: "#e0a030",
  error: "#e5484d",
  info: "#1ea5e0",
  neutral: "var(--muted-foreground)",
  active: "#4f7cff",
};

/** Inline-style-ready color/bg/border for a status tone (uses semantic tokens). */
export function statusVars(tone: StatusTone): { color: string; bg: string; border: string } {
  const c = TONE_VAR[tone];
  return {
    color: c,
    bg: `color-mix(in oklab, ${c} 14%, transparent)`,
    border: `color-mix(in oklab, ${c} 38%, var(--border))`,
  };
}

export interface FormatTimestampOptions {
  /** Render as "3m ago" / "just now" instead of an absolute time. */
  relative?: boolean;
  locale?: string;
  /** Reference "now" (ms) — pass a stable value to avoid SSR/CSR drift. */
  now?: number;
  /** Full override — receives a Date, returns the string. */
  format?: (d: Date) => string;
}

/** Absolute or relative timestamp formatting, no date library. */
export function formatTimestamp(value: Date | number | string, opts: FormatTimestampOptions = {}): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  if (opts.format) return opts.format(d);
  if (opts.relative) {
    const now = opts.now ?? Date.now();
    const diff = Math.round((now - d.getTime()) / 1000);
    if (diff < 5) return "just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 172800) return "yesterday";
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Intl.DateTimeFormat(opts.locale, { month: "short", day: "numeric" }).format(d);
  }
  return new Intl.DateTimeFormat(opts.locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(d);
}

/**
 * Stream viewport: auto-follow the bottom of a scroll container, pausing when
 * the user scrolls up and exposing a "new items" count + resume control.
 * Attach `onScroll` to the scroll container and call `notifyNew(n)` after
 * appending entries. Scroll jumps are instant (reduced-motion-safe).
 */
export function useAutoFollow(ref: React.RefObject<HTMLElement | null>, { enabled = true }: { enabled?: boolean } = {}) {
  const [following, setFollowing] = React.useState(true);
  const [newCount, setNewCount] = React.useState(0);
  const followingRef = React.useRef(true);
  followingRef.current = following && enabled;

  const onScroll = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 28;
    setFollowing(atBottom);
    if (atBottom) setNewCount(0);
  }, [ref]);

  const scrollToLatest = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setFollowing(true);
    setNewCount(0);
  }, [ref]);

  const notifyNew = React.useCallback((n = 1) => {
    const el = ref.current;
    if (followingRef.current && el) {
      requestAnimationFrame(() => {
        if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
      });
    } else {
      setNewCount((c) => c + n);
    }
  }, [ref]);

  return { following, newCount, onScroll, scrollToLatest, notifyNew, setFollowing };
}

/**
 * Shared enter/exit for streamed list items — consume with AnimatePresence.
 * Under reduced motion pass `initial={false}` (or gate with useReducedMotion)
 * so items appear without offset.
 */
export const streamItemVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
} as const;

export interface UseSequenceOptions {
  /** Delay between steps. Clamped to a minimum of one frame. */
  intervalMs?: number;
  /** Return to the first step instead of stopping at the last. */
  loop?: boolean;
  /** Begin advancing on mount. */
  autoStart?: boolean;
  /** Hold position without losing it — pair with `useVisibilityPause`. */
  paused?: boolean;
  /** Step to begin (and to return to on `reset`). */
  startIndex?: number;
}

export interface Sequence<T> {
  /** Current step position. */
  index: number;
  /** Current step, or `undefined` when `steps` is empty. */
  value: T | undefined;
  /** True once the last step is reached (never true when looping). */
  done: boolean;
  running: boolean;
  /** Restart from `startIndex`. */
  start: () => void;
  stop: () => void;
  /** Return to `startIndex` and stop. */
  reset: () => void;
  setIndex: (index: number) => void;
}

/**
 * Advance an index through `steps` on a timer — the missing half of every
 * "live" component in this library.
 *
 * These components are deliberately presentation-only: they render the data
 * they are handed and animate each item AS IT ARRIVES. Hand one a finished
 * array and every item arrives in the same frame, so it fades in once and looks
 * static. The motion in the docs previews comes from the app feeding data in
 * over time, and this hook is that feed — for demos, fixtures, and onboarding
 * tours. In production you drive the same props from your real source (a token
 * stream, a socket, a poll) and this hook simply is not involved.
 *
 * Both live shapes come off the same index:
 *
 *   // a list that grows
 *   const { index } = useSequence(EVENTS, { intervalMs: 900 });
 *   <WebhookEventStream events={EVENTS.slice(0, index + 1)} />
 *
 *   // a lifecycle that advances
 *   const { value: status } = useSequence(["queued", "running", "passed"] as const);
 *   <DeploymentPipeline status={status} />
 *
 * Pair with `useVisibilityPause` so a demo does not burn through itself in a
 * background tab: `useSequence(steps, { paused: !visible })`.
 */
export function useSequence<T>(
  steps: readonly T[],
  {
    intervalMs = 900,
    loop = false,
    autoStart = true,
    paused = false,
    startIndex = 0,
  }: UseSequenceOptions = {},
): Sequence<T> {
  const count = steps.length;
  const [index, setIndex] = React.useState(startIndex);
  const [running, setRunning] = React.useState(autoStart);

  const atEnd = count > 0 && index >= count - 1;
  const done = !loop && atEnd;

  // Stop in an effect rather than inside the interval callback: a setState
  // updater must stay pure, so it cannot also flip `running`.
  React.useEffect(() => {
    if (done) setRunning(false);
  }, [done]);

  React.useEffect(() => {
    if (!running || paused || count === 0) return;
    const id = setInterval(() => {
      setIndex((i) => {
        const next = i + 1;
        if (next < count) return next;
        return loop ? 0 : i;
      });
    }, Math.max(16, intervalMs));
    return () => clearInterval(id);
    // `index` is deliberately absent: including it would rebuild the interval
    // on every tick and reset the delay each time.
  }, [running, paused, count, loop, intervalMs]);

  const start = React.useCallback(() => {
    setIndex(startIndex);
    setRunning(true);
  }, [startIndex]);
  const stop = React.useCallback(() => setRunning(false), []);
  const reset = React.useCallback(() => {
    setIndex(startIndex);
    setRunning(false);
  }, [startIndex]);

  return { index, value: steps[index], done, running, start, stop, reset, setIndex };
}

/**
 * Copy-to-clipboard with a transient "copied" state for accessible feedback.
 * The component is responsible for rendering an sr-only status; this hook owns
 * the state, reset timing, and an optional app callback override.
 */
export function useCopy({ resetMs = 1600, onCopy }: { resetMs?: number; onCopy?: (text: string) => void } = {}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = React.useCallback(
    async (text: string): Promise<boolean> => {
      let ok = false;
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }
      onCopy?.(text);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), resetMs);
      return ok;
    },
    [resetMs, onCopy],
  );
  return { copied, copy };
}

export interface UseDisclosureOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  idPrefix?: string;
  /**
   * When true, treat this as a popover: while open, a pointerdown outside the
   * `rootRef` element (or an Escape key) closes it. Opt-in so inline
   * expand/collapse disclosures are unaffected. Spread `rootRef` on the element
   * that wraps both the trigger and the panel.
   */
  dismissable?: boolean;
}

/**
 * Controlled/uncontrolled disclosure with accessible trigger/panel wiring —
 * shared by source excerpts, API request sections, approval history, and future
 * audit-log rows. Keyboard activation comes free from using a real <button> for
 * the trigger (spread `triggerProps`).
 */
export function useDisclosure({ open, defaultOpen = false, onOpenChange, idPrefix = "mk", dismissable = false }: UseDisclosureOptions = {}) {
  const isControlled = open !== undefined;
  const [internal, setInternal] = React.useState(defaultOpen);
  const actualOpen = isControlled ? open : internal;
  const reactId = React.useId();
  const triggerId = `${idPrefix}-tr-${reactId}`;
  const panelId = `${idPrefix}-pn-${reactId}`;
  const rootRef = React.useRef<HTMLElement | null>(null);
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternal(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  const toggle = React.useCallback(() => setOpen(!actualOpen), [setOpen, actualOpen]);

  // Popover dismissal: close on outside pointerdown / Escape while open (opt-in).
  React.useEffect(() => {
    if (!dismissable || !actualOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      const root = rootRef.current;
      // The panel may be portaled outside `rootRef` (see `useAnchoredPortal`), so
      // also treat a click inside the panel — matched by its stable `panelId` —
      // as "inside". Keeps outside-dismiss correct for portaled dropdowns.
      const panel = typeof document !== "undefined" ? document.getElementById(panelId) : null;
      if ((root && root.contains(target)) || (panel && panel.contains(target))) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [dismissable, actualOpen, setOpen]);

  return {
    open: actualOpen,
    setOpen,
    toggle,
    rootRef,
    triggerProps: {
      id: triggerId,
      "aria-expanded": actualOpen,
      "aria-controls": panelId,
      onClick: toggle,
    },
    panelProps: {
      id: panelId,
      role: "region" as const,
      "aria-labelledby": triggerId,
    },
  };
}

export interface UseAnchoredPortalOptions {
  /** Vertical side the panel opens toward relative to the trigger. Default "bottom". */
  side?: "top" | "bottom";
  /** Horizontal edge the panel aligns to. Default "start" (left in LTR). */
  align?: "start" | "end";
  /** Gap in px between the trigger and the panel. Default 4. */
  gap?: number;
}

/**
 * Anchor a portaled popover/menu/listbox panel to a trigger so it escapes any
 * ancestor `overflow-hidden` / `overflow: clip` (cards, scroll areas, preview
 * frames) that would otherwise crop it. The panel is rendered into `<body>` via
 * `renderInPortal` and positioned `fixed` from the trigger's rect.
 *
 * A per-frame re-measure — committed only when the position actually changes, so
 * a static open menu causes no re-renders — keeps the panel glued to its trigger
 * through page scroll, smooth-scroll libraries, resizes, and layout shifts
 * (matches Floating UI's `autoUpdate({ animationFrame: true })`).
 *
 * Wiring:
 *   const { triggerRef, panelRef, anchored, panelStyle, renderInPortal } = useAnchoredPortal(open);
 *   <button ref={triggerRef} ... />
 *   {renderInPortal(
 *     <AnimatePresence>
 *       {open && anchored ? (
 *         <motion.div ref={panelRef} style={panelStyle} ...>…</motion.div>
 *       ) : null}
 *     </AnimatePresence>,
 *   )}
 *
 * Keep the `AnimatePresence` mounted (portal it unconditionally) and gate the
 * inner child on `open && anchored` so exit animations still play. For outside-
 * click dismissal, treat `panelRef.current?.contains(target)` as "inside"
 * (`useDisclosure` already does this by panel id).
 */
export function useAnchoredPortal(
  open: boolean,
  { side = "bottom", align = "start", gap = 4 }: UseAnchoredPortalOptions = {},
) {
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const panelRef = React.useRef<HTMLElement | null>(null);
  const [pos, setPos] = React.useState<React.CSSProperties | null>(null);

  React.useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const measure = () => {
      const t = triggerRef.current;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const next: React.CSSProperties =
        side === "top" ? { bottom: window.innerHeight - r.top + gap } : { top: r.bottom + gap };
      if (align === "end") next.right = window.innerWidth - r.right;
      else next.left = r.left;
      setPos((prev) =>
        prev &&
        prev.top === next.top &&
        prev.bottom === next.bottom &&
        prev.left === next.left &&
        prev.right === next.right
          ? prev
          : next,
      );
    };
    // Measure once synchronously so the panel can render on the next commit
    // (no wasted frame, and it works under test renderers where rAF never
    // fires). The rAF loop then keeps it glued through scroll/resize/layout.
    measure();
    let raf = 0;
    const tick = () => {
      measure();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, side, align, gap]);

  const panelStyle = React.useMemo<React.CSSProperties>(() => ({ position: "fixed", ...(pos ?? {}) }), [pos]);

  const renderInPortal = React.useCallback(
    (node: React.ReactNode) => (typeof document !== "undefined" ? createPortal(node, document.body) : null),
    [],
  );

  return { triggerRef, panelRef, anchored: pos !== null, panelStyle, renderInPortal };
}

/**
 * Controlled/uncontrolled value — the standard "value / defaultValue / onChange"
 * pattern shared by selection surfaces (environment switcher, filter sheet,
 * timeline active step, comment selection). Framework-agnostic.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T) => void] {
  const isControlled = value !== undefined;
  const [internal, setInternal] = React.useState<T>(defaultValue);
  const current = isControlled ? (value as T) : internal;
  const set = React.useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [current, set];
}

export type AsyncStatus = "idle" | "pending" | "success" | "error" | "cancelled";

/**
 * A tiny async-status machine for controllable side-effects — data refresh,
 * environment switching, comment sending, agent-run retry. NOT a state manager:
 * the app still owns the actual work; this only tracks the phase + error.
 */
export function useAsyncStatus(initial: AsyncStatus = "idle") {
  const [status, setStatus] = React.useState<AsyncStatus>(initial);
  const [error, setError] = React.useState<string | null>(null);
  const cancelledRef = React.useRef(false);

  const run = React.useCallback(async (fn: () => Promise<void> | void) => {
    cancelledRef.current = false;
    setStatus("pending");
    setError(null);
    try {
      await fn();
      if (!cancelledRef.current) setStatus("success");
    } catch (e) {
      if (!cancelledRef.current) {
        setError(e instanceof Error ? e.message : String(e));
        setStatus("error");
      }
    }
  }, []);

  const cancel = React.useCallback(() => {
    cancelledRef.current = true;
    setStatus("cancelled");
  }, []);

  const reset = React.useCallback(() => {
    cancelledRef.current = false;
    setStatus("idle");
    setError(null);
  }, []);

  return { status, error, setStatus, setError, run, cancel, reset };
}

export type OptimisticPhase = "idle" | "pending" | "success" | "error";

/**
 * Optimistic mutation with automatic rollback. Show `value` immediately, run the
 * async `action`, and on failure restore the previous committed value + expose
 * an error. Adopts a new `committed` value from the app whenever not mid-flight,
 * so real state catching up replaces the optimistic value cleanly.
 *
 * Shared by Cart Item Transition, Task Dependency Map, and Project Timeline —
 * each applies an optimistic change (quantity, dependency, move) that must roll
 * back if the app's async handler rejects. Focus restoration after a rollback is
 * the component's responsibility (it holds the DOM refs).
 */
export function useOptimisticAction<T>(committed: T) {
  const [state, setState] = React.useState<{ value: T; active: boolean }>({ value: committed, active: false });
  const [phase, setPhase] = React.useState<OptimisticPhase>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const baseRef = React.useRef(committed);

  // Adopt the app's committed value whenever we're not mid-flight.
  React.useEffect(() => {
    if (phase === "pending") return;
    baseRef.current = committed;
    setState({ value: committed, active: false });
    if (phase === "success") setPhase("idle");
  }, [committed, phase]);

  const commit = React.useCallback(async (next: T, action: () => Promise<void> | void) => {
    const prev = baseRef.current;
    setState({ value: next, active: true });
    setPhase("pending");
    setError(null);
    try {
      await action();
      setPhase("success");
    } catch (e) {
      setState({ value: prev, active: false }); // rollback
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  }, []);

  const reset = React.useCallback(() => {
    setPhase("idle");
    setError(null);
    setState({ value: baseRef.current, active: false });
  }, []);

  return { value: state.value, optimistic: state.active, phase, error, commit, reset };
}

/* -------------------------------------------------------------------------- */
/* Background composition — keep animated backgrounds readable behind content. */
/* -------------------------------------------------------------------------- */

/**
 * Where the foreground content sits. Picks a default protected region and
 * concentrates background activity on the opposite side, so nodes/lanes/labels/
 * pulses/contours route *around* the copy instead of through it. "none" =
 * decorative background with no reserved region (the raw field).
 */
export type ContentPlacement = "left" | "right" | "center" | "top" | "bottom" | "none";

/** A rectangle in 0–1 field coordinates. */
export interface CompositionRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CompositionOptions {
  /** Preset region for the readable content (also drives focal + scrim direction). */
  contentPlacement?: ContentPlacement;
  /** Explicit safe rect (0–1) — overrides the placement's default rect. */
  safeArea?: CompositionRect;
  /** Ramp width (0–1 fraction of the field) over which activity fades back in. Default 0.16. */
  safeAreaPadding?: number;
  /** How strongly activity is suppressed at the safe-area core (0–1). Default 0.92. */
  safeAreaStrength?: number;
}

export interface ResolvedComposition {
  placement: ContentPlacement;
  /** Core protected rect (0–1). {0,0,0,0} when placement is "none". */
  safe: CompositionRect;
  pad: number;
  strength: number;
  /** Where activity concentrates — opposite the content. */
  focal: { x: number; y: number };
  /** Scrim gradient direction (unit-ish, content side → open side). */
  scrim: { x1: number; y1: number; x2: number; y2: number; radial: boolean };
  hasSafe: boolean;
}

/** Protected rects — a true half on the content side so the graphic fills the other half. */
const PLACEMENT_RECT: Record<Exclude<ContentPlacement, "none">, CompositionRect> = {
  left: { x: 0, y: 0, w: 0.5, h: 1 },
  right: { x: 0.5, y: 0, w: 0.5, h: 1 },
  center: { x: 0.2, y: 0.14, w: 0.6, h: 0.72 },
  top: { x: 0, y: 0, w: 1, h: 0.5 },
  bottom: { x: 0, y: 0.5, w: 1, h: 0.5 },
};
const PLACEMENT_FOCAL: Record<Exclude<ContentPlacement, "none">, { x: number; y: number }> = {
  left: { x: 0.82, y: 0.5 },
  right: { x: 0.18, y: 0.5 },
  center: { x: 0.5, y: 0.5 },
  top: { x: 0.5, y: 0.82 },
  bottom: { x: 0.5, y: 0.18 },
};
const PLACEMENT_SCRIM: Record<Exclude<ContentPlacement, "none">, ResolvedComposition["scrim"]> = {
  left: { x1: 0, y1: 0.5, x2: 1, y2: 0.5, radial: false },
  right: { x1: 1, y1: 0.5, x2: 0, y2: 0.5, radial: false },
  center: { x1: 0.5, y1: 0.5, x2: 1, y2: 0.5, radial: true },
  top: { x1: 0.5, y1: 0, x2: 0.5, y2: 1, radial: false },
  bottom: { x1: 0.5, y1: 1, x2: 0.5, y2: 0, radial: false },
};

/**
 * Resolve a content-placement preset (or explicit safeArea) into the geometry a
 * background needs: the protected rect, a fade-in ramp, the focal point where
 * activity concentrates, and the scrim direction. One prop (`contentPlacement`)
 * gives a readable hero; power users can still override the rect/padding/strength.
 */
export function resolveComposition(o: CompositionOptions = {}): ResolvedComposition {
  const placement = o.contentPlacement ?? "none";
  const pad = Math.max(0.02, Math.min(0.5, o.safeAreaPadding ?? 0.12));
  const strength = Math.max(0, Math.min(1, o.safeAreaStrength ?? 0.92));
  if (placement === "none" && !o.safeArea) {
    return {
      placement, safe: { x: 0, y: 0, w: 0, h: 0 }, pad, strength,
      focal: { x: 0.5, y: 0.5 },
      scrim: { x1: 0, y1: 0.5, x2: 1, y2: 0.5, radial: false },
      hasSafe: false,
    };
  }
  const key = (placement === "none" ? "left" : placement) as Exclude<ContentPlacement, "none">;
  const safe = o.safeArea ?? PLACEMENT_RECT[key];
  return {
    placement, safe, pad, strength,
    focal: PLACEMENT_FOCAL[key],
    scrim: PLACEMENT_SCRIM[key],
    hasSafe: true,
  };
}

const smoothstep = (t: number) => {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
};

/**
 * Returns an activity multiplier in [1-strength, 1] for a point in 0–1 field
 * coords: ~0 directly behind the content, ramping smoothly to full detail past
 * the safe-area boundary. Multiply element opacity by it AND drop elements whose
 * multiplier is below a small threshold so node/line/pulse *count* thins behind
 * text (not just opacity). No-op (returns 1) when there is no safe area.
 */
export function contentFalloff(c: ResolvedComposition): (x: number, y: number) => number {
  if (!c.hasSafe) return () => 1;
  const { safe, pad, strength } = c;
  const rx = safe.x + safe.w;
  const by = safe.y + safe.h;
  const base = 1 - strength;
  return (x, y) => {
    const dx = Math.max(safe.x - x, x - rx, 0);
    const dy = Math.max(safe.y - y, y - by, 0);
    const d = Math.hypot(dx, dy);
    return base + strength * smoothstep(d / pad);
  };
}

/**
 * Whether a text label at (x,y) (0–1) should be hidden for readability — i.e. it
 * falls inside the protected region or its near ramp. Labels are the noisiest
 * thing behind copy, so they clear a wider margin than other marks.
 */
export function labelHiddenAt(c: ResolvedComposition, x: number, y: number): boolean {
  if (!c.hasSafe) return false;
  return contentFalloff(c)(x, y) < 0.66;
}

/**
 * A CSS mask-image gradient that fades the whole background layer on the content
 * side — the content-protection "edge fade". Alpha follows the density-falloff
 * curve: ~6% behind the copy, ~34% near the boundary, 100% toward the outer
 * edges (mask alpha = element visibility, so nothing important stays visible
 * behind text). Apply to both `maskImage` and `WebkitMaskImage`. Works on an SVG
 * container *and* a <canvas> element. Returns undefined when there is no safe
 * area. Because it reveals the container background, the copy sits on a clean
 * surface with no opaque panel.
 */
export function compositionMaskCss(c: ResolvedComposition): string | undefined {
  if (!c.hasSafe) return undefined;
  const { safe, pad, placement } = c;
  const A = 0.05; // activity directly behind the content
  const B = 0.45; // activity near the content boundary — fills in quickly, no dead band
  const pct = (n: number) => `${(Math.max(0, Math.min(1, n)) * 100).toFixed(1)}%`;
  const blk = (a: number) => `rgba(0,0,0,${a})`;
  const ramp = Math.max(0.04, pad);
  switch (placement) {
    case "left": {
      const b = safe.x + safe.w;
      return `linear-gradient(to right, ${blk(A)} 0%, ${blk(A)} ${pct(b - 0.02)}, ${blk(B)} ${pct(b + ramp * 0.4)}, black ${pct(b + ramp)}, black 100%)`;
    }
    case "right": {
      const b = safe.x;
      return `linear-gradient(to right, black 0%, black ${pct(b - ramp)}, ${blk(B)} ${pct(b - ramp * 0.4)}, ${blk(A)} ${pct(b + 0.02)}, ${blk(A)} 100%)`;
    }
    case "top": {
      const b = safe.y + safe.h;
      return `linear-gradient(to bottom, ${blk(A)} 0%, ${blk(A)} ${pct(b - 0.02)}, ${blk(B)} ${pct(b + ramp * 0.4)}, black ${pct(b + ramp)}, black 100%)`;
    }
    case "bottom": {
      const b = safe.y;
      return `linear-gradient(to bottom, black 0%, black ${pct(b - ramp)}, ${blk(B)} ${pct(b - ramp * 0.4)}, ${blk(A)} ${pct(b + 0.02)}, ${blk(A)} 100%)`;
    }
    default: {
      // center / explicit rect → radial: faint over the rect, full at the edges.
      const cx = safe.x + safe.w / 2;
      const cy = safe.y + safe.h / 2;
      const rx = safe.w / 2 + ramp;
      const ry = safe.h / 2 + ramp;
      const inner = safe.w / 2 / rx;
      return `radial-gradient(ellipse ${pct(rx)} ${pct(ry)} at ${pct(cx)} ${pct(cy)}, ${blk(A)} 0%, ${blk(A)} ${pct(inner * 0.7)}, ${blk(B)} ${pct(inner)}, black 100%)`;
    }
  }
}

/**
 * A "glass scrim" style for the layer that sits *behind the foreground copy* (in
 * front of a full-bleed animated background). Instead of masking the background
 * away — which cuts it off with a hard edge and empties the content side — the
 * background runs edge-to-edge and this scrim keeps the copy readable: a soft
 * radial wash toward the copy plus a feathered backdrop blur, both faded out by a
 * radial mask so there is NO visible seam. The animation stays visible everywhere
 * (including center placement) and simply softens under the text. Returns
 * undefined for "none". Render it as an absolutely-positioned, aria-hidden,
 * pointer-events-none element directly behind the copy.
 */
export function compositionScrimStyle(c: ResolvedComposition): React.CSSProperties | undefined {
  if (!c.hasSafe) return undefined;
  const { safe, placement } = c;
  const midX = (safe.x + safe.w / 2) * 100;
  const midY = (safe.y + safe.h / 2) * 100;
  const fx = placement === "left" ? 24 : placement === "right" ? 76 : midX;
  const fy = placement === "top" ? 30 : placement === "bottom" ? 70 : midY;
  const at = `${fx.toFixed(1)}% ${fy.toFixed(1)}%`;
  // Frosted glass sized to the COPY: tight for a half-width column (left/right),
  // wide + short for a full-width phone hero (top/bottom). Readability comes from
  // blur (not darkening); a light wash only lifts contrast.
  const vert = placement === "top" || placement === "bottom";
  const rw = vert ? 82 : 40; // wash horizontal radius
  const rh = vert ? 52 : 86; // wash vertical radius
  const wash = `radial-gradient(ellipse ${rw}% ${rh}% at ${at}, color-mix(in oklab, var(--background) 46%, transparent) 0%, color-mix(in oklab, var(--background) 24%, transparent) 52%, transparent 78%)`;
  const feather = `radial-gradient(ellipse ${rw + 4}% ${rh + 8}% at ${at}, #000 52%, rgba(0,0,0,0.66) 70%, transparent 84%)`;
  return {
    background: wash,
    backdropFilter: "blur(13px) saturate(1.2)",
    WebkitBackdropFilter: "blur(13px) saturate(1.2)",
    maskImage: feather,
    WebkitMaskImage: feather,
  };
}

/**
 * CartItemTransition — a single, app-controlled cart LINE ITEM that animates the
 * realistic transitions a line goes through in a real cart: it arrives, its
 * quantity and total change (optimistically, with rollback if the app's mutation
 * fails), a variant is swapped, the price changes, stock turns limited or
 * unavailable, it is removed, and it can be undone. It is NOT a cart, a
 * checkout, or a store: it never fetches, prices, decides stock, mutates a
 * backend, or touches payment. The host app owns every fact — unit price, line
 * total, availability, inventory copy, discounts — and every side-effect runs
 * through the app's async callbacks.
 *
 * What earns its keep over a static product card: an optimistic quantity/remove
 * flow with automatic rollback + an honest failed/retry state, a price-change
 * treatment that morphs the number *and* always states it as text (old → new,
 * never colour alone), a variant-replace crossfade, an app-owned
 * limited/unavailable state, and a remove → Undo affordance with correct focus
 * management throughout.
 *
 * Deliberately NOT included: no exaggerated fly-to-cart arc, no manufactured
 * urgency ("only 2 left!" countdowns), no invented discounts or stock. Inventory
 * and price copy come from the app verbatim.
 *
 * Accessibility: quantity steppers are real <button>s with explicit labels and a
 * text readout; price and price-change are rendered as text (never conveyed by
 * animation or colour alone); limited/unavailable is stated in words with an
 * icon; remove and undo are keyboard operable; focus is preserved on the pressed
 * quantity control after a change, moves to Undo after a removal, and falls back
 * to a stable control after undo; every transition renders in its final state
 * under prefers-reduced-motion. Clean-room original.
 */

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

/** App-owned availability of the line. Inventory *copy* is separate + verbatim. */
export type CartItemAvailability = "available" | "limited" | "unavailable" | (string & {});

/** App-owned discount applied to the line (label is shown verbatim). */
export interface CartItemDiscount {
  /** Human label, e.g. "Bundle −15%". Shown as text. */
  label: string;
  /** Optional monetary amount already reflected in `total` (host currency units). */
  amount?: number;
}

/** A single cart line. Everything here is owned and supplied by the host app. */
export interface CartLineItem {
  id: string;
  productName: string;
  /** Selected-options summary, e.g. "Graphite · 24 L · Recycled nylon". */
  variantSummary?: string;
  /** Product image URL (optional). */
  image?: string;
  /** Current per-unit price (host currency units). */
  unitPrice: number;
  quantity: number;
  /** Line total (host currency units). App-owned; not assumed to be unit×qty. */
  total: number;
  /** Prior unit price — when it differs from `unitPrice`, a price change is shown. */
  previousPrice?: number;
  /** App-owned discount surfaced on the line. */
  discount?: CartItemDiscount;
  availability?: CartItemAvailability;
  /** App copy for a limited/unavailable line, e.g. "Only ships to EU". */
  inventoryMessage?: string;
  /** App copy for fulfilment, e.g. "Ships in 2–3 days". */
  fulfilmentMessage?: string;
  /** Subscription cadence, e.g. "month" → renders "/ month". */
  subscriptionInterval?: string;
  metadata?: Record<string, unknown>;
}

/** Derived, presentation-level state of the line (also reported via onStateChange). */
export type CartItemVisualState =
  | "adding"
  | "active"
  | "updating"
  | "removing"
  | "removed"
  | "unavailable"
  | "quantity-limited"
  | "price-changed"
  | "failed"
  | "restoring";

/** Optional external override of the mutation phase for apps that own their own async. */
export interface CartItemMutationState {
  phase: OptimisticPhase;
  error?: string | null;
}

export interface CartItemTransitionProps {
  /** The cart line. Controlled by the app. */
  item: CartLineItem;
  /** Minimum selectable quantity (default 1). */
  minQuantity?: number;
  /** Maximum selectable quantity (app-owned cap; disables + at the ceiling). */
  maxQuantity?: number;
  /**
   * Called when the user steps the quantity. May return a Promise; if it
   * rejects, the optimistic quantity + total roll back and a failed state with
   * Retry is shown. This component never mutates a backend itself.
   */
  onQuantityChange?: (quantity: number, item: CartLineItem) => void | Promise<void>;
  /** Called to remove the line. May return a Promise (rollback on rejection). */
  onRemove?: (item: CartLineItem) => void | Promise<void>;
  /** Called to restore a removed line. May return a Promise. */
  onUndoRemove?: (item: CartLineItem) => void | Promise<void>;
  /** Called when the user asks to change the variant (app opens its own UI). */
  onChangeVariant?: (item: CartLineItem) => void;
  /** Called to move the line to a saved-for-later list. */
  onSaveForLater?: (item: CartLineItem) => void;
  /** Called when the user retries a failed mutation (in addition to the internal retry). */
  onRetry?: (item: CartLineItem) => void;
  /** Require an inline confirm step before removing. */
  confirmRemove?: boolean;
  /** Price formatter — overrides the built-in Intl currency format. */
  formatPrice?: (amount: number) => string;
  currency?: string;
  locale?: string;
  /** External mutation phase override (takes precedence over the internal machine). */
  mutationState?: CartItemMutationState;
  /** Notified whenever the derived visual state changes. */
  onStateChange?: (state: CartItemVisualState) => void;
  /** Play the arrival animation on mount (default true). */
  enterOnMount?: boolean;
  /** Density: "compact" for tight/mobile layouts. */
  layout?: "comfortable" | "compact";
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Motion + class helpers                                                      */
/* -------------------------------------------------------------------------- */

const EASE = [0.2, 0, 0, 1] as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f7cff] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]";

/* -------------------------------------------------------------------------- */
/* Icons (decorative; meaning is always carried by adjacent text)              */
/* -------------------------------------------------------------------------- */

const glyph = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

const MinusGlyph = () => (
  <svg {...glyph} width={15} height={15} strokeWidth={2.4}>
    <path d="M5 12h14" />
  </svg>
);
const PlusGlyph = () => (
  <svg {...glyph} width={15} height={15} strokeWidth={2.4}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const TrashGlyph = () => (
  <svg {...glyph} width={14} height={14}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  </svg>
);
const UndoGlyph = () => (
  <svg {...glyph} width={14} height={14}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h11a5 5 0 0 1 0 10h-1" />
  </svg>
);
const WarnGlyph = () => (
  <svg {...glyph} width={13} height={13}>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
);
const TagGlyph = () => (
  <svg {...glyph} width={12} height={12}>
    <path d="M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1 1 0 0 1 0 1.4Z" />
    <path d="M7.5 7.5h.01" />
  </svg>
);
const PriceUpGlyph = () => (
  <svg {...glyph} width={12} height={12} strokeWidth={2.4}>
    <path d="M12 19V5m0 0-6 6m6-6 6 6" />
  </svg>
);
const PriceDownGlyph = () => (
  <svg {...glyph} width={12} height={12} strokeWidth={2.4}>
    <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
  </svg>
);
const BagGlyph = () => (
  <svg {...glyph} width={22} height={22} strokeWidth={1.5}>
    <path d="M6 8h12l-1 12H7L6 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);
const SpinnerGlyph = ({ reduce }: { reduce: boolean }) => (
  <motion.svg
    {...glyph}
    width={13}
    height={13}
    animate={reduce ? undefined : { rotate: 360 }}
    transition={reduce ? undefined : { duration: 0.9, ease: "linear", repeat: Infinity }}
    style={{ display: "inline-block" }}
  >
    <path d="M21 12a9 9 0 1 1-6.2-8.6" />
  </motion.svg>
);

/* -------------------------------------------------------------------------- */
/* Availability vocabulary (text + icon — never colour alone)                  */
/* -------------------------------------------------------------------------- */

interface AvailabilityMeta {
  label: string;
  tone: StatusTone;
  purchasable: boolean;
}

function availabilityMeta(a: CartItemAvailability | undefined): AvailabilityMeta {
  switch (a) {
    case "limited":
      return { label: "Limited availability", tone: "warning", purchasable: true };
    case "unavailable":
      return { label: "Unavailable", tone: "error", purchasable: false };
    default:
      return { label: "Available", tone: "success", purchasable: true };
  }
}

/* -------------------------------------------------------------------------- */
/* Main component                                                              */
/* -------------------------------------------------------------------------- */

export function CartItemTransition({
  item,
  minQuantity = 1,
  maxQuantity,
  onQuantityChange,
  onRemove,
  onUndoRemove,
  onChangeVariant,
  onSaveForLater,
  onRetry,
  confirmRemove = false,
  formatPrice,
  currency = "USD",
  locale,
  mutationState,
  onStateChange,
  enterOnMount = true,
  layout = "comfortable",
  className,
}: CartItemTransitionProps) {
  const reduce = useReducedMotion();
  const compact = layout === "compact";

  const fmt = React.useMemo(
    () => formatPrice ?? ((n: number) => formatNumber(n, { locale, currency, minimumFractionDigits: 2, maximumFractionDigits: 2 })),
    [formatPrice, locale, currency],
  );

  /* Optimistic quantity with rollback (shared primitive) --------------------- */
  const qty = useOptimisticAction<number>(item.quantity);
  const displayQty = qty.value;

  /* Line total: optimistic while a quantity change is in flight, else app-owned */
  const optimisticTotal =
    qty.optimistic && item.quantity !== 0
      ? (item.total / item.quantity) * displayQty
      : item.total;
  const displayTotal = useAnimatedNumber(optimisticTotal, { durationMs: 520, disabled: reduce });

  const avail = availabilityMeta(item.availability);
  const atMax = typeof maxQuantity === "number" && displayQty >= maxQuantity;
  const atMin = displayQty <= minQuantity;

  /* Merge external + internal mutation phase --------------------------------- */
  const phase = mutationState?.phase ?? qty.phase;
  const error = mutationState?.error ?? qty.error;

  /* Lifecycle (remove / undo) local to this line ---------------------------- */
  type Lifecycle = "active" | "removing" | "removed" | "restoring";
  const [lifecycle, setLifecycle] = React.useState<Lifecycle>("active");
  const [confirming, setConfirming] = React.useState(false);
  const [removeError, setRemoveError] = React.useState<string | null>(null);

  /* Focus management refs ---------------------------------------------------- */
  const rootRef = React.useRef<HTMLDivElement>(null);
  const removeBtnRef = React.useRef<HTMLButtonElement>(null);
  const undoBtnRef = React.useRef<HTMLButtonElement>(null);
  const lastQtyBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const incBtnRef = React.useRef<HTMLButtonElement>(null);
  const decBtnRef = React.useRef<HTMLButtonElement>(null);
  const restoreFocusPending = React.useRef(false);
  const lastAttemptRef = React.useRef<number | null>(null);

  /* Price-change flash (derived from previousPrice) -------------------------- */
  const priceChanged =
    typeof item.previousPrice === "number" && item.previousPrice !== item.unitPrice;
  const priceRose = priceChanged && (item.previousPrice as number) < item.unitPrice;
  const [priceFlash, setPriceFlash] = React.useState(false);
  const flashTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (flashTimer.current) clearTimeout(flashTimer.current); }, []);
  React.useEffect(() => {
    if (!priceChanged) return;
    setPriceFlash(true);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setPriceFlash(false), 2400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.previousPrice, item.unitPrice]);

  /* Derived visual state ----------------------------------------------------- */
  const visualState: CartItemVisualState = React.useMemo(() => {
    if (lifecycle === "removed") return "removed";
    if (lifecycle === "restoring") return "restoring";
    if (lifecycle === "removing") return "removing";
    if (phase === "error") return "failed";
    if (phase === "pending") return "updating";
    if (item.availability === "unavailable") return "unavailable";
    if (item.availability === "limited" || atMax) return "quantity-limited";
    if (priceFlash) return "price-changed";
    return "active";
  }, [lifecycle, phase, item.availability, atMax, priceFlash]);

  const onStateChangeRef = React.useRef(onStateChange);
  onStateChangeRef.current = onStateChange;
  const prevStateRef = React.useRef<CartItemVisualState | null>(null);
  React.useEffect(() => {
    if (prevStateRef.current !== visualState) {
      prevStateRef.current = visualState;
      onStateChangeRef.current?.(visualState);
    }
  }, [visualState]);

  /* Quantity change ---------------------------------------------------------- */
  const changeQty = React.useCallback(
    async (next: number, source: "inc" | "dec") => {
      if (next < minQuantity) return;
      if (typeof maxQuantity === "number" && next > maxQuantity) return;
      lastQtyBtnRef.current = source === "inc" ? incBtnRef.current : decBtnRef.current;
      lastAttemptRef.current = next;
      await qty.commit(next, () => onQuantityChange?.(next, item));
      // Preserve focus on the pressed control (falls back to the group root if
      // the control became disabled at a min/max boundary).
      requestAnimationFrame(() => {
        const btn = lastQtyBtnRef.current;
        if (btn && !btn.disabled) btn.focus();
        else rootRef.current?.focus();
      });
    },
    [minQuantity, maxQuantity, qty, onQuantityChange, item],
  );

  const retry = React.useCallback(() => {
    onRetry?.(item);
    if (lastAttemptRef.current != null) {
      void changeQty(lastAttemptRef.current, lastAttemptRef.current >= item.quantity ? "inc" : "dec");
    }
  }, [onRetry, item, changeQty]);

  /* Remove / undo ------------------------------------------------------------ */
  const doRemove = React.useCallback(async () => {
    if (confirmRemove && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setRemoveError(null);
    setLifecycle("removing");
    try {
      await onRemove?.(item);
      setLifecycle("removed");
    } catch (e) {
      setLifecycle("active");
      setRemoveError(e instanceof Error ? e.message : "Couldn’t remove this item.");
      requestAnimationFrame(() => removeBtnRef.current?.focus());
    }
  }, [confirmRemove, confirming, onRemove, item]);

  const doUndo = React.useCallback(async () => {
    setLifecycle("restoring");
    restoreFocusPending.current = true;
    try {
      await onUndoRemove?.(item);
    } finally {
      setLifecycle("active");
    }
  }, [onUndoRemove, item]);

  // Move focus to Undo once the line is removed.
  React.useEffect(() => {
    if (lifecycle === "removed") {
      requestAnimationFrame(() => undoBtnRef.current?.focus());
    }
  }, [lifecycle]);

  // After an undo settles, fall focus back to a stable control (remove button →
  // root), so keyboard users are never dropped on document.body.
  React.useEffect(() => {
    if (lifecycle === "active" && restoreFocusPending.current) {
      restoreFocusPending.current = false;
      requestAnimationFrame(() => {
        if (removeBtnRef.current) removeBtnRef.current.focus();
        else rootRef.current?.focus();
      });
    }
  }, [lifecycle]);

  /* Announcement (polite) ---------------------------------------------------- */
  const announcement =
    lifecycle === "removed"
      ? `${item.productName} removed. Undo available.`
      : lifecycle === "restoring"
        ? `Restoring ${item.productName}.`
        : phase === "pending"
          ? `Updating ${item.productName}.`
          : phase === "error"
            ? `Couldn’t update ${item.productName}. ${error ?? ""}`
            : `${item.productName}, quantity ${displayQty}, line total ${fmt(optimisticTotal)}.`;

  const removed = lifecycle === "removed";
  const busy = phase === "pending" || lifecycle === "removing" || lifecycle === "restoring";

  const sv = statusVars(avail.tone);

  /* ----------------------------------------------------------------------- */

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      aria-label={`Cart item: ${item.productName}`}
      aria-busy={busy || undefined}
      className={cn(
        "relative w-full rounded-2xl border bg-[var(--card)] text-[var(--foreground)] shadow-sm outline-none",
        item.availability === "unavailable"
          ? "border-[color-mix(in_oklab,#e5484d_32%,var(--border))]"
          : "border-[var(--border)]",
        compact ? "p-3" : "p-4",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {removed ? (
          /* ---------------- Removed / Undo bar ---------------------------- */
          <motion.div
            key="removed"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="flex-1 text-[13.5px] text-[var(--muted-foreground)]">
              <span className="font-medium text-[var(--foreground)]">{item.productName}</span> removed from cart.
            </span>
            <button
              ref={undoBtnRef}
              type="button"
              onClick={doUndo}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-[13px] font-semibold text-[var(--foreground)] transition-colors hover:border-[#4f7cff] hover:text-[#4f7cff]",
                focusRing,
              )}
            >
              <UndoGlyph />
              Undo
            </button>
          </motion.div>
        ) : (
          /* ---------------- Active line ----------------------------------- */
          <motion.div
            key="line"
            initial={enterOnMount && !reduce ? { opacity: 0, y: 10, scale: 0.99 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <div className={cn("flex items-start gap-3", compact ? "gap-2.5" : "gap-3.5")}>
              {/* Thumbnail ------------------------------------------------- */}
              <div
                className={cn(
                  "relative shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)]",
                  compact ? "h-16 w-16" : "h-20 w-20",
                )}
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[var(--muted-foreground)]" aria-hidden>
                    <BagGlyph />
                  </span>
                )}
                {item.availability === "unavailable" ? (
                  <span className="absolute inset-0 bg-[color-mix(in_oklab,var(--card)_55%,transparent)]" aria-hidden />
                ) : null}
              </div>

              {/* Details --------------------------------------------------- */}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate text-[14.5px] font-semibold leading-tight text-[var(--foreground)]">
                    {item.productName}
                  </h3>
                  {/* Unit price (as text, always) with morph on change ----- */}
                  <div className="flex shrink-0 flex-col items-end leading-none">
                    <span className="text-[14px] font-semibold tabular-nums text-[var(--foreground)]">
                      {fmt(item.unitPrice)}
                      {item.subscriptionInterval ? (
                        <span className="ml-0.5 text-[11px] font-normal text-[var(--muted-foreground)]">
                          /{item.subscriptionInterval}
                        </span>
                      ) : null}
                    </span>
                    {priceChanged ? (
                      <span className="mt-0.5 text-[11px] tabular-nums text-[var(--muted-foreground)] line-through">
                        {fmt(item.previousPrice as number)}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Variant summary — crossfades on change ------------------ */}
                <div className="min-h-[1.1rem]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={item.variantSummary ?? "no-variant"}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      className="truncate text-[12.5px] text-[var(--muted-foreground)]"
                    >
                      {item.variantSummary ?? ""}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Badges: price-change (text), discount, fulfilment ------- */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {priceChanged ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        color: priceRose ? statusVars("warning").color : statusVars("success").color,
                        background: priceRose ? statusVars("warning").bg : statusVars("success").bg,
                      }}
                    >
                      {priceRose ? <PriceUpGlyph /> : <PriceDownGlyph />}
                      {priceRose ? "Price increased" : "Price dropped"}
                    </span>
                  ) : null}
                  {item.discount ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
                      style={{ color: statusVars("success").color, background: statusVars("success").bg }}
                    >
                      <TagGlyph />
                      {item.discount.label}
                    </span>
                  ) : null}
                  {item.fulfilmentMessage ? (
                    <span className="text-[11.5px] text-[var(--muted-foreground)]">{item.fulfilmentMessage}</span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Availability notice (text + icon, never colour alone) ------- */}
            {(item.availability === "unavailable" || item.availability === "limited") ? (
              <p
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] font-medium"
                style={{ color: sv.color, background: sv.bg }}
              >
                <WarnGlyph />
                {item.inventoryMessage ?? avail.label}
              </p>
            ) : null}

            {/* Controls row: quantity + total + actions -------------------- */}
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              {/* Quantity stepper ---------------------------------------- */}
              <div
                role="group"
                aria-label={`Quantity for ${item.productName}`}
                className={cn(
                  "inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--card)]",
                  avail.purchasable ? "" : "opacity-55",
                )}
              >
                <button
                  ref={decBtnRef}
                  type="button"
                  aria-label={`Decrease quantity of ${item.productName}`}
                  disabled={atMin || !avail.purchasable || busy}
                  onClick={() => changeQty(displayQty - 1, "dec")}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-l-lg text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-40",
                    focusRing,
                  )}
                >
                  <MinusGlyph />
                </button>
                <span
                  aria-hidden
                  className={cn(
                    "min-w-[2.25rem] px-1 text-center text-[14px] font-semibold tabular-nums transition-colors",
                    qty.optimistic ? "text-[#4f7cff]" : "text-[var(--foreground)]",
                  )}
                >
                  {displayQty}
                </span>
                <button
                  ref={incBtnRef}
                  type="button"
                  aria-label={`Increase quantity of ${item.productName}`}
                  disabled={atMax || !avail.purchasable || busy}
                  onClick={() => changeQty(displayQty + 1, "inc")}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-r-lg text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-40",
                    focusRing,
                  )}
                >
                  <PlusGlyph />
                </button>
              </div>

              {/* Line total (morphs; always shown as text) --------------- */}
              <div className="flex items-center gap-1.5">
                {phase === "pending" ? (
                  <span className="text-[var(--muted-foreground)]" aria-hidden>
                    <SpinnerGlyph reduce={reduce} />
                  </span>
                ) : null}
                <span className="text-[15px] font-semibold tabular-nums text-[var(--foreground)]">
                  {fmt(displayTotal)}
                </span>
              </div>
            </div>

            {/* Secondary actions ----------------------------------------- */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[var(--border)] pt-2.5">
              {onChangeVariant ? (
                <button
                  type="button"
                  onClick={() => onChangeVariant(item)}
                  disabled={busy}
                  className={cn(
                    "text-[12.5px] font-medium text-[var(--muted-foreground)] transition-colors hover:text-[#4f7cff] disabled:opacity-50",
                    focusRing,
                    "rounded",
                  )}
                >
                  Change options
                </button>
              ) : null}
              {onSaveForLater ? (
                <button
                  type="button"
                  onClick={() => onSaveForLater(item)}
                  disabled={busy}
                  className={cn(
                    "text-[12.5px] font-medium text-[var(--muted-foreground)] transition-colors hover:text-[#4f7cff] disabled:opacity-50",
                    focusRing,
                    "rounded",
                  )}
                >
                  Save for later
                </button>
              ) : null}

              {/* Remove (with optional inline confirm) ------------------- */}
              <div className="ml-auto inline-flex items-center gap-2">
                <AnimatePresence initial={false} mode="wait">
                  {confirming ? (
                    <motion.span
                      key="confirm"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 6 }}
                      transition={{ duration: 0.16, ease: EASE }}
                      className="inline-flex items-center gap-2"
                    >
                      <span className="text-[12.5px] text-[var(--muted-foreground)]">Remove?</span>
                      <button
                        type="button"
                        onClick={doRemove}
                        className={cn(
                          "inline-flex min-h-[32px] items-center rounded-md px-2.5 py-1 text-[12.5px] font-semibold text-[var(--card)] transition-colors",
                          focusRing,
                        )}
                        style={{ background: statusVars("error").color }}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(false)}
                        className={cn(
                          "inline-flex min-h-[32px] items-center rounded-md border border-[var(--border)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--foreground)] transition-colors hover:border-[#4f7cff]",
                          focusRing,
                        )}
                      >
                        Keep
                      </button>
                    </motion.span>
                  ) : (
                    <motion.button
                      key="remove"
                      ref={removeBtnRef}
                      type="button"
                      onClick={doRemove}
                      disabled={lifecycle === "removing"}
                      initial={false}
                      className={cn(
                        "inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--muted-foreground)] transition-colors hover:text-[#e5484d] disabled:opacity-50",
                        focusRing,
                      )}
                    >
                      {lifecycle === "removing" ? <SpinnerGlyph reduce={reduce} /> : <TrashGlyph />}
                      Remove
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Failed-mutation banner with Retry ------------------------- */}
            <AnimatePresence initial={false}>
              {phase === "error" || removeError ? (
                <motion.div
                  key="error"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  style={{ overflow: "hidden" }}
                >
                  <div
                    role="alert"
                    className="mt-0.5 flex flex-wrap items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px]"
                    style={{ background: statusVars("error").bg, color: "var(--foreground)" }}
                  >
                    <span style={{ color: statusVars("error").color }} className="shrink-0">
                      <WarnGlyph />
                    </span>
                    <span className="flex-1">{error ?? removeError ?? "That change didn’t go through."}</span>
                    {phase === "error" ? (
                      <button
                        type="button"
                        onClick={retry}
                        className={cn(
                          "inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[12px] font-semibold text-[var(--foreground)] transition-colors hover:border-[#4f7cff] hover:text-[#4f7cff]",
                          focusRing,
                        )}
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Polite announcer --------------------------------------------------- */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default CartItemTransition;
