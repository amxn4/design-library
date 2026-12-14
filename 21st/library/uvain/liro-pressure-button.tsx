"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";

/* Liro System · PressureButton. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/* =================================================== pressure-button == */

/* ==========================================================================
   Pressure Button

   A button with weight. It sinks under the press, gathers while it is held,
   and lets go with a ripple of particles sized to how long you pressed.

     <PressureButton onClick={publish}>Publish</PressureButton>

   The decisions inside it:

     The release is the moment, not the press. Every other bouncy button
     plays its effect on pointer-down, before the user has committed — slide
     off the button and the celebration has already happened for nothing.
     Here the press only compresses; the burst comes on release, and only if
     the release lands on the button, the same rule a native click follows.

     Held longer, it lets go harder. A tap gives a small ripple; a deliberate
     hold charges a ring and releases a larger one. The effect answers how
     the button was pressed, which is what makes it feel physical.

     Keyboard presses get the same feel. Space and Enter compress and
     release it exactly as a pointer does. Reduced motion keeps the click
     and drops the movement.
   ========================================================================== */

export interface PressureButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** `solid` for the main action, `soft` for a quieter one. Default `solid`. */
  variant?: "solid" | "soft";
  /** `md` (40px) or `lg` (48px). Default `lg`. */
  size?: "md" | "lg";
  /** Colour class for the particles, read as `bg-*`. Default blue. */
  particleClassName?: string;
  /** Milliseconds of holding for a full charge. Default 700. */
  chargeTime?: number;
}

type Burst = { id: number; count: number; reach: number; w: number; h: number };

const SIZES = { md: "h-10 px-4 text-[13px] rounded-[10px]", lg: "h-12 px-6 text-[14px] rounded-[12px]" };
const VARIANTS = {
  solid:
    "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.12),0_8px_20px_-10px_rgb(0_0_0/0.45)]",
  soft: "bg-secondary text-secondary-foreground ring-1 ring-inset ring-border shadow-[0_1px_2px_rgb(0_0_0/0.05)]",
};

export const PressureButton = React.forwardRef<HTMLButtonElement, PressureButtonProps>(function PressureButton(
  {
    variant = "solid",
    size = "lg",
    particleClassName = "bg-blue-500 dark:bg-blue-400",
    chargeTime = 700,
    className,
    children,
    disabled,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onKeyDown,
    onKeyUp,
    ...rest
  },
  ref,
) {
  const reduced = useReducedMotion();
  const body = useAnimationControls();
  const ring = useAnimationControls();
  const started = React.useRef<number | null>(null);
  const [bursts, setBursts] = React.useState<Burst[]>([]);
  const seq = React.useRef(0);
  const wrap = React.useRef<HTMLSpanElement | null>(null);

  const press = () => {
    if (disabled || reduced || started.current !== null) return;
    started.current = performance.now();
    body.start({ scale: 0.94, y: 1, transition: { type: "spring", stiffness: 600, damping: 30 } });
    ring.start({ scale: [0.9, 1.12], opacity: [0, 0.5], transition: { duration: chargeTime / 1000, ease: "easeOut" } });
  };

  const release = (fire: boolean) => {
    if (started.current === null) return;
    const held = Math.min(1, (performance.now() - started.current) / chargeTime);
    started.current = null;
    ring.start({ opacity: 0, scale: 1.2, transition: { duration: 0.25 } });
    body.start({ scale: 1, y: 0, transition: { type: "spring", stiffness: 520, damping: fire ? 12 : 30, velocity: fire ? 2 + held * 6 : 0 } });
    if (!fire) return;
    const id = ++seq.current;
    const w = wrap.current?.offsetWidth ?? 160;
    const h = wrap.current?.offsetHeight ?? 48;
    setBursts((b) => [...b, { id, count: Math.round(12 + held * 12), reach: 22 + held * 40, w, h }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100);
  };

  return (
    <span ref={wrap} className="relative inline-flex" data-pressure-button="">
      <motion.span
        aria-hidden
        animate={ring}
        initial={{ opacity: 0 }}
        className={cn("pointer-events-none absolute -inset-1.5 ring-2 ring-foreground/15", SQUIRCLE, size === "lg" ? "rounded-[16px]" : "rounded-[14px]")}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <AnimatePresence>
          {bursts.map((b) => (
            <React.Fragment key={b.id}>
              <motion.span
                className={cn("absolute inset-0 ring-[1.5px] ring-foreground/40", SQUIRCLE, size === "lg" ? "rounded-[12px]" : "rounded-[10px]")}
                initial={{ opacity: 0.8, scale: 1 }}
                animate={{ opacity: 0, scaleX: 1 + (b.reach * 1.4) / b.w, scaleY: 1 + (b.reach * 1.4) / b.h }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
              {Array.from({ length: b.count }, (_, k) => {
                const a = (k / b.count) * Math.PI * 2 + (b.id % 5) * 0.4;
                /* Leave from the button's own edge, not its centre. */
                const ex = Math.cos(a) * (b.w / 2);
                const ey = Math.sin(a) * (b.h / 2);
                const r = b.reach * (0.7 + ((k * 37) % 10) / 22);
                const s = 3 + ((k * 13) % 4);
                return (
                  <motion.span
                    key={k}
                    className={cn("absolute rounded-full", particleClassName)}
                    style={{ width: s, height: s }}
                    initial={{ x: ex * 0.9, y: ey * 0.9, opacity: 0, scale: 0.6 }}
                    animate={{
                      x: ex + Math.cos(a) * r,
                      y: ey + Math.sin(a) * r * 0.8,
                      opacity: [0, 1, 1, 0],
                      scale: [0.6, 1.15, 1, 0.3],
                    }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], times: [0, 0.12, 0.55, 1] }}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </AnimatePresence>
      </span>
      <motion.button
        ref={ref}
        animate={body}
        disabled={disabled}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
          SQUIRCLE,
          SIZES[size],
          VARIANTS[variant],
          FOCUS,
          className,
        )}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (e.button === 0) press();
        }}
        onPointerUp={(e) => {
          onPointerUp?.(e);
          release(true);
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e);
          release(false);
        }}
        onPointerCancel={() => release(false)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if ((e.key === " " || e.key === "Enter") && !e.repeat) press();
        }}
        onKeyUp={(e) => {
          onKeyUp?.(e);
          if (e.key === " " || e.key === "Enter") release(true);
        }}
        onBlur={() => release(false)}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {children}
      </motion.button>

    </span>
  );
});

export { PressureButton as Component };
export default PressureButton;
