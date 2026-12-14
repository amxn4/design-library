"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
const SPRING_SETTLE = { type: "spring", stiffness: 380, damping: 32 } as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const GLASS_SHADOW = "shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_8px_32px_-8px_rgba(15,23,42,0.25)]";

// A list item that rises in after `delay`, one step per index.
const riseIn = (i: number, delay = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: delay + i * 0.05, duration: 0.4, ease: EASE_OUT },
});

export interface NavItem {
  label: string;
  href: string;
}

export interface NavCta {
  label: string;
  href: string;
}

export interface LiquidGlassNavbarProps {
  logo: ReactNode;
  items: NavItem[];
  cta?: NavCta;
  className?: string;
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

// Liquid glass: a frosted pill that blurs and brightens whatever scrolls beneath it, with a lit rim,
// and a smaller glass lens that glides under the hovered link. On phones it opens into a full glass menu.
export function LiquidGlassNavbar({ logo, items, cta, className }: LiquidGlassNavbarProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <header className={cn("fixed inset-x-0 top-4 z-50 flex justify-center px-3", className)}>
        <motion.nav
          aria-label="Main"
          initial={{ opacity: 0, y: -16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={SPRING_SOFT}
          className={cn(
            "relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/60 bg-white/25 backdrop-blur-2xl backdrop-saturate-200",
            GLASS_SHADOW,
          )}
        >
          <span aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
          <div className="flex h-14 items-center justify-between gap-3 pr-2 pl-5">
            <a href="#top" aria-label="Home" className="text-slate-900">
              {logo}
            </a>
            <ul className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
              {items.map((item, index) => (
                <motion.li key={item.label} {...riseIn(index, 0.2)}>
                  <a
                    href={item.href}
                    onMouseEnter={() => setHovered(item.label)}
                    onFocus={() => setHovered(item.label)}
                    className={cn(
                      "relative z-0 flex h-9 items-center px-3.5 text-sm font-medium text-slate-900/70 transition-colors duration-200 outline-none hover:text-slate-900 focus-visible:text-slate-900",
                      hovered === item.label && "text-slate-900",
                    )}
                  >
                    {hovered === item.label && (
                      <motion.span
                        layoutId={`${id}-lens`}
                        transition={SPRING_SETTLE}
                        className={cn("absolute inset-0 -z-10 rounded-full border border-white/70 bg-white/55", GLASS_SHADOW)}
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
                  className="hidden h-9 items-center rounded-full bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 md:inline-flex"
                >
                  {cta.label}
                </a>
              )}
              <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
                className="inline-flex size-11 items-center justify-center rounded-full text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 md:hidden"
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
                        className="flex h-12 items-center rounded-2xl px-4 text-lg font-medium text-slate-900 transition-colors hover:bg-white/40"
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
                        className="flex h-12 w-full items-center justify-center rounded-full bg-slate-900 text-base font-semibold text-white"
                      >
                        {cta.label}
                      </a>
                    </motion.li>
                  )}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </header>
    </MotionConfig>
  );
}

export default LiquidGlassNavbar;
