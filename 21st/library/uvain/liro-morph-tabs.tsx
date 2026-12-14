"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";

/* Liro System · MorphTabs. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/* ======================================================== morph-tabs == */

/* ==========================================================================
   Morph Tabs

   Tabs whose indicator flows from one option to the next like a drop of
   liquid: the leading edge reaches ahead, the trailing edge catches up, and
   it settles into its new shape. The panel slides in from the side the tab
   came from.

     <MorphTabs tabs={[{ id: "week", label: "Week", content: <Week /> }, …]} />

   The decisions inside it:

     Two edges, two springs. The indicator is not one box moving; its left
     and right edges each ride their own spring, the one in the direction
     of travel quicker than the other. That is what makes it stretch and
     settle instead of sliding — and it fits tabs of any width without a
     single measured keyframe.

     The panel knows where it came from. Moving right slides the new panel
     in from the right, moving left from the left, so the content and the
     indicator tell the same story.

     It is a real tablist. Arrow keys move between tabs, Home and End jump
     to the ends, and the panel is labelled by its tab. Reduced motion moves
     the indicator and swaps the panel without travel.
   ========================================================================== */

export interface MorphTab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

export interface MorphTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  tabs: MorphTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
}

const PANEL_SLIDE = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 28, filter: "blur(4px)" }),
  center: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: (dir: number) => ({ opacity: 0, x: dir * -28, filter: "blur(4px)" }),
};
const PANEL_FADE = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };

export const MorphTabs = React.forwardRef<HTMLDivElement, MorphTabsProps>(function MorphTabs(
  { tabs, value, defaultValue, onValueChange, className, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? tabs[0]?.id);
  const current = value ?? inner;
  const index = Math.max(0, tabs.findIndex((t) => t.id === current));
  const [dir, setDir] = React.useState(1);
  const list = React.useRef<HTMLDivElement | null>(null);
  const buttons = React.useRef<Array<HTMLButtonElement | null>>([]);
  const uid = React.useId();

  const fast = { type: "spring", stiffness: 520, damping: 38, mass: 0.6 } as const;
  const slow = { type: "spring", stiffness: 210, damping: 26, mass: 0.8 } as const;
  /* Distance of each edge of the indicator from the list's own edges. */
  const L = useMotionValue(0);
  const R = useMotionValue(0);
  const placed = React.useRef(false);

  /* Each edge gets its own spring per move: the one in the direction of
     travel the quick one, the trailing one the slow one. */
  React.useLayoutEffect(() => {
    const place = (jump: boolean) => {
      const b = buttons.current[index];
      const host = list.current;
      if (!b || !host) return;
      const l = b.offsetLeft;
      const r = host.clientWidth - (b.offsetLeft + b.offsetWidth);
      if (jump || !placed.current || reduced) {
        L.jump(l);
        R.jump(r);
        placed.current = true;
        return;
      }
      const goingRight = l > L.get();
      animate(L, l, goingRight ? slow : fast);
      animate(R, r, goingRight ? fast : slow);
    };
    place(false);
    const ro = new ResizeObserver(() => place(true));
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, reduced]);

  const select = (i: number) => {
    const t = tabs[i];
    if (!t) return;
    setDir(i > index ? 1 : -1);
    if (value === undefined) setInner(t.id);
    onValueChange?.(t.id);
  };

  const onKey = (e: React.KeyboardEvent) => {
    let i = index;
    if (e.key === "ArrowRight") i = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") i = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = tabs.length - 1;
    else return;
    e.preventDefault();
    select(i);
    buttons.current[i]?.focus();
  };

  const active = tabs[index];

  /* The panel box follows the height of the panel coming in, on a spring,
     instead of snapping: with popLayout the outgoing panel leaves the flow
     at once, so a shorter incoming panel would otherwise clip it mid-exit. */
  const [height, setHeight] = React.useState<number | "auto">("auto");
  const observer = React.useRef<ResizeObserver | null>(null);
  const measure = React.useCallback((el: HTMLDivElement | null) => {
    /* null arrives when the outgoing panel unmounts, after the new one has
       mounted, so it must not stop watching the new one. */
    if (!el || typeof ResizeObserver === "undefined") return;
    observer.current?.disconnect();
    observer.current = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.current.observe(el);
  }, []);
  React.useEffect(() => () => observer.current?.disconnect(), []);

  return (
    <div ref={ref} data-morph-tabs="" className={cn("grid gap-4", className)} {...rest}>
      <div
        ref={list}
        role="tablist"
        onKeyDown={onKey}
        className={cn("relative flex w-fit max-w-full gap-1 overflow-x-auto rounded-[12px] bg-secondary p-1", SQUIRCLE)}
      >
        <motion.span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-1 rounded-[9px] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08),0_4px_12px_-4px_rgb(0_0_0/0.12)] ring-1 ring-inset ring-border",
            SQUIRCLE,
          )}
          style={{ left: L, right: R }}
        />
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            id={`${uid}-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={i === index}
            aria-controls={`${uid}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            className={cn(
              "relative z-10 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[9px] px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 [&_svg]:h-3.5 [&_svg]:w-3.5",
              SQUIRCLE,
              FOCUS,
              i === index ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <motion.div
        className="relative overflow-hidden"
        initial={false}
        animate={{ height }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
      >
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={active?.id}
            ref={measure}
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${active?.id}`}
            /* Variants read `custom` at exit time, so the outgoing panel leaves
               in the direction of this move, not the one it arrived with. */
            custom={dir}
            variants={reduced ? PANEL_FADE : PANEL_SLIDE}
            initial="enter"
            animate="center"
            exit="exit"
            transition={reduced ? { duration: 0.12 } : { type: "spring", stiffness: 320, damping: 32 }}
          >
            {active?.content}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
});

export { MorphTabs as Component };
export default MorphTabs;
