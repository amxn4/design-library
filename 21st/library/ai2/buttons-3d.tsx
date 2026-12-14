"use client";

import * as React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

import { cn } from "@/lib/utils";

/* 3D button family: 5 variations on depth and press. All are sized, use framer-motion, take colour ONLY from semantic tokens and are reduced-motion safe. The shadows derive from tokens through color-mix (a black/white mix for the shadow, not a colour). */

export type StyledSize = "sm" | "md" | "lg" | "xl";

const sizes: Record<StyledSize, string> = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-sm",
  md: "h-9 gap-2 rounded-lg px-4 text-sm",
  lg: "h-10 gap-2 rounded-lg px-5 text-sm",
  xl: "h-12 gap-2.5 rounded-xl px-6 text-base",
};

const base =
  "relative inline-flex shrink-0 select-none items-center justify-center font-medium whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_i]:text-base [&_i]:leading-none";

type Props = HTMLMotionProps<"button"> & { size?: StyledSize };

/* Push: a token-derived shadow under the body that presses down on click. */
export function PushButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { y: 3 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      className={cn(
        base,
        sizes[size],
        "bg-brand text-brand-foreground shadow-[0_4px_0_0_color-mix(in_oklab,var(--brand)_70%,black)]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/* Tilt: a 3D perspective tilt at a fixed angle rather than towards the cursor. */
export function TiltButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      style={{ transformPerspective: 600 }}
      whileHover={
        reduce ? undefined : { rotateX: 18, rotateY: -12, scale: 1.04 }
      }
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
      className={cn(
        base,
        sizes[size],
        "bg-primary text-primary-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/* Layered: token yuzeylerden istiflenmis katmanli govde; basinca toplanir. */
export function LayeredButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileHover={reduce ? undefined : { x: -1, y: -1 }}
      whileTap={reduce ? undefined : { x: 4, y: 4 }}
      transition={{ type: "spring", stiffness: 500, damping: 26 }}
      className={cn(
        base,
        sizes[size],
        "border border-border bg-secondary text-secondary-foreground shadow-[3px_3px_0_0_var(--surface-3),6px_6px_0_0_var(--surface-2)]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/* Emboss: token yuzeyde is golgelerle kabartma; basinca oyuk gorunur. */
export function EmbossButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 500, damping: 26 }}
      className={cn(
        base,
        sizes[size],
        "bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--secondary)_60%,white),inset_0_-2px_0_0_color-mix(in_oklab,var(--secondary)_70%,black)] active:shadow-[inset_0_2px_4px_0_color-mix(in_oklab,var(--secondary)_70%,black)]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/* Lift: rises on hover and the shadow beneath grows (a floating-card feel). */
export function LiftButton({
  className,
  size = "md",
  children,
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      data-slot="styled-button"
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={reduce ? undefined : { y: -1, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 350, damping: 20 }}
      className={cn(
        base,
        sizes[size],
        "bg-primary text-primary-foreground shadow-md transition-shadow duration-(--motion-base) hover:shadow-xl",
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export default PushButton;
