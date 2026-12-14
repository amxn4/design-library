"use client"

import React, { useEffect, useRef, useCallback, useState, type CSSProperties, useLayoutEffect, useSyncExternalStore, type FocusEvent, type PointerEvent, type RefObject } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/lib/accent.ts ----
/**
 * Bridging the docs colour picker into a preview.
 *
 * Most blocks are already written against the `--primary` token (`bg-primary`,
 * `ring-primary/30`, `text-primary-foreground`…). Rather than teaching each one a
 * bespoke `color` prop, a demo can repoint that token for its own subtree and
 * every one of those classes follows along.
 */

/** The swatches the picker offers, as concrete CSS colours. */
const PRESET_HEX: Record<string, string> = {
  lavender: "#9b8afb",
  indigo: "#6366f1",
  rose: "#f43f5e",
  emerald: "#10b981",
  zinc: "#18181b",
};

/** True when the picker sits on "Default" — the page theme should win. */
export function isDefaultAccent(color?: string): boolean {
  return !color || color === "primary" || color === "default";
}

/**
 * Turns a picker value into a CSS colour, or null for "Default" — meaning
 * nothing should be overridden, so the theme (and the sidebar customizer)
 * keeps control.
 */
export function resolveAccent(color?: string): string | null {
  if (isDefaultAccent(color)) return null;
  return PRESET_HEX[color as string] ?? (color as string);
}

/**
 * The picker value in a form every block accepts. Blocks know the older swatch
 * names but not "lavender" — and since that is also a CSS named colour
 * (#e6e6fa), a block that passes unknown names straight through would paint
 * the wrong shade, while others fall back to a different palette. Demos that
 * hand the picker value to such a block run it through this first. Every
 * other value is returned untouched.
 */
export function toBlockColor(color: string): string;
export function toBlockColor(color: string | undefined): string | undefined;
export function toBlockColor(color?: string): string | undefined {
  return color === "lavender" ? PRESET_HEX.lavender : color;
}

function parseHex(input: string): [number, number, number] | null {
  const hex = input.trim().replace(/^#/, "");
  if (/^[a-f\d]{3}$/i.test(hex)) {
    const [r, g, b] = hex.split("");
    return [parseInt(r + r, 16), parseInt(g + g, 16), parseInt(b + b, 16)];
  }
  if (/^[a-f\d]{6}$/i.test(hex)) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  return null;
}

/** Legible foreground for content sitting on a filled `color` swatch. */
export function accentForeground(color: string): string {
  const rgb = parseHex(color);
  if (!rgb) return "#ffffff";
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance =
    0.2126 * channel(rgb[0]) +
    0.7152 * channel(rgb[1]) +
    0.0722 * channel(rgb[2]);
  return luminance > 0.45 ? "#09090b" : "#ffffff";
}

/** The theme tokens a picked accent repoints, as `--name` → value. */
export function accentTokens(color?: string): Record<string, string> {
  const resolved = resolveAccent(color);
  if (!resolved) return {};
  return {
    "--primary": resolved,
    "--primary-foreground": accentForeground(resolved),
    "--ring": resolved,
  };
}

/**
 * Inline style repointing `--primary` at the picked accent for one subtree.
 * `--primary-foreground` is derived alongside it, otherwise a light pick leaves
 * `text-primary-foreground` content unreadable on its own fill. Returns `{}` on
 * "Default" so the page theme still wins.
 */
export function accentStyle(color?: string): CSSProperties {
  return accentTokens(color) as CSSProperties;
}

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

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the visitor asked for less motion. False during server rendering. */
export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

/** The same check, for code running outside render. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches;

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

const LETTER_SPRING = springTiming({ stiffness: 95, damping: 14, mass: 1.25 });

/** A wordmark letter rising into place, each one 80ms after the one before. */
function letterStyle(inView: boolean, index: number): React.CSSProperties {
  if (!inView) return { opacity: 0, transform: "translateY(75%) scale(0.94)", filter: "blur(10px)" };
  const timing = `${LETTER_SPRING.duration}ms ${LETTER_SPRING.easing} ${index * 80}ms`;
  return { opacity: 1, filter: "blur(0px)", transition: `transform ${timing}, opacity ${timing}, filter ${timing}` };
}

export interface ParticleCanvasProps extends React.HTMLAttributes<HTMLDivElement> {
  content?: string;
  variant?: "repel" | "wordmark-glow" | (string & {});
  particleSize?: number;
  particleGap?: number;
  speed?: number;
  color?: string;
  backgroundColor?: string;
  interactive?: boolean;
  fontSize?: number;
  fontFamily?: string;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  scatterSeed: number;
  forceMult: number;
}

const PRESET_ACCENT_HEX: Record<string, string> = {
  lavender: "#9b8afb",
  indigo: "#6366f1",
  rose: "#f43f5e",
  emerald: "#10b981",
  zinc: "#18181b",
  amber: "#f59e0b",
  blue: "#3b82f6",
  violet: "#8b5cf6",
  purple: "#a855f7",
  cyan: "#06b6d4",
  teal: "#14b8a6",
  orange: "#f97316",
  red: "#ef4444",
  pink: "#ec4899",
  yellow: "#eab308",
  green: "#22c55e",
};

/** Turns a preset accent name or custom hex string into a CSS color, or null for default theme. */
function resolveColorAccent(color?: string): string | null {
  if (!color || color === "primary" || color === "default") return null;
  const normalized = color.toLowerCase();
  return PRESET_ACCENT_HEX[normalized] ?? resolveAccent(color) ?? color;
}

export interface WordmarkGlowProps extends React.HTMLAttributes<HTMLDivElement> {
  content?: string;
  color?: string;
  className?: string;
}

/** The wordmark's letters, sized in one place so the resting and lit layers line up exactly. */
function WordmarkLetters({
  content,
  fontSize,
  charRatio,
  inView,
  reduceMotion,
  className,
}: {
  content: string;
  fontSize: number | null;
  charRatio: number;
  inView: boolean;
  reduceMotion: boolean;
  className: string;
}) {
  return (
    <p
      style={{ fontSize: fontSize ? `${fontSize}px` : `clamp(1.75rem, calc(92cqi / ${charRatio}), 19rem)` }}
      className={cn("flex w-full max-w-full select-none justify-center whitespace-nowrap font-semibold leading-[0.82] tracking-[-0.035em]", className)}
    >
      {[...content].map((letter, index) => (
        <span
          key={index}
          style={reduceMotion ? undefined : letterStyle(inView, index)}
          className="inline-block px-[0.02em] last:pr-[0.14em]"
        >
          {letter}
        </span>
      ))}
    </p>
  );
}

export function WordmarkGlowCanvas({
  content = "AlgorizeTech",
  color,
  className,
  style,
  ...props
}: WordmarkGlowProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  const reduceMotion = usePrefersReducedMotion();
  const lettersRef = useRef<HTMLDivElement>(null);
  const lettersInView = useInView(lettersRef, { amount: 0.25 });

  const updateFontSize = useCallback(() => {
    if (!wrapRef.current || !measureRef.current) return;
    const containerWidth = wrapRef.current.clientWidth;
    const widthAt100 = measureRef.current.offsetWidth;
    if (containerWidth > 0 && widthAt100 > 0) {
      // Fill full width edge-to-edge safely without any clipping on left or right
      const targetWidth = Math.min(containerWidth - 24, containerWidth * 0.95);
      const computedSize = (targetWidth / widthAt100) * 100;
      setFontSize(Math.min(Math.max(computedSize, 16), 340));
    }
  }, []);

  useEffect(() => {
    updateFontSize();
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(updateFontSize);
    }
    const node = wrapRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => updateFontSize());
    observer.observe(node);
    return () => observer.disconnect();
  }, [updateFontSize, content]);

  // Writes pointer position as --mx / --my for the lit-letter mask
  useEffect(() => {
    const node = wrapRef.current;
    if (!node || typeof window === "undefined" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (event: PointerEvent) => {
      // Measured from the letters, because the lit-letter mask is positioned inside them.
      const rect = (lettersRef.current ?? node).getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.setProperty("--mx", `${x}px`);
        node.style.setProperty("--my", `${y}px`);
      });
    };
    node.addEventListener("pointermove", onMove);
    return () => {
      node.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const dynamicAccent = accentStyle(color);
  const charRatio = content ? Math.max(content.length * 0.58, 2.5) : 4.5;

  return (
    <div
      ref={wrapRef}
      style={{ ...dynamicAccent, ...style }}
      className={cn(
        "group/word relative isolate flex w-full h-full min-h-[240px] items-end justify-center overflow-hidden px-3 pt-10 pb-0 select-none bg-background text-foreground transition-colors [container-type:inline-size]",
        className
      )}
      {...props}
    >
      {/* Invisible measurement element to compute 100% exact full-width font scaling */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="invisible absolute left-0 top-0 pointer-events-none select-none whitespace-nowrap font-semibold leading-[0.82] tracking-[-0.035em]"
        style={{ fontSize: "100px" }}
      >
        {[...content].map((letter, i) => (
          <span key={i} className="inline-block px-[0.02em] last:pr-[0.14em]">
            {letter}
          </span>
        ))}
      </span>

      <div ref={lettersRef} aria-hidden="true" className="pointer-events-none relative mb-[-0.025em] flex w-full max-w-full justify-center">
        {/* Resting letters: the theme colour at low strength, fading out towards the bottom edge */}
        <WordmarkLetters
          content={content}
          fontSize={fontSize}
          charRatio={charRatio}
          inView={lettersInView}
          reduceMotion={reduceMotion}
          className="text-primary/[0.22] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_92%)]"
        />
        {/* Lit letters: the same word at full theme colour, revealed only around the pointer. The glow lives inside the glyphs, never on the ground behind them. */}
        <WordmarkLetters
          content={content}
          fontSize={fontSize}
          charRatio={charRatio}
          inView={lettersInView}
          reduceMotion={reduceMotion}
          className="absolute inset-x-0 top-0 text-primary opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [mask-image:radial-gradient(224px_circle_at_var(--mx,50%)_var(--my,70%),#000_0%,rgb(0_0_0/0.55)_38%,transparent_74%)] group-hover/word:opacity-100 motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}

function StandardParticleCanvas({
  content = "AlgorizeTech",
  variant = "repel",
  particleSize = 2.5,
  particleGap = 5,
  speed = 1,
  color,
  backgroundColor = "transparent",
  interactive = true,
  fontSize,
  fontFamily = "system-ui, -apple-system, sans-serif",
  className,
  style,
  ...props
}: ParticleCanvasProps) {
  // The dots are drawn in a picked colour, or else in whatever --primary resolves to
  // *here*. A probe inside the component is read (not <body> or <html>), so a theme
  // preset, a dark-mode switch or an accent set on any ancestor all reach the dots.
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const pickedColor = resolveColorAccent(color);
  const colorRef = useRef("#18181b");
  const readColor = useCallback(() => {
    const probe = probeRef.current;
    colorRef.current = pickedColor ?? (probe ? getComputedStyle(probe).color : colorRef.current);
  }, [pickedColor]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  const sampleParticles = useCallback(
    (width: number, height: number): Promise<{ x: number; y: number }[]> => {
      return new Promise((resolve) => {
        const offscreen = document.createElement("canvas");
        offscreen.width = width;
        offscreen.height = height;
        const ctx = offscreen.getContext("2d", { willReadFrequently: true });

        if (!ctx) {
          resolve([]);
          return;
        }

        const sampled: { x: number; y: number }[] = [];

        // Device Breakpoint Gap Rules:
        // Small (< 768px): gap = 3.0px
        // MD (768px - 1023px): gap = 4.0px
        // Large (>= 1024px): gap = 5.0px (or particleGap prop)
        let currentGap: number;
        if (width < 768) {
          currentGap = 3;
        } else if (width < 1024) {
          currentGap = 4;
        } else {
          currentGap = Math.max(2, Math.round(particleGap));
        }

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const maxTextWidth = Math.max(40, width * (width < 768 ? 0.86 : 0.9));
        let calcFontSize = fontSize || Math.min(maxTextWidth / (content.length * 0.58), height * 0.42);
        ctx.font = `bold ${calcFontSize}px ${fontFamily}`;

        // Ensure text never clips on the left or right on small screens
        if (!fontSize) {
          const measuredWidth = ctx.measureText(content).width;
          if (measuredWidth > maxTextWidth && measuredWidth > 0) {
            calcFontSize = Math.floor(calcFontSize * (maxTextWidth / measuredWidth));
            ctx.font = `bold ${calcFontSize}px ${fontFamily}`;
          }
        }

        ctx.fillText(content, width / 2, height / 2);

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        for (let y = 0; y < height; y += currentGap) {
          for (let x = 0; x < width; x += currentGap) {
            const index = (Math.floor(y) * width + Math.floor(x)) * 4;
            const alpha = data[index + 3];
            if (alpha > 128) {
              sampled.push({ x: Math.floor(x), y: Math.floor(y) });
            }
          }
        }
        resolve(sampled);
      });
    },
    [content, particleGap, fontSize, fontFamily]
  );

  const initParticles = useCallback(
    async (width: number, height: number) => {
      const targets = await sampleParticles(width, height);
      const newParticles: Particle[] = [];

      targets.forEach((target) => {
        newParticles.push({
          x: target.x,
          y: target.y,
          originX: target.x,
          originY: target.y,
          targetX: target.x,
          targetY: target.y,
          vx: 0,
          vy: 0,
          size: particleSize,
          color: colorRef.current,
          scatterSeed: (Math.random() - 0.5) * 0.7,
          forceMult: 0.6 + Math.random() * 0.8,
        });
      });

      particlesRef.current = newParticles;
    },
    [sampleParticles, particleSize]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    readColor();
    let frame = 0;
    let width = (canvas.width = container.clientWidth);
    let height = (canvas.height = container.clientHeight);

    const handleResize = () => {
      if (!container || !canvas) return;
      width = canvas.width = container.clientWidth;
      height = canvas.height = container.clientHeight;
      initParticles(width, height);
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    initParticles(width, height);

    const render = () => {
      // Re-read the theme colour a few times a second; it is one cheap style lookup.
      if (++frame % 20 === 0) readColor();
      ctx.clearRect(0, 0, width, height);

      if (backgroundColor && backgroundColor !== "transparent") {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, width, height);
      }

      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      // Device Breakpoint Size Rules:
      // Small (< 768px): particleSize = 1.5px
      // MD (768px - 1023px): particleSize = 2.0px
      // Large (>= 1024px): particleSize = 2.5px
      let currentParticleSize: number;
      let currentRadius: number;

      if (width < 768) {
        currentParticleSize = 1.5;
        currentRadius = 45;
      } else if (width < 1024) {
        currentParticleSize = 2.0;
        currentRadius = 65;
      } else {
        currentParticleSize = particleSize;
        currentRadius = 85;
      }

      // Lock global alpha to 1.0 for 100% solid, identical color brightness across ALL dots
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = colorRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Smooth fluid spring return to origin
        const dx = p.originX - p.x;
        const dy = p.originY - p.y;
        p.x += dx * 0.09 * speed;
        p.y += dy * 0.09 * speed;

        // Organic staggered repulsion force ("chorai chitai jabe")
        if (interactive && mouse.active) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const dist = Math.sqrt(mdx * mdx + mdy * mdy);

          if (dist < currentRadius) {
            const force = (currentRadius - dist) / currentRadius;
            // Add unique scatter angle perturbation and staggered velocity per particle
            const angle = Math.atan2(mdy, mdx) + p.scatterSeed * force;
            const push = force * 35 * p.forceMult * speed;
            p.x += Math.cos(angle) * push;
            p.y += Math.sin(angle) * push;
          }
        }

        // Render distinct circular particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentParticleSize, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      resizeObserver.disconnect();
    };
  }, [initParticles, backgroundColor, speed, interactive, readColor, particleSize]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !interactive) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseRef.current.x = x;
    mouseRef.current.y = y;
    mouseRef.current.active = true;
    containerRef.current.style.setProperty("--mx", `${x}px`);
    containerRef.current.style.setProperty("--my", `${y}px`);
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
    mouseRef.current.x = -9999;
    mouseRef.current.y = -9999;
    if (containerRef.current) {
      containerRef.current.style.removeProperty("--mx");
      containerRef.current.style.removeProperty("--my");
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || !interactive || e.touches.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;
    mouseRef.current.x = x;
    mouseRef.current.y = y;
    mouseRef.current.active = true;
    containerRef.current.style.setProperty("--mx", `${x}px`);
    containerRef.current.style.setProperty("--my", `${y}px`);
  };

  const dynamicAccent = accentStyle(color);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseLeave}
      style={{ ...dynamicAccent, ...style }}
      className={cn(
        "group/canvas relative w-full h-full min-h-[600px] overflow-hidden select-none cursor-crosshair transition-colors",
        className
      )}
      {...props}
    >
      <span ref={probeRef} aria-hidden="true" style={{ color: "var(--primary)" }} className="pointer-events-none absolute size-0 opacity-0" />
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

export function ParticleCanvas(props: ParticleCanvasProps) {
  if (props.variant === "wordmark-glow") {
    const { content, color, className, style } = props;
    return <WordmarkGlowCanvas content={content} color={color} className={className} style={style} />;
  }
  return <StandardParticleCanvas {...props} />;
}

export default ParticleCanvas;
