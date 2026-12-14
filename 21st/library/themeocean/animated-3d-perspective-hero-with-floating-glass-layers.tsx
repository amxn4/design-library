// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface HeroAction {
  label: string;
  /** Renders a link when set, a button otherwise. */
  href?: string;
  onClick?: () => void;
}

export interface ComponentProps {
  badge: string;
  /** Wrap a phrase in [[double brackets]] to give it the gradient colour. */
  title: string;
  subtitle: string;
  primaryAction: HeroAction;
  secondaryAction?: HeroAction;
  /** The big card in the middle of the 3D stage. */
  mainStageContent: React.ReactNode;
  /** Floats at the lower left, in front of the main card. */
  leftFloatingWidget?: React.ReactNode;
  /** Floats at the upper right, even closer to the viewer. */
  rightFloatingWidget?: React.ReactNode;
  className?: string;
}

// How far the stage leans back when the mouse is in the middle
const REST_TILT = 14;



/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function renderTitle(title: string) {
  return title
    .split(/(\[\[.+?\]\])/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("[[") && part.endsWith("]]") ? (
        <span key={i} className="bg-gradient-to-r from-primary via-sky-500 to-primary bg-clip-text text-transparent">
          {part.slice(2, -2)}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
}

function ActionButton({ action, variant }: { action: HeroAction; variant: "primary" | "secondary" }) {
  const className = cn(
    "group inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
      : "border border-border bg-card font-medium shadow-sm hover:bg-accent hover:text-accent-foreground"
  );
  const content = (
    <>
      {action.label}
      {variant === "primary" && <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />}
    </>
  );

  return action.href ? (
    <a href={action.href} onClick={action.onClick} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({
  badge,
  title,
  subtitle,
  primaryAction,
  secondaryAction,
  mainStageContent,
  leftFloatingWidget,
  rightFloatingWidget,
  className,
}: ComponentProps) {
  const reduced = !!useReducedMotion();

  /* ----- Mouse position over the whole hero: -0.5 (left/top) to 0.5 (right/bottom) ----- */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const x = useSpring(mouseX, { stiffness: 110, damping: 18, mass: 0.7 });
  const y = useSpring(mouseY, { stiffness: 110, damping: 18, mass: 0.7 });

  // The stage tilts toward the cursor
  const rotateX = useTransform(y, [-0.5, 0.5], [REST_TILT + 8, REST_TILT - 8]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-10, 10]);

  // Closer layers slide further the other way, which is what sells the depth
  const leftX = useTransform(x, [-0.5, 0.5], [28, -28]);
  const leftY = useTransform(y, [-0.5, 0.5], [16, -16]);
  const rightX = useTransform(x, [-0.5, 0.5], [46, -46]);
  const rightY = useTransform(y, [-0.5, 0.5], [26, -26]);
  const cardX = useTransform(x, [-0.5, 0.5], [8, -8]);
  const cardY = useTransform(y, [-0.5, 0.5], [5, -5]);

  // A soft highlight on the main card follows the cursor too
  const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${glareX}% ${glareY}%, hsl(0 0% 100% / 0.16), transparent 60%)`;

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - r.left) / r.width - 0.5);
    mouseY.set((e.clientY - r.top) / r.height - 0.5);
  };
  const handleLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const rise = (delay: number) =>
    reduced
      ? {}
      : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const } };

  // Each floating widget bobs gently on its own rhythm
  const bob = (distance: number, duration: number) =>
    reduced ? {} : { animate: { y: [0, -distance, 0] }, transition: { duration, repeat: Infinity, ease: "easeInOut" as const } };

  const stageStyle = reduced ? { rotateX: 10 } : { rotateX, rotateY };

  return (
    <section
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}
    >
      {/* Grid and glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.5)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.5)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_25%,black,transparent)]" />
        <div className="absolute left-1/2 top-0 h-80 w-[56rem] max-w-full -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[44rem] max-w-full -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 pb-20 pt-16 text-center sm:px-8 sm:pb-28 sm:pt-24">
        <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium shadow-sm">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          {badge}
        </motion.span>

        <motion.h1 {...rise(0.08)} className="mt-6 max-w-4xl text-[2.5rem] font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
          {renderTitle(title)}
        </motion.h1>

        <motion.p {...rise(0.16)} className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          {subtitle}
        </motion.p>

        <motion.div {...rise(0.24)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <ActionButton action={primaryAction} variant="primary" />
          {secondaryAction && <ActionButton action={secondaryAction} variant="secondary" />}
        </motion.div>

        {/* ---------------- 3D stage ---------------- */}
        <motion.div {...rise(0.4)} className="relative mt-24 w-full max-w-4xl sm:mt-20" style={{ perspective: 1200 }}>
          <motion.div style={{ ...stageStyle, transformStyle: "preserve-3d" }} className="relative">
            {/* Soft shadow on the "floor" below the stage */}
            <div aria-hidden="true" className="absolute inset-x-10 -bottom-8 h-16 rounded-full bg-foreground/25 blur-3xl" style={{ transform: "translateZ(-60px)" }} />

            {/* Main glass card */}
            <motion.div
              style={reduced ? undefined : { x: cardX, y: cardY, z: 0 }}
              className="relative overflow-hidden rounded-2xl border border-border bg-card/75 text-left shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.6),0_50px_100px_-30px_hsl(240_10%_4%/0.45)] backdrop-blur-xl dark:shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.1),0_50px_100px_-24px_rgb(0_0_0/0.85)]"
            >
              {mainStageContent}
              {!reduced && <motion.div aria-hidden="true" style={{ backgroundImage: glare }} className="pointer-events-none absolute inset-0" />}
            </motion.div>

            {/* Left widget: mid depth */}
            {leftFloatingWidget && (
              <motion.div
                style={reduced ? undefined : { x: leftX, y: leftY, z: 90 }}
                className="absolute -left-1 bottom-[6%] z-10 origin-bottom-left scale-[0.7] text-left sm:-left-10 sm:scale-100 lg:-left-16"
              >
                <motion.div {...bob(9, 5.2)}>{leftFloatingWidget}</motion.div>
              </motion.div>
            )}

            {/* Right widget: closest to the viewer */}
            {rightFloatingWidget && (
              <motion.div
                style={reduced ? undefined : { x: rightX, y: rightY, z: 140 }}
                className="absolute -right-1 top-1 z-10 origin-top-right scale-[0.7] text-left sm:-right-8 sm:-top-8 sm:scale-100 lg:-right-14"
              >
                <motion.div {...bob(12, 6.4)}>{rightFloatingWidget}</motion.div>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default Component;

