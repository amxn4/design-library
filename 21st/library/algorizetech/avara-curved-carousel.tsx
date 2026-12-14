"use client"

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type PointerEvent, type RefObject } from "react"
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

/** Tray surface: white card, near-invisible ring, long soft shadow. No border. */
const TRAY =
  "bg-card ring-1 ring-[#F7F7F6] dark:ring-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]";
export interface CurvedCarouselCard {
  id: string;
  title: string;
  code: string;
  image: string;
}

export type CurvedCarouselVariant = "arc-sweep" | "infinite-marquee";

export interface CurvedCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CurvedCarouselVariant;
  autoPlay?: boolean;
  speed?: number;
  color?: string;
  items?: CurvedCarouselCard[];
  className?: string;
}

const CAROUSEL_ITEMS: CurvedCarouselCard[] = [
  {
    id: "card-1",
    title: "Misty Pine Forest",
    code: "001",
    image: "https://cdn.21st.dev/assets/mirror/47/47cbda806ce78996ef187d2589cc0f26c4773e9b253f8d15b01e8ff9ebdbb94d.webp",
  },
  {
    id: "card-2",
    title: "Alpine Mountain Reflection",
    code: "002",
    image: "https://cdn.21st.dev/assets/mirror/b8/b8ca5bbcd93c3e79e989d73d474fbc6e59d3e0833993b1eb2e7e8c5393efdc0e.webp",
  },
  {
    id: "card-3",
    title: "Glacier Lake Wilderness",
    code: "003",
    image: "https://cdn.21st.dev/assets/mirror/f5/f5d0c5641a3fc9cc27bd02f4097bb3aa69e0da118d7b959f31ae4db175ffdd20.webp",
  },
  {
    id: "card-4",
    title: "Autumn Woodland River",
    code: "004",
    image: "https://cdn.21st.dev/assets/mirror/b2/b2f6cc1076622b35720e28a57ca901c6a0c3bd70c609b117f4a7e4ccb19f528d.webp",
  },
  {
    id: "card-5",
    title: "Golden Hour Valley",
    code: "005",
    image: "https://cdn.21st.dev/assets/mirror/ae/ae685f3b58105a89f246e570f350e4402c4863a1753728569916c161746b44ba.webp",
  },
  {
    id: "card-6",
    title: "Mountain Ridge Sunset",
    code: "006",
    image: "https://cdn.21st.dev/assets/mirror/29/295b1b6b70b57583522bc94197b9a3ca7e3803b425d0c6738b09cab36574298b.webp",
  },
  {
    id: "card-7",
    title: "Cascading Forest Waterfall",
    code: "007",
    image: "https://cdn.21st.dev/assets/mirror/47/4785c40346b41073ef0956730c4f6c47c1748e8a84188f880ae5124cfa911f9f.webp",
  },
  {
    id: "card-8",
    title: "Deep Wilderness Forest",
    code: "008",
    image: "https://cdn.21st.dev/assets/mirror/c0/c09aa58306a478d096a80f37187a07fd0d251401d61324530f1f7f8c4790e4dc.webp",
  },
  {
    id: "card-9",
    title: "Emerald Mountain Meadow",
    code: "009",
    image: "https://cdn.21st.dev/assets/mirror/6d/6d951eb2c2d546bdc2cc6cde1ab8d742680978d2e361878e0e581292975a8125.webp",
  },
  {
    id: "card-10",
    title: "Serene Desert Canyon",
    code: "010",
    image: "https://cdn.21st.dev/assets/mirror/41/417c5da8558afa59298e93ff583579b9817bc7bdb029cd0e8efe20ca8fdaa40d.webp",
  },
  {
    id: "card-11",
    title: "Sunlit Pine Woods",
    code: "011",
    image: "https://cdn.21st.dev/assets/mirror/98/98e7e524476652edad87c5ba42b24a91de8b2bde4d08880192aecafaa060ddac.webp",
  },
  {
    id: "card-12",
    title: "Mystic Fog Peak",
    code: "012",
    image: "https://cdn.21st.dev/assets/mirror/ba/ba78c14b261631d1aa17fae3d6c7d70890fea490aaf47f4e004927c8f093fd88.webp",
  },
  {
    id: "card-13",
    title: "Aurora Wilderness Night",
    code: "013",
    image: "https://cdn.21st.dev/assets/mirror/8d/8db0baa6b6223aca672379594f79b6748307b28a4a413b43cef6ce6f5132153d.webp",
  },
  {
    id: "card-14",
    title: "Wild Canyon River",
    code: "014",
    image: "https://cdn.21st.dev/assets/mirror/61/617fedde18b4d840d34e753f27af618762435cd7dba99a284b30f0894c857006.webp",
  },
  {
    id: "card-15",
    title: "Snowy Alpine Ridge",
    code: "015",
    image: "https://cdn.21st.dev/assets/mirror/e2/e2c1e2e3333796e51944d93cc60e0d06524432f84f88cfeca0e4106d59d02cb6.webp",
  },
  {
    id: "card-16",
    title: "Tranquil Forest Lake",
    code: "016",
    image: "https://cdn.21st.dev/assets/mirror/8e/8eea90e00a6c0ad06cfa5fcfc0e2d776260718fd424b70e0596767711d5457fa.webp",
  },
  {
    id: "card-17",
    title: "Bamboo Grove Walkway",
    code: "017",
    image: "https://cdn.21st.dev/assets/mirror/5e/5e7ec457fe1edc7ed5f6cffe012ad8308fc5eab5d52335046092063fa805b7ec.webp",
  },
  {
    id: "card-18",
    title: "Serengeti Plains Nature",
    code: "018",
    image: "https://cdn.21st.dev/assets/mirror/ee/ee727588200bffe1a1ec5c1c95804c3806651252393bbeb8ee0bece2e5fc2f77.webp",
  },
  {
    id: "card-19",
    title: "Fjords Ocean Horizon",
    code: "019",
    image: "https://cdn.21st.dev/assets/mirror/2f/2f94f50ab53aa2b7a76ef16c5c9eebf4ea6fc68429fdf5315ca8b55a92cc3cdc.webp",
  },
  {
    id: "card-20",
    title: "Tropical Island Coast",
    code: "020",
    image: "https://cdn.21st.dev/assets/mirror/56/565dec846b5520067e94331083cee0762880c354a0d2d32455bed447d1d45cfc.webp",
  },
  {
    id: "card-21",
    title: "Sunburst Cypress River",
    code: "021",
    image: "https://cdn.21st.dev/assets/mirror/76/76d478aa07f11a3169121502ce1084cec0152cecc7d5984a7465550e5ecdc67e.webp",
  },
  {
    id: "card-22",
    title: "Lush Mountain Slope",
    code: "022",
    image: "https://cdn.21st.dev/assets/mirror/98/98e7e524476652edad87c5ba42b24a91de8b2bde4d08880192aecafaa060ddac.webp",
  },
  {
    id: "card-23",
    title: "Crater Lake Azure",
    code: "023",
    image: "https://cdn.21st.dev/assets/mirror/f5/f5d0c5641a3fc9cc27bd02f4097bb3aa69e0da118d7b959f31ae4db175ffdd20.webp",
  },
  {
    id: "card-24",
    title: "Highland Pine Crest",
    code: "024",
    image: "https://cdn.21st.dev/assets/mirror/47/47cbda806ce78996ef187d2589cc0f26c4773e9b253f8d15b01e8ff9ebdbb94d.webp",
  },
];

export function CurvedCarousel({
  variant = "arc-sweep",
  autoPlay = true,
  speed = 1,
  color = "primary",
  items,
  className,
  ...props
}: CurvedCarouselProps) {
  const carouselItems = items || CAROUSEL_ITEMS;
  const rootRef = useRef<HTMLDivElement>(null);
  useBlurReveal(rootRef);
  // Reduced motion shows the deck at rest rather than drifting.
  const reduceMotion = usePrefersReducedMotion();
  const running = autoPlay && !reduceMotion;
  const [rotationAngle, setRotationAngle] = useState(0);
  const [marqueeAngle, setMarqueeAngle] = useState(0);
  const [windowWidth, setWindowWidth] = useState(1200);
  const sweepDirection = useRef<1 | -1>(1);

  let arcItems = carouselItems;
  if (carouselItems.length > 0 && carouselItems.length < 24) {
    const repeatCount = Math.ceil(24 / carouselItems.length);
    const duplicated: CurvedCarouselCard[] = [];
    for (let i = 0; i < repeatCount; i++) {
      carouselItems.forEach((item, idx) => {
        duplicated.push({
          ...item,
          id: `${item.id}-dup-${i}-${idx}`,
        });
      });
    }
    arcItems = duplicated.slice(0, 24);
  }

  const total = arcItems.length;

  useEffect(() => {
    // Track screen width dynamically for fluid scaling:
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    // Oscillates the giant wheel ring back and forth smoothly between -10° and +10° for arc-sweep
    const step = 0.08 * speed;
    const timer = running
      ? setInterval(() => {
          setRotationAngle((prev) => {
            if (prev >= 10) {
              sweepDirection.current = -1;
              return prev - step;
            }
            if (prev <= -10) {
              sweepDirection.current = 1;
              return prev + step;
            }
            return prev + step * sweepDirection.current;
          });

          // All-time continuous right-to-left marquee motion (decreases angle perpetually)
          setMarqueeAngle((prev) => (prev - 0.12 * speed) % 360);
        }, 20)
      : null;

    return () => {
      if (timer !== null) clearInterval(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [running, speed]);

  // Fluid responsive parameters according to screen size:
  const isMobile = windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;

  const baseRadius = isMobile ? 520 : isTablet ? 720 : 960;
  const baseCenterOffset = isMobile ? 480 : isTablet ? 660 : 880;

  // The `color` accent tints the soft shadow under each card. Cards carry no border.
  const accent = React.useMemo(() => {
    if (!color || color === "primary") return "var(--primary)";
    if (color === "indigo") return "#6366f1";
    if (color === "rose") return "#f43f5e";
    if (color === "emerald") return "#10b981";
    if (color === "zinc") return "#71717a";
    return color;
  }, [color]);
  const activeColorStyle = { "--glow": accent } as React.CSSProperties;
  const CARD_SHADOW = "shadow-[0_1px_2px_rgba(0,0,0,0.06),0_18px_36px_-18px_var(--glow)]";

  if (variant === "infinite-marquee") {
    // 100% Constant Linear Speed Marquee Track with Strict 12px Card Spacing
    const cardWidth = isMobile ? 140 : isTablet ? 195 : 245;
    const gap = 12;
    const itemTotalWidth = cardWidth + gap;

    // Auto-duplicate items if the total width is too small to cover the viewport seamlessly
    let displayItems = carouselItems;
    if (carouselItems.length > 0) {
      const minTrackWidth = Math.max(windowWidth * 2.5, 2000);
      const singleSetWidth = carouselItems.length * itemTotalWidth;
      if (singleSetWidth < minTrackWidth) {
        const repeatCount = Math.ceil(minTrackWidth / singleSetWidth);
        const duplicated: CurvedCarouselCard[] = [];
        for (let i = 0; i < repeatCount; i++) {
          carouselItems.forEach((item, idx) => {
            duplicated.push({
              ...item,
              id: `${item.id}-dup-${i}-${idx}`,
            });
          });
        }
        displayItems = duplicated;
      }
    }

    const totalTrackWidth = displayItems.length * itemTotalWidth;

    // Linear continuous pixel offset for constant linear speed across entire track
    const currentOffset = (marqueeAngle * 10) % totalTrackWidth;

    return (
      <div
        ref={rootRef}
        data-reveal-root=""
        className={cn(
          "relative w-full h-[400px] sm:h-[480px] md:h-[560px] rounded-[1.75rem] overflow-hidden select-none",
          TRAY,
          "flex items-center justify-center p-0 m-0 isolation-auto",
          className
        )}
        {...props}
      >
        {/* Soft edge fade vignettes */}
        <div className="absolute left-0 top-0 bottom-0 w-28 sm:w-48 bg-gradient-to-r from-card via-card/90 to-transparent z-40 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-28 sm:w-48 bg-gradient-to-l from-card via-card/90 to-transparent z-40 pointer-events-none" />

        {/* Constant Linear Speed 3D Concave Track */}
        <div
          className="relative w-full h-full flex items-center justify-center overflow-hidden"
          style={{ perspective: "1100px" }}
        >
          {displayItems.map((item, index) => {
            let posX = index * itemTotalWidth + currentOffset;

            // Seamless infinite wrap around total track width
            while (posX > totalTrackWidth / 2) posX -= totalTrackWidth;
            while (posX < -totalTrackWidth / 2) posX += totalTrackWidth;

            // Visible range filter
            const maxVisibleRange = windowWidth / 2 + cardWidth;
            if (Math.abs(posX) > maxVisibleRange) return null;

            // Ultra Smooth Subtle Linear Side Height Scaling (No 30-40px big jumps):
            const normRatio = posX / (windowWidth * 0.5);
            const translateZ = (1 - Math.cos(normRatio * (Math.PI / 3))) * 180;
            const rotateY = -normRatio * 18;
            
            // Ultra subtle linear growth (~8-12px gradual total height transition)
            const scaleY = 1 + Math.abs(normRatio) * 0.12;

            return (
              <div
                key={`${item.id}-${index}`}
                style={{
                  transform: `translate3d(${posX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scaleY(${scaleY})`,
                  transformOrigin: "center center",
                  width: `${cardWidth}px`,
                  zIndex: Math.round(1000 - Math.abs(posX)),
                  ...activeColorStyle,
                }}
                className={cn(
                  "absolute h-[200px] sm:h-[280px] md:h-[350px] rounded-2xl overflow-hidden cursor-default pointer-events-none",
                  CARD_SHADOW,
                  "bg-muted"
                )}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>

        {/* Sleek Label */}
        <div data-reveal="" className="absolute bottom-6 sm:bottom-8 z-40 flex flex-col items-center pointer-events-none">
          <div className="flex items-center gap-3">
            <span className="w-8 h-[1.5px] bg-foreground/30" />
            <span className="text-foreground font-mono text-xs tracking-[0.25em] uppercase font-semibold">
              Continuous Curved Marquee
            </span>
            <span className="w-8 h-[1.5px] bg-foreground/30" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-reveal-root=""
      className={cn(
        "relative w-full h-[440px] sm:h-[560px] md:h-[660px] rounded-[1.75rem] overflow-hidden select-none",
        TRAY,
        "flex flex-col items-center justify-center p-0 m-0",
        className
      )}
      {...props}
    >
      {/* FLUID RESPONSIVE 360-DEGREE GIANT WHEEL RING */}
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {arcItems.map((item, index) => {
          // 15-degree step angle (360 / 24 = 15 deg)
          const spokeAngle = index * (360 / total);
          const currentAngle = spokeAngle + rotationAngle;

          const rad = (currentAngle * Math.PI) / 180;

          const translateX = Math.sin(rad) * baseRadius;
          const translateY = Math.cos(rad) * baseRadius + baseCenterOffset;
          const rotateZ = -currentAngle;

          // Inverted z-index stacking order so cards overlap in exact reverse order:
          const zIndex = (total - index) * 2;

          return (
            <div
              key={item.id}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0px) rotate(${rotateZ}deg)`,
                transformOrigin: "50% 50%",
                zIndex: zIndex,
                ...activeColorStyle,
              }}
              className={cn(
                "absolute w-[150px] sm:w-[210px] md:w-[280px] h-[210px] sm:h-[300px] md:h-[410px] rounded-xl sm:rounded-2xl overflow-hidden cursor-default transition-none",
                CARD_SHADOW,
                "bg-muted"
              )}
            >
              {/* Pure Image Only */}
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover rotate-180"
              />
            </div>
          );
        })}
      </div>

      {/* SLEEK MINIMAL TYPOGRAPHY LABEL */}
      <div data-reveal="" className="absolute bottom-8 sm:bottom-12 z-40 flex flex-col items-center pointer-events-none">
        <div className="flex items-center gap-3">
          <span className="w-8 h-[1.5px] bg-foreground/30" />
          <span className="text-foreground font-mono text-xs sm:text-sm tracking-[0.25em] uppercase font-semibold">
            Curved Carousel
          </span>
          <span className="w-8 h-[1.5px] bg-foreground/30" />
        </div>
      </div>
    </div>
  );
}

export default CurvedCarousel
