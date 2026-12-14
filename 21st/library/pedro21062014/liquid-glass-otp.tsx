import React, { useState, useRef, useEffect, useId, useCallback } from "react";

export type OtpStatus = "idle" | "verifying" | "error" | "success";

export interface LiquidGlassOtpProps {
  length?: number;
  title?: string;
  subtitle?: string;
  destination?: string;
  resendCooldown?: number;
  autoSubmit?: boolean;
  onVerify?: (code: string) => Promise<boolean> | boolean | void;
  onResend?: () => void;
  className?: string;
}

const MASK_EXCLUDE = {
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor" as const,
  maskComposite: "exclude" as const,
};

const ShieldLockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path
      d="M12 2.75L19.25 5.75v5.5c0 4.65-3.1 8.1-7.25 9.25-4.15-1.15-7.25-4.6-7.25-9.25v-5.5L12 2.75Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9.25 12.1l1.9 1.9 3.7-3.8"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      d="M4.5 10.3l3.6 3.6 7.4-7.6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AlertIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.7" />
    <path
      d="M10 6.75v3.75M10 13.25h.01"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export function LiquidGlassOtp({
  length = 6,
  title = "Verify your identity",
  subtitle = "Enter the 6-digit security code sent to",
  destination = "alex.morgan@company.com",
  resendCooldown = 30,
  autoSubmit = true,
  onVerify,
  onResend,
  className = "",
}: LiquidGlassOtpProps) {
  const uid = useId().replace(/:/g, "");
  const safeLength = Math.max(4, Math.min(8, length));

  const [digits, setDigits] = useState<string[]>(() => Array(safeLength).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isGroupFocused, setIsGroupFocused] = useState<boolean>(false);
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState<number>(resendCooldown);
  const [resentNotice, setResentNotice] = useState<boolean>(false);

  const groupRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const lensRef = useRef<HTMLDivElement>(null);
  const lastSubmittedRef = useRef<string>("");

  // Spring physics state for the gliding Liquid Glass lens
  const phys = useRef({
    x: 0,
    y: 0,
    w: 48,
    h: 56,
    vx: 0,
    targetX: 0,
    targetY: 0,
    targetW: 48,
    targetH: 56,
    pulse: 0,
    vPulse: 0,
    init: false,
    reduced: false,
  });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    phys.current.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applyLensDOM = useCallback(() => {
    const p = phys.current;
    const lens = lensRef.current;
    if (!lens || !p.init) return;

    const speed = p.reduced ? 0 : Math.abs(p.vx);
    const stretchX = 1 + Math.min(0.22, speed / 1400) + p.pulse * 0.08;
    const squashY = 1 - Math.min(0.1, speed / 2200) + p.pulse * 0.08;

    const pad = 4;
    const w = (p.w + pad * 2) * stretchX;
    const h = (p.h + pad * 2) * squashY;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    lens.style.width = `${w.toFixed(2)}px`;
    lens.style.height = `${h.toFixed(2)}px`;
    lens.style.transform = `translate3d(${(cx - w / 2).toFixed(2)}px, ${(cy - h / 2).toFixed(
      2
    )}px, 0)`;
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - (lastTimeRef.current ?? now)) / 1000));
      lastTimeRef.current = now;
      const p = phys.current;

      const k = 420;
      const d = 26;
      p.vx += ((p.targetX - p.x) * k - p.vx * d) * dt;
      p.x += p.vx * dt;
      p.y += (p.targetY - p.y) * Math.min(1, dt * 24);
      p.w += (p.targetW - p.w) * Math.min(1, dt * 24);
      p.h += (p.targetH - p.h) * Math.min(1, dt * 24);

      p.vPulse += ((0 - p.pulse) * 320 - p.vPulse * 18) * dt;
      p.pulse += p.vPulse * dt;

      applyLensDOM();

      if (
        Math.abs(p.targetX - p.x) < 0.08 &&
        Math.abs(p.vx) < 0.4 &&
        Math.abs(p.pulse) < 0.005 &&
        Math.abs(p.vPulse) < 0.02
      ) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.w = p.targetW;
        p.h = p.targetH;
        p.vx = 0;
        p.pulse = 0;
        p.vPulse = 0;
        applyLensDOM();
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyLensDOM]);

  const syncLensTarget = useCallback(
    (index: number, withPulse = false) => {
      const group = groupRef.current;
      const slot = slotRefs.current[index];
      if (!group || !slot) return;

      const gRect = group.getBoundingClientRect();
      const sRect = slot.getBoundingClientRect();
      const p = phys.current;

      p.targetX = sRect.left - gRect.left;
      p.targetY = sRect.top - gRect.top;
      p.targetW = sRect.width;
      p.targetH = sRect.height;

      if (!p.init) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.w = p.targetW;
        p.h = p.targetH;
        p.init = true;
        applyLensDOM();
      } else {
        if (withPulse && !p.reduced) {
          p.vPulse = 4.2;
        }
        startLoop();
      }
    },
    [applyLensDOM, startLoop]
  );

  useEffect(() => {
    syncLensTarget(focusedIndex, false);
    const ro = new ResizeObserver(() => syncLensTarget(focusedIndex, false));
    if (groupRef.current) ro.observe(groupRef.current);
    return () => ro.disconnect();
  }, [focusedIndex, safeLength, syncLensTarget]);

  useEffect(() => {
    setDigits(Array(safeLength).fill(""));
    setFocusedIndex(0);
    setStatus("idle");
    setErrorMessage("");
  }, [safeLength]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const focusSlot = useCallback(
    (index: number, pulse = false) => {
      const clamped = Math.max(0, Math.min(safeLength - 1, index));
      const el = inputRefs.current[clamped];
      if (el) {
        el.focus();
        el.select();
      }
      setFocusedIndex(clamped);
      syncLensTarget(clamped, pulse);
    },
    [safeLength, syncLensTarget]
  );

  const triggerVerification = useCallback(
    async (code: string) => {
      if (status === "verifying") return;
      lastSubmittedRef.current = code;
      setStatus("verifying");
      setErrorMessage("");

      try {
        if (onVerify) {
          const result = await onVerify(code);
          if (result === false) {
            setStatus("error");
            setErrorMessage("Invalid verification code. Please check and try again.");
            return;
          }
          setStatus("success");
        } else {
          await new Promise((resolve) => window.setTimeout(resolve, 750));
          if (code === "0".repeat(safeLength)) {
            setStatus("error");
            setErrorMessage("Incorrect code. Try any digits except all zeros.");
          } else {
            setStatus("success");
          }
        }
      } catch {
        setStatus("error");
        setErrorMessage("Verification failed. Please try again.");
      }
    },
    [onVerify, safeLength, status]
  );

  const applyDigits = (nextDigits: string[], nextFocusIndex: number) => {
    setDigits(nextDigits);
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
    focusSlot(nextFocusIndex, true);

    const joined = nextDigits.join("");
    if (
      autoSubmit &&
      joined.length === safeLength &&
      !nextDigits.includes("") &&
      joined !== lastSubmittedRef.current
    ) {
      void triggerVerification(joined);
    }
  };

  const handleChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      lastSubmittedRef.current = "";
      if (status === "error") {
        setStatus("idle");
        setErrorMessage("");
      }
      return;
    }

    const chars = cleaned.slice(0, safeLength - index).split("");
    const next = [...digits];
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    const nextIndex = Math.min(safeLength - 1, index + chars.length);
    applyDigits(next, nextIndex);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === "verifying" || status === "success") return;

    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        lastSubmittedRef.current = "";
        setDigits(next);
        syncLensTarget(index, true);
        if (status === "error") {
          setStatus("idle");
          setErrorMessage("");
        }
      } else if (index > 0) {
        next[index - 1] = "";
        lastSubmittedRef.current = "";
        setDigits(next);
        focusSlot(index - 1, true);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusSlot(index - 1, false);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusSlot(index + 1, false);
    } else if (e.key === "Enter") {
      const joined = digits.join("");
      if (joined.length === safeLength) {
        e.preventDefault();
        void triggerVerification(joined);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (status === "verifying" || status === "success") return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, safeLength);
    if (!pasted) return;

    const next = Array(safeLength).fill("");
    pasted.split("").forEach((char, idx) => {
      next[idx] = char;
    });
    const targetFocus = Math.min(safeLength - 1, pasted.length);
    applyDigits(next, targetFocus);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setDigits(Array(safeLength).fill(""));
    lastSubmittedRef.current = "";
    setStatus("idle");
    setErrorMessage("");
    setSecondsLeft(resendCooldown);
    setResentNotice(true);
    onResend?.();
    focusSlot(0, true);
    window.setTimeout(() => setResentNotice(false), 3000);
  };

  const handleReset = () => {
    setDigits(Array(safeLength).fill(""));
    lastSubmittedRef.current = "";
    setStatus("idle");
    setErrorMessage("");
    window.requestAnimationFrame(() => focusSlot(0, true));
  };

  const fullCode = digits.join("");
  const isComplete = fullCode.length === safeLength && !digits.includes("");

  return (
    <div className={`lg-otp-${uid} relative w-full max-w-md antialiased ${className}`}>
      <style>{`
        .lg-otp-${uid} {
          --lg-card-bg: rgba(255, 255, 255, 0.72);
          --lg-card-border: rgba(255, 255, 255, 0.78);
          --lg-card-ring: rgba(0, 0, 0, 0.07);
          --lg-card-shadow:
            0 24px 54px -14px rgba(0, 0, 0, 0.12),
            0 4px 14px -2px rgba(0, 0, 0, 0.05),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.95),
            inset 0 -1px 1px rgba(0, 0, 0, 0.04);

          --lg-slot-bg: rgba(244, 244, 246, 0.65);
          --lg-slot-filled: rgba(255, 255, 255, 0.88);
          --lg-slot-border: rgba(0, 0, 0, 0.08);
          --lg-slot-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05), 0 1px 0 rgba(255, 255, 255, 0.85);

          --lg-text: #09090B;
          --lg-text-2: #52525B;
          --lg-text-3: #71717A;
          --lg-accent: #007AFF;
          --lg-accent-glow: rgba(0, 122, 255, 0.16);
          --lg-success: #15803D;
          --lg-success-soft: rgba(22, 163, 74, 0.14);
          --lg-danger: #DC2626;
          --lg-danger-soft: rgba(220, 38, 38, 0.12);
        }

        .dark .lg-otp-${uid},
        [data-theme="dark"] .lg-otp-${uid} {
          --lg-card-bg: rgba(20, 20, 24, 0.68);
          --lg-card-border: rgba(255, 255, 255, 0.14);
          --lg-card-ring: rgba(255, 255, 255, 0.06);
          --lg-card-shadow:
            0 28px 64px -16px rgba(0, 0, 0, 0.78),
            0 4px 16px rgba(0, 0, 0, 0.4),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.16),
            inset 0 -1px 1px rgba(0, 0, 0, 0.5);

          --lg-slot-bg: rgba(255, 255, 255, 0.04);
          --lg-slot-filled: rgba(255, 255, 255, 0.09);
          --lg-slot-border: rgba(255, 255, 255, 0.10);
          --lg-slot-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.06);

          --lg-text: #FAFAFA;
          --lg-text-2: #A1A1AA;
          --lg-text-3: #71717A;
          --lg-accent: #38BDF8;
          --lg-accent-glow: rgba(56, 189, 248, 0.18);
          --lg-success: #4ADE80;
          --lg-success-soft: rgba(34, 197, 94, 0.16);
          --lg-danger: #F87171;
          --lg-danger-soft: rgba(248, 113, 113, 0.16);
        }

        @keyframes lg-otp-shake-${uid} {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }

        .lg-otp-shake-${uid} {
          animation: lg-otp-shake-${uid} 340ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        @media (prefers-reduced-motion: reduce) {
          .lg-otp-shake-${uid} {
            animation: none !important;
          }
        }
      `}</style>

      {/* Ambient optical glow behind glass card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[36px] opacity-75 blur-2xl"
        style={{
          background:
            "radial-gradient(65% 55% at 25% 15%, rgba(0, 122, 255, 0.16), transparent 70%), radial-gradient(60% 50% at 80% 85%, rgba(56, 189, 248, 0.14), transparent 70%)",
        }}
      />

      {/* Main Liquid Glass Container */}
      <div
        className="relative overflow-hidden rounded-[28px] p-6 sm:p-8"
        style={{
          backgroundColor: "var(--lg-card-bg)",
          backdropFilter: "blur(28px) saturate(1.8)",
          WebkitBackdropFilter: "blur(28px) saturate(1.8)",
          boxShadow: "var(--lg-card-shadow), 0 0 0 1px var(--lg-card-ring)",
          color: "var(--lg-text)",
        }}
      >
        {/* Specular Glass Rim around Card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px]"
          style={{
            padding: "1.25px",
            background:
              "linear-gradient(165deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.14) 42%, rgba(255,255,255,0.06) 65%, rgba(255,255,255,0.65) 100%)",
            ...MASK_EXCLUDE,
          }}
        />

        {/* Subtle Chromatic Edge Refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] opacity-45"
          style={{
            padding: "1.25px",
            background:
              "linear-gradient(90deg, rgba(56,189,248,0.45) 0%, transparent 25%, transparent 75%, rgba(251,146,60,0.35) 100%)",
            ...MASK_EXCLUDE,
          }}
        />

        {/* Header */}
        <div className="relative flex flex-col items-start">
          <div
            className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-200 ${
              status === "success"
                ? "bg-[var(--lg-success-soft)] text-[var(--lg-success)]"
                : status === "error"
                ? "bg-[var(--lg-danger-soft)] text-[var(--lg-danger)]"
                : "bg-[var(--lg-slot-filled)] text-[var(--lg-accent)]"
            }`}
            style={{
              boxShadow:
                "0 4px 12px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 0 0 1px var(--lg-slot-border)",
            }}
          >
            <ShieldLockIcon />
          </div>

          <h2 className="mt-5 text-xl font-bold tracking-[-0.025em] sm:text-2xl">
            {status === "success" ? "Verification complete" : title}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[var(--lg-text-2)]">
            {subtitle}{" "}
            <span className="font-semibold text-[var(--lg-text)]">{destination}</span>
          </p>
        </div>

        {/* OTP Digit Slots + Gliding Liquid Glass Lens */}
        <div className="relative mt-7">
          <div
            ref={groupRef}
            role="group"
            aria-label="One-time verification code"
            onFocus={() => setIsGroupFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsGroupFocused(false);
              }
            }}
            className={`relative flex items-center justify-between gap-2 sm:gap-2.5 ${
              status === "error" ? `lg-otp-shake-${uid}` : ""
            }`}
          >
            {/* Gliding Liquid Glass Capsule Lens (Crystal clear, zero text blur) */}
            <div
              ref={lensRef}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-0 z-20 rounded-[18px] transition-opacity duration-200 will-change-transform ${
                isGroupFocused && status !== "success" ? "opacity-100" : "opacity-0"
              }`}
              style={{
                backdropFilter: "saturate(1.7) contrast(1.05) brightness(1.04)",
                WebkitBackdropFilter: "saturate(1.7) contrast(1.05) brightness(1.04)",
                background:
                  status === "error"
                    ? "radial-gradient(ellipse at 50% 50%, rgba(220,38,38,0.03) 45%, rgba(220,38,38,0.16) 100%)"
                    : "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.16) 86%, rgba(255,255,255,0.28) 100%)",
                boxShadow:
                  status === "error"
                    ? "0 8px 20px rgba(220,38,38,0.18), 0 0 0 1.5px var(--lg-danger), inset 0 1.5px 2px rgba(255,255,255,0.9)"
                    : [
                        "0 10px 24px -4px rgba(0, 122, 255, 0.22)",
                        "0 4px 10px rgba(0, 0, 0, 0.08)",
                        "0 0 0 1.5px var(--lg-accent)",
                        "inset 0 1.5px 2px rgba(255, 255, 255, 0.96)",
                        "inset 0 -1.5px 2px rgba(255, 255, 255, 0.78)",
                      ].join(", "),
              }}
            >
              {/* Specular Top/Bottom Edge Highlight */}
              <div
                className="absolute inset-0 rounded-[18px]"
                style={{
                  padding: "1.5px",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0.88) 100%)",
                  ...MASK_EXCLUDE,
                }}
              />
              {/* Lateral Chromatic Dispersion */}
              <div
                className="absolute inset-0 rounded-[18px] opacity-65"
                style={{
                  padding: "1.5px",
                  background:
                    "linear-gradient(90deg, rgba(56,189,248,0.6) 0%, transparent 25%, transparent 75%, rgba(251,146,60,0.45) 100%)",
                  ...MASK_EXCLUDE,
                }}
              />
            </div>

            {digits.map((digit, idx) => {
              const isActive = isGroupFocused && focusedIndex === idx && status !== "success";
              const isFilled = Boolean(digit);
              const showSeparator = safeLength === 6 && idx === 2;

              return (
                <React.Fragment key={idx}>
                  <div
                    ref={(el) => {
                      slotRefs.current[idx] = el;
                    }}
                    className="relative flex-1"
                  >
                    <input
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      aria-label={`Digit ${idx + 1} of ${safeLength}`}
                      aria-invalid={status === "error"}
                      disabled={status === "verifying" || status === "success"}
                      maxLength={safeLength}
                      value={digit}
                      onFocus={(e) => {
                        setFocusedIndex(idx);
                        syncLensTarget(idx, false);
                        e.currentTarget.select();
                      }}
                      onChange={(e) => handleChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onPaste={handlePaste}
                      className={`relative z-10 h-14 w-full rounded-[14px] text-center font-mono text-xl font-bold transition-transform duration-150 focus:outline-none disabled:cursor-not-allowed sm:h-[60px] sm:text-2xl ${
                        isActive ? "scale-[1.08]" : "scale-100"
                      }`}
                      style={{
                        fontVariantNumeric: "tabular-nums",
                        backgroundColor:
                          status === "success"
                            ? "var(--lg-success-soft)"
                            : isFilled
                            ? "var(--lg-slot-filled)"
                            : "var(--lg-slot-bg)",
                        color:
                          status === "success"
                            ? "var(--lg-success)"
                            : status === "error"
                            ? "var(--lg-danger)"
                            : isActive
                            ? "var(--lg-accent)"
                            : "var(--lg-text)",
                        boxShadow:
                          status === "success"
                            ? "0 0 0 1px rgba(22, 163, 74, 0.35)"
                            : status === "error"
                            ? "0 0 0 1px var(--lg-danger)"
                            : "var(--lg-slot-shadow), 0 0 0 1px var(--lg-slot-border)",
                      }}
                    />
                  </div>

                  {showSeparator && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--lg-text-3)] opacity-45"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Inline Status Feedback */}
          <div className="mt-3.5 min-h-[20px]" aria-live="polite">
            {status === "error" && errorMessage && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--lg-danger)]">
                <AlertIcon />
                <span>{errorMessage}</span>
              </p>
            )}

            {status === "success" && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--lg-success)]">
                <CheckIcon />
                <span>Code verified. Access granted.</span>
              </p>
            )}

            {status === "idle" && resentNotice && (
              <p className="text-xs font-medium text-[var(--lg-accent)]">
                A new verification code has been sent.
              </p>
            )}
          </div>
        </div>

        {/* Liquid Glass Primary CTA Button */}
        <div className="relative mt-5">
          {status === "success" ? (
            <button
              type="button"
              onClick={handleReset}
              className="relative inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-2xl text-sm font-semibold transition-all duration-150 hover:brightness-105 active:scale-[0.99]"
              style={{
                backgroundColor: "var(--lg-slot-filled)",
                color: "var(--lg-text)",
                boxShadow:
                  "0 4px 12px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 0 0 1px var(--lg-slot-border)",
              }}
            >
              Test another code
            </button>
          ) : (
            <button
              type="button"
              disabled={!isComplete || status === "verifying"}
              aria-busy={status === "verifying"}
              onClick={() => void triggerVerification(fullCode)}
              className="relative inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl px-5 text-sm font-semibold tracking-[-0.01em] text-white transition-all duration-150 hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lg-accent)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10, 132, 255, 0.92) 0%, rgba(0, 102, 230, 0.96) 100%)",
                boxShadow: [
                  "0 10px 24px -6px rgba(0, 122, 255, 0.48)",
                  "0 2px 6px rgba(0, 0, 0, 0.14)",
                  "inset 0 1.5px 1px rgba(255, 255, 255, 0.55)",
                  "inset 0 -1.5px 2px rgba(0, 40, 110, 0.35)",
                ].join(", "),
              }}
            >
              {/* Specular Top Sheen inside Button */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 top-0.5 h-1/2 rounded-t-xl opacity-45"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 100%)",
                }}
              />

              {status === "verifying" ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Verifying code...</span>
                </>
              ) : (
                <span className="relative">Verify code</span>
              )}
            </button>
          )}
        </div>

        {/* Footer Resend Control */}
        <div
          className="relative mt-5 flex items-center justify-between border-t border-[var(--lg-slot-border)] pt-4 text-xs"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          <span className="text-[var(--lg-text-3)]">Didn&apos;t receive a code?</span>
          <button
            type="button"
            disabled={secondsLeft > 0 || status === "verifying"}
            onClick={handleResend}
            className="cursor-pointer font-semibold text-[var(--lg-accent)] transition hover:underline disabled:cursor-not-allowed disabled:text-[var(--lg-text-3)] disabled:no-underline"
          >
            {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code"}
          </button>
        </div>
      </div>
    </div>
  );
}

export const Component = LiquidGlassOtp;
export default LiquidGlassOtp;