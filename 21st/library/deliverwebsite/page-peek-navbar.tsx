"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const PEEK_WIDTH = 320;
const GLIDE = { type: "spring", stiffness: 380, damping: 40 } as const;
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;

export interface PeekItem {
  label: string;
  href: string;
  // A screenshot of the top of the page the link opens, and one line on what it holds.
  preview?: { src: string; caption: string };
}

export interface PagePeekNavbarProps {
  logo: ReactNode;
  items: PeekItem[];
  cta?: { label: string; href: string };
  className?: string;
}

// The label of the link whose section is in the middle band of the screen.
function useActiveLabel(items: PeekItem[]) {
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

// The preview under the bar. Every picture is loaded up front and stacked, so moving between links only glides the
// card and crossfades the picture; it never waits for an image.
function PeekCard({ items, index, left }: { items: PeekItem[]; index: number | null; left: number }) {
  const isOpen = index !== null;
  const current = isOpen ? items[index] : null;
  return (
    // The top padding bridges the gap to the bar, so the pointer can travel onto the card without closing it.
    <motion.div
      initial={false}
      animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : -4, x: left }}
      transition={{ x: GLIDE, default: { duration: 0.18 } }}
      style={{ width: PEEK_WIDTH }}
      className={cn("absolute top-full left-0 hidden pt-2 md:block", !isOpen && "pointer-events-none")}
    >
      <a
        href={current?.href}
        tabIndex={-1}
        aria-hidden
        className="block rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg shadow-foreground/5"
      >
        <span className="relative block aspect-[16/10] overflow-hidden rounded-lg bg-muted">
          {items.map((item, itemIndex) =>
            item.preview ? (
              <img
                key={item.label}
                src={item.preview.src}
                alt=""
                className={cn(
                  "absolute inset-0 size-full object-cover object-top transition-opacity duration-200",
                  itemIndex === index ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null,
          )}
        </span>
        <span className="block px-1 pt-2.5 pb-1 text-sm">
          <span className="block font-medium">{current?.label}</span>
          <span className="block text-muted-foreground">{current?.preview?.caption}</span>
        </span>
      </a>
    </motion.div>
  );
}

function MenuIcon({ isOpen }: { isOpen: boolean }) {
  const line = "absolute left-0 h-0.5 w-full rounded-full bg-current";
  return (
    <span className="relative block h-3 w-4.5" aria-hidden>
      <motion.span className={line} initial={false} animate={isOpen ? { top: "50%", y: "-50%", rotate: 45 } : { top: "0%", y: "0%", rotate: 0 }} />
      <motion.span className={line} initial={false} animate={isOpen ? { top: "50%", y: "-50%", rotate: -45 } : { top: "100%", y: "-100%", rotate: 0 }} />
    </span>
  );
}

// Point at a link and a small, real preview of that page slides out under the bar, gliding to the next link instead
// of closing, so visitors see where they're going before they click.
export function PagePeekNavbar({ logo, items, cta, className }: PagePeekNavbarProps) {
  const [peekIndex, setPeekIndex] = useState<number | null>(null);
  const [peekLeft, setPeekLeft] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const activeLabel = useActiveLabel(items);

  const peek = (index: number) => {
    const link = linkRefs.current[index];
    const bar = barRef.current;
    if (!link || !bar || !items[index].preview) return setPeekIndex(null);
    const centred = link.offsetLeft + link.offsetWidth / 2 - PEEK_WIDTH / 2;
    setPeekLeft(Math.min(Math.max(centred, 0), bar.clientWidth - PEEK_WIDTH));
    setPeekIndex(index);
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        onMouseLeave={() => setPeekIndex(null)}
        className={cn("fixed inset-x-0 top-0 z-50 border-b border-border bg-background text-foreground", className)}
      >
        <div ref={barRef} className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
          <a href="#top" aria-label="Home" className="outline-none">
            {logo}
          </a>
          <ul className="hidden items-center gap-1 md:flex" onBlur={() => setPeekIndex(null)}>
            {items.map((item, index) => (
              <li key={item.label}>
                <a
                  ref={(element) => {
                    linkRefs.current[index] = element;
                  }}
                  href={item.href}
                  onMouseEnter={() => peek(index)}
                  onFocus={() => peek(index)}
                  aria-current={activeLabel === item.label ? "true" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm transition-colors duration-150 outline-none hover:text-foreground focus-visible:bg-muted",
                    peekIndex === index || activeLabel === item.label ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.preview && (
                    <img
                      src={item.preview.src}
                      alt=""
                      className="h-3.5 w-5 rounded-[2px] object-cover object-top ring-1 ring-border"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            {cta && (
              <a
                href={cta.href}
                className="hidden h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 md:inline-flex"
              >
                {cta.label}
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className="inline-flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <MenuIcon isOpen={isOpen} />
            </button>
          </div>
          <PeekCard items={items} index={peekIndex} left={peekLeft} />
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
                {items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="flex h-12 items-center rounded-xl px-4 text-lg font-medium hover:bg-muted"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                {cta && (
                  <li className="pt-2">
                    <a
                      href={cta.href}
                      onClick={() => setIsOpen(false)}
                      className="flex h-12 w-full items-center justify-center rounded-xl bg-primary font-medium text-primary-foreground"
                    >
                      {cta.label}
                    </a>
                  </li>
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}

export default PagePeekNavbar;
 