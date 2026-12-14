"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowLeft, Check, Loader2, Mail, RotateCw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type OtpStatus = "idle" | "checking" | "error" | "success";

export interface OtpInputProps {
  /** Number of digits in the code. */
  length?: number;
  /** Masked destination shown in the description. */
  email?: string;
  /** Code that will be accepted. */
  correctCode?: string;
  /** Seconds before the code can be resent. */
  resendSeconds?: number;
  /** Called with the code once it has been verified. */
  onVerified?: (code: string) => void;
  /** Called with the code when a wrong code was entered. */
  onError?: (code: string) => void;
  className?: string;
}

export function OtpInput({
  length = 6,
  email = "j***@mail.com",
  correctCode = "123456",
  resendSeconds = 30,
  onVerified,
  onError,
  className,
}: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const [active, setActive] = useState<number | null>(null);
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [seconds, setSeconds] = useState(resendSeconds);
  const [resentCount, setResentCount] = useState(0);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const shake = useAnimationControls();
  const checkTimer = useRef<number | undefined>(undefined);
  const uid = useId();
  const descId = `${uid}-desc`;

  useEffect(() => {
    if (seconds <= 0 || status === "success") return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds, status]);

  useEffect(() => () => window.clearTimeout(checkTimer.current), []);

  const focusAt = (i: number) => {
    const idx = Math.max(0, Math.min(length - 1, i));
    const el = inputs.current[idx];
    el?.focus();
    el?.select();
  };

  const verify = useCallback(
    (code: string) => {
      setStatus("checking");
      window.clearTimeout(checkTimer.current);
      checkTimer.current = window.setTimeout(() => {
        if (code === correctCode) {
          setStatus("success");
          setActive(null);
          inputs.current.forEach((el) => el?.blur());
          onVerified?.(code);
        } else {
          setStatus("error");
          onError?.(code);
          window.setTimeout(() => {
            const last = inputs.current[length - 1];
            last?.focus();
            last?.select();
          }, 40);
          void shake.start({
            x: [0, -10, 10, -8, 8, -4, 4, 0],
            transition: { duration: 0.45, ease: "easeInOut" },
          });
        }
      }, 650);
    },
    [correctCode, length, onError, onVerified, shake],
  );

  const commit = (next: string[], focusIndex: number) => {
    setDigits(next);
    if (status === "error") setStatus("idle");
    if (next.every((d) => d !== "")) {
      verify(next.join(""));
    } else {
      focusAt(focusIndex);
    }
  };

  const handleChange = (i: number, raw: string) => {
    let clean = raw.replace(/\D/g, "");
    if (!clean) return;
    if (clean.length === 2 && digits[i]) {
      clean = clean[0] === digits[i] ? clean[1] : clean[0];
    }
    if (clean.length > 1) {
      fillFrom(i, clean);
      return;
    }
    const next = [...digits];
    next[i] = clean;
    commit(next, i + 1);
  };

  const fillFrom = (start: number, value: string) => {
    const chars = value.replace(/\D/g, "").slice(0, length - start).split("");
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((c, k) => {
      next[start + k] = c;
    });
    commit(next, Math.min(start + chars.length, length - 1));
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[i]) {
        next[i] = "";
        setDigits(next);
      } else if (i > 0) {
        next[i - 1] = "";
        setDigits(next);
        focusAt(i - 1);
      }
      if (status === "error") setStatus("idle");
    } else if (e.key === "Delete") {
      e.preventDefault();
      const next = [...digits];
      next[i] = "";
      setDigits(next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(i + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAt(length - 1);
    }
  };

  const reset = (resend: boolean) => {
    window.clearTimeout(checkTimer.current);
    setDigits(Array(length).fill(""));
    setStatus("idle");
    if (resend) {
      setSeconds(resendSeconds);
      setResentCount((c) => c + 1);
    }
    window.setTimeout(() => focusAt(0), 40);
  };

  const locked = status === "checking" || status === "success";
  const mm = String(Math.floor(seconds / 60));
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Go back"
          className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          Step 2 of 3
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center text-center">
        <div className="relative h-14 w-14">
          <AnimatePresence mode="popLayout" initial={false}>
            {status === "success" ? (
              <motion.div
                key="ok"
                initial={{ scale: 0.4, rotate: -45, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 22 }}
                className="absolute inset-0 grid place-items-center rounded-2xl border border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              >
                <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </motion.div>
            ) : (
              <motion.div
                key="mail"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="absolute inset-0 grid place-items-center rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <Mail className="h-6 w-6 text-zinc-700 dark:text-zinc-300" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <h3 className="mt-4 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {status === "success" ? "You're verified" : "Check your inbox"}
        </h3>
        <p id={descId} className="mt-1 max-w-[260px] text-sm text-zinc-500 dark:text-zinc-400">
          {status === "success" ? (
            "Your email has been confirmed. Redirecting you to your workspace."
          ) : (
            <>
              Enter the {length}-digit code sent to{" "}
              <span className="font-medium text-zinc-700 dark:text-zinc-200">{email}</span>
            </>
          )}
        </p>
      </div>

      <motion.div
        animate={shake}
        role="group"
        aria-label="Verification code"
        aria-describedby={descId}
        className="mt-6 flex justify-center gap-2"
      >
        {digits.map((d, i) => {
          const isActive = active === i && !locked;
          return (
            <div key={i} className="relative">
              <input
                ref={(el) => {
                  inputs.current[i] = el;
                }}
                value={d}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={length}
                disabled={locked}
                aria-label={`Digit ${i + 1} of ${length}`}
                aria-invalid={status === "error"}
                onFocus={(e) => {
                  setActive(i);
                  e.currentTarget.select();
                }}
                onBlur={() => setActive((a) => (a === i ? null : a))}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => {
                  e.preventDefault();
                  fillFrom(0, e.clipboardData.getData("text"));
                }}
                className={cn(
                  "h-12 w-11 rounded-xl border bg-zinc-50 text-center text-lg font-semibold tabular-nums text-zinc-900 caret-transparent outline-none transition-colors duration-200",
                  "dark:bg-zinc-800/60 dark:text-zinc-50",
                  status === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : status === "error"
                      ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
                      : isActive
                        ? "border-zinc-900 bg-white dark:border-zinc-200 dark:bg-zinc-900"
                        : d
                          ? "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900"
                          : "border-zinc-200 dark:border-zinc-700",
                )}
              />
              {isActive && (
                <motion.span
                  layoutId={`${uid}-ring`}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="pointer-events-none absolute -inset-1 rounded-[14px] ring-4 ring-zinc-900/10 dark:ring-zinc-100/10"
                />
              )}
              {isActive && !d && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-zinc-900 dark:bg-zinc-100"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              )}
              <AnimatePresence>
                {status === "success" && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.05, type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900"
                  >
                    <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.div>

      <div className="mt-3 h-5 text-center text-xs" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {status === "error" && (
            <motion.p
              key="err"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-rose-500 dark:text-rose-400"
            >
              That code didn't match. Try again.
            </motion.p>
          )}
          {status === "idle" && resentCount > 0 && seconds > resendSeconds - 4 && (
            <motion.p
              key="resent"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-zinc-500 dark:text-zinc-400"
            >
              A new code is on its way.
            </motion.p>
          )}
          {status === "idle" && !(resentCount > 0 && seconds > resendSeconds - 4) && (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-zinc-400 dark:text-zinc-500"
            >
              Tip: use <span className="font-medium text-zinc-500 dark:text-zinc-400">{correctCode}</span> for this demo
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        layout
        disabled={status === "checking" || (status !== "success" && digits.some((d) => !d))}
        onClick={() => {
          if (status !== "success") verify(digits.join(""));
        }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900",
          status === "success"
            ? "bg-emerald-500 text-white hover:bg-emerald-600 focus-visible:ring-emerald-400"
            : "bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === "checking" ? (
            <motion.span key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Verifying
            </motion.span>
          ) : status === "success" ? (
            <motion.span
              key="s"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <Check className="h-4 w-4" strokeWidth={3} /> Verified
            </motion.span>
          ) : (
            <motion.span key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Verify email
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
        {status === "success" ? (
          <>
            <span>Code accepted just now.</span>
            <button
              type="button"
              onClick={() => reset(false)}
              className="rounded-md font-medium text-zinc-900 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:text-zinc-100"
            >
              Start over
            </button>
          </>
        ) : (
          <>
            <span>Didn't get it?</span>
            {seconds > 0 ? (
              <span className="tabular-nums text-zinc-400 dark:text-zinc-500">
                Resend in {mm}:{ss}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => reset(true)}
                className="inline-flex items-center gap-1 rounded-md font-medium text-zinc-900 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:text-zinc-100"
              >
                <RotateCw className="h-3 w-3" /> Resend code
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default OtpInput;
