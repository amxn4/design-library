"use client";

import { useId, useState, type ComponentType, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
// Quick but critically damped: it lands without overshooting. On a navbar, a bounce reads as a toy.
const SPRING_SETTLE = { type: "spring", stiffness: 420, damping: 41 } as const;

// Props for the n-th item of a list that rises in one after another.
const riseIn = (index: number, delay = 0, step = 0.05) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 6 },
  transition: { delay: delay + index * step, duration: 0.45, ease: EASE_OUT },
});

export interface MegaChild {
  label: string;
  href: string;
  description?: string;
}

export interface MegaItem {
  label: string;
  href: string;
  icon?: ComponentType<{ className?: string }>;
  // A link with children opens the dropdown; one without is a plain link.
  children?: MegaChild[];
}

export interface GlidingMegaMenuProps {
  logo: ReactNode;
  items: MegaItem[];
  cta?: { label: string; href: string };
  className?: string;
}

const SLIDE = 40;
// Content slides in from the side the pointer came from, and out the other way.
const variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * SLIDE }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -SLIDE }),
};

// One menu's content: its pages as rows with an icon tile, and a solid card to the right.
function MegaPanel({ item, cta, direction }: { item: MegaItem; cta?: { label: string; href: string }; direction: number }) {
  const Icon = item.icon;
  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className="grid grid-cols-5 gap-2 p-2"
    >
      <ul className="col-span-3 flex flex-col gap-1">
        {item.children?.map((child, index) => (
          <motion.li key={child.label} {...riseIn(index, 0.04, 0.04)}>
            <a
              href={child.href}
              className="group/row flex items-start gap-3 rounded-xl p-3 transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-muted text-primary transition-colors group-hover/row:bg-primary group-hover/row:text-primary-foreground">
                {Icon && <Icon className="size-4" />}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{child.label}</span>
                {child.description && <span className="text-xs text-muted-foreground">{child.description}</span>}
              </span>
            </a>
          </motion.li>
        ))}
      </ul>
      <a
        href={cta?.href ?? item.href}
        className="col-span-2 flex flex-col justify-between gap-6 rounded-xl bg-primary p-4 text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="text-xs font-medium tracking-widest uppercase opacity-70">{item.label}</span>
        <span className="flex items-end justify-between gap-2 text-lg leading-snug font-semibold">
          {cta ? cta.label : `All ${item.label.toLowerCase()}`}
          <ArrowUpRight className="size-5 shrink-0" />
        </span>
      </a>
    </motion.div>
  );
}

// Two lines that cross into an X.
function MenuIcon({ isOpen }: { isOpen: boolean }) {
  const line = "absolute left-0 h-0.5 w-full rounded-full bg-current";
  return (
    <span className="relative block h-3 w-4.5" aria-hidden>
      <motion.span
        className={line}
        initial={false}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: 45 } : { top: "0%", y: "0%", rotate: 0 }}
        transition={SPRING_SETTLE}
      />
      <motion.span
        className={line}
        initial={false}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: -45 } : { top: "100%", y: "-100%", rotate: 0 }}
        transition={SPRING_SETTLE}
      />
    </span>
  );
}

// A bar with a dropdown that stays open as you move between menus: the panel resizes to fit each one
// and the content slides across, instead of closing and reopening. One pill glides under the hovered link.
export function GlidingMegaMenu({ logo, items, cta, className }: GlidingMegaMenuProps) {
  const indicatorId = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [direction, setDirection] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const active = activeIndex === null ? null : items[activeIndex];

  const hoverItem = (index: number) => {
    setHovered(items[index].label);
    if (!items[index].children) return setActiveIndex(null);
    setDirection(activeIndex === null ? 0 : Math.sign(index - activeIndex));
    setActiveIndex(index);
  };
  const close = () => {
    setActiveIndex(null);
    setHovered(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        onMouseLeave={close}
        className={cn("fixed inset-x-0 top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl", className)}
      >
        <nav aria-label="Main" className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#top" aria-label="Home" className="text-foreground">
            {logo}
          </a>
          <ul className="hidden items-center md:flex">
            {items.map((item, index) => (
              <motion.li key={item.label} {...riseIn(index, 0.1)}>
                <a
                  href={item.href}
                  onMouseEnter={() => hoverItem(index)}
                  onFocus={() => hoverItem(index)}
                  aria-expanded={item.children ? activeIndex === index : undefined}
                  className={cn(
                    "relative z-0 flex h-9 items-center px-3.5 text-sm font-medium transition-colors duration-200 outline-none",
                    hovered === item.label ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {hovered === item.label && (
                    <motion.span
                      layoutId={indicatorId}
                      className="absolute inset-0 -z-10 rounded-full bg-muted"
                      transition={SPRING_SETTLE}
                    />
                  )}
                  {item.label}
                </a>
              </motion.li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            {cta && (
              <a
                href={cta.href}
                className="hidden h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
              >
                {cta.label}
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className="inline-flex size-11 items-center justify-center rounded-full text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <MenuIcon isOpen={isOpen} />
            </button>
          </div>
          <AnimatePresence>
            {active?.children && (
              <motion.div
                layout
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={SPRING_SETTLE}
                className="absolute top-full left-1/2 mt-2 hidden w-150 -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl md:block"
              >
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <MegaPanel key={active.label} item={active} cta={cta} direction={direction} />
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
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
                      className="flex h-12 items-center rounded-2xl px-4 text-lg font-medium text-foreground transition-colors hover:bg-muted"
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
                      className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-base font-medium text-primary-foreground"
                    >
                      {cta.label}
                    </a>
                  </motion.li>
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
 