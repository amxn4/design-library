"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";

export interface FlapNavItem {
  label: string;
  // The section's anchor, such as "#pricing".
  href: string;
}

export interface SplitFlapNavbarProps {
  logo: ReactNode;
  items: FlapNavItem[];
  cta?: { label: string; href: string };
  className?: string;
}

const cn = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(" ");

const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
const SPRING_SETTLE = { type: "spring", stiffness: 420, damping: 41 } as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const STEP_MS = 55;
const FLIPS_BEFORE_FIRST = 4;
const randomLetter = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)];

// The id of the section in the middle band of the viewport.
function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

// Pads `text` to `length` tiles. When it changes, each tile runs through a few random letters before
// landing, left to right, like a station departures board.
function useSplitFlap(text: string, length: number): string[] {
  const target = text.toUpperCase().padEnd(length).slice(0, length);
  const [tiles, setTiles] = useState(() => target.split(""));
  const isReduced = useReducedMotion();
  useEffect(() => {
    if (isReduced) return;
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setTiles(
        target
          .split("")
          .map((char, index) => (step >= FLIPS_BEFORE_FIRST + index || char === " " ? char : randomLetter())),
      );
      if (step >= FLIPS_BEFORE_FIRST + length) window.clearInterval(timer);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [target, length, isReduced]);
  return isReduced ? target.split("") : tiles;
}

// One tile: the new letter folds down over the hinge as the old one folds away.
function FlapTile({ char }: { char: string }) {
  return (
    <span className="relative grid h-6 w-4 place-items-center overflow-hidden rounded-sm bg-white/10 font-mono text-xs font-semibold text-white [perspective:400px] sm:h-9 sm:w-7 sm:text-lg">
      <AnimatePresence initial={false}>
        <motion.span
          key={char}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: 90, opacity: 0 }}
          transition={{ duration: 0.08 }}
          className="absolute"
        >
          {char}
        </motion.span>
      </AnimatePresence>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-black/50" />
    </span>
  );
}

function FlapWord({ text, length }: { text: string; length: number }) {
  const tiles = useSplitFlap(text, length);
  return (
    <span className="flex gap-0.5">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="flex gap-0.5">
        {tiles.map((char, index) => (
          <FlapTile key={index} char={char} />
        ))}
      </span>
    </span>
  );
}

function MenuIcon({ isOpen }: { isOpen: boolean }) {
  const line = "absolute left-0 h-0.5 w-full rounded-full bg-current";
  return (
    <span className="relative block h-3 w-[18px]" aria-hidden>
      <motion.span className={line} initial={false} transition={SPRING_SETTLE}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: 45 } : { top: "0%", y: "0%", rotate: 0 }} />
      <motion.span className={line} initial={false} transition={SPRING_SETTLE}
        animate={isOpen ? { top: "50%", y: "-50%", rotate: -45 } : { top: "100%", y: "-100%", rotate: 0 }} />
    </span>
  );
}

type Status = "Read" | "Now" | "Next";
const STATUS_STYLE: Record<Status, string> = {
  Read: "text-white/40",
  Now: "bg-amber-300 text-neutral-950",
  Next: "text-white/75",
};
const statusOf = (index: number, activeIndex: number): Status =>
  index < activeIndex ? "Read" : index === activeIndex ? "Now" : "Next";

// The departures board: every section as a departure, in page order, each row flipping down into place.
function FlapBoard({ items, activeIndex, cta, onNavigate }: {
  items: FlapNavItem[];
  activeIndex: number;
  cta?: SplitFlapNavbarProps["cta"];
  onNavigate: () => void;
}) {
  return (
    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={SPRING_SOFT}
      className="overflow-hidden border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-5">
        <p className="flex gap-4 px-3 pb-2 text-xs text-white/40">
          <span className="w-8">Gate</span>
          <span className="flex-1">Section</span>
          <span>Status</span>
        </p>
        <ul className="flex flex-col [perspective:400px]">
          {items.map((item, index) => {
            const status = statusOf(index, activeIndex);
            return (
              <motion.li key={item.href} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }}
                transition={{ delay: index * 0.05, duration: 0.35, ease: EASE_OUT }} className="origin-top">
                <a href={item.href} onClick={onNavigate}
                  className="flex items-center gap-4 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/5">
                  <span className="w-8 font-mono text-sm text-white/40 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-mono text-lg font-semibold uppercase">{item.label}</span>
                  <span className={cn("rounded-sm px-2 py-0.5 text-xs font-semibold", STATUS_STYLE[status])}>{status}</span>
                </a>
              </motion.li>
            );
          })}
        </ul>
        {cta && (
          <a href={cta.href} onClick={onNavigate}
            className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg bg-white px-4 text-sm font-semibold text-neutral-950 sm:w-auto">
            {cta.label}
          </a>
        )}
      </div>
    </motion.div>
  );
}

// An airport departures board. The section you're reading flips onto the board letter by letter,
// and the menu lists every section as a departure: read, now, or next.
export function SplitFlapNavbar({ logo, items, cta, className }: SplitFlapNavbarProps) {
  const ids = useMemo(() => items.map((item) => item.href.replace("#", "")), [items]);
  const activeId = useActiveSection(ids);
  const activeIndex = Math.max(0, ids.indexOf(activeId ?? ""));
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);
  const tileCount = Math.max(...items.map((item) => item.label.length));

  return (
    <MotionConfig reducedMotion="user">
      <motion.header initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={SPRING_SOFT}
        className={cn("fixed inset-x-0 top-0 z-50 bg-neutral-950 text-white", className)}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-5">
          <a href={items[0]?.href ?? "#"} aria-label="Home" className="shrink-0 text-white">{logo}</a>
          <p className="mx-auto flex items-center gap-3" aria-live="polite">
            <span className="hidden text-xs font-medium text-white/50 sm:block">Now reading</span>
            <FlapWord text={items[activeIndex]?.label ?? ""} length={tileCount} />
          </p>
          <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}
            aria-label={isOpen ? "Close departures" : "Open departures"}
            className="flex h-10 shrink-0 items-center gap-2.5 rounded-lg bg-white/10 px-3 text-sm font-medium outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/40">
            <span className="hidden sm:inline">Departures</span>
            <MenuIcon isOpen={isOpen} />
          </button>
        </div>
        <AnimatePresence>
          {isOpen && <FlapBoard items={items} activeIndex={activeIndex} cta={cta} onNavigate={close} />}
        </AnimatePresence>
      </motion.header>
    </MotionConfig>
  );
}
