"use client"

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FocusEvent, type PointerEvent, type RefObject } from "react"
import { encode } from "uqr"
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

export type QrCodeShape = "square" | "rounded" | "dots";
export type QrCodeLevel = "L" | "M" | "Q" | "H";

export interface QrCodeGeneratorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The string to encode. An empty string shows a quiet placeholder. */
  value: string;
  /** Width and height in pixels. */
  size?: number;
  bgColor?: string;
  /** Any CSS colour, including `currentColor`. */
  fgColor?: string;
  /** Error correction. A `logo` raises `L` and `M` to `Q` so the centre can be cut out safely. */
  level?: QrCodeLevel;
  /** Adds the 4-module quiet zone around the pattern. */
  includeMargin?: boolean;
  /** Module style. */
  shape?: QrCodeShape;
  /** Image URL or data URL drawn in the centre. Its area is cut out of the pattern. */
  logo?: string;
  /** Blur the code in, row by row, on mount and whenever the pattern changes. */
  animate?: boolean;
}

// Corner radius of each module and of the three finder squares, in module units.
const SHAPES: Record<QrCodeShape, { module: number; finder: number }> = {
  square: { module: 0, finder: 0 },
  rounded: { module: 0.32, finder: 2 },
  dots: { module: 0.5, finder: 3.5 },
};

const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A rounded rectangle as one path. A radius of 0 gives a plain rectangle. */
function box(x: number, y: number, w: number, h: number, r: number) {
  if (r <= 0) return `M${x} ${y}h${w}v${h}h${-w}z`;
  const k = Math.min(r, w / 2, h / 2);
  return (
    `M${r2(x + k)} ${y}h${r2(w - 2 * k)}a${k} ${k} 0 0 1 ${k} ${k}v${r2(h - 2 * k)}` +
    `a${k} ${k} 0 0 1 ${-k} ${k}h${r2(-(w - 2 * k))}a${k} ${k} 0 0 1 ${-k} ${-k}v${r2(-(h - 2 * k))}` +
    `a${k} ${k} 0 0 1 ${k} ${-k}z`
  );
}

const isFinder = (x: number, y: number, n: number) =>
  (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);

interface Built {
  /** Width of the matrix in modules. */
  n: number;
  /** One path per matrix row, so rows can arrive one after another. */
  rows: string[];
  finders: string;
  /** Logo box in module units, or null. */
  hole: { x: number; y: number; s: number } | null;
}

function build(value: string, level: QrCodeLevel, shape: QrCodeShape, hasLogo: boolean): Built | null {
  let data: boolean[][];
  try {
    data = encode(value, {
      ecc: hasLogo && (level === "L" || level === "M") ? "Q" : level,
      border: 0,
      boostEcc: false,
    }).data;
  } catch {
    return null; // more data than a QR code can hold
  }
  const n = data.length;
  const { module: mr, finder: fr } = SHAPES[shape];

  // Cut a square out of the middle for the logo: about 22 % of the width.
  let hole: Built["hole"] = null;
  if (hasLogo) {
    const s = Math.max(5, Math.round(n * 0.22) | 1);
    const o = Math.floor((n - s) / 2);
    hole = { x: o, y: o, s };
  }

  const rows = data.map((line, y) => {
    let d = "";
    for (let x = 0; x < n; x++) {
      if (!line[x] || isFinder(x, y, n)) continue;
      if (hole && x >= hole.x && x < hole.x + hole.s && y >= hole.y && y < hole.y + hole.s) continue;
      if (mr === 0.5) {
        d += `M${x + 0.06} ${y + 0.5}a.44 .44 0 1 0 .88 0a.44 .44 0 1 0 -.88 0z`;
      } else if (mr === 0) {
        // Join horizontal runs so a square code stays a few hundred path commands.
        let end = x;
        while (end + 1 < n && line[end + 1] && !isFinder(end + 1, y, n)) end++;
        d += `M${x} ${y}h${end - x + 1}v1h${-(end - x + 1)}z`;
        x = end;
      } else {
        d += box(x, y, 1, 1, mr);
      }
    }
    return d;
  });

  // Each finder is a ring plus a centre block, drawn evenodd so the ring has a hole.
  let finders = "";
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    finders += box(fx, fy, 7, 7, fr) + box(fx + 1, fy + 1, 5, 5, Math.max(0, fr - 1));
    finders += box(fx + 2, fy + 2, 3, 3, Math.max(0, fr - 2) || (fr ? 0.6 : 0));
  }
  return { n, rows, finders, hole };
}

export const QrCodeGenerator = React.forwardRef<HTMLDivElement, QrCodeGeneratorProps>(
  (
    {
      value,
      size = 128,
      bgColor = "#FFFFFF",
      fgColor = "#000000",
      level = "M",
      includeMargin = false,
      shape = "square",
      logo,
      animate = true,
      className,
      ...props
    },
    ref
  ) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const built = useMemo(
      () => (value ? build(value, level, shape, Boolean(logo)) : null),
      [value, level, shape, logo]
    );

    // Blur the pattern in, a row at a time from the top. Cleared when it ends, so no
    // resting filter is left on the SVG.
    useEffect(() => {
      const svg = svgRef.current;
      if (!animate || !svg || !built || prefersReducedMotion()) return;
      const rows = Array.from(svg.querySelectorAll<SVGElement>("[data-qr-row]"));
      const gap = Math.min(14, 360 / Math.max(rows.length, 1));
      const anims = [
        svg.animate(
          [{ filter: "blur(8px)", opacity: 0.4 }, { filter: "blur(0px)", opacity: 1 }],
          { duration: 600, easing: SOFT }
        ),
        ...rows.map((row, i) =>
          row.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 420,
            delay: 60 + i * gap,
            easing: SOFT,
            fill: "backwards",
          })
        ),
        ...Array.from(svg.querySelectorAll<SVGElement>("[data-qr-finder],[data-qr-logo]")).map((el) =>
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: SOFT, fill: "backwards" })
        ),
      ];
      return () => anims.forEach((a) => a.cancel());
    }, [built, animate]);

    if (!built) {
      return (
        <div
          ref={ref}
          role={value ? "alert" : undefined}
          className={cn(
            "flex items-center justify-center rounded-[1.25rem] bg-[#F7F7F6] p-3 text-center text-xs text-muted-foreground dark:bg-background/50",
            className
          )}
          style={{ width: size, height: size }}
          {...props}
        >
          {value ? "Too much data for one code" : "No value"}
        </div>
      );
    }

    const pad = includeMargin ? 4 : 0;
    const box_ = built.n + pad * 2;
    return (
      <div ref={ref} className={cn("inline-block leading-none", className)} {...props}>
        <svg
          ref={svgRef}
          role="img"
          aria-label="QR code"
          width={size}
          height={size}
          viewBox={`${-pad} ${-pad} ${box_} ${box_}`}
          shapeRendering={shape === "square" ? "crispEdges" : "geometricPrecision"}
          className="block max-w-full"
          style={{ height: "auto", aspectRatio: "1 / 1" }}
        >
          <rect x={-pad} y={-pad} width={box_} height={box_} fill={bgColor} />
          {built.rows.map((d, i) =>
            d ? <path key={i} data-qr-row d={d} fill={fgColor} /> : null
          )}
          <path data-qr-finder d={built.finders} fill={fgColor} fillRule="evenodd" />
          {logo && built.hole && (
            <image
              data-qr-logo
              href={logo}
              x={built.hole.x + 0.5}
              y={built.hole.y + 0.5}
              width={built.hole.s - 1}
              height={built.hole.s - 1}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`inset(0 round ${(built.hole.s - 1) * 0.28}px)`}
            />
          )}
        </svg>
      </div>
    );
  }
);

QrCodeGenerator.displayName = "QrCodeGenerator";

export default QrCodeGenerator
