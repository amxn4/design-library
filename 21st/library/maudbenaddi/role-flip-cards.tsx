"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* Cards that turn. The front is only an icon standing on a faded ruled grid
   and a title, with an arrow at its foot saying there is another side; the
   sentence is on the back. A row of short headings to scan, and the detail
   for whichever card someone stops on.

   Both faces are always in the DOM, so a screen reader reads the back
   either way. It turns on hover, on keyboard focus (Enter or Space turns it,
   Escape turns it back) and on tap, where there is no hover. Under reduced
   motion it cross-fades instead of rotating. */

export interface RoleFlipCardItem {
  /** the front's heading (e.g. "Engineers") */
  title: string;
  /** a Lucide icon, drawn on the front's faded grid */
  icon: LucideIcon;
  /** the sentence on the back */
  text: string;
}

export interface RoleFlipCardsProps extends React.HTMLAttributes<HTMLUListElement> {
  /** one card per item; columns follow the width available (4, 2 or 1) */
  items: RoleFlipCardItem[];
  /** the back's heading, and the arrow's hidden label */
  prompt?: string;
  /** colour of the arrow and the back's heading */
  accent?: string;
}

const GRID_CELL = 22;
const MIN_H = "17rem";

function GriddedIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <span className="relative inline-flex size-16 items-center justify-center">
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in srgb, var(--color-foreground) 18%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-foreground) 18%, transparent) 1px, transparent 1px)",
          backgroundSize: `${GRID_CELL}px ${GRID_CELL}px`,
          maskImage: "radial-gradient(circle at 50% 50%, #000 0%, transparent 68%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 50%, #000 0%, transparent 68%)",
        }}
      />
      <Icon aria-hidden className="relative size-8 text-foreground" strokeWidth={1.5} />
    </span>
  );
}

function FlipCard({ item, prompt, accent }: { item: RoleFlipCardItem; prompt: string; accent: string }) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = React.useState(false);
  const pointer = React.useRef("");
  const face = "absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6";
  const hidden = { backfaceVisibility: "hidden" as const, WebkitBackfaceVisibility: "hidden" as const };

  return (
    <div
      className="group h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      style={{ perspective: 1400 }}
      tabIndex={0}
      role="group"
      aria-label={`${item.title}. ${prompt}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setFlipped(true)}
      onBlur={() => setFlipped(false)}
      onClick={() => {
        if (pointer.current !== "mouse") setFlipped((f) => !f);
        pointer.current = "";
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setFlipped((f) => !f);
        }
        if (e.key === "Escape") setFlipped(false);
      }}
    >
      <motion.div
        className="relative h-full cursor-pointer"
        style={{ minHeight: MIN_H, transformStyle: "preserve-3d" }}
        animate={reduce ? undefined : { rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className={cn(face, "text-center")}
          style={hidden}
          animate={reduce ? { opacity: flipped ? 0 : 1 } : undefined}
        >
          <span className="flex flex-1 items-center justify-center">
            <GriddedIcon Icon={item.icon} />
          </span>
          <span className="flex flex-1 items-center justify-center pb-4">
            <h3 className="text-base font-medium tracking-tight text-foreground">{item.title}</h3>
          </span>
          <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2" style={{ color: accent }}>
            <ArrowLeftRight aria-hidden size={16} strokeWidth={2} />
            <span className="sr-only">{prompt}</span>
          </span>
        </motion.div>
        <motion.div
          className={cn(face, "justify-center gap-3")}
          style={{ ...hidden, transform: reduce ? undefined : "rotateY(180deg)" }}
          animate={reduce ? { opacity: flipped ? 1 : 0 } : undefined}
        >
          {/* the accent pulled a third of the way toward the text colour:
              darker on a light theme, lighter on a dark one, so this small
              label clears 4.5:1 on both (a mid violet alone is 3.9:1 on
              white) */}
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: `color-mix(in srgb, ${accent} 65%, var(--color-foreground))` }}
          >
            {prompt}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function RoleFlipCards({
  items,
  prompt = "How it works",
  accent = "var(--color-primary)",
  className,
  ...props
}: RoleFlipCardsProps) {
  return (
    /* columns from the space the list actually has, not the screen: a card
       is never narrower than 16.5rem or a quarter of the row, so 4 fit a wide
       container, 2 a medium one (a preview pane, a sidebar), 1 a phone */
    <ul
      className={cn("grid gap-4", className)}
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, max(16.5rem, 23%)), 1fr))" }}
      {...props}
    >
      {items.map((item) => (
        <li key={item.title} className="h-full">
          <FlipCard item={item} prompt={prompt} accent={accent} />
        </li>
      ))}
    </ul>
  );
}

export default RoleFlipCards;
