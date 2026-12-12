"use client";

import { motion, useReducedMotion } from "motion/react";

import { Highlight } from "@/components/shadcnblocks/highlight";

export const title = "Price struck through and replaced";

export default function AnnotationHighlight2() {
  const reduce = useReducedMotion();

  return (
    <div className="mx-auto w-full max-w-md px-4 text-center">
      <p className="text-sm text-muted-foreground">Team plan, per seat</p>
      <p className="mt-2 text-5xl font-semibold tracking-tight text-foreground">
        <Highlight
          variant="strike"
          trigger="mount"
          delay={0.4}
          duration={0.5}
          className="text-muted-foreground"
        >
          $24
        </Highlight>{" "}
        <motion.span
          initial={reduce ? false : { opacity: 0, y: "0.3em" }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          $16
        </motion.span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Billed yearly. Ends 31 December.
      </p>
    </div>
  );
}
