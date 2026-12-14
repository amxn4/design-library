"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export interface TimelineItem {
  label: string;
  // The id of the section this clip stands for, as "#id".
  href: string;
}

export interface TimelineScrubberNavbarProps {
  logo: ReactNode;
  items: TimelineItem[];
  cta?: { label: string; href: string };
  className?: string;
}

// A slice of the page, 0 (top) to 1 (bottom).
type Range = [number, number];

interface PageMetrics {
  sections: { top: number; height: number }[];
  pageHeight: number;
}

const sectionId = (href: string) => href.replace("#", "");

// Where each section sits on the page, re-measured whenever the page changes size.
function usePageMetrics(ids: readonly string[]): PageMetrics {
  const [metrics, setMetrics] = useState<PageMetrics>({ sections: [], pageHeight: 0 });
  useEffect(() => {
    const measure = () => {
      const sections = ids.flatMap((id) => {
        const element = document.getElementById(id);
        if (!element) return [];
        const { top, height } = element.getBoundingClientRect();
        return [{ top: top + window.scrollY, height }];
      });
      setMetrics({ sections, pageHeight: document.documentElement.scrollHeight });
    };
    // ResizeObserver also fires once on observe, which takes the first measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ids]);
  return metrics;
}

// Each section's share of the page. The first starts at 0 and the last ends at 1, so the playhead reaches both ends.
function pageRanges({ sections, pageHeight }: PageMetrics, count: number): Range[] {
  if (sections.length !== count || pageHeight <= 0)
    return Array.from({ length: count }, (_, index) => [index / count, (index + 1) / count]);
  return sections.map((section, index) => [
    index === 0 ? 0 : clamp01(section.top / pageHeight),
    index === count - 1 ? 1 : clamp01((section.top + section.height) / pageHeight),
  ]);
}

function sectionIndexAt(position: number, ranges: Range[]): number {
  const found = ranges.findIndex(([, end]) => position < end);
  return found === -1 ? ranges.length - 1 : found;
}

// The clips are drawn the same size while the sections aren't: partway through a section on the page
// is the same way through its clip.
function toEqualScale(position: number, ranges: Range[]): number {
  const index = sectionIndexAt(position, ranges);
  const [start, end] = ranges[index];
  const fraction = end > start ? clamp01((position - start) / (end - start)) : 0;
  return (index + fraction) / ranges.length;
}

// The reverse, for dragging: a point on the track back to a position on the page.
function fromEqualScale(ratio: number, ranges: Range[]): number {
  const index = Math.min(ranges.length - 1, Math.floor(ratio * ranges.length));
  const [start, end] = ranges[index];
  return start + (ratio * ranges.length - index) * (end - start);
}

function scrollToHref(href: string) {
  const element = document.getElementById(sectionId(href));
  if (!element) return;
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - margin, behavior: "smooth" });
}

// Press and drag along the track, and the page follows the pointer.
function useScrub(ranges: Range[]) {
  const isScrubbing = useRef(false);
  const scrubTo = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = clamp01((event.clientX - rect.left) / rect.width);
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: fromEqualScale(ratio, ranges) * scrollRange, behavior: "instant" });
  };
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      isScrubbing.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      scrubTo(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (isScrubbing.current) scrubTo(event);
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      isScrubbing.current = false;
      event.currentTarget.releasePointerCapture(event.pointerId);
    },
  };
}

// The page as an editing timeline: each section is a clip on the track, a playhead runs from start to end
// as you scroll, and dragging anywhere along the track scrubs the page.
export function TimelineScrubberNavbar({ logo, items, cta, className }: TimelineScrubberNavbarProps) {
  const ids = useMemo(() => items.map((item) => sectionId(item.href)), [items]);
  const metrics = usePageMetrics(ids);
  const ranges = useMemo(() => pageRanges(metrics, items.length), [metrics, items.length]);
  const { scrollYProgress } = useScroll();
  const scrub = useScrub(ranges);

  // The label, the highlighted clip and the playhead all follow the same reading point.
  const [activeIndex, setActiveIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (progress) => setActiveIndex(sectionIndexAt(progress, ranges)));
  const playhead = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (progress) => playhead.set(toEqualScale(progress, ranges)));
  useEffect(() => playhead.set(toEqualScale(scrollYProgress.get(), ranges)), [playhead, scrollYProgress, ranges]);
  const playheadLeft = useTransform(playhead, (value) => `${clamp01(value) * 100}%`);
  const active = items[activeIndex] ?? items[0];

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className={cn("fixed inset-x-0 top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl", className)}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-5">
          <a href="#top" aria-label="Home" className="shrink-0 text-foreground">
            {logo}
          </a>
          <p aria-live="polite" className="ml-auto text-sm font-medium text-foreground sm:mr-auto sm:ml-4">
            {active?.label}
          </p>
          {cta && (
            <a
              href={cta.href}
              className="hidden h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
            >
              {cta.label}
            </a>
          )}
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-3">
          <div {...scrub} className="relative flex h-9 cursor-grab touch-none select-none active:cursor-grabbing">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.button
                  key={item.href}
                  type="button"
                  aria-label={`Go to ${item.label}`}
                  aria-current={isActive ? "true" : undefined}
                  // Pointer presses scrub; Enter and Space (detail 0) jump to the section start.
                  onClick={(event) => event.detail === 0 && scrollToHref(item.href)}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ delay: 0.2 + index * 0.06, duration: 0.5, ease: EASE_OUT }}
                  className="min-w-0 flex-1 origin-left px-0.5 outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className={cn(
                      "flex h-full items-center overflow-hidden rounded-md border px-2 text-left text-xs font-medium transition-colors",
                      isActive
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="hidden truncate sm:block">{item.label}</span>
                  </span>
                </motion.button>
              );
            })}
            <motion.div
              aria-hidden
              style={{ left: playheadLeft }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="pointer-events-none absolute -inset-y-1.5 w-0.5 -translate-x-1/2 bg-primary"
            >
              <span className="absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-primary" />
            </motion.div>
          </div>
        </div>
      </motion.header>
    </MotionConfig>
  );
}
 