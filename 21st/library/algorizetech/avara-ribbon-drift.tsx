"use client"

import { cn } from "@/lib/utils"
import * as React from "react"
import { createContext, createElement, forwardRef, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ComponentType, type FocusEvent, type PointerEvent, type RefObject, type SVGProps } from "react"
import { createPortal } from "react-dom"
import * as AvatarPrimitive from "@radix-ui/react-avatar"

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

// ---- inlined from src/components/custom/blocks/TooltipBlock.tsx ----
/**
 * Positioning has to happen before the browser paints, or the tooltip shows up
 * at its placeholder coordinates for one frame and then jumps into place.
 * useLayoutEffect warns when it runs on the server, and TooltipContent renders
 * nothing until the trigger has committed, so falling back to useEffect there
 * costs nothing.
 */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// ==========================================
// 1. CONTEXT
// ==========================================
interface TooltipContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  delayDuration: number;
  /**
   * The trigger node itself, held in state rather than a ref. A ref shared
   * through context makes every read of this context a ref read during render;
   * a plain node lets the content position and portal itself without one.
   */
  trigger: HTMLDivElement | null;
  setTrigger: React.Dispatch<React.SetStateAction<HTMLDivElement | null>>;
}
const TooltipContext = createContext<TooltipContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER (Optional: For wrapping the app)
// ==========================================
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

// ==========================================
// 3. TOOLTIP ROOT (State Manager)
// ==========================================
export interface TooltipProps {
  children: React.ReactNode;
  delayDuration?: number;
}

export function Tooltip({ children, delayDuration = 200 }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState<HTMLDivElement | null>(null);

  // The open/close delay is owned by the trigger, not shared through context:
  // a timeout ref captured by a context handler would make every read of this
  // context look like a ref read during render.
  const value = useMemo(
    () => ({ open, setOpen, delayDuration, trigger, setTrigger }),
    [open, delayDuration, trigger],
  );

  return (
    <TooltipContext.Provider value={value}>
      {children}
    </TooltipContext.Provider>
  );
}

// ==========================================
// 4. TRIGGER
// ==========================================
export interface TooltipTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

export function TooltipTrigger({
  children,
  className,
  ...props
}: TooltipTriggerProps) {
  const context = useContext(TooltipContext);
  if (!context) throw new Error("TooltipTrigger must be used within a Tooltip");

  const { open, setOpen, delayDuration, setTrigger } = context;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleOpen = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(true), delayDuration);
  }, [setOpen, delayDuration]);

  const handleClose = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(false);
  }, [setOpen]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return (
    <div
      ref={setTrigger}
      className={cn("inline-block", className)}
      tabIndex={0}
      aria-haspopup="dialog"
      aria-expanded={open}
      {...props}
      onMouseEnter={(e) => {
        handleOpen();
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        handleClose();
        props.onMouseLeave?.(e);
      }}
      onFocus={(e) => {
        handleOpen();
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        handleClose();
        props.onBlur?.(e);
      }}
    >
      {children}
    </div>
  );
}

// ==========================================
// 5. CONTENT (Portal Renderer)
// ==========================================
export interface TooltipContentProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** Whether to render a pointer arrow anchoring to the trigger. Defaults to false. */
  showArrow?: boolean;
  /** Custom classes for the pointer arrow element. */
  arrowClassName?: string;
  /** Whether to enable a smooth pull-out animation sliding gently out from the trigger. Can also be set to "staggered" for sequential icon, title, and description entrance, "expand" for dynamic height/width expansion, or "pop" for a snappy spring popup emergence. */
  animated?: boolean | "pull-out" | "staggered" | "expand" | "pop";
  /** Whether to animate child elements (icon -> title -> description) in a staggered cascade. Defaults to false. */
  staggered?: boolean;
  /** Whether to start with only title space and smoothly expand height (for top/bottom) or width (for left/right) to unveil the description. Defaults to false. */
  expand?: boolean;
  /** Optional title header displayed in bold. */
  title?: React.ReactNode;
  /** Optional description text. */
  description?: React.ReactNode;
  /** Shorthand alias for description. */
  des?: React.ReactNode;
  /** Optional leading icon displayed next to the content. */
  icon?: React.ReactNode;
  /** Optional custom classes for the icon background container. */
  iconClassName?: string;
}

interface TooltipContentContextType {
  side: NonNullable<TooltipContentProps["side"]>;
  align: NonNullable<TooltipContentProps["align"]>;
}

const TooltipContentContext = createContext<TooltipContentContextType | null>(null);

const ARROW_POSITIONS: Record<
  NonNullable<TooltipContentProps["side"]>,
  Record<NonNullable<TooltipContentProps["align"]>, string>
> = {
  top: {
    center: "-bottom-1 left-1/2 -translate-x-1/2",
    start: "-bottom-1 left-3",
    end: "-bottom-1 right-3",
  },
  bottom: {
    center: "-top-1 left-1/2 -translate-x-1/2",
    start: "-top-1 left-3",
    end: "-top-1 right-3",
  },
  left: {
    center: "-right-1 top-1/2 -translate-y-1/2",
    start: "-right-1 top-3",
    end: "-right-1 bottom-3",
  },
  right: {
    center: "-left-1 top-1/2 -translate-y-1/2",
    start: "-left-1 top-3",
    end: "-left-1 bottom-3",
  },
};

const ARROW_BORDERS: Record<NonNullable<TooltipContentProps["side"]>, string> = {
  top: "border-b border-r",
  bottom: "border-t border-l",
  left: "border-t border-r",
  right: "border-b border-l",
};

export interface TooltipArrowProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string;
}

export function TooltipArrow({ className, ...props }: TooltipArrowProps) {
  const context = useContext(TooltipContentContext);
  const side = context?.side ?? "top";
  const align = context?.align ?? "center";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute w-2 h-2 rotate-45 bg-inherit border-inherit pointer-events-none",
        ARROW_POSITIONS[side][align],
        ARROW_BORDERS[side],
        className,
      )}
      {...props}
    />
  );
}

// Precise transform origin mapped to the pointer arrow anchor position.
const ARROW_ORIGINS: Record<
  NonNullable<TooltipContentProps["side"]>,
  Record<NonNullable<TooltipContentProps["align"]>, string>
> = {
  top: {
    center: "origin-bottom",
    start: "origin-bottom-left",
    end: "origin-bottom-right",
  },
  bottom: {
    center: "origin-top",
    start: "origin-top-left",
    end: "origin-top-right",
  },
  left: {
    center: "origin-right",
    start: "origin-top-right",
    end: "origin-bottom-right",
  },
  right: {
    center: "origin-left",
    start: "origin-top-left",
    end: "origin-bottom-left",
  },
};

// The entrance grows out of the trigger's edge: a tooltip above the trigger
// scales from its own bottom edge and slides up a touch, and so on.
const ENTER_FROM_SIDE: Record<NonNullable<TooltipContentProps["side"]>, string> = {
  top: "origin-bottom slide-in-from-bottom-1",
  bottom: "origin-top slide-in-from-top-1",
  left: "origin-right slide-in-from-right-1",
  right: "origin-left slide-in-from-left-1",
};

// Slower, smoother emergence for the staggered cascade variant.
const ENTER_STAGGERED: Record<NonNullable<TooltipContentProps["side"]>, string> = {
  top: "origin-bottom slide-in-from-bottom-3 zoom-in-90 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
  bottom: "origin-top slide-in-from-top-3 zoom-in-90 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
  left: "origin-right slide-in-from-right-3 zoom-in-90 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
  right: "origin-left slide-in-from-left-3 zoom-in-90 duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
};

export function TooltipContent({
  side = "top",
  align = "center",
  sideOffset = 6,
  showArrow = false,
  arrowClassName,
  animated = false,
  staggered = false,
  expand = false,
  title,
  description,
  des,
  icon,
  iconClassName,
  className,
  style,
  children,
  ...props
}: TooltipContentProps) {
  const context = useContext(TooltipContext);
  if (!context) throw new Error("TooltipContent must be used within a Tooltip");

  const effectiveOffset = sideOffset === 6 && showArrow ? 8 : sideOffset;
  const { open, trigger: triggerEl } = context;
  const [coords, setCoords] = useState({ top: -9999, left: -9999 });
  // Stale coordinates from the previous open would otherwise paint first.
  const [positioned, setPositioned] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const resolvedDes = description ?? des;
  const isExpand = Boolean(expand || animated === "expand");
  const isStaggered = Boolean(!isExpand && (staggered || animated === "staggered"));
  const isPop = Boolean(!isExpand && !isStaggered && (animated === "pop" || (animated === true && showArrow)));
  const isArrowEmerge = Boolean(!isExpand && !isStaggered && !isPop && (animated === true || animated === "pull-out"));

  // Forget the measurement on close, so the next open cannot flash at last
  // time’s coordinates before the layout effect re-measures.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setPositioned(false);
      setExpanded(false);
    }
  }

  // Expand variant: first emerges out of the arrow (animated=true style), then smoothly expands width & height
  useEffect(() => {
    if (!open || !isExpand) {
      setExpanded(false);
      return;
    }
    const timer = setTimeout(() => {
      setExpanded(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [open, isExpand]);

  useIsomorphicLayoutEffect(() => {
    if (!open || !triggerEl || !contentRef.current) return;

    // Resolve the document/window the trigger actually lives in, so the
    // tooltip works when rendered inside an iframe (e.g. docs device preview).
    const doc = triggerEl.ownerDocument;
    const win = doc.defaultView ?? window;

    const updatePosition = () => {
      const trigger = triggerEl.getBoundingClientRect();
      // offsetWidth/Height are the untransformed layout box; a bounding rect
      // would report the shrunken size while the zoom-in entrance runs.
      const content = {
        width: contentRef.current!.offsetWidth,
        height: contentRef.current!.offsetHeight,
      };
      let top = 0;
      let left = 0;

      // 1. Calculate Side
      if (side === "top") top = trigger.top - content.height - effectiveOffset;
      if (side === "bottom") top = trigger.bottom + effectiveOffset;
      if (side === "left") left = trigger.left - content.width - effectiveOffset;
      if (side === "right") left = trigger.right + effectiveOffset;

      // 2. Calculate Align
      if (side === "top" || side === "bottom") {
        if (align === "center")
          left = trigger.left + trigger.width / 2 - content.width / 2;
        if (align === "start") left = trigger.left;
        if (align === "end") left = trigger.right - content.width;
      } else {
        if (align === "center")
          top = trigger.top + trigger.height / 2 - content.height / 2;
        if (align === "start") top = trigger.top;
        if (align === "end") top = trigger.bottom - content.height;
      }

      // Clamp within viewport padding to prevent overflowing screen edges
      const viewportPadding = 8;
      const docWidth = doc.documentElement.clientWidth || win.innerWidth;
      const extraLeftShift =
        isExpand && side === "left"
          ? 146
          : isExpand && (side === "top" || side === "bottom")
            ? 73
            : 0;
      const minLeft = viewportPadding + extraLeftShift;
      const maxLeft = Math.max(
        minLeft,
        docWidth - content.width - (isExpand && (side === "top" || side === "bottom") ? 73 : 0) - viewportPadding,
      );
      left = Math.max(minLeft, Math.min(left, maxLeft));

      setCoords({ top: top + win.scrollY, left: left + win.scrollX });
      setPositioned(true);
    };

    updatePosition();
    // Smoothly track moving triggers (e.g. avatar spring/lift transitions) while open
    let rafId: number;
    const startTime = typeof performance !== "undefined" ? performance.now() : 0;
    const trackLoop = () => {
      updatePosition();
      if (typeof performance !== "undefined" && performance.now() - startTime < 600) {
        rafId = requestAnimationFrame(trackLoop);
      }
    };
    rafId = requestAnimationFrame(trackLoop);

    // Use capture phase for scroll to ensure it updates during nested scroll containers
    win.addEventListener("scroll", updatePosition, true);
    win.addEventListener("resize", updatePosition);
    return () => {
      cancelAnimationFrame(rafId);
      win.removeEventListener("scroll", updatePosition, true);
      win.removeEventListener("resize", updatePosition);
    };
  }, [open, side, align, effectiveOffset, triggerEl, isExpand]);

  // triggerEl is null until the trigger commits, which also covers SSR: there
  // is no document to portal into on the server.
  if (!triggerEl || !open) return null;

  // Portal into the trigger's own document (supports iframe rendering).
  const portalTarget = triggerEl.ownerDocument.body;

  const hasStructured = Boolean(title || resolvedDes || icon);

  // Slim, snug dimensions for the expand variant:
  // Starts as a compact badge (150px wide, 42px high) showing icon and title.
  // Expands in width to 296px (+146px) across ALL directions (top, bottom, left, right),
  // with a gentle, slim height increase (42px -> 56px, only +14px) to fit the description underneath.
  const expandWidth = expanded ? "296px" : "150px";
  const expandHeight = expanded ? "56px" : "42px";

  let expandTransform = "none";
  if (isExpand) {
    const alignCenter = align === "center";
    if (side === "top") {
      // Offset width expansion symmetrically by 73px to keep centered on trigger
      // Offset 14px height expansion to keep bottom edge and arrow pinned
      const tx = alignCenter ? (expanded ? "-73px" : "0px") : "0px";
      const ty = expanded ? "-14px" : "0px";
      expandTransform = `translateX(${tx}) translateY(${ty})`;
    } else if (side === "bottom") {
      // Offset width expansion symmetrically by 73px to keep centered on trigger
      // Natural downward height expansion keeps top edge and arrow pinned
      const tx = alignCenter ? (expanded ? "-73px" : "0px") : "0px";
      expandTransform = `translateX(${tx}) translateY(0px)`;
    } else if (side === "left") {
      // Offset full 146px width expansion to keep right edge and arrow pinned
      // Offset 7px vertical shift to keep arrow centered
      const tx = expanded ? "-146px" : "0px";
      const ty = alignCenter ? (expanded ? "-7px" : "0px") : "0px";
      expandTransform = `translateX(${tx}) translateY(${ty})`;
    } else if (side === "right") {
      // Natural rightward width expansion keeps left edge pinned
      // Offset 7px vertical shift to keep arrow centered
      const ty = alignCenter ? (expanded ? "-7px" : "0px") : "0px";
      expandTransform = `translateX(0px) translateY(${ty})`;
    }
  }

  if (isExpand) {
    return createPortal(
      <TooltipContentContext.Provider value={{ side, align }}>
        <div
          style={{
            position: "absolute",
            top: coords.top,
            left: coords.left,
            visibility: positioned ? "visible" : "hidden",
            zIndex: 9999,
            pointerEvents: "none",
            transformOrigin: ARROW_ORIGINS[side]?.[align] ?? "center",
            animation: positioned
              ? `tooltip-emerge-${side} 480ms cubic-bezier(0.16, 1, 0.3, 1) both`
              : undefined,
            willChange: "transform, opacity",
          }}
        >
          <div
            ref={contentRef}
            role="tooltip"
            className={cn(
              "relative text-xs text-primary-foreground bg-primary shadow-md pointer-events-none box-border px-3.5 rounded-lg flex items-center overflow-visible",
              className,
            )}
            style={{
              width: expandWidth,
              height: expandHeight,
              transform: expandTransform,
              transition:
                "width 1200ms cubic-bezier(0.16, 1, 0.3, 1), height 1200ms cubic-bezier(0.16, 1, 0.3, 1), transform 1200ms cubic-bezier(0.16, 1, 0.3, 1)",
              willChange: "width, height, transform",
              ...style,
            }}
            {...props}
          >
            <style>{`
              @keyframes tooltip-emerge-top {
                0% {
                  opacity: 0;
                  transform: translateY(12px) scale(0.08);
                }
                25% {
                  opacity: 1;
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
              @keyframes tooltip-emerge-bottom {
                0% {
                  opacity: 0;
                  transform: translateY(-12px) scale(0.08);
                }
                25% {
                  opacity: 1;
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
              @keyframes tooltip-emerge-left {
                0% {
                  opacity: 0;
                  transform: translateX(12px) scale(0.08);
                }
                25% {
                  opacity: 1;
                }
                100% {
                  opacity: 1;
                  transform: translateX(0) scale(1);
                }
              }
              @keyframes tooltip-emerge-right {
                0% {
                  opacity: 0;
                  transform: translateX(-12px) scale(0.08);
                }
                25% {
                  opacity: 1;
                }
                100% {
                  opacity: 1;
                  transform: translateX(0) scale(1);
                }
              }
              @media (prefers-reduced-motion: reduce) {
                * {
                  animation: none !important;
                }
              }
            `}</style>
            <div className="flex items-center gap-2.5 w-full h-full min-w-0">
              {icon && (
                <div
                  className={cn(
                    "size-7 rounded-lg bg-primary-foreground/15 flex items-center justify-center shrink-0 text-current [&_svg]:size-3.5 shadow-2xs",
                    iconClassName,
                  )}
                >
                  {icon}
                </div>
              )}
              <div className="flex flex-col flex-1 min-w-0 justify-center">
                {title && (
                  <div className="font-semibold text-xs leading-none tracking-tight text-primary-foreground truncate whitespace-nowrap">
                    {title}
                  </div>
                )}
                {resolvedDes && (
                  <div
                    className="overflow-hidden min-h-0"
                    style={{
                      maxHeight: expanded ? "18px" : "0px",
                      opacity: expanded ? 0.85 : 0,
                      transform: expanded ? "translateY(0)" : "translateY(-3px)",
                      transition:
                        "max-height 1200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 800ms cubic-bezier(0.16, 1, 0.3, 1) 220ms, transform 1200ms cubic-bezier(0.16, 1, 0.3, 1)",
                      willChange: "max-height, opacity, transform",
                    }}
                  >
                    <div className="text-[11px] leading-tight text-primary-foreground/85 pt-1 truncate whitespace-nowrap">
                      {resolvedDes}
                    </div>
                  </div>
                )}
                {children}
              </div>
            </div>
            {showArrow && <TooltipArrow className={arrowClassName} />}
          </div>
        </div>
      </TooltipContentContext.Provider>,
      portalTarget,
    );
  }

  // Classic and Staggered variants
  const entranceClass = isArrowEmerge
    ? ""
    : isStaggered
      ? ENTER_STAGGERED[side]
      : cn("zoom-in-95 duration-150", ENTER_FROM_SIDE[side]);

  return createPortal(
    <TooltipContentContext.Provider value={{ side, align }}>
      <div
        ref={contentRef}
        role="tooltip"
        className={cn(
          "absolute z-[9999] text-xs text-primary-foreground bg-primary shadow-md pointer-events-none box-border",
          (isArrowEmerge || isPop) && (ARROW_ORIGINS[side]?.[align] ?? "origin-center"),
          title
            ? "px-3.5 py-2.5 rounded-lg max-w-xs"
            : "px-3 py-1.5 rounded-md font-medium",
          !isArrowEmerge && !isPop && "transition-none",
          isArrowEmerge || isPop ? "" : entranceClass,
          className,
        )}
        style={
          {
            ...style,
            top: coords.top,
            left: coords.left,
            visibility: positioned ? "visible" : "hidden",
            ...(isPop
              ? {
                  animation: positioned
                    ? `tooltip-pop-${side} 320ms cubic-bezier(0.16, 1, 0.3, 1) both`
                    : undefined,
                  willChange: "transform, opacity",
                }
              : isArrowEmerge
                ? {
                    animation: positioned
                      ? `tooltip-emerge-${side} 600ms cubic-bezier(0.16, 1, 0.3, 1) both`
                      : undefined,
                    willChange: "transform, opacity",
                  }
                : undefined),
          } as React.CSSProperties
        }
        {...props}
      >
        {isPop && (
          <style>{`
            @keyframes tooltip-pop-top {
              0% {
                opacity: 0;
                transform: translateY(8px) scale(0.65);
              }
              60% {
                opacity: 1;
                transform: translateY(-2px) scale(1.04);
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
            @keyframes tooltip-pop-bottom {
              0% {
                opacity: 0;
                transform: translateY(-8px) scale(0.65);
              }
              60% {
                opacity: 1;
                transform: translateY(2px) scale(1.04);
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
            @keyframes tooltip-pop-left {
              0% {
                opacity: 0;
                transform: translateX(8px) scale(0.65);
              }
              60% {
                opacity: 1;
                transform: translateX(-2px) scale(1.04);
              }
              100% {
                opacity: 1;
                transform: translateX(0) scale(1);
              }
            }
            @keyframes tooltip-pop-right {
              0% {
                opacity: 0;
                transform: translateX(-8px) scale(0.65);
              }
              60% {
                opacity: 1;
                transform: translateX(2px) scale(1.04);
              }
              100% {
                opacity: 1;
                transform: translateX(0) scale(1);
              }
            }
            @media (prefers-reduced-motion: reduce) {
              * {
                animation: none !important;
              }
            }
          `}</style>
        )}
        {isArrowEmerge && (
          <style>{`
            @keyframes tooltip-emerge-top {
              0% {
                opacity: 0;
                transform: translateY(12px) scale(0.08);
              }
              25% {
                opacity: 1;
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
            @keyframes tooltip-emerge-bottom {
              0% {
                opacity: 0;
                transform: translateY(-12px) scale(0.08);
              }
              25% {
                opacity: 1;
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
            @keyframes tooltip-emerge-left {
              0% {
                opacity: 0;
                transform: translateX(12px) scale(0.08);
              }
              25% {
                opacity: 1;
              }
              100% {
                opacity: 1;
                transform: translateX(0) scale(1);
              }
            }
            @keyframes tooltip-emerge-right {
              0% {
                opacity: 0;
                transform: translateX(-12px) scale(0.08);
              }
              25% {
                opacity: 1;
              }
              100% {
                opacity: 1;
                transform: translateX(0) scale(1);
              }
            }
            @media (prefers-reduced-motion: reduce) {
              * {
                animation: none !important;
              }
            }
          `}</style>
        )}
        {isStaggered && (
          <style>{`
            @keyframes tooltip-icon-pop {
              0% {
                opacity: 0;
                transform: scale(0.3) translateY(4px);
              }
              65% {
                opacity: 1;
                transform: scale(1.08) translateY(-1px);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0);
              }
            }
            @keyframes tooltip-title-in {
              0% {
                opacity: 0;
                transform: translateY(6px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes tooltip-des-in {
              0% {
                opacity: 0;
                transform: translateY(6px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @media (prefers-reduced-motion: reduce) {
              .tooltip-anim-icon,
              .tooltip-anim-title,
              .tooltip-anim-des {
                animation: none !important;
                opacity: 1 !important;
                transform: none !important;
              }
            }
          `}</style>
        )}
        {hasStructured ? (
          isExpand ? (
            <div className="flex items-center gap-2.5 w-full h-full min-w-0">
              {icon && (
                <div
                  className={cn(
                    "size-7 rounded-lg bg-primary-foreground/15 flex items-center justify-center shrink-0 text-current [&_svg]:size-3.5 shadow-2xs",
                    iconClassName,
                  )}
                >
                  {icon}
                </div>
              )}
              <div className="flex flex-col flex-1 min-w-0 justify-center">
                {title && (
                  <div className="font-semibold text-xs leading-none tracking-tight text-primary-foreground truncate whitespace-nowrap">
                    {title}
                  </div>
                )}
                {resolvedDes && (
                  <div
                    className="overflow-hidden min-h-0"
                    style={{
                      maxHeight: expanded ? "18px" : "0px",
                      opacity: expanded ? 0.85 : 0,
                      transform: expanded ? "translateY(0)" : "translateY(-3px)",
                      transition:
                        "max-height 1200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 800ms cubic-bezier(0.16, 1, 0.3, 1) 220ms, transform 1200ms cubic-bezier(0.16, 1, 0.3, 1)",
                      willChange: "max-height, opacity, transform",
                    }}
                  >
                    <div className="text-[11px] leading-tight text-primary-foreground/85 pt-1 truncate whitespace-nowrap">
                      {resolvedDes}
                    </div>
                  </div>
                )}
                {children}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 max-w-xs">
              {icon && (
                <div
                  className={cn(
                    "size-8 rounded-lg bg-primary-foreground/15 flex items-center justify-center shrink-0 text-current [&_svg]:size-4 shadow-2xs",
                    isStaggered && "tooltip-anim-icon",
                    iconClassName,
                  )}
                  style={
                    isStaggered
                      ? {
                          animation: "tooltip-icon-pop 380ms cubic-bezier(0.16, 1, 0.3, 1) 80ms both",
                          willChange: "transform, opacity",
                        }
                      : undefined
                  }
                >
                  {icon}
                </div>
              )}
              <div className="flex flex-col min-w-0 justify-center">
                {title && (
                  <div
                    className={cn(
                      "font-semibold text-xs leading-tight tracking-tight text-primary-foreground truncate whitespace-nowrap",
                      isStaggered && "tooltip-anim-title",
                    )}
                    style={
                      isStaggered
                        ? {
                            animation: "tooltip-title-in 360ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both",
                            willChange: "transform, opacity",
                          }
                        : undefined
                    }
                  >
                    {title}
                  </div>
                )}
                {resolvedDes && (
                  <div
                    className={cn(
                      "text-xs leading-tight truncate whitespace-nowrap",
                      title
                        ? "opacity-85 text-[11px] mt-0.5"
                        : "font-medium opacity-95",
                      isStaggered && "tooltip-anim-des",
                    )}
                    style={
                      isStaggered
                        ? {
                            animation: `tooltip-des-in 380ms cubic-bezier(0.16, 1, 0.3, 1) ${title ? 320 : 200}ms both`,
                            willChange: "transform, opacity",
                          }
                        : undefined
                    }
                  >
                    {resolvedDes}
                  </div>
                )}
                {children}
              </div>
            </div>
          )
        ) : (
          children
        )}
        {showArrow && <TooltipArrow className={arrowClassName} />}
      </div>
    </TooltipContentContext.Provider>,
    portalTarget,
  );
}

// ---- inlined from src/components/custom/ui/avatar.tsx ----
type AvatarRootProps = React.ComponentPropsWithoutRef<
  typeof AvatarPrimitive.Root
>;
type AvatarImageProps = React.ComponentPropsWithoutRef<
  typeof AvatarPrimitive.Image
>;
type AvatarFallbackProps = React.ComponentPropsWithoutRef<
  typeof AvatarPrimitive.Fallback
>;

function Avatar({ className, ...props }: AvatarRootProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        // Fixed: Replaced `size-8` with explicit `h-8 w-8`
        "relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full items-center justify-center",
        className,
      )}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: AvatarImageProps) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      // Fixed: Replaced `size-full` with `h-full w-full` and added `object-cover`
      className={cn("aspect-square h-full w-full object-cover", className)}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        // Fixed: Replaced `size-full` with `h-full w-full`
        "bg-muted flex h-full w-full items-center justify-center rounded-full",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarImage };

// ---- inlined from src/components/custom/blocks/AvatarStackBlock.tsx ----
const Plus = PlusIcon

// ==========================================
// AVATAR STACK & AVATAR GROUP
// A row of overlapping faces — the "people who…" cue under a headline or
// beside a count. Shows up to `max` faces, folds the rest into a "+N" disc,
// and takes an optional trailing action, like a follow button.
//
// Includes both the classic fan-out AvatarStack and the spring-shifted
// interactive AvatarGroup (inspired by animate-ui).
// ==========================================

export interface StackAvatar {
  src: string;
  alt?: string;
  fallback?: string;
  tooltip?: string;
  name?: string;
  designation?: string;
  role?: string;
}

export type AvatarStackSize = "sm" | "md" | "lg" | "xl";
export type AvatarStackVariant = "default" | "shift" | "zoom" | "spread";
export type AvatarStackType = "default" | "tooltip" | "tooltip-arrow";

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  src?: string;
  alt?: string;
  size?: AvatarStackSize;
  /** Colour of the ring around the face — match the surface it sits on. */
  ringClassName?: string;
}

const SIZES: Record<AvatarStackSize, { box: string; overlap: string; text: string }> = {
  sm: { box: "size-7", overlap: "-space-x-2", text: "text-[10px]" },
  md: { box: "size-9", overlap: "-space-x-2.5", text: "text-[11px]" },
  lg: { box: "size-11", overlap: "-space-x-3", text: "text-xs" },
  xl: { box: "size-12", overlap: "-space-x-3", text: "text-xs" },
};

/**
 * One face, the same disc the stack is built from. Powered by Radix AvatarAvatarstackblock Root so it
 * supports composable child components like AvatarImage & AvatarFallback, or shorthand src/alt.
 */
export const AvatarAvatarstackblock = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(
  (
    {
      src,
      alt = "",
      size = "md",
      ringClassName = "ring-card",
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <AvatarPrimitive.Root
      ref={ref}
      data-slot="avatar"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted ring-2 cursor-pointer transition-shadow",
        SIZES[size]?.box ?? "size-9",
        ringClassName,
        className,
      )}
      {...props}
    >
      {src ? (
        <>
          <AvatarPrimitive.Image
            src={src}
            alt={alt}
            className="aspect-square h-full w-full object-cover"
          />
          <AvatarPrimitive.Fallback className="bg-muted flex h-full w-full items-center justify-center rounded-full text-xs font-medium">
            {alt ? alt.slice(0, 2).toUpperCase() : ""}
          </AvatarPrimitive.Fallback>
        </>
      ) : (
        children
      )}
    </AvatarPrimitive.Root>
  ),
);
AvatarAvatarstackblock.displayName = "AvatarAvatarstackblock";

// ==========================================
// AVATAR GROUP (Animate UI Variant)
// Overlapping avatars that smoothly shift upward with spring physics on hover
// and a single gliding tooltip that tracks between avatars without dipping.
// ==========================================

export interface AvatarGroupTooltipProps {
  className?: string;
  children?: React.ReactNode;
  /** Designation or subtitle displayed underneath the name. */
  designation?: React.ReactNode;
  /** Alias for designation. */
  role?: React.ReactNode;
  layout?: boolean | "position" | "size" | "preserve-aspect";
}

/**
 * Marker component placed inside an AvatarAvatarstackblock to declare its hover tooltip content and designation.
 */
export function AvatarGroupTooltip(_props: AvatarGroupTooltipProps) {
  return null;
}
AvatarGroupTooltip.displayName = "AvatarGroupTooltip";

export interface AvatarGroupTooltipArrowProps extends React.HTMLAttributes<HTMLSpanElement> {
  tipRadius?: number;
}

export function AvatarGroupTooltipArrow({ className, ...props }: AvatarGroupTooltipArrowProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "fill-primary size-3 absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-45 bg-primary pointer-events-none data-[side='bottom']:translate-y-[1px] data-[side='right']:translate-x-[1px] data-[side='left']:translate-x-[-1px] data-[side='top']:translate-y-[-1px]",
        className,
      )}
      {...props}
    />
  );
}
AvatarGroupTooltipArrow.displayName = "AvatarGroupTooltipArrow";

/** A spring, or a fixed `duration` in seconds with a CSS easing or cubic-bezier points. */
export type AvatarTransition =
  | (SpringOptions & { type?: "spring" })
  | { duration: number; ease?: string | [number, number, number, number] };

const SHIFT_SPRING: AvatarTransition = { type: "spring", stiffness: 300, damping: 17 };
const TOOLTIP_SPRING: AvatarTransition = { type: "spring", stiffness: 300, damping: 35 };

function timingOf(transition: AvatarTransition): Timing {
  if ("duration" in transition) {
    const { duration, ease = "ease" } = transition;
    return {
      duration: duration * 1000,
      easing: Array.isArray(ease) ? `cubic-bezier(${ease.join(",")})` : ease,
    };
  }
  return springTiming(transition);
}

// First-load intro (DESIGN.md): faces scale and blur in one after another, left to
// right. Animates the individual `scale`/`opacity`/`filter` properties so it never
// fights the hover `transform`, and the backwards fill leaves no resting filter.
const ENTRANCE_CSS = `
@keyframes avara-avatar-in { from { opacity: 0; scale: 0.5; filter: blur(6px); } }
.avara-avatar-in > * { animation: avara-avatar-in 900ms cubic-bezier(0.22, 1, 0.36, 1) backwards; }
${Array.from({ length: 16 }, (_, i) => `.avara-avatar-in > :nth-child(${i + 1}) { animation-delay: ${i * 90}ms; }`).join(" ")}
.avara-avatar-in > :nth-child(n + 17) { animation-delay: 1440ms; }
@media (prefers-reduced-motion: reduce) { .avara-avatar-in > * { animation: none; } }
`;

const TOOLTIP_TEXT_CSS = `
@keyframes avatar-tooltip-text { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { [data-avatar-tooltip-text] { animation: none !important; } }
`;

/**
 * The tooltip, kept on screen through its exit: `tip` goes null the moment the
 * pointer leaves, and the last content stays until the animation out finishes.
 */
function FloatingTooltip({
  tip,
  tipKey,
  coords,
  timing,
  style,
}: {
  tip: TooltipItemData | null;
  tipKey: number | null;
  coords: { x: number; y: number } | null;
  timing: Timing;
  style?: React.CSSProperties;
}) {
  const [present, setPresent] = useState(false);
  if (tip && !present) setPresent(true);

  const last = useRef<{ tip: TooltipItemData; tipKey: number | null; x: number; y: number } | null>(null);
  if (tip && coords) last.current = { tip, tipKey, x: coords.x, y: coords.y };

  const ref = useRef<HTMLDivElement>(null);
  const running = useRef<Animation | null>(null);
  const open = Boolean(tip);
  const x = last.current?.x;
  const y = last.current?.y;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || x === undefined || y === undefined) return;
    const pose = (opacity: number, scale: number, lift: number) => ({
      opacity,
      transform: `translate3d(${x}px, ${y + lift}px, 0) scale(${scale})`,
    });
    const hidden = pose(0, 0.85, -4);
    // Interrupted mid-way, it carries on from where it is rather than restarting.
    const computed = getComputedStyle(el);
    const from = running.current ? { opacity: computed.opacity, transform: computed.transform } : hidden;
    running.current?.cancel();
    const animation = el.animate([from, open ? pose(1, 1, -14) : hidden], {
      ...timing,
      duration: prefersReducedMotion() ? 0 : timing.duration,
      fill: "both",
    });
    running.current = animation;
    if (!open) {
      animation.onfinish = () => {
        running.current = null;
        setPresent(false);
      };
    }
  }, [open, x, y, timing]);

  const shown = last.current;
  if (!present || !shown) return null;

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 9999,
        ...style,
      }}
    >
      <style>{TOOLTIP_TEXT_CSS}</style>
      <div className="-translate-x-1/2 -translate-y-full flex flex-col items-center">
        <div className="bg-primary text-primary-foreground z-50 w-fit max-w-xs rounded-md px-3.5 py-1.5 text-xs text-balance shadow-md flex items-center justify-center relative">
          <div className="overflow-hidden whitespace-nowrap py-0.5">
            <div
              key={shown.tipKey}
              className={cn(
                "flex flex-col",
                shown.tip.designation ? "items-start text-left" : "items-center text-center",
              )}
            >
              <span
                data-avatar-tooltip-text
                style={{ animation: "avatar-tooltip-text 0.36s cubic-bezier(0.16, 1, 0.3, 1) 0.06s backwards" }}
                className="font-semibold text-xs leading-tight tracking-tight text-primary-foreground whitespace-nowrap"
              >
                {shown.tip.title}
              </span>
              {shown.tip.designation && (
                <span
                  data-avatar-tooltip-text
                  style={{ animation: "avatar-tooltip-text 0.38s cubic-bezier(0.16, 1, 0.3, 1) 0.18s backwards" }}
                  className="text-[11px] text-primary-foreground/85 leading-tight mt-1 whitespace-nowrap"
                >
                  {shown.tip.designation}
                </span>
              )}
            </div>
          </div>
          <span
            className="fill-primary size-2.5 absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-45 bg-primary pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
}

export interface AvatarGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "translate"> {
  children?: React.ReactNode;
  invertOverlap?: boolean;
  translate?: string | number;
  transition?: AvatarTransition;
  tooltipTransition?: AvatarTransition;
  /** Whether to show the hover tooltip. Defaults to true. */
  showTooltip?: boolean;
  /** Alias for showTooltip. */
  tooltip?: boolean;
  /** Custom inline style passed to the floating tooltip container. */
  tooltipStyle?: React.CSSProperties;
}

interface TooltipItemData {
  title: React.ReactNode;
  designation?: React.ReactNode;
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      children,
      invertOverlap = true,
      translate = "-30%",
      transition = SHIFT_SPRING,
      tooltipTransition = TOOLTIP_SPRING,
      showTooltip = true,
      tooltip = true,
      tooltipStyle,
      style,
      className,
      ...props
    },
    ref,
  ) => {
    const isTooltipEnabled = showTooltip && tooltip;
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
    const [computedTheme, setComputedTheme] = useState<React.CSSProperties>({});
    const [mounted, setMounted] = useState(false);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const reduceMotion = usePrefersReducedMotion();
    const shift = useMemo(() => timingOf(transition), [transition]);
    const tooltipTiming = useMemo(() => timingOf(tooltipTransition), [tooltipTransition]);
    const lift = typeof translate === "number" ? `${translate}px` : translate;

    useEffect(() => {
      setMounted(true);
    }, []);

    const childArray = React.Children.toArray(children);
    const count = childArray.length;
    const tooltips: (TooltipItemData | null)[] = [];

    const updateCoords = useCallback((index: number) => {
      const el = itemRefs.current[index];
      if (el) {
        const rect = el.getBoundingClientRect();
        setCoords({
          x: rect.left + rect.width / 2 + (typeof window !== "undefined" ? window.scrollX : 0),
          y: rect.top + (typeof window !== "undefined" ? window.scrollY : 0),
        });
        if (typeof window !== "undefined") {
          const computed = window.getComputedStyle(el);
          const primary = computed.getPropertyValue("--primary").trim();
          const primaryFg = computed.getPropertyValue("--primary-foreground").trim();
          if (primary) {
            setComputedTheme({
              ["--primary" as string]: primary,
              ...(primaryFg ? { ["--primary-foreground" as string]: primaryFg } : {}),
            });
          }
        }
      }
    }, []);

    const handleMouseEnter = (index: number) => {
      setActiveIndex(index);
      updateCoords(index);
    };

    useEffect(() => {
      if (activeIndex === null) return;
      const onScrollOrResize = () => {
        updateCoords(activeIndex);
      };
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      return () => {
        window.removeEventListener("scroll", onScrollOrResize, true);
        window.removeEventListener("resize", onScrollOrResize);
      };
    }, [activeIndex, updateCoords]);

    return (
      <>
        <style>{ENTRANCE_CSS}</style>
        <div
          ref={ref}
          data-slot="avatar-group"
          className={cn("avara-avatar-in relative flex w-fit mx-auto items-center justify-center h-12 -space-x-3 py-20 px-6", className)}
          onMouseLeave={() => setActiveIndex(null)}
          {...props}
        >
          {childArray.map((child, index) => {
            if (!React.isValidElement(child)) return child;

            let tooltipNode: React.ReactNode = null;
            let designationNode: React.ReactNode = null;
            const childChildren = (child.props as any)?.children;
            let remainingChildren: React.ReactNode = childChildren;

            if (Array.isArray(childChildren)) {
              const nextArr: React.ReactNode[] = [];
              React.Children.forEach(childChildren, (nested) => {
                if (
                  React.isValidElement(nested) &&
                  (nested.type === AvatarGroupTooltip ||
                    (nested.type as any)?.displayName === "AvatarGroupTooltip")
                ) {
                  tooltipNode = (nested.props as any)?.children;
                  designationNode = (nested.props as any)?.designation || (nested.props as any)?.role;
                } else {
                  nextArr.push(nested);
                }
              });
              remainingChildren = nextArr;
            } else if (
              React.isValidElement(childChildren) &&
              (childChildren.type === AvatarGroupTooltip ||
                (childChildren.type as any)?.displayName === "AvatarGroupTooltip")
            ) {
              tooltipNode = (childChildren.props as any)?.children;
              designationNode = (childChildren.props as any)?.designation || (childChildren.props as any)?.role;
              remainingChildren = null;
            }

            tooltips[index] = tooltipNode ? { title: tooltipNode, designation: designationNode } : null;

            const cleanChild = React.cloneElement(child, {
              ...(child.props as any),
              children: remainingChildren,
            });

            const isHovered = activeIndex === index;

            return (
              <div
                key={index}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                data-slot="avatar-container"
                className="relative cursor-pointer select-none outline-none shrink-0"
                style={{
                  zIndex: invertOverlap ? count - index : index + 1,
                }}
                onMouseEnter={() => handleMouseEnter(index)}
                onFocus={() => handleMouseEnter(index)}
                onPointerMove={() => {
                  if (activeIndex === index) {
                    updateCoords(index);
                  }
                }}
              >
                <div
                  style={{
                    transform: isHovered ? `translateY(${lift})` : undefined,
                    transition: reduceMotion ? undefined : `transform ${shift.duration}ms ${shift.easing}`,
                  }}
                >
                  {cleanChild}
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating tooltip portaled outside to document.body to prevent flex layout shifts */}
        {mounted &&
          isTooltipEnabled &&
          typeof document !== "undefined" &&
          createPortal(
            <FloatingTooltip
              tip={activeIndex !== null && coords ? tooltips[activeIndex] : null}
              tipKey={activeIndex}
              coords={coords}
              timing={tooltipTiming}
              style={{ ...computedTheme, ...style, ...tooltipStyle }}
            />,
            document.body,
          )}
      </>
    );
  },
);
AvatarGroup.displayName = "AvatarGroup";

// ==========================================
// AVATAR STACK
// ==========================================

export type AvatarStackAction =
  | boolean
  | ((event: React.MouseEvent<HTMLElement>) => void)
  | { onClick?: (event: React.MouseEvent<HTMLElement>) => void; label?: string }
  | React.ReactNode;

export interface AvatarStackProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "translate"> {
  avatars: StackAvatar[];
  size?: AvatarStackSize;
  /** Presentation variant: `shift` (spring lift), `zoom` (scale up on hover, fixed gap), or `spread` (fan out to the right on hover). */
  variant?: AvatarStackVariant;
  /** Tooltip presentation type for `zoom` and `spread` variants: `default` (no tooltip), `tooltip` (clean tooltip), or `tooltip-arrow` (arrow pointer tooltip, the default). */
  type?: AvatarStackType;
  /** Invert overlapping order so the first avatar appears on top. */
  invertOverlap?: boolean;
  /** Vertical displacement when an avatar is hovered (e.g. "-30%"). */
  translate?: string | number;
  /** Faces shown before the rest fold into a count. */
  max?: number;
  /** Optional click handler when the folded `+N` counter disc is clicked. */
  onMoreClick?: (
    restCount: number,
    hiddenAvatars: StackAvatar[],
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  /** Colour of the gap between faces — match the surface they sit on. */
  ringClassName?: string;
  /** Trailing "+" action button: pass an `onClick` function `() => void`, `{ onClick, label }`, `true`, or custom `ReactNode`. */
  action?: AvatarStackAction;
  /** Faces slide apart a little when the stack is hovered. */
  spreadOnHover?: boolean;
  /** Pixel distance each subsequent avatar shifts to the right on hover. Defaults to 6. */
  spreadDistance?: number;
  /** Transition duration in milliseconds for slide/spread animations. Defaults to 500. */
  transitionDuration?: number;
  /** A hovered face rises above its neighbours and grows a touch, so it can be seen whole. */
  liftOnHover?: boolean;
  /** Whether to show a tooltip with the avatar's alt text on hover. Defaults to true. */
  showTooltip?: boolean;
  /** Alias for showTooltip. */
  tooltip?: boolean;
  /** Whether to display an arrow pointer on the tooltip. Defaults to false. */
  showTooltipArrow?: boolean;
  /** Custom inline style passed to the floating tooltip container. */
  tooltipStyle?: React.CSSProperties;
}

export const AvatarStack = React.forwardRef<HTMLDivElement, AvatarStackProps>(
  (
    {
      avatars,
      size = "md",
      variant = "default",
      type = "tooltip-arrow",
      invertOverlap = true,
      translate,
      max,
      onMoreClick,
      ringClassName = "ring-card",
      action,
      spreadOnHover,
      spreadDistance = 6,
      transitionDuration = 500,
      liftOnHover,
      showTooltip,
      tooltip,
      showTooltipArrow,
      tooltipStyle,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const [isHovered, setIsHovered] = useState(false);
    const [hoveredAvatarIndex, setHoveredAvatarIndex] = useState<number | string | null>(null);
    const s = SIZES[size] ?? SIZES.md;
    const hasMax = typeof max === "number" && max > 0;
    const shown = hasMax ? avatars.slice(0, max) : avatars;
    const hiddenAvatars = hasMax ? avatars.slice(max) : [];
    const rest = avatars.length - shown.length;

    const handleMoreClick = (e: React.MouseEvent<HTMLElement>) => {
      onMoreClick?.(rest, hiddenAvatars, e);
    };

    const isCustomActionElement = React.isValidElement(action);
    const hasAction = Boolean(action);

    const isActionConfigObject =
      typeof action === "object" &&
      action !== null &&
      !isCustomActionElement &&
      ("onClick" in action || "label" in action);

    const resolvedActionClick =
      typeof action === "function"
        ? action
        : isActionConfigObject
          ? (action as { onClick?: (event: React.MouseEvent<HTMLElement>) => void }).onClick
          : undefined;

    const resolvedActionLabel = isCustomActionElement
      ? (((action as React.ReactElement).props as Record<string, any>)?.[
          "aria-label"
        ] as string) ?? "Join the community"
      : isActionConfigObject
        ? (action as { label?: string }).label ?? "Join the community"
        : "Join the community";

    const renderedActionNode = isCustomActionElement ? (
      action
    ) : hasAction ? (
      <button
        type="button"
        aria-label={resolvedActionLabel}
        onClick={resolvedActionClick}
        className={cn(
          "group/action grid size-full place-items-center rounded-full bg-primary text-primary-foreground ring-2 transition-transform duration-300 hover:scale-110 cursor-pointer",
          ringClassName,
        )}
      >
        <Plus
          size={size === "sm" ? 13 : size === "lg" || size === "xl" ? 18 : 16}
          className="transition-transform duration-300 group-hover/action:rotate-90"
        />
      </button>
    ) : null;

    const isSpreadVariant = variant === "spread";
    const effectiveSpreadOnHover = spreadOnHover ?? isSpreadVariant;
    const effectiveLiftOnHover = liftOnHover ?? !isSpreadVariant;
    const effectiveTranslate = translate ?? (isSpreadVariant ? "-30%" : undefined);

    const resolvedShowTooltip =
      showTooltip !== undefined
        ? showTooltip
        : tooltip !== undefined
          ? tooltip
          : type === "default"
            ? false
            : true;
    const enableTooltip = resolvedShowTooltip && (tooltip ?? true);
    const effectiveShowTooltipArrow =
      showTooltipArrow !== undefined
        ? showTooltipArrow
        : type === "tooltip-arrow";
    const dist = spreadDistance;

    // Shift on hover variant (matches animate-ui behavior)
    if (variant === "shift") {
      return (
        <AvatarGroup
          ref={ref}
          invertOverlap={invertOverlap}
          translate={translate ?? "-30%"}
          showTooltip={enableTooltip}
          className={cn(s.overlap, className)}
          style={style}
          tooltipStyle={tooltipStyle ?? style}
          {...props}
        >
          {shown.map((a, i) => (
            <AvatarAvatarstackblock
              key={i}
              className={cn(s.box, "border-[3px] border-card ring-0 cursor-pointer", ringClassName)}
            >
              <img src={a.src} alt={a.alt ?? a.name ?? ""} className="h-full w-full object-cover" />
              {(enableTooltip && (a.tooltip || a.alt || a.name)) && (
                <AvatarGroupTooltip designation={a.designation || a.role}>
                  {a.name || a.tooltip || a.alt}
                </AvatarGroupTooltip>
              )}
            </AvatarAvatarstackblock>
          ))}
          {rest > 0 && (
            <AvatarAvatarstackblock
              onClick={handleMoreClick}
              className={cn(
                s.box,
                "border-[3px] border-card ring-0 bg-muted text-muted-foreground font-semibold text-xs flex items-center justify-center cursor-pointer",
                ringClassName,
              )}
            >
              +{rest}
              {enableTooltip && (
                <AvatarGroupTooltip>+{rest} more</AvatarGroupTooltip>
              )}
            </AvatarAvatarstackblock>
          )}
          {renderedActionNode && (
            <AvatarAvatarstackblock
              className={cn(
                s.box,
                "border-[3px] border-card ring-0 bg-transparent flex items-center justify-center cursor-pointer overflow-visible",
                ringClassName,
              )}
            >
              {renderedActionNode}
              {enableTooltip && resolvedActionLabel && (
                <AvatarGroupTooltip>{resolvedActionLabel}</AvatarGroupTooltip>
              )}
            </AvatarAvatarstackblock>
          )}
        </AvatarGroup>
      );
    }

    const totalItemsCount = shown.length + (rest > 0 ? 1 : 0) + (renderedActionNode ? 1 : 0);
    const centerIndex = (totalItemsCount - 1) / 2;

    // Default variant: smooth centered fan-out spread on hover & z-index elevation on hover
    return (
      <>
      <style>{ENTRANCE_CSS}</style>
      <div
        ref={ref}
        {...props}
        className={cn("avara-avatar-in group flex w-fit mx-auto items-center justify-center py-20 px-6", s.overlap, className)}
        style={style}
        onMouseEnter={(e) => {
          setIsHovered(true);
          props.onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
          setHoveredAvatarIndex(null);
          props.onMouseLeave?.(e);
        }}
      >
        {shown.map((a, i) => {
          const shiftX = isHovered && effectiveSpreadOnHover ? (i - centerIndex) * dist : 0;
          const isThisHovered = hoveredAvatarIndex === i;
          const currentZIndex = isThisHovered ? 50 : shown.length - i;
          const shiftY = isThisHovered && effectiveTranslate ? (typeof effectiveTranslate === "number" ? `${effectiveTranslate}px` : effectiveTranslate) : "0px";
          const avatarElement = (
            <span
              key={a.src}
              onMouseEnter={() => setHoveredAvatarIndex(i)}
              onMouseLeave={() => setHoveredAvatarIndex(null)}
              className={cn(
                "relative grid shrink-0 place-items-center overflow-hidden rounded-full ring-2 cursor-pointer bg-muted outline-none",
                s.box,
                ringClassName,
              )}
              style={
                enableTooltip
                  ? {
                      transform: effectiveLiftOnHover && isThisHovered ? "scale(1.15)" : "scale(1)",
                      transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
                    }
                  : {
                      transform: `translateX(${shiftX}px) translateY(${shiftY}) ${effectiveLiftOnHover && isThisHovered ? "scale(1.15)" : "scale(1)"}`,
                      zIndex: currentZIndex,
                      transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease, z-index 0ms`,
                    }
              }
            >
              <img src={a.src} alt={a.alt ?? ""} className="h-full w-full object-cover" />
            </span>
          );

          const title = a.name ?? a.alt ?? a.tooltip;
          const designation = a.designation ?? a.role;

          if (enableTooltip && title) {
            return (
              <Tooltip key={a.src} delayDuration={50}>
                <TooltipTrigger
                  className={cn("inline-block relative outline-none", isThisHovered && "!z-50")}
                  style={{
                    transform: `translateX(${shiftX}px) translateY(${shiftY})`,
                    zIndex: currentZIndex,
                    transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1), z-index 0ms`,
                  }}
                  onMouseEnter={() => setHoveredAvatarIndex(i)}
                  onMouseLeave={() => setHoveredAvatarIndex(null)}
                >
                  {avatarElement}
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  showArrow={effectiveShowTooltipArrow}
                  animated={effectiveShowTooltipArrow ? "pop" : undefined}
                  style={tooltipStyle ?? style}
                >
                  <div
                    className={cn(
                      "flex flex-col",
                      designation ? "items-start text-left" : "items-center text-center",
                    )}
                  >
                    <span className="font-semibold text-xs leading-tight whitespace-nowrap">{title}</span>
                    {designation && (
                      <span className="text-[10px] opacity-80 whitespace-nowrap mt-0.5">{designation}</span>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          }

          return avatarElement;
        })}
        {rest > 0 && (() => {
          const restIndex = shown.length;
          const shiftRestX = isHovered && effectiveSpreadOnHover ? (restIndex - centerIndex) * dist : 0;
          const isRestHovered = hoveredAvatarIndex === "rest";
          const shiftRestY = isRestHovered && effectiveTranslate ? (typeof effectiveTranslate === "number" ? `${effectiveTranslate}px` : effectiveTranslate) : "0px";
          const restElement = (
            <button
              type="button"
              onClick={handleMoreClick}
              onMouseEnter={() => setHoveredAvatarIndex("rest")}
              onMouseLeave={() => setHoveredAvatarIndex(null)}
              className={cn(
                "relative grid shrink-0 place-items-center overflow-hidden rounded-full ring-2 cursor-pointer bg-primary font-semibold text-primary-foreground outline-none",
                s.box,
                s.text,
                ringClassName,
              )}
              style={
                enableTooltip
                  ? {
                      transform: effectiveLiftOnHover && isRestHovered ? "scale(1.15)" : "scale(1)",
                      transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
                    }
                  : {
                      transform: `translateX(${shiftRestX}px) translateY(${shiftRestY}) ${effectiveLiftOnHover && isRestHovered ? "scale(1.15)" : "scale(1)"}`,
                      zIndex: isRestHovered ? 50 : 0,
                      transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
                    }
              }
            >
              +{rest}
            </button>
          );

          if (enableTooltip) {
            return (
              <Tooltip key="rest-count" delayDuration={50}>
                <TooltipTrigger
                  className={cn("inline-block relative outline-none", isRestHovered && "!z-50")}
                  style={{
                    transform: `translateX(${shiftRestX}px) translateY(${shiftRestY})`,
                    zIndex: isRestHovered ? 50 : 0,
                    transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1), z-index 0ms`,
                  }}
                  onMouseEnter={() => setHoveredAvatarIndex("rest")}
                  onMouseLeave={() => setHoveredAvatarIndex(null)}
                >
                  {restElement}
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  showArrow={effectiveShowTooltipArrow}
                  animated={effectiveShowTooltipArrow ? "pop" : undefined}
                  style={tooltipStyle ?? style}
                >
                  <div className="flex flex-col items-center text-center">
                    <span className="font-semibold text-xs leading-tight whitespace-nowrap">+{rest} more</span>
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          }

          return restElement;
        })()}
        {renderedActionNode && (() => {
          const actionIndex = shown.length + (rest > 0 ? 1 : 0);
          const shiftActionX = isHovered && effectiveSpreadOnHover ? (actionIndex - centerIndex) * dist : 0;
          return (
            <span
              onMouseEnter={() => setHoveredAvatarIndex("action")}
              onMouseLeave={() => setHoveredAvatarIndex(null)}
              className={cn(
                "relative grid shrink-0 place-items-center overflow-visible rounded-full ring-0 cursor-pointer",
                s.box,
                hoveredAvatarIndex === "action" && "scale-110",
              )}
              style={{
                transform: `translateX(${shiftActionX}px) translateY(${hoveredAvatarIndex === "action" && effectiveTranslate ? (typeof effectiveTranslate === "number" ? `${effectiveTranslate}px` : effectiveTranslate) : "0px"})`,
                zIndex: hoveredAvatarIndex === "action" ? 50 : 0,
                transition: `transform ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
              }}
            >
              {renderedActionNode}
            </span>
          );
        })()}
      </div>
      </>
    );
  },
);
AvatarStack.displayName = "AvatarStack";

export type RibbonDriftColor =
  | "primary"
  | "indigo"
  | "rose"
  | "emerald"
  | "lavender"
  | "amber"
  | "violet"
  | "zinc"
  | (string & {});

export interface RibbonDriftPromo {
  title?: string;
  body?: string;
  href?: string;
  onClick?: () => void;
  avatars?: (string | StackAvatar)[];
}

export interface RibbonDriftLogo {
  href?: string;
  logo?: React.ReactNode | string;
  logoDark?: string;
  brandName?: string;
  brandAccent?: string;
}

export interface RibbonDriftProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Main character or illustration image URL centered on the card */
  image?: string;
  /** Image alt text */
  imageAlt?: string;
  /** Custom logo or badge element shown at the top-right pill */
  badge?: React.ReactNode;
  /** Brand logo (image URL string or custom ReactNode / SVG). Defaults to self-contained vector Avara icon */
  logo?: React.ReactNode | string;
  /** Dark mode brand logo image URL */
  logoDark?: string;
  /** Link URL for the brand logo */
  logoHref?: string;
  /** Brand name text (default: "Avara") */
  brandName?: string;
  /** Brand accent text (default: "UI") */
  brandAccent?: string;
  /** Logo configuration when not using individual props or a custom badge node */
  logoConfig?: RibbonDriftLogo;
  /** Floating top marquee ribbon items (-7deg tilt) */
  ribbonsTop?: string[];
  /** Floating bottom marquee ribbon items (+5deg tilt, reverse direction) */
  ribbonsBottom?: string[];
  /** Floating promo card data at the bottom (pass null to hide) */
  promo?: RibbonDriftPromo | null;
  /** Color theme palette */
  color?: RibbonDriftColor;
  /** Custom corner radius value or class */
  rounded?: string | number;
  /** Display variant: "default" (3D illustration hero card) or "cross-logos" (criss-crossing brand ribbons) */
  variant?: "default" | "cross-logos";
  /** Layout alias for variant */
  layout?: "default" | "cross-logos";
  /** Title text when using the cross-logos variant */
  title?: React.ReactNode;
  /** Custom background color for cross-logos variant (default: "#F8C83C") */
  bgColor?: string;
  /** Brand items for top ribbon in cross-logos variant */
  logosTop?: RibbonBrandItem[];
  /** Brand items for bottom ribbon in cross-logos variant */
  logosBottom?: RibbonBrandItem[];
  /** Crossing angle in degrees for cross-logos variant (default: 5.5) */
  angle?: number;
  /** Marquee speed in seconds for cross-logos variant (default: 48) */
  speed?: number;
  /** Marquee speed in seconds (default: 48) */
  marqueeDuration?: number;
  /** Pause marquee scrolling when hovering the card (default: false) */
  pauseOnHover?: boolean;
}

const defaultImage =
  "https://cdn.21st.dev/assets/mirror/ab/abf67d1371f83774dc38dba3d5ac9f4778b322b7f6a5f1bc0eb3ccf15939fda0.webp";

const defaultRibbonsTop = [
  "Interviews run day and night",
  "Every applicant, the same questions",
  "Recordings ready for your review",
];

const defaultRibbonsBottom = [
  "Qualified candidates, interviewed in minutes",
  "Your first round, handled",
  "You make every hiring decision",
];

const defaultAvatars: StackAvatar[] = [
  {
    src: "https://cdn.21st.dev/assets/mirror/f1/f12ea1beda827d1fa6f73fee23fc7de81242a2f7d176c7c48dfc3a4ce79167d8.webp",
    alt: "Ana Watson",
    name: "Ana Watson",
    designation: "Founder & CEO",
  },
  {
    src: "https://cdn.21st.dev/assets/mirror/85/852933029b1e73ac1b01a3172ea778c7cd9cf8f910673c3733d84e5203a81565.webp",
    alt: "Tom Hardy",
    name: "Tom Hardy",
    designation: "Co-Founder & CTO",
  },
  {
    src: "https://cdn.21st.dev/assets/mirror/a3/a3787f59f8b63df50ee6a4cf8525fd407cbdb70f3786bc5ca872b01f2fec269d.webp",
    alt: "Mara Jade",
    name: "Mara Jade",
    designation: "Managing Director",
  },
];

const defaultPromo: RibbonDriftPromo = {
  title: "Interviews run day and night",
  body: "See who qualified while you were away",
  href: "#",
  avatars: defaultAvatars,
};

function formatRadius(radius?: string | number): string | undefined {
  if (radius === undefined || radius === null) return undefined;
  if (typeof radius === "number") return `${radius}px`;
  if (/^\d+(\.\d+)?$/.test(radius)) return `${radius}px`;
  if (/^[0-9]+(px|rem|em|%|vh|vw)$/.test(radius)) return radius;
  if (radius.startsWith("var(")) return radius;
  return undefined;
}

const colorMap: Record<string, { primary: string; secondary: string }> = {
  primary: {
    primary: "var(--primary, #6366f1)",
    secondary: "color-mix(in oklab, var(--primary, #6366f1) 70%, white)",
  },
  default: {
    primary: "var(--primary, #6366f1)",
    secondary: "color-mix(in oklab, var(--primary, #6366f1) 70%, white)",
  },
  indigo: { primary: "#6366f1", secondary: "#a855f7" },
  rose: { primary: "#f43f5e", secondary: "#fb7185" },
  emerald: { primary: "#10b981", secondary: "#34d399" },
  lavender: { primary: "#9b8afb", secondary: "#c4b5fd" },
  amber: { primary: "#f59e0b", secondary: "#fbbf24" },
  violet: { primary: "#8b5cf6", secondary: "#c084fc" },
  zinc: { primary: "#71717a", secondary: "#a1a1aa" },
};

const fallbackProfiles = [
  { name: "Ana Watson", designation: "Founder & CEO" },
  { name: "Tom Hardy", designation: "Co-Founder & CTO" },
  { name: "Mara Jade", designation: "Managing Director" },
  { name: "Sarah Miller", designation: "Product Lead" },
  { name: "David Chen", designation: "Design Lead" },
  { name: "Elena Rostova", designation: "Talent Acquisition" },
];

export function RibbonDriftBlock(props: RibbonDriftProps) {
  if (props.variant === "cross-logos" || props.layout === "cross-logos") {
    const {
      variant: _variant,
      layout: _layout,
      title,
      logosTop,
      logosBottom,
      bgColor,
      speed,
      angle,
      pauseOnHover,
      rounded,
      className,
      style,
      ...rest
    } = props;
    return (
      <RibbonLogos
        title={title}
        logosTop={logosTop}
        logosBottom={logosBottom}
        color={props.color}
        bgColor={bgColor}
        speed={speed ?? props.marqueeDuration}
        angle={angle}
        pauseOnHover={pauseOnHover}
        rounded={rounded}
        className={className}
        style={style}
        {...rest}
      />
    );
  }

  const {
    image = defaultImage,
    imageAlt = "Feature illustration",
    badge,
    logo,
    logoDark,
    logoHref,
    brandName,
    brandAccent,
    logoConfig,
    ribbonsTop = defaultRibbonsTop,
    ribbonsBottom = defaultRibbonsBottom,
    promo = defaultPromo,
    color = "primary",
    rounded,
    marqueeDuration = 48,
    pauseOnHover = false,
    // cross-logos-only props: keep them (and the ReactNode `title`) off the <aside>
    variant: _variant,
    layout: _layout,
    title: _title,
    className,
    style,
    ...restProps
  } = props;
  const effectiveLogo = logo !== undefined ? logo : logoConfig?.logo;
  const effectiveLogoDark =
    logoDark !== undefined ? logoDark : logoConfig?.logoDark;
  const effectiveHref =
    logoHref !== undefined ? logoHref : (logoConfig?.href ?? "#");
  const effectiveBrandName =
    brandName !== undefined ? brandName : (logoConfig?.brandName ?? "Avara");
  const effectiveBrandAccent =
    brandAccent !== undefined ? brandAccent : (logoConfig?.brandAccent ?? "UI");

  const dynamicRadius = formatRadius(rounded);
  const cardRadiusStyle: React.CSSProperties = dynamicRadius
    ? { borderRadius: dynamicRadius }
    : {};

  const isDefault = isDefaultAccent(color);
  const resolvedHex = !isDefault
    ? resolveAccent(color) ?? (color.startsWith("#") ? color : colorMap[color]?.primary)
    : null;
  const dynamicAccent = accentStyle(color);

  const themeVars = isDefault
    ? colorMap.primary
    : {
        primary: resolvedHex || color,
        secondary:
          colorMap[color]?.secondary ||
          `color-mix(in oklab, ${resolvedHex || color} 70%, white)`,
      };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ribbonKeyframes }} />
      <aside
        className={cn(
          "group/drift relative isolate w-full max-w-full min-w-0 flex-1 min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] overflow-hidden bg-[#f4f4f8] dark:bg-[#0d0d10] border border-black/5 dark:border-white/5 rounded-3xl",
          typeof rounded === "string" && !dynamicRadius ? rounded : "",
          className,
        )}
        style={{
          ...cardRadiusStyle,
          ...dynamicAccent,
          ...style,
          // Custom color variables for ambient gradient & diamond separators
          ["--drift-primary" as string]: themeVars.primary,
          ["--drift-secondary" as string]: themeVars.secondary,
        }}
        {...restProps}
      >
        {/* Animated ambient gradient background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-[ribbon-drift-bg_24s_ease-in-out_infinite_alternate] bg-[length:140%_140%] bg-[radial-gradient(70%_55%_at_15%_20%,color-mix(in_oklab,var(--drift-primary)_28%,transparent),transparent_70%),radial-gradient(65%_55%_at_90%_85%,color-mix(in_oklab,var(--drift-secondary)_30%,transparent),transparent_70%),linear-gradient(160deg,#fafafd,#ececf5_40%,#fff_60%,#e6e6f0)] motion-reduce:animate-none dark:bg-[radial-gradient(70%_55%_at_15%_20%,color-mix(in_oklab,var(--drift-primary)_20%,transparent),transparent_70%),radial-gradient(65%_55%_at_90%_85%,color-mix(in_oklab,var(--drift-secondary)_18%,transparent),transparent_70%),linear-gradient(160deg,#23232c,#111116_40%,#2a2a35_60%,#0c0c10)] pointer-events-none"
        />

        {/* Top Marquee Ribbon (-7deg, Layer z-1 behind character) */}
        {ribbonsTop && ribbonsTop.length > 0 && (
          <RibbonTrack
            items={ribbonsTop}
            className="top-[48%] sm:top-[50%] z-[1] -rotate-[7deg]"
            duration={marqueeDuration}
            pauseOnHover={pauseOnHover}
          />
        )}

        {/* Central 3D Illustration / Character (Layer z-2) */}
        {image && (
          <div className="absolute inset-[4%_6%_10%] z-[2] pointer-events-none flex items-end justify-center">
            <img
              src={image}
              alt={imageAlt}
              decoding="async"
              className="size-full object-contain object-bottom select-none"
            />
          </div>
        )}

        {/* Bottom Marquee Ribbon (+5deg reverse, Layer z-3 in front of character) */}
        {ribbonsBottom && ribbonsBottom.length > 0 && (
          <RibbonTrack
            items={ribbonsBottom}
            className="top-[62%] sm:top-[63%] z-[3] rotate-[5deg]"
            reverse
            duration={marqueeDuration}
            pauseOnHover={pauseOnHover}
          />
        )}

        {/* Top-Right Logo Badge (Layer z-5) */}
        <div className="absolute right-3.5 top-3.5 z-[5] flex items-center rounded-full border border-white/70 bg-white/70 px-3.5 py-1.5 sm:px-4 sm:py-2 backdrop-blur-xl dark:border-white/15 dark:bg-[#131316]/70">
          {badge ? (
            badge
          ) : (
            <RibbonLogo
              logo={effectiveLogo}
              logoDark={effectiveLogoDark}
              href={effectiveHref}
              brandName={effectiveBrandName}
              brandAccent={effectiveBrandAccent}
            />
          )}
        </div>

        {/* Bottom Floating Promo Card (Layer z-4) */}
        {promo && (
          <PromoCard
            promo={promo}
            rounded={rounded}
            tooltipStyle={dynamicAccent}
          />
        )}
      </aside>
    </>
  );
}

// ---------------------------------------------------------------------------
// SUB-COMPONENTS
// ---------------------------------------------------------------------------

function RibbonTrack({
  items,
  className = "",
  reverse = false,
  duration = 48,
  pauseOnHover = false,
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
  duration?: number;
  pauseOnHover?: boolean;
}) {
  if (!items.length) return null;
  const row = [...items, ...items, ...items, ...items];

  return (
    <div
      className={cn(
        "pointer-events-none absolute -left-[15%] w-[130%] sm:-left-[20%] sm:w-[140%] max-w-none overflow-hidden whitespace-nowrap border-y border-white/70 bg-white/60 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-[#1b1b22] backdrop-blur-md dark:border-white/15 dark:bg-[#131316]/60 dark:text-[#ececf1] select-none",
        className,
      )}
    >
      <div
        style={{ animationDuration: `${duration}s` }}
        className={cn(
          "flex w-max animate-[ribbon-drift-marquee_48s_linear_infinite] motion-reduce:animate-none",
          reverse && "[animation-direction:reverse]",
          pauseOnHover && "group-hover/drift:[animation-play-state:paused]",
        )}
      >
        {[0, 1].map((half) => (
          <span key={half} className="flex" aria-hidden={half === 1}>
            {row.map((text, i) => (
              <span key={i} className="inline-flex items-center" aria-hidden={half === 1 || i >= items.length}>
                {text}
                <span className="mx-[18px] bg-gradient-to-br from-[var(--drift-primary)] to-[var(--drift-secondary)] bg-clip-text text-transparent select-none">
                  ✦
                </span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Self-contained vector SVG logo icon for Avara UI.
 * Embedded directly to prevent broken / missing asset errors when consumers install the component.
 */
export function DefaultBrandIcon({
  className = "size-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 810 810"
      className={cn("size-5 rounded-[5px] shrink-0", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        width="810"
        height="810"
        rx="160"
        fill="var(--drift-primary, #6366f1)"
      />
      <g
        fill="#000000"
        fillOpacity={0.35}
        transform="translate(168.704335, 726.778189)"
      >
        <path d="M 67.21875 -12.15625 L 67.21875 -26.25 C 67.21875 -34.351562 63.164062 -38.40625 55.0625 -38.40625 L 40.96875 -38.40625 C 32.863281 -38.40625 28.8125 -42.460938 28.8125 -50.578125 L 28.8125 -160.6875 C 28.8125 -168.789062 32.863281 -172.84375 40.96875 -172.84375 L 189.5 -172.84375 C 197.601562 -172.84375 201.65625 -168.789062 201.65625 -160.6875 L 201.65625 -50.578125 C 201.65625 -42.460938 205.710938 -38.40625 213.828125 -38.40625 L 227.90625 -38.40625 C 236.019531 -38.40625 240.078125 -42.460938 240.078125 -50.578125 L 240.078125 -64.65625 C 240.078125 -72.769531 244.128906 -76.828125 252.234375 -76.828125 L 273.359375 -76.828125 C 281.472656 -76.828125 285.53125 -80.878906 285.53125 -88.984375 L 285.53125 -241.34375 C 285.53125 -249.457031 281.472656 -253.515625 273.359375 -253.515625 L 259.28125 -253.515625 C 251.164062 -253.515625 247.109375 -257.566406 247.109375 -265.671875 L 247.109375 -279.765625 C 247.109375 -287.867188 243.054688 -291.921875 234.953125 -291.921875 L 124.84375 -291.921875 C 116.726562 -291.921875 112.671875 -295.976562 112.671875 -304.09375 L 112.671875 -318.171875 C 112.671875 -326.285156 108.617188 -330.34375 100.515625 -330.34375 L 86.421875 -330.34375 C 78.316406 -330.34375 74.265625 -334.394531 74.265625 -342.5 L 74.265625 -355.9375 C 74.265625 -364.476562 69.992188 -368.75 61.453125 -368.75 L 48.65625 -368.75 C 40.113281 -368.75 35.84375 -373.015625 35.84375 -381.546875 L 35.84375 -509.59375 C 35.84375 -518.113281 40.113281 -522.375 48.65625 -522.375 L 61.453125 -522.375 C 69.992188 -522.375 74.265625 -526.644531 74.265625 -535.1875 L 74.265625 -548.625 C 74.265625 -556.726562 78.316406 -560.78125 86.421875 -560.78125 L 100.515625 -560.78125 C 108.617188 -560.78125 112.671875 -564.835938 112.671875 -572.953125 L 112.671875 -587.03125 C 112.671875 -595.144531 116.726562 -599.203125 124.84375 -599.203125 L 362.984375 -599.203125 C 371.097656 -599.203125 375.15625 -595.144531 375.15625 -587.03125 L 375.15625 -572.953125 C 375.15625 -564.835938 379.207031 -560.78125 387.3125 -560.78125 L 433.40625 -560.78125 C 441.519531 -560.78125 445.578125 -556.726562 445.578125 -548.625 L 445.578125 -438.53125 C 445.578125 -430.414062 441.519531 -426.359375 433.40625 -426.359375 L 336.09375 -426.359375 C 327.988281 -426.359375 323.9375 -430.414062 323.9375 -438.53125 L 323.9375 -452.609375 C 323.9375 -460.722656 319.878906 -464.78125 311.765625 -464.78125 L 297.6875 -464.78125 C 289.582031 -464.78125 285.53125 -468.832031 285.53125 -476.9375 L 285.53125 -548.625 C 285.53125 -556.726562 281.472656 -560.78125 273.359375 -560.78125 L 259.28125 -560.78125 C 251.164062 -560.78125 247.109375 -556.726562 247.109375 -548.625 L 247.109375 -534.546875 C 247.109375 -526.429688 243.054688 -522.375 234.953125 -522.375 L 220.859375 -522.375 C 212.753906 -522.375 208.703125 -518.328125 208.703125 -510.234375 L 208.703125 -380.90625 C 208.703125 -372.800781 212.753906 -368.75 220.859375 -368.75 L 241.34375 -368.75 C 249.457031 -368.75 253.515625 -364.691406 253.515625 -356.578125 L 253.515625 -342.5 C 253.515625 -334.394531 257.566406 -330.34375 265.671875 -330.34375 L 369.390625 -330.34375 C 377.492188 -330.34375 381.546875 -326.285156 381.546875 -318.171875 L 381.546875 -304.09375 C 381.546875 -295.976562 385.601562 -291.921875 393.71875 -291.921875 L 407.796875 -291.921875 C 415.910156 -291.921875 419.96875 -287.867188 419.96875 -279.765625 L 419.96875 -266.3125 C 419.96875 -257.78125 424.234375 -253.515625 432.765625 -253.515625 L 445.578125 -253.515625 C 454.109375 -253.515625 458.375 -249.242188 458.375 -240.703125 L 458.375 -89.625 C 458.375 -81.09375 454.109375 -76.828125 445.578125 -76.828125 L 432.765625 -76.828125 C 424.234375 -76.828125 419.96875 -72.554688 419.96875 -64.015625 L 419.96875 -50.578125 C 419.96875 -42.460938 415.910156 -38.40625 407.796875 -38.40625 L 393.71875 -38.40625 C 385.601562 -38.40625 381.546875 -34.351562 381.546875 -26.25 L 381.546875 -12.15625 C 381.546875 -4.050781 377.707031 0 370.03125 0 L 78.75 0 C 71.0625 0 67.21875 -4.050781 67.21875 -12.15625 Z" />
      </g>
      <g
        fill="#ffffff"
        transform="translate(158.204336, 714.699315)"
      >
        <path d="M 67.21875 -12.15625 L 67.21875 -26.25 C 67.21875 -34.351562 63.164062 -38.40625 55.0625 -38.40625 L 40.96875 -38.40625 C 32.863281 -38.40625 28.8125 -42.460938 28.8125 -50.578125 L 28.8125 -160.6875 C 28.8125 -168.789062 32.863281 -172.84375 40.96875 -172.84375 L 189.5 -172.84375 C 197.601562 -172.84375 201.65625 -168.789062 201.65625 -160.6875 L 201.65625 -50.578125 C 201.65625 -42.460938 205.710938 -38.40625 213.828125 -38.40625 L 227.90625 -38.40625 C 236.019531 -38.40625 240.078125 -42.460938 240.078125 -50.578125 L 240.078125 -64.65625 C 240.078125 -72.769531 244.128906 -76.828125 252.234375 -76.828125 L 273.359375 -76.828125 C 281.472656 -76.828125 285.53125 -80.878906 285.53125 -88.984375 L 285.53125 -241.34375 C 285.53125 -249.457031 281.472656 -253.515625 273.359375 -253.515625 L 259.28125 -253.515625 C 251.164062 -253.515625 247.109375 -257.566406 247.109375 -265.671875 L 247.109375 -279.765625 C 247.109375 -287.867188 243.054688 -291.921875 234.953125 -291.921875 L 124.84375 -291.921875 C 116.726562 -291.921875 112.671875 -295.976562 112.671875 -304.09375 L 112.671875 -318.171875 C 112.671875 -326.285156 108.617188 -330.34375 100.515625 -330.34375 L 86.421875 -330.34375 C 78.316406 -330.34375 74.265625 -334.394531 74.265625 -342.5 L 74.265625 -355.9375 C 74.265625 -364.476562 69.992188 -368.75 61.453125 -368.75 L 48.65625 -368.75 C 40.113281 -368.75 35.84375 -373.015625 35.84375 -381.546875 L 35.84375 -509.59375 C 35.84375 -518.113281 40.113281 -522.375 48.65625 -522.375 L 61.453125 -522.375 C 69.992188 -522.375 74.265625 -526.644531 74.265625 -535.1875 L 74.265625 -548.625 C 74.265625 -556.726562 78.316406 -560.78125 86.421875 -560.78125 L 100.515625 -560.78125 C 108.617188 -560.78125 112.671875 -564.835938 112.671875 -572.953125 L 112.671875 -587.03125 C 112.671875 -595.144531 116.726562 -599.203125 124.84375 -599.203125 L 362.984375 -599.203125 C 371.097656 -599.203125 375.15625 -595.144531 375.15625 -587.03125 L 375.15625 -572.953125 C 375.15625 -564.835938 379.207031 -560.78125 387.3125 -560.78125 L 433.40625 -560.78125 C 441.519531 -560.78125 445.578125 -556.726562 445.578125 -548.625 L 445.578125 -438.53125 C 445.578125 -430.414062 441.519531 -426.359375 433.40625 -426.359375 L 336.09375 -426.359375 C 327.988281 -426.359375 323.9375 -430.414062 323.9375 -438.53125 L 323.9375 -452.609375 C 323.9375 -460.722656 319.878906 -464.78125 311.765625 -464.78125 L 297.6875 -464.78125 C 289.582031 -464.78125 285.53125 -468.832031 285.53125 -476.9375 L 285.53125 -548.625 C 285.53125 -556.726562 281.472656 -560.78125 273.359375 -560.78125 L 259.28125 -560.78125 C 251.164062 -560.78125 247.109375 -556.726562 247.109375 -548.625 L 247.109375 -534.546875 C 247.109375 -526.429688 243.054688 -522.375 234.953125 -522.375 L 220.859375 -522.375 C 212.753906 -522.375 208.703125 -518.328125 208.703125 -510.234375 L 208.703125 -380.90625 C 208.703125 -372.800781 212.753906 -368.75 220.859375 -368.75 L 241.34375 -368.75 C 249.457031 -368.75 253.515625 -364.691406 253.515625 -356.578125 L 253.515625 -342.5 C 253.515625 -334.394531 257.566406 -330.34375 265.671875 -330.34375 L 369.390625 -330.34375 C 377.492188 -330.34375 381.546875 -326.285156 381.546875 -318.171875 L 381.546875 -304.09375 C 381.546875 -295.976562 385.601562 -291.921875 393.71875 -291.921875 L 407.796875 -291.921875 C 415.910156 -291.921875 419.96875 -287.867188 419.96875 -279.765625 L 419.96875 -266.3125 C 419.96875 -257.78125 424.234375 -253.515625 432.765625 -253.515625 L 445.578125 -253.515625 C 454.109375 -253.515625 458.375 -249.242188 458.375 -240.703125 L 458.375 -89.625 C 458.375 -81.09375 454.109375 -76.828125 445.578125 -76.828125 L 432.765625 -76.828125 C 424.234375 -76.828125 419.96875 -72.554688 419.96875 -64.015625 L 419.96875 -50.578125 C 419.96875 -42.460938 415.910156 -38.40625 407.796875 -38.40625 L 393.71875 -38.40625 C 385.601562 -38.40625 381.546875 -34.351562 381.546875 -26.25 L 381.546875 -12.15625 C 381.546875 -4.050781 377.707031 0 370.03125 0 L 78.75 0 C 71.0625 0 67.21875 -4.050781 67.21875 -12.15625 Z" />
      </g>
    </svg>
  );
}

function RibbonLogo({
  logo,
  logoDark,
  href = "#",
  brandName = "Avara",
  brandAccent = "UI",
}: {
  logo?: React.ReactNode | string;
  logoDark?: string;
  href?: string;
  brandName?: string;
  brandAccent?: string;
}) {
  const renderedLogo = logo ? (
    typeof logo === "string" ? (
      <>
        <img
          src={logo}
          alt={brandName || "Logo"}
          className={cn(
            "h-5 sm:h-6 w-auto object-contain",
            logoDark ? "dark:hidden" : ""
          )}
        />
        {logoDark && (
          <img
            src={logoDark}
            alt={brandName || "Logo"}
            className="h-5 sm:h-6 hidden w-auto object-contain dark:block"
          />
        )}
      </>
    ) : (
      <div className="inline-flex items-center shrink-0">{logo}</div>
    )
  ) : (
    <DefaultBrandIcon className="size-5 rounded-md shrink-0" />
  );

  return (
    <a
      href={href}
      onClick={(e) => {
        if (!href || href === "#") e.preventDefault();
      }}
      className="inline-flex items-center gap-2 rounded-lg transition-opacity hover:opacity-90 select-none"
    >
      {renderedLogo}
      {(brandName || brandAccent) && (
        <span className="text-[13px] sm:text-[14px] font-semibold tracking-tight text-foreground">
          {brandName}
          {brandAccent && (
            <>
              {" "}
              <span
                className="font-normal"
                style={{ color: "var(--drift-primary)" }}
              >
                {brandAccent}
              </span>
            </>
          )}
        </span>
      )}
    </a>
  );
}

function PromoCard({
  promo,
  rounded,
  tooltipStyle,
}: {
  promo: RibbonDriftPromo;
  rounded?: string | number;
  tooltipStyle?: React.CSSProperties;
}) {
  const dynamicRadius = formatRadius(rounded);
  const promoRadius = dynamicRadius
    ? `calc(${dynamicRadius} - 10px)`
    : undefined;

  const rawAvatars = promo.avatars ?? defaultPromo.avatars ?? [];
  const normalizedAvatars: StackAvatar[] = rawAvatars.map((item, idx) => {
    if (typeof item === "string") {
      const profile = fallbackProfiles[idx % fallbackProfiles.length];
      return {
        src: item,
        alt: profile.name,
        name: profile.name,
        designation: profile.designation,
      };
    }
    return item;
  });

  const content = (
    <>
      {normalizedAvatars.length > 0 && (
        <div
          className="shrink-0 relative z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <AvatarStack
            avatars={normalizedAvatars}
            variant="shift"
            size="sm"
            max={4}
            showTooltip={true}
            ringClassName="border-[#15151c] dark:border-[#15151c]"
            className="m-0 p-0"
            tooltipStyle={tooltipStyle}
          />
        </div>
      )}
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="text-xs sm:text-sm font-semibold truncate leading-tight text-white">
          {promo.title}
        </span>
        <span className="mt-0.5 text-[11px] sm:text-[12px] text-white/75 truncate">
          {promo.body}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="grid size-9 sm:size-10 shrink-0 place-items-center rounded-full border border-white/50 bg-white/10 transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[var(--drift-primary)] [&_svg]:size-3.5 sm:[&_svg]:size-4"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 7h10v10M7 17 17 7" />
        </svg>
      </span>
    </>
  );

  const cardClasses =
    "group absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 z-[4] flex items-center gap-2.5 sm:gap-3.5 border border-white/30 bg-[#15151c]/60 py-2.5 sm:py-3.5 pl-3 sm:pl-4 pr-2.5 sm:pr-3.5 text-white backdrop-blur-xl transition-all duration-300 hover:bg-[#15151c]/75 rounded-2xl";

  if (promo.href) {
    return (
      <a
        href={promo.href}
        onClick={(e) => {
          if (promo.onClick) {
            promo.onClick();
          } else if (promo.href === "#") {
            e.preventDefault();
          }
        }}
        className={cardClasses}
        style={promoRadius ? { borderRadius: promoRadius } : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <div
      onClick={promo.onClick}
      className={cardClasses}
      style={promoRadius ? { borderRadius: promoRadius } : undefined}
    >
      {content}
    </div>
  );
}

const ribbonKeyframes = `
@keyframes ribbon-drift-bg {
  from { background-position: 0% 0%; }
  to { background-position: 100% 100%; }
}
@keyframes ribbon-drift-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes ribbon-line-draw {
  0% {
    stroke-dashoffset: 320;
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  45%, 65% {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: -320;
    opacity: 0;
  }
}
`;

// ---------------------------------------------------------------------------
// CROSS RIBBON LOGOS (FRAMER RIBBON LOGOS STYLE)
// ---------------------------------------------------------------------------

export interface RibbonBrandItem {
  name: string;
  logo: React.ReactNode;
  href?: string;
}

export interface RibbonLogosProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Section heading above the crossing ribbons */
  title?: React.ReactNode;
  /** Brand items shown in the upper ribbon (tilted +angle, moving right-to-left) */
  logosTop?: RibbonBrandItem[];
  /** Brand items shown in the lower ribbon (tilted -angle, moving left-to-right) */
  logosBottom?: RibbonBrandItem[];
  /** Color theme palette for ambient drift gradient (default: "primary") */
  color?: RibbonDriftColor;
  /** Optional custom background color override (e.g. "#F8C83C" for warm yellow). Defaults to signature ambient drift background of RibbonDriftCard. */
  bgColor?: string;
  /** Background classes for ribbon tracks (default: "bg-white/60 dark:bg-[#131316]/60 backdrop-blur-md") */
  ribbonBg?: string;
  /** Border color classes for ribbon top/bottom edges (default: "border-white/70 dark:border-white/15") */
  borderColor?: string;
  /** Marquee speed in seconds (default: 48) */
  speed?: number;
  /** Ribbon slant angle in degrees (default: 5.5) */
  angle?: number;
  /** Pause marquee scrolling when hovering the card (default: true) */
  pauseOnHover?: boolean;
  /** Custom corner radius value or class */
  rounded?: string | number;
}

export function GoogleBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.13C3.26 21.36 7.33 24 12 24z" />
      <path fill="#FBBC05" d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.57H1.25C.45 8.16 0 9.98 0 12c0 2.02.45 3.84 1.25 5.43l4.03-3.14z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.57l4.03 3.14c.95-2.83 3.6-4.96 6.72-4.96z" />
    </svg>
  );
}

export function MicrosoftBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 21 21">
      <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
      <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
      <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
    </svg>
  );
}

export function AmazonBrandIcon({ className = "h-5 w-auto shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M13.8 12.8c0-1.7-1-2.5-2.5-2.5-1.3 0-2.2.7-2.5 1.6h5zm-7 0c0-3 2.3-4.8 4.9-4.8 3 0 4.6 1.9 4.6 5v5.3h-1.9v-1.5c-.7 1.1-1.9 1.6-3.2 1.6-2.2 0-4.4-1.4-4.4-3.9 0-2.4 1.8-3.7 4.3-3.7h3.1v-.4c0-1.5-1-2.4-2.5-2.4-1.2 0-2.2.5-2.5 1.6l-2.4-.6zm4.5 4.1c1.3 0 2.4-.8 2.4-2v-.7h-2.3c-1.4 0-2.3.7-2.3 1.7 0 1 1 1 2.2 1z"
        className="fill-black dark:fill-white"
      />
      <path
        d="M21.5 19.8c-2.8 2.1-6.8 3.2-10.4 3.2-4.9 0-9.3-1.8-12.7-4.9-.3-.2-.3-.6 0-.8.3-.2.8-.2 1.1.1 3.1 2.8 7.2 4.4 11.6 4.4 3.3 0 6.9-1 9.4-2.8.4-.3.9 0 1 .4.1.3-.1.6 0 .4z"
        fill="#FF9900"
      />
      <path
        d="M22.3 18.2c-.4-.5-2.4-.2-3.6.2-.3.1-.4-.2-.1-.4 1.7-1.1 3.8-.8 4.2-.3.4.5-.1 2.6-1.7 3.9-.3.2-.5.1-.4-.2.4-1.1 1.9-2.7 1.6-3.4z"
        fill="#FF9900"
      />
    </svg>
  );
}

export function SpotifyBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill="#1DB954" />
      <path
        d="M17.9 16.35c-.23.38-.72.5-1.1.26-3.02-1.85-6.83-2.27-11.3-1.25-.43.1-.86-.17-.96-.6-.1-.43.17-.86.6-.96 4.9-1.12 9.1-.64 12.5 1.45.38.23.5.72.26 1.1zm1.5-3.33c-.3.47-.92.62-1.39.33-3.46-2.13-8.73-2.75-12.82-1.51-.53.16-1.1-.14-1.25-.67-.16-.53.14-1.1.67-1.25 4.67-1.42 10.48-.73 14.46 1.71.47.3.62.92.33 1.39zm.13-3.48C15.38 7.08 8.56 6.85 4.64 8.04c-.63.19-1.3-.17-1.49-.8-.19-.63.17-1.3.8-1.49 4.5-1.37 12.04-1.1 16.29 1.43.57.34.76 1.08.42 1.65-.34.57-1.08.76-1.65.42z"
        fill="#000000"
      />
    </svg>
  );
}

export function AppleBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.38c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.98.6-2.61 1.34-.56.64-1.04 1.7-0.91 2.73 1 .08 2.03-.51 2.59-1.22z"
        className="fill-black dark:fill-white"
      />
    </svg>
  );
}

export function NikeBrandIcon({ className = "h-4 w-7 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        d="M21.71 5.29c-.29-.29-.74-.33-1.07-.1L6.87 14.54c-1.22.86-2.87.53-3.68-.75-.65-1.02-.51-2.35.34-3.23.32-.33.31-.85-.01-1.17-.33-.32-.86-.31-1.18.01-1.22 1.25-1.42 3.14-.5 4.6 1.16 1.83 3.52 2.31 5.26 1.08L21.85 6.22c.36-.25.45-.75.2-1.11l-.34-.32z"
        className="fill-black dark:fill-white"
      />
    </svg>
  );
}

export function TeslaBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        d="M12 4.5c2.4 0 4.6.6 6.5 1.6l.8-2C16.8 2.9 14.5 2.4 12 2.4S7.2 2.9 4.7 4.1l.8 2c1.9-1 4.1-1.6 6.5-1.6zm8.8 3.3c-.2 0-.4.1-.5.3-.8 1.5-2.2 2.5-3.8 2.9l.6 1.8c2.2-.6 4-2 5-3.9.2-.4 0-.8-.4-.9-.3-.1-.6-.2-.9-.2zM3.2 7.8c-.3 0-.6.1-.9.2-.4.1-.6.5-.4.9 1 1.9 2.8 3.3 5 3.9l.6-1.8c-1.6-.4-3-1.4-3.8-2.9-.1-.2-.3-.3-.5-.3zm7.8 4.2v8.5h2V12c2.1 0 4-.8 5.5-2.1l-1.2-1.5c-1.2 1-2.7 1.6-4.3 1.6s-3.1-.6-4.3-1.6L7.5 9.9c1.5 1.3 3.4 2.1 5.5 2.1z"
        className="fill-black dark:fill-white"
      />
    </svg>
  );
}

export function NetflixBrandIcon({ className = "h-5 w-auto shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M5.5 1h3.3v22H5.5V1z" fill="#E50914" />
      <path d="M15.2 1h3.3v22h-3.3V1z" fill="#E50914" />
      <path d="M5.5 1h3.3l6.4 22h-3.3L5.5 1z" fill="#B81D24" />
    </svg>
  );
}

export function AirbnbBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#FF5A5F">
      <path d="M12 0c-4.4 0-8 3.5-8 7.8 0 4.6 3.3 9.4 7.6 15.7.2.3.6.5.9.5.3 0 .7-.2.9-.5 4.3-6.3 7.6-11.1 7.6-15.7 0-4.3-3.6-7.8-8-7.8zm0 21.6C8.5 16.5 5.8 12.3 5.8 7.8c0-3.3 2.8-6 6.2-6s6.2 2.7 6.2 6c0 4.5-2.7 8.7-6.2 13.8zm0-15.9c-1.9 0-3.5 1.6-3.5 3.5s1.6 3.5 3.5 3.5 3.5-1.6 3.5-3.5-1.6-3.5-3.5-3.5zm0 5.2c-.9 0-1.7-.8-1.7-1.7s.8-1.7 1.7-1.7 1.7.8 1.7 1.7-.8 1.7-1.7 1.7z" />
    </svg>
  );
}

export function UberBrandIcon({ className = "shrink-0" }: { className?: string }) {
  return (
    <span className={cn("text-xs font-semibold text-black/70 dark:text-white/70 lowercase tracking-tight", className)}>
      Uber
    </span>
  );
}

export function MetaBrandIcon({ className = "size-5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#0081FB">
      <path d="M12 10.15c-1.43-2.14-3.1-3.65-5.18-3.65C3.07 6.5 0 9.4 0 13.5c0 4.09 3.07 6.99 6.82 6.99 2.5 0 4.34-1.39 5.18-2.65.84 1.26 2.68 2.65 5.18 2.65 3.75 0 6.82-2.9 6.82-6.99 0-4.1-3.07-7-6.82-7-2.08 0-3.75 1.51-5.18 3.65zm0 4.19c-.87 1.67-2.31 3.4-4.7 3.4-2.15 0-3.92-1.69-3.92-4.24 0-2.56 1.77-4.24 3.92-4.24 2.21 0 3.72 1.63 4.7 3.4v1.68zm5.18 3.4c-2.39 0-3.83-1.73-4.7-3.4v-1.68c.98-1.77 2.49-3.4 4.7-3.4 2.15 0 3.92 1.68 3.92 4.24 0 2.55-1.77 4.24-3.92 4.24z"/>
    </svg>
  );
}

export const defaultRibbonLogosTop: RibbonBrandItem[] = [
  { name: "AMAZON", logo: <AmazonBrandIcon /> },
  { name: "GOOGLE", logo: <GoogleBrandIcon /> },
  { name: "MICROSOFT", logo: <MicrosoftBrandIcon /> },
  { name: "SPOTIFY", logo: <SpotifyBrandIcon /> },
  { name: "NIKE", logo: <NikeBrandIcon /> },
  { name: "APPLE", logo: <AppleBrandIcon /> },
];

export const defaultRibbonLogosBottom: RibbonBrandItem[] = [
  { name: "TESLA", logo: <TeslaBrandIcon /> },
  { name: "NETFLIX", logo: <NetflixBrandIcon /> },
  { name: "AIRBNB", logo: <AirbnbBrandIcon /> },
  { name: "UBER", logo: <UberBrandIcon /> },
  { name: "META", logo: <MetaBrandIcon /> },
  { name: "SPOTIFY", logo: <SpotifyBrandIcon /> },
  { name: "TESLA", logo: <TeslaBrandIcon /> },
];

export function RibbonLogos({
  title = "Trusted by leading brands worldwide",
  logosTop = defaultRibbonLogosTop,
  logosBottom = defaultRibbonLogosBottom,
  color = "primary",
  bgColor,
  ribbonBg = "bg-white/60 dark:bg-[#131316]/60 backdrop-blur-md",
  borderColor = "border-white/70 dark:border-white/15",
  speed = 48,
  angle = 5.5,
  pauseOnHover = true,
  rounded,
  className,
  style,
  ...props
}: RibbonLogosProps) {
  // Unique per instance so two ribbons on one page never share (or hide) the same gradient id.
  const lineGradId = `ribbon-line-draw-${React.useId().replace(/:/g, "")}`;
  const dynamicRadius = formatRadius(rounded);
  const cardRadiusStyle: React.CSSProperties = dynamicRadius
    ? { borderRadius: dynamicRadius }
    : {};

  const isDefault = isDefaultAccent(color);
  const resolvedHex = !isDefault
    ? resolveAccent(color) ?? (color.startsWith("#") ? color : colorMap[color]?.primary)
    : null;
  const dynamicAccent = accentStyle(color);

  const themeVars = isDefault
    ? colorMap.primary
    : {
        primary: resolvedHex || color,
        secondary:
          colorMap[color]?.secondary ||
          `color-mix(in oklab, ${resolvedHex || color} 70%, white)`,
      };

  const topRow = [...logosTop, ...logosTop, ...logosTop, ...logosTop];
  const bottomRow = [...logosBottom, ...logosBottom, ...logosBottom, ...logosBottom];

  const hasCustomBg = Boolean(bgColor);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ribbonKeyframes }} />
      <div
        className={cn(
          "group/ribbon relative isolate w-full overflow-hidden py-14 sm:py-20 flex flex-col items-center justify-center select-none rounded-3xl",
          !hasCustomBg && "bg-[#f4f4f8] dark:bg-[#0d0d10] border border-black/5 dark:border-white/5",
          typeof rounded === "string" && !dynamicRadius ? rounded : "",
          className
        )}
        style={{
          ...(hasCustomBg ? { backgroundColor: bgColor } : {}),
          ...cardRadiusStyle,
          ...dynamicAccent,
          ...style,
          ["--drift-primary" as string]: themeVars.primary,
          ["--drift-secondary" as string]: themeVars.secondary,
        }}
        {...props}
      >
        {/* Animated ambient gradient drift background (or soft radial glow if custom bgColor passed) */}
        {!hasCustomBg ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-[ribbon-drift-bg_24s_ease-in-out_infinite_alternate] bg-[length:140%_140%] bg-[radial-gradient(70%_55%_at_15%_20%,color-mix(in_oklab,var(--drift-primary)_28%,transparent),transparent_70%),radial-gradient(65%_55%_at_90%_85%,color-mix(in_oklab,var(--drift-secondary)_30%,transparent),transparent_70%),linear-gradient(160deg,#fafafd,#ececf5_40%,#fff_60%,#e6e6f0)] motion-reduce:animate-none dark:bg-[radial-gradient(70%_55%_at_15%_20%,color-mix(in_oklab,var(--drift-primary)_20%,transparent),transparent_70%),radial-gradient(65%_55%_at_90%_85%,color-mix(in_oklab,var(--drift-secondary)_18%,transparent),transparent_70%),linear-gradient(160deg,#23232c,#111116_40%,#2a2a35_60%,#0c0c10)] pointer-events-none"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(255,255,255,0.4),transparent_75%)] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(255,255,255,0.08),transparent_75%)] pointer-events-none"
          />
        )}

        {/* Section Heading with Animated Underline */}
        {title && (
          <div className="relative z-30 mb-8 sm:mb-12 px-4 flex flex-col items-center text-center">
            <h2 className="font-extrabold tracking-tight text-[#1b1b22] dark:text-[#ececf1] text-2xl sm:text-3xl md:text-4xl max-w-2xl leading-[1.18]">
              {title}
            </h2>
            {/* Animated drawing line underneath */}
            <svg
              className="w-48 sm:w-64 md:w-80 h-3 sm:h-4 mt-1.5 overflow-visible select-none pointer-events-none"
              viewBox="0 0 280 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id={lineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--drift-primary, #6366f1)" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="var(--drift-primary, #6366f1)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--drift-secondary, #a855f7)" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path
                d="M4 10C60 3 170 2 276 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="text-black/10 dark:text-white/10"
              />
              <path
                d="M4 10C60 3 170 2 276 8"
                stroke={`url(#${lineGradId})`}
                strokeWidth="2.75"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 320,
                  animation: "ribbon-line-draw 3.5s ease-in-out infinite",
                }}
              />
            </svg>
          </div>
        )}

        {/* Crossing Ribbons Marquee Area */}
        <div className="relative w-full h-[180px] sm:h-[210px] md:h-[230px] flex items-center justify-center">
          {/* Top-left to bottom-right Ribbon (Angle +angle) */}
          <div
            className={cn(
              "pointer-events-none absolute w-[160%] -left-[30%] sm:w-[140%] sm:-left-[20%] z-10 border-y py-2.5 sm:py-3 flex items-center overflow-hidden",
              ribbonBg,
              borderColor
            )}
            style={{
              transform: `rotate(${angle}deg)`,
            }}
          >
            <div
              style={{ animationDuration: `${speed}s` }}
              className={cn(
                "flex w-max animate-[ribbon-drift-marquee_48s_linear_infinite] motion-reduce:animate-none",
                pauseOnHover && "group-hover/ribbon:[animation-play-state:paused]"
              )}
            >
              {[0, 1].map((half) => (
                <span key={half} className="flex shrink-0 items-center" aria-hidden={half === 1}>
                  {topRow.map((brand, i) => (
                    <div
                      key={i}
                      aria-hidden={half === 1 || i >= logosTop.length}
                      className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0 mx-6 sm:mx-8 md:mx-10"
                    >
                      {brand.logo}
                      <span className="font-semibold uppercase tracking-wider text-[#1b1b22] dark:text-[#ececf1] text-xs sm:text-sm whitespace-nowrap">
                        {brand.name}
                      </span>
                    </div>
                  ))}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom-left to top-right Ribbon (Angle -angle, z-20 with frosted glass so it blurs ribbon 1 beneath) */}
          <div
            className={cn(
              "pointer-events-none absolute w-[160%] -left-[30%] sm:w-[140%] sm:-left-[20%] z-20 border-y py-2.5 sm:py-3 flex items-center overflow-hidden",
              ribbonBg,
              borderColor
            )}
            style={{
              transform: `rotate(-${angle}deg)`,
            }}
          >
            <div
              style={{ animationDuration: `${speed}s` }}
              className={cn(
                "flex w-max animate-[ribbon-drift-marquee_48s_linear_infinite] motion-reduce:animate-none [animation-direction:reverse]",
                pauseOnHover && "group-hover/ribbon:[animation-play-state:paused]"
              )}
            >
              {[0, 1].map((half) => (
                <span key={half} className="flex shrink-0 items-center" aria-hidden={half === 1}>
                  {bottomRow.map((brand, i) => (
                    <div
                      key={i}
                      aria-hidden={half === 1 || i >= logosBottom.length}
                      className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0 mx-6 sm:mx-8 md:mx-10"
                    >
                      {brand.logo}
                      <span className="font-semibold uppercase tracking-wider text-[#1b1b22] dark:text-[#ececf1] text-xs sm:text-sm whitespace-nowrap">
                        {brand.name}
                      </span>
                    </div>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default RibbonDriftBlock;
export { RibbonDriftBlock as RibbonDriftCard, RibbonLogos as CrossRibbonLogos };
