"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/auth-1-utils/button";
import { Input } from "@/components/ui/auth-1-utils/input";
import { Label } from "@/components/ui/label";
import {
  motionStagger,
  motionViewport,
} from "@/components/ui/auth-1-utils/motion-tokens";
import { cn } from "@/lib/utils";
import { authSignInCopy } from "@/components/ui/auth-1-utils/auth-data";
import { AuthBrandFooter } from "@/components/ui/auth-1-utils/auth-primitives";
import {
  SectionShell,
  ContentRail,
} from "@/components/ui/auth-1-utils/layout-contract";

const spring = { type: "spring" as const, duration: 0.3, bounce: 0 };

export function AuthSection() {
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
      <ContentRail
        maxWidth="max-w-5xl"
        className="grid overflow-hidden border border-border shadow-[0_1px_0_rgba(0,0,0,0.03)] md:grid-cols-2 dark:shadow-[0_1px_0_rgba(255,255,255,0.04)]"
      >
        <motion.div
          animate={inView ? "visible" : "hidden"}
          className="flex flex-col justify-between bg-muted/40 p-8 md:p-12"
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
          <div>
            <motion.p
              className="font-medium text-primary text-xs uppercase tracking-[0.22em]"
              variants={itemVariants}
            >
              {authSignInCopy.eyebrow}
            </motion.p>
            <motion.h1
              className="mt-4 text-balance font-medium text-2xl tracking-tight md:text-3xl"
              variants={itemVariants}
            >
              {authSignInCopy.title}
            </motion.h1>
            <motion.p
              className="mt-3 text-pretty text-muted-foreground text-sm leading-relaxed"
              variants={itemVariants}
            >
              {authSignInCopy.description}
            </motion.p>
          </div>
          <motion.div variants={itemVariants}>
            <AuthBrandFooter className="mt-8" />
          </motion.div>
        </motion.div>

        <motion.form
          animate={inView ? "visible" : "hidden"}
          className="flex w-full flex-col justify-center gap-5 bg-background p-8 md:p-12"
          initial="hidden"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: motionStagger.item,
                delayChildren: 0.08,
              },
            },
          }}
        >
          <motion.div className="w-full space-y-2" variants={itemVariants}>
            <Label htmlFor="auth-1-email">Email</Label>
            <Input
              autoComplete="email"
              className="w-full"
              id="auth-1-email"
              placeholder="you@nusaiba.dev"
              type="email"
            />
          </motion.div>
          <motion.div className="w-full space-y-2" variants={itemVariants}>
            <div className="flex w-full items-center justify-between gap-4">
              <Label htmlFor="auth-1-password">Password</Label>
              <Link
                className="shrink-0 text-muted-foreground text-xs hover:text-foreground"
                href="#"
              >
                {authSignInCopy.forgot}
              </Link>
            </div>
            <Input
              autoComplete="current-password"
              className="w-full"
              id="auth-1-password"
              type="password"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <Button
              className={cn("w-full active:scale-[0.96] transition-transform")}
              type="button"
            >
              {authSignInCopy.submit}
            </Button>
          </motion.div>
          <motion.p
            className="text-center text-muted-foreground text-sm"
            variants={itemVariants}
          >
            {authSignInCopy.switchPrompt}{" "}
            <Link
              className="text-foreground underline-offset-4 hover:underline"
              href="#"
            >
              {authSignInCopy.switchAction}
            </Link>
          </motion.p>
        </motion.form>
      </ContentRail>
    </SectionShell>
  );
}

export default AuthSection;
