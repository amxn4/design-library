"use client";

import Link from "next/link";
import { useRef } from "react";
import { MailIcon } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const spring = { type: "spring" as const, duration: 0.3, bounce: 0 };

const authMagicLinkCopy = {
  eyebrow: "Passwordless",
  title: "Sign in with email",
  description:
    "We'll send a one-time link — no password to remember. Perfect for quick access before you install blocks.",
  submit: "Send magic link",
  hint: "Check your inbox at the address you used to purchase Pro.",
} as const;

const authSignInCopy = {
  submit: "Sign in",
} as const;

export default function AuthMagicLinkSection() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, filter: "blur(4px)", y: 8 },
        visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: spring },
      };

  return (
    <section className="px-4 py-12 md:px-6 md:py-16" ref={ref}>
      <motion.div
        animate={inView ? "visible" : "hidden"}
        className="mx-auto w-full max-w-md text-center"
        initial="hidden"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.06, delayChildren: 0.04 },
          },
        }}
      >
        <motion.div
          className="mx-auto flex size-12 items-center justify-center rounded-full border border-border bg-muted/40"
          variants={itemVariants}
        >
          <MailIcon className="size-5 text-muted-foreground" />
        </motion.div>
        <motion.p
          className="mt-6 font-medium text-primary text-xs uppercase tracking-[0.22em]"
          variants={itemVariants}
        >
          {authMagicLinkCopy.eyebrow}
        </motion.p>
        <motion.h1
          className="mt-3 text-balance font-medium text-2xl tracking-tight md:text-3xl"
          variants={itemVariants}
        >
          {authMagicLinkCopy.title}
        </motion.h1>
        <motion.p
          className="mx-auto mt-4 max-w-sm text-pretty text-muted-foreground text-sm leading-relaxed"
          variants={itemVariants}
        >
          {authMagicLinkCopy.description}
        </motion.p>

        <motion.form
          className="mt-8 space-y-4 text-left"
          variants={itemVariants}
        >
          <div className="space-y-2">
            <Label htmlFor="auth-6-email">Email</Label>
            <Input
              autoComplete="email"
              id="auth-6-email"
              placeholder="you@nusaiba.dev"
              type="email"
            />
          </div>
          <Button
            className={cn("w-full active:scale-[0.96] transition-transform")}
            type="button"
          >
            {authMagicLinkCopy.submit}
          </Button>
        </motion.form>

        <motion.p
          className="mt-4 text-muted-foreground text-xs"
          variants={itemVariants}
        >
          {authMagicLinkCopy.hint}
        </motion.p>
        <motion.p
          className="mt-6 text-muted-foreground text-sm"
          variants={itemVariants}
        >
          Prefer a password?{" "}
          <Link
            className="text-foreground underline-offset-4 hover:underline"
            href="#"
          >
            {authSignInCopy.submit}
          </Link>
        </motion.p>
      </motion.div>
    </section>
  );
}
