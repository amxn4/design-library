"use client"

import React, { useEffect, useRef, useState, type CSSProperties, useCallback, useLayoutEffect, useSyncExternalStore, type FocusEvent, type PointerEvent, type RefObject, createElement, forwardRef, type ComponentType, type SVGProps } from "react"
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

const SOFTAnimatedIcons = "cubic-bezier(0.22, 1, 0.36, 1)";

const move = (x: string, y = "0") => `translate(${x}, ${y})`;

type Preset = {
  frames: Keyframe[];
  duration: number;
  /** Draw each shape in with a stroke instead of moving the whole icon. */
  draw?: boolean;
};

const PRESETSAnimatedIcons = {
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

export type IconPreset = keyof typeof PRESETSAnimatedIcons;

/** What an icon animates with: the control around it, else the icon itself. */
const HOST =
  'button, a, label, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [data-icon-host]';

const play = (svg: SVGSVGElement, preset: Preset) => {
  if (!preset.frames.length || prefersReducedMotion() || typeof svg.animate !== "function") return;
  if (svg.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return;
  if (preset.draw) {
    Array.from(svg.children).forEach((shape, i) =>
      shape.animate(preset.frames, { duration: preset.duration, delay: i * 90, easing: SOFTAnimatedIcons, fill: "backwards" }),
    );
    return;
  }
  svg.animate(preset.frames, { duration: preset.duration, easing: SOFTAnimatedIcons });
};

function defineIcon(name: string, presetName: IconPreset, nodes: IconNode): IconComponent {
  const preset: Preset = PRESETSAnimatedIcons[presetName];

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

// ============================================================================
// CLASSIFIED SECURITY CREST SEAL SVG
// ============================================================================
export function ClassifiedSeal({
  className,
  style,
  size = 260,
  strokeWidth = 1.3,
}: {
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={style}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g transform="translate(100, 100)">
        <circle
          r={86}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray="4 6"
          className="opacity-40"
        />
        <circle
          r={78}
          stroke="currentColor"
          strokeWidth={strokeWidth * 0.8}
          className="opacity-55"
        />
        <line x1="-92" y1="0" x2="-80" y2="0" stroke="currentColor" strokeWidth={strokeWidth} className="opacity-70" />
        <line x1="80" y1="0" x2="92" y2="0" stroke="currentColor" strokeWidth={strokeWidth} className="opacity-70" />
        <line x1="0" y1="-92" x2="0" y2="-80" stroke="currentColor" strokeWidth={strokeWidth} className="opacity-70" />
        <line x1="0" y1="80" x2="0" y2="92" stroke="currentColor" strokeWidth={strokeWidth} className="opacity-70" />
        <polygon
          points="0,-64 45,-45 64,0 45,45 0,64 -45,45 -64,0 -45,-45"
          stroke="currentColor"
          strokeWidth={strokeWidth * 0.85}
          className="opacity-35"
        />
        <circle
          r={48}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="opacity-65"
        />
        <circle cx="0" cy="-56" r={1.8} fill="currentColor" className="opacity-60" />
        <circle cx="56" cy="0" r={1.8} fill="currentColor" className="opacity-60" />
        <circle cx="0" cy="56" r={1.8} fill="currentColor" className="opacity-60" />
        <circle cx="-56" cy="0" r={1.8} fill="currentColor" className="opacity-60" />
        <path
          d="M 0 -26 L 20 -16 V 3 C 20 16 11 26 0 30 C -11 26 -20 16 -20 3 V -16 Z"
          stroke="currentColor"
          strokeWidth={strokeWidth * 1.3}
          strokeLinejoin="round"
          className="opacity-85"
        />
        <circle
          cx="0"
          cy="-2"
          r="4.5"
          stroke="currentColor"
          strokeWidth={strokeWidth * 1.1}
          className="opacity-90"
        />
        <path
          d="M -2 1.5 L -3.5 13 H 3.5 L 2 1.5 Z"
          fill="currentColor"
          className="opacity-80"
        />
      </g>
    </svg>
  );
}

export const OrbitalSpirograph = ClassifiedSeal;

// ============================================================================
// HYPERBOLT EXPRESS BULLET TRAIN LOGO & WATERMARK SVGS
// ============================================================================
export function HyperboltTrainLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 56"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("select-none pointer-events-none", className)}
    >
      {/* 5 Aerodynamic Speed Streak Fins */}
      <path d="M 0 32 L 62 32 L 65 28 L 5 28 Z" opacity="0.95" />
      <path d="M 10 24 L 68 24 L 71 20 L 15 20 Z" opacity="0.95" />
      <path d="M 22 16 L 76 16 L 79 12 L 28 12 Z" opacity="0.95" />
      <path d="M 38 8 L 84 8 L 87 4 L 44 4 Z" opacity="0.95" />
      <path d="M 54 2 L 92 2 L 94 0 L 58 0 Z" opacity="0.95" />

      {/* Main Bullet Locomotive Body */}
      <path
        d="M 65 32 L 115 32 C 128 32, 138 28, 144 22 C 147 19, 149 14, 145 11 C 137 3, 118 0, 92 0 L 58 0 L 65 32 Z"
      />

      {/* Cockpit Windshield */}
      <path
        d="M 120 14 C 130 14, 136 18, 138 20 C 133 22, 126 22, 120 22 Z"
        className="fill-background"
      />

      {/* Wheel Tracks & Undercarriage */}
      <rect x="72" y="34" width="7" height="2" rx="1" />
      <rect x="88" y="34" width="7" height="2" rx="1" />
      <rect x="106" y="34" width="7" height="2" rx="1" />
      <line x1="60" y1="38" x2="132" y2="38" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function TrainWatermark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 56"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <path d="M 0 32 L 62 32 L 65 28 L 5 28 Z" />
      <path d="M 10 24 L 68 24 L 71 20 L 15 20 Z" />
      <path d="M 22 16 L 76 16 L 79 12 L 28 12 Z" />
      <path d="M 38 8 L 84 8 L 87 4 L 44 4 Z" />
      <path d="M 65 32 L 115 32 C 128 32, 138 28, 144 22 C 147 19, 149 14, 145 11 C 137 3, 118 0, 92 0 L 58 0 L 65 32 Z" />
    </svg>
  );
}

export function HyperboltSleeveSeal({
  className,
  style,
  size = 240,
}: {
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={style}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g transform="translate(100, 100)">
        {/* Outer Dotted Speed Orbit */}
        <circle r="86" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 6" className="opacity-40" />
        <circle r="78" stroke="currentColor" strokeWidth="1" className="opacity-50" />

        {/* Speed Rays */}
        <line x1="-92" y1="0" x2="-80" y2="0" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="80" y1="0" x2="92" y2="0" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="0" y1="-92" x2="0" y2="-80" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="0" y1="80" x2="0" y2="92" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />

        {/* Center Bullet Train Silhouette */}
        <g transform="translate(-40, -14) scale(0.55)">
          <path d="M 0 32 L 62 32 L 65 28 L 5 28 Z" fill="currentColor" opacity="0.9" />
          <path d="M 10 24 L 68 24 L 71 20 L 15 20 Z" fill="currentColor" opacity="0.9" />
          <path d="M 22 16 L 76 16 L 79 12 L 28 12 Z" fill="currentColor" opacity="0.9" />
          <path d="M 38 8 L 84 8 L 87 4 L 44 4 Z" fill="currentColor" opacity="0.9" />
          <path d="M 65 32 L 115 32 C 128 32, 138 28, 144 22 C 147 19, 149 14, 145 11 C 137 3, 118 0, 92 0 L 58 0 L 65 32 Z" fill="currentColor" />
          <circle cx="125" cy="18" r="3" className="fill-background" />
          <rect x="72" y="34" width="7" height="2" rx="1" fill="currentColor" />
          <rect x="88" y="34" width="7" height="2" rx="1" fill="currentColor" />
          <rect x="106" y="34" width="7" height="2" rx="1" fill="currentColor" />
          <line x1="60" y1="38" x2="132" y2="38" stroke="currentColor" strokeWidth="2" />
        </g>

        {/* Outer Circular Train Track Markers */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <circle
            key={i}
            cx={70 * Math.cos((angle * Math.PI) / 180)}
            cy={70 * Math.sin((angle * Math.PI) / 180)}
            r={1.8}
            fill="currentColor"
            className="opacity-60"
          />
        ))}
      </g>
    </svg>
  );
}

// ============================================================================
// CYBER NEXUS SMARTCARD SEAL & CIRCUIT WATERMARK SVGS
// ============================================================================
export function CyberNexusSeal({
  className,
  style,
  size = 240,
}: {
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={style}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g transform="translate(100, 100)">
        {/* Outer Hexagon Tech Boundary */}
        <polygon
          points="0,-88 76,-44 76,44 0,88 -76,44 -76,-44"
          stroke="currentColor"
          strokeWidth="1.2"
          className="opacity-40"
        />
        {/* Outer Circular Degree Marks & Rings */}
        <circle r="78" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" className="opacity-50" />
        <circle r="68" stroke="currentColor" strokeWidth="1.4" className="opacity-70" />
        <circle r="52" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 4" className="opacity-40" />

        {/* Diagonal Corner Nodes */}
        <circle cx="-55" cy="-55" r="2.5" fill="currentColor" className="opacity-80" />
        <circle cx="55" cy="-55" r="2.5" fill="currentColor" className="opacity-80" />
        <circle cx="55" cy="55" r="2.5" fill="currentColor" className="opacity-80" />
        <circle cx="-55" cy="55" r="2.5" fill="currentColor" className="opacity-80" />
        <line x1="-55" y1="-55" x2="-40" y2="-40" stroke="currentColor" strokeWidth="1.2" className="opacity-60" />
        <line x1="55" y1="-55" x2="40" y2="-40" stroke="currentColor" strokeWidth="1.2" className="opacity-60" />
        <line x1="55" y1="55" x2="40" y2="40" stroke="currentColor" strokeWidth="1.2" className="opacity-60" />
        <line x1="-55" y1="55" x2="-40" y2="40" stroke="currentColor" strokeWidth="1.2" className="opacity-60" />

        {/* Center Hexagonal Microprocessor Core */}
        <polygon
          points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="currentColor"
          fillOpacity="0.08"
          className="opacity-90"
        />
        {/* Fingerprint / Biometric Waves inside center */}
        <path d="M -12 -6 A 14 14 0 0 1 12 -6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="opacity-80" />
        <path d="M -8 2 A 9 9 0 0 1 8 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="opacity-90" />
        <circle cx="0" cy="10" r="2" fill="currentColor" className="opacity-95" />

        {/* Telemetry Perimeter Text */}
        <text x="0" y="-72" textAnchor="middle" fill="currentColor" fontSize="5.5" fontWeight="bold" letterSpacing="1.5" className="opacity-80 font-mono">NFC • FIDO2 • 13.56 MHz</text>
        <text x="0" y="80" textAnchor="middle" fill="currentColor" fontSize="5" fontWeight="bold" letterSpacing="1.8" className="opacity-80 font-mono">SECURE VAULT // 09</text>
      </g>
    </svg>
  );
}

export const BiometricIrisSeal = CyberNexusSeal;
export const LuxuryDiamondCrownSeal = CyberNexusSeal;

export function SmartChipGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("select-none pointer-events-none", className)}
    >
      {/* Golden Metallic Chip Body */}
      <rect x="1" y="1" width="70" height="54" rx="7" className="fill-amber-400/90 dark:fill-amber-500/80 stroke-amber-600/80 dark:stroke-amber-400/70" strokeWidth="1.5" />
      {/* Contact Pads Geometry */}
      <rect x="23" y="1" width="26" height="54" className="stroke-amber-700/60 dark:stroke-amber-900/60" strokeWidth="1.2" fill="none" />
      <line x1="1" y1="20" x2="71" y2="20" className="stroke-amber-700/60 dark:stroke-amber-900/60" strokeWidth="1.2" />
      <line x1="1" y1="36" x2="71" y2="36" className="stroke-amber-700/60 dark:stroke-amber-900/60" strokeWidth="1.2" />
      <circle cx="36" cy="28" r="7" className="fill-amber-500 dark:fill-amber-600 stroke-amber-700/70" strokeWidth="1.2" />
      <path d="M 23 28 H 1 M 49 28 H 71" className="stroke-amber-700/60 dark:stroke-amber-900/60" strokeWidth="1.2" />
    </svg>
  );
}

export function NfcContactlessGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("select-none pointer-events-none", className)}
    >
      <path d="M 9 23 A 14 14 0 0 1 9 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
      <path d="M 14 20 A 9 9 0 0 1 14 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <path d="M 19 18 A 5 5 0 0 1 19 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.95" />
    </svg>
  );
}

export function CyberCircuitWatermark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g stroke="currentColor" strokeWidth="1" opacity="0.25">
        <path d="M 10 30 H 45 L 60 45 H 110 L 125 30 H 190" />
        <path d="M 10 80 H 70 L 85 65 H 140 L 155 80 H 190" />
        <path d="M 50 10 V 35 L 65 50 V 90 L 75 100 V 110" />
        <path d="M 150 10 V 35 L 135 50 V 90 L 125 100 V 110" />
        <circle cx="45" cy="30" r="2" fill="currentColor" />
        <circle cx="125" cy="30" r="2" fill="currentColor" />
        <circle cx="70" cy="80" r="2" fill="currentColor" />
        <circle cx="155" cy="80" r="2" fill="currentColor" />
        <rect x="90" y="48" width="20" height="24" rx="2" strokeWidth="1" />
      </g>
    </svg>
  );
}

export const ArtDecoWatermark = CyberCircuitWatermark;

// ============================================================================
// AVIATION BOARDING PASS & RADAR SEAL SVGS
// ============================================================================
export function AviationRadarSeal({
  className,
  style,
  size = 240,
}: {
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={style}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g transform="translate(100, 100)">
        {/* Outer Degree Marks & Radar Rings */}
        <circle r="88" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 5" className="opacity-40" />
        <circle r="80" stroke="currentColor" strokeWidth="1.4" className="opacity-55" />
        <circle r="60" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 4" className="opacity-35" />
        <circle r="40" stroke="currentColor" strokeWidth="0.8" className="opacity-45" />

        {/* Compass Crosshairs */}
        <line x1="-94" y1="0" x2="-76" y2="0" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="76" y1="0" x2="94" y2="0" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="0" y1="-94" x2="0" y2="-76" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />
        <line x1="0" y1="76" x2="0" y2="94" stroke="currentColor" strokeWidth="1.5" className="opacity-70" />

        {/* Compass Cardinal Points */}
        <text x="0" y="-83" textAnchor="middle" fill="currentColor" fontSize="6.5" fontWeight="bold" className="opacity-80 font-mono">N</text>
        <text x="85" y="2.5" textAnchor="middle" fill="currentColor" fontSize="6.5" fontWeight="bold" className="opacity-80 font-mono">E</text>
        <text x="0" y="89" textAnchor="middle" fill="currentColor" fontSize="6.5" fontWeight="bold" className="opacity-80 font-mono">S</text>
        <text x="-85" y="2.5" textAnchor="middle" fill="currentColor" fontSize="6.5" fontWeight="bold" className="opacity-80 font-mono">W</text>

        {/* Flight Trajectory Orbit Arcs */}
        <ellipse rx="74" ry="28" stroke="currentColor" strokeWidth="1" transform="rotate(-25)" className="opacity-30" />
        <ellipse rx="74" ry="28" stroke="currentColor" strokeWidth="1" transform="rotate(25)" className="opacity-30" />

        {/* Center Jet Airplane Silhouette */}
        <g transform="translate(0, -1) scale(0.9)">
          <path
            d="M 0 -28 L 3 -18 L 24 2 L 24 7 L 4 2 L 3 16 L 10 22 L 10 26 L 0 23 L -10 26 L -10 22 L -3 16 L -4 2 L -24 7 L -24 2 L -3 -18 Z"
            fill="currentColor"
            className="opacity-90"
          />
        </g>

        {/* Waypoint Markers */}
        {[30, 60, 120, 150, 210, 240, 300, 330].map((angle, i) => (
          <circle
            key={i}
            cx={70 * Math.cos((angle * Math.PI) / 180)}
            cy={70 * Math.sin((angle * Math.PI) / 180)}
            r={1.5}
            fill="currentColor"
            className="opacity-60"
          />
        ))}
      </g>
    </svg>
  );
}

export function FlightWingsLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 56"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("select-none pointer-events-none", className)}
    >
      {/* Left Wing Feathers */}
      <path d="M 70 28 L 10 18 L 8 22 L 68 32 Z" opacity="0.85" />
      <path d="M 70 24 L 20 12 L 18 16 L 68 28 Z" opacity="0.9" />
      <path d="M 70 20 L 32 6 L 30 10 L 68 24 Z" opacity="0.95" />
      <path d="M 70 16 L 46 2 L 44 5 L 68 20 Z" opacity="1" />

      {/* Right Wing Feathers */}
      <path d="M 90 28 L 150 18 L 152 22 L 92 32 Z" opacity="0.85" />
      <path d="M 90 24 L 140 12 L 142 16 L 92 28 Z" opacity="0.9" />
      <path d="M 90 20 L 128 6 L 130 10 L 92 24 Z" opacity="0.95" />
      <path d="M 90 16 L 114 2 L 116 5 L 92 20 Z" opacity="1" />

      {/* Center Jet Emblem */}
      <circle cx="80" cy="24" r="14" className="fill-current" />
      <circle cx="80" cy="24" r="11" className="fill-background" />
      <path
        d="M 80 16 L 82 21 L 89 25 L 89 27 L 82 25 L 81 30 L 84 32 L 84 34 L 80 33 L 76 34 L 76 32 L 79 30 L 78 25 L 71 27 L 71 25 L 78 21 Z"
        className="fill-current"
      />
      {/* Stars on bottom */}
      <circle cx="73" cy="44" r="1.5" opacity="0.75" />
      <circle cx="80" cy="46" r="2" opacity="0.95" />
      <circle cx="87" cy="44" r="1.5" opacity="0.75" />
    </svg>
  );
}

export function AirplaneWatermark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 56"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <g transform="translate(80, 28) scale(1.15)">
        <path
          d="M 0 -24 L 3 -14 L 28 2 L 28 6 L 4 2 L 3 14 L 10 19 L 10 22 L 0 20 L -10 22 L -10 19 L -3 14 L -4 2 L -28 6 L -28 2 L -3 -14 Z"
          opacity="0.9"
        />
      </g>
    </svg>
  );
}

// ============================================================================
// TYPES
// ============================================================================
export type EnvelopeInteractionMode = "auto-flip" | "step-flip";
export type SecureEnvelopeInteractionMode = EnvelopeInteractionMode;

export interface EnvelopeMetric {
  label: string;
  value: string;
}
export type CouponMetric = EnvelopeMetric;

type Design =
  | "classified"
  | "confidential-folder"
  | "smart-card"
  | "train-ticket"
  | "boarding-pass";

/** How much accent tints the sleeve: the front flap and the back plate, in percent. */
export interface EnvelopeSleeveTint {
  flap: number;
  plate: number;
}

export interface EnvelopeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color" | "children"> {
  /** `EnvelopeSleeve` and `EnvelopeCard`, in any order. */
  children: React.ReactNode;
  /** Accent: a preset name (`emerald`, `indigo`, `rose`, `lavender`, `zinc`) or any CSS colour. Defaults to the theme primary. */
  color?: string;
  /** Colour of filled card faces (`tone="fill"`). Defaults to `color`. */
  fill?: string;
  /** How strongly the accent tints the sleeve. Defaults to `{ flap: 8, plate: 16 }`. */
  sleeveTint?: EnvelopeSleeveTint;
  /** `step-flip`: open, flip and close take one click each. `auto-flip`: open and flip on the first click. */
  interactionMode?: EnvelopeInteractionMode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Pixels the card shows past the sleeve edge at rest. Capped at 14% of the sleeve width. */
  initialPeek?: number;
  /** Pixels it slides out on hover. Capped at 30% of the sleeve width. */
  hoverPeek?: number;
  /** `adaptive` follows the theme; `ivory` is warm cardstock in both modes. */
  cardVariant?: "adaptive" | "ivory";
  /** Accessible name; the caption ("Tap to open") is appended. */
  label?: string;
  sleeveClassName?: string;
}

// ============================================================================
// LOOKUP TABLES: motion, colour, sample copy
// ============================================================================
const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

const SHADOW = {
  surface: "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)]",
  tray: "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]",
  raised: "shadow-[0_24px_48px_-24px_rgb(0_0_0/0.28)]",
};

const WELL = "bg-[#F7F7F6] dark:bg-background/50";

/** Warm cardstock in both modes: the faces read these tokens. */
const IVORY =
  "[--card:#FBF8F1] [--foreground:#1c1917] [--muted-foreground:#78716c] [--background:#EFE9DA] [--border:#E4DCCB]";

const FILL: React.CSSProperties = {
  background:
    "linear-gradient(155deg, var(--se-fill), color-mix(in oklab, var(--se-fill) 74%, black))",
};

const DARK_FILL: React.CSSProperties = {
  background:
    "linear-gradient(160deg, color-mix(in oklab, var(--se-accent) 26%, oklch(0.24 0 0)), oklch(0.15 0 0))",
};

/** Face surfaces: paper follows the theme, fill takes the accent, dark is the smart-card black. */
const FACE_TONES = {
  paper: { className: "bg-card text-foreground", style: undefined },
  fill: { className: "text-white", style: FILL },
  dark: { className: "text-white", style: DARK_FILL },
} satisfies Record<string, { className: string; style?: React.CSSProperties }>;

export type EnvelopeTone = keyof typeof FACE_TONES;

/** The emblem on every sleeve: a seal in the sleeve ink. */
const SEAL = "size-[11em] text-[var(--se-ink)] opacity-50";

// Sample copy per design. The keys are the field props of that design's component.
const DEFAULTS = {
  classified: {
    sleeveTitle: "Designed to endure",
    sleeveSubtitle: "Crafted for those who value timeless clarity.",
    frontBadge: "Special offer",
    frontSerial: "VOUCHER // 2026-X",
    frontTitle: "Exclusive Access",
    frontSubtitle: "Limited edition membership and premium reward voucher.",
    frontStamp: "VERIFIED",
    stampSuffix: "// VIP PASS",
    barcodeText: "COUPON // APEX-07-CORE",
    clearanceLevel: "Reward status: active",
    cardCategory: "Coupon voucher",
    cardDate: "VALID // 2026",
    cardTitle: "The Art of Craft",
    cardSubtitle: "Foundational reward tier for premium members.",
    statement:
      "Redeem this exclusive voucher across any tier. Every detail is crafted with perfection to bring maximum value to your workflow.",
    highlightQuote: "Unlock 50% off on all annual pro plans.",
    authorText: "Pro membership",
  },
  "confidential-folder": {
    sleeveTitle: "Confidential Folder",
    sleeveSubtitle: "Restricted access · Authorized personnel only",
    idNumber: "ID · 0042",
    tagline: "STAY\nHUNGRY",
    subTagline: "STAY FOOLISH · CLASSIFIED",
    stampBadge: "CONFIDENTIAL",
    dossierNumber: "DOSSIER // SEC-0042",
    cardTitle: "The Crazy Ones",
    cardSubtitle: "Crafted for individuals who challenge the status quo and think differently.",
    statement:
      "Here's to the crazy ones. The misfits. The rebels. The troublemakers. The round pegs in the square holes. The ones who see things differently.",
    barcodeText: "0042-STAY-HUNGRY-ALPHA",
  },
  "smart-card": {
    sleeveTitle: "Quantum Key Vault",
    sleeveSubtitle: "Biometric smartcard & encrypted NFC protocol",
    holderName: "Dr. Kaelen Vance",
    roleTitle: "CHIEF ARCHITECT",
    department: "QUANTUM PROTOCOL LABS",
    authLevel: "LEVEL 09 // OMNI",
    accessId: "SEC-8940-QUANTUM",
    expiryDate: "10/2030",
    chipSerial: "RFID // 13.56 MHz",
    securityKey: "KEY-892-ALPHA",
    hashSignature: "SHA-512 : 9f8a42e7b9104c8f2a6e...c27e80",
  },
  "train-ticket": {
    sleeveTitle: "Hyperbolt Express",
    sleeveSubtitle: "High-speed European rail transit pass.",
    ticketTitle: "TRAIN ONLINE TICKET",
    passengerName: "Barbara M. Sandoval",
    routeText: "ZÜRICH HB - PARIS-EST",
    date: "25/11/2024",
    departureTime: "06.30",
    seatNumber: "18A",
    trainNumber: "6",
    trainCompany: "HYPERBOLT EXPRESS",
    slogan: "UNLEASH THE POWER OF SPEED WITH HYPERBOLT EXPRESS",
    barcodeNumber: "0 734664 235788",
    websiteUrl: "HYPERBOLTEXPRESS.COM",
  },
  "boarding-pass": {
    sleeveTitle: "Boarding Pass Wallet",
    sleeveSubtitle: "First class priority boarding · Gate G-14",
    ticketTitle: "AIRLINE BOARDING PASS",
    passengerName: "Alexander V. Wright",
    flightRoute: "JFK ➔ LHR",
    origin: "",
    destination: "",
    date: "25/11/2024",
    boardingTime: "10:45 AM",
    seatNumber: "02K",
    flightNumber: "SA-892",
    gate: "G-14",
    cabinClass: "First class",
    airlineCompany: "SKYLINE AIRWAYS",
    slogan: "THE ART OF LUXURY SKY TRAVEL • WORLDWIDE ALLIANCE",
    barcodeNumber: "0 734664 235788",
    websiteUrl: "SKYLINEAIRWAYS.COM",
    eticketNumber: "E-TICKET 0 734664 235788",
  },
} as const satisfies Record<Design, Record<string, string>>;

const DEFAULT_METRICS: Record<Design, EnvelopeMetric[]> = {
  classified: [
    { label: "Discount", value: "50% off" },
    { label: "Tier", value: "VIP Elite" },
    { label: "Status", value: "Active" },
  ],
  "confidential-folder": [
    { label: "Clearance", value: "OMEGA-4" },
    { label: "Status", value: "Active" },
    { label: "Encryption", value: "AES-256" },
  ],
  "smart-card": [
    { label: "Encryption", value: "AES-256" },
    { label: "Protocol", value: "FIDO2 / NFC" },
    { label: "Access", value: "Global" },
  ],
  "train-ticket": [],
  "boarding-pass": [
    { label: "Lounge", value: "T4 access" },
    { label: "Tier", value: "Platinum" },
    { label: "Baggage", value: "3 pcs" },
  ],
};

// ============================================================================
// MOTION: one stage per resting or moving position of the card
// ============================================================================
export type EnvelopeStage = "inside" | "out-under" | "front" | "back" | "out-top" | "in-under";
type Stage = EnvelopeStage;

/** x is a share of the card's own width; the card is centred on the sleeve at 0. */
const CARD_REST = "9.5%";
const STAGES: Record<
  Stage,
  { out?: boolean; top?: boolean; flip?: boolean; ms: number; ease: string }
> = {
  inside: { ms: 600, ease: SOFT },
  "out-under": { out: true, ms: 380, ease: "cubic-bezier(0.25, 1, 0.5, 1)" },
  front: { top: true, ms: 520, ease: SOFT },
  back: { top: true, flip: true, ms: 580, ease: "cubic-bezier(0.4, 0, 0.2, 1)" },
  "out-top": { out: true, ms: 380, ease: "cubic-bezier(0.25, 1, 0.5, 1)" },
  "in-under": { ms: 450, ease: SOFT },
};

type Step = [stage: Stage, wait: number];

const OPEN_STEPS: Step[] = [
  ["out-under", 380],
  ["front", 520],
];
const FLIP_STEPS: Step[] = [["back", 580]];
const CLOSE_FROM_BACK: Step[] = [
  ["front", 540],
  ["out-top", 380],
  ["in-under", 450],
  ["inside", 0],
];
const CLOSE_FROM_FRONT: Step[] = [
  ["out-top", 380],
  ["in-under", 450],
  ["inside", 0],
];

const CAPTIONS = {
  closed: "Tap to open",
  opening: "Opening…",
  flip: "Tap to flip",
  close: "Tap to close",
  closing: "Closing…",
};

// ============================================================================
// ENVELOPE: state machine, keyboard, caption, accent variables, context
// ============================================================================
export interface EnvelopeState {
  stage: Stage;
  /** True while the card is out of the sleeve (including while it slides). */
  open: boolean;
  /** True while the pointer rests on the envelope (never for touch). */
  hovered: boolean;
  interactionMode: EnvelopeInteractionMode;
  cardVariant: "adaptive" | "ivory";
  /** Skips the movement when the visitor asked for reduced motion. */
  reduceMotion: boolean;
  /** One click: open, flip or close, depending on the stage and mode. */
  toggle: () => void;
}

const EnvelopeContext = React.createContext<EnvelopeState | null>(null);

/** The envelope's state, for parts you write yourself. Only works inside `<Envelope>`. */
export function useEnvelope(): EnvelopeState {
  const ctx = React.useContext(EnvelopeContext);
  if (!ctx) throw new Error("Envelope parts must be rendered inside <Envelope>.");
  return ctx;
}

const DEFAULT_TINT: EnvelopeSleeveTint = { flap: 8, plate: 16 };

export function Envelope({
  children,
  color,
  fill,
  sleeveTint = DEFAULT_TINT,
  interactionMode = "step-flip",
  defaultOpen = false,
  onOpenChange,
  initialPeek = 38,
  hoverPeek = 88,
  cardVariant = "adaptive",
  label = "Envelope",
  className,
  sleeveClassName,
  style,
  ...rest
}: EnvelopeProps) {
  const custom = isDefaultAccent(color) ? null : (resolveAccent(color) ?? color ?? null);
  const accent = custom ?? "var(--primary)";
  const accentFg = custom ? accentForeground(custom) : "var(--primary-foreground)";
  const fillColor = fill ? (resolveAccent(fill) ?? fill) : (custom ?? "var(--primary)");

  // ---- state machine -------------------------------------------------------
  const [stage, setStage] = useState<Stage>(
    defaultOpen ? (interactionMode === "step-flip" ? "front" : "back") : "inside",
  );
  const [hovered, setHovered] = useState(false);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const open = stage !== "inside" && stage !== "in-under";
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => setReduceMotion(prefersReducedMotion()), []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const play = (steps: Step[], index = 0) => {
    const step = steps[index];
    if (!step) {
      busy.current = false;
      return;
    }
    busy.current = true;
    setStage(step[0]);
    const wait = reduceMotion ? 0 : step[1];
    timer.current = setTimeout(() => play(steps, index + 1), wait);
  };

  const toggle = () => {
    if (busy.current) return;
    if (stage === "inside") {
      onOpenChange?.(true);
      play(interactionMode === "auto-flip" ? [...OPEN_STEPS, ...FLIP_STEPS] : OPEN_STEPS);
    } else if (stage === "front" && interactionMode === "step-flip") {
      play(FLIP_STEPS);
    } else if (stage === "front" || stage === "back") {
      onOpenChange?.(false);
      play(stage === "back" ? CLOSE_FROM_BACK : CLOSE_FROM_FRONT);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    } else if (e.key === "Escape" && (stage === "front" || stage === "back") && !busy.current) {
      e.preventDefault();
      onOpenChange?.(false);
      play(stage === "back" ? CLOSE_FROM_BACK : CLOSE_FROM_FRONT);
    }
  };

  // ---- first load: the sleeve and its caption blur in once -----------------
  const stageRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    [stageRef.current, captionRef.current].forEach((el, i) => {
      el?.animate(
        [
          { opacity: 0, transform: "translateY(14px)", filter: "blur(10px)" },
          { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
        ],
        { duration: 520, delay: i * 140, easing: SOFT, fill: "backwards" },
      );
    });
  }, []);

  // ---- caption --------------------------------------------------------------
  const caption =
    stage === "inside"
      ? CAPTIONS.closed
      : stage === "front"
        ? interactionMode === "step-flip"
          ? CAPTIONS.flip
          : CAPTIONS.opening
        : stage === "back"
          ? CAPTIONS.close
          : stage === "out-under"
            ? CAPTIONS.opening
            : CAPTIONS.closing;
  const captionIcon =
    stage === "front" && interactionMode === "step-flip" ? (
      <RotateCwIcon className="size-4" />
    ) : (
      <LockIcon className="size-4" />
    );
  const captionTextRef = useRef<HTMLSpanElement>(null);
  const firstCaption = useRef(true);
  useEffect(() => {
    if (firstCaption.current) {
      firstCaption.current = false;
      return;
    }
    if (prefersReducedMotion()) return;
    captionTextRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(6px)", filter: "blur(4px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
      ],
      { duration: 360, easing: SOFT },
    );
  }, [caption]);

  const sleeveShifted = stage === "out-under" || stage === "out-top";

  return (
    <EnvelopeContext.Provider
      value={{ stage, open, hovered, interactionMode, cardVariant, reduceMotion, toggle }}
    >
      <div
        {...rest}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={`${label}. ${caption}`}
        onKeyDown={onKeyDown}
        onClick={toggle}
        onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={cn(
          "group relative mx-auto w-full max-w-[44rem] cursor-pointer select-none rounded-[1.75rem] py-3 outline-none [container-type:inline-size] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring",
          "[--se-well:#F7F7F6] dark:[--se-well:color-mix(in_oklab,var(--background)_60%,var(--card))]",
          className,
        )}
        style={
          {
            "--se-accent": accent,
            "--se-accent-fg": accentFg,
            "--se-fill": fillColor,
            "--se-plate": `color-mix(in oklab, var(--se-accent) ${sleeveTint.plate}%, var(--se-well))`,
            "--se-flap": `color-mix(in oklab, var(--se-accent) ${sleeveTint.flap}%, var(--card))`,
            "--se-ink": "color-mix(in oklab, var(--se-accent) 55%, var(--foreground))",
            "--se-ink-muted":
              "color-mix(in oklab, var(--se-ink) 82%, color-mix(in oklab, var(--se-accent) 8%, var(--card)))",
            ...style,
          } as React.CSSProperties
        }
      >
        {/* Narrow screens: the sleeve fills the width and the card's slide-out is clipped at the edge. */}
        <div className="overflow-x-clip">
        {/* STAGE: sleeve and card */}
        <div
          ref={stageRef}
          className={cn(
            "relative mx-auto [--se-w:min(23rem,calc((100cqw-1.5rem)/1.84))] @max-[30rem]:[--se-w:min(23rem,calc(100cqw-5rem))]",
            sleeveClassName,
          )}
          style={
            {
              "--se-peek": `min(${initialPeek}px, calc(var(--se-w) * 0.14))`,
              "--se-hover": `min(${hoverPeek}px, calc(var(--se-w) * 0.3))`,
              width: "var(--se-w)",
              aspectRatio: "4 / 5",
              fontSize: "max(8px, calc(var(--se-w) / 24))",
              perspective: 1400,
              transform: sleeveShifted ? "translateX(calc(-42% - 6px))" : "translateX(0)",
              transition: `transform 400ms ${SOFT}`,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
        </div>

        {/* caption */}
        <div ref={captionRef} className="mt-6 flex justify-center">
          <span
            aria-live="polite"
            className={cn(
              WELL,
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-muted-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-foreground",
            )}
          >
            {captionIcon}
            <span ref={captionTextRef}>{caption}</span>
          </span>
        </div>
      </div>
    </EnvelopeContext.Provider>
  );
}

// ============================================================================
// SLEEVE: plate, flap with the thumb scoop, and the text and emblem on it
// ============================================================================
export interface EnvelopeSleeveProps {
  /** A label on a tab above the sleeve, like a folder's. */
  tab?: React.ReactNode;
  /** `EnvelopeBadge`, `EnvelopeEmblem` and `EnvelopeTitle`, in any order. */
  children?: React.ReactNode;
}

export function EnvelopeSleeve({ tab, children }: EnvelopeSleeveProps) {
  return (
    <>
      {/* back plate */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[1.75rem] bg-[var(--se-plate)] ring-1 ring-[#F7F7F6] dark:ring-border/60",
          SHADOW.tray,
        )}
      />
      {tab ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-[1.5em] left-[1.8em] flex h-[2em] w-[6.5em] items-center justify-center rounded-t-[0.8em] bg-[var(--se-plate)] text-[0.68em] font-semibold uppercase tracking-[0.18em] text-[var(--se-ink)]"
        >
          {tab}
        </div>
      ) : null}

      {/* front flap, with the thumb scoop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 rounded-[1.75rem] bg-[var(--se-flap)] shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]"
        style={{
          maskImage: "radial-gradient(circle 1.9em at 100% 50%, #0000 97%, #000)",
          WebkitMaskImage: "radial-gradient(circle 1.9em at 100% 50%, #0000 97%, #000)",
        }}
      />
      {/* Three fixed rows (badge, emblem, title): each part names its own row, so child order does not matter. */}
      <div className="pointer-events-none absolute inset-0 z-[22] grid grid-cols-1 grid-rows-[2em_1fr_auto] p-[1.6em]">
        {children}
      </div>
    </>
  );
}

/** A pill at the top left of the sleeve. Renders nothing without children. */
export function EnvelopeBadge({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="h-[2em] [grid-row:1]">
      <span className="inline-flex max-w-full items-center gap-[0.6em] rounded-full bg-card/80 px-[0.95em] py-[0.5em] text-[0.7em] font-semibold uppercase tracking-[0.12em] text-[var(--se-ink)]">
        <span className="size-[0.6em] shrink-0 rounded-full bg-[var(--se-accent)]" />
        <span className="truncate">{children}</span>
      </span>
    </div>
  );
}

/** Centred on the sleeve: a seal, a stamp or any icon. */
export function EnvelopeEmblem({ children }: { children?: React.ReactNode }) {
  return <div className="flex min-w-0 items-center justify-center [grid-row:2]">{children}</div>;
}

/** The sleeve's title and subtitle, bottom left (clear of the thumb scoop). */
export function EnvelopeTitle({
  children,
  subtitle,
}: {
  children: React.ReactNode;
  subtitle?: React.ReactNode;
}) {
  return (
    <div className="min-w-0 pr-[2em] [grid-row:3]">
      <h2 className="truncate text-[1.5em] font-semibold leading-tight tracking-tight text-[var(--se-ink)]">
        {children}
      </h2>
      {subtitle ? (
        <p className="mt-[0.3em] line-clamp-2 text-[0.84em] leading-snug text-[var(--se-ink-muted)]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

// ============================================================================
// CARD: the moving container and its two faces
// ============================================================================
export function EnvelopeCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { stage, hovered, reduceMotion, cardVariant } = useEnvelope();
  const spec = STAGES[stage];
  const restX =
    stage === "inside"
      ? `calc(${CARD_REST} + ${hovered ? "var(--se-hover)" : "var(--se-peek)"})`
      : stage === "in-under"
        ? `calc(${CARD_REST} + var(--se-peek))`
        : null;
  const x = spec.out ? "calc(109.5% + 12px)" : (restX ?? "0px");
  const tilt = spec.top ? "-2deg" : "0deg";
  const zIndex = stage === "inside" || stage === "out-under" || stage === "in-under" ? 10 : 30;

  return (
    <div
      className={cn("absolute", className, cardVariant === "ivory" && IVORY)}
      style={{
        left: "8%",
        top: "4%",
        width: "84%",
        height: "92%",
        zIndex,
        transform: `translate3d(${x}, 0, 0) rotate(${tilt}) rotateY(${spec.flip ? 180 : 0}deg)`,
        transition: `transform ${reduceMotion ? 0 : spec.ms}ms ${spec.ease}`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}

function Face({
  back,
  tone = "paper",
  className,
  children,
}: {
  back?: boolean;
  tone?: EnvelopeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = useEnvelope();
  const t = FACE_TONES[tone];
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col overflow-hidden rounded-[1.25rem] p-[1.4em] dark:ring-1 dark:ring-white/[0.07] [backface-visibility:hidden] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        open ? SHADOW.raised : SHADOW.surface,
        back && "[transform:rotateY(180deg)]",
        t.className,
        className,
      )}
      style={{ WebkitBackfaceVisibility: "hidden", ...t.style }}
    >
      {children}
    </div>
  );
}

export interface EnvelopeFaceProps {
  /** `paper` follows the theme, `fill` takes the envelope's fill colour, `dark` is the smart-card black. */
  tone?: EnvelopeTone;
  className?: string;
  children: React.ReactNode;
}

export function EnvelopeFront(props: EnvelopeFaceProps) {
  return <Face {...props} />;
}

export function EnvelopeBack(props: EnvelopeFaceProps) {
  return <Face back {...props} />;
}

// ============================================================================
// CONTENT PARTS: use inside EnvelopeFront / EnvelopeBack
// ============================================================================
const BAR_WIDTHS = [2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 2, 3];

/** Bars in the current text colour, with an optional code line under them. */
export function EnvelopeBarcode({ code, className }: { code?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-[0.5em]", className)}>
      <div aria-hidden className="flex h-[1.6em] w-full items-stretch">
        {BAR_WIDTHS.map((w, i) => (
          <span key={i} className={i % 2 === 0 ? "bg-current" : ""} style={{ flex: w }} />
        ))}
      </div>
      {code ? (
        <span className="font-mono text-[0.7em] tracking-[0.2em] opacity-70">{code}</span>
      ) : null}
    </div>
  );
}

/** A small uppercase caption. */
export function EnvelopeLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "block whitespace-nowrap text-[0.7em] font-medium uppercase tracking-[0.14em] opacity-60",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** One label over one value. Give it a background through `className`. */
export function EnvelopeStat({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[0.9em] px-[0.8em] py-[0.6em]", className)}>
      <EnvelopeLabel>{label}</EnvelopeLabel>
      <span className="mt-[0.15em] block truncate text-[0.88em] font-semibold">{value}</span>
    </div>
  );
}

/** Label and value rows in one well. Reads better than three cramped tiles. */
export function EnvelopeStatList({
  items,
  className,
}: {
  items: EnvelopeMetric[];
  className?: string;
}) {
  return (
    <dl className={cn("rounded-[1em] px-[1em] py-[0.4em]", className)}>
      {items.map((m) => (
        <div key={m.label} className="flex items-center justify-between gap-[1em] py-[0.3em]">
          <dt className="text-[0.7em] font-medium uppercase tracking-[0.12em] opacity-60">{m.label}</dt>
          <dd className="truncate text-[0.88em] font-semibold">{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A rubber stamp, tilted. Meant for the sleeve emblem. */
export function EnvelopeStamp({
  children,
  note,
}: {
  children: React.ReactNode;
  note?: React.ReactNode;
}) {
  return (
    <div className="-rotate-6 rounded-[0.5em] bg-rose-500/10 px-[1.2em] py-[0.7em] text-center text-rose-600 ring-2 ring-inset ring-rose-600/70 dark:text-rose-400 dark:ring-rose-400/70">
      <span className="block text-[1.7em] font-black uppercase leading-none tracking-[0.2em]">
        {children}
      </span>
      {note ? (
        <span className="mt-[0.5em] block text-[0.68em] font-bold uppercase tracking-[0.3em] opacity-80">
          {note}
        </span>
      ) : null}
    </div>
  );
}

/** The accent header across the top of a ticket face. Bleeds over the face padding, so put it first. */
export function EnvelopeBand({
  icon,
  children,
  aside,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
  aside?: string;
}) {
  return (
    <div className="-mx-[1.4em] -mt-[1.4em] mb-[0.9em] flex items-center justify-between gap-[0.8em] bg-[var(--se-accent)] px-[1.4em] py-[0.95em] text-[var(--se-accent-fg)]">
      <span className="flex min-w-0 items-center gap-[0.7em] text-[0.74em] font-semibold uppercase tracking-[0.14em]">
        {icon}
        <span className="truncate">{children}</span>
      </span>
      {aside ? (
        <span className="shrink-0 rounded-full bg-white/20 px-[0.8em] py-[0.3em] text-[0.66em] font-semibold uppercase tracking-[0.1em]">
          {aside}
        </span>
      ) : null}
    </div>
  );
}

const PERFORATION =
  "h-px bg-[repeating-linear-gradient(90deg,currentColor_0_0.45em,transparent_0.45em_0.9em)] opacity-25";

/** A tear line with a notch cut out of each edge. */
export function EnvelopePerforation() {
  return (
    <div className="relative -mx-[1.4em] my-[0.7em]">
      <div className={PERFORATION} />
      <span className="absolute left-0 top-1/2 size-[1.2em] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--se-flap)]" />
      <span className="absolute right-0 top-1/2 size-[1.2em] translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--se-flap)]" />
    </div>
  );
}

export function EnvelopeLiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex size-[0.7em] shrink-0", className)}>
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/30 motion-reduce:animate-none" />
      <span className="relative size-full rounded-full bg-emerald-500" />
    </span>
  );
}

function splitRoute(text: string): [string, string] {
  const [from, ...rest] = text.split(/\s*(?:➔|→|->)\s*|\s+[-–—>]\s+/);
  return [from ?? text, rest.join(" ") || ""];
}

// ============================================================================
// READY-MADE DESIGNS: built only from the parts above
// ============================================================================
type Fields<D> = { [K in keyof D]?: string };

type PresetProps<D> = Fields<D> &
  Omit<EnvelopeProps, "children"> & {
    /** Rows of label and value on the card back. */
    metrics?: EnvelopeMetric[];
    /** Replaces the emblem on the sleeve. */
    centerIcon?: React.ReactNode;
    cardClassName?: string;
  };

/** Fills every field of a design from its props or its sample copy; the rest goes on to <Envelope>. */
function splitFields<D extends Record<string, string>, P extends object>(
  defaults: D,
  props: P,
): [{ [K in keyof D]: string }, Omit<P, keyof D>] {
  const fields: Record<string, string> = {};
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) if (!(k in defaults)) rest[k] = v;
  for (const key of Object.keys(defaults)) {
    const v = (props as Record<string, unknown>)[key];
    fields[key] = typeof v === "string" && v !== "" ? v : defaults[key];
  }
  return [fields as { [K in keyof D]: string }, rest as Omit<P, keyof D>];
}

/** Folder defaults: a manila-yellow sleeve and a pink card. */
const FOLDER_ACCENT = "oklch(0.8 0.14 85)";
const FOLDER_FILL = "oklch(0.63 0.24 12)";

export type VoucherEnvelopeProps = PresetProps<(typeof DEFAULTS)["classified"]>;

export function VoucherEnvelope({
  metrics = DEFAULT_METRICS.classified,
  centerIcon,
  cardClassName,
  ...props
}: VoucherEnvelopeProps) {
  const [f, envelope] = splitFields(DEFAULTS.classified, props);
  return (
    <Envelope label={f.sleeveTitle} {...envelope}>
      <EnvelopeSleeve>
        <EnvelopeEmblem>{centerIcon ?? <ClassifiedSeal className={SEAL} />}</EnvelopeEmblem>
        <EnvelopeTitle subtitle={f.sleeveSubtitle}>{f.sleeveTitle}</EnvelopeTitle>
      </EnvelopeSleeve>
      <EnvelopeCard className={cardClassName}>
        <EnvelopeFront>
          <ClassifiedSeal
            size={200}
            strokeWidth={1.2}
            className="absolute -bottom-[3em] -right-[3em] size-[16em] text-[var(--se-accent)] opacity-[0.08]"
          />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between gap-[0.8em]">
              <span
                className={cn(
                  WELL,
                  "inline-flex items-center gap-[0.5em] rounded-full px-[0.9em] py-[0.45em] text-[0.72em] font-medium uppercase tracking-[0.1em]",
                )}
              >
                <span className="size-[0.55em] rounded-full bg-[var(--se-accent)]" />
                {f.frontBadge}
              </span>
              <span className="truncate font-mono text-[0.68em] tracking-wider text-muted-foreground">
                {f.frontSerial}
              </span>
            </div>
            <div className="my-auto">
              <h3 className="text-balance text-[2.15em] font-semibold leading-[1.05] tracking-tight">
                {f.frontTitle}
              </h3>
              <p className="mt-[0.7em] max-w-[17em] text-[0.9em] leading-snug text-muted-foreground">
                {f.frontSubtitle}
              </p>
            </div>
            <div className="space-y-[1.1em]">
              <span className="inline-flex items-center gap-[0.5em] rounded-full bg-[color-mix(in_oklab,var(--se-accent)_12%,transparent)] px-[0.9em] py-[0.45em] text-[0.72em] font-semibold uppercase tracking-[0.1em] text-[var(--se-ink)]">
                <ShieldCheckIcon className="size-[1.2em]" />
                {f.frontStamp} {f.stampSuffix}
              </span>
              <EnvelopeBarcode code={f.barcodeText} className="text-foreground" />
              <div className="flex items-center gap-[0.7em] text-[0.72em] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                <EnvelopeLiveDot />
                {f.clearanceLevel}
              </div>
            </div>
          </div>
        </EnvelopeFront>
        <EnvelopeBack>
          <div className="flex h-full flex-col gap-[0.9em]">
            <span
              className={cn(
                WELL,
                "w-fit whitespace-nowrap rounded-full px-[0.9em] py-[0.45em] text-[0.72em] font-medium uppercase tracking-[0.1em]",
              )}
            >
              {f.cardCategory}
            </span>
            <div>
              <span className="block font-mono text-[0.68em] tracking-wider text-muted-foreground">
                {f.cardDate}
              </span>
              <h3 className="mt-[0.3em] text-balance text-[1.6em] font-semibold leading-tight tracking-tight">
                {f.cardTitle}
              </h3>
            </div>
            <p className="line-clamp-2 shrink-0 text-[0.82em] leading-relaxed text-muted-foreground">
              {f.statement}
            </p>
            <div className={cn(WELL, "rounded-[1.1em] p-[1em]")}>
              <p className="text-[0.92em] font-medium leading-snug">&ldquo;{f.highlightQuote}&rdquo;</p>
              <EnvelopeLabel className="mt-[0.6em] flex items-center gap-[0.5em]">
                <ShieldCheckIcon className="size-[1.2em] text-[var(--se-accent)]" />
                {f.authorText}
              </EnvelopeLabel>
            </div>
            <EnvelopeStatList items={metrics} className={cn(WELL, "mt-auto")} />
          </div>
        </EnvelopeBack>
      </EnvelopeCard>
    </Envelope>
  );
}

export type FolderEnvelopeProps = PresetProps<(typeof DEFAULTS)["confidential-folder"]>;

export function FolderEnvelope({
  metrics = DEFAULT_METRICS["confidential-folder"],
  centerIcon,
  cardClassName,
  color,
  ...props
}: FolderEnvelopeProps) {
  const [f, envelope] = splitFields(DEFAULTS["confidential-folder"], props);
  // Manila folder with a pink card, unless the caller picks one colour for both.
  const picked = isDefaultAccent(color) ? undefined : color;
  return (
    <Envelope
      label={f.sleeveTitle}
      color={picked ?? FOLDER_ACCENT}
      fill={picked ? undefined : FOLDER_FILL}
      sleeveTint={{ flap: 34, plate: 52 }}
      {...envelope}
    >
      <EnvelopeSleeve tab="Dossier">
        <EnvelopeBadge>{f.dossierNumber}</EnvelopeBadge>
        <EnvelopeEmblem>
          {centerIcon ?? (
            <div className="flex w-full flex-col items-center gap-[1em]">
              <EnvelopeStamp note="Restricted eyes only">{f.stampBadge}</EnvelopeStamp>
              <div className="w-[8em] space-y-[0.5em]" aria-hidden>
                <div className="h-[0.5em] w-3/4 rounded-full bg-[var(--se-ink)] opacity-15" />
                <div className="h-[0.5em] w-1/2 rounded-full bg-[var(--se-ink)] opacity-15" />
              </div>
            </div>
          )}
        </EnvelopeEmblem>
        <EnvelopeTitle subtitle={f.sleeveSubtitle}>{f.sleeveTitle}</EnvelopeTitle>
      </EnvelopeSleeve>
      <EnvelopeCard className={cardClassName}>
        <EnvelopeFront tone="fill">
          <ClassifiedSeal
            size={200}
            strokeWidth={1.2}
            className="absolute -bottom-[2em] -right-[2em] size-[15em] text-white opacity-[0.1]"
          />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between gap-[0.8em]">
              <span className="flex min-w-0 items-center gap-[0.6em] font-mono text-[0.72em] font-semibold uppercase tracking-[0.16em]">
                <span className="size-[0.6em] shrink-0 animate-pulse rounded-full bg-white motion-reduce:animate-none" />
                <span className="truncate">{f.idNumber}</span>
              </span>
              <span className="shrink-0 rounded-full bg-white/20 px-[0.9em] py-[0.4em] text-[0.68em] font-semibold uppercase tracking-[0.14em]">
                Top secret
              </span>
            </div>
            <div className="my-auto">
              <EnvelopeLabel className="opacity-75">Special initiative // codename</EnvelopeLabel>
              <p className="mt-[0.6em] max-w-[16em] text-[0.9em] leading-snug text-white/90">
                {f.cardSubtitle}
              </p>
            </div>
            <div className="text-right">
              <EnvelopeLabel className="opacity-75">{f.subTagline}</EnvelopeLabel>
              <h3 className="mt-[0.5em] whitespace-pre-line text-[2.9em] font-bold uppercase leading-[0.9] tracking-tight">
                {f.tagline}
              </h3>
            </div>
          </div>
        </EnvelopeFront>
        <EnvelopeBack tone="fill">
          <ClassifiedSeal
            size={200}
            className="absolute -right-[3em] -top-[3em] size-[14em] text-white opacity-[0.1]"
          />
          <div className="relative flex h-full flex-col gap-[1em]">
            <span className="flex items-center gap-[0.6em] font-mono text-[0.72em] font-semibold uppercase tracking-[0.16em]">
              <span className="size-[0.6em] animate-ping rounded-full bg-white/60 motion-reduce:animate-none" />
              {f.dossierNumber}
            </span>
            <div>
              <EnvelopeLabel className="opacity-75">Executive memorandum</EnvelopeLabel>
              <h3 className="mt-[0.4em] text-[1.6em] font-bold uppercase leading-tight tracking-tight">
                {f.cardTitle}
              </h3>
            </div>
            <p className="line-clamp-3 text-[0.85em] leading-relaxed text-white/85">{f.statement}</p>
            <EnvelopeStatList items={metrics} className="mt-auto bg-black/20" />
            <EnvelopeBarcode code={f.barcodeText} className="text-white/90" />
          </div>
        </EnvelopeBack>
      </EnvelopeCard>
    </Envelope>
  );
}

export type SmartCardEnvelopeProps = PresetProps<(typeof DEFAULTS)["smart-card"]>;

export function SmartCardEnvelope({
  metrics = DEFAULT_METRICS["smart-card"],
  centerIcon,
  cardClassName,
  ...props
}: SmartCardEnvelopeProps) {
  const [f, envelope] = splitFields(DEFAULTS["smart-card"], props);
  return (
    <Envelope label={f.sleeveTitle} {...envelope}>
      <EnvelopeSleeve>
        <EnvelopeBadge>NFC smart card // SEC-09</EnvelopeBadge>
        <EnvelopeEmblem>{centerIcon ?? <CyberNexusSeal className={SEAL} />}</EnvelopeEmblem>
        <EnvelopeTitle subtitle={f.sleeveSubtitle}>{f.sleeveTitle}</EnvelopeTitle>
      </EnvelopeSleeve>
      <EnvelopeCard className={cardClassName}>
        <EnvelopeFront tone="dark">
          <CyberCircuitWatermark className="absolute inset-0 h-full w-full object-cover text-white opacity-[0.08]" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between gap-[0.8em]">
              <span className="flex items-center gap-[0.6em] text-[0.72em] font-semibold uppercase tracking-[0.16em]">
                <NfcContactlessGlyph className="size-[1.8em] shrink-0 text-white/80" />
                <span className="whitespace-nowrap">NFC ID</span>
              </span>
              <span className="flex min-w-0 items-center gap-[0.6em] rounded-full bg-white/10 px-[0.9em] py-[0.4em] text-[0.66em] font-semibold uppercase tracking-[0.1em]">
                <EnvelopeLiveDot />
                <span className="truncate">{f.authLevel}</span>
              </span>
            </div>
            <div className="my-auto flex items-center justify-between gap-[1em]">
              <SmartChipGlyph className="h-[3.2em] w-[4.2em] shrink-0" />
              <div className="min-w-0 text-right">
                <EnvelopeLabel className="opacity-60">Sec protocol</EnvelopeLabel>
                <span className="block truncate font-mono text-[0.85em] font-semibold tracking-wider">
                  {f.accessId}
                </span>
              </div>
            </div>
            <div>
              <EnvelopeLabel>Authorized identity</EnvelopeLabel>
              <h3 className="mt-[0.3em] text-[1.5em] font-semibold leading-tight tracking-tight">
                {f.holderName}
              </h3>
              <p className="mt-[0.3em] text-[0.74em] font-medium uppercase tracking-[0.08em] text-[color-mix(in_oklab,var(--se-accent)_45%,white)]">
                {f.roleTitle} · {f.department}
              </p>
            </div>
            <div className="mt-[1.1em] grid grid-cols-2 gap-[0.6em]">
              <EnvelopeStat label="Chip" value={f.chipSerial} className="bg-white/10" />
              <EnvelopeStat label="Valid thru" value={f.expiryDate} className="bg-white/10" />
            </div>
          </div>
        </EnvelopeFront>
        <EnvelopeBack tone="dark">
          <div className="flex h-full flex-col gap-[1em]">
            <div className="-mx-[1.4em] -mt-[0.2em] h-[3em] bg-black" aria-hidden />
            <div className="rounded-[0.6em] bg-white/90 px-[0.9em] py-[0.7em] text-neutral-800">
              <span className="block truncate text-[0.95em] font-medium italic">{f.holderName}</span>
              <span className="mt-[0.2em] block text-[0.62em] font-bold uppercase tracking-[0.14em] text-neutral-500">
                Crypto signed
              </span>
            </div>
            <div className="space-y-[0.4em] font-mono text-[0.68em] text-white/75">
              <p>
                SEC KEY: <span className="font-semibold text-white">{f.securityKey}</span>
              </p>
              <p className="break-all leading-relaxed">HASH: {f.hashSignature}</p>
            </div>
            <EnvelopeStatList className="mt-auto bg-white/10" items={metrics} />
            <div className="flex items-center justify-between text-[0.7em] font-semibold uppercase tracking-[0.16em] text-white/70">
              <span>Quantum vault core</span>
              <FingerprintIcon className="size-[1.6em]" />
            </div>
          </div>
        </EnvelopeBack>
      </EnvelopeCard>
    </Envelope>
  );
}

export type TrainTicketEnvelopeProps = PresetProps<(typeof DEFAULTS)["train-ticket"]>;

export function TrainTicketEnvelope({
  metrics = DEFAULT_METRICS["train-ticket"],
  centerIcon,
  cardClassName,
  ...props
}: TrainTicketEnvelopeProps) {
  const [f, envelope] = splitFields(DEFAULTS["train-ticket"], props);
  const [from, to] = splitRoute(f.routeText);
  return (
    <Envelope label={f.sleeveTitle} sleeveTint={{ flap: 10, plate: 18 }} {...envelope}>
      <EnvelopeSleeve>
        <EnvelopeBadge>{f.trainCompany}</EnvelopeBadge>
        <EnvelopeEmblem>{centerIcon ?? <HyperboltSleeveSeal className={SEAL} />}</EnvelopeEmblem>
        <EnvelopeTitle subtitle={f.sleeveSubtitle}>{f.sleeveTitle}</EnvelopeTitle>
      </EnvelopeSleeve>
      <EnvelopeCard className={cardClassName}>
        <EnvelopeFront>
          <EnvelopeBand icon={<TrainFrontIcon className="size-[1.6em]" />}>{f.ticketTitle}</EnvelopeBand>
          <div className="flex min-h-0 flex-1 flex-col">
            <div>
              <EnvelopeLabel>Passenger</EnvelopeLabel>
              <h3 className="mt-[0.2em] truncate text-[1.25em] font-semibold tracking-tight">
                {f.passengerName}
              </h3>
            </div>
            <div className={cn(WELL, "mt-[0.8em] rounded-[1em] px-[1em] py-[0.65em]")}>
              <span className="block truncate text-[1em] font-semibold">{from}</span>
              {to ? (
                <span className="mt-[0.2em] flex items-center gap-[0.5em] text-[1em] font-semibold">
                  <ArrowRightIcon className="size-[1.1em] rotate-90 text-[var(--se-accent)]" />
                  <span className="truncate">{to}</span>
                </span>
              ) : null}
            </div>
            <div className="mt-[0.6em] grid grid-cols-2 gap-[0.5em]">
              <EnvelopeStat label="Date" value={f.date} className={WELL} />
              <EnvelopeStat label="Departs" value={f.departureTime} className={WELL} />
              <EnvelopeStat label="Seat" value={f.seatNumber} className={WELL} />
              <EnvelopeStat label="Train" value={f.trainNumber} className={WELL} />
            </div>
            <EnvelopePerforation />
            <EnvelopeBarcode code={f.barcodeNumber} className="mt-auto text-foreground" />
          </div>
        </EnvelopeFront>
        <EnvelopeBack tone="fill">
          <HyperboltSleeveSeal
            size={200}
            className="absolute -bottom-[3em] -right-[3em] size-[16em] text-white opacity-[0.1]"
          />
          <div className="relative flex h-full flex-col gap-[1em]">
            <span className="flex items-center gap-[0.7em] text-[0.74em] font-semibold uppercase tracking-[0.14em]">
              <TrainFrontIcon className="size-[1.6em]" />
              {f.trainCompany}
            </span>
            <h3 className="text-balance text-[1.6em] font-semibold leading-tight tracking-tight">
              {f.slogan}
            </h3>
            <div className="mt-auto space-y-[0.9em]">
              {metrics.length ? <EnvelopeStatList items={metrics} className="bg-black/20" /> : null}
              <div className="rounded-[1em] bg-black/20 px-[1em] py-[0.8em]">
                <EnvelopeLabel className="opacity-70">Route</EnvelopeLabel>
                <span className="mt-[0.2em] block text-[0.95em] font-semibold">
                  {from}
                  {to ? ` → ${to}` : ""}
                </span>
              </div>
              <EnvelopeBarcode code={f.websiteUrl} className="text-white/90" />
            </div>
          </div>
        </EnvelopeBack>
      </EnvelopeCard>
    </Envelope>
  );
}

export type BoardingPassEnvelopeProps = PresetProps<(typeof DEFAULTS)["boarding-pass"]>;

export function BoardingPassEnvelope({
  metrics = DEFAULT_METRICS["boarding-pass"],
  centerIcon,
  cardClassName,
  ...props
}: BoardingPassEnvelopeProps) {
  const [f, envelope] = splitFields(DEFAULTS["boarding-pass"], props);
  const [fromRaw, toRaw] = splitRoute(f.flightRoute);
  const from = f.origin || fromRaw;
  const to = f.destination || toRaw;
  return (
    <Envelope label={f.sleeveTitle} sleeveTint={{ flap: 10, plate: 18 }} {...envelope}>
      <EnvelopeSleeve>
        <EnvelopeBadge>{`${f.airlineCompany} // VIP lounge`}</EnvelopeBadge>
        <EnvelopeEmblem>{centerIcon ?? <AviationRadarSeal className={SEAL} />}</EnvelopeEmblem>
        <EnvelopeTitle subtitle={f.sleeveSubtitle}>{f.sleeveTitle}</EnvelopeTitle>
      </EnvelopeSleeve>
      <EnvelopeCard className={cardClassName}>
        <EnvelopeFront>
          <EnvelopeBand icon={<PlaneIcon className="size-[1.6em]" />}>{f.airlineCompany}</EnvelopeBand>
          <div className="flex min-h-0 flex-1 flex-col">
            <div>
              <div className="flex items-center justify-between gap-[0.8em]">
                <EnvelopeLabel>Passenger</EnvelopeLabel>
                <EnvelopeLabel className="truncate text-[var(--se-accent)] opacity-100">
                  {f.cabinClass}
                </EnvelopeLabel>
              </div>
              <h3 className="mt-[0.2em] truncate text-[1.25em] font-semibold tracking-tight">
                {f.passengerName}
              </h3>
            </div>
            <div className="mt-[0.9em] flex items-center justify-between gap-[0.6em]">
              <span className="text-[2.4em] font-semibold leading-none tracking-tight">{from}</span>
              <span aria-hidden className="relative flex h-px flex-1 items-center bg-border">
                <PlaneIcon className="absolute left-1/2 size-[1.5em] -translate-x-1/2 bg-card px-[0.1em] text-[var(--se-accent)]" />
              </span>
              <span className="text-[2.4em] font-semibold leading-none tracking-tight">{to}</span>
            </div>
            <div className="mt-[0.8em] grid grid-cols-2 gap-[0.5em]">
              <EnvelopeStat label="Flight" value={f.flightNumber} className={WELL} />
              <EnvelopeStat label="Gate" value={f.gate} className={WELL} />
              <EnvelopeStat label="Boarding" value={f.boardingTime} className={WELL} />
              <EnvelopeStat label="Seat" value={f.seatNumber} className={WELL} />
            </div>
            <EnvelopePerforation />
            <EnvelopeBarcode
              code={f.eticketNumber || f.barcodeNumber}
              className="mt-auto text-foreground"
            />
          </div>
        </EnvelopeFront>
        <EnvelopeBack tone="fill">
          <AviationRadarSeal
            size={200}
            className="absolute -right-[3em] -top-[3em] size-[15em] text-white opacity-[0.1]"
          />
          <div className="relative flex h-full flex-col gap-[1em]">
            <span className="flex items-center gap-[0.7em] text-[0.74em] font-semibold uppercase tracking-[0.14em]">
              <PlaneIcon className="size-[1.6em]" />
              {f.airlineCompany}
            </span>
            <h3 className="text-balance text-[1.6em] font-semibold leading-tight tracking-tight">
              {f.slogan}
            </h3>
            <EnvelopeStatList className="mt-auto bg-black/20" items={metrics} />
            <span className="flex items-center gap-[0.6em] text-[0.7em] font-semibold uppercase tracking-[0.14em] text-white/80">
              <WifiIcon className="size-[1.5em]" />
              {f.websiteUrl}
            </span>
          </div>
        </EnvelopeBack>
      </EnvelopeCard>
    </Envelope>
  );
}

// ============================================================================
// LEGACY: SecureEnvelope(cardDesign, data), kept for one release
// ============================================================================
export type SecureEnvelopeCardDesign =
  | Design
  /** @deprecated Old names, kept for one release. Use the canonical design. */
  | "slide-out-sleeve"
  | "stay-hungry"
  | "keycard"
  | "cyber-card"
  | "vip-card"
  | "black-card";

export interface CouponCardData {
  // Sleeve
  sleeveTitle?: string;
  sleeveSubtitle?: string;
  // Confidential folder
  idNumber?: string;
  tagline?: string;
  subTagline?: string;
  stampBadge?: string;
  dossierNumber?: string;
  // Smart card
  holderName?: string;
  roleTitle?: string;
  department?: string;
  authLevel?: string;
  accessId?: string;
  expiryDate?: string;
  chipSerial?: string;
  securityKey?: string;
  hashSignature?: string;
  // Train ticket and boarding pass
  ticketTitle?: string;
  passengerName?: string;
  routeText?: string;
  flightRoute?: string;
  origin?: string;
  destination?: string;
  date?: string;
  departureTime?: string;
  boardingTime?: string;
  seatNumber?: string;
  trainNumber?: string;
  flightNumber?: string;
  gate?: string;
  cabinClass?: string;
  trainCompany?: string;
  airlineCompany?: string;
  slogan?: string;
  barcodeNumber?: string;
  websiteUrl?: string;
  eticketNumber?: string;
  // Classified voucher, front
  frontBadge?: string;
  frontSerial?: string;
  frontTitle?: string;
  frontSubtitle?: string;
  frontStamp?: string;
  stampSuffix?: string;
  barcodeText?: string;
  clearanceLevel?: string;
  // Classified voucher and folder, back
  cardCategory?: string;
  cardDate?: string;
  cardTitle?: string;
  cardSubtitle?: string;
  statement?: string;
  highlightQuote?: string;
  authorText?: string;
  metrics?: EnvelopeMetric[];
  metric1Label?: string;
  metric1Value?: string;
  metric2Label?: string;
  metric2Value?: string;
  metric3Label?: string;
  metric3Value?: string;
  // Motion
  initialPeek?: number;
  hoverPeek?: number;
  /** @deprecated Fallback names from the first version of the voucher. */
  cardBadge?: string;
  cardVersion?: string;
  pillar1Title?: string;
  pillar1Desc?: string;
  pillar2Title?: string;
  pillar2Desc?: string;
  quote?: string;
  quoteAuthor?: string;
  statusText?: string;
  sessionLabel?: string;
  sessionNumber?: string;
  subquote?: string;
}

/** @deprecated Use `VoucherEnvelope`, `FolderEnvelope`, `SmartCardEnvelope`, `TrainTicketEnvelope` or `BoardingPassEnvelope`. */
export interface SecureEnvelopeProps
  extends Omit<EnvelopeProps, "children">,
    Omit<CouponCardData, "initialPeek" | "hoverPeek"> {
  /** The card's fields. Flat props work too; `data` wins when both are set. */
  data?: CouponCardData | CouponCardData[];
  /** Alias for `color`. */
  folderColor?: string;
  cardDesign?: SecureEnvelopeCardDesign;
  /** @deprecated Use `interactionMode`. */
  mode?: EnvelopeInteractionMode;
  /** @deprecated Use `interactionMode`. */
  variant?: EnvelopeInteractionMode;
  /** @deprecated Use `cardDesign`. */
  cardType?: SecureEnvelopeCardDesign;
  /** @deprecated Use `cardDesign`. */
  designVariant?: SecureEnvelopeCardDesign;
  /** Replaces the emblem on the sleeve. */
  centerIcon?: React.ReactNode;
  cardClassName?: string;
}

export type SecureEnvelopeData = CouponCardData;

// Every key of CouponCardData, so flat props never reach the DOM.
const DATA_KEYS = new Set(
  `sleeveTitle sleeveSubtitle idNumber tagline subTagline stampBadge dossierNumber holderName roleTitle department authLevel accessId expiryDate chipSerial securityKey hashSignature ticketTitle passengerName routeText flightRoute origin destination date departureTime boardingTime seatNumber trainNumber flightNumber gate cabinClass trainCompany airlineCompany slogan barcodeNumber websiteUrl eticketNumber frontBadge frontSerial frontTitle frontSubtitle frontStamp stampSuffix barcodeText clearanceLevel cardCategory cardDate cardTitle cardSubtitle statement highlightQuote authorText metrics metric1Label metric1Value metric2Label metric2Value metric3Label metric3Value initialPeek hoverPeek cardBadge cardVersion pillar1Title pillar1Desc pillar2Title pillar2Desc quote quoteAuthor statusText sessionLabel sessionNumber subquote`.split(
    " ",
  ),
);

const DESIGN_ALIASES: Record<string, Design> = {
  classified: "classified",
  "confidential-folder": "confidential-folder",
  "slide-out-sleeve": "confidential-folder",
  "stay-hungry": "confidential-folder",
  "smart-card": "smart-card",
  keycard: "smart-card",
  "cyber-card": "smart-card",
  "vip-card": "smart-card",
  "black-card": "smart-card",
  "train-ticket": "train-ticket",
  "boarding-pass": "boarding-pass",
};

/** Older field names that still fill a field when the new one is missing. */
const FALLBACKS: Record<string, string[]> = {
  frontBadge: ["cardBadge", "sessionLabel"],
  frontSerial: ["cardVersion", "sessionNumber"],
  frontTitle: ["cardTitle"],
  frontSubtitle: ["cardSubtitle"],
  clearanceLevel: ["statusText"],
  cardCategory: ["cardBadge", "sessionLabel"],
  cardDate: ["cardVersion", "sessionNumber"],
  cardTitle: ["frontTitle"],
  cardSubtitle: ["frontSubtitle"],
  statement: ["quote"],
  highlightQuote: ["subquote"],
  authorText: ["quoteAuthor"],
  flightRoute: ["routeText"],
  boardingTime: ["departureTime"],
  flightNumber: ["trainNumber"],
  airlineCompany: ["trainCompany"],
};

const PRESETS: Record<Design, React.ComponentType<any>> = {
  classified: VoucherEnvelope,
  "confidential-folder": FolderEnvelope,
  "smart-card": SmartCardEnvelope,
  "train-ticket": TrainTicketEnvelope,
  "boarding-pass": BoardingPassEnvelope,
};

/** Old field names mapped onto the flat fields of one design. */
function legacyFields(design: Design, m: Record<string, unknown>) {
  const fields: Record<string, string> = {};
  for (const key of Object.keys(DEFAULTS[design])) {
    for (const k of [key, ...(FALLBACKS[key] ?? [])]) {
      const v = m[k];
      if (typeof v === "string" && v !== "") {
        fields[key] = v;
        break;
      }
    }
  }
  const given = Array.isArray(m.metrics) ? (m.metrics as EnvelopeMetric[]) : [];
  let metrics: EnvelopeMetric[] | undefined = given.length ? given : undefined;
  if (design === "classified" || design === "confidential-folder") {
    const old = [
      [m.pillar1Title, m.pillar1Desc],
      [m.pillar2Title, m.pillar2Desc],
    ];
    metrics = DEFAULT_METRICS[design].map((fallback, i) => ({
      label:
        given[i]?.label ??
        (m[`metric${i + 1}Label`] as string | undefined) ??
        (old[i]?.[0] as string | undefined) ??
        fallback.label,
      value:
        given[i]?.value ??
        (m[`metric${i + 1}Value`] as string | undefined) ??
        (old[i]?.[1] as string | undefined) ??
        fallback.value,
    }));
  }
  return { fields, metrics };
}

/**
 * @deprecated Use `VoucherEnvelope`, `FolderEnvelope`, `SmartCardEnvelope`,
 * `TrainTicketEnvelope` or `BoardingPassEnvelope`, or build your own from
 * `Envelope`. This wrapper maps `cardDesign` and `data` onto them and will be
 * removed in a later release.
 */
export function SecureEnvelope({
  data,
  folderColor,
  interactionMode,
  mode,
  variant,
  cardDesign,
  cardType,
  designVariant,
  color,
  initialPeek,
  hoverPeek,
  ...rest
}: SecureEnvelopeProps) {
  const flat: Record<string, unknown> = {};
  const passthrough: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) (DATA_KEYS.has(k) ? flat : passthrough)[k] = v;
  const activeData = Array.isArray(data) ? data[0] : data;
  const merged: Record<string, unknown> = { ...flat, ...activeData };

  const design: Design = DESIGN_ALIASES[cardType ?? designVariant ?? cardDesign ?? ""] ?? "classified";
  const { fields, metrics } = legacyFields(design, merged);
  const Preset = PRESETS[design];
  return (
    <Preset
      {...passthrough}
      {...fields}
      metrics={metrics}
      color={folderColor ?? color}
      interactionMode={
        mode ?? (variant === "auto-flip" || variant === "step-flip" ? variant : undefined) ?? interactionMode
      }
      initialPeek={activeData?.initialPeek ?? initialPeek}
      hoverPeek={activeData?.hoverPeek ?? hoverPeek}
    />
  );
}

// Older names, kept so existing imports keep working.
export const ConfidentialFolder = SecureEnvelope;
export type ConfidentialFolderProps = SecureEnvelopeProps;
export type ConfidentialFolderData = CouponCardData;
export type ConfidentialFolderInteractionMode = EnvelopeInteractionMode;
export type ConfidentialFolderCardDesign = SecureEnvelopeCardDesign;

export default SecureEnvelope;
