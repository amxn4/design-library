"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TicketLink {
  label: string;
  href: string;
}

export interface TicketMenuProps {
  links: TicketLink[];
  /** Shown at the top of the ticket (wordmark, logo, text). */
  title?: ReactNode;
  /** Text the barcode is generated from. Same text, same barcode. */
  barcode?: string;
  /** Ticket colour. */
  color?: string;
  /** Text colour on the ticket. */
  ink?: string;
  triggerLabel?: string;
  /** Start with the ticket down (open). Default false. */
  defaultOpen?: boolean;
  closeLabel?: string;
  /** Classes for the Menu/Close trigger button. */
  triggerClassName?: string;
  /** Called when a link is chosen (after the ticket has flown out). */
  onNavigate?: (link: TicketLink) => void;
  /** Top-right slot on the ticket, e.g. a Cart button. Close is always top-left. */
  action?: ReactNode;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_IN = [0.55, 0, 1, 0.45] as const;
const TEAR = "8.6rem";
const NOTCH = ".9rem";

/** Deterministic barcode bars from a string. */
function useBarcode(text: string) {
  return useMemo(() => {
    let seed = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const bars: { x: number; w: number }[] = [];
    let x = 0;
    while (x < 200) {
      const w = 1 + Math.floor(rnd() * 4);
      bars.push({ x, w });
      x += w + 1 + Math.floor(rnd() * 3);
    }
    return { bars, width: x - 1 };
  }, [text]);
}

// Two round bites out of the ticket edges at the tear line.
const notchMask = [
  `radial-gradient(circle ${NOTCH} at -.09rem calc(100% - ${TEAR}), #0000 98%, #000)`,
  `radial-gradient(circle ${NOTCH} at calc(100% + .09rem) calc(100% - ${TEAR}), #0000 98%, #000)`,
].join(", ");

/**
 * A Menu button that drops a torn-off ticket from the top of the screen.
 * Links stagger in; Esc, a backdrop click or a link sends it back up.
 */
export function TicketMenu({
  links,
  title,
  barcode = "ADMIT-ONE-0001",
  color = "#81030a",
  ink = "#efefef",
  triggerLabel = "Menu",
  defaultOpen = false,
  closeLabel = "Close",
  triggerClassName,
  onNavigate,
  action,
}: TicketMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const userOpened = useRef(false); // focus the first link only when someone opened it (not on load)
  const pending = useRef<TicketLink | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const { bars, width } = useBarcode(barcode);
  const labelId = useId();

  // Esc to close, lock page scroll while open, focus the first link.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    if (userOpened.current) firstLinkRef.current?.focus({ preventScroll: true });
    return () => {
      removeEventListener("keydown", onKey);
      html.style.overflow = prev;
    };
  }, [open]);

  const onExited = () => {
    triggerRef.current?.focus({ preventScroll: true });
    const link = pending.current;
    pending.current = null;
    if (!link) return;
    if (onNavigate) onNavigate(link);
    else if (link.href.startsWith("#")) document.querySelector(link.href)?.scrollIntoView({ behavior: "smooth" });
    else location.href = link.href;
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          userOpened.current = true;
          setOpen((o) => !o);
        }}
        className={cn("cursor-pointer uppercase transition-opacity hover:opacity-75", triggerClassName)}
      >
        {triggerLabel}
      </button>

      <AnimatePresence onExitComplete={onExited}>
        {open && (
          <motion.div
            key="ticket-menu"
            className="fixed inset-0 z-50 flex items-start justify-center p-2"
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            exit={{ opacity: 1, transition: { duration: reduced ? 0 : 0.36 } }}
          >
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-[#05070b]/70"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduced ? 0 : 0.56, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.36, ease: EASE_IN } }}
            />
            <motion.div
              className="relative w-full max-w-[30rem] px-3 pt-3"
              style={{ background: color, color: ink, WebkitMask: notchMask, WebkitMaskComposite: "source-in", mask: notchMask, maskComposite: "intersect" }}
              initial={{ y: "-105%" }}
              animate={{ y: 0, transition: { duration: reduced ? 0 : 0.56, ease: EASE_OUT } }}
              exit={{ y: "-105%", transition: { duration: reduced ? 0 : 0.36, ease: EASE_IN } }}
            >
              <div className="grid h-[3.25rem] grid-cols-[1fr_auto_1fr] items-center text-2xl uppercase leading-none">
                <button type="button" onClick={() => setOpen(false)} className="cursor-pointer justify-self-start uppercase hover:opacity-75" style={{ color: "inherit" }}>
                  {closeLabel}
                </button>
                <div id={labelId} className="text-3xl">
                  {title ?? <span className="sr-only">Menu</span>}
                </div>
                <div className="justify-self-end">{action}</div>
              </div>
              <nav>
                <ul className="m-0 mt-10 mb-8 list-none p-0">
                  {links.map((link, i) => (
                    <motion.li
                      key={link.href + link.label}
                      initial={{ opacity: 0, y: -14 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.16 + i * 0.05, ease: EASE_OUT } }}
                    >
                      <a
                        ref={i === 0 ? firstLinkRef : undefined}
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          pending.current = link;
                          setOpen(false);
                        }}
                        className="block border-b py-[1.4rem] text-center text-[clamp(2.5rem,2rem+2vw,3.5rem)] uppercase leading-none no-underline outline-offset-4 transition-colors hover:text-[#cba65f]"
                        style={{ color: "inherit", borderColor: `color-mix(in srgb, ${ink} 30%, transparent)` }}
                      >
                        {link.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div
                aria-hidden="true"
                className="border-t-2 border-dashed py-4"
                style={{ height: TEAR, borderColor: `color-mix(in srgb, ${ink} 22%, transparent)` }}
              >
                <svg viewBox={`0 0 ${width} 100`} preserveAspectRatio="none" className="block size-full" style={{ fill: ink }}>
                  {bars.map((b) => (
                    <rect key={b.x} x={b.x} y={0} width={b.w} height={100} />
                  ))}
                </svg>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
