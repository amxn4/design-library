"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  motionStagger,
  motionViewport,
} from "@/components/ui/auth-4-utils/motion-tokens";
import { cn } from "@/lib/utils";
import { authSignUpCopy } from "@/components/ui/auth-4-utils/auth-data";
import { SectionShell } from "@/components/ui/auth-4-utils/layout-contract";

const spring = { type: "spring" as const, duration: 0.3, bounce: 0 };

export function AuthCenteredSignUpSection() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, motionViewport);

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, filter: "blur(4px)", y: 8 },
        visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: spring },
      };

  return (
    <SectionShell spacingMode="section" ref={ref}>
      <motion.div
        animate={inView ? "visible" : "hidden"}
        className="mx-auto w-full max-w-lg"
        initial="hidden"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: motionStagger.item,
              delayChildren: 0.04,
            },
          },
        }}
      >
        <motion.div className="text-center" variants={itemVariants}>
          <p className="font-medium text-primary text-xs uppercase tracking-[0.22em]">
            {authSignUpCopy.eyebrow}
          </p>
          <h1 className="mt-3 text-balance font-medium text-2xl tracking-tight md:text-3xl">
            Start building your page
          </h1>
          <p className="mt-3 text-pretty text-muted-foreground text-sm">
            Create an account to save your registry token and Pro license.
          </p>
        </motion.div>

        <motion.form
          className="mt-8 grid gap-4 sm:grid-cols-2"
          variants={itemVariants}
        >
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="auth-4-name">Full name</Label>
            <Input
              autoComplete="name"
              id="auth-4-name"
              placeholder="Alex Morgan"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="auth-4-email">Email</Label>
            <Input
              autoComplete="email"
              id="auth-4-email"
              placeholder="you@nusaiba.dev"
              type="email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="auth-4-password">Password</Label>
            <Input
              autoComplete="new-password"
              id="auth-4-password"
              placeholder="8+ characters"
              type="password"
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              className={cn("w-full active:scale-[0.96] transition-transform")}
              type="button"
            >
              {authSignUpCopy.submit}
            </Button>
          </div>
        </motion.form>

        <motion.p
          className="mt-4 text-pretty text-center text-muted-foreground text-xs"
          variants={itemVariants}
        >
          {authSignUpCopy.terms}
        </motion.p>
        <motion.p
          className="mt-4 text-center text-muted-foreground text-sm"
          variants={itemVariants}
        >
          {authSignUpCopy.switchPrompt}{" "}
          <Link
            className="text-foreground underline-offset-4 hover:underline"
            href="#"
          >
            {authSignUpCopy.switchAction}
          </Link>
        </motion.p>
      </motion.div>
    </SectionShell>
  );
}

export default AuthCenteredSignUpSection;
