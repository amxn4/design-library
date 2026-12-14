"use client";

import { useEffect, useMemo, useState, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
const TICKS = 40;
const HANDLES = ["-top-0.75 -left-0.75", "-top-0.75 -right-0.75", "-bottom-0.75 -left-0.75", "-bottom-0.75 -right-0.75"];

export interface RulerNavItem {
  label: string;
  // The section's anchor, such as "#work".
  href: string;
}

export interface DesignRulerNavbarProps {
  logo: ReactNode;
  items: RulerNavItem[];
  cta?: { label: string; href: string };
  className?: string;
}

interface Section {
  top: number;
  height: number;
}

const idOf = (href: string) => href.replace("#", "");
const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Where each section sits on the page, re-measured when the page changes size.
function useSections(items: RulerNavItem[]) {
  const [state, setState] = useState({ sections: [] as Section[], pageWidth: 0, pageHeight: 0, viewport: 0 });
  useEffect(() => {
    const measure = () => {
      const sections = items.map((item) => {
        const element = document.getElementById(idOf(item.href));
        const box = element?.getBoundingClientRect();
        return { top: (box?.top ?? 0) + window.scrollY, height: box?.height ?? 0 };
      });
      const root = document.documentElement;
      setState({ sections, pageWidth: root.clientWidth, pageHeight: root.scrollHeight, viewport: window.innerHeight });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items]);
  return state;
}

// The index of the section in the middle band of the screen.
function useActiveIndex(items: RulerNavItem[]) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(items.findIndex((item) => idOf(item.href) === visible.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((item) => {
      const element = document.getElementById(idOf(item.href));
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);
  return active;
}

// Frames on the ruler are all the same size, so a page position maps onto them section by section.
function toRuler(y: number, sections: Section[]) {
  const count = sections.length;
  if (!count) return 0;
  const index = sections.findIndex((section, i) => y < section.top + section.height || i === count - 1);
  const section = sections[Math.max(0, index)];
  const within = section.height ? clamp((y - section.top) / section.height) : 0;
  return (Math.max(0, index) + within) / count;
}

function fromRuler(ratio: number, sections: Section[]) {
  const count = sections.length;
  if (!count) return 0;
  const index = Math.min(count - 1, Math.floor(clamp(ratio) * count));
  const within = clamp(ratio) * count - index;
  return sections[index].top + within * sections[index].height;
}

// A design-tool ruler down the left edge. Every section is an equal frame on it; the one you're reading sits in a
// selection box with its real size, a band shows what's on screen, and dragging the ruler scrolls the page.
export function DesignRulerNavbar({ logo, items, cta, className }: DesignRulerNavbarProps) {
  const { sections, pageWidth, viewport } = useSections(items);
  const active = useActiveIndex(items);
  const { scrollY } = useScroll();
  const bandTop = useTransform(scrollY, (y) => `${toRuler(y, sections) * 100}%`);
  const bandHeight = useTransform(scrollY, (y) => `${(toRuler(y + viewport, sections) - toRuler(y, sections)) * 100}%`);
  const [isDragging, setIsDragging] = useState(false);
  const ticks = useMemo(() => Array.from({ length: TICKS + 1 }, (_, i) => i), []);

  const scrubTo = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const y = fromRuler((event.clientY - box.top) / box.height, sections);
    window.scrollTo({ top: y - viewport / 2 });
  };

  const jump = (index: number) => {
    window.scrollTo({ top: sections[index]?.top ?? 0, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className={cn(
          "fixed inset-x-0 top-0 z-40 flex h-12 items-center justify-between gap-4 border-b border-border bg-background/90 pr-4 pl-14 text-foreground backdrop-blur-xl sm:pl-28",
          className,
        )}
      >
        <a href="#top" aria-label="Home">
          {logo}
        </a>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Page <span className="px-1">/</span>
          <span className="font-medium text-foreground">{items[active]?.label}</span>
        </p>
        {cta && (
          <a
            href={cta.href}
            className="inline-flex h-8 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {cta.label}
          </a>
        )}
      </motion.header>
      <motion.nav
        aria-label="Page ruler"
        initial={{ x: "-100%" }}
        animate={{ x: "0%" }}
        transition={SPRING_SOFT}
        className="fixed inset-y-0 left-0 z-50 flex w-10 flex-col border-r border-border bg-background/90 text-foreground backdrop-blur-xl sm:w-24"
      >
        <div aria-hidden className="grid h-12 shrink-0 place-items-center border-b border-border text-xs text-muted-foreground">
          px
        </div>
        <div
          onPointerDown={(event) => {
            setIsDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
            scrubTo(event);
          }}
          onPointerMove={(event) => isDragging && scrubTo(event)}
          onPointerUp={() => setIsDragging(false)}
          className={cn("relative flex-1 touch-none select-none", isDragging ? "cursor-grabbing" : "cursor-grab")}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {ticks.map((i) => (
              <span
                key={i}
                style={{ top: `${(i / TICKS) * 100}%` }}
                className={cn("absolute right-0 h-px bg-border", i % 5 === 0 ? "w-3" : "w-1.5")}
              />
            ))}
          </div>
          {items.map((item, index) => {
            const isActive = index === active;
            return (
              <motion.button
                key={item.href}
                type="button"
                aria-label={`Go to ${item.label}`}
                aria-current={isActive ? "true" : undefined}
                // Pointer presses scrub the ruler; Enter and Space (detail 0) jump to the section.
                onClick={(event) => event.detail === 0 && jump(index)}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.3 + index * 0.07, duration: 0.5, ease: EASE_OUT }}
                style={{ top: `${(index / items.length) * 100}%`, height: `${100 / items.length}%` }}
                className="group absolute right-4 left-1.5 origin-top py-0.5 outline-none sm:right-5 sm:left-2"
              >
                <span
                  className={cn(
                    "relative block h-full rounded-sm border transition-colors group-focus-visible:border-primary",
                    isActive ? "border-primary bg-primary/10" : "border-border bg-muted group-hover:border-primary/60",
                  )}
                >
                  <span className="absolute inset-0 hidden items-center justify-center px-1 sm:flex">
                    <span className="truncate text-xs font-medium">{item.label}</span>
                  </span>
                  {isActive &&
                    HANDLES.map((position) => (
                      <span key={position} className={cn("absolute size-1.5 border border-primary bg-background", position)} />
                    ))}
                  <AnimatePresence>
                    {isActive && sections[index] && (
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.25, ease: EASE_OUT }}
                        className="absolute top-0 left-full ml-3 hidden rounded-sm bg-primary px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-primary-foreground tabular-nums sm:block"
                      >
                        {item.label} · {pageWidth} × {Math.round(sections[index].height)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>
            );
          })}
          <motion.div
            aria-hidden
            style={{ top: bandTop, height: bandHeight }}
            className="pointer-events-none absolute inset-x-0 border-y border-primary/50 bg-primary/10"
          />
        </div>
      </motion.nav>
    </MotionConfig>
  );
}

export default DesignRulerNavbar;
 