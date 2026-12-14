"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

// ---- inlined from registry/default/motion/horizontal-scroll.tsx ----
export type HorizontalScrollProps = {
  children: ReactNode;
  /** Horizontal px moved per px scrolled. Higher is faster and shorter. */
  speed?: number;
  /** Scrollable ancestor to track instead of the window. */
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  /** Sizes the pinned panel; defaults to the full viewport height. */
  panelClassName?: string;
  trackClassName?: string;
};

export function HorizontalScroll({
  children,
  speed = 1,
  containerRef,
  className,
  panelClassName,
  trackClassName,
}: HorizontalScrollProps) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ distance: 0, panelHeight: 0 });

  useEffect(() => {
    const panel = panelRef.current;
    const track = trackRef.current;
    if (reduceMotion || !panel || !track) return;
    const measure = () =>
      setSize({
        distance: Math.max(0, track.scrollWidth - panel.clientWidth),
        panelHeight: panel.clientHeight,
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    ro.observe(track);
    return () => ro.disconnect();
  }, [reduceMotion]);

  const { scrollYProgress } = useScroll({
    container: containerRef,
    offset: ["start start", "end end"],
    target: sectionRef,
  });
  // A motion value, so the transform follows re-measurements, not just scroll.
  const distance = useMotionValue(0);
  useEffect(() => distance.set(size.distance), [distance, size.distance]);
  const x = useTransform(
    [scrollYProgress, distance],
    ([p, d]: number[]) => -(p ?? 0) * (d ?? 0),
  );

  // Reduced motion: no scroll hijack, just a normal horizontal scroller.
  if (reduceMotion) {
    return (
      <div className={cn("overflow-x-auto", className)} ref={sectionRef}>
        <div className={cn("flex w-max gap-6 p-6", trackClassName)}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative", className)}
      ref={sectionRef}
      style={{
        height: size.panelHeight
          ? size.panelHeight + size.distance / speed
          : undefined,
      }}
    >
      <div
        className={cn(
          "sticky top-0 flex h-svh items-center overflow-hidden",
          panelClassName,
        )}
        ref={panelRef}
      >
        <motion.div
          className={cn("flex w-max gap-6 px-6", trackClassName)}
          ref={trackRef}
          style={{ x }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=576&h=320&fit=crop&dpr=2&q=80`;

const cases = [
  {
    client: "Alpine Huts",
    id: "1506905925346-21bda4d32df4",
    result: "+38% bookings",
  },
  {
    client: "Tidewater",
    id: "1505142468610-359e7d316be0",
    result: "2× faster checkout",
  },
  { client: "Grove", id: "1441974231531-c6227db76b6e", result: "-24% churn" },
  {
    client: "Nightline",
    id: "1477959858617-67f85cf4f1df",
    result: "1M monthly riders",
  },
  {
    client: "Dunewalk",
    id: "1509316785289-025f5b846b35",
    result: "4.9★ app rating",
  },
];

export default function HorizontalScrollCaseStudies() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-80 w-full overflow-y-auto" ref={containerRef}>
      <HorizontalScroll containerRef={containerRef} panelClassName="h-80">
        {cases.map((c) => (
          <article
            className="w-64 shrink-0 overflow-hidden rounded-2xl border bg-card"
            key={c.client}
          >
            <img
              alt=""
              className="h-36 w-full object-cover"
              src={photo(c.id)}
            />
            <div className="p-4">
              <h3 className="font-semibold text-foreground">{c.client}</h3>
              <p className="text-muted-foreground text-sm">{c.result}</p>
            </div>
          </article>
        ))}
      </HorizontalScroll>
      <p className="py-10 text-center text-muted-foreground text-sm">
        See all case studies →
      </p>
    </div>
  );
}
