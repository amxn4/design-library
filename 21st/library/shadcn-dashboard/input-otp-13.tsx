"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

type Phase = "idle" | "checking" | "error" | "sealing" | "sealed";

export interface InputOTPSealProps {
  length?: number;
  onVerify?: (code: string) => boolean | Promise<boolean>;
}

const RING = 49;
const TICKS = Array.from({ length: 36 }, (_, i) => i);
const spring = { type: "spring", stiffness: 420, damping: 16 } as const;

export default function InputOTPSeal({
  length = 4,
  onVerify = (code) => code === "0".repeat(length),
}: InputOTPSealProps) {
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [dots, setDots] = useState<
    { from: { x: number; y: number }; to: { x: number; y: number } }[]
  >([]);
  const reduce = useReducedMotion() ?? false;
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [scope, animateRow] = useAnimate<HTMLDivElement>();
  const refocus = useRef(false);

  useEffect(() => {
    if (phase === "idle" && refocus.current) {
      refocus.current = false;
      inputRef.current?.focus();
    }
  }, [phase]);

  const wait = (ms: number) =>
    new Promise((done) => setTimeout(done, reduce ? 0 : ms));

  const verify = async (code: string) => {
    setPhase("checking");
    const [ok] = await Promise.all([onVerify(code), wait(1000)]);
    if (!ok) {
      setPhase("error");
      if (!reduce && scope.current)
        animateRow(
          scope.current,
          { x: [0, -8, 8, -8, 8, 0] },
          { duration: 0.45 },
        );
      await wait(1100);
      setValue("");
      refocus.current = true;
      setPhase("idle");
      return;
    }
    const row = rowRef.current?.getBoundingClientRect();
    const slots = rowRef.current?.querySelectorAll("[data-otp-box]") ?? [];
    if (row) {
      const cx = row.left + row.width / 2;
      const cy = row.top + row.height / 2;
      setDots(
        Array.from(slots, (slot, i) => {
          const box = slot.getBoundingClientRect();
          const angle = ((-90 + (i * 360) / slots.length) * Math.PI) / 180;
          return {
            from: {
              x: box.left + box.width / 2 - cx,
              y: box.top + box.height / 2 - cy,
            },
            to: { x: Math.cos(angle) * RING, y: Math.sin(angle) * RING },
          };
        }),
      );
    }
    setPhase("sealing");
    await wait(1050);
    setPhase("sealed");
  };

  const restart = () => {
    setValue("");
    setDots([]);
    setPhase("idle");
    refocus.current = true;
  };

  const status = {
    idle: "",
    checking: "Checking code",
    error: "That code did not match. Try again.",
    sealing: "",
    sealed: "Verified",
  }[phase];

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="text-base font-semibold">Enter verification code</p>
      <p className="text-sm text-muted-foreground">
        We sent a {length}-digit code to your email. Try {"0".repeat(length)}.
      </p>

      <div
        ref={rowRef}
        className="relative flex h-32 items-center justify-center"
      >
        <div ref={scope}>
          <InputOTP
            ref={inputRef}
            maxLength={length}
            pattern={REGEXP_ONLY_DIGITS}
            value={value}
            onChange={setValue}
            onComplete={verify}
            disabled={phase !== "idle"}
            aria-label="Verification code"
            containerClassName={cn(
              "has-disabled:opacity-100",
              (phase === "sealing" || phase === "sealed") && "invisible",
            )}
          >
            <InputOTPGroup className="gap-2.5">
              {Array.from({ length }, (_, i) => (
                <Box key={i} index={i} phase={phase} reduce={reduce} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        {phase === "sealing" &&
          dots.map((dot, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 overflow-hidden border border-border bg-card"
              initial={{
                x: dot.from.x - 26,
                y: dot.from.y - 30,
                width: 52,
                height: 60,
                borderRadius: 16,
              }}
              animate={{
                x: [dot.from.x - 26, dot.from.x - 6, dot.to.x - 6],
                y: [dot.from.y - 30, dot.from.y - 6, dot.to.y - 6],
                width: [52, 12, 12],
                height: [60, 12, 12],
                borderRadius: [16, 999, 999],
              }}
              transition={{
                duration: reduce ? 0 : 0.9,
                times: [0, 0.35, 1],
                delay: reduce ? 0 : i * 0.07,
                ease: "easeInOut",
              }}
            >
              <motion.span
                className="absolute inset-0 bg-teal-400"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: reduce ? 0 : i * 0.07 }}
              />
            </motion.span>
          ))}

        {phase === "sealed" && <Seal reduce={reduce} />}
      </div>

      <p
        aria-live="polite"
        className={cn(
          "min-h-5 text-sm",
          phase === "error"
            ? "text-destructive"
            : phase === "sealed"
              ? "font-medium"
              : "text-muted-foreground",
        )}
      >
        {status}
      </p>
      {phase === "sealed" && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={restart}
          className="text-sky-400 hover:cursor-pointer hover:bg-sky-400/10 hover:text-sky-400"
        >
          Enter a new code
        </Button>
      )}
    </div>
  );
}

function Box({
  index,
  phase,
  reduce,
}: {
  index: number;
  phase: Phase;
  reduce: boolean;
}) {
  const { char, hasFakeCaret, isActive } =
    useContext(OTPInputContext).slots[index] ?? {};

  return (
    <div
      data-otp-box
      className={cn(
        "relative flex h-12 w-11 items-center justify-center overflow-hidden rounded-xl border border-border bg-card text-xl font-semibold tabular-nums transition-colors duration-200",
        isActive && phase === "idle" && "border-foreground",
        phase === "checking" && "border-foreground/40",
        phase === "error" && "border-destructive bg-destructive/10",
      )}
    >
      <AnimatePresence initial={false}>
        {char && (
          <motion.span
            key={char}
            initial={reduce ? false : { y: "110%", opacity: 0 }}
            animate={
              phase === "error" && !reduce
                ? { y: "120%", rotate: 12, opacity: 0 }
                : { y: 0, rotate: 0, opacity: 1 }
            }
            exit={{ opacity: 0 }}
            transition={
              phase === "error"
                ? { duration: 0.4, delay: 0.3 + index * 0.06, ease: "easeIn" }
                : spring
            }
          >
            {char}
          </motion.span>
        )}
      </AnimatePresence>
      {hasFakeCaret && (
        <span className="absolute h-5 w-px animate-caret-blink bg-foreground" />
      )}
      {phase === "checking" && !reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-transparent via-sky-400/25 to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.09,
          }}
        />
      )}
    </div>
  );
}

function Seal({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 size-28 -translate-1/2"
    >
      <motion.svg
        viewBox="0 0 112 112"
        className="absolute inset-0 overflow-visible"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{
          duration: 14,
          delay: 1.2,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {TICKS.map((i) => (
          <motion.line
            key={i}
            x1="56"
            y1="2"
            x2="56"
            y2={i % 3 ? 8 : 12}
            strokeWidth={i % 3 ? 1.5 : 2.5}
            strokeLinecap="round"
            className="stroke-teal-400"
            transform={`rotate(${i * 10} 56 56)`}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15, delay: reduce ? 0 : i * 0.014 }}
          />
        ))}
      </motion.svg>
      {!reduce && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-teal-400"
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
        />
      )}
      <motion.span
        className="absolute inset-4.5 flex items-center justify-center rounded-full bg-teal-400 text-gray-950"
        initial={reduce ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...spring, delay: reduce ? 0 : 0.25 }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-8.5"
        >
          <motion.path
            d="M4 12l5 5L20 6"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 0.4,
              delay: reduce ? 0 : 0.65,
              ease: "easeOut",
            }}
          />
        </svg>
      </motion.span>
    </div>
  );
}
