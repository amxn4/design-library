"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
const SPRING_SETTLE = { type: "spring", stiffness: 380, damping: 32 } as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
// The edge moving toward the target snaps there; the edge behind lags, so the pill stretches like a drop of liquid.
const LEADING = { type: "spring", stiffness: 520, damping: 38 } as const;
const TRAILING = { type: "spring", stiffness: 170, damping: 22 } as const;

const riseIn = (i: number, delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: delay + i * 0.05, duration: 0.45, ease: EASE_OUT },
});

export interface NavItem {
  label: string;
  href: string;
}

export interface NavCta {
  label: string;
  href: string;
}

export interface ElasticPillNavbarProps {
  logo: ReactNode;
  items: NavItem[];
  cta?: NavCta;
  className?: string;
}

interface Span {
  left: number;
  right: number;
}

// The label of the link whose section is in the middle band of the screen.
function useActiveLabel(items: NavItem[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(items.find((item) => item.href === `#${visible.target.id}`)?.label ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((item) => {
      const element = document.getElementById(item.href.replace("#", ""));
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);
  return active;
}

// Where each link sits inside the list, re-measured when the list changes size.
function useLinkSpans(listRef: RefObject<HTMLUListElement | null>): Span[] {
  const [spans, setSpans] = useState<Span[]>([]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const origin = list.getBoundingClientRect().left;
      setSpans(
        [...list.querySelectorAll("a")].map((link) => {
          const box = link.getBoundingClientRect();
          return { left: box.left - origin, right: box.right - origin };
        }),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [listRef]);
  return spans;
}

// Moves the pill's left and right edges to `target` on two different springs.
function useElasticEdges(target: Span | null) {
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const hasPlaced = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const width = useTransform(() => right.get() - left.get());

  useEffect(() => {
    if (!target) return;
    // The first placement, and every move under reduced motion, is instant.
    if (!hasPlaced.current || shouldReduceMotion) {
      left.jump(target.left);
      right.jump(target.right);
      hasPlaced.current = true;
      return;
    }
    const isMovingRight = target.left > left.get();
    const leftAnimation = animate(left, target.left, isMovingRight ? TRAILING : LEADING);
    const rightAnimation = animate(right, target.right, isMovingRight ? LEADING : TRAILING);
    return () => {
      leftAnimation.stop();
      rightAnimation.stop();
    };
  }, [target, left, right, shouldReduceMotion]);

  return { left, width };
}

// Two lines that cross into an X.
function MenuIcon({ isOpen }: { isOpen: boolean }) {
  const line = "absolute left-0 h-0.5 w-full rounded-full bg-current";
  return (
    <span className="relative block h-3 w-4.5" aria-hidden>
      <motion.span className={line} initial={false} transition={SPRING_SETTLE}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: 45 } : { top: "0%", y: "0%", rotate: 0 }} />
      <motion.span className={line} initial={false} transition={SPRING_SETTLE}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: -45 } : { top: "100%", y: "-100%", rotate: 0 }} />
    </span>
  );
}

// Links over one blue pill that stretches from link to link: to the hovered one, else the section you're in.
function ElasticLinks({ items, activeLabel }: { items: NavItem[]; activeLabel: string | null }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const spans = useLinkSpans(listRef);
  const activeIndex = items.findIndex((item) => item.label === activeLabel);
  const targetIndex = hoveredIndex ?? (activeIndex === -1 ? null : activeIndex);
  const target = useMemo(() => (targetIndex === null ? null : (spans[targetIndex] ?? null)), [targetIndex, spans]);
  const { left, width } = useElasticEdges(target);

  return (
    <ul ref={listRef} onMouseLeave={() => setHoveredIndex(null)} className="relative hidden items-center md:flex">
      <motion.span
        aria-hidden
        style={{ left, width }}
        animate={{ opacity: target ? 1 : 0 }}
        className="absolute inset-y-0 rounded-full bg-blue-600 shadow-[0_6px_20px_-6px_rgba(37,99,235,0.6)]"
      />
      {items.map((item, index) => (
        <motion.li key={item.label} {...riseIn(index, 0.15)} className="relative">
          <a
            href={item.href}
            onMouseEnter={() => setHoveredIndex(index)}
            onFocus={() => setHoveredIndex(index)}
            onBlur={() => setHoveredIndex(null)}
            aria-current={item.label === activeLabel ? "true" : undefined}
            className={cn(
              "flex h-9 items-center px-4 text-sm font-medium transition-colors duration-200 outline-none",
              index === targetIndex
                ? "text-white"
                : "text-slate-900/60 hover:text-slate-900 dark:text-white/60 dark:hover:text-white",
            )}
          >
            {item.label}
          </a>
        </motion.li>
      ))}
    </ul>
  );
}

// A floating bar whose blue pill stretches like liquid on its way between links, leading edge first,
// and rests on the section you're reading. On phones it opens into a menu.
export function ElasticPillNavbar({ logo, items, cta, className }: ElasticPillNavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeLabel = useActiveLabel(items);

  return (
    <MotionConfig reducedMotion="user">
      <header className={cn("fixed inset-x-0 top-4 z-50 flex justify-center px-3", className)}>
        <nav
          aria-label="Main"
          className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white/90 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/85 dark:shadow-black/30"
        >
          <div className="flex h-14 items-center justify-between gap-3 pr-2 pl-5">
            <a href="#top" aria-label="Home" className="text-slate-900 dark:text-white">
              {logo}
            </a>
            <ElasticLinks items={items} activeLabel={activeLabel} />
            <div className="flex items-center gap-1">
              {cta && (
                <a
                  href={cta.href}
                  className="hidden h-9 items-center rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700 md:inline-flex dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  {cta.label}
                </a>
              )}
              <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
                className="inline-flex size-11 items-center justify-center rounded-full text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 md:hidden dark:text-white"
              >
                <MenuIcon isOpen={isOpen} />
              </button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={SPRING_SOFT}
                className="overflow-hidden md:hidden"
              >
                <ul className="flex flex-col gap-1 px-3 pt-1 pb-3">
                  {items.map((item, index) => (
                    <motion.li key={item.label} {...riseIn(index, 0.08)}>
                      <a
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex h-12 items-center rounded-2xl px-4 text-lg font-medium transition-colors",
                          item.label === activeLabel
                            ? "bg-blue-600 text-white"
                            : "text-slate-900 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10",
                        )}
                      >
                        {item.label}
                      </a>
                    </motion.li>
                  ))}
                  {cta && (
                    <motion.li {...riseIn(items.length, 0.08)} className="pt-2">
                      <a
                        href={cta.href}
                        onClick={() => setIsOpen(false)}
                        className="flex h-12 w-full items-center justify-center rounded-full bg-slate-900 text-base font-semibold text-white dark:bg-white dark:text-slate-900"
                      >
                        {cta.label}
                      </a>
                    </motion.li>
                  )}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </MotionConfig>
  );
}

export default ElasticPillNavbar;