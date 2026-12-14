"use client";

import type * as React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

import { cn } from "@/lib/utils";

/* Pill button family: rounded-full outlines plus different fill methods, 5 variations. All are sized, use a framer-motion tap, take colour ONLY from the primary/foreground tokens (guaranteed contrast in both themes) and are reduced-motion safe. */

export type StyledSize = "sm" | "md" | "lg" | "xl";

const sizes: Record<StyledSize, string> = {
  sm: "h-8 gap-1.5 px-4 text-sm",
  md: "h-9 gap-2 px-5 text-sm",
  lg: "h-10 gap-2 px-6 text-sm",
  xl: "h-12 gap-2.5 px-7 text-base",
};

const base =
  "group relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-primary/30 bg-transparent font-medium whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_i]:text-base [&_i]:leading-none";

type Props = HTMLMotionProps<"button"> & { size?: StyledSize };

/* Fill: soldan saga dolan primary yuzey; metin doldukca foreground'a doner. */
export function FillButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        base,
        sizes[size],
        "text-foreground transition-colors group-hover:text-primary-foreground hover:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-left scale-x-0 rounded-full bg-primary transition-transform duration-(--motion-base) ease-(--motion-ease) group-hover:scale-x-100"
      />
      <span className="relative flex items-center gap-2">
        {children as React.ReactNode}
      </span>
    </motion.button>
  );
}

/* Center: the primary surface opens from the center to both sides. */
export function CenterFillButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        base,
        sizes[size],
        "text-foreground transition-colors group-hover:text-primary-foreground hover:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-center scale-x-0 rounded-full bg-primary transition-transform duration-(--motion-base) ease-(--motion-ease) group-hover:scale-x-100"
      />
      <span className="relative flex items-center gap-2">
        {children as React.ReactNode}
      </span>
    </motion.button>
  );
}

/* Swap: the current label slides up on hover and a primary-grounded copy comes from below. */
export function SwapButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(base, sizes[size], "text-foreground", className)}
      {...props}
    >
      <span className="pointer-events-none flex items-center gap-2 opacity-0">
        {children as React.ReactNode}
      </span>
      <span className="absolute inset-0 flex items-center justify-center gap-2 transition-transform duration-(--motion-base) ease-(--motion-ease) group-hover:-translate-y-full">
        {children as React.ReactNode}
      </span>
      <span className="absolute inset-0 flex translate-y-full items-center justify-center gap-2 bg-primary text-primary-foreground transition-transform duration-(--motion-base) ease-(--motion-ease) group-hover:translate-y-0">
        {children as React.ReactNode}
      </span>
    </motion.button>
  );
}

/* Outline: stays transparent and fills with an inner primary shadow on hover. */
export function OutlineFillButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        base,
        sizes[size],
        "text-foreground transition-[color,box-shadow] duration-(--motion-base) hover:text-primary-foreground hover:shadow-[inset_0_0_0_2.5rem_var(--primary)]",
        className,
      )}
      {...props}
    >
      <span className="relative flex items-center gap-2">
        {children as React.ReactNode}
      </span>
    </motion.button>
  );
}

/* Dot: the leading primary dot grows on hover until it fills the button. */
export function DotButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        base,
        sizes[size],
        "pl-9 text-foreground transition-colors group-hover:text-primary-foreground hover:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-2.5 -translate-y-1/2 origin-left rounded-full bg-primary transition-transform duration-(--motion-slow) ease-(--motion-ease) group-hover:scale-[16]"
      />
      <span className="relative flex items-center gap-2">
        {children as React.ReactNode}
      </span>
    </motion.button>
  );
}

export default FillButton;
