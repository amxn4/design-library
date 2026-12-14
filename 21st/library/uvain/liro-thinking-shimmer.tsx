"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

/* Liro System · ThinkingShimmer. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const FOLD = { duration: 0.22, ease: [0.22, 1, 0.36, 1] } as const;

/* ================================================== thinking-shimmer == */

/* ==========================================================================
   Thinking Shimmer

   A model's reasoning, shown the way it feels: the newest thought arrives
   in focus while the ones before it drift up and soften, under a label that
   breathes while the work goes on.

     <ThinkingShimmer thoughts={trail} done={finished} />

   The decisions inside it:

     A window, not a log. Only the last three thoughts are on screen, the
     oldest already fading, so the block never grows while it works and the
     answer below it does not jump down the page with every step.

     It folds into a receipt. When `done` turns true the shimmer stops, the
     window closes to one line — "Thought for 6s · 5 steps" — and the full
     trail is a click away. The reasoning stays in the thread as a record
     instead of vanishing the moment the answer starts.

     The time is counted, not guessed. Seconds run from mount unless you
     pass them, and freeze on done. Reduced motion keeps the window and the
     receipt and drops the shimmer and the drift.
   ========================================================================== */

export interface ThinkingShimmerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The reasoning so far, oldest first. Append as it arrives. */
  thoughts: string[];
  /** Finished: fold into a one-line receipt. */
  done?: boolean;
  /** The word that shimmers. Default "Thinking". */
  label?: string;
  /** Seconds taken. Counted from mount when left out. */
  seconds?: number;
  /** How many thoughts the live window shows. Default 3. */
  visible?: number;
}

export const ThinkingShimmer = React.forwardRef<HTMLDivElement, ThinkingShimmerProps>(function ThinkingShimmer(
  { thoughts, done = false, label = "Thinking", seconds, visible = 3, className, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [counted, setCounted] = React.useState(0);
  const start = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (start.current === null) start.current = performance.now();
    if (done) return;
    const id = setInterval(() => setCounted(Math.round((performance.now() - start.current!) / 1000)), 250);
    return () => clearInterval(id);
  }, [done]);

  const secs = seconds ?? counted;
  const windowed = thoughts.slice(-visible);
  const offset = thoughts.length - windowed.length;
  const id = React.useId();

  return (
    <div ref={ref} data-thinking-shimmer="" className={cn("text-[13.5px]", className)} {...rest}>
      {done ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "-mx-1.5 inline-flex items-center gap-1.5 rounded-[8px] px-1.5 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [corner-shape:squircle]",
            FOCUS,
          )}
        >
          <Check className="h-3.5 w-3.5" />
          <span>
            Thought for {secs}s · {thoughts.length} {thoughts.length === 1 ? "step" : "steps"}
          </span>
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        </button>
      ) : (
        <div className="flex items-center gap-2" aria-live="polite">
          <motion.span
            className="bg-[linear-gradient(100deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] bg-[length:250%_100%] bg-clip-text font-medium text-transparent"
            animate={reduced ? undefined : { backgroundPosition: ["100% 0", "-150% 0"] }}
            transition={{ duration: 2, ease: "linear", repeat: Infinity }}
          >
            {label}
          </motion.span>
          <span className="text-[12px] text-muted-foreground tabular-nums">{secs}s</span>
        </div>
      )}

      <AnimatePresence initial={false}>
        {(!done || open) && (
          <motion.div
            id={id}
            key={done ? "all" : "live"}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : FOLD}
            className="overflow-hidden"
          >
            <ol
              className="relative mt-2 grid gap-1.5 border-l border-border pl-3.5"
              style={
                done
                  ? undefined
                  : {
                      maskImage: "linear-gradient(to bottom, transparent, #000 38%)",
                      WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 38%)",
                    }
              }
            >
              <AnimatePresence initial={false} mode="popLayout">
                {(done ? thoughts : windowed).map((t, i) => {
                  const n = done ? i : offset + i;
                  const newest = !done && n === thoughts.length - 1;
                  return (
                    <motion.li
                      key={n}
                      layout={!reduced}
                      initial={reduced ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(4px)" }}
                      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
                      className={cn("leading-relaxed", newest ? "text-foreground" : "text-muted-foreground")}
                    >
                      {t}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export { ThinkingShimmer as Component };
export default ThinkingShimmer;
