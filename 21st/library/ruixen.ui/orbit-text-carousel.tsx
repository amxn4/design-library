"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTime,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

/* ── types ───────────────────────────────────────────────────── */

export interface OrbitTextSlide {
  src: string;
  alt: string;
  /** Wraps the upper cylinder. */
  title: string;
  /** Wraps the lower cylinder. Omit for a single centred row. */
  subtitle?: string;
  /** Small tag under the image, opposite the counter. */
  label?: string;
  /** Any CSS colour, e.g. `var(--chart-1)`. Tints the cylinders. */
  accent?: string;
}

export interface OrbitTextCarouselProps {
  slides: OrbitTextSlide[];
  /** Seconds per full turn of the cylinders. Default `60`. */
  spinDuration?: number;
  /** Scroll distance spent on each slide, in viewport heights. Default `100`. */
  scrollPerImage?: number;
  /**
   * Scroll container to track instead of the window — for previews that
   * scroll inside a bounded panel.
   */
  container?: React.RefObject<HTMLElement | null>;
  /** Names the carousel for assistive tech. */
  label?: string;
  className?: string;
}

/* ── geometry ────────────────────────────────────────────────── */

const SEPARATOR = "  ·  ";

interface Ring {
  radius: number;
  glyphs: { char: string; deg: number }[];
}

/**
 * Lays `text` around the inside of a cylinder. Each glyph gets an arc equal to
 * its measured width, and the phrase repeats a whole number of times so the
 * loop closes without a seam — the radius is derived from that, not set.
 */
function buildRing(
  text: string,
  minRadius: number,
  measure: (char: string) => number,
): Ring {
  const seq = Array.from(text.toUpperCase() + SEPARATOR);
  const widths = seq.map(measure);
  const seqWidth = widths.reduce((a, b) => a + b, 0) || 1;
  const repeats = Math.max(1, Math.ceil((2 * Math.PI * minRadius) / seqWidth));
  const radius = (repeats * seqWidth) / (2 * Math.PI);

  const glyphs: Ring["glyphs"] = [];
  let arc = 0;
  for (let r = 0; r < repeats; r++) {
    seq.forEach((char, i) => {
      glyphs.push({
        char,
        deg: ((arc + widths[i] / 2) / radius) * (180 / Math.PI),
      });
      arc += widths[i];
    });
  }
  return { radius, glyphs };
}

/* ── pieces ──────────────────────────────────────────────────── */

/**
 * Glyphs sit at `translateZ(-r)`, facing the viewer, so we look at the
 * *inside* back wall: small in the middle, swelling towards the edges. The
 * front half faces away and `backface-visibility` hides it.
 */
function TextRing({
  ring,
  offset,
  spin,
}: {
  ring: Ring;
  offset: string;
  spin: MotionValue<number>;
}) {
  return (
    <motion.div
      style={{ top: `calc(50% ${offset})`, rotateY: spin }}
      className="absolute left-1/2 [transform-style:preserve-3d]"
    >
      {ring.glyphs.map((g, i) => (
        <span
          key={i}
          style={{
            transform: `translate(-50%, -50%) rotateY(${-g.deg}deg) translateZ(${-ring.radius}px)`,
          }}
          className="absolute left-0 top-0 whitespace-pre leading-none [backface-visibility:hidden]"
        >
          {g.char}
        </span>
      ))}
    </motion.div>
  );
}

/** One slide in the card. Scroll-linked, with the same reveal as Scroll
 *  Reveal Stack: it wipes down over the previous slide at full size, then
 *  shrinks to 75% and dims as the next one wipes over it. */
function CardImage({
  slide,
  index,
  count,
  progress,
}: {
  slide: OrbitTextSlide;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const seg = 1 / count;
  const span = seg * 0.6;
  const start = index * seg;
  const end = start + seg;
  const isLast = index === count - 1;

  // The first slide is already in place, so its wipe range sits before 0.
  const clipPath = useTransform(
    progress,
    index === 0 ? [-1, -0.5] : [start, start + span],
    ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
  );
  const scale = useTransform(
    progress,
    [end, end + span],
    [1, isLast ? 1 : 0.75],
  );
  const filter = useTransform(
    progress,
    [end, end + span],
    ["brightness(1)", isLast ? "brightness(1)" : "brightness(0.35)"],
  );

  return (
    <motion.img
      src={slide.src}
      alt={slide.alt}
      draggable={false}
      loading={index === 0 ? "eager" : "lazy"}
      style={{ clipPath, scale, filter, zIndex: index }}
      className="absolute inset-0 size-full object-cover will-change-transform"
    />
  );
}

/* ── component ───────────────────────────────────────────────── */

/**
 * A pinned, scroll-driven carousel. The title and subtitle wrap two
 * counter-rotating cylinders behind a centred image card; as you scroll, the
 * next image wipes down over the last (which shrinks and dims), and the
 * cylinders swap to the new slide's words and colour halfway through.
 *
 * Honours `prefers-reduced-motion`: the cylinders hold still. The wipe stays,
 * since it only moves when the user scrolls.
 */
export function OrbitTextCarousel({
  slides,
  spinDuration = 60,
  container,
  scrollPerImage = 100,
  label = "Image carousel",
  className,
}: OrbitTextCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const [fontsReady, setFontsReady] = React.useState(0);
  const [index, setIndex] = React.useState(0);

  const count = slides.length;
  const slide = slides[index];

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    // Glyph widths are measured, so re-measure once web fonts swap in.
    el.ownerDocument.fonts?.ready.then(() => setFontsReady((n) => n + 1));
    return () => ro.disconnect();
  }, []);

  // Scroll progress (0 → 1) read from the section's *own* window. motion's
  // `useScroll` binds to the global `window`, so it goes dead inside the docs
  // preview iframe; `ownerDocument.defaultView` works in both.
  const progress = useMotionValue(0);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const win = el.ownerDocument.defaultView ?? window;
    const box = container?.current ?? null;
    const target: HTMLElement | Window = box ?? win;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const viewport = box ? box.clientHeight : win.innerHeight;
      const top = box ? rect.top - box.getBoundingClientRect().top : rect.top;
      const travel = Math.max(1, rect.height - viewport);
      progress.set(Math.min(1, Math.max(0, -top / travel)));
    };
    const onScroll = () => {
      if (!raf) raf = win.requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("resize", onScroll);
    return () => {
      target.removeEventListener("scroll", onScroll);
      win.removeEventListener("resize", onScroll);
      if (raf) win.cancelAnimationFrame(raf);
    };
  }, [progress, container]);

  // Words and colour switch once the incoming wipe is halfway down.
  useMotionValueEvent(progress, "change", (v) => {
    setIndex(Math.min(count - 1, Math.max(0, Math.floor(v * count - 0.3))));
  });

  // Everything scales off the stage, so the cylinders keep their shape at any
  // size. Ratios are tuned so the walls reach just past the side edges.
  const fontSize = Math.min(size.w * 0.2, size.h * 0.2);
  const minRadius = Math.max(fontSize * 3.5, size.w * 0.55);

  const rings = React.useMemo(() => {
    const el = stageRef.current;
    if (!el || !fontSize) return null;
    const cs = getComputedStyle(el);
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
    const cache = new Map<string, number>();
    const measure = (c: string) => {
      if (!cache.has(c)) cache.set(c, ctx.measureText(c).width);
      return cache.get(c)!;
    };
    return {
      top: buildRing(slide.title, minRadius, measure),
      bottom: slide.subtitle
        ? buildRing(slide.subtitle, minRadius, measure)
        : null,
    };
    // fontsReady is a re-measure trigger, not an input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.title, slide.subtitle, fontSize, minRadius, fontsReady]);

  // Time-driven, so the spin carries on unbroken when the rings remount for a
  // new slide. The rows turn in opposite directions.
  const time = useTime();
  const degPerMs = 360 / (spinDuration * 1000);
  const spinTop = useTransform(time, (t) =>
    prefersReducedMotion ? 0 : t * degPerMs,
  );
  const spinBottom = useTransform(time, (t) =>
    prefersReducedMotion ? 0 : -t * degPerMs,
  );

  const pad = (n: number) => String(n).padStart(2, "0");
  const accent = slide.accent ?? "currentColor";

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={label}
      style={{ height: `${count * scrollPerImage}vh` }}
      className={cn("relative w-full", className)}
    >
      <div
        ref={stageRef}
        className="sticky top-0 isolate h-screen w-full select-none overflow-hidden bg-background font-bold uppercase text-foreground"
      >
        {/* cylinders */}
        <div
          aria-hidden
          style={{ color: accent, fontSize }}
          className="absolute inset-0 transition-colors duration-500"
        >
          <AnimatePresence mode="wait" initial={false}>
            {rings && (
              // Opacity lives on the perspective wrapper, never on a
              // preserve-3d node, or the browser flattens the cylinder.
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                // Viewer sits just outside the larger wall, so no glyph ever
                // passes behind the camera.
                style={{
                  perspective:
                    Math.max(rings.top.radius, rings.bottom?.radius ?? 0) * 1.1,
                }}
                className="absolute inset-0"
              >
                <TextRing
                  ring={rings.top}
                  offset={rings.bottom ? "- 0.475em" : ""}
                  spin={spinTop}
                />
                {rings.bottom && (
                  <TextRing
                    ring={rings.bottom}
                    offset="+ 0.475em"
                    spin={spinBottom}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* card */}
        <div className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 sm:w-[22%]">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            {slides.map((s, i) => (
              <CardImage
                key={s.src}
                slide={s}
                index={i}
                count={count}
                progress={progress}
              />
            ))}
          </div>
          {/* Theme colour, not the accent: small text needs the contrast. */}
          <div className="mt-2 flex justify-between font-mono text-[11px] font-normal tracking-[0.08em] text-muted-foreground">
            <span>
              {pad(index + 1)} / {pad(count)}
            </span>
            {slide.label && <span>{slide.label}</span>}
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {[slide.title, slide.subtitle].filter(Boolean).join(" ")}
        </span>
      </div>
    </section>
  );
}

export default OrbitTextCarousel;
