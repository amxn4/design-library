"use client";

import type * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/* Orbital loader family: 5 decorative indicators on an orbit and rotation theme. Colour comes ONLY from tokens (currentColor / bg-current). Size = the box scale (aligned with the base spinner). DELIBERATE: a loader's rotation is INFORMATION; it keeps turning under reduced-motion too (a stopped loader reads as "hung"). The delays and angles are fixed and index-derived, nothing random. */

export type StyledSize = "sm" | "md" | "lg" | "xl";

const box: Record<StyledSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-8",
};

type Props = React.ComponentProps<"div"> & {
  size?: StyledSize;
  label?: string;
};

/* Solar: a dot orbits around a central core. */
export function SolarLoader({
  className,
  size = "md",
  label = "Loading",
  ...props
}: Props) {
  return (
    <div
      data-slot="styled-loader"
      role="status"
      aria-label={label}
      className={cn("relative inline-block text-primary", box[size], className)}
      {...props}
    >
      <span className="absolute inset-[35%] rounded-full bg-current" />
      <motion.span
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
      >
        <span className="absolute left-1/2 top-0 size-1/5 -translate-x-1/2 rounded-full bg-current" />
      </motion.span>
    </div>
  );
}

/* Binary: two dots orbit a shared center 180 degrees apart. */
export function BinaryLoader({
  className,
  size = "md",
  label = "Loading",
  ...props
}: Props) {
  return (
    <div
      data-slot="styled-loader"
      role="status"
      aria-label={label}
      className={cn("relative inline-block text-info", box[size], className)}
      {...props}
    >
      <motion.span
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.1, ease: "linear", repeat: Infinity }}
      >
        <span className="absolute left-1/2 top-0 size-1/4 -translate-x-1/2 rounded-full bg-current" />
        <span className="absolute bottom-0 left-1/2 size-1/5 -translate-x-1/2 rounded-full bg-current/60" />
      </motion.span>
    </div>
  );
}

/* Comet: an orbiting dot with a fading, shrinking tail of dots. */
export function CometLoader({
  className,
  size = "md",
  label = "Loading",
  ...props
}: Props) {
  const tail = [0, 1, 2, 3];
  return (
    <div
      data-slot="styled-loader"
      role="status"
      aria-label={label}
      className={cn("relative inline-block text-brand", box[size], className)}
      {...props}
    >
      {tail.map((i) => (
        <motion.span
          key={i}
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.2,
            ease: "linear",
            repeat: Infinity,
            delay: i * -0.08,
          }}
        >
          <span
            className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-current"
            style={{
              width: `${28 - i * 5}%`,
              height: `${28 - i * 5}%`,
              opacity: 1 - i * 0.22,
            }}
          />
        </motion.span>
      ))}
    </div>
  );
}

/* Satellite: inner ring rotates one way, outer dot the other. */
export function SatelliteLoader({
  className,
  size = "md",
  label = "Loading",
  ...props
}: Props) {
  return (
    <div
      data-slot="styled-loader"
      role="status"
      aria-label={label}
      className={cn("relative inline-block text-success", box[size], className)}
      {...props}
    >
      <motion.span
        className="absolute inset-[28%] rounded-full border-2 border-current/25 border-t-current"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, ease: "linear", repeat: Infinity }}
      />
      <motion.span
        className="absolute inset-0"
        animate={{ rotate: -360 }}
        transition={{ duration: 1.6, ease: "linear", repeat: Infinity }}
      >
        <span className="absolute left-1/2 top-0 size-1/5 -translate-x-1/2 rounded-full bg-current" />
      </motion.span>
    </div>
  );
}

/* Gyro: 3 nested rings rotate at different speeds/axes. */
export function GyroLoader({
  className,
  size = "md",
  label = "Loading",
  ...props
}: Props) {
  const reduce = useReducedMotion();
  return (
    <div
      data-slot="styled-loader"
      role="status"
      aria-label={label}
      className={cn("relative inline-block text-primary", box[size], className)}
      {...props}
    >
      <motion.span
        className="absolute inset-0 rounded-full border-2 border-transparent border-t-current"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.3, ease: "linear", repeat: Infinity }}
      />
      <motion.span
        className="absolute inset-[22%] rounded-full border-2 border-transparent border-b-current/70"
        animate={{ rotate: reduce ? 360 : -360 }}
        transition={{ duration: 1, ease: "linear", repeat: Infinity }}
      />
      <motion.span
        className="absolute inset-[44%] rounded-full border-2 border-transparent border-l-current/50"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, ease: "linear", repeat: Infinity }}
      />
    </div>
  );
}

export default {
  SolarLoader,
  BinaryLoader,
  CometLoader,
  SatelliteLoader,
  GyroLoader,
};
