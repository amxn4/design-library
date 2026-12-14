"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, type MotionValue, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const LENGTH = 6;

// Box geometry in px — w-12 h-16 at the default 16px root.
const BOX_W = 48;
const BOX_H = 64;
const ROW_GAP = 6;
// The row is always this wide: while typing, six boxes with gaps between
// them; once merged, the same six boxes grown into the gaps until they
// touch. Nothing moves — the boxes stay in their slots and only their shapes
// change — so the width, the label and every digit and letter hold still
// through typing, merging, the result and the reset.
const SLOT = BOX_W + ROW_GAP;
const MAX_ROW_WIDTH = BOX_W * LENGTH + (LENGTH - 1) * ROW_GAP;

// True squircles (continuous corners, iOS-style), as in figma-squircle with
// cornerRadius 18 and smoothing 0.8, but written out with one fixed command
// structure: every corner is always drawn, just scaled to nothing where the
// box is square. Two paths with the same commands interpolate, so CSS can
// morph a box's clip from its own squircle into its piece of the merged pill.
const R = 18;
const P = 24; // how far a corner reaches along each edge
const [A1, A2, A3, B1, A4, A5, A6] = [5.5798, 8.3697, 10.6587, 0.6133, 12.7279, 2.289, 5.0789];
const f = (n: number) => n.toFixed(4);
const corner = (k: number, sx: number, sy: number, vertical: boolean) => {
  // One corner, relative commands, mirrored by sx/sy; `vertical` swaps the axes.
  const pt = (a: number, b: number) => (vertical ? `${f(b * sx * k)} ${f(a * sy * k)}` : `${f(a * sx * k)} ${f(b * sy * k)}`);
  return `c ${pt(A1, 0)} ${pt(A2, 0)} ${pt(A3, B1)} a ${f(R * k)} ${f(R * k)} 0 0 1 ${pt(A4, A4)} c ${pt(B1, A5)} ${pt(B1, A6)} ${pt(B1, A3)}`;
};
/** A box from x0 to x0 + w, corners scaled by k (1 = squircle, 0 = square), in row coordinates. */
const boxPath = (x0: number, w: number, [tl, tr, br, bl]: [number, number, number, number]) =>
  `M ${f(x0 + w - P * tr)} 0 ${corner(tr, 1, 1, false)} L ${f(x0 + w)} ${f(BOX_H - P * br)} ${corner(br, -1, 1, true)} ` +
  `L ${f(x0 + P * bl)} ${BOX_H} ${corner(bl, -1, -1, false)} L ${f(x0)} ${f(P * tl)} ${corner(tl, 1, -1, true)} Z`;
// Box i at merge progress m: 0 is its own squircle in its slot, 1 is its
// piece of the merged pill. Each gap closes on its own clock, the middle one
// first and the outer ones after, so the boxes join one after another from
// the centre out. A closing gap pulls both neighbours half a
// gap toward each other, and their facing corners square off late, once the
// two meet. Ends keep their outer squircle corners.
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const GAP_STAGGER = 0.14;
const gapAt = (j: number, m: number) => {
  const order = Math.abs(j - (LENGTH - 2) / 2); // 0 for the middle gap
  const start = order * GAP_STAGGER;
  return clamp01((m - start) / (1 - GAP_STAGGER * ((LENGTH - 2) / 2)));
};
const boxAt = (i: number, m: number) => {
  const first = i === 0;
  const last = i === LENGTH - 1;
  const left = first ? 0 : gapAt(i - 1, m);
  const right = last ? 0 : gapAt(i, m);
  // Half a pixel past the meeting point, so neighbours overlap instead of
  // leaving an anti-aliased hairline where their edges touch. One solid fill
  // under one group opacity, so the overlap never shows.
  const reach = ROW_GAP / 2 + 0.5;
  const x0 = i * SLOT - (first ? 0 : reach * smooth(left));
  const x1 = i * SLOT + BOX_W + (last ? 0 : reach * smooth(right));
  const kl = first ? 1 : 1 - smooth(clamp01((left - 0.45) / 0.55));
  const kr = last ? 1 : 1 - smooth(clamp01((right - 0.45) / 0.55));
  return boxPath(x0, x1 - x0, [kl, kr, kr, kl]);
};
// Both words are exactly LENGTH letters, one per box.
const PASS_LETTERS = "PASSED".split("");
const FAIL_LETTERS = "FAILED".split("");

const SCRAMBLE_POOL = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*";
const randomChar = () =>
  SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)];

// A beat after the last digit lands, so it's still readable before the
// boxes merge and start decoding.
const LAST_DIGIT_DELAY_MS = 220;
// Scramble tick rate, and how the per-box lock-in cascades left to right —
// box i settles on its real letter at BASE_LOCK_MS + i * LOCK_STAGGER_MS,
// like a classic decode reveal.
const BASE_LOCK_MS = 380;
// Pause once every letter has locked (the pill is already colored by then —
// that happens as soon as the first letter locks) before the shake-on-fail
// fires and the hold-then-reset countdown starts.
const CONFIRM_DELAY_MS = 200;
const ENTRANCE_DURATION = 0.22;

type Phase = "input" | "scramble" | "result";
type Result = "pass" | "fail" | null;

export type OTPInputProps = {
  /** Heading above the boxes. */
  label?: string;
  /** The six-digit code that passes. */
  correctCode?: string;
  /** Milliseconds between scramble frames. */
  scrambleSpeed?: number;
  /** Milliseconds between each letter locking in. */
  lockStagger?: number;
  /** Milliseconds the result holds before the field resets. */
  holdDuration?: number;
};

export function OTPInput({
  label = "Verification Code",
  correctCode: CORRECT_CODE = "123456",
  scrambleSpeed: TICK_MS = 45,
  lockStagger: LOCK_STAGGER_MS = 90,
  holdDuration: HOLD_MS = 1300,
}: OTPInputProps) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [phase, setPhase] = useState<Phase>("input");
  const [result, setResult] = useState<Result>(null);
  const [shake, setShake] = useState(false);
  const [displayChars, setDisplayChars] = useState<string[]>(
    Array(LENGTH).fill(""),
  );

  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const suppressSelectRef = useRef(false);
  const digitsRef = useRef(digits);
  const phaseRef = useRef(phase);
  const pendingRef = useRef<number | undefined>(undefined);
  const tickRef = useRef<number | undefined>(undefined);
  const resultTimerRef = useRef<number | undefined>(undefined);
  const lockedRef = useRef<boolean[]>(Array(LENGTH).fill(false));
  const targetRef = useRef<string[]>(PASS_LETTERS);
  useEffect(() => {
    digitsRef.current = digits;
    phaseRef.current = phase;
  });
  // Clears any pending timers if the page unmounts mid-flight.
  useEffect(
    () => () => {
      clearTimeout(pendingRef.current);
      clearInterval(tickRef.current);
      clearTimeout(resultTimerRef.current);
    },
    [],
  );

  // Merges the boxes, then decodes: every box scrambles until its turn
  // comes, then locks onto its letter of PASSED / FAILED and stays there.
  // The whole pill flashes its color the instant the first letter locks —
  // not just that one box — then holds a beat once the last one locks too.
  const startVerification = (code: string) => {
    targetRef.current = code === CORRECT_CODE ? PASS_LETTERS : FAIL_LETTERS;
    lockedRef.current = Array(LENGTH).fill(false);
    // The last box typed into is still focused (and its text selected) from
    // fillFrom's landing spot — clear that now, before it goes `inert`, so
    // no stray caret or selection outlives the merge into the reset state.
    (document.activeElement as HTMLInputElement | null)?.blur();
    setPhase("scramble");
    setDisplayChars(Array.from({ length: LENGTH }, randomChar));

    // startVerification only ever runs from an event handler or a timeout
    // callback (see fillFrom below), never during render, so this timing
    // read is safe despite the lint rule's conservative render-purity check.
    // eslint-disable-next-line react-hooks/purity
    const start = performance.now();
    tickRef.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      let allLocked = true;
      const next: string[] = [];
      for (let idx = 0; idx < LENGTH; idx++) {
        if (lockedRef.current[idx]) {
          next.push(targetRef.current[idx]);
          continue;
        }
        if (elapsed >= BASE_LOCK_MS + idx * LOCK_STAGGER_MS) {
          lockedRef.current[idx] = true;
          next.push(targetRef.current[idx]);
          // The very first letter locking in is the tell — color the whole
          // pill right then, not just its own box, and well before the rest
          // of the word has finished decoding.
          if (idx === 0) {
            setResult(targetRef.current === PASS_LETTERS ? "pass" : "fail");
          }
          // "FAI" locked in is the tell for a failed code — shake right
          // then, not once the whole word has finished decoding.
          if (idx === 5 && targetRef.current === FAIL_LETTERS) {
            setShake(true);
          }
        } else {
          next.push(randomChar());
          allLocked = false;
        }
      }
      setDisplayChars(next);
      if (allLocked) {
        clearInterval(tickRef.current);
        resultTimerRef.current = window.setTimeout(() => {
          setPhase("result");
        }, CONFIRM_DELAY_MS);
      }
    }, TICK_MS);
  };

  const setDigit = (i: number, value: string) => {
    clearTimeout(pendingRef.current);
    const next = [...digitsRef.current];
    next[i] = value;
    digitsRef.current = next;
    setDigits(next);
  };

  // Fills forward from index i, one char per box, and focuses/selects the
  // box after the last one written — same landing spot as typing by hand,
  // so the blinking caret always ends up somewhere visible. A short delay
  // after the code completes keeps the last digit readable before it's
  // swallowed into the merge.
  const fillFrom = (i: number, value: string) => {
    const chars = value.replace(/\D/g, "").split("");
    if (!chars.length) return;
    clearTimeout(pendingRef.current);
    const next = [...digitsRef.current];
    let idx = i;
    for (const ch of chars) {
      if (idx > LENGTH - 1) break;
      next[idx] = ch;
      idx++;
    }
    digitsRef.current = next;
    setDigits(next);
    const landed = Math.min(idx, LENGTH - 1);
    // Landing on a fresh empty box: selecting it is harmless (nothing to
    // highlight) and useful if it gets typed into next. But once idx runs
    // past the last box, "landed" is really the box we just filled — select
    // would just paint its brand-new digit blue, so skip it there.
    if (idx > LENGTH - 1) suppressSelectRef.current = true;
    inputs.current[landed]?.focus();
    if (phaseRef.current === "input" && next.every(Boolean)) {
      pendingRef.current = window.setTimeout(() => {
        if (phaseRef.current === "input" && digitsRef.current.every(Boolean)) {
          startVerification(digitsRef.current.join(""));
        }
      }, LAST_DIGIT_DELAY_MS);
    }
  };

  const handleChange =
    (i: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.replace(/\D/g, "");
      if (!value) {
        setDigit(i, "");
        return;
      }
      fillFrom(i, value);
    };

  const handleKeyDown =
    (i: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        if (digits[i]) {
          setDigit(i, "");
        } else if (i > 0) {
          setDigit(i - 1, "");
          inputs.current[i - 1]?.focus();
        }
        e.preventDefault();
      } else if (e.key === "ArrowLeft" && i > 0) {
        inputs.current[i - 1]?.focus();
        e.preventDefault();
      } else if (e.key === "ArrowRight" && i < LENGTH - 1) {
        inputs.current[i + 1]?.focus();
        e.preventDefault();
      }
    };

  const handlePaste =
    (i: number) => (e: React.ClipboardEvent<HTMLInputElement>) => {
      const value = e.clipboardData.getData("text").replace(/\D/g, "");
      if (!value) return;
      e.preventDefault();
      fillFrom(i, value);
    };

  // Global capture: digits type into the code even when no box is focused —
  // e.g. the user starts typing right after the liquid menu closes. A box
  // is still focused first, so the caret keeps blinking somewhere. Only
  // live while a code is actually being entered.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== "input") return;
      if (inputs.current.includes(document.activeElement as HTMLInputElement))
        return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;

      if (/^[0-9]$/.test(e.key)) {
        const firstEmpty = digitsRef.current.findIndex((d) => !d);
        fillFrom(firstEmpty === -1 ? LENGTH - 1 : firstEmpty, e.key);
        e.preventDefault();
      } else if (e.key === "Backspace") {
        let lastFilled = -1;
        for (let j = LENGTH - 1; j >= 0; j--) {
          if (digitsRef.current[j]) {
            lastFilled = j;
            break;
          }
        }
        if (lastFilled !== -1) {
          setDigit(lastFilled, "");
          inputs.current[lastFilled]?.focus();
        }
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hold the result on screen, then clear the code and go back to input.
  useEffect(() => {
    if (phase !== "result") return;
    const reset = window.setTimeout(() => {
      const empty = Array(LENGTH).fill("");
      digitsRef.current = empty;
      setDigits(empty);
      setResult(null);
      setShake(false);
      setPhase("input");
      // The box is still `inert` in the DOM until this state commits, so
      // focusing has to wait a frame or the browser silently drops it.
      requestAnimationFrame(() => inputs.current[0]?.focus());
    }, HOLD_MS);
    return () => clearTimeout(reset);
  }, [phase]);

  const merged = phase !== "input";

  // Merge progress, 0 = six boxes, 1 = one pill. Splitting on reset plays it back.
  const mergeMV = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const c = animate(mergeMV, merged ? 1 : 0, reduceMotion ? { duration: 0 } : { duration: 0.62, ease: [0.4, 0, 0.3, 1] });
    return () => c.stop();
  }, [merged, mergeMV, reduceMotion]);

  return (
      <div className="flex flex-col items-start gap-2 relative" style={{ width: MAX_ROW_WIDTH }}>
        <h4 className="text-lg font-medium tracking-tight text-zinc-600 dark:text-zinc-300">{label}</h4>
        <motion.div
          className="relative flex items-center"
          style={{ width: MAX_ROW_WIDTH, height: BOX_H, gap: ROW_GAP }}
          animate={shake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          <MergeFills m={mergeMV} result={result} />
          {digits.map((digit, i) => {
            const isLast = i === LENGTH - 1;
            return (
              <div key={i} className="relative h-16 w-12 shrink-0">
                <input
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  inert={merged}
                  tabIndex={merged ? -1 : 0}
                  onChange={handleChange(i)}
                  onKeyDown={handleKeyDown(i)}
                  onPaste={handlePaste(i)}
                  onFocus={(e) => {
                    if (suppressSelectRef.current) {
                      suppressSelectRef.current = false;
                      return;
                    }
                    e.target.select();
                  }}
                  className={`w-full h-full text-center font-mono text-2xl bg-transparent outline-none text-transparent ${
                    // The last box keeps focus after being typed into (nowhere
                    // left to advance to), so its caret would otherwise sit
                    // there blinking next to the digit for the whole delay
                    // before the merge. Caret stays while it's empty, though.
                    isLast && digit
                      ? "caret-transparent"
                      : "caret-neutral-800 dark:caret-neutral-200"
                  }`}
                />
                {/* The real digit is drawn here instead, so it can slide in from
                  below on entry and slide out above on delete; the input's own
                  text stays invisible but keeps the native caret. */}
                <AnimatePresence initial={false}>
                  {phase === "input" && digit && (
                    <motion.span
                      key={digit}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-2xl"
                    >
                      {digit}
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* Scrambles, then locks onto its own letter of PASSED / FAILED
                  — the scramble IS the reveal, nothing fades in after it. */}
                <AnimatePresence initial={false}>
                  {merged && (
                    <motion.span
                      key="merged-display"
                      initial={{ opacity: 0, filter: "blur(6px)", scale: 0.85 }}
                      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                      exit={{ opacity: 0, filter: "blur(6px)", scale: 0.85 }}
                      transition={{
                        duration: ENTRANCE_DURATION,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className={`pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-2xl font-medium transition-colors duration-200 ${
                        result
                          ? result === "pass"
                            ? "text-green-700 dark:text-green-400"
                            : "text-red-700 dark:text-red-400"
                          : "text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {displayChars[i]}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </div>
  );
}

/**
 * The boxes' fills, drawn in SVG under the crisp digits: one sharp squircle
 * path per box whose geometry follows the merge progress, so the gaps close
 * edge to edge and the facing corners square off into one pill. Colour and
 * translucency sit on the wrapper group, so touching boxes never double up.
 */
function MergeFills({ m, result }: { m: MotionValue<number>; result: Result }) {
  const tone = result
    ? result === "pass"
      ? "text-green-100 opacity-100 dark:text-green-900 dark:opacity-40"
      : "text-red-100 opacity-100 dark:text-red-900 dark:opacity-40"
    : "text-neutral-200 opacity-50 dark:text-neutral-700 dark:opacity-50";
  return (
    <svg aria-hidden width={MAX_ROW_WIDTH} height={BOX_H} className="pointer-events-none absolute left-0 top-0 overflow-visible">
      <g className={`transition-[color,opacity] duration-300 ease-out ${tone}`} fill="currentColor">
        {Array.from({ length: LENGTH }, (_, i) => (
          <FillPath key={i} i={i} m={m} />
        ))}
      </g>
    </svg>
  );
}

function FillPath({ i, m }: { i: number; m: MotionValue<number> }) {
  const d = useTransform(m, (v) => boxAt(i, v));
  return <motion.path d={d} />;
}
