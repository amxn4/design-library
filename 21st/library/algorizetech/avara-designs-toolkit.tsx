"use client"

import React, { createElement, forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type FocusEvent, type PointerEvent, type RefObject, type SVGProps } from "react"
import { cn } from "@/lib/utils"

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

export interface ToolkitItem {
  id?: string;
  number: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  iconName?: string;
  logoBg?: string;
  logoColor?: string;
  accentColor: "blue" | "red" | "green" | "pink" | "mint" | "cyan" | "orange" | "purple" | string;
  pinColor?: string;
  onClick?: () => void;
}

export interface FooterNote {
  avatar?: string;
  text?: React.ReactNode;
  highlightText?: string;
}

export interface DesignsToolkitProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "grid" | "roadmap";
  items?: ToolkitItem[];
  title?: string;
  description?: string;
  showDashedLine?: boolean;
  showGrid?: boolean;
  showLines?: boolean;
  interactive?: boolean;
  animated?: boolean;
  autoStartOnView?: boolean;
  animationDuration?: number;
  animationSpeed?: number;
  footerNote?: FooterNote;
}

// Soft settle: the one curve every transition here uses.
const SOFTDesignstoolkitblock = "cubic-bezier(0.22, 1, 0.36, 1)";
const SURFACE_SHADOW =
  "0 1px 2px rgba(0,0,0,0.04), 0 12px 32px -16px rgba(0,0,0,0.18)";
const RAISED_SHADOW =
  "0 1px 2px rgba(0,0,0,0.04), 0 24px 48px -24px rgb(0 0 0 / 0.28)";
// Inline transitions beat classes, so reduced motion needs the important flag.
const NO_MOTION = "motion-reduce:transition-none!";

/**
 * Blur-in for one part of a card: it enters from blur and 14px away, and the
 * filter is dropped (not left at blur(0)) once it has settled. `index` is its
 * place in the left-to-right, top-to-bottom order of arrival.
 */
function reveal(
  on: boolean,
  index: number,
  duration: number,
  axis: "x" | "y" = "y",
): React.CSSProperties {
  const ms = Math.round(duration * 0.3);
  return {
    opacity: on ? 1 : 0,
    transform: on
      ? "none"
      : axis === "x"
        ? "translate3d(-14px, 0, 0)"
        : "translate3d(0, 14px, 0)",
    filter: on ? "none" : "blur(10px)",
    transition: `opacity ${ms}ms ease-out, transform ${ms}ms ${SOFTDesignstoolkitblock}, filter ${ms}ms ease-out`,
    transitionDelay: on
      ? `${Math.round(duration * 0.14 + index * duration * 0.035)}ms`
      : "0ms",
  };
}

/** The pushpin lands first: it drops in from above, then the card fills in. */
function pinDrop(on: boolean, duration: number): React.CSSProperties {
  const ms = Math.round(duration * 0.45);
  return {
    opacity: on ? 1 : 0,
    transform: on ? "none" : "translate3d(0, -10px, 0) scale(1.5)",
    filter: on ? "none" : "blur(6px)",
    transition: `opacity ${ms}ms ease-out, transform ${ms}ms ${SOFTDesignstoolkitblock}, filter ${ms}ms ease-out`,
  };
}

/** True one frame after mount, so a card that starts visible still plays its entrance. */
function usePostMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready;
}

// Realistic 3D pushpin with highlights and depth shadow
function PushPin({
  color = "#2563eb",
  className,
}: {
  color?: string;
  className?: string;
}) {
  const pinId = useId();

  return (
    <div
      className={cn(
        "relative flex items-center justify-center pointer-events-none select-none z-20",
        className,
      )}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 motion-reduce:transition-none"
      >
        <defs>
          <radialGradient
            id={`pin-grad-${pinId}`}
            cx="35%"
            cy="30%"
            r="65%"
            fx="35%"
            fy="30%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="25%" stopColor={color} />
            <stop offset="100%" stopColor="#050505" stopOpacity="0.8" />
          </radialGradient>
          <radialGradient id={`pin-rim-${pinId}`} cx="50%" cy="50%" r="50%">
            <stop offset="60%" stopColor={color} />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* Pin base ring shadow */}
        <circle cx="16" cy="16.5" r="11" fill="rgba(0, 0, 0, 0.25)" />

        {/* Lower rim */}
        <circle cx="16" cy="16" r="10.5" fill={`url(#pin-rim-${pinId})`} />

        {/* Inner top dome */}
        <circle cx="16" cy="15.5" r="8.5" fill={`url(#pin-grad-${pinId})`} />

        {/* Specular glass highlight reflection */}
        <ellipse
          cx="13.5"
          cy="12.5"
          rx="3"
          ry="1.8"
          transform="rotate(-25 13.5 12.5)"
          fill="#ffffff"
          opacity="0.8"
        />
        <circle cx="17.5" cy="11.5" r="1" fill="#ffffff" opacity="0.6" />
      </svg>
    </div>
  );
}

// Custom authentic brand icons
export function FreepikLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M4 4h16v4.5H9.5v2.8H18v4.2H9.5V20H4V4z" />
    </svg>
  );
}

export function PinterestLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.64 7.86 6.38 9.3-.09-.78-.17-1.98.04-2.83.19-.77 1.25-5.3 1.25-5.3s-.32-.64-.32-1.58c0-1.48.86-2.59 1.93-2.59.91 0 1.35.68 1.35 1.5 0 .91-.58 2.28-.88 3.55-.25 1.06.53 1.93 1.58 1.93 1.9 0 3.36-2 3.36-4.89 0-2.56-1.84-4.35-4.47-4.35-3.05 0-4.84 2.29-4.84 4.65 0 .92.35 1.91.79 2.45.09.11.1.2.07.31-.08.33-.26 1.05-.29 1.2-.05.2-.16.24-.37.15-1.38-.64-2.24-2.66-2.24-4.28 0-3.48 2.53-6.68 7.3-6.68 3.83 0 6.81 2.73 6.81 6.38 0 3.81-2.4 6.87-5.73 6.87-1.12 0-2.17-.58-2.53-1.27l-.69 2.63c-.25.96-.93 2.16-1.38 2.9A9.97 9.97 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" />
    </svg>
  );
}

export function EnvatoLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M19.4 3.6C16.8 1.2 11.2 2 8.3 4.2 4.6 7 3.3 12.3 5.4 16.6c2 4 6.8 6.2 11.2 5 4.3-1.2 7.1-5.6 6.4-10-.4-2.7-1.8-6-3.6-8zm-3.5 13.9c-2.4 1.7-6 .9-7.2-1.6-.9-1.9-.3-4.3 1.3-5.6 1.8-1.5 4.4-1.8 6.5-.8 1.2.6 1.9 1.7 1.9 3.1 0 2-1 3.8-2.5 4.9z" />
    </svg>
  );
}

export function DribbbleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm7.65 7.42a15.82 15.82 0 0 1-5.18-.89c-.16-.38-.33-.76-.52-1.14 3.03-1.42 5.09-1.21 5.7.03zm-7.65-5.42c2.25 0 4.3.93 5.78 2.43-.87-.79-2.76-.87-5.32.33-.85-1.57-1.8-2.92-2.81-3.95.74-.52 1.51-.81 2.35-.81zm-4.39 1.63c.96 1 1.87 2.3 2.68 3.8-2.87.89-5.96.95-7.53.94 1-2.2 2.76-3.95 4.85-4.74zM3.99 12c0-.12.01-.25.02-.37 1.92.01 5.44-.06 8.59-1.07.23.48.44.96.63 1.45-3.8 1.15-7.23 3.65-8.8 6.13-.28-.68-.44-1.42-.44-2.14zm4.4 7.02c1.47-2.3 4.67-4.66 8.35-5.74.88 2.27 1.25 4.54 1.34 5.25A7.95 7.95 0 0 1 8.39 19.02zm11.23-2.16c-.19-.77-.66-2.95-1.56-5.11 1.71.28 3.25.9 3.51 1.02-.32 1.55-1.03 2.95-1.95 4.09z" />
    </svg>
  );
}

export function FlaticonLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2L3 8v8l9 6 9-6V8l-9-6zm0 3.3L18.3 9 12 12.7 5.7 9 12 5.3zM5 10.3l6 3.6v6.8l-6-4v-6.4zm8 10.4v-6.8l6-3.6v6.4l-6 4z" />
    </svg>
  );
}

export function MockupWorldLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M4 6h3.5l2.5 5 2.5-5H16l-3.5 7.5L16 21h-3.5L10 16l-2.5 5H4l3.5-7.5L4 6zm10 0h2.5l2 4 2-4H23l-3 6 3 6h-2.5l-2-4-2 4H14l3-6-3-6z" />
    </svg>
  );
}

export const CREATIVE_TOOLKIT_ITEMS: ToolkitItem[] = [
  {
    id: "freepik",
    number: "01",
    title: "Freepik",
    description:
      "Freepik offers free and premium vectors, photos, PSDs, and mockups for graphic designers.",
    icon: <PaletteIcon className="size-5" />,
    logoBg: "bg-blue-600 text-white",
    accentColor: "blue",
    pinColor: "#2563eb",
    onClick: () => {},
  },
  {
    id: "pinterest",
    number: "02",
    title: "Pinterest",
    description:
      "Pinterest is a visual platform for discovering, saving, and sharing creative ideas.",
    icon: <SparklesIcon className="size-5" />,
    logoBg: "bg-red-600 text-white",
    accentColor: "red",
    pinColor: "#dc2626",
    onClick: () => {},
  },
  {
    id: "envato",
    number: "03",
    title: "Envato",
    description:
      "Envato is a marketplace for premium design assets like templates, graphics, videos, and more.",
    icon: <LayersIcon className="size-5" />,
    logoBg: "bg-[#7cb342] text-zinc-950",
    accentColor: "green",
    pinColor: "#65a30d",
    onClick: () => {},
  },
  {
    id: "dribbble",
    number: "04",
    title: "Dribbble",
    description:
      "Dribbble is a platform for showcasing, discovering, and connecting with creative design work.",
    icon: <DribbbleLogo />,
    logoBg: "bg-pink-500 text-white",
    accentColor: "pink",
    pinColor: "#db2777",
    onClick: () => {},
  },
  {
    id: "flaticon",
    number: "05",
    title: "Flaticon",
    description:
      "Flaticon offers millions of free and premium vector icons, stickers, and UI interface graphics.",
    icon: <ShapesIcon className="size-5" />,
    logoBg: "bg-emerald-500 text-white",
    accentColor: "mint",
    pinColor: "#059669",
    onClick: () => {},
  },
  {
    id: "mockup-world",
    number: "06",
    title: "Mockup World",
    description:
      "Mockup World offers free, high-quality PSD mockups for showcasing designs in realistic settings.",
    icon: <ImageIcon className="size-5" />,
    logoBg: "bg-gradient-to-tr from-cyan-500 to-sky-400 text-white",
    accentColor: "cyan",
    pinColor: "#0891b2",
    onClick: () => {},
  },
];

export const DEVELOPER_TOOLKIT_ITEMS: ToolkitItem[] = [
  {
    id: "nextjs",
    number: "01",
    title: "Next.js",
    description:
      "The React framework for high-performance production web applications.",
    icon: <GlobeIcon className="size-5" />,
    logoBg: "bg-zinc-900 text-white dark:bg-zinc-800",
    accentColor: "blue",
    pinColor: "#2563eb",
    onClick: () => {},
  },
  {
    id: "typescript",
    number: "02",
    title: "TypeScript",
    description:
      "Strongly typed programming language that builds on JavaScript syntax.",
    icon: <CodeIcon className="size-5" />,
    logoBg: "bg-blue-600 text-white",
    accentColor: "red",
    pinColor: "#dc2626",
    onClick: () => {},
  },
  {
    id: "tailwind",
    number: "03",
    title: "Tailwind CSS",
    description:
      "Utility-first CSS framework for rapid and maintainable UI design.",
    icon: <WindIcon className="size-5" />,
    logoBg: "bg-sky-500 text-white",
    accentColor: "green",
    pinColor: "#65a30d",
    onClick: () => {},
  },
  {
    id: "supabase",
    number: "04",
    title: "Supabase",
    description:
      "Open source Firebase alternative with PostgreSQL database and realtime sync.",
    icon: <DatabaseIcon className="size-5" />,
    logoBg: "bg-emerald-600 text-white",
    accentColor: "pink",
    pinColor: "#db2777",
    onClick: () => {},
  },
  {
    id: "github",
    number: "05",
    title: "GitHub",
    description:
      "Cloud-based hosting service for version control, CI/CD, and collaboration.",
    icon: <GitBranchIcon className="size-5" />,
    logoBg: "bg-zinc-950 text-white",
    accentColor: "mint",
    pinColor: "#059669",
    onClick: () => {},
  },
  {
    id: "vercel",
    number: "06",
    title: "Vercel",
    description:
      "Frontend cloud platform for seamless continuous deployment and serverless.",
    icon: <ZapIcon className="size-5" />,
    logoBg: "bg-zinc-900 text-white",
    accentColor: "cyan",
    pinColor: "#0891b2",
    onClick: () => {},
  },
];

export const ROADMAP_TOOLKIT_ITEMS: ToolkitItem[] = [
  {
    id: "testimonials",
    number: "01",
    title: "Testimonials",
    description:
      "The only way to attract new clients, is to show your experience with the previous ones. Include: real photo, position at company, links their profiles",
    icon: <MessageSquareQuoteIcon className="size-5" />,
    accentColor: "orange",
    pinColor: "#ea580c",
    onClick: () => {},
  },
  {
    id: "trust-badges",
    number: "02",
    title: "Trust Badges",
    description:
      "Show all the achievements you have. Awards, certificates, payment protections, etc.",
    icon: <ShieldCheckIcon className="size-5" />,
    accentColor: "blue",
    pinColor: "#3b82f6",
    onClick: () => {},
  },
  {
    id: "add-contacts",
    number: "03",
    title: "Add Contacts",
    description:
      "People need to understand that if something will happen, they can always reach out to you. Leave links to your social media, your email and the phone",
    icon: <MailIcon className="size-5" />,
    accentColor: "purple",
    pinColor: "#8b5cf6",
    onClick: () => {},
  },
  {
    id: "case-studies",
    number: "04",
    title: "Case Studies",
    description:
      "Share detailed examples of how your product or service solved real problems. This helps visitors imagine their own success.",
    icon: <BookOpenIcon className="size-5" />,
    accentColor: "orange",
    pinColor: "#ea580c",
    onClick: () => {},
  },
  {
    id: "refund-policy",
    number: "05",
    title: "Clear Refund Policy",
    description:
      "Offer a transparent money-back guarantee or easy return process",
    icon: <RotateCcwIcon className="size-5" />,
    accentColor: "blue",
    pinColor: "#3b82f6",
    onClick: () => {},
  },
];

export const DEFAULT_TOOLKIT_ITEMS: ToolkitItem[] = CREATIVE_TOOLKIT_ITEMS;

// Each accent is a soft tinted frame (no outline); the shadow does the lifting.
const ACCENT_STYLES: Record<
  string,
  { tint: string; numColor: string; pin: string }
> = {
  blue: {
    tint: "bg-blue-50/70 dark:bg-blue-950/25",
    numColor: "text-blue-600 dark:text-blue-400",
    pin: "#2563eb",
  },
  red: {
    tint: "bg-rose-50/70 dark:bg-rose-950/25",
    numColor: "text-rose-600 dark:text-rose-400",
    pin: "#dc2626",
  },
  green: {
    tint: "bg-lime-50/70 dark:bg-lime-950/25",
    numColor: "text-lime-600 dark:text-lime-400",
    pin: "#65a30d",
  },
  pink: {
    tint: "bg-pink-50/70 dark:bg-pink-950/25",
    numColor: "text-pink-600 dark:text-pink-400",
    pin: "#db2777",
  },
  mint: {
    tint: "bg-emerald-50/70 dark:bg-emerald-950/25",
    numColor: "text-emerald-600 dark:text-emerald-400",
    pin: "#059669",
  },
  cyan: {
    tint: "bg-cyan-50/70 dark:bg-cyan-950/25",
    numColor: "text-cyan-600 dark:text-cyan-400",
    pin: "#0891b2",
  },
  orange: {
    tint: "bg-orange-50/70 dark:bg-orange-950/25",
    numColor: "text-orange-600 dark:text-orange-500",
    pin: "#ea580c",
  },
  purple: {
    tint: "bg-purple-50/70 dark:bg-purple-950/25",
    numColor: "text-purple-600 dark:text-purple-400",
    pin: "#8b5cf6",
  },
};

export default function DesignsToolkitBlock({
  variant = "grid",
  items,
  title,
  description,
  showDashedLine = true,
  showGrid = true,
  showLines = variant === "roadmap",
  interactive = true,
  animated = true,
  autoStartOnView = true,
  animationDuration,
  animationSpeed,
  footerNote,
  className,
  ...props
}: DesignsToolkitProps) {
  const resolvedDefaultItems =
    variant === "roadmap" ? ROADMAP_TOOLKIT_ITEMS : CREATIVE_TOOLKIT_ITEMS;
  const activeItems = items ?? resolvedDefaultItems;
  // Not animated: zero-length transitions, so the end state shows at once.
  const duration = animated ? (animationDuration ?? animationSpeed ?? 1150) : 0;
  const [animStep, setAnimStep] = useState<number>(
    animated ? 0 : variant === "roadmap" ? 11 : 6,
  );
  const [breakpoint, setBreakpoint] = useState<"sm" | "md" | "lg">("lg");
  const containerRef = useRef<HTMLDivElement>(null);
  const ready = usePostMount();
  const hasStartedRef = useRef<boolean>(!autoStartOnView);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Track responsive screen size
  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w >= 1024) setBreakpoint("lg");
      else if (w >= 768) setBreakpoint("md");
      else setBreakpoint("sm");
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  }, []);

  // Choreographed animation sequence tailored for each breakpoint, scaled by duration
  const startAnimation = useCallback(() => {
    clearAllTimeouts();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimStep(variant === "roadmap" ? 11 : 6);
      return;
    }

    setAnimStep(0);

    const w = window.innerWidth;
    const factor = duration / 1150;

    if (variant === "roadmap") {
      // Sequential: Card 01 -> Line 1 -> Card 02 -> Line 2 -> Card 03 -> Line 3 -> Card 04 -> Line 4 -> Card 05 -> Line 5 (with arrow) -> Partner Note
      const cardDur = Math.round(550 * factor);
      const lineDur = Math.round(650 * factor);

      const t1 = setTimeout(() => setAnimStep(1), 100);
      const t2 = setTimeout(() => setAnimStep(2), 100 + cardDur);
      const t3 = setTimeout(() => setAnimStep(3), 100 + cardDur + lineDur);
      const t4 = setTimeout(() => setAnimStep(4), 100 + 2 * cardDur + lineDur);
      const t5 = setTimeout(() => setAnimStep(5), 100 + 2 * cardDur + 2 * lineDur);
      const t6 = setTimeout(() => setAnimStep(6), 100 + 3 * cardDur + 2 * lineDur);
      const t7 = setTimeout(() => setAnimStep(7), 100 + 3 * cardDur + 3 * lineDur);
      const t8 = setTimeout(() => setAnimStep(8), 100 + 4 * cardDur + 3 * lineDur);
      const t9 = setTimeout(() => setAnimStep(9), 100 + 4 * cardDur + 4 * lineDur);
      const t10 = setTimeout(() => setAnimStep(10), 100 + 5 * cardDur + 4 * lineDur);
      const t11 = setTimeout(() => setAnimStep(11), 100 + 5 * cardDur + 5 * lineDur);

      timeoutsRef.current.push(t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11);
      return;
    }

    if (w >= 1024) {
      // LG Screen: 2 visible -> 1 emerges -> 3 emerges -> 4 emerges -> 5 emerges -> 6 emerges
      const t1 = setTimeout(() => setAnimStep(1), Math.round(900 * factor)); // Card 01
      const t2 = setTimeout(() => setAnimStep(2), Math.round(2100 * factor)); // Card 03
      const t3 = setTimeout(() => setAnimStep(3), Math.round(3300 * factor)); // Card 04
      const t4 = setTimeout(() => setAnimStep(4), Math.round(4500 * factor)); // Card 05
      const t5 = setTimeout(() => setAnimStep(5), Math.round(5700 * factor)); // Card 06
      const t6 = setTimeout(() => setAnimStep(6), Math.round(7000 * factor)); // Settled
      timeoutsRef.current.push(t1, t2, t3, t4, t5, t6);
    } else if (w >= 768) {
      // MD Screen: Row 1 [01, 02] visible -> Row 2 [03, 04] emerges from under [01, 02] -> Row 3 [05, 06] emerges from under [03, 04]
      const t1 = setTimeout(() => setAnimStep(1), Math.round(1100 * factor)); // [03, 04] emerge
      const t2 = setTimeout(() => setAnimStep(2), Math.round(2400 * factor)); // [05, 06] emerge
      const t3 = setTimeout(() => setAnimStep(3), Math.round(3700 * factor)); // Settled
      timeoutsRef.current.push(t1, t2, t3);
    } else {
      // SM Screen: Card 01 visible -> 02 from under 01 -> 03 from under 02 -> 04 from under 03 -> 05 from under 04 -> 06 from under 05
      const t1 = setTimeout(() => setAnimStep(1), Math.round(800 * factor)); // Card 02
      const t2 = setTimeout(() => setAnimStep(2), Math.round(1900 * factor)); // Card 03
      const t3 = setTimeout(() => setAnimStep(3), Math.round(3000 * factor)); // Card 04
      const t4 = setTimeout(() => setAnimStep(4), Math.round(4100 * factor)); // Card 05
      const t5 = setTimeout(() => setAnimStep(5), Math.round(5200 * factor)); // Card 06
      const t6 = setTimeout(() => setAnimStep(6), Math.round(6400 * factor)); // Settled
      timeoutsRef.current.push(t1, t2, t3, t4, t5, t6);
    }
  }, [clearAllTimeouts, duration, variant]);

  useEffect(() => {
    if (!animated) {
      setAnimStep(variant === "roadmap" ? 11 : 6);
      return;
    }

    if (!autoStartOnView) {
      startAnimation();
      // Clear the scheduled steps if the component unmounts (or restarts) mid-sequence.
      return clearAllTimeouts;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStartedRef.current) {
          hasStartedRef.current = true;
          startAnimation();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearAllTimeouts();
    };
  }, [animated, autoStartOnView, variant, startAnimation, clearAllTimeouts]);

  // Re-trigger animation when duration changes so user immediately sees the effect of slider
  useEffect(() => {
    if (!animated) return;
    if (!hasStartedRef.current) return;

    const timer = setTimeout(() => {
      startAnimation();
    }, 100);

    return () => clearTimeout(timer);
  }, [duration, animated, startAnimation]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden flex flex-col p-6 sm:p-10 md:p-14 select-none rounded-[1.75rem] bg-card ring-1 ring-[#F7F7F6] dark:ring-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]",
        variant === "roadmap" && "p-6 sm:p-10 lg:p-12",
        className,
      )}
      {...props}
    >
      {/* Background Ruled Lines for Roadmap or Note paper */}
      {showLines && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent, transparent 33px, color-mix(in oklab, var(--foreground) 5%, transparent) 33px, color-mix(in oklab, var(--foreground) 5%, transparent) 34px)",
          }}
        />
      )}

      {/* Background Grid Pattern (for Grid variant) */}
      {showGrid && variant !== "roadmap" && (
        <div
          className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-40"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: "44px 44px",
            color: "var(--border)",
            maskImage:
              "radial-gradient(ellipse 90% 90% at 50% 50%, #000 65%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 90% at 50% 50%, #000 65%, transparent 100%)",
          }}
        />
      )}

      {/* Decorative Dashed Wave Line Connecting the Cards across the Corkboard (Grid variant - LG) */}
      {variant === "grid" && showDashedLine && (
        <svg
          className={cn(
            "absolute inset-0 w-full h-full pointer-events-none z-0 hidden lg:block transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            animStep >= 5 ? "opacity-100" : "opacity-0",
          )}
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          viewBox="0 0 1000 600"
        >
          <path
            d="M 20 90 C 90 90, 110 85, 175 80 C 230 75, 380 70, 500 160 C 620 250, 700 85, 825 80 C 890 75, 960 160, 990 190"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="text-foreground/20 dark:text-foreground/25"
          />
          <path
            d="M 10 400 C 60 380, 110 390, 175 390 C 280 390, 360 480, 500 480 C 620 480, 720 380, 825 390 C 890 395, 950 470, 990 510"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="text-foreground/20 dark:text-foreground/25"
          />
          <path
            d="M 500 220 C 500 280, 500 360, 500 430"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="text-foreground/15 dark:text-foreground/20"
          />
        </svg>
      )}

      {/* Dashed Line for MD Screen (2 Columns) */}
      {variant === "grid" && showDashedLine && (
        <svg
          className={cn(
            "absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:max-lg:block transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            animStep >= 2 ? "opacity-100" : "opacity-0",
          )}
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          viewBox="0 0 700 800"
        >
          <path
            d="M 40 80 C 180 80, 350 80, 520 80 C 640 80, 640 340, 520 340 C 350 340, 180 340, 180 600 C 180 600, 350 600, 520 600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="text-foreground/20 dark:text-foreground/25"
          />
        </svg>
      )}

      {variant === "roadmap" && showDashedLine && (
        <RoadmapConnectors animStep={animStep} duration={duration} />
      )}

      {/* Optional Section Title & Description */}
      {(title || description) && (
        <div className="relative z-10 mb-8 sm:mb-12 text-center max-w-xl mx-auto">
          {title && (
            <h3
              style={reveal(ready, 0, duration)}
              className={cn(
                "text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-serif",
                NO_MOTION,
              )}
            >
              {title}
            </h3>
          )}
          {description && (
            <p
              style={reveal(ready, 1, duration)}
              className={cn(
                "text-sm text-muted-foreground mt-2 leading-relaxed",
                NO_MOTION,
              )}
            >
              {description}
            </p>
          )}
        </div>
      )}

      {/* RESPONSIVE LAYOUT DISPATCHER */}
      {variant === "roadmap" ? (
        <RoadmapBoard
          items={activeItems}
          animStep={animStep}
          duration={duration}
          interactive={interactive}
          footerNote={footerNote}
        />
      ) : (
        <>
          {breakpoint === "lg" && (
            /* ========================================================================= */
            /* LG DEVICE: 3 Columns x 2 Rows (Staggered Center)                         */
            /* Sequence: 02 visible -> 01 emerges -> 03 emerges -> 04 -> 05 -> 06        */
            /* ========================================================================= */
            <div className="relative z-10 grid grid-cols-3 gap-8 lg:gap-10 w-full max-w-5xl mx-auto items-start">
              {/* Column 1: Items 01 & 04 */}
              <div className="flex flex-col gap-8 lg:gap-10">
                {/* Card 01: Emerges 1st from beneath Card 02 to the left */}
                {activeItems[0] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[0]}
                    interactive={interactive}
                    isSettled={animStep >= 1}
                    emergeStyle={{
                      transform:
                        animStep >= 1
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(calc(100% + 2rem), 3.5rem, 0) scale(0.92)",
                      opacity: animStep >= 1 ? 1 : 0,
                      pointerEvents: animStep >= 1 ? "auto" : "none",
                      zIndex: animStep >= 3 ? 25 : 15,
                    }}
                  />
                )}
                {/* Card 04: Emerges 3rd downwards from beneath Card 01 */}
                {activeItems[3] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[3]}
                    interactive={interactive}
                    isSettled={animStep >= 3}
                    emergeStyle={{
                      transform:
                        animStep >= 3
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2.5rem), 0) scale(0.92)",
                      opacity: animStep >= 3 ? 1 : 0,
                      pointerEvents: animStep >= 3 ? "auto" : "none",
                      zIndex: 10,
                    }}
                  />
                )}
              </div>

              {/* Column 2: Items 02 & 05 (Offset downwards for organic rhythm) */}
              <div className="flex flex-col gap-8 lg:gap-10 pt-14">
                {/* Card 02: Visible right from the start! */}
                {activeItems[1] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[1]}
                    interactive={interactive}
                    isSettled={true}
                    emergeStyle={{
                      transform: "translate3d(0, 0, 0) scale(1)",
                      opacity: 1,
                      zIndex: 30,
                    }}
                  />
                )}
                {/* Card 05: Emerges 4th downwards from beneath Card 02 */}
                {activeItems[4] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[4]}
                    interactive={interactive}
                    isSettled={animStep >= 4}
                    emergeStyle={{
                      transform:
                        animStep >= 4
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2.5rem), 0) scale(0.92)",
                      opacity: animStep >= 4 ? 1 : 0,
                      pointerEvents: animStep >= 4 ? "auto" : "none",
                      zIndex: 10,
                    }}
                  />
                )}
              </div>

              {/* Column 3: Items 03 & 06 */}
              <div className="flex flex-col gap-8 lg:gap-10">
                {/* Card 03: Emerges 2nd from beneath Card 02 to the right */}
                {activeItems[2] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[2]}
                    interactive={interactive}
                    isSettled={animStep >= 2}
                    emergeStyle={{
                      transform:
                        animStep >= 2
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(calc(-100% - 2rem), 3.5rem, 0) scale(0.92)",
                      opacity: animStep >= 2 ? 1 : 0,
                      pointerEvents: animStep >= 2 ? "auto" : "none",
                      zIndex: animStep >= 5 ? 25 : 15,
                    }}
                  />
                )}
                {/* Card 06: Emerges 5th downwards from beneath Card 03 */}
                {activeItems[5] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[5]}
                    interactive={interactive}
                    isSettled={animStep >= 5}
                    emergeStyle={{
                      transform:
                        animStep >= 5
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2.5rem), 0) scale(0.92)",
                      opacity: animStep >= 5 ? 1 : 0,
                      pointerEvents: animStep >= 5 ? "auto" : "none",
                      zIndex: 10,
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {breakpoint === "md" && (
            /* ========================================================================= */
            /* MD DEVICE: 2 Columns x 3 Rows                                             */
            /* Row 1: [1, 2] visible                                                     */
            /* Row 2: [3, 4] emerges from underneath [1, 2]                              */
            /* Row 3: [5, 6] emerges from underneath [3, 4]                              */
            /* ========================================================================= */
            <div className="relative z-10 grid grid-cols-2 gap-8 w-full max-w-4xl mx-auto items-start">
              {/* Column 1: Items 01, 03, 05 */}
              <div className="flex flex-col gap-8">
                {/* Card 01: Visible right from the start in Row 1 */}
                {activeItems[0] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[0]}
                    interactive={interactive}
                    isSettled={true}
                    emergeStyle={{
                      transform: "translate3d(0, 0, 0) scale(1)",
                      opacity: 1,
                      zIndex: 30,
                    }}
                  />
                )}
                {/* Card 03: Emerges downwards from beneath Card 01 in Row 2 */}
                {activeItems[2] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[2]}
                    interactive={interactive}
                    isSettled={animStep >= 1}
                    emergeStyle={{
                      transform:
                        animStep >= 1
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2rem), 0) scale(0.92)",
                      opacity: animStep >= 1 ? 1 : 0,
                      pointerEvents: animStep >= 1 ? "auto" : "none",
                      zIndex: animStep >= 2 ? 20 : 15,
                    }}
                  />
                )}
                {/* Card 05: Emerges downwards from beneath Card 03 in Row 3 */}
                {activeItems[4] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[4]}
                    interactive={interactive}
                    isSettled={animStep >= 2}
                    emergeStyle={{
                      transform:
                        animStep >= 2
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2rem), 0) scale(0.92)",
                      opacity: animStep >= 2 ? 1 : 0,
                      pointerEvents: animStep >= 2 ? "auto" : "none",
                      zIndex: 10,
                    }}
                  />
                )}
              </div>

              {/* Column 2: Items 02, 04, 06 */}
              <div className="flex flex-col gap-8">
                {/* Card 02: Visible right from the start in Row 1 */}
                {activeItems[1] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[1]}
                    interactive={interactive}
                    isSettled={true}
                    emergeStyle={{
                      transform: "translate3d(0, 0, 0) scale(1)",
                      opacity: 1,
                      zIndex: 30,
                    }}
                  />
                )}
                {/* Card 04: Emerges downwards from beneath Card 02 in Row 2 */}
                {activeItems[3] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[3]}
                    interactive={interactive}
                    isSettled={animStep >= 1}
                    emergeStyle={{
                      transform:
                        animStep >= 1
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2rem), 0) scale(0.92)",
                      opacity: animStep >= 1 ? 1 : 0,
                      pointerEvents: animStep >= 1 ? "auto" : "none",
                      zIndex: animStep >= 2 ? 20 : 15,
                    }}
                  />
                )}
                {/* Card 06: Emerges downwards from beneath Card 04 in Row 3 */}
                {activeItems[5] && (
                  <ToolkitCard
                    duration={duration}
                    item={activeItems[5]}
                    interactive={interactive}
                    isSettled={animStep >= 2}
                    emergeStyle={{
                      transform:
                        animStep >= 2
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, calc(-100% - 2rem), 0) scale(0.92)",
                      opacity: animStep >= 2 ? 1 : 0,
                      pointerEvents: animStep >= 2 ? "auto" : "none",
                      zIndex: 10,
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {breakpoint === "sm" && (
            /* ========================================================================= */
            /* SM DEVICE (Mobile): 1 Column x 6 Rows                                     */
            /* Sequence: 1 visible -> 2 from under 1 -> 3 from under 2 -> 4 -> 5 -> 6     */
            /* ========================================================================= */
            <div className="relative z-10 flex flex-col gap-6 w-full max-w-sm mx-auto items-stretch">
              {/* Card 01: Visible right from the start */}
              {activeItems[0] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[0]}
                  interactive={interactive}
                  isSettled={true}
                  emergeStyle={{
                    transform: "translate3d(0, 0, 0) scale(1)",
                    opacity: 1,
                    zIndex: 35,
                  }}
                />
              )}
              {/* Card 02: Emerges downwards from beneath Card 01 */}
              {activeItems[1] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[1]}
                  interactive={interactive}
                  isSettled={animStep >= 1}
                  emergeStyle={{
                    transform:
                      animStep >= 1
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, calc(-100% - 1.5rem), 0) scale(0.92)",
                    opacity: animStep >= 1 ? 1 : 0,
                    pointerEvents: animStep >= 1 ? "auto" : "none",
                    zIndex: animStep >= 2 ? 30 : 25,
                  }}
                />
              )}
              {/* Card 03: Emerges downwards from beneath Card 02 */}
              {activeItems[2] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[2]}
                  interactive={interactive}
                  isSettled={animStep >= 2}
                  emergeStyle={{
                    transform:
                      animStep >= 2
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, calc(-100% - 1.5rem), 0) scale(0.92)",
                    opacity: animStep >= 2 ? 1 : 0,
                    pointerEvents: animStep >= 2 ? "auto" : "none",
                    zIndex: animStep >= 3 ? 25 : 20,
                  }}
                />
              )}
              {/* Card 04: Emerges downwards from beneath Card 03 */}
              {activeItems[3] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[3]}
                  interactive={interactive}
                  isSettled={animStep >= 3}
                  emergeStyle={{
                    transform:
                      animStep >= 3
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, calc(-100% - 1.5rem), 0) scale(0.92)",
                    opacity: animStep >= 3 ? 1 : 0,
                    pointerEvents: animStep >= 3 ? "auto" : "none",
                    zIndex: animStep >= 4 ? 20 : 15,
                  }}
                />
              )}
              {/* Card 05: Emerges downwards from beneath Card 04 */}
              {activeItems[4] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[4]}
                  interactive={interactive}
                  isSettled={animStep >= 4}
                  emergeStyle={{
                    transform:
                      animStep >= 4
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, calc(-100% - 1.5rem), 0) scale(0.92)",
                    opacity: animStep >= 4 ? 1 : 0,
                    pointerEvents: animStep >= 4 ? "auto" : "none",
                    zIndex: animStep >= 5 ? 15 : 10,
                  }}
                />
              )}
              {/* Card 06: Emerges downwards from beneath Card 05 */}
              {activeItems[5] && (
                <ToolkitCard
                  duration={duration}
                  item={activeItems[5]}
                  interactive={interactive}
                  isSettled={animStep >= 5}
                  emergeStyle={{
                    transform:
                      animStep >= 5
                        ? "translate3d(0, 0, 0) scale(1)"
                        : "translate3d(0, calc(-100% - 1.5rem), 0) scale(0.92)",
                    opacity: animStep >= 5 ? 1 : 0,
                    pointerEvents: animStep >= 5 ? "auto" : "none",
                    zIndex: 5,
                  }}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ToolkitCard({
  item,
  interactive,
  isSettled,
  emergeStyle,
  duration = 1150,
}: {
  item: ToolkitItem;
  interactive?: boolean;
  isSettled?: boolean;
  emergeStyle?: React.CSSProperties;
  duration?: number;
}) {
  const accent = ACCENT_STYLES[item.accentColor] || ACCENT_STYLES.blue;
  const shown = usePostMount();
  const on = !!isSettled && shown;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        item.onClick?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.onClick?.();
        }
      }}
      style={{
        ...emergeStyle,
        transition: isSettled
          ? `transform 650ms ${SOFTDesignstoolkitblock}, translate 600ms ${SOFTDesignstoolkitblock}, scale 200ms ease, box-shadow 600ms ${SOFTDesignstoolkitblock}, opacity 400ms ease`
          : `transform ${duration}ms ${SOFTDesignstoolkitblock}, opacity ${Math.round(
              duration * 0.65,
            )}ms ease-out`,
      }}
      className={cn(
        "group relative rounded-[1.75rem] p-2.5 sm:p-3 will-change-transform text-left outline-none select-none",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]",
        NO_MOTION,
        accent.tint,
        interactive &&
          isSettled &&
          "cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-24px_rgb(0_0_0/0.28)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {/* 3D Pushpin: lands first, then the card content cascades in */}
      <div
        className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30"
        style={pinDrop(on, duration)}
      >
        <PushPin color={item.pinColor || accent.pin} />
      </div>

      {/* Inner card */}
      <div className="relative z-10 w-full rounded-[1.25rem] bg-card text-card-foreground p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_14px_-6px_rgba(0,0,0,0.16)] flex flex-col justify-between min-h-[180px] sm:min-h-[200px]">
        {/* Top Row: Number & Logo */}
        <div className="flex items-center justify-between gap-3">
          <span
            style={reveal(on, 0, duration, "x")}
            className={cn(
              "text-2xl sm:text-3xl font-extrabold tracking-tight font-sans leading-none",
              NO_MOTION,
              accent.numColor,
            )}
          >
            {item.number}
          </span>

          <div
            style={reveal(on, 1, duration, "x")}
            className={cn("shrink-0", NO_MOTION)}
          >
            <div
              className={cn(
                "w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none",
                item.logoBg || "bg-primary text-primary-foreground",
              )}
            >
              {item.icon}
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <div className="mt-4 flex-1">
          <h4
            style={reveal(on, 2, duration)}
            className={cn(
              "text-base sm:text-lg font-bold tracking-tight text-foreground font-sans",
              NO_MOTION,
            )}
          >
            {item.title}
          </h4>
          <p
            style={reveal(on, 3, duration)}
            className={cn(
              "text-xs sm:text-[13px] text-muted-foreground leading-relaxed mt-1.5",
              NO_MOTION,
            )}
          >
            {item.description}
          </p>
        </div>
      </div>
    </div>
  );
}

function JellyPushPin({
  accent = "orange",
  isHovered = false,
  className,
}: {
  accent?: string;
  isHovered?: boolean;
  className?: string;
}) {
  const pinId = useId();

  const configs: Record<
    string,
    {
      glow: string;
      domeGrad: [string, string, string];
      rimGrad: [string, string];
    }
  > = {
    orange: {
      glow: "rgba(249, 115, 22, 0.45)",
      domeGrad: ["#ffedd5", "#f97316", "#9a3412"],
      rimGrad: ["#ea580c", "#7c2d12"],
    },
    blue: {
      glow: "rgba(59, 130, 246, 0.45)",
      domeGrad: ["#dbeafe", "#3b82f6", "#1e40af"],
      rimGrad: ["#2563eb", "#172554"],
    },
    purple: {
      glow: "rgba(168, 85, 247, 0.45)",
      domeGrad: ["#f3e8ff", "#a855f7", "#6b21a8"],
      rimGrad: ["#9333ea", "#3b0764"],
    },
  };

  const c = configs[accent] || configs.orange;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center pointer-events-none select-none z-30",
        className,
      )}
    >
      {/* Ambient soft glow on the paper */}
      <div
        className="absolute w-12 h-12 rounded-full blur-md opacity-80 pointer-events-none"
        style={{ backgroundColor: c.glow }}
      />

      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "relative z-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isHovered ? "scale-110" : "scale-100",
        )}
      >
        <defs>
          <radialGradient
            id={`jelly-dome-${pinId}`}
            cx="32%"
            cy="30%"
            r="68%"
            fx="32%"
            fy="30%"
          >
            <stop offset="0%" stopColor={c.domeGrad[0]} stopOpacity="0.95" />
            <stop offset="35%" stopColor={c.domeGrad[1]} stopOpacity="0.9" />
            <stop offset="100%" stopColor={c.domeGrad[2]} stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id={`jelly-rim-${pinId}`} cx="50%" cy="50%" r="50%">
            <stop offset="65%" stopColor={c.rimGrad[0]} />
            <stop offset="100%" stopColor={c.rimGrad[1]} />
          </radialGradient>
        </defs>

        {/* Soft shadow under base */}
        <ellipse cx="17" cy="18.5" rx="10.5" ry="10.5" fill="rgba(0,0,0,0.22)" />

        {/* Outer flange ring */}
        <circle cx="17" cy="17" r="10.5" fill={`url(#jelly-rim-${pinId})`} />

        {/* Inner translucent dome */}
        <circle cx="17" cy="16.5" r="8.5" fill={`url(#jelly-dome-${pinId})`} />

        {/* Glossy top-left specular reflection */}
        <ellipse
          cx="14.5"
          cy="13.5"
          rx="3"
          ry="1.8"
          transform="rotate(-25 14.5 13.5)"
          fill="#ffffff"
          fillOpacity="0.9"
        />

        {/* Subtle rim highlight */}
        <ellipse
          cx="20"
          cy="19"
          rx="1.5"
          ry="0.8"
          transform="rotate(-20 20 19)"
          fill="#ffffff"
          fillOpacity="0.4"
        />
      </svg>
    </div>
  );
}

const ZERO_GLYPH =
  "M 20 6 C 11 7, 5 16, 6 25 C 7 33, 14 36, 20 34 C 26 32, 28 23, 27 15 C 26 9, 23 6, 19 6";

// Second digit of a handwritten "0N" number (the leading 0 is shared).
const DIGIT_GLYPHS: Record<string, string> = {
  "1": "M 37 17 C 40 15, 45 12, 48 9 L 48 35",
  "2": "M 36 15 C 37 10, 42 7, 47 9 C 52 11, 52 17, 47 22 L 37 34 L 54 34",
  "3": "M 37 12 C 40 8, 48 7, 50 12 C 52 17, 46 20, 42 20 C 47 21, 52 24, 51 29 C 50 34, 43 36, 38 34",
  "4": "M 47 8 L 36 24 L 54 24 M 47 8 L 47 35",
  "5": "M 50 9 L 39 9 L 38 21 C 41 18, 48 18, 51 22 C 54 26, 51 33, 46 35 C 41 36, 36 33, 36 29",
};

/** A hand-drawn "0N" that writes itself in when `drawn` turns true. */
function HandwrittenNumber({
  num,
  color,
  drawn = true,
  duration = 1150,
  className,
}: {
  num: string;
  color: string;
  drawn?: boolean;
  duration?: number;
  className?: string;
}) {
  const digit = num.length === 2 && num[0] === "0" ? DIGIT_GLYPHS[num[1]] : undefined;
  if (!digit) {
    return (
      <span className={cn("text-2xl font-bold italic", className)} style={{ color }}>
        {num}
      </span>
    );
  }

  const stroke = (delay: number): React.CSSProperties => ({
    strokeDashoffset: drawn ? 0 : 1,
    opacity: drawn ? 1 : 0,
    transition: `stroke-dashoffset ${Math.round(duration * 0.55)}ms ${SOFTDesignstoolkitblock} ${Math.round(
      duration * (0.16 + delay),
    )}ms, opacity 120ms linear ${Math.round(duration * (0.16 + delay))}ms`,
  });

  return (
    <svg
      viewBox="0 0 65 38"
      className={cn("w-14 h-8 select-none", className)}
      fill="none"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={ZERO_GLYPH}
        pathLength={1}
        strokeDasharray={1}
        style={stroke(0)}
        className={NO_MOTION}
      />
      <path
        d={digit}
        pathLength={1}
        strokeDasharray={1}
        style={stroke(0.12)}
        className={NO_MOTION}
      />
    </svg>
  );
}

const ROADMAP_PADS: Record<
  string,
  { padBg: string; color: string; pinAccent: "orange" | "blue" | "purple" }
> = {
  orange: {
    padBg: "bg-[#fef3ee] dark:bg-[#251712]",
    color: "#ff6a3d",
    pinAccent: "orange",
  },
  blue: {
    padBg: "bg-[#eef2ff] dark:bg-[#121c2d]",
    color: "#3b82f6",
    pinAccent: "blue",
  },
  purple: {
    padBg: "bg-[#f5eefc] dark:bg-[#211530]",
    color: "#9333ea",
    pinAccent: "purple",
  },
};

function RoadmapCard({
  item,
  tilt = 4,
  interactive = true,
  isSettled,
  emergeStyle,
  duration = 1150,
}: {
  item: ToolkitItem;
  /** Resting rotation in degrees. */
  tilt?: number;
  interactive?: boolean;
  isSettled?: boolean;
  emergeStyle?: React.CSSProperties;
  duration?: number;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const shown = usePostMount();
  const on = !!isSettled && shown;
  const config = ROADMAP_PADS[item.accentColor] || ROADMAP_PADS.orange;

  return (
    <div
      role="button"
      tabIndex={0}
      onMouseEnter={() => {
        if (interactive && isSettled) setIsHovered(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        item.onClick?.();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.onClick?.();
        }
      }}
      style={{
        ...emergeStyle,
        transform: isSettled
          ? isHovered
            ? "rotate(0deg) translate3d(0, -10px, 0)"
            : `rotate(${tilt}deg)`
          : emergeStyle?.transform,
        boxShadow: isHovered ? RAISED_SHADOW : SURFACE_SHADOW,
        transition: isSettled
          ? `transform 700ms ${SOFTDesignstoolkitblock}, box-shadow 700ms ${SOFTDesignstoolkitblock}, opacity 500ms ease, scale 200ms ease`
          : `transform ${duration}ms ${SOFTDesignstoolkitblock}, opacity ${Math.round(
              duration * 0.65,
            )}ms ease-out`,
        zIndex: isHovered ? 40 : 10,
      }}
      className={cn(
        "group relative rounded-[1.75rem] bg-card p-2.5 pb-3 sm:p-3 sm:pb-3.5",
        "will-change-transform text-left outline-none select-none w-full max-w-[310px] mx-auto",
        NO_MOTION,
        interactive &&
          isSettled &&
          "cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {/* 3D Jelly Pushpin pinned at top center */}
      <div
        className="absolute -top-4 left-1/2 -translate-x-1/2 z-30"
        style={pinDrop(on, duration)}
      >
        <JellyPushPin accent={config.pinAccent} isHovered={isHovered} />
      </div>

      {/* Inner pastel panel */}
      <div
        className={cn(
          "rounded-[1.25rem] p-5 pt-4 flex flex-col justify-start min-h-[195px] sm:min-h-[210px]",
          config.padBg,
        )}
      >
        {/* Handwritten number + icon */}
        <div className="mb-1.5 flex items-center justify-between">
          <HandwrittenNumber
            num={item.number}
            color={config.color}
            drawn={on}
            duration={duration}
          />
          {item.icon && (
            <div
              style={{ ...reveal(on, 1, duration, "x"), color: config.color }}
              className={cn(
                "size-9 rounded-full bg-card/70 shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center justify-center shrink-0",
                NO_MOTION,
              )}
            >
              {item.icon}
            </div>
          )}
        </div>

        {/* Title */}
        <h4
          style={reveal(on, 2, duration)}
          className={cn(
            "text-[17px] sm:text-[18px] font-bold text-foreground tracking-tight leading-snug",
            NO_MOTION,
          )}
        >
          {item.title}
        </h4>

        {/* Description */}
        <p
          style={reveal(on, 3, duration)}
          className={cn(
            "text-[11.5px] sm:text-[12px] text-muted-foreground leading-[1.55] mt-2",
            NO_MOTION,
          )}
        >
          {item.description}
        </p>
      </div>
    </div>
  );
}

function RoadmapFooter({
  note,
  on,
  duration,
  size,
}: {
  note?: FooterNote;
  on: boolean;
  duration: number;
  size: "sm" | "md";
}) {
  return (
    <div className="pt-4 flex flex-col items-center justify-center text-center select-none">
      <img
        src={
          note?.avatar ||
          "https://cdn.21st.dev/assets/mirror/27/2703b642ba33a2e06c12eb446fa2fd8709070f645c4cb77fd64a1549f01031c3.jpg"
        }
        alt="Design partner"
        width={size === "md" ? 40 : 36}
        height={size === "md" ? 40 : 36}
        decoding="async"
        style={reveal(on, 0, duration)}
        className={cn(
          "rounded-full object-cover ring-2 ring-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]",
          size === "md" ? "size-10" : "size-9",
          NO_MOTION,
        )}
      />
      <div
        style={reveal(on, 1, duration)}
        className={cn(
          "mt-2 text-xs sm:text-[13px] text-muted-foreground font-medium leading-tight",
          NO_MOTION,
        )}
      >
        {note?.text || (
          <>
            Your{" "}
            <span className="text-[#ea580c] font-semibold">
              {note?.highlightText || "all in one"}
            </span>
            <br />
            design partner.
          </>
        )}
      </div>
    </div>
  );
}

// Which column each roadmap card sits in, the animation step it emerges at,
// and its resting tilt. Even steps are the connector lines between them.
const ROADMAP_SLOTS = [
  { col: 0, step: 1, tilt: 4 },
  { col: 1, step: 3, tilt: 4 },
  { col: 0, step: 5, tilt: 4 },
  { col: 1, step: 7, tilt: -3.5 },
  { col: 0, step: 9, tilt: 3 },
] as const;

const ROADMAP_FOOTER_STEP = 11;

function emerge(on: boolean, x: string, scale = 0.92): React.CSSProperties {
  return {
    opacity: on ? 1 : 0,
    transform: on ? undefined : `translate3d(${x}, -1rem, 0) scale(${scale})`,
    pointerEvents: on ? "auto" : "none",
  };
}

function RoadmapBoard({
  items,
  animStep,
  duration,
  interactive,
  footerNote,
}: {
  items: ToolkitItem[];
  animStep: number;
  duration: number;
  interactive: boolean;
  footerNote?: FooterNote;
}) {
  const footerOn = animStep >= ROADMAP_FOOTER_STEP;

  const column = (col: 0 | 1) =>
    ROADMAP_SLOTS.map((slot, i) => {
      const item = items[i];
      if (!item || slot.col !== col) return null;
      const settled = animStep >= slot.step;
      return (
        <RoadmapCard
          key={item.id ?? i}
          item={item}
          tilt={slot.tilt}
          interactive={interactive}
          isSettled={settled}
          duration={duration}
          emergeStyle={emerge(settled, col === 0 ? "-2rem" : "2rem")}
        />
      );
    });

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto">
      {/* Desktop & tablet: two staggered columns */}
      <div className="hidden sm:grid grid-cols-2 gap-x-12 md:gap-x-16 gap-y-12 items-start">
        <div className="flex flex-col gap-16 md:gap-20">{column(0)}</div>
        <div className="flex flex-col gap-16 md:gap-20 pt-28 md:pt-32">
          {column(1)}
          <RoadmapFooter
            note={footerNote}
            on={footerOn}
            duration={duration}
            size="md"
          />
        </div>
      </div>

      {/* Mobile: single column */}
      <div className="sm:hidden flex flex-col gap-10 w-full max-w-xs mx-auto">
        {items.map((item, idx) => {
          const settled = animStep >= idx * 2 + 1;
          return (
            <RoadmapCard
              key={item.id ?? idx}
              item={item}
              tilt={idx % 2 === 0 ? 3 : -3}
              interactive={interactive}
              isSettled={settled}
              duration={duration}
              emergeStyle={emerge(settled, "0px", 0.95)}
            />
          );
        })}
        <RoadmapFooter
          note={footerNote}
          on={footerOn}
          duration={duration}
          size="sm"
        />
      </div>
    </div>
  );
}

// Connector segments, drawn in order as each card lands. `step` is the
// animation step at which the segment starts drawing; `mobile` is its
// [from, to] on the straight vertical connector.
const ROADMAP_SEGMENTS = [
  { d: "M 200 140 C 380 140, 440 290, 600 290", step: 2, mobile: [110, 370] },
  { d: "M 600 290 C 440 290, 380 480, 200 480", step: 4, mobile: [370, 630] },
  { d: "M 200 480 C 380 480, 440 660, 600 660", step: 6, mobile: [630, 890] },
  { d: "M 600 660 C 440 660, 380 850, 200 850", step: 8, mobile: [890, 1150] },
  { d: "M 200 850 C 270 980, 400 1030, 495 1030", step: 10, mobile: [1150, 1310] },
] as const;

function RoadmapConnectors({
  animStep,
  duration,
}: {
  animStep: number;
  duration: number;
}) {
  const id = useId().replace(/:/g, "-");
  const drawMs = Math.round(650 * (duration / 1150));
  const last = ROADMAP_SEGMENTS.length - 1;
  const lastStep = ROADMAP_SEGMENTS[last].step;
  const arrowStyle: React.CSSProperties = {
    transitionDelay:
      animStep >= lastStep ? `${Math.round(580 * (duration / 1150))}ms` : "0ms",
  };
  const maskDraw = (step: number): React.SVGProps<SVGPathElement> => ({
    pathLength: 100,
    strokeDasharray: 100,
    strokeDashoffset: animStep >= step ? 0 : 100,
    style: { transition: `stroke-dashoffset ${drawMs}ms ${SOFTDesignstoolkitblock}` },
    className: NO_MOTION,
  });
  const dash = "text-foreground/25";
  const arrow = cn(
    "text-foreground/45 transition-opacity duration-300 motion-reduce:transition-none",
    animStep >= lastStep ? "opacity-100" : "opacity-0",
  );

  return (
    <>
      {/* Desktop & tablet: curved connector through the card centres */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden sm:block"
        viewBox="0 0 800 1200"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          {ROADMAP_SEGMENTS.map((seg, i) => (
            <mask key={i} id={`mask-seg-${i}-${id}`}>
              <path
                d={seg.d}
                fill="none"
                stroke="white"
                strokeWidth="20"
                {...maskDraw(seg.step)}
              />
            </mask>
          ))}
        </defs>

        {ROADMAP_SEGMENTS.map((seg, i) => (
          <path
            key={i}
            d={seg.d}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
            className={dash}
            mask={`url(#mask-seg-${i}-${id})`}
          />
        ))}

        <polygon
          points="490,1024 502,1030 490,1036"
          fill="currentColor"
          className={arrow}
          style={arrowStyle}
        />
      </svg>

      {/* Mobile: straight vertical connector */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0 sm:hidden"
        viewBox="0 0 100 1450"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          {ROADMAP_SEGMENTS.map((seg, i) => (
            <mask key={i} id={`m-mask-seg-${i}-${id}`}>
              <path
                d={`M 50 ${seg.mobile[0]} L 50 ${seg.mobile[1]}`}
                fill="none"
                stroke="white"
                strokeWidth="30"
                {...maskDraw(seg.step)}
              />
            </mask>
          ))}
        </defs>

        {ROADMAP_SEGMENTS.map((seg, i) => (
          <path
            key={i}
            d={`M 50 ${seg.mobile[0]} L 50 ${seg.mobile[1]}`}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            className={dash}
            mask={`url(#m-mask-seg-${i}-${id})`}
          />
        ))}

        <polygon
          points="47,1308 50,1316 53,1308"
          fill="currentColor"
          className={arrow}
          style={arrowStyle}
        />
      </svg>
    </>
  );
}
