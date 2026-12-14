"use client"

import { cn } from "@/lib/utils"
import { useEffect, useRef, useState, useSyncExternalStore, useCallback, useLayoutEffect, type FocusEvent, type PointerEvent, type RefObject } from "react"

// ---- inlined from src/lib/animate.ts ----
/**
 * Animation helpers for components that need no animation library: spring
 * easings for CSS transitions and the Web Animations API, plus the two browser
 * checks those components share. Installed alongside any component that uses it.
 */

export type SpringOptions = {
  stiffness?: number;
  damping?: number;
  mass?: number;
};

/** A spring as a CSS timing: `duration` in milliseconds, `easing` as `linear(…)`. */
export type Timing = { duration: number; easing: string };

/** How many points of the spring's curve the easing samples. */
const SAMPLES = 48;

/** The time constant multiple at which a spring is within 0.1% of its target. */
const SETTLED = Math.log(1000);

/**
 * Browsers without `linear()` get a plain ease instead: the Web Animations API
 * throws on an easing it can't parse, rather than ignoring it as CSS would.
 */
const supportsLinearEasing = () =>
  typeof CSS === "undefined" || CSS.supports("transition-timing-function", "linear(0, 1)");

/** The response of a spring released from rest, as a CSS easing. */
export function springTiming({ stiffness = 100, damping = 10, mass = 1 }: SpringOptions = {}): Timing {
  const natural = Math.sqrt(stiffness / mass);
  const ratio = Math.min(damping / (2 * Math.sqrt(stiffness * mass)), 1);
  const decay = ratio * natural;
  const seconds = SETTLED / decay;
  if (!supportsLinearEasing()) return { duration: Math.round(seconds * 1000), easing: "ease-out" };

  const damped = natural * Math.sqrt(1 - ratio * ratio);
  const position = (t: number) =>
    ratio < 1
      ? 1 - Math.exp(-decay * t) * (Math.cos(damped * t) + (decay / damped) * Math.sin(damped * t))
      : 1 - Math.exp(-natural * t) * (1 + natural * t);

  const points = Array.from({ length: SAMPLES + 1 }, (_, i) =>
    i === SAMPLES ? "1" : position((i / SAMPLES) * seconds).toFixed(4),
  );
  return { duration: Math.round(seconds * 1000), easing: `linear(${points.join(",")})` };
}

/** A spring described by how long it takes and how much it bounces (0 to 1). */
export function bounceTiming(seconds: number, bounce: number): Timing {
  const ratio = 1 - bounce;
  const natural = SETTLED / (ratio * seconds);
  return springTiming({ stiffness: natural * natural, damping: 2 * ratio * natural });
}

const REDUCED_MOTIONLibAnimate = "(prefers-reduced-motion: reduce)";

const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTIONLibAnimate);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the visitor asked for less motion. False during server rendering. */
export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTIONLibAnimate).matches,
    () => false,
  );

/** The same check, for code running outside render. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(REDUCED_MOTIONLibAnimate).matches;

/**
 * Whether an element is on screen. `amount` is the share of it that must show.
 * With `once` it stays true after the first time.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { amount = 0, once = false }: { amount?: number; once?: boolean } = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, amount, once]);

  return inView;
}

const REVEAL_EASE = "cubic-bezier(0.215, 0.61, 0.355, 1)"; // power3.out

/**
 * The blur entrance from DESIGN.md: the element, then each `[data-reveal]`
 * inside it, rise from 14px down and out of a 10px blur, one after another.
 * It waits until the element is on screen and plays once. Parts that belong to
 * a nested `[data-reveal-root]` are left to that root, and an element that is
 * one of several siblings (a grid of cards) starts a little after the one
 * before it. Under reduced motion nothing animates and the end state shows.
 *
 * Mark the element `data-reveal-root`. Nothing is left on the element
 * afterwards, so no resting `filter` or `transform` remains.
 */
export function useBlurReveal(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled || prefersReducedMotion() || typeof root.animate !== "function") return;

    const parts = [
      root,
      ...Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
        (node) => node.closest("[data-reveal-root]") === root,
      ),
    ];
    const lead = root.parentElement
      ? Math.min(Array.prototype.indexOf.call(root.parentElement.children, root), 5) * 60
      : 0;

    const animations = parts.map((node, i) => {
      const animation = node.animate(
        [
          { opacity: 0, transform: "translateY(14px)", filter: "blur(10px)" },
          { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
        ],
        {
          duration: 450,
          delay: lead + (i === 0 ? 0 : 120 + Math.min(i, 10) * 55),
          easing: REVEAL_EASE,
          fill: "backwards",
        },
      );
      animation.pause();
      return animation;
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        animations.forEach((animation) => animation.play());
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [ref, enabled]);
}

/**
 * The blur recipe for content that swaps in place: each part rises from 14px
 * down and out of a 10px blur, `stagger` ms apart after `delay` ms. Nothing is
 * left on the element afterwards, so no resting `filter` remains. Skipped under
 * reduced motion. `speed` divides every time (1.5 plays 50% faster).
 */
export function blurIn(parts: HTMLElement[], stagger = 55, delay = 0, speed = 1) {
  if (prefersReducedMotion()) return;
  parts.forEach((part, i) => {
    if (typeof part.animate !== "function") return;
    part.animate(
      [
        { opacity: 0, transform: "translateY(14px)", filter: "blur(10px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
      ],
      { duration: 450 / speed, delay: (delay + i * stagger) / speed, easing: REVEAL_EASE, fill: "backwards" },
    );
  });
}

/**
 * Plays an overlay's arrival, top to bottom with each row left to right: a row
 * (`data-row`) runs its `data-arrive` cells 55 ms apart, rows and single parts
 * start 60 ms apart after `base` ms. `loose` is a selector for children that
 * arrive as one part each without being marked, such as a body's direct children.
 * `speed` divides every time, as in `blurIn`.
 */
export function arriveIn(root: HTMLElement, base: number, loose = "", speed = 1) {
  const all = Array.from(
    root.querySelectorAll<HTMLElement>(`[data-row], [data-arrive]${loose ? `, ${loose}` : ""}`),
  );
  const units = all.filter((el) => {
    if (el.parentElement?.closest("[data-row]")) return false;
    if (el.matches("[data-row], [data-arrive]")) return true;
    return !el.querySelector("[data-row], [data-arrive]");
  });
  units.forEach((unit, i) => {
    const start = base + Math.min(i, 9) * 60;
    const cells = unit.matches("[data-row]") ? Array.from(unit.querySelectorAll<HTMLElement>("[data-arrive]")) : [];
    if (cells.length === 0) blurIn([unit], 0, start, speed);
    else cells.forEach((cell, c) => blurIn([cell], 0, start + c * 55, speed));
  });
}

/** Blurs the `[data-swap]` parts of `ref` in whenever `key` changes, but not on mount. */
export function useSwapBlur(ref: RefObject<HTMLElement | null>, key: unknown, delay = 0, speed = 1) {
  const last = useRef(key);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    const root = ref.current;
    if (root) blurIn(Array.from(root.querySelectorAll<HTMLElement>("[data-swap]")), 55, delay, speed);
  }, [ref, key, delay, speed]);
}

const PILL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PILL_SLIDE = `transform 280ms ${PILL_EASE}, width 280ms ${PILL_EASE}, height 280ms ${PILL_EASE}, opacity 150ms ease`;
const PILL_FADE = "opacity 150ms ease";

/**
 * A highlight that slides between a row of items as the pointer (or keyboard
 * focus) moves over them. It fades in at the first item reached rather than
 * flying in from wherever it last was, and fades out when the pointer leaves.
 *
 * Spread `containerProps` on a `position: relative` parent, mark each direct
 * child to track with `data-pill`, and render one
 * `<span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 opacity-0 …" />`
 * inside the parent, styled however the highlight should look. It moves with
 * direct style writes, so hovering never re-renders the component. Call `hide`
 * when the items change under the pointer, such as when a menu closes.
 */
export function useHoverPill<C extends HTMLElement = HTMLElement>() {
  const pillRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(false);

  const show = (item: HTMLElement) => {
    const pill = pillRef.current;
    if (!pill) return;
    // A hidden pill snaps to its item and fades in; a visible one slides.
    pill.style.transition = shown.current && !prefersReducedMotion() ? PILL_SLIDE : PILL_FADE;
    // offsetLeft/Top count from the item's own offset parent. When an item sits in
    // a positioned wrapper (a relative <li>, say), measure from the pill's parent.
    const host = pill.offsetParent as HTMLElement | null;
    let x = item.offsetLeft;
    let y = item.offsetTop;
    if (host && item.offsetParent !== host) {
      const a = item.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      // Rects are in screen pixels, offsets in layout pixels. They differ inside a
      // scaled ancestor (a zoomed preview, a device frame), so divide the scale out.
      const scale = host.offsetWidth ? b.width / host.offsetWidth : 1;
      x = (a.left - b.left) / scale - host.clientLeft + host.scrollLeft;
      y = (a.top - b.top) / scale - host.clientTop + host.scrollTop;
    }
    pill.style.transform = `translate(${x}px, ${y}px)`;
    pill.style.width = `${item.offsetWidth}px`;
    pill.style.height = `${item.offsetHeight}px`;
    pill.style.opacity = "1";
    shown.current = true;
  };

  const hide = useCallback(() => {
    const pill = pillRef.current;
    if (!pill) return;
    pill.style.transition = PILL_FADE;
    pill.style.opacity = "0";
    shown.current = false;
  }, []);

  // Only this group's own items count. A popover inside an item can hold a group
  // of its own, and React bubbles its pointer events up to this one; without the
  // group check the pill would take the popover row's offsets and jump.
  const itemAt = (target: EventTarget, group: HTMLElement) => {
    const item = (target as Element).closest<HTMLElement>("[data-pill]");
    return item && item.parentElement?.closest("[data-pill-group]") === group ? item : null;
  };

  const containerProps = {
    "data-pill-group": "",
    // Gaps between items match no item, so the pill stays on the last one.
    onPointerOver: (e: PointerEvent<C>) => {
      if (e.pointerType === "touch") return;
      const item = itemAt(e.target, e.currentTarget);
      if (item) show(item);
    },
    onPointerLeave: hide,
    onFocus: (e: FocusEvent<C>) => {
      const item = itemAt(e.target, e.currentTarget);
      if (item && e.target.matches(":focus-visible")) show(item);
    },
    onBlur: (e: FocusEvent<C>) => {
      if (!e.currentTarget.contains(e.relatedTarget)) hide();
    },
  };

  return { containerProps, pillRef, hide };
}

const ACTIVE_SLIDE =
  "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), width 700ms cubic-bezier(0.22, 1, 0.36, 1), height 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease";
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * One pill that glides to the selected item of a list, in 700 ms on the soft
 * settle curve. Render `<span ref={pillRef} aria-hidden className="pointer-events-none absolute left-0 top-0 opacity-0 …" />`
 * inside a `position: relative` parent (after the hover pill, so it sits on top)
 * and mark the selected item `data-active={selected}`, with `relative z-10` on
 * the items. The pill re-measures after every render and when the parent
 * resizes, so a list that reshuffles or reflows keeps it on the right item.
 */
export function useActivePill() {
  const pillRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const place = useCallback(() => {
    const pill = pillRef.current;
    const host = pill?.offsetParent as HTMLElement | null;
    if (!pill || !host) return;
    const item = pill.parentElement?.querySelector<HTMLElement>('[data-active="true"]');
    if (!item) {
      pill.style.opacity = "0";
      placed.current = false;
      return;
    }
    let x = item.offsetLeft;
    let y = item.offsetTop;
    if (item.offsetParent !== host) {
      const a = item.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      // Divide out any scale on an ancestor (a zoomed preview, a device frame).
      const scale = host.offsetWidth ? b.width / host.offsetWidth : 1;
      x = (a.left - b.left) / scale - host.clientLeft + host.scrollLeft;
      y = (a.top - b.top) / scale - host.clientTop + host.scrollTop;
    }
    pill.style.transition = placed.current && !prefersReducedMotion() ? ACTIVE_SLIDE : "none";
    pill.style.transform = `translate(${x}px, ${y}px)`;
    pill.style.width = `${item.offsetWidth}px`;
    pill.style.height = `${item.offsetHeight}px`;
    pill.style.opacity = "1";
    placed.current = true;
  }, []);

  useIsoLayoutEffect(place);

  useEffect(() => {
    const host = pillRef.current?.parentElement;
    if (!host || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(place);
    observer.observe(host);
    return () => observer.disconnect();
  }, [place]);

  return pillRef;
}

/** The closest ancestor that scrolls vertically, or null when the page itself scrolls. */
export function nearestScrollable(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return null;
}

/**
 * Scrolls `el` to `offset` px below the top of `scroller` (the window when
 * null). Only that scroller moves: unlike `scrollIntoView`, the page and any
 * outer scroll area stay where they are.
 */
export function scrollWithin(scroller: HTMLElement | null, el: HTMLElement, offset = 24) {
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
  if (scroller) {
    const box = scroller.getBoundingClientRect();
    // A scaled ancestor shrinks rects but not scrollTop; undo it so the target lands true.
    const scale = scroller.offsetHeight ? box.height / scroller.offsetHeight : 1;
    const top = (el.getBoundingClientRect().top - box.top) / (scale || 1) + scroller.scrollTop - offset;
    scroller.scrollTo({ top: Math.max(0, top), behavior });
  } else {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior });
  }
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
/** The visitor's reduced-motion preference; false while server-rendering. */
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

const NO_HOVER = "(hover: none)";
const subscribeNoHover = (onChange: () => void) => {
  const mq = window.matchMedia(NO_HOVER);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
/** True on touch-only devices, which have no hover; false while server-rendering. */
const useNoHover = () =>
  useSyncExternalStore(
    subscribeNoHover,
    () => window.matchMedia(NO_HOVER).matches,
    () => false,
  );

const TRANSITION_MS = 500;
// Soft settle: slow to start, slow to settle.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MARK_WIDTH = 28;
const GAP = 12;
// Inner padding of a row, so the hover pill has room around the mark and label.
const ROW_PAD = 10;
// Mark length by role: a quick visual rhythm of who said what.
const MARK_LENGTH = { user: 28, assistant: 18, system: 10 } as const;

export interface TimelineCheckpoint {
  id: string;
  label: string;
  sublabel?: string;
  role?: "user" | "assistant" | "system";
}

export interface ConversationTimelineProps {
  /** Read-only, so an `as const` list is accepted as written. */
  checkpoints: readonly TimelineCheckpoint[];
  activeId?: string;
  onSelect?: (id: string) => void;
  /** Which side the text sits — "right" (default) or "left". */
  side?: "left" | "right";
  /** Per-row height once expanded (hovering / focusing the rail), in px. Default 24. */
  rowHeight?: number;
  /** Per-row height at rest — just the marks, tightly packed. Default 10. */
  collapsedRowHeight?: number;
  /** Rows visible before scrolling. Height = visibleCount * rowHeight. Default 10. */
  visibleCount?: number;
  /** Fixed label column width (px) — labels truncate past this. Default 240. */
  labelWidth?: number;
  /**
   * Render the label column. Turn it off where width is tight — beside a chat
   * on a phone — and the rail becomes a marks-only minimap: the messages it
   * points at already carry the text. Marks keep their `aria-label`. Default true.
   */
  showLabels?: boolean;
  /** Accent colour for the active row's line. Defaults to the theme's primary. */
  accent?: string;
  className?: string;
}

/**
 * A dense rail of thin marks, one per message. Hover or focus expands it into
 * the full labelled list: rows grow to `rowHeight` and labels fade in. The row
 * under the cursor gets extra emphasis on top of that. `visibleCount` rows are
 * shown at once and the rest scroll.
 */
export function ConversationTimeline({
  checkpoints,
  activeId,
  onSelect,
  side = "right",
  rowHeight = 24,
  collapsedRowHeight = 10,
  visibleCount = 10,
  labelWidth = 240,
  showLabels = true,
  accent = "var(--primary)",
  className,
}: ConversationTimelineProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Touch has no hover, so stay expanded and keep the labels reachable. The
  // rail starts expanded there and follows the media query whenever it flips;
  // adjusted while rendering rather than in an effect.
  const noHover = useNoHover();
  const [expanded, setExpanded] = useState(noHover);
  const [prevNoHover, setPrevNoHover] = useState(noHover);
  if (noHover !== prevNoHover) {
    setPrevNoHover(noHover);
    setExpanded(noHover);
  }
  const reduce = useReducedMotion();
  const isRight = side === "right";

  // Rows resize from 10px to 24px while scrolled, so the same scrollTop would
  // point at a different row. Anchor to the row element at the top and read
  // its live `offsetTop` instead of computing one from an assumed row height,
  // which would fight the in-progress transition.
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const anchorIndexRef = useRef(0);
  const captureScrollAnchor = () => {
    const el = containerRef.current;
    if (!el) return;
    const idx = rowRefs.current.findIndex(
      (row) => row && row.offsetTop + row.offsetHeight > el.scrollTop,
    );
    anchorIndexRef.current = idx < 0 ? 0 : idx;
  };
  useEffect(() => {
    const el = containerRef.current;
    const anchor = rowRefs.current[anchorIndexRef.current];
    if (!el || !anchor) return;
    const apply = () => {
      el.scrollTop = anchor.offsetTop;
    };
    apply();
    if (reduce) return;
    // Re-applied every frame for the transition's duration. The anchor's
    // offsetTop moves a little each frame, so re-reading it keeps the view
    // tracking rather than jumping once at the end.
    let raf = 0;
    const deadline = performance.now() + TRANSITION_MS + 50;
    const tick = () => {
      apply();
      if (performance.now() < deadline) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  // One hover pill slides to the row under the pointer. Rows grow while the
  // rail opens, so the pill waits for the rail to settle, then picks up the row
  // already under the pointer.
  const { containerProps, pillRef, hide } = useHoverPill<HTMLDivElement>();
  const settled = useRef(expanded);
  useEffect(() => {
    settled.current = false;
    if (!expanded) {
      hide();
      return;
    }
    const t = window.setTimeout(() => {
      settled.current = true;
      rowRefs.current
        .find((row) => row?.matches(":hover"))
        ?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    }, reduce ? 0 : TRANSITION_MS + 30);
    return () => window.clearTimeout(t);
  }, [expanded, reduce, hide]);

  const rowH = expanded ? rowHeight : collapsedRowHeight;
  const activeIndex = checkpoints.findIndex((cp) => cp.id === activeId);
  const hoveredIndex = checkpoints.findIndex((cp) => cp.id === hoveredId);

  // Height is the only animated dimension. Gap and width stay fixed so the
  // rail never resizes horizontally and only one property drives layout.
  const transition = reduce
    ? "none"
    : `height ${TRANSITION_MS}ms ${EASE}`;
  // +4px absorbs the hover nudge's translateX so it never clips against the
  // rail's own overflow-x boundary.
  const railWidth = ROW_PAD * 2 + MARK_WIDTH + 4 + (showLabels ? GAP + labelWidth : 0);
  // With the scrollbar hidden there's no native cue that a taller list
  // continues past view — fade the top/bottom edges as the affordance, but
  // only when there's actually more to scroll to.
  const isScrollable = checkpoints.length > visibleCount;
  const edgeFade = isScrollable
    ? "linear-gradient(to bottom, transparent, black 12px, black calc(100% - 12px), transparent)"
    : undefined;

  return (
    <>
      <div
        ref={containerRef}
        {...containerProps}
        className={cn(
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0 relative flex flex-col overflow-y-auto overflow-x-hidden",
          className,
        )}
        style={{
          width: railWidth,
          maxHeight: visibleCount * (expanded ? rowHeight : collapsedRowHeight),
          transition,
          // Native scroll anchoring doesn't handle this case (every row resizes
          // at once) and otherwise fights our own re-anchoring above.
          overflowAnchor: "none",
          WebkitMaskImage: edgeFade,
          maskImage: edgeFade,
        }}
        onPointerOver={(e) => {
          if (settled.current) containerProps.onPointerOver(e);
        }}
        onMouseEnter={() => {
          captureScrollAnchor();
          setExpanded(true);
        }}
        onMouseLeave={() => {
          captureScrollAnchor();
          setExpanded(false);
          setHoveredId(null);
        }}
        onFocus={(e) => {
          containerProps.onFocus(e);
          captureScrollAnchor();
          setExpanded(true);
        }}
        onBlur={(e) => {
          containerProps.onBlur(e);
          if (!e.currentTarget.contains(e.relatedTarget)) {
            captureScrollAnchor();
            setExpanded(false);
          }
        }}
      >
        <span
          ref={pillRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 rounded-full bg-foreground/[0.06] opacity-0"
        />
        {/* The selection: one pill that glides to the active row. Rows are all
            one height, so its offset is index * rowHeight and it rides the same
            transition as the rows, with no measuring. Hidden at rest, where the
            glowing mark already says which one is active. */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 w-full rounded-full"
          style={{
            height: rowH,
            transform: `translateY(${Math.max(activeIndex, 0) * rowH}px)`,
            background: `color-mix(in oklab, ${accent} 12%, transparent)`,
            opacity: expanded && activeIndex >= 0 ? 1 : 0,
            transition: reduce
              ? "none"
              : `transform ${TRANSITION_MS}ms ${EASE}, height ${TRANSITION_MS}ms ${EASE}, opacity ${TRANSITION_MS}ms ${EASE}`,
          }}
        />
        {checkpoints.map((cp, i) => {
          const isActive = cp.id === activeId;
          const isHovered = i === hoveredIndex;

          return (
            <button
              key={cp.id}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              type="button"
              data-pill
              onMouseEnter={() => setHoveredId(cp.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelect?.(cp.id)}
              aria-label={cp.label}
              aria-current={isActive || undefined}
              className={cn(
                "group relative z-10 flex shrink-0 cursor-pointer items-center rounded-full outline-none active:scale-[0.98]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isRight ? "flex-row" : "flex-row-reverse",
              )}
              style={{
                height: expanded ? rowHeight : collapsedRowHeight,
                gap: GAP,
                paddingInline: ROW_PAD,
                transition: reduce ? "none" : `${transition}, transform 200ms ${EASE}`,
              }}
            >
              {/* the mark: its slot is fixed, so only its length (by role) and
                  colour change. The active one carries a soft glow. */}
              <span
                className={cn("flex shrink-0 items-center", isRight ? "justify-start" : "justify-end")}
                style={{ width: MARK_WIDTH }}
              >
                <span
                  className="rounded-full transition-[opacity,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{
                    height: 2,
                    width: MARK_LENGTH[cp.role ?? "assistant"],
                    background: isActive ? accent : "currentColor",
                    opacity: isActive
                      ? 1
                      : hoveredIndex < 0
                        ? 0.28
                        : [0.8, 0.5, 0.38][Math.abs(i - hoveredIndex)] ?? 0.28,
                    boxShadow: isActive
                      ? `0 0 10px color-mix(in oklab, ${accent} 55%, transparent)`
                      : "none",
                  }}
                />
              </span>

              {/* the label blurs in from the mark's side, rows cascading 20 ms
                  apart, and blurs out on collapse. Weight stays constant so it
                  never changes layout width. */}
              {showLabels && (
                <span
                  className={cn(
                    "min-w-0 truncate whitespace-nowrap tracking-[-0.01em]",
                    isRight ? "text-left" : "text-right",
                    isActive ? "font-medium" : "font-normal",
                    isHovered
                      ? "text-foreground"
                      : isActive
                        ? "text-foreground/90"
                        : "text-muted-foreground",
                  )}
                  style={{
                    width: labelWidth,
                    fontSize: 13,
                    opacity: expanded ? 1 : 0,
                    filter: expanded ? "none" : "blur(6px)",
                    transform: `translateX(${expanded ? 0 : isRight ? -10 : 10}px)`,
                    transition: reduce
                      ? "none"
                      : `opacity ${TRANSITION_MS}ms ${EASE}, filter ${TRANSITION_MS}ms ${EASE}, transform ${TRANSITION_MS}ms ${EASE}, color 300ms ${EASE}`,
                    transitionDelay: reduce || !expanded ? "0ms" : `${Math.min(i, 8) * 20}ms`,
                  }}
                >
                  {cp.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

export default ConversationTimeline
