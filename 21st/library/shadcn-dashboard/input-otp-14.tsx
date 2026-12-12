"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputOTP, InputOTPGroup } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

type Phase = "idle" | "verifying" | "unlocked" | "error";

type SafeDialProps = {
  length?: number;
  targetCode?: string;
  phoneEnding?: string;
  onVerify?: (code: string) => boolean | Promise<boolean>;
  className?: string;
};

const CX = 140;
const CY = 115;
const fixed = (n: number) => Math.round(n * 100) / 100;
const MARKS = Array.from({ length: 50 }, (_, k) => {
  const a = ((k * 7.2 - 90) * Math.PI) / 180;
  const major = k % 5 === 0;
  return {
    k,
    major,
    x1: fixed(CX + Math.cos(a) * 76),
    y1: fixed(CY + Math.sin(a) * 76),
    x2: fixed(CX + Math.cos(a) * (major ? 66 : 70)),
    y2: fixed(CY + Math.sin(a) * (major ? 66 : 70)),
    tx: fixed(CX + Math.cos(a) * 54),
    ty: fixed(CY + Math.sin(a) * 54),
  };
});
const STATUS: Record<Phase, string> = {
  idle: "Type the code to turn the dial",
  verifying: "Checking code",
  unlocked: "Unlocked",
  error: "Wrong code, try again",
};

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function SafeDial({
  length = 6,
  targetCode = "419073",
  phoneEnding = "0142",
  onVerify,
  className,
}: SafeDialProps) {
  const reduce = useReducedMotion() ?? false;
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [rotation, setRotation] = useState(0);
  const previous = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const refocus = useRef(false);

  const spinTo = (digit: number, clockwise: boolean) =>
    setRotation((current) => {
      const base = -digit * 36;
      let next = base + 360 * Math.round((current - base) / 360);
      if (clockwise) while (next <= current + 200) next += 360;
      else while (next >= current - 200) next -= 360;
      return next;
    });

  useEffect(() => {
    const before = previous.current;
    previous.current = value;
    if (value.length > before.length)
      spinTo(Number(value[value.length - 1]), value.length % 2 === 1);
    else if (value.length < before.length)
      spinTo(value.length ? Number(value[value.length - 1]) : 0, false);
  }, [value]);

  useEffect(() => {
    if (phase === "idle" && refocus.current) {
      refocus.current = false;
      inputRef.current?.focus();
    }
  }, [phase]);

  const verify = async (code: string) => {
    setPhase("verifying");
    await sleep(reduce ? 0 : 800);
    let ok = false;
    try {
      ok = onVerify ? await onVerify(code) : code === targetCode;
    } catch {
      ok = false;
    }
    if (ok) {
      setPhase("unlocked");
      return;
    }
    setPhase("error");
    await sleep(reduce ? 0 : 1000);
    setValue("");
    refocus.current = true;
    setPhase("idle");
  };

  const reset = () => {
    setValue("");
    refocus.current = true;
    setPhase("idle");
  };

  const fill = async () => {
    if (phase !== "idle") return;
    setValue("");
    for (let i = 1; i <= targetCode.length; i++) {
      await sleep(reduce ? 0 : 420);
      setValue(targetCode.slice(0, i));
    }
  };

  const open = phase === "unlocked";
  const left = length - value.length;

  return (
    <Card
      className={cn(
        "w-full max-w-sm items-center gap-1.5 rounded-3xl border border-border px-6 pt-7 pb-5 text-center ring-0",
        className,
      )}
    >
      <h3 className="text-lg font-bold">Verify your number</h3>
      <p className="text-sm text-muted-foreground">
        Code sent to your phone ending in{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {phoneEnding}
        </span>
      </p>

      <motion.svg
        viewBox="20 18 260 200"
        aria-hidden="true"
        className="mt-3 w-full max-w-72"
        animate={
          phase === "error" && !reduce ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }
        }
        transition={{ duration: 0.45 }}
      >
        <rect
          x="30"
          y="22"
          width="240"
          height="190"
          rx="26"
          strokeWidth="1.5"
          className="fill-muted stroke-border"
        />
        <path
          d="M134 26h12l-6 10Z"
          className={cn(
            "transition-colors duration-300",
            open ? "fill-teal-400" : "fill-foreground",
          )}
        />
        <motion.g
          style={{
            transformBox: "view-box",
            transformOrigin: `${CX}px ${CY}px`,
          }}
          initial={false}
          animate={{ rotate: rotation }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 0.75, ease: [0.3, 0.7, 0.2, 1.08] }
          }
        >
          <circle
            cx={CX}
            cy={CY}
            r="76"
            strokeWidth="1.5"
            className="fill-card stroke-border"
          />
          {MARKS.map((mark) => (
            <g key={mark.k}>
              <line
                x1={mark.x1}
                y1={mark.y1}
                x2={mark.x2}
                y2={mark.y2}
                strokeWidth="1.5"
                className="stroke-muted-foreground/60"
              />
              {mark.major && (
                <text
                  x={mark.tx}
                  y={mark.ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-foreground text-xs font-bold"
                >
                  {mark.k / 5}
                </text>
              )}
            </g>
          ))}
          <circle cx={CX} cy={CY} r="22" className="fill-muted-foreground/60" />
          <rect
            x={CX - 4}
            y={CY - 19}
            width="8"
            height="38"
            rx="4"
            className="fill-card/50"
          />
        </motion.g>
        <motion.rect
          x="244"
          y="88"
          width="16"
          height="54"
          rx="8"
          className="fill-muted-foreground/60"
          style={{ transformBox: "view-box", transformOrigin: "252px 115px" }}
          initial={false}
          animate={{ rotate: open ? 90 : 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 14, delay: 0.3 }
          }
        />
      </motion.svg>

      <InputOTP
        ref={inputRef}
        maxLength={length}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
        onChange={setValue}
        onComplete={verify}
        disabled={phase !== "idle"}
        aria-label="Verification code"
        containerClassName="mt-3 justify-center has-disabled:opacity-100"
      >
        <InputOTPGroup className="gap-2">
          {Array.from({ length }, (_, i) => (
            <Chip key={i} index={i} phase={phase} />
          ))}
        </InputOTPGroup>
      </InputOTP>

      <p
        aria-live="polite"
        className={cn(
          "mt-2 min-h-5 text-sm",
          open
            ? "font-semibold text-teal-400"
            : phase === "error"
              ? "text-destructive"
              : "text-muted-foreground",
        )}
      >
        {phase === "idle" && value ? `${left} to go` : STATUS[phase]}
      </p>

      <div className="flex gap-4">
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={fill}
          disabled={phase !== "idle"}
          className="h-auto p-0 text-muted-foreground hover:cursor-pointer hover:text-foreground"
        >
          Fill code
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={reset}
          className="h-auto p-0 text-muted-foreground hover:cursor-pointer hover:text-foreground"
        >
          Reset
        </Button>
      </div>
    </Card>
  );
}

function Chip({ index, phase }: { index: number; phase: Phase }) {
  const { char, hasFakeCaret, isActive } =
    useContext(OTPInputContext).slots[index] ?? {};

  return (
    <div
      className={cn(
        "relative flex h-11 w-9 items-center justify-center rounded-xl border text-base font-bold tabular-nums transition-colors duration-300",
        phase === "unlocked"
          ? "border-teal-400 bg-teal-400/15 text-teal-400"
          : phase === "error" && char
            ? "border-destructive bg-destructive/10 text-destructive"
            : isActive
              ? "border-foreground bg-card"
              : "border-border bg-card",
      )}
    >
      {char}
      {hasFakeCaret && (
        <span className="absolute h-5 w-px animate-caret-blink bg-foreground" />
      )}
    </div>
  );
}
