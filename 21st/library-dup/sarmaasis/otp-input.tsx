"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const LEN = 6;
const CODE = "424242";

type Status = "idle" | "checking" | "ok" | "bad";

export function OtpInput() {
  const [vals, setVals] = useState<string[]>(Array(LEN).fill(""));
  const [status, setStatus] = useState<Status>("idle");
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const row = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function verify(code: string) {
    setStatus("checking");
    timer.current = setTimeout(() => {
      if (code === CODE) return setStatus("ok");
      setStatus("bad");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        row.current?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(0)" }], { duration: 380, easing: "ease-out" });
      timer.current = setTimeout(() => {
        setVals(Array(LEN).fill(""));
        setStatus("idle");
        refs.current[0]?.focus();
      }, 900);
    }, 900);
  }

  function put(from: number, text: string) {
    const chars = text.replace(/\D/g, "").slice(0, LEN - from).split("");
    if (!chars.length) return;
    const next = [...vals];
    chars.forEach((c, k) => (next[from + k] = c));
    setVals(next);
    refs.current[Math.min(from + chars.length, LEN - 1)]?.focus();
    if (next.every(Boolean)) verify(next.join(""));
  }

  function reset() {
    clearTimeout(timer.current);
    setVals(Array(LEN).fill(""));
    setStatus("idle");
    refs.current[0]?.focus();
  }

  const locked = status === "checking" || status === "ok";

  return (
    <section className="relative isolate flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-background px-4 py-14 text-foreground">
      <div aria-hidden="true" className={cn("pointer-events-none absolute left-1/2 top-1/3 -z-10 h-64 w-[28rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700", status === "ok" ? "bg-emerald-500/15" : status === "bad" ? "bg-rose-500/15" : "bg-sky-500/10")} />
      <div className="w-full max-w-sm text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full border bg-card shadow-sm">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <h2 className="mt-5 text-balance text-3xl font-semibold tracking-tight">Check your email</h2>
        <p className="mt-2 text-sm text-muted-foreground">We sent a 6-digit code to ada@example.com. It expires in 10 minutes.</p>

        <div ref={row} role="group" aria-label="Verification code" className="mt-8 flex justify-center gap-2 sm:gap-2.5">
          {vals.map((v, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={v}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              disabled={locked}
              onChange={(e) => put(i, e.target.value)}
              onFocus={(e) => e.target.select()}
              onPaste={(e) => {
                e.preventDefault();
                put(0, e.clipboardData.getData("text"));
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !vals[i] && i > 0) {
                  const next = [...vals];
                  next[i - 1] = "";
                  setVals(next);
                  refs.current[i - 1]?.focus();
                }
                if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
                if (e.key === "ArrowRight" && i < LEN - 1) refs.current[i + 1]?.focus();
              }}
              className={cn(
                "size-11 rounded-xl border border-foreground/15 bg-card text-center font-mono text-xl font-semibold tabular-nums outline-none transition-[border-color,box-shadow,transform,background-color] duration-200 sm:size-12",
                "focus:-translate-y-0.5 focus:border-foreground/50 focus:ring-4 focus:ring-foreground/5",
                v && "border-foreground/30",
                status === "ok" && "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                status === "bad" && "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400",
                status === "checking" && "opacity-60",
              )}
            />
          ))}
        </div>

        <p role="status" className={cn("mt-5 h-5 text-sm font-medium", status === "ok" ? "text-emerald-600 dark:text-emerald-400" : status === "bad" ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground")}>
          {status === "checking" ? "Checking..." : status === "ok" ? "Verified. Welcome back." : status === "bad" ? "That code is not right. Try again." : ""}
        </p>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <button type="button" onClick={() => put(0, CODE)} disabled={locked} className="rounded underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
            Fill the demo code
          </button>
          <span aria-hidden="true">&middot;</span>
          <button type="button" onClick={reset} className="rounded underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            Start over
          </button>
        </div>
      </div>
    </section>
  );
}
