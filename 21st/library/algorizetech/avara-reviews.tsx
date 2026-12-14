"use client"

import React, { createElement, forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type FocusEvent, type PointerEvent, type RefObject, type SVGProps } from "react"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight, Play, Star, X } from "lucide-react"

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
    const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - offset;
    scroller.scrollTo({ top: Math.max(0, top), behavior });
  } else {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior });
  }
}

// ---- inlined from src/components/custom/ui/animated-icons.tsx ----
/**
 * Animated icons: the Lucide glyph set, each with a short hand-tuned motion that
 * plays when the control around it is hovered or focused (or when it first
 * appears, for state-change icons such as a check).
 *
 * Dependency-free on purpose. Motion runs on the Web Animations API, so the icons
 * work in any component whatever animation library it uses (GSAP or Motion),
 * add no npm package, and stand still under `prefers-reduced-motion`.
 *
 * Use them exactly like Lucide icons:
 *   <ChevronDownIcon className="size-4" />
 * They animate with the closest button, link, tab, menu item or label, or on
 * their own hover when there is none. Pass `animated={false}` to keep one still,
 * `animateOnMount` to play it once as it appears.
 *
 * To add an icon, copy its node list from lucide-react (`__iconData.node`) into a
 * `defineIcon(...)` call with the preset that suits it (see DESIGN.md, Icons).
 */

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

// ---- inlined from src/components/custom/blocks/StarRatingBlock.tsx ----
const SETTLE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const STAR_PATH =
  "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

const TRAY =
  "rounded-[1.75rem] bg-card ring-1 ring-[#F7F7F6] dark:ring-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]";
const WELL = "bg-[#F7F7F6] dark:bg-background/50";

/** Fills a rating to a share of a star, clipping the filled glyph. */
function StarStarratingblock({
  size,
  fill,
  activeColor,
  inactiveColor,
}: {
  size: number;
  fill: number;
  activeColor: string;
  inactiveColor: string;
}) {
  const glyph = (
    <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
  );
  return (
    <>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden
        className={cn("absolute inset-0 transition-colors duration-500", SETTLE, inactiveColor)}
      >
        {glyph}
      </svg>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden
        className={cn("absolute inset-0", activeColor)}
        style={{
          clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`,
          transition: "clip-path 500ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {glyph}
      </svg>
    </>
  );
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/* -------------------------------------------------------------------------- */
/* StarRating                                                                   */
/* -------------------------------------------------------------------------- */

export interface StarRatingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  rating: number;
  maxStars?: number;
  size?: number;
  /** Tailwind text colour class for the filled part of a star. */
  activeColor?: string;
  /** Tailwind text colour class for the empty part of a star. */
  inactiveColor?: string;
  /** Prints the score beside the stars. */
  showText?: boolean;
  interactive?: boolean;
  /** 0.5 steps when interactive. */
  allowHalf?: boolean;
  /** Precision of an interactive pick (0.1, 0.5, 1). Overrides `allowHalf`. */
  step?: number;
  onRatingChange?: (rating: number) => void;
  onHoverChange?: (rating: number) => void;
}

/**
 * A row of stars filled to an exact decimal. The fill glides when the value
 * changes, and an interactive row is a keyboard-operable slider.
 */
export const StarRating = React.forwardRef<HTMLDivElement, StarRatingProps>(
  (
    {
      rating,
      maxStars = 5,
      size = 24,
      activeColor = "text-primary",
      inactiveColor = "text-foreground/15",
      showText = true,
      interactive = false,
      allowHalf = true,
      step,
      onRatingChange,
      onHoverChange,
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [hover, setHover] = useState<number | null>(null);
    const stars = useRef<(HTMLDivElement | null)[]>([]);
    const shown = Math.max(0, Math.min(hover ?? rating, maxStars));
    const unit = step ?? (allowHalf ? 0.5 : 1);

    const valueAt = (e: React.PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>, i: number) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const share = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
      const part = Math.max(Math.ceil(share / unit) * unit, unit);
      return parseFloat((i + Math.min(part, 1)).toFixed(2));
    };

    const pop = (i: number) => {
      const el = stars.current[i];
      if (!el || prefersReducedMotion()) return;
      el.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.28)", offset: 0.4 }, { transform: "scale(1)" }],
        { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    };

    const move = (next: number) => {
      onRatingChange?.(parseFloat(Math.max(0, Math.min(next, maxStars)).toFixed(2)));
    };

    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-3", className)}
        {...props}
      >
        <div
          className={cn(
            "flex items-center gap-1 rounded-full outline-none",
            interactive && "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
          )}
          {...(interactive && {
            role: "slider",
            tabIndex: 0,
            "aria-valuemin": 0,
            "aria-valuemax": maxStars,
            "aria-valuenow": rating,
            "aria-label": "Rating",
            onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
              onKeyDown?.(e as unknown as React.KeyboardEvent<HTMLDivElement>);
              if (e.key === "ArrowRight" || e.key === "ArrowUp") move(rating + unit);
              else if (e.key === "ArrowLeft" || e.key === "ArrowDown") move(rating - unit);
              else if (e.key === "Home") move(0);
              else if (e.key === "End") move(maxStars);
              else return;
              e.preventDefault();
            },
          })}
          onPointerLeave={() => {
            if (!interactive) return;
            setHover(null);
            onHoverChange?.(0);
          }}
        >
          {Array.from({ length: maxStars }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                stars.current[i] = el;
              }}
              style={{ width: size, height: size }}
              className={cn(
                "relative shrink-0",
                interactive &&
                  cn(
                    "cursor-pointer transition-transform duration-500 hover:scale-110 active:scale-[0.98]",
                    SETTLE,
                  ),
              )}
              onPointerMove={(e) => {
                if (!interactive || e.pointerType === "touch") return;
                const v = valueAt(e, i);
                if (v !== hover) {
                  setHover(v);
                  onHoverChange?.(v);
                }
              }}
              onClick={(e) => {
                if (!interactive) return;
                onRatingChange?.(valueAt(e, i));
                pop(i);
              }}
            >
              <StarStarratingblock
                size={size}
                fill={Math.max(0, Math.min(1, shown - i))}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
              />
            </div>
          ))}
        </div>
        {showText && (
          <span className="text-xl font-semibold tabular-nums text-foreground">
            {fmt(shown)}
            <span className="ml-1 text-base font-normal text-muted-foreground">/ {maxStars}</span>
          </span>
        )}
      </div>
    );
  },
);
StarRating.displayName = "StarRating";

/* -------------------------------------------------------------------------- */
/* RatingChip                                                                  */
/* -------------------------------------------------------------------------- */

export interface RatingChipProps {
  rating: number;
  /** How many ratings it rests on. */
  count?: number;
  /** Text after the count, such as "reviews". */
  label?: string;
  /** Ratings per star, five stars first. Makes the chip expand into a breakdown on click. */
  distribution?: number[];
  activeColor?: string;
  className?: string;
}

/**
 * A compact pill for product cards and headers: a star chip, the score and the count.
 * With `distribution` it opens in place into a 1-5 star breakdown.
 */
export function RatingChip({
  rating,
  count,
  label = "reviews",
  distribution,
  activeColor = "text-primary",
  className,
}: RatingChipProps) {
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  useBlurReveal(root);

  const expandable = !!distribution?.length;
  const total = distribution?.reduce((a, b) => a + b, 0) || 1;
  const levels = distribution?.length ?? 0;

  const summary = (
    <>
      <span
        data-reveal
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full transition-transform duration-500",
          SETTLE,
          WELL,
          activeColor,
          open && "scale-95",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path d={STAR_PATH} fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      </span>
      <span data-reveal className="text-lg font-semibold tabular-nums text-foreground">
        {rating.toFixed(1)}
      </span>
      <StarRating data-reveal rating={rating} size={16} showText={false} activeColor={activeColor} />
      {count !== undefined && (
        <span data-reveal className="text-sm text-muted-foreground">
          {count.toLocaleString("en-US")} {label}
        </span>
      )}
      {expandable && (
        <svg
          viewBox="0 0 24 24"
          className={cn(
            "ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-500",
            SETTLE,
            open && "rotate-180",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      )}
    </>
  );

  return (
    <div
      ref={root}
      data-reveal-root
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) setOpen(false);
      }}
      className={cn(
        "inline-flex flex-col bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]",
        "transition-[border-radius,box-shadow] duration-500",
        SETTLE,
        open
          ? "rounded-[1.75rem] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(0,0,0,0.28)]"
          : "rounded-[1.25rem]",
        className,
      )}
    >
      {expandable ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex cursor-pointer items-center gap-3 rounded-full p-1.5 pr-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {summary}
        </button>
      ) : (
        <div className="flex items-center gap-3 p-1.5 pr-5">{summary}</div>
      )}

      {expandable && (
        <div
          id={panelId}
          style={{ visibility: open ? "visible" : "hidden", transitionDelay: open ? "0ms" : "500ms" }}
          className={cn(
            "grid transition-[grid-template-rows,visibility] duration-500 motion-reduce:transition-none",
            SETTLE,
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="px-5 pb-5 pt-2">
              <ul className="flex flex-col gap-2.5" aria-label="Ratings by star">
                {distribution!.map((n, i) => {
                  const stars = levels - i;
                  const share = (n / total) * 100;
                  const delay = open ? 120 + i * 55 : 0;
                  return (
                    <li
                      key={stars}
                      className={cn(
                        "flex items-center gap-3 text-xs transition-[opacity,filter,transform] duration-500 motion-reduce:transition-none",
                        SETTLE,
                        open ? "translate-y-0 opacity-100 blur-0" : "-translate-y-1 opacity-0 blur-[6px]",
                      )}
                      style={{ transitionDelay: `${delay}ms` }}
                    >
                      <span className="flex w-7 shrink-0 items-center justify-end gap-0.5 tabular-nums text-foreground">
                        {stars}
                        <svg viewBox="0 0 24 24" className={cn("size-3", activeColor)} aria-hidden>
                          <path d={STAR_PATH} fill="currentColor" />
                        </svg>
                      </span>
                      <span className={cn("h-2 flex-1 overflow-hidden rounded-full", WELL)}>
                        <span
                          className="block h-full origin-left rounded-full bg-primary motion-reduce:transition-none"
                          style={{
                            width: `${share}%`,
                            transform: open ? "scaleX(1)" : "scaleX(0)",
                            transition: `transform 800ms cubic-bezier(0.22, 1, 0.36, 1) ${open ? 200 + i * 70 : 0}ms`,
                          }}
                        />
                      </span>
                      <span className="w-9 text-right tabular-nums text-muted-foreground">
                        {Math.round(share)}%
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                Based on {total.toLocaleString("en-US")} ratings
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RatingSummary                                                               */
/* -------------------------------------------------------------------------- */

export interface RatingSummaryProps {
  /** Average score. */
  rating: number;
  /** Ratings per star, five stars first. */
  distribution: number[];
  title?: string;
  activeColor?: string;
  className?: string;
}

/** The review breakdown: a big score, the stars and a bar per star level that fills as it scrolls in. */
export function RatingSummary({
  rating,
  distribution,
  title = "Customer reviews",
  activeColor = "text-primary",
  className,
}: RatingSummaryProps) {
  const root = useRef<HTMLDivElement>(null);
  useBlurReveal(root);
  const seen = useInView(root, { amount: 0.3, once: true });
  const total = distribution.reduce((a, b) => a + b, 0) || 1;
  const levels = distribution.length;

  return (
    <div ref={root} data-reveal-root className={cn("w-full max-w-md p-6 sm:p-7", TRAY, className)}>
      <p data-reveal className="text-sm text-muted-foreground">
        {title}
      </p>
      <div className="mt-4 flex items-end gap-5">
        <span data-reveal className="text-6xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
          {rating.toFixed(1)}
        </span>
        <div data-reveal className="pb-1">
          <StarRating rating={rating} size={20} showText={false} activeColor={activeColor} />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Based on {total.toLocaleString("en-US")} ratings
          </p>
        </div>
      </div>
      <ul className="mt-6 flex flex-col gap-3" aria-label="Ratings by star">
        {distribution.map((n, i) => {
          const stars = levels - i;
          const share = (n / total) * 100;
          return (
            <li key={stars} data-reveal className="flex items-center gap-3 text-xs">
              <span className="w-3 text-right tabular-nums text-muted-foreground">{stars}</span>
              <span className={cn("h-2 flex-1 overflow-hidden rounded-full", WELL)}>
                <span
                  className="block h-full origin-left rounded-full bg-primary"
                  style={{
                    width: `${share}%`,
                    transform: seen ? "scaleX(1)" : "scaleX(0)",
                    transition: `transform 900ms cubic-bezier(0.22, 1, 0.36, 1) ${250 + i * 70}ms`,
                  }}
                />
              </span>
              <span className="w-9 text-right tabular-nums text-muted-foreground">{Math.round(share)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RatingPicker                                                                */
/* -------------------------------------------------------------------------- */

export interface RatingPickerProps {
  title?: string;
  description?: string;
  /** A word per whole star, lowest first. Shown under the stars while picking. */
  labels?: string[];
  maxStars?: number;
  /** Pick in halves (default) or whole stars. */
  allowHalf?: boolean;
  /** Asks for a written note once a rating is chosen. */
  withComment?: boolean;
  commentPlaceholder?: string;
  activeColor?: string;
  onChange?: (rating: number) => void;
  /** Fires on Send with the rating and the note. */
  onSubmit?: (value: { rating: number; comment: string }) => void;
  className?: string;
}

const DEFAULT_LABELS = ["Poor", "Fair", "Good", "Great", "Excellent"];

/** A rating card: hover to preview with a word for each score, click to pick, optionally add a note and send. */
export function RatingPicker({
  title = "How was your stay?",
  description = "Your rating helps other guests choose.",
  labels = DEFAULT_LABELS,
  maxStars = 5,
  allowHalf = true,
  withComment = true,
  commentPlaceholder = "Tell us more (optional)",
  activeColor = "text-primary",
  onChange,
  onSubmit,
  className,
}: RatingPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const note = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const id = useId();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  const shown = hover || rating;
  const text = shown ? labels[Math.min(labels.length - 1, Math.ceil(shown) - 1)] : "Tap a star";

  useBlurReveal(root);
  useSwapBlur(word, text, 0, 1.4);

  const choose = (v: number) => {
    const first = rating === 0;
    setRating(v);
    onChange?.(v);
    if (first && withComment) {
      requestAnimationFrame(() => {
        if (note.current) blurIn(Array.from(note.current.querySelectorAll<HTMLElement>("[data-part]")), 55, 160, 1.7);
      });
    }
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.({ rating, comment: comment.trim() });
    setSent(true);
    requestAnimationFrame(() => {
      if (done.current) blurIn(Array.from(done.current.querySelectorAll<HTMLElement>("[data-part]")), 55, 120, 1.7);
    });
  };

  const reset = () => {
    setSent(false);
    setRating(0);
    setHover(0);
    setComment("");
  };

  return (
    <div ref={root} data-reveal-root className={cn("w-full max-w-md p-6 sm:p-7", TRAY, className)}>
      {!sent ? (
        <>
          <h3 data-reveal className="text-base font-semibold text-foreground">
            {title}
          </h3>
          <p data-reveal className="mt-0.5 text-sm text-muted-foreground">
            {description}
          </p>
          <div data-reveal className={cn("mt-5 flex flex-col items-center gap-3 rounded-[1.25rem] px-3 py-3", WELL)}>
            <StarRating
              rating={rating}
              size={37}
              maxStars={maxStars}
              allowHalf={allowHalf}
              showText={false}
              interactive
              activeColor={activeColor}
              inactiveColor="text-foreground/10"
              onRatingChange={choose}
              onHoverChange={setHover}
            />
            <span className="flex h-6 items-center gap-1.5 text-sm">
              <span ref={word} data-swap className={cn("font-medium", shown ? "text-foreground" : "text-muted-foreground")}>
                {text}
              </span>
              {shown > 0 && (
                <span className="tabular-nums text-muted-foreground">{fmt(shown)} / {maxStars}</span>
              )}
            </span>
          </div>

          {/* The note makes room instead of popping in. */}
          <div
            className={cn(
              "grid transition-[grid-template-rows,margin] duration-500",
              SETTLE,
              rating > 0 && withComment ? "mt-4 grid-rows-[1fr]" : "mt-0 grid-rows-[0fr]",
            )}
          >
            <div className="overflow-hidden">
              <form ref={note} onSubmit={send} className="flex flex-col gap-3 p-0.5" aria-hidden={rating === 0}>
                <label htmlFor={`${id}-note`} className="sr-only">
                  Your note
                </label>
                <textarea
                  id={`${id}-note`}
                  data-part
                  tabIndex={rating === 0 ? -1 : 0}
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={commentPlaceholder}
                  className={cn(
                    "w-full resize-none rounded-[1rem] px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    WELL,
                  )}
                />
                <button
                  type="submit"
                  data-part
                  tabIndex={rating === 0 ? -1 : 0}
                  className={cn(
                    "group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-[transform,opacity] duration-200 active:scale-[0.98] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  )}
                >
                  Send rating
                  <SendIcon className="size-4" />
                </button>
              </form>
            </div>
          </div>
        </>
      ) : (
        <div ref={done} className="flex flex-col items-center gap-3 py-6 text-center">
          <span data-part className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
            <CheckIcon className="size-5" animateOnMount />
          </span>
          <p data-part className="text-base font-semibold text-foreground">
            Thanks for rating
          </p>
          <p data-part className="text-sm text-muted-foreground">
            You gave {fmt(rating)} out of {maxStars}.
          </p>
          <button
            type="button"
            data-part
            onClick={reset}
            className={cn(
              "mt-2 h-10 rounded-full px-5 text-sm font-medium text-foreground transition-colors duration-500 hover:bg-[#EFEFED] dark:hover:bg-background/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              SETTLE,
              WELL,
            )}
          >
            Rate again
          </button>
        </div>
      )}
    </div>
  );
}

// ---- inlined from src/components/custom/blocks/motion-curves.ts ----
/**
 * Motion curves with no animation library behind them.
 *
 * The components here ship as CSS, GSAP or Motion builds that must move
 * identically, so the curves are computed once, from the same numbers, and
 * handed to whichever engine runs them:
 *
 *   - `cubicBezier(x1, y1, x2, y2)` → an easing function (GSAP accepts any
 *     `(progress) => value` as `ease`), exact for Motion's `ease: [..]` arrays
 *     and for CSS `cubic-bezier()`.
 *   - `spring({ stiffness, damping, mass })` → the analytic solution Motion
 *     Motion uses, as an easing function plus the time it takes to settle, or
 *     as a CSS `linear()` string for a fixed start and end.
 *   - `createSpringFollower` → a value that chases a moving target through the
 *     same spring every frame, like Motion's `useSpring`, for pointer-driven
 *     motion that no fixed curve can describe.
 */

// ---------------------------------------------------------------------------
// Cubic bezier
// ---------------------------------------------------------------------------

/**
 * The CSS / Motion cubic-bezier as a function of progress. Newton-Raphson
 * with a bisection fallback, the same solver browsers use.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  if (x1 === y1 && x2 === y2) return (t: number) => t;

  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1;
  const b = (p1: number, p2: number) => 3 * p2 - 6 * p1;
  const c = (p1: number) => 3 * p1;
  const at = (t: number, p1: number, p2: number) =>
    ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) =>
    3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);

  const solveX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      const err = at(t, x1, x2) - x;
      if (Math.abs(err) < 1e-7) return t;
      t -= err / s;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 30 && hi - lo > 1e-7; i++) {
      const value = at(t, x1, x2);
      if (value < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };

  return (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : at(solveX(x), y1, y2));
}

/** Motion's named eases, as the cubic-beziers they are. */
export const MOTION_EASE = {
  linear: [0, 0, 1, 1],
  easeIn: [0.42, 0, 1, 1],
  easeOut: [0, 0, 0.58, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  circIn: [0.55, 0, 1, 0.45],
  circOut: [0.55, 0, 0.45, 1],
  circInOut: [0.85, 0, 0.15, 1],
  backIn: [0.31, 0.01, 0.66, -0.59],
  backOut: [0.33, 1.53, 0.69, 0.99],
  anticipate: [0.66, -0.56, 0.34, 1.35],
} as const;

/**
 * Motion's default layout transition (`layout` / `layoutId`):
 * `{ duration: 0.45, ease: [0.4, 0, 0.1, 1] }`.
 */
export const LAYOUT_TRANSITION = { duration: 0.45, ease: [0.4, 0, 0.1, 1] as const };

// ---------------------------------------------------------------------------
// Spring
// ---------------------------------------------------------------------------

export interface SpringOptionsMotionCurves {
  /** Motion default 100. */
  stiffness?: number;
  /** Motion default 10. */
  damping?: number;
  /** Motion default 1. */
  mass?: number;
  /** Starting velocity, in units of the whole distance per second. */
  velocity?: number;
  /** How close to the end counts as settled, as a fraction of the distance. */
  restDelta?: number;
}

/**
 * Normalised position (0 → 1) of a spring released from 0 towards 1, at time
 * `t` seconds. The closed-form solution Motion's `spring()` generator
 * uses for the under-, critically and over-damped cases.
 */
export function springAt(options: SpringOptionsMotionCurves = {}) {
  const { stiffness = 100, damping = 10, mass = 1, velocity = 0 } = options;
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const omega0 = Math.sqrt(stiffness / mass);
  // Motion's convention: distance still to cover, velocity toward it negated.
  const delta = 1;
  const v0 = -velocity;

  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    return (t: number) => {
      const envelope = Math.exp(-zeta * omega0 * t);
      return (
        1 -
        envelope *
          (((v0 + zeta * omega0 * delta) / omegaD) * Math.sin(omegaD * t) +
            delta * Math.cos(omegaD * t))
      );
    };
  }
  if (zeta === 1) {
    return (t: number) => 1 - Math.exp(-omega0 * t) * (delta + (v0 + omega0 * delta) * t);
  }
  const omegaD = omega0 * Math.sqrt(zeta * zeta - 1);
  return (t: number) => {
    const envelope = Math.exp(-zeta * omega0 * t);
    const freq = Math.min(omegaD * t, 300);
    return (
      1 -
      (envelope *
        ((v0 + zeta * omega0 * delta) * Math.sinh(freq) + omegaD * delta * Math.cosh(freq))) /
        omegaD
    );
  };
}

/** Seconds until the spring stays within `restDelta` of its end. */
export function springDuration(options: SpringOptionsMotionCurves = {}) {
  const at = springAt(options);
  const restDelta = options.restDelta ?? 0.001;
  const step = 1 / 240;
  let lastOutside = 0;
  for (let t = 0; t <= 10; t += step) {
    if (Math.abs(1 - at(t)) > restDelta) lastOutside = t;
    else if (t - lastOutside > 0.1) break;
  }
  return Math.max(lastOutside + step, step);
}

/**
 * A spring as a duration and an easing function over it — what GSAP takes:
 *
 *   const { duration, ease } = springEase({ stiffness: 300, damping: 20 });
 *   gsap.to(el, { y: 0, duration, ease });
 *
 * Exact for a fixed start and end; a spring that has to react mid-flight to a
 * new target needs `createSpringFollower` instead.
 */
export function springEase(options: SpringOptionsMotionCurves = {}) {
  const duration = springDuration(options);
  const at = springAt(options);
  return {
    duration,
    ease: (progress: number) => (progress >= 1 ? 1 : at(progress * duration)),
  };
}

/**
 * A spring as a CSS `linear()` easing and its duration in ms, for
 * `transition` / `animation` with a fixed start and end.
 *
 *   const { easing, duration } = springLinear({ stiffness: 400, damping: 30 });
 *   el.style.transition = `transform ${duration}ms ${easing}`;
 */
export function springLinear(options: SpringOptionsMotionCurves = {}, pointsPerSecond = 60) {
  const duration = springDuration(options);
  const at = springAt(options);
  const count = Math.max(Math.ceil(duration * pointsPerSecond), 8);
  const points: string[] = [];
  for (let i = 0; i <= count; i++) {
    const t = (i / count) * duration;
    points.push(String(Math.round((i === count ? 1 : at(t)) * 10000) / 10000));
  }
  return { easing: `linear(${points.join(", ")})`, duration: Math.round(duration * 1000) };
}

// ---------------------------------------------------------------------------
// Spring follower (useSpring equivalent)
// ---------------------------------------------------------------------------

/** Something that calls back once per frame with the time since the last, in ms. */
export interface FrameTicker {
  add: (callback: (deltaMs: number) => void) => () => void;
}

/** requestAnimationFrame as a ticker — the library-free default. */
export const rafTicker: FrameTicker = {
  add(callback) {
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      callback(now - last);
      last = now;
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  },
};

export interface SpringFollower {
  /** Chase a new target from wherever the value is now, keeping its velocity. */
  set: (target: number) => void;
  /** Move to a value instantly, with no motion. */
  jump: (value: number) => void;
  get: () => number;
  destroy: () => void;
}

/**
 * A value that follows its target through a spring, integrating the same
 * equation of motion Motion's `useSpring` solves — so a pointer-driven spring
 * reads the same in every build. Runs only while moving; `onUpdate` receives
 * each new value.
 */
export function createSpringFollower(
  initial: number,
  onUpdate: (value: number) => void,
  options: SpringOptionsMotionCurves & { restSpeed?: number; ticker?: FrameTicker } = {},
): SpringFollower {
  const { stiffness = 100, damping = 10, mass = 1, ticker = rafTicker } = options;
  const restDelta = options.restDelta ?? 0.01;
  const restSpeed = options.restSpeed ?? 0.01;
  let value = initial;
  let target = initial;
  let velocity = 0;
  let stop: (() => void) | null = null;

  const step = (deltaMs: number) => {
    // Fixed 1ms sub-steps keep the integration stable for stiff springs and
    // independent of the frame rate.
    const steps = Math.min(Math.max(Math.round(deltaMs), 1), 250);
    for (let i = 0; i < steps; i++) {
      const force = -stiffness * (value - target) - damping * velocity;
      velocity += (force / mass) * 0.001;
      value += velocity * 0.001;
    }
    if (Math.abs(target - value) < restDelta && Math.abs(velocity) < restSpeed) {
      value = target;
      velocity = 0;
      stop?.();
      stop = null;
    }
    onUpdate(value);
  };

  return {
    set(next) {
      target = next;
      if (!stop && value !== target) stop = ticker.add(step);
    },
    jump(next) {
      stop?.();
      stop = null;
      value = target = next;
      velocity = 0;
      onUpdate(value);
    },
    get: () => value,
    destroy() {
      stop?.();
      stop = null;
    },
  };
}

export type ReviewsVariant =
	| "up-down-vertical-marquee"
	| "stacked-carousel"
	| "logo-carousel"
	| "testimonial-loom"
	| "interactive-testimonial-switcher"
	| "testimonial-switcher";

export interface ReviewItem {
	id: string;
	name: string;
	role: string;
	avatar?: string;
	rating: number;
	content: string;
	company?: string;
	logo?: React.ReactNode;
	highlight?: string;
	duration?: string;
	videoUrl?: string;
}

export interface ReviewsProps {
	variant?: ReviewsVariant;
	title?: string;
	subtitle?: string;
	reviews?: ReviewItem[];
	autoSlide?: boolean;
	autoSlideInterval?: number;
	marqueeSpeed?: number;
	className?: string;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
	{
		id: "1",
		name: "Tamar Mendelson",
		role: "Restaurant Critic",
		avatar:
			"https://cdn.21st.dev/assets/mirror/ee/eec433d19b596be23790bcb12e0925b5c169dd25e99a4ff358743e7b4f831892.webp",
		rating: 5.0,
		content:
			"I was impressed by the food! And I could really tell that they use high-quality ingredients. The staff was friendly and attentive. I'll definitely be back for more!",
	},
	{
		id: "2",
		name: "Alice Johnson",
		role: "Product Director",
		avatar:
			"https://cdn.21st.dev/assets/mirror/ae/ae96006f6c8403b21a466cf49d1ecbdb305c44e32df92b32eb5e52a878702445.webp",
		rating: 5.0,
		content:
			"The difference between AlgorizeTech and other agencies is their talent pool. You actually work with senior developers. Code quality and architecture are top-tier!",
	},
	{
		id: "3",
		name: "Arlene McCoy",
		role: "Co-Founder & CEO",
		avatar:
			"https://cdn.21st.dev/assets/mirror/af/afe927b82b3e510dd3e188411fa9000925be326ab3f855067c3cce33cfd319de.webp",
		rating: 5.0,
		content:
			"Their 'Quality Obsessed' mantra is apparent in everything they do. They pushed back on bad ideas, suggested better alternatives, and boosted conversion by 40%!",
	},
	{
		id: "4",
		name: "Sofia Chen",
		role: "Lead Systems Architect",
		avatar:
			"https://cdn.21st.dev/assets/mirror/c4/c463627498e9cdb7dc7435f5577f9f06069d4ee2a17c305574ae28e13d4af070.webp",
		rating: 5.0,
		content:
			"Integrating their UI components shaved weeks off our launch roadmap. Built-in performance optimizations and accessibility standards saved us hundreds of hours!",
	},
	{
		id: "5",
		name: "Mr. Martin",
		role: "Chief Operating Officer",
		avatar:
			"https://cdn.21st.dev/assets/mirror/e7/e7e39606fa5c34b8f86ec188b468d03dca18ee0b7f40b208b43f9d21f76d8ec7.webp",
		rating: 5.0,
		content:
			"The unlimited revisions gave us creative freedom without scope creep. AlgorizeTech refined every single detail until our team was 100% thrilled with results!",
	},
	{
		id: "6",
		name: "David Kim",
		role: "Head of Design",
		avatar:
			"https://cdn.21st.dev/assets/mirror/5d/5db3de591c0a650263ea489362538ee9d11fadb1f667e61f2c993a5c8c7aa2a4.webp",
		rating: 5.0,
		content:
			"The attention to clean typography, micro-interactions, and layout scaling surpassed all expectations. It transformed our web product into a modern design!",
	},
	{
		id: "7",
		name: "Elena Rostova",
		role: "VP of Engineering",
		avatar:
			"https://cdn.21st.dev/assets/mirror/cf/cf77559946b5fba143a24577701a2a4d6fd00cf5090cfcec7d1074f1c83d3f2c.webp",
		rating: 5.0,
		content:
			"Their component library is bulletproof. Seamless dark mode integration, accessible keyboard navigation, and animation physics work impeccably out of the box!",
	},
	{
		id: "8",
		name: "Marcus Vance",
		role: "Tech Lead",
		avatar:
			"https://cdn.21st.dev/assets/mirror/6d/6daaec1ea4015435dcbe6ad1ca30ba2adf716ef9cd6393ec5314caf4004816ad.webp",
		rating: 5.0,
		content:
			"Outstanding developer experience from day one. Clean TypeScript types, well-documented component exports, and instant setup made integration effortless!",
	},
];

const DEFAULT_SWITCHER_REVIEWS: ReviewItem[] = [
	{
		id: "greg-matthews",
		name: "Greg Matthews",
		role: "Managing Director",
		company: "Apex Labs",
		avatar:
			"https://cdn.21st.dev/assets/mirror/a7/a7557d28b09a518a9690603c733e72594a90d3774c2156974230deeba412ffc1.jpg",
		rating: 5.0,
		content:
			"Exceptional delivery standard. They took full ownership of our feature release and delivered ahead of our investor demo deadline with zero defects.",
		duration: "2 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "chad-nellis",
		name: "Chad Nellis",
		role: "Founder",
		company: "Music Launch Pad",
		avatar:
			"https://cdn.21st.dev/assets/mirror/f8/f8d16e43fe9b68cf60a522d302b60639402180077acc9b5067e6c8d2431bedcc.jpg",
		rating: 5.0,
		content:
			"I highly recommend their services. Highly efficient, affordable, always make deadlines, very good communication.",
		duration: "1 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "darren-fuller",
		name: "Darren fuller",
		role: "Works At Pinpoint",
		company: "Pinpoint",
		avatar:
			"https://cdn.21st.dev/assets/mirror/66/667369889ffd12e510897fcb9ba5b817d56f735faea85f9ccd12bcedbfaa819b.jpg",
		rating: 5.0,
		content:
			"Acquaint is always there for help, working even on weekends. Their dedicated team provides exceptional support, With excellent communication. Highly recommend these guys. Provides great value.",
		duration: "2 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "julian-vance",
		name: "Julian Vance",
		role: "CTO",
		company: "CloudScale",
		avatar:
			"https://cdn.21st.dev/assets/mirror/6c/6c6d84386a9aef2d7d173c8cedc91a76ff102e4f629d23d5f58217f81241ed0d.jpg",
		rating: 5.0,
		content:
			"The engineering depth they brought to our core platform was phenomenal. Scalability issues vanished within the first month of deployment.",
		duration: "3 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "marcus-thorne",
		name: "Marcus Thorne",
		role: "Creative Director",
		company: "StudioPulse",
		avatar:
			"https://cdn.21st.dev/assets/mirror/bf/bf5e190044b602e47fe1fd6933360d80a1503e25b1f86bb28222d49e797224f3.jpg",
		rating: 5.0,
		content:
			"A rare blend of high design sense and bulletproof code execution. They brought our vision to life faster than any team we've ever partnered with.",
		duration: "1 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "lucas-vance",
		name: "Lucas Vance",
		role: "Co-Founder",
		company: "FlowLogic",
		avatar:
			"https://cdn.21st.dev/assets/mirror/42/4271e9434255196775cdaedfbbb8fed3b6d18453f606ce1d9ae8e455560c09dc.jpg",
		rating: 5.0,
		content:
			"Their turnaround speed and proactive communication made them feel like an in-house core team rather than an external agency partner.",
		duration: "2 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "gavin-reed",
		name: "Gavin Reed",
		role: "VP of Product",
		company: "BrightScale",
		avatar:
			"https://cdn.21st.dev/assets/mirror/1a/1add4777cfab8210e23e53e0c30cc38eee0d5f2a9730ce0339d31fd164ab0474.jpg",
		rating: 5.0,
		content:
			"Clean architecture, excellent automated test coverage, and seamless collaboration. They set a new benchmark for software engineering partners.",
		duration: "4 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "sofia-chen",
		name: "Sofia Chen",
		role: "Lead Systems Architect",
		company: "NovaGrid",
		avatar:
			"https://cdn.21st.dev/assets/mirror/c6/c6c51783628e317008b03004640a273251c41c6373a6fc63738dc2d56df83965.jpg",
		rating: 5.0,
		content:
			"Integrating their UI architecture shaved months off our launch roadmap. Built-in performance optimizations and accessibility standards saved us hundreds of hours.",
		duration: "3 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "elena-rostova",
		name: "Elena Rostova",
		role: "VP of Engineering",
		company: "Hyperion",
		avatar:
			"https://cdn.21st.dev/assets/mirror/b1/b139443f668603ec71ae0be3e12a55975bb87b1277b9bd1dcaa15c2cf8a1a205.jpg",
		rating: 5.0,
		content:
			"Their component library is bulletproof. Seamless dark mode integration, accessible keyboard navigation, and animation physics work impeccably out of the box.",
		duration: "2 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "david-kim",
		name: "David Kim",
		role: "Head of Design",
		company: "Forma Labs",
		avatar:
			"https://cdn.21st.dev/assets/mirror/cf/cfe04a9d6b9aed4a65ce85b13375f20551e5b86edd9b8f330e553247a4228b54.jpg",
		rating: 5.0,
		content:
			"The attention to clean typography, micro-interactions, and responsive layout scaling surpassed all expectations. It transformed our web product into a world-class design.",
		duration: "1 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "alice-johnson",
		name: "Alice Johnson",
		role: "Product Director",
		company: "LayerZero",
		avatar:
			"https://cdn.21st.dev/assets/mirror/e3/e31405e048a61c9410100216f72c61d85c9151e4a115e8ccd482ed45f5600da1.jpg",
		rating: 5.0,
		content:
			"The difference between this team and other agencies is their deep engineering talent. You actually work directly with senior engineers. Code quality is unmatched.",
		duration: "2 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
	{
		id: "tamar-mendelson",
		name: "Tamar Mendelson",
		role: "Senior Partner",
		company: "Apex Ventures",
		avatar:
			"https://cdn.21st.dev/assets/mirror/e5/e5ffa439e162814094cf35bf7cba498443bc16cf5ee0f1a01a2514e06ca63931.jpg",
		rating: 5.0,
		content:
			"Outstanding developer experience from day one. Clean TypeScript types, well-documented component exports, and instant setup made integration completely effortless.",
		duration: "3 Min",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
	},
];

// ==========================================
// MOTION
// ==========================================
// Stacked cards glide between slots on this spring.
const CARD_SPRING = springLinear({ stiffness: 170, damping: 22, mass: 0.8 });
const EASE_OUT = "cubic-bezier(0, 0, 0.58, 1)";
const EXPO_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

// How each swapping piece of text or image comes in (CSS) and goes out (WAAPI).
const SWAP_KEYFRAMES = `
	@keyframes reviews-rating-in { from { opacity: 0; translate: 0 8px; filter: blur(4px); } }
	@keyframes reviews-name-in { from { opacity: 0; translate: 0 12px; filter: blur(4px); } }
	@keyframes reviews-role-in { from { opacity: 0; translate: 0 10px; filter: blur(4px); } }
	@keyframes reviews-quote-in { from { opacity: 0; translate: 0 14px; filter: blur(6px); } }
	@keyframes reviews-logo-quote-in { from { opacity: 0; translate: 0 28px; } }
	@keyframes reviews-logo-image-in { from { opacity: 0; scale: 1.08; } }
`;

type SwapMotion = {
	/** Values the element rests at once it has come in. */
	rest: Record<string, string>;
	/** Values the leaving element animates to. */
	exit: Record<string, string>;
	/** ms */
	duration: number;
	/** ms, applied to the way out as well as the way in */
	delay?: number;
	easing: string;
};

/** From the element's current computed values to `to`, as WAAPI keyframes. */
function fromCurrent(el: Element, to: Record<string, string>) {
	const style = getComputedStyle(el);
	const frames: Record<string, string[]> = {};
	for (const key of Object.keys(to)) {
		frames[key] = [style.getPropertyValue(key), to[key]];
	}
	return frames;
}

/**
 * One element swapped in "wait" order: when `itemKey` changes, the element on
 * screen animates out from wherever it is, and only once that ends is the
 * latest item rendered (it comes in with its own CSS animation). If the key
 * comes back mid-exit, the element settles back to rest from where it got to.
 * `ref` must be attached to the swapped element.
 */
function useWaitSwap<T, E extends HTMLElement>(
	ref: React.RefObject<E | null>,
	item: T,
	itemKey: string,
	motion: SwapMotion,
) {
	const [shownKey, setShownKey] = useState(itemKey);
	const leaving = shownKey !== itemKey;

	// The leaving element keeps showing the item it had; otherwise it follows
	// the current one. Held in state (synced during render while not leaving)
	// so render never reads a ref.
	const [lastShown, setLastShown] = useState(item);
	if (!leaving && lastShown !== item) setLastShown(item);
	const latestKey = useRef(itemKey);
	const motionRef = useRef(motion);
	useEffect(() => {
		latestKey.current = itemKey;
		motionRef.current = motion;
	});

	useEffect(() => {
		if (!leaving) return;
		const el = ref.current;
		if (!el) {
			setShownKey(latestKey.current);
			return;
		}
		const { exit, duration, delay = 0, easing } = motionRef.current;
		let done = false;
		const animation = el.animate(fromCurrent(el, exit), {
			duration,
			delay,
			easing,
			fill: "both",
		});
		animation.finished
			.then(() => {
				done = true;
				setShownKey(latestKey.current);
			})
			.catch(() => {});
		return () => {
			if (done) return;
			// The key came back before the exit finished: settle back from here.
			const { rest } = motionRef.current;
			el.animate(fromCurrent(el, rest), {
				duration,
				delay,
				easing,
				fill: "backwards",
			});
			animation.cancel();
		};
	}, [leaving, ref]);

	return { shown: leaving ? lastShown : item, shownKey };
}

const TEXT_REST = { opacity: "1", translate: "0px 0px", filter: "blur(0px)" };
const RATING_SWAP: SwapMotion = {
	rest: TEXT_REST,
	exit: { opacity: "0", translate: "0px -8px", filter: "blur(4px)" },
	duration: 250,
	easing: EASE_OUT,
};
const NAME_SWAP: SwapMotion = {
	rest: TEXT_REST,
	exit: { opacity: "0", translate: "0px -12px", filter: "blur(4px)" },
	duration: 300,
	easing: EASE_OUT,
};
const ROLE_SWAP: SwapMotion = {
	rest: TEXT_REST,
	exit: { opacity: "0", translate: "0px -10px", filter: "blur(4px)" },
	duration: 300,
	delay: 50,
	easing: EASE_OUT,
};
const QUOTE_SWAP: SwapMotion = {
	rest: TEXT_REST,
	exit: { opacity: "0", translate: "0px -14px", filter: "blur(6px)" },
	duration: 350,
	delay: 80,
	easing: EASE_OUT,
};
const LOGO_QUOTE_SWAP: SwapMotion = {
	rest: { opacity: "1", translate: "0px 0px" },
	exit: { opacity: "0", translate: "0px -16px" },
	duration: 400,
	easing: EXPO_OUT,
};
const LOGO_IMAGE_SWAP: SwapMotion = {
	rest: { opacity: "1", scale: "1" },
	exit: { opacity: "0", scale: "0.95" },
	duration: 450,
	easing: EXPO_OUT,
};

// ==========================================
// ULTRA-REALISTIC COBE WEBGL 3D GLOBE
// ==========================================

// ==========================================
// 3D STACKED PORTRAIT CAROUSEL VARIANT
// ==========================================
function StackedCardsCarousel({
	reviews,
	autoSlide = true,
	autoSlideInterval = 4000,
}: {
	reviews: ReviewItem[];
	autoSlide?: boolean;
	autoSlideInterval?: number;
}) {
	const [activeIndex, setActiveIndex] = useState(0);
	const [isHovered, setIsHovered] = useState(false);
	const [isSmallScreen, setIsSmallScreen] = useState(false);
	const total = reviews.length;

	// Monitor viewport width to adjust card offsets for small mobile screens
	useEffect(() => {
		const checkScreen = () => {
			if (typeof window !== "undefined") {
				setIsSmallScreen(window.innerWidth < 640);
			}
		};
		checkScreen();
		window.addEventListener("resize", checkScreen);
		return () => window.removeEventListener("resize", checkScreen);
	}, []);

	const handleNext = useCallback(() => {
		setActiveIndex((prev) => (prev + 1) % total);
	}, [total]);

	const handlePrev = useCallback(() => {
		setActiveIndex((prev) => (prev - 1 + total) % total);
	}, [total]);

	// Auto-Slide effect
	useEffect(() => {
		if (!autoSlide || isHovered || total <= 1) return;
		const timer = setInterval(() => {
			handleNext();
		}, autoSlideInterval);
		return () => clearInterval(timer);
	}, [autoSlide, autoSlideInterval, isHovered, total, handleNext]);

	const activeReview = reviews[activeIndex] || reviews[0];

	const ratingRef = useRef<HTMLDivElement>(null);
	const rating = useWaitSwap<ReviewItem, HTMLDivElement>(
		ratingRef,
		activeReview,
		activeReview.id + "-rating",
		RATING_SWAP,
	);
	const nameRef = useRef<HTMLHeadingElement>(null);
	const name = useWaitSwap<ReviewItem, HTMLHeadingElement>(
		nameRef,
		activeReview,
		activeReview.id + "-name",
		NAME_SWAP,
	);
	const roleRef = useRef<HTMLParagraphElement>(null);
	const role = useWaitSwap<ReviewItem, HTMLParagraphElement>(
		roleRef,
		activeReview,
		activeReview.id + "-role",
		ROLE_SWAP,
	);
	const quoteRef = useRef<HTMLParagraphElement>(null);
	const quote = useWaitSwap<ReviewItem, HTMLParagraphElement>(
		quoteRef,
		activeReview,
		activeReview.id + "-content",
		QUOTE_SWAP,
	);

	// Responsive peek offset distances based on screen width
	const peekDistance = isSmallScreen ? 48 : 85;
	const loopDistance = isSmallScreen ? 85 : 130;

	return (
		<div
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
			className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center py-4 sm:py-12 px-3 sm:px-6 overflow-hidden"
		>
			{/* Left Column: Synchronized 3D Cyclic Ring Stage */}
			<div
				className="lg:col-span-6 relative w-full h-[270px] xs:h-[310px] sm:h-[400px] md:h-[440px] flex items-center justify-center select-none overflow-hidden"
				style={{ perspective: "1000px" }}
			>
				{reviews.map((review, idx) => {
					// Relative offset in cyclic orbit ring
					const offset = (idx - activeIndex + total) % total;

					let xOffset: number;
					let yOffset: number;
					let rotateY = 0;
					let rotateZ = 0;
					let scale: number;
					let zIndex: number;
					let opacity: number;

					if (offset === 0) {
						// 1. Center Front Active Card
						xOffset = 0;
						yOffset = 0;
						rotateY = 0;
						rotateZ = 0;
						scale = 1.0;
						zIndex = 30;
						opacity = 1.0;
					} else if (offset === 1 || (total === 2 && offset === 1)) {
						// 2. Right Peek Card
						xOffset = peekDistance;
						yOffset = 6;
						rotateY = -14;
						rotateZ = 5;
						scale = 0.86;
						zIndex = 20;
						opacity = 0.85;
					} else if (offset === total - 1) {
						// 3. Left Peek Card
						xOffset = -peekDistance;
						yOffset = 6;
						rotateY = 14;
						rotateZ = -5;
						scale = 0.86;
						zIndex = 20;
						opacity = 0.85;
					} else if (offset === 2) {
						// 4. Looping Underneath Card (Right -> Bottom Loop)
						xOffset = loopDistance;
						yOffset = 35;
						rotateY = -22;
						rotateZ = 2;
						scale = 0.7;
						zIndex = 5;
						opacity = 0.35;
					} else if (offset === total - 2) {
						// 5. Looping Underneath Card (Left -> Bottom Loop)
						xOffset = -loopDistance;
						yOffset = 35;
						rotateY = 22;
						rotateZ = -2;
						scale = 0.7;
						zIndex = 5;
						opacity = 0.35;
					} else {
						// Off-screen hidden slot for items > 5
						xOffset = 0;
						yOffset = 50;
						scale = 0.6;
						zIndex = 0;
						opacity = 0;
					}

					return (
						<div
							key={review.id}
							style={{
								transform: `translateX(${xOffset}px) translateY(${yOffset}px) scale(${scale}) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
								zIndex,
								opacity,
								transition: `transform ${CARD_SPRING.duration}ms ${CARD_SPRING.easing}, opacity ${CARD_SPRING.duration}ms ${CARD_SPRING.easing}, z-index ${CARD_SPRING.duration}ms ${CARD_SPRING.easing}`,
							}}
							className="absolute w-[140px] h-[215px] xs:w-[170px] xs:h-[255px] sm:w-[230px] sm:h-[350px] md:w-[250px] md:h-[375px] rounded-[24px] sm:rounded-[28px] overflow-hidden border border-border shadow-none bg-card cursor-pointer transform-gpu"
							onClick={() => {
								if (offset === 1) handleNext();
								if (offset === total - 1) handlePrev();
							}}
						>
							<img
								src={review.avatar || "https://cdn.21st.dev/assets/mirror/ee/eec433d19b596be23790bcb12e0925b5c169dd25e99a4ff358743e7b4f831892.webp"}
								alt={review.name}
								className="w-full h-full object-cover rounded-[24px] sm:rounded-[28px] pointer-events-none"
							/>
						</div>
					);
				})}
			</div>

			{/* Right Column: Animated Review Content & Navigation Controls */}
			<div className="lg:col-span-6 flex flex-col justify-center items-start space-y-3 sm:space-y-4 font-sans text-left px-2 sm:px-4">
				{/* Rating Stars */}
				<div
					key={rating.shownKey}
					ref={ratingRef}
					className="flex items-center gap-1.5"
					style={{ animation: `reviews-rating-in 0.25s ${EASE_OUT} backwards` }}
				>
					<StarRating
						rating={rating.shown.rating}
						size={16}
						showText={false}
						activeColor="text-amber-500"
						inactiveColor="text-amber-500/20"
						role="img"
						aria-label={`Rated ${rating.shown.rating.toFixed(1)} out of 5`}
					/>
					<span className="text-xs font-semibold text-foreground">
						{rating.shown.rating.toFixed(1)}
					</span>
				</div>

				{/* Reviewer Info */}
				<div className="space-y-0.5 sm:space-y-1">
					<h3
						key={name.shownKey}
						ref={nameRef}
						className="text-xl xs:text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight"
						style={{ animation: `reviews-name-in 0.3s ${EASE_OUT} backwards` }}
					>
						{name.shown.name}
					</h3>

					<p
						key={role.shownKey}
						ref={roleRef}
						className="text-xs sm:text-base font-medium text-muted-foreground"
						style={{ animation: `reviews-role-in 0.3s ${EASE_OUT} 0.05s backwards` }}
					>
						{role.shown.role}
					</p>
				</div>

				{/* Review Quote Text */}
				<p
					key={quote.shownKey}
					ref={quoteRef}
					className="text-sm xs:text-base sm:text-lg md:text-xl text-foreground/90 leading-relaxed font-normal pt-1 sm:pt-2 pb-2 sm:pb-4 max-w-xl min-h-[90px] sm:min-h-[120px]"
					style={{ animation: `reviews-quote-in 0.35s ${EASE_OUT} 0.08s backwards` }}
				>
					"{quote.shown.content}"
				</p>

				{/* Circular Arrow Navigation Buttons */}
				<div className="flex items-center gap-3 pt-1 sm:pt-2">
					<button
						type="button"
						onClick={handlePrev}
						className="size-10 sm:size-12 rounded-full bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-lg cursor-pointer"
						aria-label="Previous review"
					>
						<ArrowLeft className="size-4 sm:size-5 stroke-[2.5]" />
					</button>
					<button
						type="button"
						onClick={handleNext}
						className="size-10 sm:size-12 rounded-full bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-lg cursor-pointer"
						aria-label="Next review"
					>
						<ArrowRight className="size-4 sm:size-5 stroke-[2.5]" />
					</button>
				</div>
			</div>
		</div>
	);
}

// ==========================================
// REUSABLE MODERN REVIEW CARD
// ==========================================
function ReviewCard({
	review,
	className,
}: {
	review: ReviewItem;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"relative p-5 sm:p-6 rounded-3xl bg-card border border-border/80 text-card-foreground shadow-sm hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between overflow-hidden cursor-pointer select-none",
				className
			)}
		>
			{/* Top Bar: Stars Badge + Verified Tag */}
			<div className="flex items-center justify-between gap-2 mb-3">
				<div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full text-amber-500">
					<StarRating
						rating={review.rating}
						size={14}
						showText={false}
						activeColor="text-amber-500"
						inactiveColor="text-amber-500/20"
						role="img"
						aria-label={`Rated ${review.rating.toFixed(1)} out of 5`}
					/>
					<span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 ml-1">
						{review.rating.toFixed(1)}
					</span>
				</div>
				<span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
					Verified
				</span>
			</div>

			{/* Middle Section: Left Accent Line & Review Text */}
			<div className="my-2 border-l-2 border-primary/40 pl-3 py-0.5">
				<p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-medium">
					"{review.content}"
				</p>
			</div>

			{/* Bottom User Bar */}
			<div className="pt-3 mt-2 border-t border-border/40 flex items-center justify-between gap-3">
				<div className="flex items-center gap-3 min-w-0">
					<div className="relative shrink-0">
						{review.avatar ? (
							<img
								src={review.avatar}
								alt={review.name}
								className="size-10 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/60 transition-all duration-300"
							/>
						) : (
							<div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm ring-2 ring-primary/20 group-hover:ring-primary/60 transition-all duration-300">
								{review.name.charAt(0)}
							</div>
						)}
						<span className="absolute -bottom-0.5 -right-0.5 size-3 bg-emerald-500 rounded-full ring-2 ring-card" />
					</div>
					<div className="min-w-0">
						<h4 className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
							{review.name}
						</h4>
						<p className="text-[11px] text-muted-foreground truncate font-medium">
							{review.role}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

// ==========================================
// 4-COLUMN VERTICAL MARQUEE VARIANT
// ==========================================
function FourColumnMarqueeReviews({
	reviews,
	speed = 100,
}: {
	reviews: ReviewItem[];
	speed?: number;
}) {
	const col1 = [...reviews, ...reviews];
	const col2 = [...reviews.slice(1), ...reviews, ...reviews.slice(0, 1)];
	const col3 = [...reviews.slice(2), ...reviews, ...reviews.slice(0, 2)];
	const col4 = [...reviews.slice(3), ...reviews, ...reviews.slice(0, 3)];

	const speedStr = `${speed}s`;

	const columns = [
		{ items: col1, dir: "up", speed: speedStr, visibility: "flex" },
		{ items: col2, dir: "down", speed: speedStr, visibility: "flex" },
		{ items: col3, dir: "up", speed: speedStr, visibility: "hidden lg:flex" },
		{ items: col4, dir: "down", speed: speedStr, visibility: "hidden xl:flex" },
	];

	return (
		<div className="relative w-full max-w-7xl mx-auto px-2 sm:px-4">
			{/* MOBILE VIEW (< sm): 4 Horizontal Left & Right Scrolling Marquee Rows */}
			<div className="block sm:hidden relative w-full overflow-hidden space-y-3 py-2">
				{/* Left & Right Horizontal Fade Masks */}
				<div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-background to-transparent z-20" />
				<div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent z-20" />

				{/* Row 1 (Col 1): Scrolls Left */}
				<div className="overflow-hidden w-full">
					<div className="flex gap-3 w-max reviews-hmarquee-left">
						{[...col1, ...col1].map((review, idx) => (
							<ReviewCard key={`m1-${review.id}-${idx}`} review={review} className="w-[260px] shrink-0" />
						))}
					</div>
				</div>

				{/* Row 2 (Col 2): Scrolls Right */}
				<div className="overflow-hidden w-full">
					<div className="flex gap-3 w-max reviews-hmarquee-right">
						{[...col2, ...col2].map((review, idx) => (
							<ReviewCard key={`m2-${review.id}-${idx}`} review={review} className="w-[260px] shrink-0" />
						))}
					</div>
				</div>

				{/* Row 3 (Col 3): Scrolls Left */}
				<div className="overflow-hidden w-full">
					<div className="flex gap-3 w-max reviews-hmarquee-left">
						{[...col3, ...col3].map((review, idx) => (
							<ReviewCard key={`m3-${review.id}-${idx}`} review={review} className="w-[260px] shrink-0" />
						))}
					</div>
				</div>

				{/* Row 4 (Col 4): Scrolls Right */}
				<div className="overflow-hidden w-full">
					<div className="flex gap-3 w-max reviews-hmarquee-right">
						{[...col4, ...col4].map((review, idx) => (
							<ReviewCard key={`m4-${review.id}-${idx}`} review={review} className="w-[260px] shrink-0" />
						))}
					</div>
				</div>
			</div>

			{/* TABLET (md: 2 columns), LARGE DESKTOP (lg: 3 columns), EXTRA LARGE (xl: 4 columns) */}
			<div className="hidden sm:block relative">
				{/* Top & Bottom Ambient Fade Masks */}
				<div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background via-background/80 to-transparent z-20" />
				<div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background via-background/80 to-transparent z-20" />

				{/* Responsive Grid: 2 cols on md/sm, 3 cols on lg, 4 cols on xl */}
				<div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 h-[580px] sm:h-[680px] overflow-hidden relative">
					{columns.map((col, colIdx) => (
						<div
							key={colIdx}
							className={cn("relative h-full overflow-hidden flex flex-col", col.visibility)}
						>
							<div
								className={cn(
									"flex flex-col gap-4 sm:gap-5 shrink-0",
									col.dir === "up"
										? "reviews-vmarquee-up"
										: "reviews-vmarquee-down"
								)}
								style={{
									animationDuration: col.speed,
								}}
							>
								{[...col.items, ...col.items].map((review, idx) => (
									<ReviewCard
										key={`${review.id}-${colIdx}-${idx}`}
										review={review}
									/>
								))}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

// ==========================================
// LOGO TAB TESTIMONIAL CAROUSEL VARIANT
// ==========================================
function LogoCarouselVariant({
	reviews,
	title = "Loved by teams building what's next",
	subtitle = "Hear how founders are using our platform to save time, simplify their workflow, and grow their business.",
}: {
	reviews: ReviewItem[];
	title?: string;
	subtitle?: string;
}) {
	const [activeIndex, setActiveIndex] = useState(0);

	const items = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
	const activeItem = items[activeIndex] || items[0];

	const quoteRef = useRef<HTMLDivElement>(null);
	const quote = useWaitSwap<ReviewItem, HTMLDivElement>(
		quoteRef,
		activeItem,
		String(activeItem.id || activeIndex),
		LOGO_QUOTE_SWAP,
	);
	const portraitRef = useRef<HTMLImageElement>(null);
	const portrait = useWaitSwap<ReviewItem, HTMLImageElement>(
		portraitRef,
		activeItem,
		String(activeItem.id || activeIndex),
		LOGO_IMAGE_SWAP,
	);

	const handlePrev = () => {
		setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
	};

	const handleNext = () => {
		setActiveIndex((prev) => (prev + 1) % items.length);
	};

	const handleSelect = (idx: number) => {
		setActiveIndex(idx);
	};

	return (
		<div className="w-full max-w-5xl mx-auto py-8 px-4 flex flex-col items-center">
			{/* Top Header Badge & Titles */}
			{(title || subtitle) && (
				<div className="relative z-20 w-full mx-auto text-center space-y-3 mb-8 sm:mb-10 flex flex-col items-center">
					<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
						<Star className="size-3.5 fill-primary text-primary" /> Client Testimonials
					</div>
					{title && (
						<h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
							{title}
						</h2>
					)}
					{subtitle && (
						<p className="text-xs sm:text-base text-muted-foreground w-[90%] max-w-5xl mx-auto leading-relaxed">
							{subtitle}
						</p>
					)}
				</div>
			)}

			{/* Company Logos Row (Independent Infinite Marquee) */}
			<div className="w-full overflow-hidden relative py-4 mb-6 group">
				<div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-background to-transparent z-10" />
				<div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-background to-transparent z-10" />

				<div className="flex w-max gap-8 sm:gap-14 reviews-hmarquee-left group-hover:[animation-play-state:paused]">
					{[...items, ...items, ...items, ...items].map((item, idx) => {
						return (
							<div
								key={`${item.id || idx}-${idx}`}
								className="flex items-center gap-2.5 px-4 py-2 rounded-xl select-none shrink-0 opacity-60 hover:opacity-100 transition-opacity duration-300 text-muted-foreground hover:text-foreground"
							>
								{item.logo ? (
									<div className="size-6 shrink-0 flex items-center justify-center">
										{item.logo}
									</div>
								) : (
									<div className="size-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-semibold">
										{item.company ? item.company.charAt(0) : item.name.charAt(0)}
									</div>
								)}
								<span className="text-sm sm:text-base tracking-tight font-semibold">
									{item.company || item.name}
								</span>
							</div>
						);
					})}
				</div>
			</div>

			{/* Pagination Indicator Dots */}
			<div className="flex items-center justify-center gap-2 mb-8">
				{items.map((_, idx) => (
					<button
						key={idx}
						type="button"
						onClick={() => handleSelect(idx)}
						aria-label={`Go to slide ${idx + 1}`}
						className={cn(
							"h-2 rounded-full transition-all duration-300 cursor-pointer",
							idx === activeIndex
								? "w-8 bg-primary shadow-sm"
								: "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
						)}
					/>
				))}
			</div>

			{/* Split Testimonial Card (White Background, Zero Shadow) */}
			<div className="w-full max-w-4xl rounded-2xl border border-border/80 bg-background dark:bg-card text-foreground shadow-none overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-all duration-300">
				{/* Quote & Author Info (Left Column) */}
				<div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-6 overflow-hidden">
					<div
						key={quote.shownKey}
						ref={quoteRef}
						className="space-y-6"
						style={{ animation: `reviews-logo-quote-in 0.4s ${EXPO_OUT} backwards` }}
					>
							<p className="text-lg sm:text-2xl font-medium text-foreground leading-relaxed tracking-tight">
								{(() => {
									const quoteText = quote.shown.content.startsWith('"')
										? quote.shown.content
										: `"${quote.shown.content}"`;
									const words = quoteText.split(" ");
									let globalCharIdx = 0;
									return (
										<span className="inline">
											{words.map((word, wordIdx) => {
												const chars = word.split("");
												const wordNode = (
													<span key={wordIdx} className="inline-block whitespace-nowrap mr-[0.25em]">
														{chars.map((char) => {
															const idx = globalCharIdx++;
															return (
																<span
																	key={idx}
																	className="inline-block text-muted-foreground/30 animate-[typo-color-reveal_0.6s_cubic-bezier(0.16,1,0.3,1)_both]"
																	style={{
																		animationDelay: `${idx * 14}ms`,
																	}}
																>
																	{char}
																</span>
															);
														})}
													</span>
												);
												globalCharIdx++;
												return wordNode;
											})}
										</span>
									);
								})()}
							</p>

							<div className="pt-4 border-t border-border/40">
								<h3 className="text-lg sm:text-xl font-semibold font-serif text-foreground">
									{quote.shown.name}
								</h3>
								<p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
									{quote.shown.role}
									{quote.shown.company ? `, ${quote.shown.company}` : ""}
								</p>
							</div>
					</div>
				</div>

				{/* Author Portrait Image (Right Column with 4px Padding) */}
				<div className="md:col-span-5 relative min-h-[280px] sm:min-h-[360px] p-1 sm:p-1.5">
					<div className="relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden bg-muted/20">
						<img
							key={portrait.shownKey}
							ref={portraitRef}
							src={
								portrait.shown.avatar ||
								"https://cdn.21st.dev/assets/mirror/ee/eec433d19b596be23790bcb12e0925b5c169dd25e99a4ff358743e7b4f831892.webp"
							}
							alt={portrait.shown.name}
							style={{ animation: `reviews-logo-image-in 0.45s ${EXPO_OUT} backwards` }}
							className="absolute inset-0 w-full h-full object-cover object-center rounded-xl sm:rounded-2xl"
						/>
					</div>
				</div>
			</div>

			{/* Arrow Navigation Buttons */}
			<div className="flex items-center justify-center gap-3 mt-8">
				<button
					type="button"
					onClick={handlePrev}
					className="size-11 rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 active:scale-95 transition-all flex items-center justify-center shadow-none cursor-pointer"
					aria-label="Previous review"
				>
					<ArrowLeft className="size-4 stroke-[2.5]" />
				</button>
				<button
					type="button"
					onClick={handleNext}
					className="size-11 rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all flex items-center justify-center shadow-none cursor-pointer"
					aria-label="Next review"
				>
					<ArrowRight className="size-4 stroke-[2.5]" />
				</button>
			</div>
		</div>
	);
}

// ==========================================
// TESTIMONIAL LOOM PRO (ENVELOPE) VARIANT
// ==========================================

interface LoomEnvelopePreset {
	id: string;
	outerColor: string;
	sideFlapColor: string;
	innerColor: string;
	flapInnerColor: string;
	creaseColor: string;
	stampColor: string;
	accentColor: string;
	hubCode: string;
	dispatchCode: string;
	metricBadge: string;
	date: string;
	name: string;
	role: string;
	company: string;
	rating: number;
	avatar: string;
	content: string;
}

const LOOM_ENVELOPE_PRESETS: LoomEnvelopePreset[] = [
	{
		id: "loom-1",
		outerColor: "color-mix(in oklab, var(--primary) 18%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 24%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 38%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 34%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 36%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 62%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "ZURICH · CH",
		dispatchCode: "ARC-101",
		metricBadge: "+142% Conversion",
		date: "14 Mar 2026",
		name: "Sienna Laurent",
		role: "VP of Product",
		company: "Veloce Labs",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/ee/eec433d19b596be23790bcb12e0925b5c169dd25e99a4ff358743e7b4f831892.webp",
		content:
			"Rebuilding our checkout architecture with their modular system lifted completed checkouts by 142% in the very first quarter.",
	},
	{
		id: "loom-2",
		outerColor: "color-mix(in oklab, var(--primary) 24%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 30%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 44%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 40%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 42%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 68%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "STOCKHOLM · SE",
		dispatchCode: "ARC-204",
		metricBadge: "3.4x Faster Ship",
		date: "28 Apr 2026",
		name: "Henrik Lindqvist",
		role: "Principal Designer",
		company: "NordicGrid",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/af/afe927b82b3e510dd3e188411fa9000925be326ab3f855067c3cce33cfd319de.webp",
		content:
			"What used to take three sprints now ships in four days. The component primitives bridged design and engineering effortlessly.",
	},
	{
		id: "loom-3",
		outerColor: "color-mix(in oklab, var(--primary) 15%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 21%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 35%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 31%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 34%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 60%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "LONDON · UK",
		dispatchCode: "ARC-309",
		metricBadge: "99.98% Uptime",
		date: "19 May 2026",
		name: "Camille Moreau",
		role: "Head of Growth",
		company: "AetherPay",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/ae/ae96006f6c8403b21a466cf49d1ecbdb305c44e32df92b32eb5e52a878702445.webp",
		content:
			"Our enterprise onboarding flow now feels like a tactile luxury product. Enterprise trial-to-paid conversions doubled in six weeks.",
	},
	{
		id: "loom-4",
		outerColor: "color-mix(in oklab, var(--primary) 21%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 27%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 42%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 38%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 40%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 65%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "SAN FRANCISCO · US",
		dispatchCode: "ARC-412",
		metricBadge: "-58% Latency",
		date: "04 Jun 2026",
		name: "Devon K. Mercer",
		role: "VP of Engineering",
		company: "Kinetix Cloud",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/5d/5db3de591c0a650263ea489362538ee9d11fadb1f667e61f2c993a5c8c7aa2a4.webp",
		content:
			"Zero layout shift, silky 60fps transitions, and clean TypeScript interfaces out of the box. Our entire frontend squad swears by it.",
	},
	{
		id: "loom-5",
		outerColor: "color-mix(in oklab, var(--primary) 27%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 33%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 46%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 42%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 44%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 70%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "TOKYO · JP",
		dispatchCode: "ARC-518",
		metricBadge: "4.9★ CSAT Score",
		date: "21 Jul 2026",
		name: "Mei-Ling Sato",
		role: "Co-Founder & CEO",
		company: "Sora Studio",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/c4/c463627498e9cdb7dc7435f5577f9f06069d4ee2a17c305574ae28e13d4af070.webp",
		content:
			"Partnering with them felt like embedding a world-class design engineering team directly into our core product organization.",
	},
	{
		id: "loom-6",
		outerColor: "color-mix(in oklab, var(--primary) 19%, var(--secondary))",
		sideFlapColor: "color-mix(in oklab, var(--primary) 25%, var(--secondary))",
		innerColor: "color-mix(in oklab, var(--primary) 39%, var(--muted))",
		flapInnerColor: "color-mix(in oklab, var(--primary) 35%, var(--muted))",
		creaseColor: "color-mix(in oklab, var(--primary) 38%, var(--border))",
		stampColor: "color-mix(in oklab, var(--primary) 64%, var(--foreground))",
		accentColor: "var(--primary)",
		hubCode: "BERLIN · DE",
		dispatchCode: "ARC-625",
		metricBadge: "10x Team Velocity",
		date: "09 Aug 2026",
		name: "Lukas Richter",
		role: "Chief Technology Officer",
		company: "Hyperion AI",
		rating: 5,
		avatar:
			"https://cdn.21st.dev/assets/mirror/e7/e7e39606fa5c34b8f86ec188b468d03dca18ee0b7f40b208b43f9d21f76d8ec7.webp",
		content:
			"Lighthouse performance jumped from 64 to 99 across every route while adding rich interactive motion that customers love.",
	},
];

type LoomStage =
	| "closed"
	| "opening"
	| "extracting"
	| "tucking"
	| "closing";

type LoomSlidePhase =
	| "center"
	| "out-left"
	| "out-right"
	| "enter-from-right"
	| "enter-from-left";

function TestimonialLoomVariant({
	reviews,
	autoSlide = true,
	animationSpeed = 100,
}: {
	reviews: ReviewItem[];
	autoSlide?: boolean;
	animationSpeed?: number;
}) {
	const items: LoomEnvelopePreset[] = LOOM_ENVELOPE_PRESETS.map((preset, idx) => {
		const custom = reviews[idx];
		const isDefaultSample =
			!custom ||
			custom.name === "Tamar Mendelson" ||
			custom.name === "Alice Johnson" ||
			custom.name === "Arlene McCoy" ||
			custom.name === "Sofia Chen" ||
			custom.name === "Mr. Martin" ||
			custom.name === "David Kim";
		if (isDefaultSample) return preset;
		return {
			...preset,
			name: custom.name || preset.name,
			role: custom.role || preset.role,
			company: custom.company || preset.company,
			avatar: custom.avatar || preset.avatar,
			content: custom.content || preset.content,
			rating: custom.rating ?? preset.rating,
		};
	});

	const [activeIndex, setActiveIndex] = useState<number>(3);
	const [stage, setStage] = useState<LoomStage>("closed");
	const [flapBehind, setFlapBehind] = useState<boolean>(false);
	const [slidePhase, setSlidePhase] = useState<LoomSlidePhase>("center");
	const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
	const [isPaused, setIsPaused] = useState<boolean>(false);
	const [cycleKey, setCycleKey] = useState<number>(0);

	const transitionTimersRef = useRef<number[]>([]);
	const stageRef = useRef<LoomStage>(stage);
	stageRef.current = stage;

	const clearTransitionTimers = useCallback(() => {
		for (const id of transitionTimersRef.current) {
			window.clearTimeout(id);
		}
		transitionTimersRef.current = [];
	}, []);

	useEffect(() => {
		return () => clearTransitionTimers();
	}, [clearTransitionTimers]);

	const count = items.length;
	const activeItem = items[activeIndex] ?? items[0];

	// Connect top range slider (`marqueeSpeed`: 40..200, default 100) directly to
	// all envelope opening, card arc extraction/insertion, closing, sliding, and auto-play durations.
	const normalizedSpeed =
		animationSpeed <= 35 ? 100 : Math.max(40, Math.min(200, animationSpeed));
	const speedScale = normalizedSpeed / 100;

	const tOpenDelay = Math.round(220 * speedScale);
	const flapDuration = Math.round(640 * speedScale);
	const tFlapMidpoint = tOpenDelay + Math.round(flapDuration * 0.5);
	const tExtractDelay = tOpenDelay + Math.round(flapDuration * 0.75);
	const cardExtractDuration = Math.round(1050 * speedScale);

	const cardInsertDuration = Math.round(920 * speedScale);
	const flapCloseDuration = Math.round(580 * speedScale);
	const slideDuration = Math.round(440 * speedScale);
	const totalCycleDuration = Math.round(6200 * speedScale);

	// Standard opening & card arc-extraction sequence whenever an envelope sits at center
	useEffect(() => {
		if (isTransitioning) return;

		setStage("closed");
		setFlapBehind(false);

		const tOpen = window.setTimeout(() => {
			setStage("opening");
		}, tOpenDelay);

		const tFlapZ = window.setTimeout(() => {
			setFlapBehind(true);
		}, tFlapMidpoint);

		const tExtract = window.setTimeout(() => {
			setStage("extracting");
		}, tExtractDelay);

		return () => {
			window.clearTimeout(tOpen);
			window.clearTimeout(tFlapZ);
			window.clearTimeout(tExtract);
		};
	}, [
		activeIndex,
		cycleKey,
		isTransitioning,
		tOpenDelay,
		tFlapMidpoint,
		tExtractDelay,
	]);

	// Full card lift-and-insert -> flap close -> envelope slide out -> new envelope slide in -> open sequence
	const navigateTo = useCallback(
		(targetIndex: number, direction: "next" | "prev") => {
			clearTransitionTimers();
			setIsTransitioning(true);

			const currentStage = stageRef.current;
			let elapsed = 0;

			// 1. Lift card up over the front pocket lip and slide it down inside the envelope
			if (currentStage === "extracting") {
				setStage("tucking");
				elapsed += Math.round(cardInsertDuration * 0.88);
			}

			// 2. Fold & seal the top triangular flap over the pocket
			if (currentStage !== "closed") {
				const tCloseFlap = window.setTimeout(() => {
					setStage("closing");
				}, elapsed);
				const tFlapFront = window.setTimeout(() => {
					setFlapBehind(false);
				}, elapsed + Math.round(flapCloseDuration * 0.5));
				transitionTimersRef.current.push(tCloseFlap, tFlapFront);
				elapsed += flapCloseDuration + Math.round(60 * speedScale);
			} else {
				setStage("closed");
				setFlapBehind(false);
			}

			// 3. Slide the sealed envelope out (left for "next", right for "prev")
			const tSlideOut = window.setTimeout(() => {
				setStage("closed");
				setFlapBehind(false);
				setSlidePhase(direction === "next" ? "out-left" : "out-right");
			}, elapsed);
			transitionTimersRef.current.push(tSlideOut);
			elapsed += slideDuration;

			// 4. Position the new sealed envelope on the opposite side (right for "next", left for "prev")
			const tPositionIncoming = window.setTimeout(() => {
				setActiveIndex(targetIndex);
				setStage("closed");
				setFlapBehind(false);
				setSlidePhase(
					direction === "next" ? "enter-from-right" : "enter-from-left",
				);
			}, elapsed);
			transitionTimersRef.current.push(tPositionIncoming);
			elapsed += 32;

			// 5. Slide the new sealed envelope smoothly into the center
			const tSlideIn = window.setTimeout(() => {
				setSlidePhase("center");
			}, elapsed);
			transitionTimersRef.current.push(tSlideIn);
			elapsed += slideDuration;

			// 6. Once seated at center, trigger the opening & card extraction sequence
			const tFinish = window.setTimeout(() => {
				setIsTransitioning(false);
				setCycleKey((k) => k + 1);
			}, elapsed);
			transitionTimersRef.current.push(tFinish);
		},
		[
			clearTransitionTimers,
			cardInsertDuration,
			flapCloseDuration,
			slideDuration,
			speedScale,
		],
	);

	useEffect(() => {
		if (!autoSlide || isPaused || isTransitioning) return;
		const timer = window.setTimeout(() => {
			navigateTo((activeIndex + 1) % count, "next");
		}, totalCycleDuration);
		return () => window.clearTimeout(timer);
	}, [
		activeIndex,
		autoSlide,
		count,
		isPaused,
		isTransitioning,
		cycleKey,
		totalCycleDuration,
		navigateTo,
	]);

	const handleSelect = useCallback(
		(index: number) => {
			if (index === activeIndex) {
				if (!isTransitioning) setCycleKey((k) => k + 1);
				return;
			}
			const direction = index > activeIndex ? "next" : "prev";
			navigateTo(index, direction);
		},
		[activeIndex, isTransitioning, navigateTo],
	);

	const handlePrev = useCallback(() => {
		navigateTo((activeIndex - 1 + count) % count, "prev");
	}, [activeIndex, count, navigateTo]);

	const handleNext = useCallback(() => {
		navigateTo((activeIndex + 1) % count, "next");
	}, [activeIndex, count, navigateTo]);

	const serialNumber = `0${activeIndex + 1} / 0${count}`;

	const isExtracting = stage === "extracting";
	const isTucking = stage === "tucking";
	const isFlapOpen =
		stage === "opening" ||
		stage === "extracting" ||
		stage === "tucking";

	const activeFlapDuration =
		stage === "closing" ? flapCloseDuration : flapDuration;

	// Horizontal slide transform for the entire envelope stage:
	const envelopeSlideTransform =
		slidePhase === "out-left" || slidePhase === "enter-from-left"
			? "translate3d(-115%, 0px, 0px) rotate(-3.5deg) scale(0.94)"
			: slidePhase === "out-right" || slidePhase === "enter-from-right"
				? "translate3d(115%, 0px, 0px) rotate(3.5deg) scale(0.94)"
				: "translate3d(0px, 0px, 0px) rotate(0deg) scale(1)";

	const envelopeSlideOpacity = slidePhase === "center" ? 1 : 0;
	const isInstantJump =
		slidePhase === "enter-from-right" || slidePhase === "enter-from-left";

	// Card keyframe animation:
	// - "extracting": rises out from inside pocket (z-index 15 -> y: -200px), then crosses over front lip (z-index 30) and settles on front face (y: -30px, rotate: -1.5deg)
	// - "tucking": lifts up from front face (z-index 30 -> y: -200px), crosses behind pocket lip (z-index 15), and slides down inside pocket (y: +12px, scale: 0.9)
	const cardAnimation = isExtracting
		? `loom-card-extract ${cardExtractDuration}ms cubic-bezier(0.25, 1, 0.4, 1) forwards`
		: isTucking
			? `loom-card-insert ${cardInsertDuration}ms cubic-bezier(0.32, 0, 0.2, 1) forwards`
			: "none";

	return (
		<div
			className="loom-stage-root relative w-full min-h-[590px] xs:min-h-[650px] sm:min-h-[840px] bg-background text-foreground flex flex-col items-center justify-end pt-44 xs:pt-52 sm:pt-76 pb-8 sm:pb-14 px-2.5 xs:px-4 select-none overflow-hidden transition-colors duration-300"
			onMouseEnter={() => setIsPaused(true)}
			onMouseLeave={() => setIsPaused(false)}
		>
			{/* Main Envelope Stage */}
			<div
				onClick={() => {
					if (!isTransitioning) setCycleKey((k) => k + 1);
				}}
				title="Click to replay envelope animation"
				className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[540px] h-[230px] xs:h-[260px] sm:h-[336px] cursor-pointer"
				style={{
					perspective: "1500px",
					perspectiveOrigin: "50% 0%",
					transform: envelopeSlideTransform,
					opacity: envelopeSlideOpacity,
					transition: isInstantJump
						? "none"
						: `transform ${slideDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(slideDuration * 0.75)}ms ease`,
					willChange: "transform, opacity",
				}}
			>
				{/* 1. Envelope Back Interior Lining (Behind Card) */}
				<div
					className={cn(
						"absolute inset-0 overflow-hidden transition-colors duration-500",
						flapBehind ? "rounded-b-[10px] rounded-t-none" : "rounded-[10px]",
					)}
					style={{
						backgroundColor: activeItem.innerColor,
						zIndex: 1,
					}}
				/>

				{/* 2. Top Triangular Flap (3D Hinged Flush at Top Edge) */}
				<div
					className="absolute top-0 left-0 right-0 h-[52%] pointer-events-none"
					style={{
						transformOrigin: "top center",
						transform: isFlapOpen ? "rotateX(180deg)" : "rotateX(0deg)",
						transition: `transform ${activeFlapDuration}ms cubic-bezier(0.42, 0, 0.58, 1)`,
						zIndex: flapBehind ? 5 : 35,
						willChange: "transform",
					}}
				>
					<svg
						viewBox="0 0 540 175"
						preserveAspectRatio="none"
						className="absolute inset-0 w-full h-full overflow-visible"
					>
						<path
							d={
								flapBehind
									? "M 0,-2 L 540,-2 L 540,0 L 278,168 Q 270,174 262,168 L 0,0 Z"
									: "M 0,6 Q 0,0 6,0 L 534,0 Q 540,0 540,6 L 278,168 Q 270,174 262,168 Z"
							}
							fill={
								flapBehind
									? activeItem.innerColor
									: activeItem.outerColor
							}
							stroke={flapBehind ? "none" : activeItem.creaseColor}
							strokeWidth="1.2"
						/>
					</svg>
				</div>

				{/* 3. Editorial Letterhead Testimonial Card (Pulls Up Out of Deep Pocket -> Settles in Front of Envelope) */}
				<div
					className="loom-card-slot absolute inset-x-0 bottom-[12px] sm:bottom-[16px] flex justify-center pointer-events-none"
					style={{
						transformOrigin: "bottom center",
						zIndex: 15,
						animation: cardAnimation,
						willChange: "transform",
					}}
				>
					<div
						className="w-[90%] sm:w-[87%] rounded-[8px] sm:rounded-[10px] bg-card text-card-foreground border border-border/80 pointer-events-auto relative overflow-hidden transition-colors duration-300"
						style={{
							boxShadow: isExtracting
								? "0 24px 44px -14px rgba(0, 0, 0, 0.24), 0 6px 16px -4px rgba(0, 0, 0, 0.08)"
								: "0 4px 10px -4px rgba(0, 0, 0, 0.08)",
						}}
					>
						{/* Top Accent Stationery Bar */}
						<div className="h-[3px] sm:h-[3.5px] w-full bg-primary transition-colors duration-300" />

						<div className="px-3.5 xs:px-4 sm:px-7 pt-3 xs:pt-3.5 sm:pt-5 pb-3 xs:pb-3.5 sm:pb-5">
							{/* Header Row: Rating + Impact Metric Pill */}
							<div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3">
								<div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
									<div className="flex items-center gap-0.5">
										{Array.from({ length: 5 }).map((_, sIdx) => {
											const filled = sIdx < Math.round(activeItem.rating);
											return (
												<Star
													key={sIdx}
													className={cn(
														"w-2.5 h-2.5 sm:w-3 sm:h-3",
														filled
															? "fill-amber-500 text-amber-500"
															: "fill-muted text-muted",
													)}
												/>
											);
										})}
									</div>
									<span className="font-mono text-[9.5px] sm:text-[10.5px] font-bold text-foreground/80">
										{activeItem.rating.toFixed(1)}
									</span>
								</div>

								<span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full text-[8.5px] xs:text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.02em] sm:tracking-[0.03em] bg-primary/10 text-primary border border-primary/25 truncate">
									<span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary shrink-0" />
									<span className="truncate">{activeItem.metricBadge}</span>
								</span>
							</div>

							{/* Quote Body */}
							<div className="relative pl-2.5 sm:pl-3.5 my-1.5 sm:my-2.5">
								<div className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-primary/60" />
								<p className="text-[11.5px] xs:text-[12.5px] sm:text-[15px] leading-[17px] xs:leading-[19px] sm:leading-[25px] font-normal tracking-[-0.01em] text-foreground/90 min-h-[51px] xs:min-h-[57px] sm:min-h-[75px] line-clamp-3 sm:line-clamp-none">
									&ldquo;{activeItem.content}&rdquo;
								</p>
							</div>

							{/* Bottom Author Row separated by dashed stationery perforation */}
							<div className="flex items-center justify-between gap-2 sm:gap-3 mt-2.5 sm:mt-3.5 pt-2 sm:pt-3 border-t border-dashed border-border">
								<div className="flex items-center gap-2 sm:gap-3 min-w-0">
									{/* Framed Stamp Avatar */}
									<div
										className="relative shrink-0 p-[2.5px] sm:p-[3.5px] bg-background rounded-[5px] sm:rounded-[6px] shadow-xs border border-border"
										style={{ transform: "rotate(-2.5deg)" }}
									>
										<img
											src={activeItem.avatar}
											alt={activeItem.name}
											className="w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 object-cover rounded-[2.5px] sm:rounded-[3px] block"
											loading="lazy"
										/>
									</div>

									<div className="flex flex-col text-left min-w-0">
										<div className="flex items-center gap-1 sm:gap-1.5">
											<span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold tracking-[-0.01em] text-foreground leading-tight truncate">
												{activeItem.name}
											</span>
											<svg
												width="12"
												height="12"
												viewBox="0 0 24 24"
												className="fill-primary shrink-0 sm:w-[13px] sm:h-[13px]"
												aria-hidden="true"
											>
												<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.41 14.59L6.7 12.7l1.41-1.41 2.48 2.48 5.29-5.29 1.41 1.41-6.7 6.7z" />
											</svg>
										</div>
										<span className="text-[9.5px] xs:text-[10.5px] sm:text-[11.5px] text-muted-foreground leading-snug mt-0.5 truncate">
											{activeItem.role} · <strong className="font-medium text-foreground/85">{activeItem.company}</strong>
										</span>
									</div>
								</div>

								{/* Right Dispatch Date & Ref */}
								<div className="hidden sm:flex flex-col items-end text-right font-mono shrink-0">
									<span className="text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
										{activeItem.dispatchCode}
									</span>
									<span className="text-[10px] font-semibold text-foreground/80">
										{activeItem.date}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* 4. Full Front Envelope Pocket (zIndex 25: Card is 100% hidden behind it when inside, rises out of V-mouth, then settles in front at zIndex 30) */}
				<div
					className={cn(
						"absolute inset-0 overflow-hidden pointer-events-none",
						flapBehind ? "rounded-b-[10px] rounded-t-none" : "rounded-[10px]",
					)}
					style={{ zIndex: 25 }}
				>
					<svg
						viewBox="0 0 540 336"
						preserveAspectRatio="none"
						className="absolute inset-0 w-full h-full"
					>
						{/* Left Folded Side Flap */}
						<path
							d="M 0,0 L 270,175 L 0,336 Z"
							fill={activeItem.sideFlapColor}
							stroke={activeItem.creaseColor}
							strokeWidth="1.15"
						/>

						{/* Right Folded Side Flap */}
						<path
							d="M 540,0 L 270,175 L 540,336 Z"
							fill={activeItem.sideFlapColor}
							stroke={activeItem.creaseColor}
							strokeWidth="1.15"
						/>

						{/* Bottom Overlapping Pocket Flap */}
						<path
							d="M 0,336 L 260,156 Q 270,149 280,156 L 540,336 Z"
							fill={activeItem.outerColor}
							stroke={activeItem.creaseColor}
							strokeWidth="1.2"
						/>
					</svg>

					{/* Minimalist Center Pocket Clasp Emblem */}
					<div
						className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors duration-500"
						style={{
							backgroundColor: activeItem.outerColor,
							border: `1.25px solid ${activeItem.creaseColor}`,
							color: activeItem.stampColor,
						}}
					>
						<div
							className="w-4 h-4 xs:w-5 xs:h-5 sm:w-5.5 sm:h-5.5 rounded-full flex items-center justify-center"
							style={{
								border: `1px solid ${activeItem.creaseColor}`,
							}}
						>
							<Star className="w-2 h-2 xs:w-2.5 xs:h-2.5 fill-current opacity-85" />
						</div>
					</div>

					{/* Simple Minimalist Bottom Footer (Inside Bottom Flap, Clear of Crease Lines) */}
					<div
						className="absolute inset-x-7 xs:inset-x-10 sm:inset-x-16 bottom-2 sm:bottom-3 flex items-center justify-between gap-2 text-[8.5px] xs:text-[9.5px] sm:text-[11px]"
						style={{ color: activeItem.stampColor }}
					>
						<div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
							<span className="font-mono font-semibold tracking-[0.06em] sm:tracking-[0.08em] opacity-65 shrink-0">
								{serialNumber}
							</span>
							<span className="opacity-30 shrink-0">•</span>
							<span className="font-semibold tracking-[0.02em] opacity-90 truncate">
								{activeItem.company}
							</span>
						</div>

						<div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
							<span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary opacity-80" />
							<span className="font-mono text-[8px] xs:text-[9px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.1em] opacity-70">
								{activeItem.date}
							</span>
						</div>
					</div>
				</div>
			</div>

			{/* Bottom Navigation Strip: Mini Envelope Thumbnails + Theme-Styled Arrow Buttons */}
			<div className="relative z-40 flex flex-col items-center gap-4 sm:gap-5 mt-7 sm:mt-11 w-full">
				<div className="flex items-center justify-center gap-1 xs:gap-1.5 sm:gap-2.5 max-w-full px-1">
					{items.map((env, idx) => {
						const isActive = idx === activeIndex;
						return (
							<div key={env.id} className="flex flex-col items-center">
								<button
									type="button"
									onClick={() => handleSelect(idx)}
									aria-label={`Select testimonial ${idx + 1} from ${env.name}`}
									className={cn(
										"relative w-[38px] h-[26px] xs:w-[44px] xs:h-[30px] sm:w-[54px] sm:h-[36px] rounded-[5px] sm:rounded-[6px] overflow-hidden transition-all cursor-pointer",
										isActive
											? "ring-[1.5px] ring-primary ring-offset-[2px] ring-offset-background scale-[1.03]"
											: "opacity-75 hover:opacity-100",
									)}
									style={{
										backgroundColor: env.outerColor,
									}}
								>
									{/* Mini 3D envelope flap polygons */}
									<svg
										viewBox="0 0 54 36"
										preserveAspectRatio="none"
										className="absolute inset-0 w-full h-full pointer-events-none"
									>
										<polygon
											points="0,0 27,19 0,36"
											fill={env.sideFlapColor}
										/>
										<polygon
											points="54,0 27,19 54,36"
											fill={env.sideFlapColor}
										/>
										<path
											d="M 0,36 L 27,17 L 54,36 Z"
											fill={env.outerColor}
											stroke={env.creaseColor}
											strokeWidth="0.9"
										/>
										<path
											d="M 0,0 L 27,19 L 54,0"
											fill="none"
											stroke={env.creaseColor}
											strokeWidth="1"
										/>
									</svg>

									{/* Mini stamp avatar in bottom-right corner */}
									<div className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 w-3 h-3 sm:w-4 sm:h-4 bg-card p-[1px] sm:p-[1.5px] rounded-[2px] shadow-2xs">
										<img
											src={env.avatar}
											alt=""
											className="w-full h-full object-cover rounded-[1px] block"
											loading="lazy"
										/>
									</div>
								</button>

								{/* Active progress indicator bar synced to `totalCycleDuration` */}
								<div className="w-full h-[2px] mt-1 sm:mt-1.5 rounded-full overflow-hidden bg-primary/15">
									{isActive && (
										<div
											key={`${activeIndex}-${cycleKey}-${totalCycleDuration}`}
											className="h-full bg-primary rounded-full"
											style={{
												width: "100%",
												transformOrigin: "left center",
												animation:
													autoSlide && !isPaused
														? `loom-progress-fill ${totalCycleDuration}ms linear forwards`
														: "none",
											}}
										/>
									)}
								</div>
							</div>
						);
					})}
				</div>

				{/* Paired Rounded-XL Arrow Navigation Buttons (matching reference screenshot) */}
				<div className="flex items-center justify-center gap-3">
					<button
						type="button"
						onClick={handlePrev}
						className="size-9 xs:size-10 sm:size-11 rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 active:scale-95 transition-all flex items-center justify-center shadow-none cursor-pointer"
						aria-label="Previous envelope"
					>
						<ArrowLeft className="size-4 stroke-[2.5]" />
					</button>
					<button
						type="button"
						onClick={handleNext}
						className="size-9 xs:size-10 sm:size-11 rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all flex items-center justify-center shadow-none cursor-pointer"
						aria-label="Next envelope"
					>
						<ArrowRight className="size-4 stroke-[2.5]" />
					</button>
				</div>
			</div>

			<style>{`
				.loom-stage-root {
					--loom-inside-y: 12px;
					--loom-inside-scale: 0.54;
					--loom-peak-y: -210px;
					--loom-peak-scale: 0.85;
					--loom-settle-y: -18px;
				}
				@media (min-width: 480px) {
					.loom-stage-root {
						--loom-inside-y: 12px;
						--loom-inside-scale: 0.58;
						--loom-peak-y: -232px;
						--loom-peak-scale: 0.86;
						--loom-settle-y: -22px;
					}
				}
				@media (min-width: 640px) {
					.loom-stage-root {
						--loom-inside-y: 14px;
						--loom-inside-scale: 0.62;
						--loom-peak-y: -275px;
						--loom-peak-scale: 0.86;
						--loom-settle-y: -26px;
					}
				}
				.loom-card-slot {
					transform: translate3d(0px, var(--loom-inside-y), 0px) rotate(0deg) scale(var(--loom-inside-scale));
				}
				@keyframes loom-progress-fill {
					from { transform: scaleX(0); }
					to   { transform: scaleX(1); }
				}
				@keyframes loom-card-extract {
					0% {
						transform: translate3d(0px, var(--loom-inside-y), 0px) rotate(0deg) scale(var(--loom-inside-scale));
						z-index: 15;
						animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1);
					}
					52% {
						transform: translate3d(0px, var(--loom-peak-y), 0px) rotate(0.5deg) scale(var(--loom-peak-scale));
						z-index: 15;
					}
					53% {
						transform: translate3d(0px, var(--loom-peak-y), 0px) rotate(0.5deg) scale(var(--loom-peak-scale));
						z-index: 30;
						animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
					}
					100% {
						transform: translate3d(0px, var(--loom-settle-y), 0px) rotate(-1.5deg) scale(1);
						z-index: 30;
					}
				}
				@keyframes loom-card-insert {
					0% {
						transform: translate3d(0px, var(--loom-settle-y), 0px) rotate(-1.5deg) scale(1);
						z-index: 30;
						animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1);
					}
					47% {
						transform: translate3d(0px, var(--loom-peak-y), 0px) rotate(0.5deg) scale(var(--loom-peak-scale));
						z-index: 30;
					}
					48% {
						transform: translate3d(0px, var(--loom-peak-y), 0px) rotate(0.5deg) scale(var(--loom-peak-scale));
						z-index: 15;
						animation-timing-function: cubic-bezier(0.32, 0, 0.2, 1);
					}
					100% {
						transform: translate3d(0px, var(--loom-inside-y), 0px) rotate(0deg) scale(var(--loom-inside-scale));
						z-index: 15;
					}
				}
			`}</style>
		</div>
	);
}

// ==========================================
// INTERACTIVE TESTIMONIAL SWITCHER VARIANT
// ==========================================
interface InteractiveTestimonialSwitcherProps {
	reviews?: ReviewItem[];
	title?: string;
	subtitle?: string;
}

const DEFAULT_AVATAR =
	"https://cdn.21st.dev/assets/mirror/e5/e5ffa439e162814094cf35bf7cba498443bc16cf5ee0f1a01a2514e06ca63931.jpg";

function InteractiveTestimonialSwitcherVariant({
	reviews = DEFAULT_SWITCHER_REVIEWS,
	title,
	subtitle,
}: InteractiveTestimonialSwitcherProps) {
	const items = reviews.length > 0 ? reviews : DEFAULT_SWITCHER_REVIEWS;

	// Initial active item: default to Chad Nellis (index 1 if present) or index 0
	const defaultActiveIndex = Math.max(
		0,
		items.findIndex(
			(item) =>
				item.id === "chad-nellis" ||
				item.name.toLowerCase().includes("chad"),
		),
	);

	const [activeIndex, setActiveIndex] = useState(
		defaultActiveIndex >= 0 ? defaultActiveIndex : 0,
	);
	const [isVideoOpen, setIsVideoOpen] = useState(false);

	// Horizontal drag / swipe to change active item (fluid tape & infinite ring)
	const [dragOffset, setDragOffset] = useState(0);
	const [isDragging, setIsDragging] = useState(false);
	const [slideDirection, setSlideDirection] = useState<"left" | "right" | null>(null);

	const startXRef = useRef(0);
	const currentDiffRef = useRef(0);
	const isDraggingRef = useRef(false);
	const hasDraggedRef = useRef(false);

	const count = items.length;

	// Infinite circular ring accessor: never runs out of items
	const getItem = useCallback(
		(offset: number) => {
			const idx = ((activeIndex + offset) % count + count) % count;
			return items[idx];
		},
		[items, activeIndex, count],
	);

	const activeItem = getItem(0);
	const leftItem = getItem(-1);

	const handleDragStart = (clientX: number) => {
		isDraggingRef.current = true;
		hasDraggedRef.current = false;
		startXRef.current = clientX;
		currentDiffRef.current = 0;
		setIsDragging(true);
	};

	const handleDragMove = (clientX: number) => {
		if (!isDraggingRef.current) return;
		const diff = clientX - startXRef.current;
		currentDiffRef.current = diff;
		if (Math.abs(diff) > 8) {
			hasDraggedRef.current = true;
		}
		// Responsive 1:1 tactile tape feedback capped smoothly
		const damped = Math.sign(diff) * Math.min(Math.abs(diff) * 0.75, 140);
		setDragOffset(damped);
	};

	const handleDragEnd = () => {
		if (!isDraggingRef.current) return;
		isDraggingRef.current = false;
		setIsDragging(false);

		const diff = currentDiffRef.current;
		setDragOffset(0);

		const threshold = 35; // Easy, natural drag threshold
		if (diff > threshold) {
			// Dragged to the right: items slide right, activate previous review
			setSlideDirection("right");
			setActiveIndex((prev) => (prev - 1 + count) % count);
			setTimeout(() => setSlideDirection(null), 350);
		} else if (diff < -threshold) {
			// Dragged to the left: items slide left, activate next review
			setSlideDirection("left");
			setActiveIndex((prev) => (prev + 1) % count);
			setTimeout(() => setSlideDirection(null), 350);
		}
	};

	const onMouseDown = (e: React.MouseEvent) => {
		e.preventDefault();
		handleDragStart(e.clientX);

		const onMouseMove = (moveEvent: MouseEvent) => {
			handleDragMove(moveEvent.clientX);
		};

		const onMouseUp = () => {
			window.removeEventListener("mousemove", onMouseMove);
			window.removeEventListener("mouseup", onMouseUp);
			handleDragEnd();
		};

		window.addEventListener("mousemove", onMouseMove);
		window.addEventListener("mouseup", onMouseUp);
	};

	const onTouchStart = (e: React.TouchEvent) => {
		if (e.touches.length !== 1) return;
		handleDragStart(e.touches[0].clientX);
	};

	const onTouchMove = (e: React.TouchEvent) => {
		if (e.touches.length !== 1) return;
		handleDragMove(e.touches[0].clientX);
	};

	const onTouchEnd = () => {
		handleDragEnd();
	};

	const handleSelect = useCallback(
		(id: string) => {
			const foundIdx = items.findIndex((item) => item.id === id);
			if (foundIdx !== -1 && foundIdx !== activeIndex) {
				const forwardDist = (foundIdx - activeIndex + count) % count;
				const backwardDist = (activeIndex - foundIdx + count) % count;
				const dir = forwardDist <= backwardDist ? "left" : "right";
				setSlideDirection(dir);
				setActiveIndex(foundIdx);
				setTimeout(() => setSlideDirection(null), 320);
			}
		},
		[items, activeIndex, count],
	);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setIsVideoOpen(false);
		};
		if (isVideoOpen) {
			window.addEventListener("keydown", handleKeyDown);
			return () => window.removeEventListener("keydown", handleKeyDown);
		}
	}, [isVideoOpen]);

	const displayTitle =
		title && title !== "Loved by Tech Leaders Worldwide"
			? title
			: "Voices of Our Happy Partners";
	const displaySubtitle =
		subtitle &&
		subtitle !==
			"See how fast-growing teams scale products with our senior engineering team."
			? subtitle
			: "Our clients come to us for reliability and stay with us for results. Here's what they have to say about their experience working with our dedicated developers and delivery teams.";

	const imageDragStyle = {
		transform: isDragging ? `translateX(${dragOffset}px)` : undefined,
		transition: isDragging
			? "none"
			: "transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)",
	};

	return (
		<div className="w-full max-w-6xl mx-auto flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-4 sm:p-7 md:p-9 transition-all duration-300">
			<style>{`
				.no-scrollbar::-webkit-scrollbar {
					display: none;
				}
				.no-scrollbar {
					-ms-overflow-style: none;
					scrollbar-width: none;
				}
				@keyframes switcher-fade-in {
					from {
						opacity: 0;
						transform: translateY(12px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}
				@keyframes switcher-img-slide-left {
					from {
						opacity: 0.35;
						transform: translateX(28%);
					}
					to {
						opacity: 1;
						transform: translateX(0);
					}
				}
				@keyframes switcher-img-slide-right {
					from {
						opacity: 0.35;
						transform: translateX(-28%);
					}
					to {
						opacity: 1;
						transform: translateX(0);
					}
				}
			`}</style>

			{/* Header */}
			<div className="space-y-2 mb-6 sm:mb-8 shrink-0">
				<span className="text-primary text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase block">
					CLIENT TESTIMONIALS
				</span>
				<h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
					{displayTitle}
				</h2>
				<p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed mt-2">
					{displaySubtitle}
				</p>
			</div>

			{/* DESKTOP LAYOUT (md and up): Images drag like a ribbon/tape, Right-Top Quote is static & animates from bottom */}
			<div className="hidden md:flex items-end gap-3 lg:gap-4 mt-auto w-full select-none overflow-hidden">
				{/* Left Buffer Item (Peeks from off-screen left, rolls into view when dragging right so items never end) */}
				<div
					style={imageDragStyle}
					className="hidden xl:block w-[95px] lg:w-[105px] xl:w-[115px] h-[105px] lg:h-[130px] xl:h-[138px] rounded-2xl lg:rounded-3xl overflow-hidden shrink-0 opacity-40 -ml-[110px] pointer-events-none"
				>
					<img
						src={getItem(-2).avatar || DEFAULT_AVATAR}
						alt={getItem(-2).name}
						className="w-full h-full object-cover"
						draggable={false}
					/>
				</div>

				{/* 1. Left Thumbnail (Clickable, draggable, switches to active, resting on bottom baseline) */}
				<button
					type="button"
					onMouseDown={onMouseDown}
					onTouchStart={onTouchStart}
					onTouchMove={onTouchMove}
					onTouchEnd={onTouchEnd}
					style={imageDragStyle}
					onClick={(e) => {
						if (hasDraggedRef.current) {
							e.preventDefault();
							return;
						}
						handleSelect(leftItem.id);
					}}
					className="group relative w-[90px] lg:w-[105px] xl:w-[115px] h-[105px] lg:h-[130px] xl:h-[138px] rounded-2xl lg:rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing border border-border/60 hover:border-primary/60 transition-colors duration-200 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary bg-muted text-left"
					title={`Switch to ${leftItem.name}`}
				>
					<img
						src={leftItem.avatar || DEFAULT_AVATAR}
						alt={leftItem.name}
						className="w-full h-full object-cover pointer-events-none select-none transition-opacity duration-300"
						draggable={false}
					/>
					<div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-200 pointer-events-none" />
				</button>

				{/* 2. Active Spotlight Card (Draggable tape, height: h-[320px] on md, h-[380px] on lg, h-[390px] on xl) */}
				<div
					onMouseDown={onMouseDown}
					onTouchStart={onTouchStart}
					onTouchMove={onTouchMove}
					onTouchEnd={onTouchEnd}
					style={imageDragStyle}
					className="relative w-[190px] md:w-[210px] lg:w-[260px] xl:w-[290px] h-[320px] lg:h-[380px] xl:h-[390px] rounded-2xl lg:rounded-3xl overflow-hidden border border-border/60 shrink-0 bg-muted group cursor-grab active:cursor-grabbing"
				>
					<img
						key={activeItem.id}
						src={activeItem.avatar || DEFAULT_AVATAR}
						alt={activeItem.name}
						className={cn(
							"w-full h-full object-cover pointer-events-none select-none",
							slideDirection === "left"
								? "animate-[switcher-img-slide-left_0.36s_cubic-bezier(0.16,1,0.3,1)]"
								: slideDirection === "right"
									? "animate-[switcher-img-slide-right_0.36s_cubic-bezier(0.16,1,0.3,1)]"
									: "animate-[switcher-fade-in_0.32s_cubic-bezier(0.16,1,0.3,1)]",
						)}
						draggable={false}
					/>

					{/* Circular Play Button with white border and theme pulse */}
					<button
						type="button"
						onClick={(e) => {
							if (hasDraggedRef.current) {
								e.preventDefault();
								return;
							}
							setIsVideoOpen(true);
						}}
						className="group absolute bottom-3 right-3 lg:bottom-4 lg:right-4 size-11 lg:size-12 rounded-full bg-primary border-2 border-white flex items-center justify-center text-primary-foreground shadow-xl cursor-pointer hover:scale-110 active:scale-95 transition-transform duration-200 z-10"
						title={`Play video testimonial of ${activeItem.name}`}
					>
						<span className="absolute -inset-1 rounded-full bg-primary/50 animate-ping opacity-75 pointer-events-none" />
						<Play className="size-4 lg:size-5 fill-white text-white ml-0.5 relative z-10 pointer-events-none" />
					</button>
				</div>

				{/* 3. Right Column: Quote on top (STATIC, NEVER DRAGGED), Thumbnails on bottom (DRAGGABLE TAPE) */}
				<div className="flex-1 flex flex-col justify-between h-[320px] lg:h-[380px] xl:h-[390px] min-w-0">
					{/* Active Testimonial Quote & Author details: STATIC, animates in from bottom */}
					<div
						key={activeItem.id}
						className="flex flex-col justify-start space-y-2 lg:space-y-3.5 overflow-hidden md:pl-6 lg:pl-8 xl:pl-9 animate-[switcher-fade-in_0.28s_cubic-bezier(0.16,1,0.3,1)]"
					>
							{/* 5-Star Rating & Verified Badge */}
							<div className="flex items-center gap-2 pt-0.5">
								<div className="flex items-center gap-1">
									{[1, 2, 3, 4, 5].map((s) => (
										<Star
											key={s}
											className="size-4 lg:size-[17px] fill-primary text-primary"
										/>
									))}
								</div>
								<span className="text-[11px] lg:text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
									5.0 • Verified Client
								</span>
							</div>
							<p className="text-xs md:text-sm lg:text-base xl:text-lg text-foreground/90 font-normal leading-relaxed line-clamp-4 max-w-xl">
								"{activeItem.content}"
							</p>
							<div className="pt-0.5 lg:pt-1">
								<h4 className="text-sm lg:text-base xl:text-lg font-bold text-foreground leading-tight truncate">
									{activeItem.name}
								</h4>
								<p className="text-xs lg:text-sm text-muted-foreground mt-0.5 font-normal truncate">
									{activeItem.role}
									{activeItem.company ? ` • ${activeItem.company}` : ""}
								</p>
							</div>
						</div>

					{/* Remaining Thumbnails Row: Draggable tape in sync with Active Card, infinite ring loop with overflow peek */}
					<div
						onMouseDown={onMouseDown}
						onTouchStart={onTouchStart}
						onTouchMove={onTouchMove}
						onTouchEnd={onTouchEnd}
						style={imageDragStyle}
						className="w-full flex items-end gap-2.5 lg:gap-3 mt-4 lg:mt-6 cursor-grab active:cursor-grabbing"
					>
						{[1, 2, 3, 4, 5, 6, 7].map((offset) => {
							const item = getItem(offset);
							return (
								<button
									key={`r-thumb-${offset}-${item.id}`}
									type="button"
									onClick={(e) => {
										if (hasDraggedRef.current) {
											e.preventDefault();
											return;
										}
										handleSelect(item.id);
									}}
									className={cn(
										"group relative flex-1 min-w-[70px] lg:min-w-[90px] xl:min-w-[100px] h-[105px] lg:h-[130px] xl:h-[138px] rounded-2xl lg:rounded-3xl overflow-hidden cursor-pointer border border-border/60 hover:border-primary/60 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary bg-muted text-left shrink-0",
										offset <= 3 ? "flex" : offset <= 5 ? "hidden sm:flex" : "hidden xl:flex",
									)}
									title={`Switch to ${item.name}`}
								>
									<img
										src={item.avatar || DEFAULT_AVATAR}
										alt={item.name}
										className="w-full h-full object-cover pointer-events-none select-none transition-opacity duration-300"
										draggable={false}
									/>
									<div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-200 pointer-events-none" />
								</button>
							);
						})}
					</div>
				</div>
			</div>

			{/* MOBILE LAYOUT (< md): Stacked vertically with infinite circular ring & static quote reveal */}
			<div className="flex md:hidden flex-col w-full">
				{/* 1. Top Spotlight Card with Play Button (Draggable tape with smooth directional slide) */}
				<div
					onTouchStart={onTouchStart}
					onTouchMove={onTouchMove}
					onTouchEnd={onTouchEnd}
					onMouseDown={onMouseDown}
					style={imageDragStyle}
					className="relative w-full h-[350px] min-h-[350px] max-h-[350px] shrink-0 rounded-2xl overflow-hidden border border-border/60 bg-muted group cursor-grab active:cursor-grabbing select-none"
				>
					<img
						key={activeItem.id}
						src={activeItem.avatar || DEFAULT_AVATAR}
						alt={activeItem.name}
						className={cn(
							"w-full h-full object-cover pointer-events-none select-none",
							slideDirection === "left"
								? "animate-[switcher-img-slide-left_0.36s_cubic-bezier(0.16,1,0.3,1)]"
								: slideDirection === "right"
									? "animate-[switcher-img-slide-right_0.36s_cubic-bezier(0.16,1,0.3,1)]"
									: "animate-[switcher-fade-in_0.32s_cubic-bezier(0.16,1,0.3,1)]",
						)}
						draggable={false}
					/>

					{/* Circular Play Button with white border and theme pulse */}
					<button
						type="button"
						onClick={(e) => {
							if (hasDraggedRef.current) {
								e.preventDefault();
								return;
							}
							setIsVideoOpen(true);
						}}
						className="group absolute bottom-3 right-3 size-11 rounded-full bg-primary border-2 border-white flex items-center justify-center text-primary-foreground shadow-xl cursor-pointer hover:scale-110 active:scale-95 transition-transform duration-200 z-10"
						title={`Play video testimonial of ${activeItem.name}`}
					>
						<span className="absolute -inset-1 rounded-full bg-primary/50 animate-ping opacity-75 pointer-events-none" />
						<Play className="size-4 fill-white text-white ml-0.5 relative z-10" />
					</button>
				</div>

				{/* 2. Middle: Quote & Author Info (Fixed height, STATIC, animates in from bottom) */}
				<div className="pt-4 pb-1 flex flex-col justify-between h-[165px] min-h-[165px] max-h-[165px] text-left shrink-0 overflow-hidden">
					<div
						key={`m-quote-${activeItem.id}`}
						className="flex flex-col justify-between h-full animate-[switcher-fade-in_0.25s_cubic-bezier(0.16,1,0.3,1)]"
					>
						<div>
							{/* 5-Star Rating & Verified Badge */}
							<div className="flex items-center gap-2 mb-2">
								<div className="flex items-center gap-0.5">
									{[1, 2, 3, 4, 5].map((s) => (
										<Star
											key={s}
											className="size-3.5 fill-primary text-primary"
										/>
									))}
								</div>
								<span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
									5.0 • Verified
								</span>
							</div>
							<p className="text-sm sm:text-base text-foreground/90 font-normal leading-relaxed line-clamp-3 sm:line-clamp-4">
								"{activeItem.content}"
							</p>
						</div>
						<div className="pt-1">
							<h4 className="text-base sm:text-lg font-bold text-foreground leading-tight truncate">
								{activeItem.name}
							</h4>
							<p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-normal truncate">
								{activeItem.role}
								{activeItem.company ? ` - ${activeItem.company}` : ""}
							</p>
						</div>
					</div>
				</div>

				{/* 3. Bottom: Horizontal Thumbnail Strip with infinite circular ring (peeking both directions) */}
				<div
					onMouseDown={onMouseDown}
					onTouchStart={onTouchStart}
					onTouchMove={onTouchMove}
					onTouchEnd={onTouchEnd}
					className="flex items-center gap-3.5 sm:gap-4 overflow-hidden mt-6 pt-2 pb-2 -mx-1 px-1 cursor-grab active:cursor-grabbing select-none shrink-0"
				>
					<div
						className="flex items-center gap-3.5 sm:gap-4 shrink-0"
						style={imageDragStyle}
					>
						{[-2, -1, 0, 1, 2, 3, 4, 5, 6].map((offset) => {
							const item = getItem(offset);
							const isActive = offset === 0;
							return (
								<button
									key={`m-ring-${offset}-${item.id}`}
									type="button"
									onClick={(e) => {
										if (hasDraggedRef.current) {
											e.preventDefault();
											return;
										}
										handleSelect(item.id);
									}}
									className={cn(
										"group relative w-[76px] xs:w-[86px] sm:w-[98px] aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer shrink-0 transition-colors duration-200 text-left focus:outline-none",
										isActive
											? "border-2 border-primary"
											: "border border-border/60 opacity-80 hover:opacity-100",
									)}
									title={`Switch to ${item.name}`}
								>
									<img
										src={item.avatar || DEFAULT_AVATAR}
										alt={item.name}
										className="w-full h-full object-cover pointer-events-none transition-opacity duration-300"
										draggable={false}
									/>
									<div
										className={cn(
											"absolute inset-0 transition-colors duration-200",
											isActive
												? "bg-transparent"
												: "bg-black/10 group-hover:bg-transparent",
										)}
									/>
								</button>
							);
						})}
					</div>
				</div>
			</div>

			{/* Video Modal / Lightbox (no shadow) */}
			{isVideoOpen && (
				<div
					className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
					onClick={() => setIsVideoOpen(false)}
				>
					<div
						className="relative w-full max-w-3xl aspect-video bg-black rounded-2xl overflow-hidden border border-white/10"
						onClick={(e) => e.stopPropagation()}
					>
						<button
							type="button"
							onClick={() => setIsVideoOpen(false)}
							className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white transition-colors"
							aria-label="Close video"
						>
							<X className="size-5" />
						</button>
						<iframe
							src={
								activeItem.videoUrl ||
								"https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1"
							}
							title={`${activeItem.name} video testimonial`}
							className="w-full h-full border-0"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowFullScreen
						/>
					</div>
				</div>
			)}
		</div>
	);
}

// ==========================================
// MAIN REVIEWS BLOCK
// ==========================================
export function ReviewsBlock({
	variant = "up-down-vertical-marquee",
	title = "Loved by Tech Leaders Worldwide",
	subtitle = "See how fast-growing teams scale products with our senior engineering team.",
	reviews = DEFAULT_REVIEWS,
	autoSlide = true,
	autoSlideInterval = 4000,
	marqueeSpeed = 100,
	className,
}: ReviewsProps) {
	if (
		variant === "interactive-testimonial-switcher" ||
		variant === "testimonial-switcher"
	) {
		return (
			<section
				className={cn(
					"relative w-full flex items-center justify-center py-6 sm:py-10 md:py-12 px-2 sm:px-4 md:px-6 overflow-hidden transition-colors duration-300",
					className,
				)}
			>
				<InteractiveTestimonialSwitcherVariant
					title={title}
					subtitle={subtitle}
					reviews={
						reviews === DEFAULT_REVIEWS ? DEFAULT_SWITCHER_REVIEWS : reviews
					}
				/>
			</section>
		);
	}

	if (variant === "testimonial-loom") {
		return (
			<section
				className={cn(
					"relative w-full overflow-hidden border-y border-border transition-colors duration-300",
					className,
				)}
			>
				<TestimonialLoomVariant
					reviews={reviews}
					autoSlide={autoSlide}
					animationSpeed={marqueeSpeed}
				/>
			</section>
		);
	}

	if (variant === "logo-carousel") {
		return (
			<section
				className={cn(
					"relative w-full bg-background text-foreground py-12 sm:py-20 px-4 overflow-hidden border-y border-border transition-colors duration-300",
					className,
				)}
			>
				<style>{`
					@keyframes reviews-marquee-left-scroll {
						from { transform: translateX(0); }
						to   { transform: translateX(-50%); }
					}
					@keyframes typo-color-reveal {
						0% {
							color: var(--primary, oklch(0.205 0 0));
							opacity: 0.25;
						}
						100% {
							color: inherit;
							opacity: 1;
						}
					}
					.reviews-hmarquee-left {
						animation: reviews-marquee-left-scroll ${marqueeSpeed}s linear infinite;
					}
					.reviews-hmarquee-left:hover {
						animation-play-state: paused;
					}
					${SWAP_KEYFRAMES}
				`}</style>
				<LogoCarouselVariant
					reviews={reviews}
					title={title !== "Loved by Tech Leaders Worldwide" ? title : "Loved by teams building what's next"}
					subtitle={subtitle !== "See how fast-growing teams scale products with our senior engineering team." ? subtitle : "Hear how founders are using our platform to save time, simplify their workflow, and grow their business."}
				/>
			</section>
		);
	}

	const isStacked = variant === "stacked-carousel";

	return (
		<section
			className={cn(
				"relative w-full bg-background text-foreground py-12 sm:py-20 px-4 overflow-hidden border-y border-border transition-colors duration-300",
				className,
			)}>
			{/* Self-contained marquee animation styles */}
			<style>{`
				@keyframes reviews-marquee-scroll {
					from { transform: translateX(0); }
					to   { transform: translateX(-50%); }
				}
				@keyframes reviews-marquee-left-scroll {
					from { transform: translateX(0); }
					to   { transform: translateX(-50%); }
				}
				@keyframes reviews-marquee-right-scroll {
					from { transform: translateX(-50%); }
					to   { transform: translateX(0); }
				}
				@keyframes reviews-vmarquee-up-scroll {
					from { transform: translateY(0); }
					to   { transform: translateY(-50%); }
				}
				@keyframes reviews-vmarquee-down-scroll {
					from { transform: translateY(-50%); }
					to   { transform: translateY(0); }
				}
				.reviews-marquee-track {
					animation: reviews-marquee-scroll ${marqueeSpeed}s linear infinite;
				}
				.reviews-hmarquee-left {
					animation: reviews-marquee-left-scroll ${marqueeSpeed}s linear infinite;
				}
				.reviews-hmarquee-right {
					animation: reviews-marquee-right-scroll ${marqueeSpeed}s linear infinite;
				}
				.reviews-vmarquee-up {
					animation: reviews-vmarquee-up-scroll linear infinite;
				}
				.reviews-vmarquee-down {
					animation: reviews-vmarquee-down-scroll linear infinite;
				}
				.reviews-marquee-track:hover,
				.reviews-hmarquee-left:hover,
				.reviews-hmarquee-right:hover,
				.reviews-vmarquee-up:hover,
				.reviews-vmarquee-down:hover {
					animation-play-state: paused;
				}
				${SWAP_KEYFRAMES}
			`}</style>

			{/* Header Info */}
			{(title || subtitle) && (
				<div className="relative z-20 w-full mx-auto text-center space-y-3 mb-8 sm:mb-12 flex flex-col items-center">
					<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
						<Star className="size-3.5 fill-primary text-primary" /> Client
						Testimonials
					</div>
					{title && (
						<h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
							{title}
						</h2>
					)}
					{subtitle && (
						<p className="text-xs sm:text-base text-muted-foreground w-[90%] max-w-5xl mx-auto leading-relaxed">
							{subtitle}
						</p>
					)}
				</div>
			)}

			{/* Render selected variant */}
			{isStacked ? (
				<StackedCardsCarousel
					reviews={reviews}
					autoSlide={autoSlide}
					autoSlideInterval={autoSlideInterval}
				/>
			) : (
				<FourColumnMarqueeReviews reviews={reviews} speed={marqueeSpeed} />
			)}
		</section>
	);
}

export default ReviewsBlock;
