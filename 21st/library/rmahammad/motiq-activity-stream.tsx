"use client"

import * as React from "react"
import { AnimatePresence, motion, type Transition } from "motion/react"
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

const defaultFormatTimestamp = formatTimestamp

/* --------------------------------------------------------------------------
 * ActivityStream — a collaboration activity feed that is more than a dotted
 * timeline. It groups repeated actions (collapse/expand), draws date
 * separators, marks an unread boundary, animates live-arriving items, and
 * filters by event type (and optional actor).
 *
 * Presentation only: the application owns the events array (from any realtime
 * or history source) and, optionally, the filter state. The component holds no
 * data of its own — it renders what it is given. Clean-room original.
 * ----------------------------------------------------------------------- */

export type ActivityEventType =
  | "created"
  | "edited"
  | "commented"
  | "mentioned"
  | "assigned"
  | "approved"
  | "rejected"
  | "uploaded"
  | "published"
  | "archived"
  | "restored"
  | "joined"
  | "left";

export interface ActivityActor {
  /** Stable identity — drives filtering and avatar hue. */
  id: string;
  /** Human name; also the avatar's accessible text. */
  name: string;
  /** Optional avatar image; when absent an initials + hue avatar is generated. */
  avatarUrl?: string;
  /** Optional explicit avatar color (any CSS color). */
  color?: string;
}

export interface ActivityEvent {
  /** Stable id — drives React keys and live-arrival animation. */
  id: string;
  type: ActivityEventType;
  actor: ActivityActor;
  /** What was acted on, e.g. "the onboarding guide". Optional for joined/left. */
  target?: string;
  /** Full verb-phrase override, e.g. "renamed". Falls back to the type's verb. */
  action?: string;
  timestamp: Date | number | string;
  /** Free-form metadata rendered as small chips (or via `renderMetadata`). */
  metadata?: Record<string, string | number>;
  /** Optional short preview/excerpt (e.g. a comment body). */
  preview?: string;
  /** Optional deep link to the target. */
  link?: string;
  /** Optional inline action button label (calls `onEventAction`). */
  actionLabel?: string;
  /** Override the grouping bucket; defaults to actor + type + target. */
  groupKey?: string;
}

export interface ActivityFilters {
  /** Restrict to these event types (empty/undefined = all). */
  types?: ActivityEventType[];
  /** Restrict to a single actor id. */
  actorId?: string;
}

export interface ActivityStreamProps {
  /** Controlled event data, newest-or-oldest order (the component sorts). */
  events: ActivityEvent[];
  /** Custom grouping bucket key. Consecutive equal keys collapse when >= threshold. */
  groupBy?: (event: ActivityEvent) => string;
  /** Number of consecutive same-key events that collapse into one group. 0/1 disables. */
  collapseThreshold?: number;
  /** Controlled filters. When provided the component is filter-controlled. */
  filters?: ActivityFilters;
  /** Initial filters when uncontrolled. */
  defaultFilters?: ActivityFilters;
  /** Called whenever the built-in filter chips change the filters. */
  onFiltersChange?: (filters: ActivityFilters) => void;
  /** Render the built-in event-type filter bar. */
  showFilters?: boolean;
  /** Everything strictly newer than this instant is "unread" (drives the divider). */
  unreadAfter?: Date | number | string;
  /** Called when an event's inline action button is activated. */
  onEventAction?: (event: ActivityEvent) => void;
  /** Custom metadata renderer. */
  renderMetadata?: (event: ActivityEvent) => React.ReactNode;
  /** Override timestamp formatting (defaults to a relative "3m ago"). */
  formatTimestamp?: (value: ActivityEvent["timestamp"]) => string;
  /** Accessible label for the feed list. */
  label?: string;
  /** Max height of the scroll region (px). */
  maxHeight?: number;
  className?: string;
}

/* -- event type metadata ------------------------------------------------- */

interface TypeMeta {
  /** Present-tense verb for a single line: "{actor} {verb} {target}". */
  verb: string;
  /** Plural noun for a group summary: "{count} {plural} by {actor}". */
  plural: string;
  tone: StatusTone;
  /** 24x24 stroke icon path(s). */
  icon: React.ReactNode;
}

const P = (d: string) => (
  <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
);

const TYPE_META: Record<ActivityEventType, TypeMeta> = {
  created: { verb: "created", plural: "new items", tone: "info", icon: P("M12 5v14M5 12h14") },
  edited: { verb: "edited", plural: "edits", tone: "info", icon: P("M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3ZM13.5 6.5l3 3") },
  commented: { verb: "commented on", plural: "comments", tone: "info", icon: P("M4 5h16v10H9l-4 4V5Z") },
  mentioned: { verb: "mentioned you in", plural: "mentions", tone: "active", icon: P("M16 12a4 4 0 1 0-1.2 2.9M16 8v5a2 2 0 0 0 4 0v-1a8 8 0 1 0-3 6.2") },
  assigned: { verb: "assigned", plural: "assignments", tone: "warning", icon: P("M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 20a6 6 0 0 1 12 0M17 8v6M14 11h6") },
  approved: { verb: "approved", plural: "approvals", tone: "success", icon: P("M4 12.5 9 17.5 20 6.5") },
  rejected: { verb: "rejected", plural: "rejections", tone: "error", icon: P("M6 6l12 12M18 6 6 18") },
  uploaded: { verb: "uploaded", plural: "uploads", tone: "info", icon: P("M12 16V5M7 10l5-5 5 5M5 19h14") },
  published: { verb: "published", plural: "published items", tone: "success", icon: P("M5 12l14-7-4 15-3.5-5.5L5 12Z") },
  archived: { verb: "archived", plural: "archives", tone: "neutral", icon: P("M4 7h16v3H4V7ZM6 10v9h12v-9M10 13h4") },
  restored: { verb: "restored", plural: "restores", tone: "neutral", icon: P("M5 12a7 7 0 1 1 2 5M5 12V8m0 4h4") },
  joined: { verb: "joined", plural: "joins", tone: "success", icon: P("M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21a6 6 0 0 1 12 0M17 8v8M21 12h-8") },
  left: { verb: "left", plural: "departures", tone: "neutral", icon: P("M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21a6 6 0 0 1 12 0M21 8v8M13 12h8") },
};

export const ACTIVITY_TYPES = Object.keys(TYPE_META) as ActivityEventType[];

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

/* -- helpers ------------------------------------------------------------- */

function toMs(value: Date | number | string): number {
  const d = value instanceof Date ? value : new Date(value);
  return d.getTime();
}

function hueFromString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const second = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + second).toUpperCase();
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function dayLabel(ms: number, now: number): string {
  const today = startOfDay(now);
  const day = startOfDay(ms);
  const diffDays = Math.round((today - day) / 86_400_000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(ms);
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(ms);
}

/* -- avatar -------------------------------------------------------------- */

function Avatar({ actor, size = 32 }: { actor: ActivityActor; size?: number }) {
  const h = hueFromString(actor.color ?? actor.id + actor.name);
  const bg = actor.color ?? `linear-gradient(140deg, hsl(${h} 62% 52%), hsl(${(h + 42) % 360} 66% 42%))`;
  if (actor.avatarUrl) {
    return (
      <img
        src={actor.avatarUrl}
        alt={actor.name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover ring-2 ring-[var(--card)] [border:1px_solid_rgba(0,0,0,0.08)]"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={actor.name}
      className="grid shrink-0 select-none place-items-center rounded-full font-semibold text-white ring-2 ring-[var(--card)] [border:1px_solid_rgba(0,0,0,0.08)]"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4), background: bg }}
    >
      {initials(actor.name)}
    </span>
  );
}

/** Type badge shown at an avatar's bottom-right. A solid tone-filled disc with a
 *  knockout (surface-coloured) glyph and a surface-coloured ring, so the action
 *  type is instantly legible as a clean overlay in BOTH themes — the glyph reads
 *  dark-on-light in dark mode and light-on-dark in light mode (the tone tokens
 *  invert lightness between themes, so a fixed white glyph would wash out). */
function TypeBadge({ type }: { type: ActivityEventType }) {
  const meta = TYPE_META[type];
  const v = statusVars(meta.tone);
  return (
    <span
      aria-hidden
      className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ring-2 ring-[var(--card)] shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
      style={{ color: "var(--card)", background: v.color }}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
        {meta.icon}
      </svg>
    </span>
  );
}

/* -- event line text ----------------------------------------------------- */

function eventSentence(e: ActivityEvent): { verb: string; target?: string } {
  const meta = TYPE_META[e.type];
  return { verb: e.action ?? meta.verb, target: e.target };
}

/* -- row model ----------------------------------------------------------- */

type Row =
  | { kind: "date"; key: string; label: string }
  | { kind: "unread"; key: string; count: number }
  | { kind: "event"; key: string; event: ActivityEvent; unread: boolean }
  | { kind: "group"; key: string; events: ActivityEvent[]; unread: boolean };

/* -- component ----------------------------------------------------------- */

export function ActivityStream({
  events,
  groupBy,
  collapseThreshold = 3,
  filters: filtersProp,
  defaultFilters,
  onFiltersChange,
  showFilters = true,
  unreadAfter,
  onEventAction,
  renderMetadata,
  formatTimestamp,
  label = "Activity",
  maxHeight = 420,
  className,
}: ActivityStreamProps) {
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const dividerRef = React.useRef<HTMLLIElement | null>(null);
  const onScreen = useVisibilityPause(rootRef);

  // Stable "now" so relative timestamps and day buckets don't drift on re-render
  // or between SSR and hydration.
  const [now] = React.useState(() => Date.now());

  // Filters: controlled when `filters` is passed, else internal.
  const [internalFilters, setInternalFilters] = React.useState<ActivityFilters>(
    () => defaultFilters ?? {},
  );
  const filters = filtersProp ?? internalFilters;
  const setFilters = React.useCallback(
    (next: ActivityFilters) => {
      if (filtersProp === undefined) setInternalFilters(next);
      onFiltersChange?.(next);
    },
    [filtersProp, onFiltersChange],
  );

  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set());
  const toggleGroup = React.useCallback((key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const boundary = unreadAfter != null ? toMs(unreadAfter) : null;
  const isUnread = React.useCallback(
    (e: ActivityEvent) => boundary != null && toMs(e.timestamp) > boundary,
    [boundary],
  );

  const fmt = formatTimestamp ?? ((v: ActivityEvent["timestamp"]) => defaultFormatTimestamp(v, { relative: true, now }));
  const keyOf = groupBy ?? ((e: ActivityEvent) => e.groupKey ?? `${e.actor.id}::${e.type}::${e.target ?? ""}`);

  // Which event types are actually present — powers the filter bar so it never
  // shows a type the feed can't contain.
  const presentTypes = React.useMemo(() => {
    const set = new Set<ActivityEventType>();
    for (const e of events) set.add(e.type);
    return ACTIVITY_TYPES.filter((t) => set.has(t));
  }, [events]);

  // Filter, then sort newest-first.
  const filtered = React.useMemo(() => {
    const typeSet = filters.types && filters.types.length ? new Set(filters.types) : null;
    return events
      .filter((e) => (typeSet ? typeSet.has(e.type) : true))
      .filter((e) => (filters.actorId ? e.actor.id === filters.actorId : true))
      .slice()
      .sort((a, b) => toMs(b.timestamp) - toMs(a.timestamp));
  }, [events, filters]);

  const unreadCount = React.useMemo(
    () => (boundary == null ? 0 : filtered.reduce((n, e) => (isUnread(e) ? n + 1 : n), 0)),
    [filtered, boundary, isUnread],
  );

  // Build the ordered rows: date separators, unread divider, single events, groups.
  const rows = React.useMemo<Row[]>(() => {
    const out: Row[] = [];
    let lastDay: string | null = null;
    let prevUnread: boolean | null = null;
    let dividerEmitted = false;
    const threshold = collapseThreshold > 1 ? collapseThreshold : Infinity;

    let i = 0;
    while (i < filtered.length) {
      const e = filtered[i];
      const unread = isUnread(e);
      const key = keyOf(e);
      const day = dayLabel(toMs(e.timestamp), now);

      // Collapse a run of consecutive same-key events that share day + read state.
      let j = i + 1;
      while (
        j < filtered.length &&
        keyOf(filtered[j]) === key &&
        isUnread(filtered[j]) === unread &&
        dayLabel(toMs(filtered[j].timestamp), now) === day
      ) {
        j++;
      }
      const run = filtered.slice(i, j);

      // Unread → read transition: drop the divider between the two blocks.
      if (boundary != null && !dividerEmitted && prevUnread === true && unread === false) {
        out.push({ kind: "unread", key: "unread-divider", count: unreadCount });
        dividerEmitted = true;
        lastDay = null; // re-emit the date header under the divider if needed
      }

      if (day !== lastDay) {
        out.push({ kind: "date", key: `date:${day}:${out.length}`, label: day });
        lastDay = day;
      }

      if (run.length >= threshold) {
        out.push({ kind: "group", key: `group:${e.id}`, events: run, unread });
      } else {
        for (const ev of run) out.push({ kind: "event", key: ev.id, event: ev, unread: isUnread(ev) });
      }

      prevUnread = unread;
      i = j;
    }
    return out;
  }, [filtered, keyOf, isUnread, boundary, collapseThreshold, now, unreadCount]);

  const jumpToUnread = React.useCallback(() => {
    const el = dividerRef.current ?? scrollRef.current?.querySelector<HTMLElement>("[data-unread='true']");
    scrollIntoViewWithin(el, { smooth: !reduce });
  }, [reduce]);

  return (
    <div
      ref={rootRef}
      className={cn(
        // A named size container. Every layout rule inside the stream queries
        // `@…/stream` — the width THIS card has, not the viewport — so the
        // filter bar decides scroll-vs-wrap, and the unread cue decides
        // meta-row vs row-end column, from their own room. `@[400px]/stream` = 400px
        // of card. Measured, not guessed: the widest phone rendering of this card
        // is ~382px (a 440px device) and the narrowest one the hero can produce
        // on a desktop is ~418px, so 400 clears both ends by ~18px and neither
        // changes density.
        "@container/stream flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-md",
        className,
      )}
    >
      {/* header */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[var(--border)] px-4 py-3">
        <h3 className="text-[14px] font-semibold text-[var(--foreground)]">{label}</h3>
        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={jumpToUnread}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)] px-2.5 py-1 text-[12px] font-medium text-[var(--foreground)] outline-none hover:border-[#4f7cff] focus-visible:ring-2 focus-visible:ring-[#4f7cff] @[400px]/stream:min-h-[26px]"
          >
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4f7cff]" />
            {formatNumber(unreadCount)} unread
          </button>
        ) : null}

        {showFilters && presentTypes.length > 1 ? (
          // Below `@[400px]/stream` the type filters stay on ONE line and scroll sideways
          // (bleeding to the card edges) instead of wrapping into a three-row
          // block that doubles the header height in a narrow card.
          <div
            className="-mx-4 flex w-full flex-nowrap items-center gap-1 overflow-x-auto overscroll-x-contain px-4 @[400px]/stream:mx-0 @[400px]/stream:ml-auto @[400px]/stream:w-auto @[400px]/stream:flex-wrap @[400px]/stream:overflow-visible @[400px]/stream:px-0"
            role="group"
            aria-label="Filter activity by type"
          >
            <FilterChip
              active={!filters.types || filters.types.length === 0}
              onClick={() => setFilters({ ...filters, types: [] })}
            >
              All
            </FilterChip>
            {presentTypes.map((t) => {
              const active = !!filters.types?.includes(t);
              return (
                <FilterChip
                  key={t}
                  active={active}
                  onClick={() => {
                    const current = filters.types ?? [];
                    const nextTypes = active ? current.filter((x) => x !== t) : [...current, t];
                    setFilters({ ...filters, types: nextTypes });
                  }}
                >
                  {TYPE_META[t].verb.split(" ")[0]}
                </FilterChip>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* scroll region */}
      <div ref={scrollRef} className="overflow-y-auto px-2 py-2" style={{ maxHeight }}>
        {rows.length === 0 ? (
          <p className="px-2 py-8 text-center text-[13px] text-[var(--muted-foreground)]">
            No activity{filters.types?.length || filters.actorId ? " matches these filters" : " yet"}.
          </p>
        ) : (
          <ul role="list" className="relative">
            <AnimatePresence initial={false}>
              {rows.map((row) => {
                if (row.kind === "date") {
                  return (
                    <li key={row.key} className="sticky top-0 z-10 px-2 py-2">
                      <span className="inline-block rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)] shadow-sm">
                        {row.label}
                      </span>
                    </li>
                  );
                }
                if (row.kind === "unread") {
                  return (
                    <li
                      key={row.key}
                      ref={dividerRef}
                      aria-label={`New - ${row.count} unread ${row.count === 1 ? "item" : "items"} above`}
                      className="flex items-center gap-2 px-2 py-2"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4f7cff]" aria-hidden />
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4f7cff]" aria-hidden>
                        New
                      </span>
                      <span className="h-px flex-1 bg-[color-mix(in_oklab,#4f7cff_40%,var(--border))]" aria-hidden />
                    </li>
                  );
                }
                if (row.kind === "group") {
                  return (
                    <GroupRow
                      key={row.key}
                      row={row}
                      groupKey={row.key}
                      open={expanded.has(row.key)}
                      onToggle={() => toggleGroup(row.key)}
                      reduce={reduce}
                      onScreen={onScreen}
                      fmt={fmt}
                      renderMetadata={renderMetadata}
                      onEventAction={onEventAction}
                    />
                  );
                }
                return (
                  <EventRow
                    key={row.key}
                    event={row.event}
                    unread={row.unread}
                    reduce={reduce}
                    fmt={fmt}
                    renderMetadata={renderMetadata}
                    onEventAction={onEventAction}
                  />
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}

/* -- filter chip --------------------------------------------------------- */

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[32px] shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] font-medium capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#4f7cff] @[400px]/stream:min-h-[26px] @[400px]/stream:shrink",
        active
          ? "bg-[#4f7cff] text-[#ffffff] [border:1px_solid_#4f7cff]"
          : "text-[var(--muted-foreground)] [border:1px_solid_var(--border)] hover:text-[var(--foreground)]",
      )}
    >
      {children}
    </button>
  );
}

/* -- single event row ---------------------------------------------------- */

function EventBody({
  event,
  unread = false,
  fmt,
  renderMetadata,
  onEventAction,
}: {
  event: ActivityEvent;
  /** Renders the "Unread" text cue inside the wrapping meta row below `@[400px]/stream`. */
  unread?: boolean;
  fmt: (v: ActivityEvent["timestamp"]) => string;
  renderMetadata?: (event: ActivityEvent) => React.ReactNode;
  onEventAction?: (event: ActivityEvent) => void;
}) {
  const { verb, target } = eventSentence(event);
  return (
    <div className="min-w-0 flex-1">
      <p className="text-[13.5px] leading-snug text-[var(--foreground)]">
        <span className="font-semibold">{event.actor.name}</span>{" "}
        <span className="text-[var(--muted-foreground)]">{verb}</span>
        {target ? (
          <>
            {" "}
            {event.link ? (
              <a
                href={event.link}
                className="font-medium text-[var(--foreground)] underline decoration-[var(--border)] underline-offset-2 outline-none hover:decoration-[#4f7cff] focus-visible:ring-2 focus-visible:ring-[#4f7cff]"
              >
                {target}
              </a>
            ) : (
              <span className="font-medium text-[var(--foreground)]">{target}</span>
            )}
          </>
        ) : null}
      </p>

      {event.preview ? (
        <p className="mt-1 line-clamp-2 rounded-lg border-l-2 border-[var(--border)] bg-[var(--muted)] px-2.5 py-1.5 text-[12.5px] leading-snug text-[var(--muted-foreground)]">
          {event.preview}
        </p>
      ) : null}

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <time className="text-[12px] text-[var(--muted-foreground)]" dateTime={new Date(toMs(event.timestamp)).toISOString()}>
          {fmt(event.timestamp)}
        </time>
        {/* On phones the unread cue rides the wrapping meta row instead of a
            fixed right-hand column that would squeeze the sentence above it.
            From `@[400px]/stream` the row-end chip takes over (see EventRow). */}
        {unread ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4f7cff] @[400px]/stream:hidden">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4f7cff]" />
            Unread
          </span>
        ) : null}
        {renderMetadata
          ? renderMetadata(event)
          : event.metadata
            ? Object.entries(event.metadata).map(([k, v]) => (
                <span
                  key={k}
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--muted)] px-1.5 py-0.5 text-[11px] text-[var(--muted-foreground)] [border:1px_solid_var(--border)]"
                >
                  <span className="font-medium text-[var(--foreground)]">{k}</span>
                  {String(v)}
                </span>
              ))
            : null}
        {event.actionLabel && onEventAction ? (
          <button
            type="button"
            onClick={() => onEventAction(event)}
            className="inline-flex min-h-[32px] items-center rounded-md px-1.5 py-0.5 text-[12px] font-medium text-[#4f7cff] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#4f7cff] @[400px]/stream:min-h-[24px]"
          >
            {event.actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function EventRow({
  event,
  unread,
  reduce,
  fmt,
  renderMetadata,
  onEventAction,
}: {
  event: ActivityEvent;
  unread: boolean;
  reduce: boolean;
  fmt: (v: ActivityEvent["timestamp"]) => string;
  renderMetadata?: (event: ActivityEvent) => React.ReactNode;
  onEventAction?: (event: ActivityEvent) => void;
}) {
  return (
    <motion.li
      layout={!reduce}
      data-unread={unread || undefined}
      initial={reduce ? false : streamItemVariants.initial}
      animate={streamItemVariants.animate}
      exit={reduce ? { opacity: 0 } : streamItemVariants.exit}
      transition={{ duration: 0.26, ease: EASE }}
      className={cn(
        "relative flex gap-3 rounded-xl px-2 py-2",
        unread && "bg-[color-mix(in_oklab,#4f7cff_7%,transparent)]",
      )}
    >
      <div className="relative flex flex-col items-center">
        <span className="relative">
          <Avatar actor={event.actor} size={32} />
          <span className="absolute -bottom-1 -right-1">
            <TypeBadge type={event.type} />
          </span>
        </span>
      </div>
      <EventBody event={event} unread={unread} fmt={fmt} renderMetadata={renderMetadata} onEventAction={onEventAction} />
      {unread ? (
        <span className="ml-1 mt-1 hidden shrink-0 items-center gap-1 text-[11px] font-medium text-[#4f7cff] @[400px]/stream:inline-flex">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4f7cff]" />
          Unread
        </span>
      ) : null}
    </motion.li>
  );
}

/* -- collapsed group row ------------------------------------------------- */

function GroupRow({
  row,
  groupKey,
  open,
  onToggle,
  reduce,
  onScreen,
  fmt,
  renderMetadata,
  onEventAction,
}: {
  row: Extract<Row, { kind: "group" }>;
  groupKey: string;
  open: boolean;
  onToggle: () => void;
  reduce: boolean;
  onScreen: boolean;
  fmt: (v: ActivityEvent["timestamp"]) => string;
  renderMetadata?: (event: ActivityEvent) => React.ReactNode;
  onEventAction?: (event: ActivityEvent) => void;
}) {
  const { events, unread } = row;
  const first = events[0];
  const meta = TYPE_META[first.type];
  const count = events.length;
  const sharedTarget = events.every((e) => e.target === first.target) ? first.target : undefined;
  const panelId = `${groupKey}-panel`;

  const summary = `${formatNumber(count)} ${meta.plural} by ${first.actor.name}${sharedTarget ? ` on ${sharedTarget}` : ""}`;
  const animate = !reduce && onScreen;

  return (
    <motion.li
      layout={!reduce}
      data-unread={unread || undefined}
      initial={reduce ? false : streamItemVariants.initial}
      animate={streamItemVariants.animate}
      exit={reduce ? { opacity: 0 } : streamItemVariants.exit}
      transition={{ duration: 0.26, ease: EASE }}
      className={cn("rounded-xl", unread && "bg-[color-mix(in_oklab,#4f7cff_7%,transparent)]")}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left outline-none hover:bg-[var(--muted)] focus-visible:ring-2 focus-visible:ring-[#4f7cff] @[400px]/stream:min-h-0"
      >
        {/* clustered avatars for the group */}
        <span className="relative flex shrink-0 items-center">
          {events.slice(0, 3).map((e, i) => (
            <span key={e.id} className={cn("relative", i > 0 && "-ml-2.5")} style={{ zIndex: 3 - i }}>
              <Avatar actor={e.actor} size={28} />
            </span>
          ))}
          <span className="absolute -bottom-1 -right-1">
            <TypeBadge type={first.type} />
          </span>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-medium leading-snug text-[var(--foreground)]">{summary}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--muted-foreground)]">
            {/* Both timestamps and their separator are one item, so a wrap can
                never strand the "·" on a line by itself. */}
            <span className="whitespace-nowrap">
              {fmt(events[0].timestamp)} · {fmt(events[count - 1].timestamp)}
            </span>
            {unread ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4f7cff] @[400px]/stream:hidden">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4f7cff]" />
                Unread
              </span>
            ) : null}
          </span>
        </span>

        {unread ? (
          <span className="hidden shrink-0 items-center gap-1 text-[11px] font-medium text-[#4f7cff] @[400px]/stream:inline-flex">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4f7cff]" />
            Unread
          </span>
        ) : null}

        <motion.svg
          aria-hidden
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 text-[var(--muted-foreground)]"
          animate={animate ? { rotate: open ? 180 : 0 } : undefined}
          style={animate ? undefined : { transform: open ? "rotate(180deg)" : "none" }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={animate ? { height: 0, opacity: 0 } : false}
            animate={animate ? { height: "auto", opacity: 1 } : { opacity: 1 }}
            exit={animate ? { height: 0, opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="overflow-hidden"
          >
            <ul role="list" className="ml-1.5 border-l border-[var(--border)] pl-2.5 @[400px]/stream:ml-4 @[400px]/stream:pl-3">
              {events.map((e) => (
                <li key={e.id} className="flex gap-3 py-1.5">
                  <span className="relative mt-0.5">
                    <Avatar actor={e.actor} size={26} />
                    <span className="absolute -bottom-1 -right-1">
                      <TypeBadge type={e.type} />
                    </span>
                  </span>
                  <EventBody event={e} fmt={fmt} renderMetadata={renderMetadata} onEventAction={onEventAction} />
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

export default ActivityStream;
