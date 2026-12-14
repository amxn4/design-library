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

/**
 * AgentRunTimeline — a run-level view of a multi-step agent / automation run.
 * Where a flat "tool call" list shows *what was invoked*, this shows *how a run
 * unfolds*: an ordered rail of steps, each with an optional tool call, output,
 * error, retry attempts, nested sub-stages, and a summary — plus human approval
 * checkpoints and run-level lifecycle controls (cancel / resume).
 *
 * It is strictly a *presentation* component. The application owns the run and
 * every status; the component never executes an agent, never generates
 * reasoning, never reveals chain-of-thought, never invents confidence or a
 * verification result, and never claims a step succeeded unless the supplied
 * `status` says so. It renders exactly the `run` you give it and reports user
 * intent back through callbacks.
 *
 * Accessibility: run + step status are conveyed with an icon AND a text label
 * AND a border — never colour alone — so they survive forced-colors. Steps are a
 * semantic ordered list; each step header is a real disclosure <button> with
 * `aria-expanded`; Approve / Reject / Retry / Cancel / Resume / Copy are real
 * <button>s with accessible names. A single polite `role="status"` region
 * announces lifecycle transitions (run + step) — never on every render. Under
 * `prefers-reduced-motion` everything renders in its final state with no motion
 * and no perpetual pulse after a step resolves. Focus is preserved on the
 * relevant step after Retry / Approve / Reject. Clean-room original.
 */

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

export type RunStatus =
  | "queued"
  | "running"
  | "waiting"
  | "completed"
  | "failed"
  | "cancelled"
  | "paused";

export type StepStatus =
  | "pending"
  | "active"
  | "completed"
  | "failed"
  | "skipped"
  | "waiting_approval"
  | "cancelled";

export interface ToolCall {
  /** Tool / function name, e.g. "repo.read_file". */
  name: string;
  /** Arguments the tool was invoked with (rendered read-only). */
  arguments?: unknown;
  /** Result the tool returned (rendered read-only). */
  result?: unknown;
}

/** An optional nested sub-stage of a step (rendered as a nested ordered list). */
export interface RunStage {
  id: string;
  label: string;
  status: StepStatus;
}

export interface RunStep {
  /** Stable identifier. */
  id: string;
  /** Human-readable step name, e.g. "Generate migration proposal". */
  title: string;
  /** One-line description of what the step does. */
  description?: string;
  /** Lifecycle state, owned by the application. */
  status: StepStatus;
  /** When the step started — accepts a Date, epoch ms, or ISO string. */
  startedAt?: Date | number | string;
  /** When the step ended. */
  endedAt?: Date | number | string;
  /** Elapsed / total duration in milliseconds. */
  durationMs?: number;
  /** The tool this step invoked, if any. */
  toolCall?: ToolCall;
  /** Result the step produced (rendered read-only). */
  output?: unknown;
  /** Error message shown on a failed step. */
  error?: string;
  /** Attempts made so far (1 = first try). Shown when > 1 or maxAttempts set. */
  attempts?: number;
  /** Maximum attempts the app permits. */
  maxAttempts?: number;
  /** Optional nested sub-stages. */
  stages?: RunStage[];
  /** Optional short summary of the step's result. */
  summary?: string;
  /** Extra detail node rendered inside the expanded panel. */
  details?: React.ReactNode;
}

export interface AgentRun {
  /** Run title, e.g. "Apply database migration". */
  title: string;
  /** Run lifecycle state, owned by the application. */
  status: RunStatus;
  /** When the run started. */
  startedAt?: Date | number | string;
  /** When the run ended. */
  endedAt?: Date | number | string;
  /** The step the run is currently on (drives follow + emphasis). */
  currentStepId?: string;
  /** Steps in execution order. */
  steps: RunStep[];
  /** Optional run-level summary, shown once the run resolves. */
  summary?: string;
}

export interface AgentRunTimelineProps {
  /** The run to render. The app owns it end to end. */
  run: AgentRun;
  /** The selected/emphasised step (controlled). */
  activeStepId?: string;
  /** Initial selected step when uncontrolled. Defaults to `run.currentStepId`. */
  defaultActiveStepId?: string;
  /** Notified when the selected step changes (user click or follow). */
  onActiveStepChange?: (id: string) => void;
  /** Follow `run.currentStepId`: select it and scroll it into view. Default true. */
  followActive?: boolean;
  /** Notified when Retry is pressed on a failed step. */
  onRetryStep?: (id: string) => void;
  /** Notified when Cancel run is pressed. */
  onCancelRun?: () => void;
  /** Notified when Resume is pressed on a paused run. */
  onResumeRun?: () => void;
  /** Notified when Approve is pressed on a `waiting_approval` step. */
  onApprove?: (id: string) => void;
  /** Notified when Reject is pressed on a `waiting_approval` step. */
  onReject?: (id: string) => void;
  /** Notified after a successful "Copy run details", with the serialised text. */
  onCopyRun?: (text: string) => void;
  /** Compress resolved steps (completed / skipped / cancelled) to a slim line. */
  compactCompleted?: boolean;
  /** Ids expanded on first render, or `true` to expand every step. */
  defaultExpanded?: string[] | boolean;
  /** Custom renderer for a step's extra details in the expanded panel. */
  renderStepDetails?: (step: RunStep) => React.ReactNode;
  /** Custom renderer for a step's output in the expanded panel. */
  renderOutput?: (step: RunStep) => React.ReactNode;
  /** Override timestamp formatting. */
  formatTimestamp?: (value: Date | number | string) => string;
  /** Accessible label / heading for the run panel. Defaults to `run.title`. */
  title?: string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Motion + status metadata                                                    */
/* -------------------------------------------------------------------------- */

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

/** Terminal step states whose row compresses under `compactCompleted`. */
const RESOLVED_QUIET: ReadonlySet<StepStatus> = new Set(["completed", "skipped", "cancelled"]);

/** Step transitions worth an out-loud announcement. */
const ANNOUNCE_STEP: ReadonlySet<StepStatus> = new Set([
  "active",
  "completed",
  "failed",
  "waiting_approval",
  "skipped",
  "cancelled",
]);

/** Run states that mean the run is still in flight (Cancel is offered). */
const RUN_IN_FLIGHT: ReadonlySet<RunStatus> = new Set(["queued", "running", "waiting", "paused"]);

function stringify(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s % 1 === 0 ? s : s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${Math.round(s - m * 60)}s`;
}

function stepHasDetails(step: RunStep): boolean {
  return (
    Boolean(step.description) ||
    step.toolCall != null ||
    step.output !== undefined ||
    Boolean(step.error) ||
    (step.stages?.length ?? 0) > 0 ||
    Boolean(step.summary) ||
    step.details != null ||
    step.startedAt != null
  );
}

function runToText(run: AgentRun): string {
  const lines: string[] = [
    `Run: ${run.title} - ${getStatusMeta(run.status).label}`,
  ];
  run.steps.forEach((step, i) => {
    lines.push("");
    lines.push(`${i + 1}. ${step.title} - ${getStatusMeta(step.status).label}`);
    if (step.description) lines.push(`   ${step.description}`);
    if (step.toolCall) {
      lines.push(`   Tool: ${step.toolCall.name}`);
      if (step.toolCall.arguments !== undefined) lines.push(`   Arguments: ${stringify(step.toolCall.arguments)}`);
      if (step.toolCall.result !== undefined) lines.push(`   Result: ${stringify(step.toolCall.result)}`);
    }
    if (step.output !== undefined) lines.push(`   Output: ${stringify(step.output)}`);
    if (typeof step.attempts === "number" && step.attempts > 1) lines.push(`   Attempts: ${step.attempts}`);
    if (step.error) lines.push(`   Error: ${step.error}`);
    if (step.summary) lines.push(`   Summary: ${step.summary}`);
  });
  if (run.summary) {
    lines.push("");
    lines.push(`Summary: ${run.summary}`);
  }
  return lines.join("\n");
}

/* -------------------------------------------------------------------------- */
/* Icons — all decorative, currentColor, forced-colors safe                    */
/* -------------------------------------------------------------------------- */

const ICON = { viewBox: "0 0 24 24", fill: "none", "aria-hidden": true } as const;
const STROKE = {
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Node marker on the timeline rail — the shape encodes status without colour. */
function StepMarker({ status, reduce }: { status: StepStatus; reduce: boolean }) {
  const common = { width: 12, height: 12, ...ICON } as const;
  switch (status) {
    case "active":
      return (
        <span className="relative grid h-3 w-3 place-items-center" aria-hidden>
          {!reduce ? (
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-current"
              animate={{ scale: [1, 1.9], opacity: [0.55, 0] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut" }}
            />
          ) : null}
          <span className="h-2.5 w-2.5 rounded-full bg-current" />
        </span>
      );
    case "completed":
      return (
        <svg {...common}>
          <path d="m5 13 4 4L19 7" {...STROKE} strokeWidth={2.6} />
        </svg>
      );
    case "failed":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" {...STROKE} strokeWidth={2.4} />
        </svg>
      );
    case "waiting_approval":
      return (
        <svg {...common}>
          <path d="M12 3 5 6v5c0 4.2 2.9 7.7 7 9 4.1-1.3 7-4.8 7-9V6z" {...STROKE} strokeWidth={1.8} />
        </svg>
      );
    case "skipped":
      return (
        <svg {...common}>
          <path d="m6 6 6 6-6 6M13 6l6 6-6 6" {...STROKE} strokeWidth={2} />
        </svg>
      );
    case "cancelled":
      return (
        <svg {...common}>
          <path d="M7 12h10" {...STROKE} strokeWidth={2.4} />
        </svg>
      );
    default: // pending
      return <span className="h-2 w-2 rounded-full border-2 border-current" aria-hidden />;
  }
}

/** Small status glyph used in chips (kept simple + legible at 14px). */
function StatusGlyph({ status, reduce }: { status: StepStatus | RunStatus; reduce: boolean }) {
  const common = { width: 13, height: 13, ...ICON } as const;
  switch (status) {
    case "active":
    case "running":
      return (
        <span className="relative flex h-3 w-3 items-center justify-center" aria-hidden>
          {!reduce ? (
            <motion.span
              className="absolute h-3 w-3 rounded-full border-2 border-current opacity-40"
              animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
            />
          ) : null}
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      );
    case "completed":
      return (
        <svg {...common}>
          <path d="m5 13 4 4L19 7" {...STROKE} strokeWidth={2.4} />
        </svg>
      );
    case "failed":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" {...STROKE} strokeWidth={1.7} />
          <path d="M12 7.5v5M12 16h.01" {...STROKE} strokeWidth={2} />
        </svg>
      );
    case "waiting":
    case "waiting_approval":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" {...STROKE} strokeWidth={1.7} />
          <path d="M12 8v4l2.5 1.5" {...STROKE} strokeWidth={1.8} />
        </svg>
      );
    case "paused":
      return (
        <svg {...common}>
          <path d="M9 6v12M15 6v12" {...STROKE} strokeWidth={2.1} />
        </svg>
      );
    case "cancelled":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" {...STROKE} strokeWidth={1.7} />
          <path d="M8 12h8" {...STROKE} strokeWidth={2} />
        </svg>
      );
    case "skipped":
      return (
        <svg {...common}>
          <path d="m7 7 5 5-5 5M13 7l5 5-5 5" {...STROKE} strokeWidth={1.9} />
        </svg>
      );
    default: // pending / queued
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" {...STROKE} strokeWidth={1.7} strokeDasharray="3 3.2" />
        </svg>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Controls                                                                     */
/* -------------------------------------------------------------------------- */

/* Touch-first: 44px tall while the timeline is narrow, back to the dense form
   once the CARD it sits in is wide enough — a 320px tile on a 1440px monitor is
   still a 320px tile, so this reads `@md/timeline`, never `sm:`. The dense form
   still measures ~30px, clear of the 24px WCAG 2.2 AA target minimum. */
const actionBtn =
  "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#4f7cff] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] disabled:opacity-50 @md/timeline:min-h-0";

const neutralBtn =
  "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[#4f7cff] hover:text-[#4f7cff]";

function StatusChip({
  status,
  reduce,
  className,
}: {
  status: StepStatus | RunStatus;
  reduce: boolean;
  className?: string;
}) {
  const meta = getStatusMeta(status);
  const vars = statusVars(meta.tone as StatusTone);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11.5px] font-medium",
        className,
      )}
      style={{ color: vars.color, borderColor: vars.border, background: vars.bg }}
    >
      <StatusGlyph status={status} reduce={reduce} />
      {meta.label}
    </span>
  );
}

function ArgumentsBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">{label}</p>
      <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--muted)] px-2.5 py-2 font-mono text-[12px] leading-relaxed text-[var(--foreground)]">
        {stringify(value)}
      </pre>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Step row                                                                     */
/* -------------------------------------------------------------------------- */

interface StepRowProps {
  step: RunStep;
  index: number;
  total: number;
  expanded: boolean;
  selected: boolean;
  isCurrent: boolean;
  compact: boolean;
  reduce: boolean;
  formatTs: (value: Date | number | string) => string;
  registerHeader: (id: string, el: HTMLButtonElement | null) => void;
  registerRow: (id: string, el: HTMLLIElement | null) => void;
  onSelect: (id: string) => void;
  onToggle: (id: string, next: boolean) => void;
  onRetryStep?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  renderStepDetails?: (step: RunStep) => React.ReactNode;
  renderOutput?: (step: RunStep) => React.ReactNode;
}

function StepRow({
  step,
  index,
  total,
  expanded,
  selected,
  isCurrent,
  compact,
  reduce,
  formatTs,
  registerHeader,
  registerRow,
  onSelect,
  onToggle,
  onRetryStep,
  onApprove,
  onReject,
  renderStepDetails,
  renderOutput,
}: StepRowProps) {
  const meta = getStatusMeta(step.status);
  const tone = meta.tone as StatusTone;
  const vars = statusVars(tone);
  const hasDetails = stepHasDetails(step);
  const isFailed = step.status === "failed";
  const isWaiting = step.status === "waiting_approval";
  const attention = isFailed || isWaiting;

  // Disclosure owns the trigger/panel wiring + ids; parent owns the open state.
  const disc = useDisclosure({
    open: expanded,
    onOpenChange: (next) => onToggle(step.id, next),
    idPrefix: "mk-step",
  });

  const errorId = `${disc.panelProps.id}-err`;
  const showAttempts = typeof step.attempts === "number" && (step.attempts > 1 || step.maxAttempts != null);
  const isLast = index === total - 1;
  // The rail segment below a resolved node is "travelled" (accent); pending is quiet.
  const travelled = step.status === "completed" || step.status === "skipped" || step.status === "active";

  const onHeaderClick = () => {
    onSelect(step.id);
    if (hasDetails) disc.toggle();
  };

  return (
    <motion.li
      ref={(el) => registerRow(step.id, el)}
      layout={reduce ? false : "position"}
      variants={reduce ? undefined : streamItemVariants}
      initial={reduce ? false : "initial"}
      animate="animate"
      exit={reduce ? undefined : "exit"}
      transition={{ duration: 0.3, ease: EASE }}
      data-status={step.status}
      data-current={isCurrent || undefined}
      className="relative flex gap-3"
    >
      {/* Rail: connector line + node marker -------------------------------- */}
      <div className="relative flex w-6 shrink-0 flex-col items-center">
        <span
          aria-hidden
          className={cn(
            "grid h-6 w-6 place-items-center rounded-full border-2 transition-colors",
            isCurrent && !reduce ? "shadow-[0_0_0_4px_var(--rail-halo)]" : "",
          )}
          style={{
            color: vars.color,
            borderColor: vars.border,
            background: step.status === "pending" ? "var(--card)" : vars.bg,
            // @ts-expect-error custom prop consumed above
            "--rail-halo": `color-mix(in oklab, ${vars.color} 18%, transparent)`,
          }}
        >
          <StepMarker status={step.status} reduce={reduce} />
        </span>
        {!isLast ? (
          <span
            aria-hidden
            className="mt-1 w-[2px] flex-1 rounded-full"
            style={{
              background: travelled
                ? `color-mix(in oklab, ${vars.color} 55%, var(--border))`
                : "var(--border)",
            }}
          />
        ) : null}
      </div>

      {/* Card -------------------------------------------------------------- */}
      <div
        className={cn(
          "mb-2 min-w-0 flex-1 rounded-xl border bg-[var(--card)] transition-colors @md/timeline:mb-2.5",
          compact ? "opacity-95" : "",
        )}
        style={
          selected || attention
            ? { borderColor: vars.border, boxShadow: `0 0 0 1px ${vars.border}` }
            : { borderColor: "var(--border)" }
        }
      >
        {/* The header wraps: in a narrow timeline the status chip + actions drop
            onto their own full-width line so the title keeps the whole card
            width instead of ellipsising to a couple of characters. At
            `@md/timeline` it is the original row. */}
        <div
          className={cn(
            "flex flex-wrap items-start gap-x-2 gap-y-1.5 pl-2.5 pr-2",
            compact ? "py-1.5" : "py-2.5",
          )}
        >
          <button
            type="button"
            ref={(el) => registerHeader(step.id, el)}
            id={disc.triggerProps.id}
            aria-expanded={hasDetails ? expanded : undefined}
            aria-controls={hasDetails && expanded ? disc.panelProps.id : undefined}
            aria-describedby={isFailed && step.error ? errorId : undefined}
            aria-current={isCurrent ? "step" : undefined}
            onClick={onHeaderClick}
            // min-h-6: a single-line collapsed step measured 20px, under the 24px
            // WCAG 2.2 AA target minimum. Padding would shift the rail alignment.
            className="group flex min-h-6 min-w-0 flex-[1_1_9rem] items-start gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-[#4f7cff]"
          >
            <span
              className={cn(
                "mt-0.5 grid h-4 w-4 shrink-0 place-items-center text-[var(--muted-foreground)] transition-transform",
                expanded ? "rotate-90" : "rotate-0",
                !hasDetails && "opacity-0",
              )}
              aria-hidden
            >
              <svg width="11" height="11" {...ICON}>
                <path d="m9 6 6 6-6 6" {...STROKE} strokeWidth={2.4} />
              </svg>
            </span>

            <span className="min-w-0 flex-1">
              {/* items-start, not items-baseline: the title below is a
                  `-webkit-box` (line-clamp), whose synthesized baseline is not
                  reliable across engines. The 2px nudge does the optical align. */}
              <span className="flex flex-wrap items-start gap-x-2 gap-y-0.5">
                <span className="mt-[2px] font-mono text-[11px] leading-snug text-[var(--muted-foreground)]" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                {/* line-clamp (not truncate): a narrow card wraps to two lines
                    rather than ellipsising the title down to a letter or two. */}
                <span
                  data-step-title
                  className={cn(
                    "min-w-0 font-medium leading-snug text-[var(--foreground)] [overflow-wrap:anywhere] line-clamp-2",
                    compact ? "text-[13px]" : "text-[13.5px]",
                    step.status === "skipped" || step.status === "cancelled" ? "line-through decoration-[var(--muted-foreground)]" : "",
                  )}
                >
                  {step.title}
                </span>
              </span>

              {!compact && step.description ? (
                <span className="mt-0.5 block text-[12px] leading-snug text-[var(--muted-foreground)] [overflow-wrap:anywhere] line-clamp-2">
                  {step.description}
                </span>
              ) : null}

              {isFailed && step.error ? (
                <span
                  id={errorId}
                  className="mt-1 block text-[12px] leading-snug text-[#e5484d] [overflow-wrap:anywhere] line-clamp-3"
                >
                  {step.error}
                </span>
              ) : null}

              {/* The raw tool identifier is developer detail — it is repeated in
                  full inside the expanded panel, so it stands down in a narrow
                  timeline where vertical room is the scarce resource. */}
              {step.toolCall && !compact ? (
                <span className="mt-1 hidden max-w-full items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--muted-foreground)] @md/timeline:inline-flex">
                  <svg width="11" height="11" {...ICON} className="shrink-0">
                    <path d="M14.5 5.5a3.5 3.5 0 0 1-4.6 4.6L5 15l4 4 4.9-4.9a3.5 3.5 0 0 1 4.6-4.6l-2.3 2.3-2-2z" {...STROKE} strokeWidth={1.6} />
                  </svg>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{step.toolCall.name}</span>
                </span>
              ) : null}
            </span>
          </button>

          {/* Right rail: status chip + per-state actions (siblings of the toggle).
              Full-width row under the title while the timeline is narrow (the
              title needs ~144px and this rail ~170px, so the row form needs the
              card past ~330px), stacked column from `@md/timeline`. */}
          <div
            data-step-meta
            className="flex w-full shrink-0 flex-wrap items-center justify-end gap-1.5 @md/timeline:w-auto @md/timeline:flex-col @md/timeline:items-end"
          >
            <StatusChip status={step.status} reduce={reduce} />
            {showAttempts ? (
              <span className="font-mono text-[10.5px] tabular-nums text-[var(--muted-foreground)]">
                {step.maxAttempts ? `attempt ${step.attempts}/${step.maxAttempts}` : `attempt ${step.attempts}`}
              </span>
            ) : null}

            {isWaiting ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Approve ${step.title}`}
                  onClick={() => onApprove?.(step.id)}
                  className={cn(
                    actionBtn,
                    "border-transparent bg-[#4f7cff] text-[#ffffff] hover:bg-[#6f91ff]",
                  )}
                >
                  <svg width="13" height="13" {...ICON}>
                    <path d="m5 13 4 4L19 7" {...STROKE} strokeWidth={2.4} />
                  </svg>
                  Approve
                </button>
                <button
                  type="button"
                  aria-label={`Reject ${step.title}`}
                  onClick={() => onReject?.(step.id)}
                  className={cn(
                    actionBtn,
                    "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[#e5484d] hover:text-[#e5484d]",
                  )}
                >
                  Reject
                </button>
              </div>
            ) : null}

            {isFailed ? (
              <button
                type="button"
                aria-label={`Retry ${step.title}`}
                onClick={() => onRetryStep?.(step.id)}
                className={cn(actionBtn, neutralBtn)}
              >
                <svg width="13" height="13" {...ICON}>
                  <path d="M20 11a8 8 0 1 0-.7 4.2M20 5v4h-4" {...STROKE} strokeWidth={1.9} />
                </svg>
                Retry
              </button>
            ) : null}
          </div>
        </div>

        {/* Expanded details — height-animated, mounted only when open. */}
        <AnimatePresence initial={false}>
          {expanded && hasDetails ? (
            <motion.div
              key="details"
              id={disc.panelProps.id}
              role={disc.panelProps.role}
              aria-labelledby={disc.panelProps["aria-labelledby"]}
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.24, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="mx-2.5 mb-2.5 mt-0.5 space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-3 text-[12.5px]">
                {step.startedAt != null ? (
                  <p className="text-[11.5px] text-[var(--muted-foreground)]">
                    Started {formatTs(step.startedAt)}
                    {typeof step.durationMs === "number" ? ` · took ${formatDuration(step.durationMs)}` : ""}
                    {typeof step.attempts === "number" && step.attempts > 1 ? ` · ${step.attempts} attempts` : ""}
                  </p>
                ) : null}

                {step.description && compact ? (
                  <p className="text-[var(--foreground)]">{step.description}</p>
                ) : null}

                {step.toolCall ? (
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                      Tool call
                      <code className="rounded border border-[var(--border)] bg-[var(--card)] px-1 py-px font-mono text-[11px] normal-case text-[var(--foreground)]">
                        {step.toolCall.name}
                      </code>
                    </p>
                    {step.toolCall.arguments !== undefined ? (
                      <ArgumentsBlock label="Arguments" value={step.toolCall.arguments} />
                    ) : null}
                    {step.toolCall.result !== undefined ? (
                      <ArgumentsBlock label="Result" value={step.toolCall.result} />
                    ) : null}
                  </div>
                ) : null}

                {step.output !== undefined ? (
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Output</p>
                    {renderOutput ? (
                      renderOutput(step)
                    ) : (
                      <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--muted)] px-2.5 py-2 font-mono text-[12px] leading-relaxed text-[var(--foreground)]">
                        {stringify(step.output)}
                      </pre>
                    )}
                  </div>
                ) : null}

                {step.stages && step.stages.length > 0 ? (
                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Sub-stages</p>
                    <ol className="space-y-1.5">
                      {step.stages.map((sub) => {
                        const subMeta = getStatusMeta(sub.status);
                        const subVars = statusVars(subMeta.tone as StatusTone);
                        return (
                          <li key={sub.id} className="flex items-start gap-2 text-[12.5px] text-[var(--foreground)]">
                            <span
                              className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full"
                              style={{ color: subVars.color, background: subVars.bg }}
                              aria-hidden
                            >
                              <StepMarker status={sub.status} reduce />
                            </span>
                            <span className="min-w-0 flex-1 [overflow-wrap:anywhere] line-clamp-2">{sub.label}</span>
                            <span className="shrink-0 text-[11px] text-[var(--muted-foreground)]">{subMeta.label}</span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ) : null}

                {step.error ? (
                  <div className="flex items-start gap-2 rounded-md border border-[#e5484d] bg-[color-mix(in_oklab,#e5484d_10%,transparent)] px-2.5 py-2 text-[var(--foreground)]">
                    <span className="mt-px shrink-0 text-[#e5484d]" aria-hidden>
                      <StatusGlyph status="failed" reduce />
                    </span>
                    <span>{step.error}</span>
                  </div>
                ) : null}

                {step.summary ? (
                  <div className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2.5 py-2 text-[var(--foreground)]">
                    <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Summary</p>
                    {step.summary}
                  </div>
                ) : null}

                {step.details != null ? <div className="text-[var(--foreground)]">{step.details}</div> : null}

                {renderStepDetails ? <div className="text-[var(--foreground)]">{renderStepDetails(step)}</div> : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

/* -------------------------------------------------------------------------- */
/* Component                                                                    */
/* -------------------------------------------------------------------------- */

export function AgentRunTimeline({
  run,
  activeStepId,
  defaultActiveStepId,
  onActiveStepChange,
  followActive = true,
  onRetryStep,
  onCancelRun,
  onResumeRun,
  onApprove,
  onReject,
  onCopyRun,
  compactCompleted = true,
  defaultExpanded,
  renderStepDetails,
  renderOutput,
  formatTimestamp,
  title,
  className,
}: AgentRunTimelineProps) {
  const reduce = useReducedMotion();
  const formatTs = React.useMemo(
    () => formatTimestamp ?? ((v: Date | number | string) => defaultFormatTimestamp(v)),
    [formatTimestamp],
  );

  const { copied, copy } = useCopy({ onCopy: onCopyRun });

  const [selectedId, setSelectedId] = useControllableState<string>({
    value: activeStepId,
    defaultValue: defaultActiveStepId ?? run.currentStepId ?? "",
    onChange: onActiveStepChange,
  });

  // Expansion state (uncontrolled), seeded from `defaultExpanded`.
  const [expanded, setExpanded] = React.useState<Set<string>>(() => {
    if (defaultExpanded === true) return new Set(run.steps.map((s) => s.id));
    if (Array.isArray(defaultExpanded)) return new Set(defaultExpanded);
    return new Set();
  });

  const headerRefs = React.useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const rowRefs = React.useRef<Map<string, HTMLLIElement | null>>(new Map());
  const registerHeader = React.useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) headerRefs.current.set(id, el);
    else headerRefs.current.delete(id);
  }, []);
  const registerRow = React.useCallback((id: string, el: HTMLLIElement | null) => {
    if (el) rowRefs.current.set(id, el);
    else rowRefs.current.delete(id);
  }, []);
  const focusHeader = React.useCallback((id: string) => {
    const run2 = () => headerRefs.current.get(id)?.focus();
    if (typeof requestAnimationFrame === "undefined") run2();
    else requestAnimationFrame(run2);
  }, []);

  const handleSelect = React.useCallback((id: string) => setSelectedId(id), [setSelectedId]);
  const handleToggle = React.useCallback((id: string, next: boolean) => {
    setExpanded((prev) => {
      const set = new Set(prev);
      if (next) set.add(id);
      else set.delete(id);
      return set;
    });
  }, []);

  const handleApprove = React.useCallback(
    (id: string) => {
      onApprove?.(id);
      focusHeader(id);
    },
    [onApprove, focusHeader],
  );
  const handleReject = React.useCallback(
    (id: string) => {
      onReject?.(id);
      focusHeader(id);
    },
    [onReject, focusHeader],
  );
  const handleRetry = React.useCallback(
    (id: string) => {
      onRetryStep?.(id);
      focusHeader(id);
    },
    [onRetryStep, focusHeader],
  );

  // Follow the run's current step: select it + scroll into view when it moves.
  const prevCurrent = React.useRef<string | undefined>(run.currentStepId);
  React.useEffect(() => {
    const cur = run.currentStepId;
    if (!followActive || !cur || cur === prevCurrent.current) {
      prevCurrent.current = cur;
      return;
    }
    prevCurrent.current = cur;
    setSelectedId(cur);
    // Follow the active step within the timeline's own scroll region only —
    // never `scrollIntoView`, which would scroll the whole page to this card.
    scrollIntoViewWithin(rowRefs.current.get(cur), { smooth: !reduce });
  }, [run.currentStepId, followActive, reduce, setSelectedId]);

  // Lifecycle live region — announce run + step status transitions only.
  const prevRunStatus = React.useRef<RunStatus | undefined>(undefined);
  const prevStepStatuses = React.useRef<Map<string, StepStatus>>(new Map());
  const [liveMessage, setLiveMessage] = React.useState("");
  React.useEffect(() => {
    const messages: string[] = [];
    if (prevRunStatus.current !== undefined && prevRunStatus.current !== run.status) {
      messages.push(`Run ${getStatusMeta(run.status).label.toLowerCase()}.`);
    }
    prevRunStatus.current = run.status;

    const prev = prevStepStatuses.current;
    const seen = new Set<string>();
    for (const step of run.steps) {
      seen.add(step.id);
      const was = prev.get(step.id);
      if (was !== step.status && ANNOUNCE_STEP.has(step.status) && (was !== undefined || step.status !== "pending")) {
        messages.push(`${step.title} ${getStatusMeta(step.status).label.toLowerCase()}.`);
      }
      prev.set(step.id, step.status);
    }
    for (const id of prev.keys()) if (!seen.has(id)) prev.delete(id);
    if (messages.length) setLiveMessage(messages.join(" "));
  }, [run]);

  // Header counts + run progress.
  const total = run.steps.length;
  const resolved = React.useMemo(
    () => run.steps.filter((s) => s.status === "completed" || s.status === "skipped" || s.status === "cancelled").length,
    [run.steps],
  );
  const failedCount = run.steps.filter((s) => s.status === "failed").length;
  const waitingCount = run.steps.filter((s) => s.status === "waiting_approval").length;
  const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const runMeta = getStatusMeta(run.status);
  const runVars = statusVars(runMeta.tone as StatusTone);
  const inFlight = RUN_IN_FLIGHT.has(run.status);
  const isPaused = run.status === "paused";
  const heading = title ?? run.title;

  /* Header meta as GROUPED items. Each entry renders as one `whitespace-nowrap`
     span that carries its own leading separator, so a narrow header can never
     put "·" — or a single word — on a line of its own. */
  const metaItems: { key: string; text: string; className?: string }[] = [
    { key: "steps", text: `${resolved} of ${total} steps` },
  ];
  if (run.startedAt != null) {
    metaItems.push({ key: "started", text: `started ${formatTs(run.startedAt)}` });
  }
  if (failedCount > 0) {
    metaItems.push({ key: "failed", text: `${failedCount} failed`, className: "text-[#e5484d]" });
  }
  if (waitingCount > 0) {
    metaItems.push({
      key: "waiting",
      text: `${waitingCount} awaiting approval`,
      className: "text-[#e0a030]",
    });
  }

  return (
    <section
      className={cn(
        /* `@container/timeline` — every size decision inside this component
           reads the width of THIS card, not the window. A run in a 320px tile
           on a 27" monitor is a 320px run. `container-type: inline-size` only
           contains the inline axis, so the Framer `layout` height animations
           inside are unaffected; the section is already `overflow-hidden`, so
           the containing block it introduces changes nothing (the only absolute
           children are the status glyph rings, inside their own `relative`
           spans). */
        "@container/timeline flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-md",
        className,
      )}
      aria-label={`Run: ${heading}`}
    >
      {/* Header ----------------------------------------------------------- */}
      <header className="border-b border-[var(--border)] bg-[var(--muted)] px-3 py-3 @md/timeline:px-4">
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
          <span
            className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#ffffff]"
            style={{ background: `linear-gradient(135deg, ${runVars.color}, color-mix(in oklab, ${runVars.color} 55%, #000))` }}
            aria-hidden
          >
            <svg width="16" height="16" {...ICON}>
              <circle cx="12" cy="12" r="8.5" {...STROKE} strokeWidth={1.7} />
              <path d="M12 7v5l3.5 2" {...STROKE} strokeWidth={1.9} />
            </svg>
          </span>

          {/* `flex-[1_1_12rem]` keeps a real minimum measure for the title block,
              so the run actions wrap below it instead of squeezing it to nothing. */}
          <div className="min-w-0 flex-[1_1_12rem]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="min-w-0 text-[14px] font-semibold leading-snug text-[var(--foreground)] [overflow-wrap:anywhere] line-clamp-2">
                {heading}
              </h2>
              <StatusChip status={run.status} reduce={reduce} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--muted-foreground)]">
              {metaItems.map((item, i) => (
                <span key={item.key} data-meta-group className={cn("whitespace-nowrap", item.className)}>
                  {i > 0 ? (
                    <span aria-hidden className="mr-2 text-[var(--muted-foreground)]">
                      ·
                    </span>
                  ) : null}
                  {item.text}
                </span>
              ))}
            </p>
          </div>

          {/* Run-level actions — their own full-width row while the timeline is narrow. */}
          <div className="flex w-full shrink-0 items-center justify-end gap-1.5 @md/timeline:w-auto @md/timeline:justify-start">
            {isPaused ? (
              <button type="button" onClick={() => onResumeRun?.()} className={cn(actionBtn, neutralBtn)}>
                <svg width="13" height="13" {...ICON}>
                  <path d="M8 5v14l11-7z" {...STROKE} strokeWidth={1.8} />
                </svg>
                Resume
              </button>
            ) : null}
            {inFlight ? (
              <button
                type="button"
                onClick={() => onCancelRun?.()}
                className={cn(
                  actionBtn,
                  "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[#e5484d] hover:text-[#e5484d]",
                )}
              >
                <svg width="13" height="13" {...ICON}>
                  <rect x="6" y="6" width="12" height="12" rx="2" {...STROKE} strokeWidth={1.8} />
                </svg>
                Cancel run
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => copy(runToText(run))}
              aria-label={copied ? "Run details copied" : "Copy run details"}
              className={cn(actionBtn, "border-transparent bg-transparent px-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}
            >
              {copied ? (
                <svg width="14" height="14" {...ICON}>
                  <path d="m5 13 4 4L19 7" {...STROKE} strokeWidth={2.4} />
                </svg>
              ) : (
                <svg width="14" height="14" {...ICON}>
                  <rect x="9" y="9" width="11" height="11" rx="2.5" {...STROKE} strokeWidth={1.7} />
                  <path d="M5 15V6a2 2 0 0 1 2-2h9" {...STROKE} strokeWidth={1.7} />
                </svg>
              )}
              <span className="sr-only @md/timeline:not-sr-only">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {/* Run progress bar (resolved / total). */}
        <div
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[color-mix(in_oklab,#4f7cff_8%,transparent)]"
          role="progressbar"
          aria-label={`${heading} progress`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={resolved}
          aria-valuetext={`${resolved} of ${total} steps complete`}
        >
          <motion.span
            className="block h-full rounded-full"
            style={{ background: runVars.color }}
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE }}
          />
        </div>
      </header>

      {/* Polite live region: lifecycle transitions only ------------------- */}
      <div role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {/* Steps ------------------------------------------------------------ */}
      {total === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-[var(--muted-foreground)]">This run has no steps yet.</p>
      ) : (
        <ol className="flex flex-col px-2.5 pb-2 pt-3 @md/timeline:px-3.5">
          <AnimatePresence initial={false} mode="popLayout">
            {run.steps.map((step, index) => {
              const isExpanded = expanded.has(step.id);
              const isCurrent = step.id === run.currentStepId;
              const isSelected = step.id === selectedId;
              const compact =
                compactCompleted && RESOLVED_QUIET.has(step.status) && !isExpanded && !isCurrent && !isSelected;
              return (
                <StepRow
                  key={step.id}
                  step={step}
                  index={index}
                  total={total}
                  expanded={isExpanded}
                  selected={isSelected}
                  isCurrent={isCurrent}
                  compact={compact}
                  reduce={reduce}
                  formatTs={formatTs}
                  registerHeader={registerHeader}
                  registerRow={registerRow}
                  onSelect={handleSelect}
                  onToggle={handleToggle}
                  onRetryStep={handleRetry}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  renderStepDetails={renderStepDetails}
                  renderOutput={renderOutput}
                />
              );
            })}
          </AnimatePresence>
        </ol>
      )}

      {/* Run summary (only when supplied — never fabricated). */}
      {run.summary ? (
        <div className="border-t border-[var(--border)] bg-[var(--muted)] px-3 py-3 @md/timeline:px-4">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            <svg width="13" height="13" {...ICON}>
              <path d="M5 5h14M5 10h14M5 15h9" {...STROKE} strokeWidth={1.8} />
            </svg>
            Run summary
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--foreground)]">{run.summary}</p>
        </div>
      ) : null}
    </section>
  );
}

export default AgentRunTimeline;
