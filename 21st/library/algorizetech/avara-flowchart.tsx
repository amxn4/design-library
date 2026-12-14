"use client"

import { cn } from "@/lib/utils"
import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState, useCallback, useSyncExternalStore, type FocusEvent, type PointerEvent, type RefObject, createElement, type ComponentType, type SVGProps, createContext, useContext } from "react"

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

// ---- inlined from src/components/custom/ui/animated-icons.tsx ----
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
  /** Play the motion on hover or focus. Default true. */
  animated?: boolean;
  /** Also play it once when the icon mounts, for icons that mark a state change. */
  animateOnMount?: boolean;
};

/** Anything that renders like an icon: these, or a Lucide icon. */
export type IconComponent = ComponentType<IconProps>;

type IconNode = [tag: string, attrs: Record<string, string>][];

const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

const move = (x: string, y = "0") => `translate(${x}, ${y})`;

type Preset = {
  frames: Keyframe[];
  duration: number;
  /** Draw each shape in with a stroke instead of moving the whole icon. */
  draw?: boolean;
};

const PRESETS = {
  nudgeRight: { duration: 650, frames: [{ transform: move("0") }, { transform: move("18%") }, { transform: move("0") }] },
  nudgeLeft: { duration: 650, frames: [{ transform: move("0") }, { transform: move("-18%") }, { transform: move("0") }] },
  nudgeUp: { duration: 650, frames: [{ transform: move("0") }, { transform: move("0", "-18%") }, { transform: move("0") }] },
  nudgeDown: { duration: 650, frames: [{ transform: move("0") }, { transform: move("0", "18%") }, { transform: move("0") }] },
  float: { duration: 700, frames: [{ transform: move("0") }, { transform: move("14%", "-14%") }, { transform: move("0") }] },
  spin: { duration: 800, frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }] },
  spinBack: { duration: 800, frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }] },
  spinSlow: { duration: 1200, frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(180deg)" }] },
  wiggle: {
    duration: 750,
    frames: [0, -14, 12, -8, 4, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
  },
  shake: {
    duration: 520,
    frames: [0, -9, 9, -6, 6, 0].map((x) => ({ transform: move(`${x}%`) })),
  },
  pop: {
    duration: 600,
    frames: [{ transform: "scale(1)" }, { transform: "scale(0.8)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }],
  },
  pulse: { duration: 650, frames: [{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }] },
  pulseBeat: {
    duration: 700,
    frames: [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(0.96)" }, { transform: "scale(1)" }],
  },
  bounce: {
    duration: 750,
    frames: [0, -20, 0, -8, 0].map((y) => ({ transform: move("0", `${y}%`) })),
  },
  tilt: {
    duration: 650,
    frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(-14deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0deg)" }],
  },
  tiltUp: {
    duration: 650,
    frames: [
      { transform: "rotate(0deg) translateY(0)" },
      { transform: "rotate(-14deg) translateY(-10%)" },
      { transform: "rotate(6deg) translateY(0)" },
      { transform: "rotate(0deg) translateY(0)" },
    ],
  },
  tiltDown: {
    duration: 650,
    frames: [
      { transform: "rotate(0deg) translateY(0)" },
      { transform: "rotate(12deg) translateY(10%)" },
      { transform: "rotate(-6deg) translateY(0)" },
      { transform: "rotate(0deg) translateY(0)" },
    ],
  },
  flash: {
    duration: 600,
    frames: [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.16)", opacity: 0.55 },
      { transform: "scale(1)", opacity: 1 },
    ],
  },
  draw: {
    duration: 650,
    draw: true,
    frames: [
      { strokeDasharray: "1 1", strokeDashoffset: "1", opacity: 0 },
      { strokeDasharray: "1 1", strokeDashoffset: "1", opacity: 1, offset: 0.02 },
      { strokeDasharray: "1 1", strokeDashoffset: "0", opacity: 1 },
    ],
  },
  none: { duration: 0, frames: [] },
} satisfies Record<string, Preset>;

export type IconPreset = keyof typeof PRESETS;

/** What an icon animates with: the control around it, else the icon itself. */
const HOST =
  'button, a, label, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [data-icon-host]';

const play = (svg: SVGSVGElement, preset: Preset) => {
  if (!preset.frames.length || prefersReducedMotion() || typeof svg.animate !== "function") return;
  if (svg.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return;
  if (preset.draw) {
    Array.from(svg.children).forEach((shape, i) =>
      shape.animate(preset.frames, { duration: preset.duration, delay: i * 90, easing: SOFT, fill: "backwards" }),
    );
    return;
  }
  svg.animate(preset.frames, { duration: preset.duration, easing: SOFT });
};

function defineIcon(name: string, presetName: IconPreset, nodes: IconNode): IconComponent {
  const preset: Preset = PRESETS[presetName];

  const Icon = forwardRef<SVGSVGElement, IconProps>(function AnimatedIcon(
    {
      size = 24,
      strokeWidth = 2,
      color = "currentColor",
      className,
      animated = true,
      animateOnMount = false,
      style,
      children,
      ...rest
    },
    forwardedRef,
  ) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const setRef = useCallback(
      (node: SVGSVGElement | null) => {
        svgRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    useEffect(() => {
      const svg = svgRef.current;
      if (!svg || !animated || !preset.frames.length) return;
      const host = svg.closest<HTMLElement>(HOST) ?? svg;
      const run = () => play(svg, preset);
      const onFocus = () => {
        if (host.matches(":focus-visible")) run();
      };
      host.addEventListener("pointerenter", run);
      host.addEventListener("focusin", onFocus);
      const frame = animateOnMount ? requestAnimationFrame(run) : 0;
      return () => {
        host.removeEventListener("pointerenter", run);
        host.removeEventListener("focusin", onFocus);
        if (frame) cancelAnimationFrame(frame);
      };
    }, [animated, animateOnMount]);

    const labelled = rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;

    return (
      <svg
        ref={setRef}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={labelled ? undefined : true}
        data-icon={name}
        className={cn("lucide", className)}
        style={{ transformOrigin: "50% 50%", ...style }}
        {...rest}
      >
        {nodes.map(([tag, attrs], i) =>
          createElement(tag, { key: i, ...attrs, ...(preset.draw ? { pathLength: 1 } : null) }),
        )}
        {children}
      </svg>
    );
  });
  Icon.displayName = `${name}Icon`;
  return Icon;
}

export const ActivityIcon = defineIcon("Activity", "pulseBeat", [
  ["path", {"d":"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}],
]);

export const ArrowDownIcon = defineIcon("ArrowDown", "nudgeDown", [
  ["path", {"d":"M12 5v14"}],
  ["path", {"d":"m19 12-7 7-7-7"}],
]);

export const ArrowLeftIcon = defineIcon("ArrowLeft", "nudgeLeft", [
  ["path", {"d":"m12 19-7-7 7-7"}],
  ["path", {"d":"M19 12H5"}],
]);

export const ArrowRightIcon = defineIcon("ArrowRight", "nudgeRight", [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"m12 5 7 7-7 7"}],
]);

export const ArrowUpIcon = defineIcon("ArrowUp", "nudgeUp", [
  ["path", {"d":"m5 12 7-7 7 7"}],
  ["path", {"d":"M12 19V5"}],
]);

export const ArrowUpRightIcon = defineIcon("ArrowUpRight", "float", [
  ["path", {"d":"M7 7h10v10"}],
  ["path", {"d":"M7 17 17 7"}],
]);

export const AtomIcon = defineIcon("Atom", "spinSlow", [
  ["circle", {"cx":"12","cy":"12","r":"1"}],
  ["path", {"d":"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"}],
  ["path", {"d":"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"}],
]);

export const AudioLinesIcon = defineIcon("AudioLines", "pulse", [
  ["path", {"d":"M2 10v3"}],
  ["path", {"d":"M6 6v11"}],
  ["path", {"d":"M10 3v18"}],
  ["path", {"d":"M14 8v7"}],
  ["path", {"d":"M18 5v13"}],
  ["path", {"d":"M22 10v3"}],
]);

export const BellIcon = defineIcon("Bell", "wiggle", [
  ["path", {"d":"M10.268 21a2 2 0 0 0 3.464 0"}],
  ["path", {"d":"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}],
]);

export const BookmarkIcon = defineIcon("Bookmark", "bounce", [
  ["path", {"d":"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}],
]);

export const BotIcon = defineIcon("Bot", "bounce", [
  ["path", {"d":"M12 8V4H8"}],
  ["rect", {"width":"16","height":"12","x":"4","y":"8","rx":"2"}],
  ["path", {"d":"M2 14h2"}],
  ["path", {"d":"M20 14h2"}],
  ["path", {"d":"M15 13v2"}],
  ["path", {"d":"M9 13v2"}],
]);

export const BoxIcon = defineIcon("Box", "pulse", [
  ["path", {"d":"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],
  ["path", {"d":"m3.3 7 8.7 5 8.7-5"}],
  ["path", {"d":"M12 22V12"}],
]);

export const CalendarIcon = defineIcon("Calendar", "pop", [
  ["path", {"d":"M8 2v3"}],
  ["path", {"d":"M16 2v3"}],
  ["rect", {"x":"3","y":"3","width":"18","height":"18","rx":"2"}],
  ["path", {"d":"M3 9h18"}],
]);

export const Calendar1Icon = defineIcon("Calendar1", "pop", [
  ["path", {"d":"M11 13h1v4"}],
  ["path", {"d":"M16 2v3"}],
  ["path", {"d":"M3 9h18"}],
  ["path", {"d":"M8 2v3"}],
  ["rect", {"x":"3","y":"3","width":"18","height":"18","rx":"2"}],
]);

export const ChartLineIcon = defineIcon("ChartLine", "pulse", [
  ["path", {"d":"M3 3v16a2 2 0 0 0 2 2h16"}],
  ["path", {"d":"m19 9-5 5-4-4-3 3"}],
]);

export const ChartNoAxesColumnIcon = defineIcon("ChartNoAxesColumn", "bounce", [
  ["path", {"d":"M5 21v-6"}],
  ["path", {"d":"M12 21V3"}],
  ["path", {"d":"M19 21V9"}],
]);

export const CheckIcon = defineIcon("Check", "draw", [
  ["path", {"d":"M20 6 9 17l-5-5"}],
]);

export const CheckCheckIcon = defineIcon("CheckCheck", "draw", [
  ["path", {"d":"M18 6 7 17l-5-5"}],
  ["path", {"d":"m22 10-7.5 7.5L13 16"}],
]);

export const CheckCircle2Icon = defineIcon("CheckCircle2", "draw", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m16 9-5.5 5.5L8 12"}],
]);

export const CheckSquareIcon = defineIcon("CheckSquare", "pop", [
  ["path", {"d":"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"}],
  ["path", {"d":"m9 11 3 3L22 4"}],
]);

export const ChevronDownIcon = defineIcon("ChevronDown", "nudgeDown", [
  ["path", {"d":"m6 9 6 6 6-6"}],
]);

export const ChevronLeftIcon = defineIcon("ChevronLeft", "nudgeLeft", [
  ["path", {"d":"m15 18-6-6 6-6"}],
]);

export const ChevronRightIcon = defineIcon("ChevronRight", "nudgeRight", [
  ["path", {"d":"m9 18 6-6-6-6"}],
]);

export const ChevronsUpDownIcon = defineIcon("ChevronsUpDown", "nudgeDown", [
  ["path", {"d":"m7 15 5 5 5-5"}],
  ["path", {"d":"m7 9 5-5 5 5"}],
]);

export const CircleAlertIcon = defineIcon("CircleAlert", "shake", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["line", {"x1":"12","x2":"12","y1":"8","y2":"12"}],
  ["line", {"x1":"12","x2":"12.01","y1":"16","y2":"16"}],
]);

export const CircleCheckIcon = defineIcon("CircleCheck", "draw", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m16 9-5.5 5.5L8 12"}],
]);

export const CircleHelpIcon = defineIcon("CircleHelp", "shake", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5"}],
  ["path", {"d":"M12 17h.01"}],
]);

export const ClockIcon = defineIcon("Clock", "pulse", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"M12 6v6l4 2"}],
]);

export const CodeIcon = defineIcon("Code", "pulse", [
  ["path", {"d":"m16 18 6-6-6-6"}],
  ["path", {"d":"m8 6-6 6 6 6"}],
]);

export const CompassIcon = defineIcon("Compass", "float", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}],
]);

export const CopyIcon = defineIcon("Copy", "pop", [
  ["rect", {"width":"14","height":"14","x":"8","y":"8","rx":"2","ry":"2"}],
  ["path", {"d":"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}],
]);

export const CpuIcon = defineIcon("Cpu", "pulse", [
  ["path", {"d":"M12 20v2"}],
  ["path", {"d":"M12 2v2"}],
  ["path", {"d":"M17 20v2"}],
  ["path", {"d":"M17 2v2"}],
  ["path", {"d":"M2 12h2"}],
  ["path", {"d":"M2 17h2"}],
  ["path", {"d":"M2 7h2"}],
  ["path", {"d":"M20 12h2"}],
  ["path", {"d":"M20 17h2"}],
  ["path", {"d":"M20 7h2"}],
  ["path", {"d":"M7 20v2"}],
  ["path", {"d":"M7 2v2"}],
  ["rect", {"x":"4","y":"4","width":"16","height":"16","rx":"2"}],
  ["rect", {"x":"8","y":"8","width":"8","height":"8","rx":"1"}],
]);

export const CornerDownLeftIcon = defineIcon("CornerDownLeft", "nudgeLeft", [
  ["path", {"d":"M20 4v7a4 4 0 0 1-4 4H4"}],
  ["path", {"d":"m9 10-5 5 5 5"}],
]);

export const CreditCardIcon = defineIcon("CreditCard", "pulse", [
  ["rect", {"width":"20","height":"14","x":"2","y":"5","rx":"2"}],
  ["line", {"x1":"2","x2":"22","y1":"10","y2":"10"}],
  ["path", {"d":"M6 14h2"}],
]);

export const CrownIcon = defineIcon("Crown", "pop", [
  ["path", {"d":"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],
  ["path", {"d":"M5 21h14"}],
]);

export const DownloadIcon = defineIcon("Download", "nudgeDown", [
  ["path", {"d":"M12 15V3"}],
  ["path", {"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],
  ["path", {"d":"m7 10 5 5 5-5"}],
]);

export const Edit2Icon = defineIcon("Edit2", "tilt", [
  ["path", {"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],
]);

export const EllipsisIcon = defineIcon("Ellipsis", "bounce", [
  ["circle", {"cx":"12","cy":"12","r":"1"}],
  ["circle", {"cx":"19","cy":"12","r":"1"}],
  ["circle", {"cx":"5","cy":"12","r":"1"}],
]);

export const FileIcon = defineIcon("File", "pulse", [
  ["path", {"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],
  ["path", {"d":"M14 2v5a1 1 0 0 0 1 1h5"}],
]);

export const FileTextIcon = defineIcon("FileText", "pulse", [
  ["path", {"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],
  ["path", {"d":"M14 2v5a1 1 0 0 0 1 1h5"}],
  ["path", {"d":"M10 9H8"}],
  ["path", {"d":"M16 13H8"}],
  ["path", {"d":"M16 17H8"}],
]);

export const FolderIcon = defineIcon("Folder", "pulse", [
  ["path", {"d":"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],
]);

export const FolderOpenIcon = defineIcon("FolderOpen", "pulse", [
  ["path", {"d":"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}],
]);

export const GaugeIcon = defineIcon("Gauge", "pulse", [
  ["path", {"d":"m12 14 4-4"}],
  ["path", {"d":"M3.34 19a10 10 0 1 1 17.32 0"}],
]);

export const GitBranchIcon = defineIcon("GitBranch", "pulse", [
  ["path", {"d":"M15 6a9 9 0 0 0-9 9V3"}],
  ["circle", {"cx":"18","cy":"6","r":"3"}],
  ["circle", {"cx":"6","cy":"18","r":"3"}],
]);

export const GlobeIcon = defineIcon("Globe", "spinSlow", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],
  ["path", {"d":"M2 12h20"}],
]);

export const HandIcon = defineIcon("Hand", "wiggle", [
  ["path", {"d":"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],
  ["path", {"d":"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],
  ["path", {"d":"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"}],
  ["path", {"d":"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}],
]);

export const HashIcon = defineIcon("Hash", "pop", [
  ["line", {"x1":"4","x2":"20","y1":"9","y2":"9"}],
  ["line", {"x1":"4","x2":"20","y1":"15","y2":"15"}],
  ["line", {"x1":"10","x2":"8","y1":"3","y2":"21"}],
  ["line", {"x1":"16","x2":"14","y1":"3","y2":"21"}],
]);

export const HeadphonesIcon = defineIcon("Headphones", "pulse", [
  ["path", {"d":"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}],
]);

export const HelpCircleIcon = defineIcon("HelpCircle", "shake", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5"}],
  ["path", {"d":"M12 17h.01"}],
]);

export const HomeIcon = defineIcon("Home", "pulse", [
  ["path", {"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],
  ["path", {"d":"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}],
]);

export const ImageIcon = defineIcon("Image", "pop", [
  ["rect", {"width":"18","height":"18","x":"3","y":"3","rx":"2","ry":"2"}],
  ["circle", {"cx":"9","cy":"9","r":"2"}],
  ["path", {"d":"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}],
]);

export const Maximize2Icon = defineIcon("Maximize2", "pop", [
  ["path", {"d":"M15 3h6v6"}],
  ["path", {"d":"m21 3-7 7"}],
  ["path", {"d":"m3 21 7-7"}],
  ["path", {"d":"M9 21H3v-6"}],
]);

export const LayoutGridIcon = defineIcon("LayoutGrid", "pop", [
  ["rect", {"width":"7","height":"7","x":"3","y":"3","rx":"1"}],
  ["rect", {"width":"7","height":"7","x":"14","y":"3","rx":"1"}],
  ["rect", {"width":"7","height":"7","x":"14","y":"14","rx":"1"}],
  ["rect", {"width":"7","height":"7","x":"3","y":"14","rx":"1"}],
]);

export const ZoomInIcon = defineIcon("ZoomIn", "tilt", [
  ["circle", {"cx":"11","cy":"11","r":"8"}],
  ["path", {"d":"m21 21-4.34-4.34"}],
  ["path", {"d":"M11 8v6"}],
  ["path", {"d":"M8 11h6"}],
]);

export const ZoomOutIcon = defineIcon("ZoomOut", "tilt", [
  ["circle", {"cx":"11","cy":"11","r":"8"}],
  ["path", {"d":"m21 21-4.34-4.34"}],
  ["path", {"d":"M8 11h6"}],
]);

export const InfoIcon = defineIcon("Info", "shake", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"M12 16v-4"}],
  ["path", {"d":"M12 8h.01"}],
]);

export const KeyboardIcon = defineIcon("Keyboard", "pulse", [
  ["path", {"d":"M10 8h.01"}],
  ["path", {"d":"M12 12h.01"}],
  ["path", {"d":"M14 8h.01"}],
  ["path", {"d":"M16 12h.01"}],
  ["path", {"d":"M18 8h.01"}],
  ["path", {"d":"M6 8h.01"}],
  ["path", {"d":"M7 16h10"}],
  ["path", {"d":"M8 12h.01"}],
  ["rect", {"width":"20","height":"16","x":"2","y":"4","rx":"2"}],
]);

export const LanguagesIcon = defineIcon("Languages", "pulse", [
  ["path", {"d":"m5 8 6 6"}],
  ["path", {"d":"m4 14 6-6 2-3"}],
  ["path", {"d":"M2 5h12"}],
  ["path", {"d":"M7 2h1"}],
  ["path", {"d":"m22 22-5-10-5 10"}],
  ["path", {"d":"M14 18h6"}],
]);

export const LibraryIcon = defineIcon("Library", "pulse", [
  ["path", {"d":"m16 6 4 14"}],
  ["path", {"d":"M12 6v14"}],
  ["path", {"d":"M8 8v12"}],
  ["path", {"d":"M4 4v16"}],
]);

export const LightbulbIcon = defineIcon("Lightbulb", "pop", [
  ["path", {"d":"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],
  ["path", {"d":"M9 18h6"}],
  ["path", {"d":"M10 22h4"}],
]);

export const InboxIcon = defineIcon("Inbox", "bounce", [
  ["polyline", {"points":"22 12 16 12 14 15 10 15 8 12 2 12"}],
  ["path", {"d":"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}],
]);

export const LayersIcon = defineIcon("Layers", "pulse", [
  ["path", {"d":"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],
  ["path", {"d":"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],
  ["path", {"d":"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}],
]);

export const LifeBuoyIcon = defineIcon("LifeBuoy", "spinSlow", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m4.93 4.93 4.24 4.24"}],
  ["path", {"d":"m14.83 9.17 4.24-4.24"}],
  ["path", {"d":"m14.83 14.83 4.24 4.24"}],
  ["path", {"d":"m9.17 14.83-4.24 4.24"}],
  ["circle", {"cx":"12","cy":"12","r":"4"}],
]);

export const Link2Icon = defineIcon("Link2", "pulse", [
  ["path", {"d":"M9 17H7A5 5 0 0 1 7 7h2"}],
  ["path", {"d":"M15 7h2a5 5 0 1 1 0 10h-2"}],
  ["line", {"x1":"8","x2":"16","y1":"12","y2":"12"}],
]);

export const Loader2Icon = defineIcon("Loader2", "none", [
  ["path", {"d":"M21 12a9 9 0 1 1-6.219-8.56"}],
]);

export const LoaderCircleIcon = defineIcon("LoaderCircle", "none", [
  ["path", {"d":"M21 12a9 9 0 1 1-6.219-8.56"}],
]);

export const LockIcon = defineIcon("Lock", "shake", [
  ["rect", {"width":"18","height":"11","x":"3","y":"11","rx":"2","ry":"2"}],
  ["path", {"d":"M7 11V7a5 5 0 0 1 10 0v4"}],
]);

export const LogOutIcon = defineIcon("LogOut", "wiggle", [
  ["path", {"d":"m16 17 5-5-5-5"}],
  ["path", {"d":"M21 12H9"}],
  ["path", {"d":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}],
]);

export const MailIcon = defineIcon("Mail", "pulse", [
  ["path", {"d":"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"}],
  ["rect", {"x":"2","y":"4","width":"20","height":"16","rx":"2"}],
]);

export const MenuIcon = defineIcon("Menu", "pop", [
  ["path", {"d":"M4 5h16"}],
  ["path", {"d":"M4 12h16"}],
  ["path", {"d":"M4 19h16"}],
]);

export const MessageCircleIcon = defineIcon("MessageCircle", "pulse", [
  ["path", {"d":"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"}],
]);

export const MessageSquareIcon = defineIcon("MessageSquare", "pulse", [
  ["path", {"d":"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"}],
]);

export const MicIcon = defineIcon("Mic", "pulse", [
  ["path", {"d":"M12 19v3"}],
  ["path", {"d":"M19 10v2a7 7 0 0 1-14 0v-2"}],
  ["rect", {"x":"9","y":"2","width":"6","height":"13","rx":"3"}],
]);

export const MinusIcon = defineIcon("Minus", "pop", [
  ["path", {"d":"M5 12h14"}],
]);

export const MoreHorizontalIcon = defineIcon("MoreHorizontal", "bounce", [
  ["circle", {"cx":"12","cy":"12","r":"1"}],
  ["circle", {"cx":"19","cy":"12","r":"1"}],
  ["circle", {"cx":"5","cy":"12","r":"1"}],
]);

export const MoreVerticalIcon = defineIcon("MoreVertical", "bounce", [
  ["circle", {"cx":"12","cy":"12","r":"1"}],
  ["circle", {"cx":"12","cy":"5","r":"1"}],
  ["circle", {"cx":"12","cy":"19","r":"1"}],
]);

export const MusicIcon = defineIcon("Music", "bounce", [
  ["path", {"d":"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"}],
  ["circle", {"cx":"18","cy":"16","r":"3"}],
  ["circle", {"cx":"6","cy":"19","r":"3"}],
]);

export const PaletteIcon = defineIcon("Palette", "pulse", [
  ["path", {"d":"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],
  ["circle", {"cx":"13.5","cy":"6.5","r":".5","fill":"currentColor"}],
  ["circle", {"cx":"17.5","cy":"10.5","r":".5","fill":"currentColor"}],
  ["circle", {"cx":"6.5","cy":"12.5","r":".5","fill":"currentColor"}],
  ["circle", {"cx":"8.5","cy":"7.5","r":".5","fill":"currentColor"}],
]);

export const PanelLeftCloseIcon = defineIcon("PanelLeftClose", "nudgeLeft", [
  ["rect", {"width":"18","height":"18","x":"3","y":"3","rx":"2"}],
  ["path", {"d":"M9 3v18"}],
  ["path", {"d":"m16 15-3-3 3-3"}],
]);

export const PanelLeftOpenIcon = defineIcon("PanelLeftOpen", "pulse", [
  ["rect", {"width":"18","height":"18","x":"3","y":"3","rx":"2"}],
  ["path", {"d":"M9 3v18"}],
  ["path", {"d":"m14 9 3 3-3 3"}],
]);

export const PaperclipIcon = defineIcon("Paperclip", "pulse", [
  ["path", {"d":"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"}],
]);

export const PauseIcon = defineIcon("Pause", "pulse", [
  ["rect", {"x":"14","y":"3","width":"5","height":"18","rx":"1"}],
  ["rect", {"x":"5","y":"3","width":"5","height":"18","rx":"1"}],
]);

export const PencilIcon = defineIcon("Pencil", "tilt", [
  ["path", {"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],
  ["path", {"d":"m15 5 4 4"}],
]);

export const PhoneIcon = defineIcon("Phone", "shake", [
  ["path", {"d":"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"}],
]);

export const PlayIcon = defineIcon("Play", "nudgeRight", [
  ["path", {"d":"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}],
]);

export const PlusIcon = defineIcon("Plus", "pop", [
  ["path", {"d":"M5 12h14"}],
  ["path", {"d":"M12 5v14"}],
]);

export const RadioIcon = defineIcon("Radio", "pulse", [
  ["path", {"d":"M16.247 7.761a6 6 0 0 1 0 8.478"}],
  ["path", {"d":"M19.075 4.933a10 10 0 0 1 0 14.134"}],
  ["path", {"d":"M4.925 19.067a10 10 0 0 1 0-14.134"}],
  ["path", {"d":"M7.753 16.239a6 6 0 0 1 0-8.478"}],
  ["circle", {"cx":"12","cy":"12","r":"2"}],
]);

export const RefreshCwIcon = defineIcon("RefreshCw", "spin", [
  ["path", {"d":"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],
  ["path", {"d":"M21 3v5h-5"}],
  ["path", {"d":"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],
  ["path", {"d":"M8 16H3v5"}],
]);

export const RocketIcon = defineIcon("Rocket", "float", [
  ["path", {"d":"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}],
  ["path", {"d":"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"}],
  ["path", {"d":"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"}],
  ["path", {"d":"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"}],
]);

export const RotateCcwIcon = defineIcon("RotateCcw", "spinBack", [
  ["path", {"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],
  ["path", {"d":"M3 3v5h5"}],
]);

export const RotateCwIcon = defineIcon("RotateCw", "spin", [
  ["path", {"d":"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],
  ["path", {"d":"M21 3v5h-5"}],
]);

export const ScaleIcon = defineIcon("Scale", "pulse", [
  ["path", {"d":"M12 3v18"}],
  ["path", {"d":"m19 8 3 8a5 5 0 0 1-6 0zV7"}],
  ["path", {"d":"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"}],
  ["path", {"d":"m5 8 3 8a5 5 0 0 1-6 0zV7"}],
  ["path", {"d":"M7 21h10"}],
]);

export const SearchIcon = defineIcon("Search", "tilt", [
  ["path", {"d":"m21 21-4.34-4.34"}],
  ["circle", {"cx":"11","cy":"11","r":"8"}],
]);

export const SendIcon = defineIcon("Send", "float", [
  ["path", {"d":"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}],
  ["path", {"d":"m21.854 2.147-10.94 10.939"}],
]);

export const SettingsIcon = defineIcon("Settings", "spinSlow", [
  ["path", {"d":"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],
  ["circle", {"cx":"12","cy":"12","r":"3"}],
]);

export const ScissorsIcon = defineIcon("Scissors", "wiggle", [
  ["circle", {"cx":"6","cy":"6","r":"3"}],
  ["path", {"d":"M8.12 8.12 12 12"}],
  ["path", {"d":"M20 4 8.12 15.88"}],
  ["circle", {"cx":"6","cy":"18","r":"3"}],
  ["path", {"d":"M14.8 14.8 20 20"}],
]);

export const Share2Icon = defineIcon("Share2", "float", [
  ["circle", {"cx":"18","cy":"5","r":"3"}],
  ["circle", {"cx":"6","cy":"12","r":"3"}],
  ["circle", {"cx":"18","cy":"19","r":"3"}],
  ["line", {"x1":"8.59","x2":"15.42","y1":"13.51","y2":"17.49"}],
  ["line", {"x1":"15.41","x2":"8.59","y1":"6.51","y2":"10.49"}],
]);

export const ShieldCheckIcon = defineIcon("ShieldCheck", "pop", [
  ["path", {"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],
  ["path", {"d":"m9 12 2 2 4-4"}],
]);

export const ShieldIcon = defineIcon("Shield", "pulse", [
  ["path", {"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],
]);

export const SlidersHorizontalIcon = defineIcon("SlidersHorizontal", "pulse", [
  ["path", {"d":"M10 5H3"}],
  ["path", {"d":"M12 19H3"}],
  ["path", {"d":"M14 3v4"}],
  ["path", {"d":"M16 17v4"}],
  ["path", {"d":"M21 12h-9"}],
  ["path", {"d":"M21 19h-5"}],
  ["path", {"d":"M21 5h-7"}],
  ["path", {"d":"M8 10v4"}],
  ["path", {"d":"M8 12H3"}],
]);

export const SlashIcon = defineIcon("Slash", "tiltDown", [
  ["path", {"d":"M22 2 2 22"}],
]);

export const SmartphoneIcon = defineIcon("Smartphone", "pulse", [
  ["rect", {"width":"14","height":"20","x":"5","y":"2","rx":"2","ry":"2"}],
  ["path", {"d":"M12 18h.01"}],
]);

export const SmilePlusIcon = defineIcon("SmilePlus", "wiggle", [
  ["path", {"d":"M13.267 2.08a10 10 0 1 0 8.653 8.653"}],
  ["path", {"d":"M15 10V9"}],
  ["path", {"d":"M16 5h6"}],
  ["path", {"d":"M16.472 15a6 6 0 0 1-8.943 0"}],
  ["path", {"d":"M19 2v6"}],
  ["path", {"d":"M9 10V9"}],
]);

export const SparklesIcon = defineIcon("Sparkles", "pop", [
  ["path", {"d":"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],
  ["path", {"d":"M20 2v4"}],
  ["path", {"d":"M22 4h-4"}],
  ["circle", {"cx":"4","cy":"20","r":"2"}],
]);

export const SproutIcon = defineIcon("Sprout", "pop", [
  ["path", {"d":"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"}],
  ["path", {"d":"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"}],
  ["path", {"d":"M5 21h14"}],
]);

export const SquareIcon = defineIcon("Square", "pulse", [
  ["rect", {"width":"18","height":"18","x":"3","y":"3","rx":"2"}],
]);

export const StarIcon = defineIcon("Star", "pop", [
  ["path", {"d":"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}],
]);

export const SunIcon = defineIcon("Sun", "spinSlow", [
  ["circle", {"cx":"12","cy":"12","r":"4"}],
  ["path", {"d":"M12 2v2"}],
  ["path", {"d":"M12 20v2"}],
  ["path", {"d":"m4.93 4.93 1.41 1.41"}],
  ["path", {"d":"m17.66 17.66 1.41 1.41"}],
  ["path", {"d":"M2 12h2"}],
  ["path", {"d":"M20 12h2"}],
  ["path", {"d":"m6.34 17.66-1.41 1.41"}],
  ["path", {"d":"m19.07 4.93-1.41 1.41"}],
]);

export const MoonIcon = defineIcon("Moon", "tilt", [
  ["path", {"d":"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}],
]);

export const MonitorIcon = defineIcon("Monitor", "pulse", [
  ["rect", {"width":"20","height":"14","x":"2","y":"3","rx":"2"}],
  ["line", {"x1":"8","x2":"16","y1":"21","y2":"21"}],
  ["line", {"x1":"12","x2":"12","y1":"17","y2":"21"}],
]);

export const TerminalIcon = defineIcon("Terminal", "nudgeRight", [
  ["path", {"d":"M12 19h8"}],
  ["path", {"d":"m4 17 6-6-6-6"}],
]);

export const TerminalSquareIcon = defineIcon("TerminalSquare", "pulse", [
  ["path", {"d":"m7 11 2-2-2-2"}],
  ["path", {"d":"M11 13h4"}],
  ["rect", {"width":"18","height":"18","x":"3","y":"3","rx":"2","ry":"2"}],
]);

export const ThumbsDownIcon = defineIcon("ThumbsDown", "tiltDown", [
  ["path", {"d":"M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"}],
  ["path", {"d":"M17 14V2"}],
]);

export const ThumbsUpIcon = defineIcon("ThumbsUp", "tiltUp", [
  ["path", {"d":"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"}],
  ["path", {"d":"M7 10v12"}],
]);

export const Trash2Icon = defineIcon("Trash2", "wiggle", [
  ["path", {"d":"M10 11v6"}],
  ["path", {"d":"M14 11v6"}],
  ["path", {"d":"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],
  ["path", {"d":"M3 6h18"}],
  ["path", {"d":"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}],
]);

export const TriangleAlertIcon = defineIcon("TriangleAlert", "shake", [
  ["path", {"d":"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],
  ["path", {"d":"M12 9v4"}],
  ["path", {"d":"M12 17h.01"}],
]);

export const UserRoundIcon = defineIcon("UserRound", "pulse", [
  ["circle", {"cx":"12","cy":"8","r":"5"}],
  ["path", {"d":"M20 21a8 8 0 0 0-16 0"}],
]);

export const UsersIcon = defineIcon("Users", "pulse", [
  ["path", {"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],
  ["path", {"d":"M16 3.128a4 4 0 0 1 0 7.744"}],
  ["path", {"d":"M22 21v-2a4 4 0 0 0-3-3.87"}],
  ["circle", {"cx":"9","cy":"7","r":"4"}],
]);

export const VideoIcon = defineIcon("Video", "pulse", [
  ["path", {"d":"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"}],
  ["rect", {"x":"2","y":"6","width":"14","height":"12","rx":"2"}],
]);

export const Volume2Icon = defineIcon("Volume2", "pulse", [
  ["path", {"d":"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],
  ["path", {"d":"M16 9a5 5 0 0 1 0 6"}],
  ["path", {"d":"M19.364 18.364a9 9 0 0 0 0-12.728"}],
]);

export const VolumeXIcon = defineIcon("VolumeX", "pulse", [
  ["path", {"d":"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"}],
  ["path", {"d":"m16.5 14.5 5-5"}],
  ["path", {"d":"m16.5 9.5 5 5"}],
]);

export const WebhookIcon = defineIcon("Webhook", "wiggle", [
  ["path", {"d":"M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"}],
  ["path", {"d":"m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"}],
  ["path", {"d":"m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"}],
]);

export const ApertureIcon = defineIcon("Aperture", "spinSlow", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m14.31 8 5.74 9.94"}],
  ["path", {"d":"M9.69 8h11.48"}],
  ["path", {"d":"m7.38 12 5.74-9.94"}],
  ["path", {"d":"M9.69 16 3.95 6.06"}],
  ["path", {"d":"M14.31 16H2.83"}],
  ["path", {"d":"m16.62 12-5.74 9.94"}],
]);

export const CameraIcon = defineIcon("Camera", "pop", [
  ["path", {"d":"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}],
  ["circle", {"cx":"12","cy":"13","r":"3"}],
]);

export const WandSparklesIcon = defineIcon("WandSparkles", "pop", [
  ["path", {"d":"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"}],
  ["path", {"d":"m14 7 3 3"}],
  ["path", {"d":"M5 6v4"}],
  ["path", {"d":"M19 14v4"}],
  ["path", {"d":"M10 2v2"}],
  ["path", {"d":"M7 8H3"}],
  ["path", {"d":"M21 16h-4"}],
  ["path", {"d":"M11 3H9"}],
]);

export const WaypointsIcon = defineIcon("Waypoints", "pulse", [
  ["path", {"d":"m10.586 5.414-5.172 5.172"}],
  ["path", {"d":"m18.586 13.414-5.172 5.172"}],
  ["path", {"d":"M6 12h12"}],
  ["circle", {"cx":"12","cy":"20","r":"2"}],
  ["circle", {"cx":"12","cy":"4","r":"2"}],
  ["circle", {"cx":"20","cy":"12","r":"2"}],
  ["circle", {"cx":"4","cy":"12","r":"2"}],
]);

export const XIcon = defineIcon("X", "pop", [
  ["path", {"d":"M18 6 6 18"}],
  ["path", {"d":"m6 6 12 12"}],
]);

export const XCircleIcon = defineIcon("XCircle", "shake", [
  ["circle", {"cx":"12","cy":"12","r":"10"}],
  ["path", {"d":"m15 9-6 6"}],
  ["path", {"d":"m9 9 6 6"}],
]);

export const ZapIcon = defineIcon("Zap", "flash", [
  ["path", {"d":"M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"}],
]);

export const WorkflowIcon = defineIcon("Workflow", "float", [
  ["rect", {"width":"8","height":"8","x":"3","y":"3","rx":"2"}],
  ["path", {"d":"M7 11v4a2 2 0 0 0 2 2h4"}],
  ["rect", {"width":"8","height":"8","x":"13","y":"13","rx":"2"}],
]);

export const GripHorizontalIcon = defineIcon("GripHorizontal", "pulse", [
  ["circle", {"cx":"12","cy":"9","r":"1"}],
  ["circle", {"cx":"19","cy":"9","r":"1"}],
  ["circle", {"cx":"5","cy":"9","r":"1"}],
  ["circle", {"cx":"12","cy":"15","r":"1"}],
  ["circle", {"cx":"19","cy":"15","r":"1"}],
  ["circle", {"cx":"5","cy":"15","r":"1"}],
]);

export const GripVerticalIcon = defineIcon("GripVertical", "pulse", [
  ["circle", {"cx":"9","cy":"12","r":"1"}],
  ["circle", {"cx":"9","cy":"5","r":"1"}],
  ["circle", {"cx":"9","cy":"19","r":"1"}],
  ["circle", {"cx":"15","cy":"12","r":"1"}],
  ["circle", {"cx":"15","cy":"5","r":"1"}],
  ["circle", {"cx":"15","cy":"19","r":"1"}],
]);

export const HeartIcon = defineIcon("Heart", "pulseBeat", [
  ["path", {"d":"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}],
]);

export const ShoppingCartIcon = defineIcon("ShoppingCart", "nudgeRight", [
  ["path", {"d":"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"}],
  ["path", {"d":"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"}],
  ["circle", {"cx":"18","cy":"20","r":"2"}],
  ["circle", {"cx":"8","cy":"20","r":"2"}],
]);

export const ShoppingBagIcon = defineIcon("ShoppingBag", "tilt", [
  ["path", {"d":"M16 10a4 4 0 0 1-8 0"}],
  ["path", {"d":"M3.103 6.034h17.794"}],
  ["path", {"d":"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"}],
]);

export const EyeIcon = defineIcon("Eye", "pulse", [
  ["path", {"d":"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],
  ["circle", {"cx":"12","cy":"12","r":"3"}],
]);

export const EyeOffIcon = defineIcon("EyeOff", "pulse", [
  ["path", {"d":"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"}],
  ["path", {"d":"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],
  ["path", {"d":"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],
  ["path", {"d":"m2 2 20 20"}],
]);

export const UserIcon = defineIcon("User", "bounce", [
  ["path", {"d":"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"}],
  ["circle", {"cx":"12","cy":"7","r":"4"}],
]);

export const AtSignIcon = defineIcon("AtSign", "pop", [
  ["circle", {"cx":"12","cy":"12","r":"4"}],
  ["path", {"d":"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"}],
]);

export const UploadIcon = defineIcon("Upload", "nudgeUp", [
  ["path", {"d":"M12 3v12"}],
  ["path", {"d":"m17 8-5-5-5 5"}],
  ["path", {"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],
]);

export const Navigation2Icon = defineIcon("Navigation2", "float", [
  ["polygon", {"points":"12 2 19 21 12 17 5 21 12 2"}],
]);

export const MapIcon = defineIcon("Map", "tilt", [
  ["path", {"d":"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],
  ["path", {"d":"M15 5.764v15"}],
  ["path", {"d":"M9 3.236v15"}],
]);

export const MapPinIcon = defineIcon("MapPin", "bounce", [
  ["path", {"d":"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],
  ["circle", {"cx":"12","cy":"10","r":"3"}],
]);

export const PlaneIcon = defineIcon("Plane", "float", [
  ["path", {"d":"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"}],
]);

export const UserPlusIcon = defineIcon("UserPlus", "pop", [
  ["path", {"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],
  ["circle", {"cx":"9","cy":"7","r":"4"}],
  ["line", {"x1":"19","x2":"19","y1":"8","y2":"14"}],
  ["line", {"x1":"22","x2":"16","y1":"11","y2":"11"}],
]);

export const ShoppingBasketIcon = defineIcon("ShoppingBasket", "wiggle", [
  ["path", {"d":"m15 11-1 9"}],
  ["path", {"d":"m19 11-4-7"}],
  ["path", {"d":"M2 11h20"}],
  ["path", {"d":"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"}],
  ["path", {"d":"M4.5 15.5h15"}],
  ["path", {"d":"m5 11 4-7"}],
  ["path", {"d":"m9 11 1 9"}],
]);

export const ForwardIcon = defineIcon("Forward", "nudgeRight", [
  ["path", {"d":"m15 17 5-5-5-5"}],
  ["path", {"d":"M4 18v-2a4 4 0 0 1 4-4h12"}],
]);

export const CalendarDaysIcon = defineIcon("CalendarDays", "pop", [
  ["path", {"d":"M8 2v3"}],
  ["path", {"d":"M16 2v3"}],
  ["rect", {"x":"3","y":"3","width":"18","height":"18","rx":"2"}],
  ["path", {"d":"M3 9h18"}],
  ["path", {"d":"M8 13h.01"}],
  ["path", {"d":"M12 13h.01"}],
  ["path", {"d":"M16 13h.01"}],
  ["path", {"d":"M8 17h.01"}],
  ["path", {"d":"M12 17h.01"}],
  ["path", {"d":"M16 17h.01"}],
]);

export const CalendarPlusIcon = defineIcon("CalendarPlus", "pop", [
  ["path", {"d":"M16 18h6"}],
  ["path", {"d":"M16 2v3"}],
  ["path", {"d":"M19 15v6"}],
  ["path", {"d":"M21 11.5V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h8.3"}],
  ["path", {"d":"M3 9h18"}],
  ["path", {"d":"M8 2v3"}],
]);

export const QrCodeIcon = defineIcon("QrCode", "pulse", [
  ["rect", {"width":"5","height":"5","x":"3","y":"3","rx":"1"}],
  ["rect", {"width":"5","height":"5","x":"16","y":"3","rx":"1"}],
  ["rect", {"width":"5","height":"5","x":"3","y":"16","rx":"1"}],
  ["path", {"d":"M21 16h-3a2 2 0 0 0-2 2v3"}],
  ["path", {"d":"M21 21v.01"}],
  ["path", {"d":"M12 7v3a2 2 0 0 1-2 2H7"}],
  ["path", {"d":"M3 12h.01"}],
  ["path", {"d":"M12 3h.01"}],
  ["path", {"d":"M12 16v.01"}],
  ["path", {"d":"M16 12h1"}],
  ["path", {"d":"M21 12v.01"}],
  ["path", {"d":"M12 21v-1"}],
]);

export const WifiIcon = defineIcon("Wifi", "pulse", [
  ["path", {"d":"M12 20h.01"}],
  ["path", {"d":"M2 8.82a15 15 0 0 1 20 0"}],
  ["path", {"d":"M5 12.859a10 10 0 0 1 14 0"}],
  ["path", {"d":"M8.5 16.429a5 5 0 0 1 7 0"}],
]);

export const LinkIcon = defineIcon("Link", "tilt", [
  ["path", {"d":"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],
  ["path", {"d":"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}],
]);

export const TextAlignStartIcon = defineIcon("TextAlignStart", "nudgeRight", [
  ["path", {"d":"M21 5H3"}],
  ["path", {"d":"M15 12H3"}],
  ["path", {"d":"M17 19H3"}],
]);

export const ContactRoundIcon = defineIcon("ContactRound", "pulse", [
  ["path", {"d":"M16 2v2"}],
  ["path", {"d":"M17.915 21a6 6 0 10-12 0"}],
  ["path", {"d":"M8 2v2"}],
  ["circle", {"cx":"12","cy":"11","r":"4"}],
  ["rect", {"x":"3","y":"3","width":"18","height":"18","rx":"2"}],
]);

export const ImagePlusIcon = defineIcon("ImagePlus", "pop", [
  ["path", {"d":"M16 5h6"}],
  ["path", {"d":"M19 2v6"}],
  ["path", {"d":"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"}],
  ["path", {"d":"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}],
  ["circle", {"cx":"9","cy":"9","r":"2"}],
]);

export const CloudIcon = defineIcon("Cloud", "float", [
  ["path", {"d":"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}],
]);

export const ServerIcon = defineIcon("Server", "pulse", [
  ["rect", {"width":"20","height":"8","x":"2","y":"2","rx":"2","ry":"2"}],
  ["rect", {"width":"20","height":"8","x":"2","y":"14","rx":"2","ry":"2"}],
  ["line", {"x1":"6","x2":"6.01","y1":"6","y2":"6"}],
  ["line", {"x1":"6","x2":"6.01","y1":"18","y2":"18"}],
]);

export const ArrowDownRightIcon = defineIcon("ArrowDownRight", "float", [
  ["path", {"d":"m7 7 10 10"}],
  ["path", {"d":"M17 7v10H7"}],
]);

export const ChartColumnBigIcon = defineIcon("ChartColumnBig", "pulse", [
  ["path", {"d":"M3 3v16a2 2 0 0 0 2 2h16"}],
  ["rect", {"x":"15","y":"5","width":"4","height":"12","rx":"1"}],
  ["rect", {"x":"7","y":"8","width":"4","height":"9","rx":"1"}],
]);

export const ChartSplineIcon = defineIcon("ChartSpline", "pulse", [
  ["path", {"d":"M3 3v16a2 2 0 0 0 2 2h16"}],
  ["path", {"d":"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"}],
]);

export const PenLineIcon = defineIcon("PenLine", "tilt", [
  ["path", {"d":"M13 21h8"}],
  ["path", {"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],
]);

export const PipetteIcon = defineIcon("Pipette", "tilt", [
  ["path", {"d":"m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12"}],
  ["path", {"d":"m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z"}],
  ["path", {"d":"m2 22 .414-.414"}],
]);

export const ArrowLeftRightIcon = defineIcon("ArrowLeftRight", "pulse", [
  ["path", {"d":"M8 3 4 7l4 4"}],
  ["path", {"d":"M4 7h16"}],
  ["path", {"d":"m16 21 4-4-4-4"}],
  ["path", {"d":"M20 17H4"}],
]);

export const ShuffleIcon = defineIcon("Shuffle", "pulse", [
  ["path", {"d":"m18 14 4 4-4 4"}],
  ["path", {"d":"m18 2 4 4-4 4"}],
  ["path", {"d":"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"}],
  ["path", {"d":"M2 6h1.972a4 4 0 0 1 3.6 2.2"}],
  ["path", {"d":"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"}],
]);

export const WalletIcon = defineIcon("Wallet", "pop", [
  ["path", {"d":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],
  ["path", {"d":"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}],
]);

export const ShapesIcon = defineIcon("Shapes", "pulse", [
  ["path", {"d":"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"}],
  ["rect", {"x":"3","y":"14","width":"7","height":"7","rx":"1"}],
  ["circle", {"cx":"17.5","cy":"17.5","r":"3.5"}],
]);

export const WindIcon = defineIcon("Wind", "nudgeRight", [
  ["path", {"d":"M12.8 19.6A2 2 0 1 0 14 16H2"}],
  ["path", {"d":"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],
  ["path", {"d":"M9.8 4.4A2 2 0 1 1 11 8H2"}],
]);

export const DatabaseIcon = defineIcon("Database", "pulse", [
  ["ellipse", {"cx":"12","cy":"5","rx":"9","ry":"3"}],
  ["path", {"d":"M3 5V19A9 3 0 0 0 21 19V5"}],
  ["path", {"d":"M3 12A9 3 0 0 0 21 12"}],
]);

export const MessageSquareQuoteIcon = defineIcon("MessageSquareQuote", "pop", [
  ["path", {"d":"M14 14a2 2 0 0 0 2-2V8h-2"}],
  ["path", {"d":"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"}],
  ["path", {"d":"M8 14a2 2 0 0 0 2-2V8H8"}],
]);

export const BookOpenIcon = defineIcon("BookOpen", "pulse", [
  ["path", {"d":"M12 5v16"}],
  ["path", {"d":"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"}],
]);

export const TruckIcon = defineIcon("Truck", "nudgeRight", [
  ["path", {"d":"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],
  ["path", {"d":"M15 18H9"}],
  ["path", {"d":"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"}],
  ["circle", {"cx":"17","cy":"18","r":"2"}],
  ["circle", {"cx":"7","cy":"18","r":"2"}],
]);

export const FlagIcon = defineIcon("Flag", "wiggle", [
  ["path", {"d":"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"}],
]);

export const StoreIcon = defineIcon("Store", "pop", [
  ["path", {"d":"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"}],
  ["path", {"d":"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"}],
  ["path", {"d":"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"}],
]);

export const WarehouseIcon = defineIcon("Warehouse", "float", [
  ["path", {"d":"M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11"}],
  ["path", {"d":"M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z"}],
  ["path", {"d":"M6 13h12"}],
  ["path", {"d":"M6 17h12"}],
]);

export const BikeIcon = defineIcon("Bike", "nudgeRight", [
  ["circle", {"cx":"18.5","cy":"17.5","r":"3.5"}],
  ["circle", {"cx":"5.5","cy":"17.5","r":"3.5"}],
  ["circle", {"cx":"15","cy":"5","r":"1"}],
  ["path", {"d":"M12 17.5V14l-3-3 4-3 2 3h2"}],
]);

export const SirenIcon = defineIcon("Siren", "flash", [
  ["path", {"d":"M7 18v-6a5 5 0 1 1 10 0v6"}],
  ["path", {"d":"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"}],
  ["path", {"d":"M21 12h1"}],
  ["path", {"d":"M18.5 4.5 18 5"}],
  ["path", {"d":"M2 12h1"}],
  ["path", {"d":"M12 2v1"}],
  ["path", {"d":"m4.929 4.929.707.707"}],
  ["path", {"d":"M12 12v6"}],
]);

export const PackageIcon = defineIcon("Package", "tilt", [
  ["path", {"d":"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],
  ["path", {"d":"M12 22V12"}],
  ["polyline", {"points":"3.29 7 12 12 20.71 7"}],
  ["path", {"d":"m7.5 4.27 9 5.15"}],
]);

export const ReceiptTextIcon = defineIcon("ReceiptText", "pulse", [
  ["path", {"d":"M13 16H8"}],
  ["path", {"d":"M14 8H8"}],
  ["path", {"d":"M16 12H8"}],
  ["path", {"d":"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"}],
]);

export const TagIcon = defineIcon("Tag", "tilt", [
  ["path", {"d":"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],
  ["circle", {"cx":"7.5","cy":"7.5","r":".5","fill":"currentColor"}],
]);

export const PrinterIcon = defineIcon("Printer", "float", [
  ["path", {"d":"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],
  ["path", {"d":"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],
  ["rect", {"x":"6","y":"14","width":"12","height":"8","rx":"1"}],
]);

export const ArchiveIcon = defineIcon("Archive", "nudgeDown", [
  ["rect", {"width":"20","height":"5","x":"2","y":"3","rx":"1"}],
  ["path", {"d":"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],
  ["path", {"d":"M10 12h4"}],
]);

export const ReplyIcon = defineIcon("Reply", "nudgeLeft", [
  ["path", {"d":"M20 18v-2a4 4 0 0 0-4-4H4"}],
  ["path", {"d":"m9 17-5-5 5-5"}],
]);

export const MailCheckIcon = defineIcon("MailCheck", "pulse", [
  ["path", {"d":"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],
  ["path", {"d":"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],
  ["path", {"d":"m16 19 2 2 4-4"}],
]);

export const SmartphoneNfcIcon = defineIcon("SmartphoneNfc", "tilt", [
  ["rect", {"width":"7","height":"12","x":"2","y":"6","rx":"1"}],
  ["path", {"d":"M13 8.32a7.43 7.43 0 0 1 0 7.36"}],
  ["path", {"d":"M16.46 6.21a11.76 11.76 0 0 1 0 11.58"}],
  ["path", {"d":"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8"}],
]);

export const BadgeAlertIcon = defineIcon("BadgeAlert", "shake", [
  ["path", {"d":"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],
  ["line", {"x1":"12","x2":"12","y1":"8","y2":"12"}],
  ["line", {"x1":"12","x2":"12.01","y1":"16","y2":"16"}],
]);

export const HistoryIcon = defineIcon("History", "spinBack", [
  ["path", {"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],
  ["path", {"d":"M3 3v5h5"}],
  ["path", {"d":"M12 7v5l4 2"}],
]);


export const BoldIcon = defineIcon("Bold", "pop", [
  ["path", {"d":"M6 12h9a4 4 0 010 8H7a1 1 0 01-1-1V5a1 1 0 011-1h7a4 4 0 010 8"}],
]);

export const ItalicIcon = defineIcon("Italic", "tilt", [
  ["line", {"x1":"19","x2":"10","y1":"4","y2":"4"}],
  ["line", {"x1":"14","x2":"5","y1":"20","y2":"20"}],
  ["line", {"x1":"15","x2":"9","y1":"4","y2":"20"}],
]);

export const UnderlineIcon = defineIcon("Underline", "pop", [
  ["path", {"d":"M6 4v6a6 6 0 0 0 12 0V4"}],
  ["line", {"x1":"4","x2":"20","y1":"20","y2":"20"}],
]);

export const AlignLeftIcon = defineIcon("AlignLeft", "pulse", [
  ["path", {"d":"M21 5H3"}],
  ["path", {"d":"M15 12H3"}],
  ["path", {"d":"M17 19H3"}],
]);

export const AlignCenterIcon = defineIcon("AlignCenter", "pulse", [
  ["path", {"d":"M21 5H3"}],
  ["path", {"d":"M17 12H7"}],
  ["path", {"d":"M19 19H5"}],
]);

export const AlignRightIcon = defineIcon("AlignRight", "pulse", [
  ["path", {"d":"M21 5H3"}],
  ["path", {"d":"M21 12H9"}],
  ["path", {"d":"M21 19H7"}],
]);

export const AlignJustifyIcon = defineIcon("AlignJustify", "pulse", [
  ["path", {"d":"M3 5h18"}],
  ["path", {"d":"M3 12h18"}],
  ["path", {"d":"M3 19h18"}],
]);

export const MicOffIcon = defineIcon("MicOff", "pulse", [
  ["path", {"d":"M12 19v3"}],
  ["path", {"d":"M15 9.34V5a3 3 0 0 0-5.68-1.33"}],
  ["path", {"d":"M16.95 16.95A7 7 0 0 1 5 12v-2"}],
  ["path", {"d":"M18.89 13.23A7 7 0 0 0 19 12v-2"}],
  ["path", {"d":"m2 2 20 20"}],
  ["path", {"d":"M9 9v3a3 3 0 0 0 5.12 2.12"}],
]);

export const VideoOffIcon = defineIcon("VideoOff", "pulse", [
  ["path", {"d":"M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"}],
  ["path", {"d":"M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"}],
  ["path", {"d":"m2 2 20 20"}],
]);

export const ScreenShareIcon = defineIcon("ScreenShare", "float", [
  ["path", {"d":"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"}],
  ["path", {"d":"M8 21h8"}],
  ["path", {"d":"M12 17v4"}],
  ["path", {"d":"m17 8 5-5"}],
  ["path", {"d":"M17 3h5v5"}],
]);

export const TrainFrontIcon = defineIcon("TrainFront", "nudgeRight", [
  ["path", {"d":"M8 3.1V7a4 4 0 0 0 8 0V3.1"}],
  ["path", {"d":"m9 15-1-1"}],
  ["path", {"d":"m15 15 1-1"}],
  ["path", {"d":"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"}],
  ["path", {"d":"m8 19-2 3"}],
  ["path", {"d":"m16 19 2 3"}],
]);

export const FingerprintIcon = defineIcon("Fingerprint", "pulse", [
  ["path", {"d":"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],
  ["path", {"d":"M14 13.12c0 2.38 0 6.38-1 8.88"}],
  ["path", {"d":"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],
  ["path", {"d":"M2 12a10 10 0 0 1 18-6"}],
  ["path", {"d":"M2 16h.01"}],
  ["path", {"d":"M21.8 16c.2-2 .131-5.354 0-6"}],
  ["path", {"d":"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],
  ["path", {"d":"M8.65 22c.21-.66.45-1.32.57-2"}],
  ["path", {"d":"M9 6.8a6 6 0 0 1 9 5.2v2"}],
]);

// ---- inlined from src/components/custom/blocks/flowchart-context.ts ----
interface FlowchartContextType {
  activePath: string | null;
  setActivePath: (pathId: string | null) => void;
  color: string;
}

export const FlowchartContext = createContext<FlowchartContextType | null>(null);

export function useFlowchart() {
  const context = useContext(FlowchartContext);
  if (!context) {
    throw new Error(
      "Flowchart sub-components must be used within a Flowchart root.",
    );
  }
  return context;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// ==========================================
// MOTION
// ==========================================
// Soft settle for the entrance, power2.out as a cubic-bezier for the line draw.
const NODE_IN_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DRAW_EASE = "cubic-bezier(.3333, 1, .6667, 1)";

// Nodes arrive left to right with the blur recipe; `backwards` fill means the
// filter is gone once the animation ends, so nothing keeps a layer.
const FLOWCHART_CSS = `
@keyframes flowchart-node-in {
  from { opacity: 0; transform: translateY(14px); filter: blur(10px); }
  to { opacity: 1; transform: none; filter: blur(0px); }
}
@media (prefers-reduced-motion: reduce) {
  [data-flow-node] { animation: none !important; }
}
@keyframes flowchart-draw {
  from { stroke-dashoffset: var(--flowchart-len); }
  to { stroke-dashoffset: 0; }
}
`;

// ==========================================
// COMPONENTS
// ==========================================

export interface FlowchartProps extends React.HTMLAttributes<HTMLDivElement> {
  initialActivePath?: string | null;
  color?: "primary" | "blue" | "indigo" | "rose" | "emerald" | "zinc";
  /**
   * `fixed` is the 900×400 blueprint canvas with a grid. `fluid` is just the
   * context and a positioned box, for connectors drawn between ordinary
   * layout — size the `FlowCanvas` yourself with `viewBox`.
   */
  layout?: "fixed" | "fluid";
}

export const Flowchart = forwardRef<HTMLDivElement, FlowchartProps>(
  (
    {
      children,
      initialActivePath = null,
      color = "primary",
      layout = "fixed",
      className,
      ...props
    },
    ref,
  ) => {
    const [activePath, setActivePath] = useState<string | null>(
      initialActivePath,
    );
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useIsomorphicLayoutEffect(() => {
      if (layout === "fluid") return;
      const el = containerRef.current;
      if (!el || typeof ResizeObserver === "undefined") return;

      const measure = () => {
        const availableWidth = el.clientWidth;
        if (availableWidth > 0 && availableWidth < 900) {
          setScale(availableWidth / 900);
        } else if (availableWidth >= 900) {
          setScale(1);
        }
      };

      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      window.addEventListener("resize", measure);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", measure);
      };
    }, [layout]);

    if (layout === "fluid") {
      return (
        <FlowchartContext.Provider value={{ activePath, setActivePath, color }}>
          <div ref={ref} className={cn("relative w-full", className)} {...props}>
            {children}
          </div>
        </FlowchartContext.Provider>
      );
    }

    return (
      <FlowchartContext.Provider value={{ activePath, setActivePath, color }}>
        <div
          ref={ref}
          className={cn(
            "w-full rounded-[1.75rem] bg-card p-2 select-none overflow-hidden ring-1 ring-[#F7F7F6] dark:ring-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]",
            className,
          )}
          {...props}
        >
          <div
            ref={containerRef}
            className="w-full relative overflow-hidden rounded-[1.25rem] bg-[#F7F7F6] dark:bg-background/50"
            style={{
              height: scale < 1 ? `${Math.ceil(400 * scale)}px` : "400px",
            }}
          >
            {/* Scaled Responsive Canvas Matrix Workspace Container */}
            <div
              className="absolute left-1/2 top-0 origin-top"
              style={{
                width: "900px",
                height: "400px",
                transform: `translateX(-50%) scale(${scale})`,
                transformOrigin: "top center",
              }}
            >
              {/* Dot grid, faded toward the edges so the canvas has no hard frame */}
              <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(128_128_128/0.28)_1px,transparent_1.2px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_100%)] pointer-events-none z-0" />

              {/* Content Container Layer */}
              <div className="relative z-10 w-full h-full">{children}</div>
            </div>
          </div>
        </div>
      </FlowchartContext.Provider>
    );
  },
);
Flowchart.displayName = "Flowchart";

export interface FlowNodeProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string;
  title: string;
  description?: string;
  icon?: React.ElementType;
  connectedPaths?: string[];
}

export const FlowNode = forwardRef<HTMLDivElement, FlowNodeProps>(
  (
    {
      title,
      description,
      icon: Icon,
      connectedPaths = [],
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { activePath, setActivePath, color } = useFlowchart();
    const nodeRef = useRef<HTMLDivElement>(null);

    React.useImperativeHandle(ref, () => nodeRef.current as HTMLDivElement);

    const isActiveNode = connectedPaths.includes(activePath || "");

    const colorThemes: Record<string, { dot: string; iconBg: string }> = {
      indigo: { dot: "bg-indigo-500", iconBg: "bg-indigo-500 text-white" },
      blue: { dot: "bg-blue-500", iconBg: "bg-blue-500 text-white" },
      rose: { dot: "bg-rose-500", iconBg: "bg-rose-500 text-white" },
      emerald: { dot: "bg-emerald-500", iconBg: "bg-emerald-500 text-white" },
      zinc: { dot: "bg-foreground", iconBg: "bg-foreground text-background" },
      // The default. Unlike the fixed palettes above it follows whatever
      // --primary the consumer's theme sets, so a flowchart matches the rest of
      // their app without being told which colour to use.
      primary: { dot: "bg-primary", iconBg: "bg-primary text-primary-foreground" },
    };

    const currentTheme = colorThemes[color] ?? colorThemes["primary"] ?? { dot: "", iconBg: "" };

    // Arrival runs left to right, then top to bottom, from where the node sits.
    const [delay, setDelay] = useState(0);
    useIsomorphicLayoutEffect(() => {
      const el = nodeRef.current;
      if (el) setDelay(el.offsetLeft / 900 * 0.35 + el.offsetTop / 400 * 0.1);
    }, []);

    const activate = () => {
      const first = connectedPaths[0];
      if (first) setActivePath(first);
    };

    return (
      <div
        ref={nodeRef}
        data-flow-node=""
        role="button"
        tabIndex={0}
        aria-pressed={isActiveNode}
        onClick={activate}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        }}
        // Enforced strict absolute height & width to secure connection nodes
        className={cn(
          "absolute w-[240px] h-[68px] p-3 rounded-[1.25rem] bg-card cursor-pointer flex items-center gap-3 select-none outline-none",
          "transition-[box-shadow,opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          isActiveNode
            ? "z-30 -translate-y-0.5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.28)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_48px_-24px_rgba(0,0,0,0.9)]"
            : cn(
                "z-20 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_32px_-16px_rgba(0,0,0,0.8)] hover:-translate-y-0.5",
                activePath && "opacity-60 hover:opacity-100",
              ),
          className,
        )}
        style={{
          animation: `flowchart-node-in 0.4s ${NODE_IN_EASE} ${delay}s backwards`,
          ...style,
        }}
        {...props}
      >
        <style>{FLOWCHART_CSS}</style>
        {Icon && (
          <div
            className={cn(
              "size-10 rounded-full flex-shrink-0 flex items-center justify-center transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isActiveNode
                ? currentTheme.iconBg
                : "bg-[#F7F7F6] dark:bg-background/50 text-muted-foreground",
            )}
          >
            <Icon className="size-[18px]" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-medium tracking-tight text-foreground truncate">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {description}
            </p>
          )}
        </div>
        {isActiveNode && (
          <span aria-hidden className="relative mr-1 flex size-2 shrink-0">
            <span className={cn("absolute inset-0 rounded-full opacity-60 animate-ping motion-reduce:animate-none", currentTheme.dot)} />
            <span className={cn("relative size-2 rounded-full", currentTheme.dot)} />
          </span>
        )}
      </div>
    );
  },
);
FlowNode.displayName = "FlowNode";

// ==========================================
// SVG CANVAS OVERLAY
// ==========================================
export type FlowCanvasProps = React.SVGAttributes<SVGSVGElement>;

export const FlowCanvas = forwardRef<SVGSVGElement, FlowCanvasProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <svg
        ref={ref}
        width="900"
        height="400"
        viewBox="0 0 900 400"
        className={cn(
          "absolute inset-0 w-full h-full pointer-events-none z-10",
          className,
        )}
        {...props}
      >
        {children}
      </svg>
    );
  },
);
FlowCanvas.displayName = "FlowCanvas";

export interface FlowConnectionProps
  extends React.SVGAttributes<SVGPathElement> {
  id: string;
  path: string;
  /** Draw the resting line dashed — `true` for "4 6", or your own pattern. */
  dashed?: boolean | string;
  /** Dash pattern of the moving overlay while the route is active. */
  flowDash?: string;
  /** The soft blurred halo under the active line. */
  glow?: boolean;
  /** Seconds the draw-in takes on mount. */
  drawDuration?: number;
}

export const FlowConnection = forwardRef<SVGPathElement, FlowConnectionProps>(
  (
    { id, path, dashed = false, flowDash = "6 10", glow = true, drawDuration = 1.2, className, ...props },
    ref,
  ) => {
    const { activePath, color } = useFlowchart();
    const staticLineRef = useRef<SVGPathElement>(null);

    React.useImperativeHandle(
      ref,
      () => staticLineRef.current as SVGPathElement,
    );
    const isActive = activePath === id;
    const restingDash = dashed === true ? "4 6" : dashed || null;
    // The moving overlay waits for the line to finish drawing itself.
    const [drawn, setDrawn] = useState(false);
    // Where the route meets a node: a small port dot at each end.
    const [ends, setEnds] = useState<[DOMPoint, DOMPoint] | null>(null);

    useLayoutEffect(() => {
      const el = staticLineRef.current;
      if (!el) return;
      const total = el.getTotalLength();
      setEnds([el.getPointAtLength(0), el.getPointAtLength(total)]);
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        el.style.strokeDasharray = restingDash ?? "none";
        el.style.strokeDashoffset = "0";
        setDrawn(true);
        return;
      }
      const length = el.getTotalLength();
      // Draw-in: one dash as long as the line, its offset run from the full
      // length down to 0 (held hidden through the delay by `backwards`).
      el.style.strokeDasharray = `${length}px`;
      el.style.setProperty("--flowchart-len", `${length}px`);
      el.style.animation = `flowchart-draw ${drawDuration}s ${DRAW_EASE} 0.1s backwards`;

      let done = false;
      // Once drawn, hand the line its resting pattern — the draw-in borrowed
      // the dash array, so a dashed line has to be restored here.
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(fallback);
        el.removeEventListener("animationend", onEnd);
        el.style.animation = "";
        el.style.strokeDasharray = restingDash ?? "none";
        el.style.strokeDashoffset = "0";
        setDrawn(true);
      };
      const onEnd = (e: AnimationEvent) => {
        if (e.target === el && e.animationName === "flowchart-draw") finish();
      };
      el.addEventListener("animationend", onEnd);
      // A canvas under `display: none` (e.g. `hidden lg:block`) never runs the
      // animation, so no animationend comes; finish on time regardless.
      const fallback = window.setTimeout(finish, (0.1 + drawDuration) * 1000 + 100);
      return () => {
        window.clearTimeout(fallback);
        el.removeEventListener("animationend", onEnd);
      };
      // Runs once: the draw-in is a mount effect, later `path` changes just move the line.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // One dash + one gap is the loop length, so the flow never jumps.
    const flowCycle = flowDash
      .split(/[\s,]+/)
      .map(Number)
      .filter((n) => !Number.isNaN(n))
      .reduce((a, b) => a + b, 0);

    const strokeColors: Record<string, string> = {
      // A var() rather than a hex: SVG stroke resolves it, so the active
      // connector tracks the consumer's theme like the nodes do.
      primary: "var(--primary)",
      indigo: "#6366f1",
      blue: "#3b82f6",
      rose: "#f43f5e",
      emerald: "#10b981",
      zinc: "#71717a",
    };
    const activeStroke = strokeColors[color] ?? strokeColors["primary"] ?? "var(--primary)";

    return (
      <>
        {/* Base Blueprint Structural Track Vector Line */}
        <path
          ref={staticLineRef}
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-foreground/15 transition-colors duration-500",
            className,
          )}
          {...props}
        />

        {ends &&
          ends.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill={isActive ? activeStroke : "currentColor"}
              className={cn("text-foreground/25 transition-[fill] duration-500", isActive && "text-transparent")}
            />
          ))}

        {/* Active Streaming Overlay Line */}
        {isActive && drawn && (
          <>
            <path
              d={path}
              fill="none"
              stroke={activeStroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={flowDash}
              className="animate-[flow-dash_1.2s_linear_infinite] motion-reduce:animate-none"
              style={{ "--flow-cycle": `${flowCycle || 16}px` } as React.CSSProperties}
            />
            {glow && (
              <path
                d={path}
                fill="none"
                stroke={activeStroke}
                strokeWidth="5"
                className="opacity-20 dark:opacity-30 blur-[2px]"
              />
            )}
          </>
        )}

        <style>{FLOWCHART_CSS}</style>
        <style>{`
          @keyframes flow-dash {
            to { stroke-dashoffset: calc(-1 * var(--flow-cycle, 16px)); }
          }
        `}</style>
      </>
    );
  },
);
FlowConnection.displayName = "FlowConnection";

export default Flowchart
