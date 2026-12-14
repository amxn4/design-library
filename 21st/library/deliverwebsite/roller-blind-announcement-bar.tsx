"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// How far the bead must be pulled, in px, before letting go works the blind.
const PULL_AT = 36;
const MAX_PULL = 70;
const CORD = 28;

export interface AnnouncementPullCordProps {
  message: string;
  action: { label: string; href: string };
  // The bead's name for screen readers, closed and open.
  pullLabel: string;
  closeLabel: string;
  className?: string;
}

// An announcement on a roller blind. A cord with a bead hangs from the top of the page; pull the bead down and let go,
// and the blind drops with the message on it while the cord springs back. Pull again to roll it up. The bead is a
// button too, so a click or a key works it, and with reduced motion the blind just appears.
export function AnnouncementPullCord({ message, action, pullLabel, closeLabel, className }: AnnouncementPullCordProps) {
  const [isDown, setIsDown] = useState(false);
  const pull = useMotionValue(0);
  // The cord stretches with a transform as the bead is pulled, rather than by changing its height.
  const cordStretch = useTransform(pull, (value) => (CORD + value) / CORD);
  const isReduced = useReducedMotion();
  const wasDragged = useRef(false);

  return (
    <div className={cn("relative", className)}>
      <AnimatePresence initial={false}>
        {isDown ? (
          <motion.div
            key="blind"
            initial={isReduced ? { opacity: 0 } : { scaleY: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            exit={isReduced ? { opacity: 0 } : { scaleY: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            style={{ originY: 0 }}
            className="overflow-hidden bg-amber-200 text-amber-950 shadow-md"
          >
            <div className="mx-auto flex min-h-12 max-w-6xl items-center justify-center gap-3 px-16 py-2 text-sm">
              <p className="font-medium">{message}</p>
              <a
                href={action.href}
                className="shrink-0 rounded-md bg-amber-950 px-2.5 py-1 text-xs font-semibold text-amber-50 outline-none hover:bg-amber-800 focus-visible:ring-2 focus-visible:ring-amber-950 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-200"
              >
                {action.label}
              </a>
            </div>
            <span aria-hidden className="block h-1.5 bg-amber-300 shadow-inner" />
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className={cn("absolute right-6 flex flex-col items-center", isDown ? "top-full" : "top-0")}>
        <motion.span aria-hidden style={{ scaleY: cordStretch, originY: 0 }} className="h-7 w-px bg-neutral-400" />
        <motion.button
          type="button"
          aria-label={isDown ? closeLabel : pullLabel}
          aria-expanded={isDown}
          drag="y"
          dragConstraints={{ top: 0, bottom: MAX_PULL }}
          dragElastic={0.1}
          dragSnapToOrigin
          onDrag={(_, info) => pull.set(Math.max(info.offset.y, 0))}
          onDragStart={() => (wasDragged.current = true)}
          onDragEnd={(_, info) => {
            pull.set(0);
            if (info.offset.y > PULL_AT) setIsDown((value) => !value);
          }}
          onClick={() => {
            if (wasDragged.current) {
              wasDragged.current = false;
              return;
            }
            setIsDown((value) => !value);
          }}
          whileHover={{ scale: 1.1 }}
          className="size-4 cursor-grab touch-none rounded-full bg-gradient-to-b from-amber-300 to-amber-600 shadow-md ring-1 ring-amber-700/40 outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 active:cursor-grabbing"
        />
      </div>
    </div>
  );
}