export { OtpInput } from "./otp-input";
export type { OtpInputProps } from "./otp-input";
export { OtpAutofill } from "./otp-autofill";
export type { OtpAutofillProps } from "./otp-autofill";
export { OtpLine } from "./otp-line";
export type { OtpLineProps } from "./otp-line";
export { default as OtpCode } from "./otp-code";
export type { OtpCodeProps } from "./otp-code";
"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useSound } from "@/lib/ui-sounds";

const DEFAULT_CODE = "482913";
const LEN = 6;
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]";

type Fly = { i: number; d: string; from: [number, number]; to: [number, number] };
type Phase = "idle" | "banner" | "flying" | "checking" | "merge" | "done" | "error";

export interface OtpAutofillProps {
  /** The six digit code the pretend text message carries, and the only code that verifies. Anything else is treated as "482913". */
  code?: string;
  /** Plays the whole story by itself (message arrives, Fill, verify, start over) until someone interacts. Never runs under reduced motion and pauses off screen or in a hidden tab. */
  autoplay?: boolean;
  /** Called once a code verifies. */
  onVerified?: (code: string) => void;
  /** Called when "Resend code" is pressed. */
  onResend?: () => void;
  /** Extra classes for the card. */
  className?: string;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
}

const subscribeVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};
const getVisible = () => document.visibilityState === "visible";
const getServerVisible = () => true;

/** True while an autoplay loop may run: enabled, motion allowed, tab visible and the element on screen. */
function useAutoplayGate(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const reduce = useReducedMotion() ?? false;
  const tabVisible = useSyncExternalStore(subscribeVisibility, getVisible, getServerVisible);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, ref]);
  return enabled && !reduce && tabVisible && inView;
}

/**
 * A one-time-code field that fills itself the way phones do. The text message
 * drops in at the top; tap Fill and each digit lifts out of the message and
 * flies into its box. The boxes ripple while the code is checked, then slide
 * together into a single Verified pill. Typing or pasting works as normal, and
 * a wrong code shakes and clears.
 */
export function OtpAutofill({ code: codeProp = DEFAULT_CODE, autoplay = false, onVerified, onResend, className = "", enableSound = true }: OtpAutofillProps) {
  const play = useSound(enableSound);
  const CODE = /^\d{6}$/.test(codeProp) ? codeProp : DEFAULT_CODE;
  const reduce = useReducedMotion() ?? false;
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [flies, setFlies] = useState<Fly[]>([]);
  const [mergeX, setMergeX] = useState<number[]>([]);
  const [focused, setFocused] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const rowBox = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const digitRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const row = useAnimationControls();
  const touched = useRef(false);
  // true while the current run was started by the visitor (typing or pressing Fill); the autoplay demo keeps it false
  const loud = useRef(false);
  const timers = useRef<number[]>([]);
  const onVerifiedRef = useRef(onVerified);
  const running = useAutoplayGate(card, autoplay);

  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const pending = timers;
    return () => pending.current.forEach(clearTimeout);
  }, []);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setValue("");
    setFlies([]);
    setPhase("idle");
  }, []);

  const check = useCallback(
    (entered: string) => {
      setPhase("checking");
      later(() => {
        if (entered === CODE) {
          // measure how far each box has to slide to meet in the middle
          const mid = rowBox.current ? rowBox.current.getBoundingClientRect() : null;
          if (mid) {
            const cx = mid.left + mid.width / 2;
            setMergeX(
              boxRefs.current.map((el) => {
                if (!el) return 0;
                const r = el.getBoundingClientRect();
                return cx - (r.left + r.width / 2);
              }),
            );
          }
          if (loud.current) play("success");
          else play.auto("success");
          setPhase("merge");
          later(() => {
            setPhase("done");
            onVerifiedRef.current?.(entered);
          }, 380);
        } else {
          if (loud.current) play("error");
          else play.auto("error");
          setPhase("error");
          if (!reduce) void row.start({ x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.45 } });
          later(() => {
            setValue("");
            setPhase("idle");
          }, 700);
        }
      }, 900);
    },
    [CODE, later, play, reduce, row],
  );

  // the message arrives a moment after the screen opens
  useEffect(() => {
    if (phase !== "idle" || value) return;
    const t = window.setTimeout(() => setPhase((p) => (p === "idle" ? "banner" : p)), 900);
    return () => clearTimeout(t);
  }, [phase, value]);

  const fill = useCallback((byUser = false) => {
    loud.current = byUser;
    if (reduce) {
      // no flight under reduced motion: the digits simply arrive
      setValue(CODE);
      check(CODE);
      return;
    }
    const cardEl = card.current;
    if (!cardEl) return;
    const c = cardEl.getBoundingClientRect();
    const at = (el: Element | null): [number, number] => {
      if (!el) return [c.width / 2, c.height / 2];
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top];
    };
    setFlies([...CODE].map((d, i) => ({ i, d, from: at(digitRefs.current[i]), to: at(boxRefs.current[i]) })));
    setPhase("flying");
  }, [CODE, check, reduce]);

  const landed = (i: number) => {
    if (loud.current) play("tick", 0.4);
    setValue(CODE.slice(0, i + 1));
    if (i === CODE.length - 1) {
      setFlies([]);
      check(CODE);
    }
  };

  // demo loop: message arrives, fills, verifies, starts over
  useEffect(() => {
    if (!running || touched.current) return;
    if (phase === "banner") {
      const t = window.setTimeout(() => {
        if (touched.current) return;
        play.auto("tap");
        fill(false);
      }, 1300);
      return () => clearTimeout(t);
    }
    if (phase === "done") {
      const t = window.setTimeout(() => {
        if (!touched.current) reset();
      }, 2600);
      return () => clearTimeout(t);
    }
  }, [phase, running, fill, reset, play]);

  const onType = (v: string) => {
    touched.current = true;
    if (phase === "checking" || phase === "done" || phase === "flying" || phase === "merge") return;
    const clean = v.replace(/\D/g, "").slice(0, LEN);
    loud.current = true;
    if (clean.length > value.length) play("tick", 0.45);
    setValue(clean);
    if (phase === "error") setPhase("idle");
    if (clean.length === LEN) check(clean);
  };
  const done = phase === "done";
  const active = Math.min(value.length, LEN - 1);
  const bannerUp = phase === "banner" || phase === "flying";
  const quick = reduce ? { duration: 0.01 } : null;

  return (
    <div
      ref={card}
      onPointerDown={() => {
        touched.current = true;
      }}
      className={`relative w-[380px] max-w-full overflow-hidden rounded-[28px] bg-white px-6 pb-7 pt-6 text-[#1d1d1f] shadow-[0_0_0_1px_rgba(0,0,0,.05),0_24px_50px_-30px_rgba(0,0,0,.35)] max-[360px]:px-4 dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_24px_50px_-30px_rgba(0,0,0,.9)] ${className}`}
    >
      {/* the incoming text message */}
      <AnimatePresence>
        {bannerUp && (
          <motion.div
            role="group"
            aria-label="New text message"
            className="absolute inset-x-3 top-3 z-10 flex items-start gap-3 rounded-[18px] bg-white/80 p-3 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35),0_0_0_1px_rgba(0,0,0,.06)] backdrop-blur-xl dark:bg-[#2c2c2e]/85 dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,.8),0_0_0_1px_rgba(255,255,255,.1)]"
            initial={{ y: -90, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -90, opacity: 0, transition: { duration: reduce ? 0.01 : 0.3, ease: [0.4, 0, 1, 1] } }}
            transition={quick ?? { type: "spring", stiffness: 380, damping: 30 }}
          >
            <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-[9px] bg-gradient-to-b from-[#5ef08a] to-[#22c55e]" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.6 3.4 6.1L4.5 21l4.2-2.2c1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8.1S17.5 3 12 3z" /></svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex justify-between text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Messages</span>now
              </span>
              <span className="mt-0.5 block text-[13px] leading-[1.35] text-[#1d1d1f] dark:text-[#f5f5f7]">
                Your Nexus code is{" "}
                <span className="font-semibold tabular-nums">
                  {[...CODE].map((d, i) => (
                    <span
                      key={i}
                      ref={(el) => {
                        digitRefs.current[i] = el;
                      }}
                      style={{ opacity: phase === "flying" && flies.some((f) => f.i === i) ? 0.25 : 1 }}
                      className="transition-opacity"
                    >
                      {d}
                    </span>
                  ))}
                </span>
                . Don&apos;t share it.
              </span>
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                touched.current = true;
                play("tap");
                fill(true);
              }}
              disabled={phase === "flying"}
              className={`mt-1 h-8 flex-none rounded-full bg-[#0071e3] px-3.5 text-[13px] font-semibold text-white dark:bg-[#0a84ff] ${FOCUS}`}
            >
              Fill
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* sits where the message will land; steps aside when it arrives */}
      <motion.div
        className="absolute left-1/2 top-7 -ml-6 flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#f5f5f7] text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#f5f5f7]"
        animate={{ opacity: bannerUp ? 0 : 1, scale: bannerUp ? 0.8 : 1 }}
        transition={quick ?? undefined}
        aria-hidden="true"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
      </motion.div>
      <div className="mt-[86px] text-center">
        <h3 className="m-0 text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">Check your messages</h3>
        <p className="m-0 mt-1.5 text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">Enter the code we sent to •• ••• 4821</p>
      </div>

      <div ref={rowBox} className="relative mt-6 flex h-[60px] justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {!done ? (
            <motion.div
              key="boxes"
              animate={row}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: reduce ? 0.01 : 0.2 } }}
              className="relative flex w-full max-w-[316px] items-center gap-2"
              onClick={() => input.current?.focus()}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const d = value[i];
                const isActive = focused && i === active && phase !== "checking";
                const err = phase === "error";
                const merging = phase === "merge";
                const surface = err ? "bg-[#fff1f0] dark:bg-[#3a1f1e]" : "bg-[#f5f5f7] dark:bg-[#2c2c2e]";
                const ring = err
                  ? "shadow-[0_0_0_1.5px_#ff3b30] dark:shadow-[0_0_0_1.5px_#ff453a]"
                  : isActive
                    ? "shadow-[0_0_0_2px_#0071e3] dark:shadow-[0_0_0_2px_#0a84ff]"
                    : d
                      ? "shadow-[0_0_0_1px_rgba(0,0,0,.1)] dark:shadow-[0_0_0_1px_rgba(255,255,255,.16)]"
                      : "shadow-[0_0_0_1px_rgba(0,0,0,0)]";
                return (
                  <motion.div
                    key={i}
                    ref={(el) => {
                      boxRefs.current[i] = el;
                    }}
                    className={`relative flex h-[56px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-[14px] text-[26px] font-semibold tabular-nums transition-[background-color,box-shadow] duration-200 ${surface} ${ring} ${i === 3 ? "ml-3" : ""}`}
                    animate={{
                      y: phase === "checking" && !reduce ? [0, -5, 0] : 0,
                      // slide in toward the middle before turning into the pill
                      x: merging && !reduce ? (mergeX[i] ?? 0) : 0,
                      scale: merging && !reduce ? 0.7 : 1,
                      opacity: merging ? 0 : 1,
                    }}
                    transition={
                      reduce
                        ? { duration: 0.01 }
                        : phase === "checking"
                          ? { y: { duration: 0.5, repeat: Infinity, delay: i * 0.08, ease: "easeInOut" } }
                          : merging
                            ? { duration: 0.36, ease: [0.5, 0, 0.2, 1] }
                            : { duration: 0.2 }
                    }
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {d && (
                        <motion.span
                          key={d + i}
                          className={err ? "text-[#ff3b30] dark:text-[#ff453a]" : "text-[#1d1d1f] dark:text-[#f5f5f7]"}
                          initial={{ scale: 0.4, opacity: 0, y: 6 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 14, transition: { duration: 0.15, delay: (5 - i) * 0.03 } }}
                          transition={quick ?? { type: "spring", stiffness: 600, damping: 26 }}
                        >
                          {d}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {isActive && !d && (
                      <motion.span
                        className="absolute h-7 w-[2px] rounded-full bg-[#0071e3] dark:bg-[#0a84ff]"
                        animate={{ opacity: reduce ? 1 : [1, 1, 0, 0] }}
                        transition={reduce ? { duration: 0 } : { duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                      />
                    )}
                  </motion.div>
                );
              })}
              <GroupDash />
            </motion.div>
          ) : (
            <motion.div
              key="ok"
              className="flex h-[56px] items-center gap-2 rounded-full bg-[#e9f9ee] px-6 text-[17px] font-semibold text-[#1a7f37] dark:bg-[#30d158]/15 dark:text-[#30d158]"
              initial={{ scaleX: 0.35, scaleY: 0.8, opacity: 0 }}
              animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
              transition={quick ?? { type: "spring", stiffness: 380, damping: 22 }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" className="fill-[#34c759] dark:fill-[#30d158]" />
                <motion.path
                  d="M7 12.5l3.2 3.2L17 9"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="dark:stroke-[#1c1c1e]"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: reduce ? 0 : 0.25, duration: reduce ? 0.01 : 0.35 }}
                />
              </svg>
              <motion.span initial={{ opacity: 0, x: reduce ? 0 : -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduce ? 0 : 0.2, duration: reduce ? 0.01 : undefined }}>
                Verified
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
        <input
          ref={input}
          value={value}
          onChange={(e) => onType(e.target.value)}
          onFocus={() => {
            touched.current = true;
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="One-time code, 6 digits"
          aria-invalid={phase === "error"}
          maxLength={LEN}
          disabled={done}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {phase === "checking" || phase === "merge" ? "Checking the code" : phase === "error" ? "That code did not match. Try again." : done ? "Code verified" : ""}
      </span>
      <div className="mt-5 flex h-5 justify-center text-[13px]">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "checking" || phase === "merge" ? (
            <motion.span key="c" className="text-[#6e6e73] dark:text-[#a1a1a6]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Checking…
            </motion.span>
          ) : phase === "error" ? (
            <motion.span key="e" className="text-[#ff3b30] dark:text-[#ff453a]" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              That code didn&apos;t match. Try again.
            </motion.span>
          ) : done ? (
            <motion.button
              key="r"
              type="button"
              onClick={() => {
                touched.current = true;
                reset();
              }}
              className={`rounded font-medium text-[#0071e3] hover:underline dark:text-[#0a84ff] ${FOCUS}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.4 } }}
              exit={{ opacity: 0 }}
            >
              Start over
            </motion.button>
          ) : (
            <motion.button
              key="s"
              type="button"
              onClick={() => {
                touched.current = true;
                reset();
                onResend?.();
              }}
              className={`rounded font-medium text-[#0071e3] hover:underline dark:text-[#0a84ff] ${FOCUS}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Resend code
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* digits in flight from the message to the boxes */}
      {flies.map((f) => (
        <motion.span
          key={f.i}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 flex h-5 w-5 items-center justify-center text-[13px] font-semibold tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]"
          initial={{ x: f.from[0] - 10, y: f.from[1] - 10, scale: 1 }}
          animate={{
            x: [f.from[0] - 10, (f.from[0] + f.to[0]) / 2 - 10, f.to[0] - 10],
            y: [f.from[1] - 10, Math.min(f.from[1], f.to[1]) - 10 + 40, f.to[1] - 10],
            scale: [1, 1.6, 2],
          }}
          transition={{ duration: 0.55, delay: f.i * 0.08, ease: [0.3, 0, 0.2, 1] }}
          onAnimationComplete={() => landed(f.i)}
        >
          {f.d}
        </motion.span>
      ))}
    </div>
  );
}

// a quiet divider between the two groups of three
function GroupDash() {
  return <span className="pointer-events-none absolute left-1/2 top-1/2 -ml-1 h-[2px] w-2 -translate-y-1/2 rounded-full bg-[#d2d2d7] dark:bg-[#48484a]" />;
}
"use client";

/* eslint-disable react-hooks/immutability -- these rules assume code runs while rendering; here refs, timers and setState are used in handlers, effects and animation frames, and the animation state lives in refs on purpose */

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useAutoplaySoundAllowed, useSoundsEnabled } from "@/lib/ui-sounds";

export type OtpCodeProps = {
  length?: number;
  /** where the code went, shown masked */
  destination?: string;
  /** check a code; resolve true when it is right */
  verify?: (code: string) => boolean | Promise<boolean>;
  onVerified?: (code: string) => void;
  /** seconds before a new code can be sent */
  resendAfter?: number;
  /** Soft synthesised sounds as you use it. They also follow the site-wide sound switch. */
  enableSound?: boolean;
  /** 0 to 1 */
  volume?: number;
  autoplay?: boolean;
  className?: string;
};

// ───────────── sound: small synthesised notes, no audio files. The browser keeps it silent until the visitor has
// clicked or pressed a key somewhere on the page, so autoplay only makes sound once someone is using the page. ─────────────

type Engine = { ctx: AudioContext; noise: AudioBuffer };
const ENGINE_KEY = "__uiSoundEngine";
const engine = () => (globalThis as unknown as Record<string, Engine | undefined>)[ENGINE_KEY] ?? null;
function unlockAudio(by?: Event) {
  // a demo playing by itself has no say: the audio device is opened by the first real touch or key press
  if (!by && typeof navigator !== "undefined" && navigator.userActivation?.hasBeenActive === false) return;
  const g = globalThis as unknown as Record<string, Engine | undefined>;
  const e = g[ENGINE_KEY];
  if (e) {
    if (e.ctx.state === "suspended") void e.ctx.resume();
    return;
  }
  const AC =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  g[ENGINE_KEY] = { ctx, noise };
}

type NoteOpts = {
  at?: number;
  dur?: number;
  gain?: number;
  type?: OscillatorType;
  glide?: number;
  bell?: number;
};
type Sound = {
  /** a soft glassy note: a sine with a faint bell partial above it */
  note: (freq: number, o?: NoteOpts) => void;
  /** air moving: filtered noise swept from one pitch to another */
  whoosh: (from: number, to: number, o?: { at?: number; dur?: number; gain?: number }) => void;
  /** a tiny dry click */
  tick: (o?: { at?: number; freq?: number; gain?: number }) => void;
};

function useSound(enabled: boolean, volume: number, allow: () => boolean = () => true): Sound {
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener("pointerdown", unlockAudio, true);
    window.addEventListener("keydown", unlockAudio, true);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio, true);
      window.removeEventListener("keydown", unlockAudio, true);
    };
  }, [enabled]);
  const on = useRef(enabled);
  const vol = useRef(Math.max(0, Math.min(1, volume)));
  const allowRef = useRef(allow);
  useEffect(() => {
    on.current = enabled;
    vol.current = Math.max(0, Math.min(1, volume));
    allowRef.current = allow;
  });
  return useMemo(() => {
    const live = () => {
      const e = engine();
      return e && on.current && allowRef.current() && vol.current > 0 && e.ctx.state === "running" ? e : null;
    };
    const env = (ctx: AudioContext, t: number, peak: number, attack: number, dur: number) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      return g;
    };
    return {
      note(freq, o = {}) {
        const e = live();
        if (!e) return;
        const { ctx } = e;
        const t = ctx.currentTime + 0.01 + (o.at ?? 0);
        const dur = o.dur ?? 0.3;
        const peak = (o.gain ?? 0.14) * vol.current;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 7000;
        lp.connect(ctx.destination);
        const g = env(ctx, t, peak, 0.006, dur);
        g.connect(lp);
        const a = ctx.createOscillator();
        a.type = o.type ?? "sine";
        a.frequency.setValueAtTime(freq, t);
        if (o.glide) a.frequency.exponentialRampToValueAtTime(o.glide, t + dur * 0.6);
        a.connect(g);
        a.start(t);
        a.stop(t + dur + 0.05);
        const bell = o.bell ?? 0.25;
        if (bell > 0) {
          const g2 = env(ctx, t, peak * bell, 0.003, dur * 0.4);
          g2.connect(lp);
          const b = ctx.createOscillator();
          b.frequency.setValueAtTime(freq * 2.76, t);
          if (o.glide) b.frequency.exponentialRampToValueAtTime(o.glide * 2.76, t + dur * 0.6);
          b.connect(g2);
          b.start(t);
          b.stop(t + dur * 0.4 + 0.05);
        }
      },
      whoosh(from, to, o = {}) {
        const e = live();
        if (!e) return;
        const { ctx, noise } = e;
        const t = ctx.currentTime + 0.01 + (o.at ?? 0);
        const dur = Math.min(0.95, o.dur ?? 0.4);
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 1.1;
        bp.frequency.setValueAtTime(from, t);
        bp.frequency.exponentialRampToValueAtTime(to, t + dur);
        const g = ctx.createGain();
        const peak = (o.gain ?? 0.08) * vol.current;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + dur * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(bp).connect(g).connect(ctx.destination);
        src.start(t, Math.random() * 0.3);
        src.stop(t + dur + 0.05);
      },
      tick(o = {}) {
        const e = live();
        if (!e) return;
        const { ctx, noise } = e;
        const t = ctx.currentTime + 0.005 + (o.at ?? 0);
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = o.freq ?? 3200;
        bp.Q.value = 4;
        const g = env(ctx, t, (o.gain ?? 0.09) * vol.current, 0.001, 0.03);
        src.connect(bp).connect(g).connect(ctx.destination);
        src.start(t, Math.random() * 0.5);
        src.stop(t + 0.05);
      },
    } satisfies Sound;
  }, []);
}

const I = {
  lock: "M216 40H40a16 16 0 0 0-16 16v128a16 16 0 0 0 16 16h60.43l13.68 23.94a16 16 0 0 0 27.78 0L155.57 200H216a16 16 0 0 0 16-16V56a16 16 0 0 0-16-16M84 132a12 12 0 1 1 12-12a12 12 0 0 1-12 12m44 0a12 12 0 1 1 12-12a12 12 0 0 1-12 12m44 0a12 12 0 1 1 12-12a12 12 0 0 1-12 12",
  check: "m232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183L215.51 63.51a12 12 0 0 1 17 17Z",
};
const Ico = ({ d, size }: { d: string; size: number }) => (
  <svg viewBox="0 0 256 256" width={size} height={size} style={{ display: "block" }} aria-hidden="true">
    <path fill="currentColor" d={d} />
  </svg>
);

const DEMO = "246810";
type State = "typing" | "checking" | "wrong" | "right";

/**
 * A one-time code field with no confirm button. Each digit rolls up into its box with a little overshoot and the
 * caret glows in the next one; paste or autofill fills them in a ripple. On the last digit the boxes slide together
 * into one bar and a sheen runs across while it checks: a right code turns the bar green with a tick, a wrong one
 * shakes the bar apart again and the digits drop out so you can try once more. Uses one real input, so autofill
 * from a text message and screen readers work.
 */
export default function OtpCode({
  length = 6,
  destination = "+44 •••• ••2048",
  verify = (c) => new Promise((r) => setTimeout(() => r(c === DEMO), 900)),
  onVerified,
  resendAfter = 30,
  enableSound = true,
  volume = 0.6,
  autoplay = false,
  className = "",
}: OtpCodeProps) {
  const reduce = useReducedMotion() ?? false;
  const [siteSound] = useSoundsEnabled();
  // a demo playing by itself only makes sound where the page allows it (see AutoplaySound)
  const autoplaySoundOk = useAutoplaySoundAllowed();
  const autoplayOk = useRef(autoplaySoundOk);
  useEffect(() => {
    autoplayOk.current = autoplaySoundOk;
  }, [autoplaySoundOk]);
  const sfx = useSound(enableSound && siteSound, volume, () => touched.current || autoplayOk.current);
  const uid = useId().replace(/:/g, "");
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [state, setStateS] = useState<State>("typing");
  const stateRef = useRef<State>("typing");
  const setState = (s: State) => {
    stateRef.current = s;
    setStateS(s);
  };
  const [focused, setFocused] = useState(false);
  const [left, setLeft] = useState(resendAfter);
  const shake = useAnimationControls();
  const touched = useRef(false);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const check = async (c: string) => {
    setState("checking");
    sfx.whoosh(600, 1800, { dur: 0.35, gain: 0.03 });
    const ok = await verify(c);
    if (ok) {
      setState("right");
      sfx.note(659, { dur: 0.25, gain: 0.06, bell: 0.5 });
      sfx.note(988, { at: 0.1, dur: 0.6, gain: 0.06, bell: 0.6 });
      onVerified?.(c);
    } else {
      setState("wrong");
      sfx.note(220, { dur: 0.25, gain: 0.06, type: "triangle" });
      sfx.note(185, { at: 0.12, dur: 0.3, gain: 0.05, type: "triangle" });
      if (!reduce)
        await shake.start({
          x: [0, -12, 11, -8, 6, -3, 0],
          transition: { duration: 0.5 },
        });
      await new Promise((r) => setTimeout(r, 450));
      setCode("");
      setState("typing");
      input.current?.focus();
    }
  };

  const change = (raw: string) => {
    if (stateRef.current !== "typing") return;
    const v = raw.replace(/\D/g, "").slice(0, length);
    if (v.length > code.length) sfx.tick({ freq: 1500 + v.length * 160, gain: 0.04 });
    setCode(v);
    if (v.length === length) void check(v);
  };

  // autoplay: a wrong guess, then the right one
  useEffect(() => {
    if (!autoplay || reduce) return;
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const type = async (s: string) => {
      for (let i = 1; i <= s.length; i++) {
        if (!alive || touched.current) return false;
        if (stateRef.current !== "typing") return false;
        setCode(s.slice(0, i));
        sfx.tick({ freq: 1500 + i * 160, gain: 0.04 });
        await wait(170 + Math.random() * 140);
      }
      return true;
    };
    const run = async () => {
      await wait(900);
      while (alive && !touched.current) {
        if (!(await type("135790"))) return;
        await check("135790");
        await wait(900);
        if (!(await type(DEMO))) return;
        await check(DEMO);
        await wait(2400);
        if (!alive || touched.current) return;
        setCode("");
        setState("typing");
        await wait(800);
      }
    };
    void run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, reduce]);

  const merged = state === "checking" || state === "right";
  const digits = useMemo(() => Array.from({ length }, (_, i) => code[i] ?? ""), [code, length]);
  const BW = 50;
  const GAP = 10;
  const total = length * BW + (length - 1) * GAP;

  return (
    <div
      className={`relative w-full rounded-[24px] bg-[#f5f5f7] dark:bg-[#000000] ${className}`}
      style={{
        padding: "44px 16px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        placeItems: "center",
      }}
    >
      <div
        style={{
          width: "min(100%, 420px)",
          background: "light-dark(#fff, #1c1c1e)",
          borderRadius: 26,
          padding: "28px clamp(16px, 5vw, 32px) 24px",
          boxShadow: "0 0 0 1px light-dark(rgba(0,0,0,0.05), rgba(255,255,255,0.08)), 0 24px 50px -30px light-dark(rgba(0,0,0,0.35), rgba(0,0,0,0.7))",
          textAlign: "center",
        }}
      >
        <motion.div
          animate={
            state === "right"
              ? { background: "light-dark(#e8f8ed, #2c2c2e)", color: "light-dark(#1a8f3e, #4fdf7b)" }
              : { background: "light-dark(#f0f4ff, #2c2c2e)", color: "light-dark(#0071e3, #5cadff)" }
          }
          style={{
            width: 52,
            height: 52,
            borderRadius: 18,
            display: "grid",
            placeItems: "center",
            margin: "0 auto 14px",
          }}
        >
          <Ico d={state === "right" ? I.check : I.lock} size={24} />
        </motion.div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "light-dark(#1d1d1f, #f5f5f7)",
          }}
        >
          {state === "right" ? "You're in" : "Check your phone"}
        </div>
        <p
          style={{
            margin: "6px 0 22px",
            fontSize: 14,
            color: "light-dark(#6e6e73, #a1a1a6)",
            lineHeight: 1.45,
          }}
        >
          Enter the {length}-digit code we sent to{" "}
          <span style={{ color: "light-dark(#1d1d1f, #f5f5f7)", fontWeight: 500, whiteSpace: "nowrap" }}>{destination}</span>
        </p>
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: total,
            margin: "0 auto",
            aspectRatio: `${total} / 60`,
          }}
          onClick={() => input.current?.focus()}
        >
          <input
            ref={input}
            id={`otp-${uid}`}
            value={code}
            onChange={(e) => {
              touched.current = true;
              change(e.target.value);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={length}
            aria-label={`${length}-digit code`}
            aria-invalid={state === "wrong"}
            disabled={state === "checking" || state === "right"}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              width: "100%",
              height: "100%",
              fontSize: 16,
              cursor: "text",
              zIndex: 2,
              caretColor: "transparent",
            }}
          />
          <motion.div animate={shake} style={{ position: "absolute", inset: 0 }}>
            {/* the bar the boxes become */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: merged ? 1 : 0, scaleX: merged ? 1 : 0.94 }}
              transition={{ duration: 0.3 }}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 16,
                background: state === "right" ? "linear-gradient(180deg,#3fd56b,#24b84e)" : "light-dark(#f2f2f5, #2c2c2e)",
                boxShadow: state === "right" ? "0 12px 26px -14px #24b84e" : "inset 0 0 0 1.5px #d7d7de",
                overflow: "hidden",
                transition: "background 0.35s, box-shadow 0.35s",
              }}
            >
              {state === "checking" && !reduce && (
                <motion.span
                  initial={{ x: "-120%" }}
                  animate={{ x: "220%" }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    width: "45%",
                    background: "linear-gradient(100deg, transparent, light-dark(rgba(255,255,255,0.9), rgba(44,44,46,0.9)), transparent)",
                  }}
                />
              )}
              <AnimatePresence>
                {state === "right" && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 18,
                      delay: 0.1,
                    }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      color: "#fff",
                      fontSize: 17,
                      fontWeight: 600,
                    }}
                  >
                    <Ico d={I.check} size={18} /> Verified
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
            {digits.map((dg, i) => {
              const at = code.length === i && focused && state === "typing";
              const filled = !!dg;
              const pct = (i * (BW + GAP)) / total;
              const mid = 0.5 - BW / 2 / total;
              return (
                <motion.div
                  key={i}
                  aria-hidden="true"
                  initial={false}
                  animate={
                    merged
                      ? {
                          left: `${(mid + (pct - mid) * 0.82) * 100}%`,
                          opacity: state === "right" ? 0 : 1,
                          scale: 0.92,
                        }
                      : { left: `${pct * 100}%`, opacity: 1, scale: 1 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 30,
                    delay: merged ? Math.abs(i - (length - 1) / 2) * 0.02 : 0,
                  }}
                  style={{
                    position: "absolute",
                    top: 0,
                    width: `${(BW / total) * 100}%`,
                    height: "100%",
                    borderRadius: 14,
                    background: merged ? "transparent" : "light-dark(#fff, #2c2c2e)",
                    boxShadow: merged
                      ? "none"
                      : state === "wrong"
                        ? "inset 0 0 0 1.5px #ff453a, 0 0 0 4px rgba(255,69,58,0.12)"
                        : at
                          ? "inset 0 0 0 2px #0071e3, 0 0 0 4px rgba(0,113,227,0.14)"
                          : filled
                            ? "inset 0 0 0 1.5px #c7c7cf"
                            : "inset 0 0 0 1.5px #e3e3e8",
                    display: "grid",
                    placeItems: "center",
                    overflow: "hidden",
                    transition: "box-shadow 0.2s, background 0.25s",
                  }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {dg ? (
                      <motion.span
                        key={dg + i}
                        initial={{
                          y: 26,
                          opacity: 0,
                          filter: "blur(4px)",
                          scale: 0.8,
                        }}
                        animate={{
                          y: 0,
                          opacity: 1,
                          filter: "blur(0px)",
                          scale: 1,
                        }}
                        exit={
                          state === "wrong"
                            ? {
                                y: 40,
                                opacity: 0,
                                rotate: (i % 2 ? 1 : -1) * 20,
                              }
                            : { y: -20, opacity: 0 }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 22,
                          delay: state === "wrong" ? i * 0.03 : 0,
                          filter: { duration: 0.2 },
                          opacity: { duration: 0.15 },
                        }}
                        style={{
                          fontSize: "clamp(20px, 6vw, 26px)",
                          fontWeight: 600,
                          color: state === "wrong" ? "#ff453a" : "light-dark(#1d1d1f, #f5f5f7)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {dg}
                      </motion.span>
                    ) : at ? (
                      <motion.span
                        key="caret"
                        animate={reduce ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1,
                          times: [0, 0.5, 0.55, 1],
                        }}
                        style={{
                          width: 2,
                          height: 24,
                          borderRadius: 1,
                          background: "#0071e3",
                          boxShadow: "0 0 8px rgba(0,113,227,0.6)",
                        }}
                      />
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 13,
            color: "light-dark(#6e6e73, #a1a1a6)",
            minHeight: 20,
          }}
          aria-live="polite"
        >
          {state === "wrong" ? (
            <span style={{ color: "light-dark(#d70015, #ff5c6c)" }}>That code didn&rsquo;t match. Try again.</span>
          ) : state === "right" ? (
            "Code accepted"
          ) : left > 0 ? (
            <span style={{ fontVariantNumeric: "tabular-nums" }}>Resend code in 0:{String(left).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLeft(resendAfter);
                sfx.note(700, { dur: 0.15, gain: 0.04 });
              }}
              className="outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] rounded"
              style={{
                border: 0,
                background: "none",
                color: "light-dark(#0071e3, #5cadff)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Send a new code
            </button>
          )}
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: "light-dark(#86868b, #98989d)" }}>Demo code {DEMO}</div>
      </div>
    </div>
  );
}
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useTypedText } from "@/lib/typing-sound";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useSound } from "@/lib/ui-sounds";

type Status = "idle" | "verifying" | "error" | "success" | "done";

export interface OtpInputProps {
  length?: number;
  /** Return true when the code is valid. Defaults to accepting "482913". */
  verify?: (code: string) => boolean | Promise<boolean>;
  /** Types this code by itself until the user clicks in. */
  autoplay?: string;
  accent?: string;
  /** Called when "Resend code" is pressed. */
  onResend?: () => void;
  /** Called once a code verifies. */
  onVerified?: (code: string) => void;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
}

const spring = { type: "spring", stiffness: 500, damping: 30 } as const;

export function OtpInput({
  length = 6,
  verify = (c) => c === "482913",
  autoplay,
  accent = "#0071e3",
  onResend,
  onVerified,
  enableSound = true,
}: OtpInputProps) {
  const uid = useId();
  const play = useSound(enableSound);
  const [code, setCode] = useState("");
  useTypedText(code, enableSound);
  const [status, setStatus] = useState<Status>("idle");
  const [focused, setFocused] = useState(false);
  const [showError, setShowError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const touched = useRef(false);
  const shake = useAnimationControls();
  const timers = useRef<number[]>([]);
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // `audible` is true for codes the visitor typed; the autoplay demo answers through `play.auto`.
  const submit = async (value: string, audible = false) => {
    setStatus("verifying");
    await new Promise<void>((r) => later(r, 900));
    const ok = await verify(value);
    if (ok) {
      if (audible) play("success");
      else playRef.current.auto("success");
      setStatus("success");
      onVerified?.(value);
      later(() => setStatus("done"), 650);
    } else {
      if (audible) play("error");
      else playRef.current.auto("error");
      setStatus("error");
      setShowError(true);
      shake.start({ x: [0, -14, 12, -9, 7, -4, 0], transition: { duration: 0.5 } });
      later(() => {
        setCode("");
        setStatus("idle");
      }, 600);
    }
  };

  const handle = (raw: string) => {
    if (status === "verifying" || status === "success" || status === "done") return;
    const value = raw.replace(/\D/g, "").slice(0, length);
    if (value.length > code.length) play("tick", 0.45);
    setCode(value);
    if (value.length) setShowError(false);
    if (value.length === length) submit(value, true);
  };

  const reset = () => {
    clearTimers();
    setCode("");
    setStatus("idle");
    setShowError(false);
  };

  // Self-typing demo until the user takes over.
  useEffect(() => {
    if (!autoplay) return;
    let alive = true;
    const run = (delay: number) =>
      later(() => {
        if (!alive || touched.current) return;
        let i = 0;
        const step = () => {
          if (!alive || touched.current) return;
          i += 1;
          setCode(autoplay.slice(0, i));
          if (i < autoplay.length) later(step, 140 + Math.random() * 90);
          else {
            later(() => submit(autoplay), 50);
            later(() => {
              if (!alive || touched.current) return;
              reset();
              run(900);
            }, 4200);
          }
        };
        step();
      }, delay);
    run(900);
    return () => {
      alive = false;
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay]);

  const takeOver = () => {
    if (touched.current) return;
    touched.current = true;
    reset();
  };

  const locked = status === "verifying" || status === "success" || status === "done";
  const activeIndex = Math.min(code.length, length - 1);
  const center = (length - 1) / 2;
  // The row keeps the width of its boxes even after they leave, so the Verified pill stays centred.
  const gapAfter = (i: number) => (i === length - 1 ? 0 : i === length / 2 - 1 ? 22 : 10);
  const rowWidth = Array.from({ length }, (_, i) => 54 + gapAfter(i)).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col items-center gap-6 [--otp-box:#ffffff] [--otp-ink:#1d1d1f] [--otp-line:#d2d2d7] [--otp-line-on:#aeaeb2] dark:[--otp-box:#2c2c2e] dark:[--otp-ink:#f5f5f7] dark:[--otp-line:#48484a] dark:[--otp-line-on:#7c7c80]">
      <motion.div animate={shake} className="relative flex h-[66px] items-center" style={{ width: rowWidth }}>
        <AnimatePresence initial={false}>
          {status !== "done" &&
            Array.from({ length }).map((_, i) => {
              const filled = i < code.length;
              const isActive = focused && !locked && i === activeIndex && code.length < length;
              const isError = status === "error";
              const isSuccess = status === "success";
              return (
                <motion.div
                  key={`box-${i}`}
                  custom={i}
                  initial={{ opacity: 0, y: 24, scale: 0.85 }}
                  animate={
                    status === "verifying"
                      ? { opacity: 1, scale: 1, y: [0, -8, 0], transition: { y: { duration: 0.8, repeat: Infinity, delay: i * 0.07, ease: "easeInOut" } } }
                      : { opacity: 1, scale: 1, y: 0, x: 0, transition: spring }
                  }
                  exit={{ x: (center - i) * 64, scale: 0.3, opacity: 0, transition: { type: "spring", stiffness: 260, damping: 26, delay: Math.abs(center - i) * 0.03 } }}
                  className="relative flex h-[66px] w-[54px] items-center justify-center rounded-2xl transition-colors duration-300"
                  style={{
                    backgroundColor: isSuccess ? accent : "var(--otp-box)",
                    transitionDelay: isSuccess ? `${i * 50}ms` : "0ms",
                    marginRight: gapAfter(i),
                    boxShadow: isError
                      ? "inset 0 0 0 2px #ff3b30, 0 0 0 5px rgba(255,59,48,.10)"
                      : filled
                        ? "inset 0 0 0 1px var(--otp-line-on), 0 1px 2px rgba(0,0,0,.04)"
                        : "inset 0 0 0 1px var(--otp-line), 0 1px 2px rgba(0,0,0,.04)",
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId={`${uid}-ring`}
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                      className="absolute inset-0 rounded-2xl"
                      style={{ boxShadow: `inset 0 0 0 2px ${accent}, 0 0 0 5px ${accent}24` }}
                    />
                  )}
                  <AnimatePresence mode="popLayout" initial={false}>
                    {filled ? (
                      <motion.span
                        key={code[i] + i}
                        initial={{ y: 18, opacity: 0, scale: 0.4, filter: "blur(6px)" }}
                        animate={{ y: 0, opacity: 1, scale: 1, filter: "blur(0px)" }}
                        exit={{ y: -14, opacity: 0, scale: 0.6, filter: "blur(4px)" }}
                        transition={{ type: "spring", stiffness: 520, damping: 24 }}
                        className="text-[30px] font-semibold tracking-tight"
                        style={{ color: isSuccess ? "#fff" : "var(--otp-ink)" }}
                      >
                        {code[i]}
                      </motion.span>
                    ) : (
                      isActive && (
                        <motion.span
                          key="caret"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [1, 1, 0, 0] }}
                          transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
                          className="h-[30px] w-[2px] rounded-full"
                          style={{ background: accent }}
                        />
                      )
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
        </AnimatePresence>

        <AnimatePresence>
          {status === "done" && (
            <motion.div
              key="ok"
              role="status"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.15 }}
              className="absolute inset-0 m-auto flex h-[58px] w-max items-center gap-3 rounded-full bg-[#1d1d1f] pl-2.5 pr-6 text-[17px] font-semibold text-white shadow-[0_20px_40px_-16px_rgba(0,0,0,.35)] dark:bg-[#f5f5f7] dark:text-[#1d1d1f]"
            >
              <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full" style={{ background: accent }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <motion.path
                    d="M6 12.5l4 4L18 8.5"
                    stroke="#fff"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.35, ease: [0.65, 0, 0.35, 1] }}
                  />
                </svg>
              </span>
              Verified
            </motion.div>
          )}
        </AnimatePresence>

        <label htmlFor={`${uid}-field`} className="sr-only">
          One-time code
        </label>
        <input
          id={`${uid}-field`}
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          value={code}
          disabled={locked}
          onChange={(e) => {
            takeOver();
            handle(e.target.value);
          }}
          onFocus={() => {
            takeOver();
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 h-full w-full cursor-text bg-transparent text-[16px] text-transparent caret-transparent opacity-0 disabled:cursor-default"
        />
      </motion.div>

      <div className="flex h-11 items-center justify-center text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={status === "done" ? "done" : status === "verifying" || status === "success" ? "checking" : showError ? "error" : "idle"}
            initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-2"
          >
            {status === "done" ? (
              <button type="button" onClick={() => { touched.current = true; reset(); }} className="rounded-lg px-2 py-2 font-medium focus-visible:outline focus-visible:outline-2" style={{ color: accent }}>
                Replay
              </button>
            ) : status === "verifying" || status === "success" ? (
              <>
                <motion.span
                  className="h-4 w-4 rounded-full border-2 border-[var(--otp-line)]"
                  style={{ borderTopColor: accent }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                />
                Checking…
              </>
            ) : showError ? (
              <span className="text-[#d70015] dark:text-[#ff6961]">That code didn’t match. Try again.</span>
            ) : (
              <span>Didn’t get it? <button type="button" onClick={onResend} className="font-medium" style={{ color: accent }}>Resend code</button></span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
"use client";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { useTypedText } from "@/lib/typing-sound";
import { AnimatePresence, LayoutGroup, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useSound } from "@/lib/ui-sounds";

const LEN = 6;
const DEFAULT_CODE = "905172";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]";

type State = "typing" | "checking" | "error" | "done";

export interface OtpLineProps {
  /** The six digit code that verifies. Anything that is not six digits falls back to "905172". */
  code?: string;
  /** Types a wrong code and then the right one on a loop until someone interacts. Never runs under reduced motion and pauses off screen or in a hidden tab. */
  autoplay?: boolean;
  /** Called once the right code is entered. */
  onVerified?: (code: string) => void;
  /** Extra classes for the card. */
  className?: string;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
}

const subscribeVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};
const getVisible = () => document.visibilityState === "visible";
const getServerVisible = () => true;

/** True while an autoplay loop may run: enabled, motion allowed, tab visible and the element on screen. */
function useAutoplayGate(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const reduce = useReducedMotion() ?? false;
  const tabVisible = useSyncExternalStore(subscribeVisibility, getVisible, getServerVisible);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, ref]);
  return enabled && !reduce && tabVisible && inView;
}

/**
 * A quieter OTP field: no boxes, just six underlines with a dot waiting on
 * each. Typing turns each dot into its digit, a caret glides to the next slot,
 * and the underline under it stretches in. A wrong code drops its digits off
 * the line one by one; the right one pulls the digits together, joins the
 * underlines into one green line and checks itself.
 */
export function OtpLine({ code: codeProp = DEFAULT_CODE, autoplay = false, onVerified, className = "", enableSound = true }: OtpLineProps) {
  const play = useSound(enableSound);
  const code = /^\d{6}$/.test(codeProp) ? codeProp : DEFAULT_CODE;
  const uid = useId();
  const reduce = useReducedMotion() ?? false;
  const [v, setV] = useState("");
  useTypedText(v, enableSound);
  const [state, setState] = useState<State>("typing");
  const [focus, setFocus] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const shake = useAnimationControls();
  const touched = useRef(false);
  const timers = useRef<number[]>([]);
  const autoIds = useRef<number[]>([]);
  const onVerifiedRef = useRef(onVerified);
  const running = useAutoplayGate(card, autoplay);

  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const pending = timers;
    return () => pending.current.forEach(clearTimeout);
  }, []);
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const submit = useCallback(
    // `audible` is true for codes the visitor typed; the autoplay demo answers through `play.auto`.
    (val: string, audible = false) => {
      setState("checking");
      later(() => {
        if (val === code) {
          if (audible) play("success");
          else play.auto("success");
          setState("done");
          onVerifiedRef.current?.(val);
        } else {
          if (audible) play("error");
          else play.auto("error");
          setState("error");
          if (!reduce) void shake.start({ x: [0, -8, 7, -5, 3, 0], transition: { duration: 0.4 } });
          later(() => {
            setV("");
            later(() => setState("typing"), 500);
          }, 650);
        }
      }, 700);
    },
    [code, later, play, reduce, shake],
  );

  const interact = () => {
    touched.current = true;
    setInteracted(true);
    autoIds.current.forEach(clearTimeout);
    autoIds.current = [];
  };

  const change = (raw: string) => {
    if (state !== "typing") return;
    const val = raw.replace(/\D/g, "").slice(0, LEN);
    if (val.length > v.length) play("tick", 0.45);
    setV(val);
    if (val.length === LEN) submit(val, true);
  };

  // demo: a wrong code first, then the right one
  useEffect(() => {
    if (!running || touched.current) return;
    const ids: number[] = [];
    autoIds.current = ids;
    const at = (fn: () => void, ms: number) => {
      ids.push(
        window.setTimeout(() => {
          if (!touched.current) fn();
        }, ms),
      );
    };
    const typeOut = (s: string) => {
      for (let i = 0; i < s.length; i++) {
        at(() => {
          setV(s.slice(0, i + 1));
          if (i === s.length - 1) submit(s);
        }, 160 * (i + 1));
      }
    };
    const loop = () => {
      clearTimers();
      setState("typing");
      setV("");
      at(() => typeOut("123450"), 600);
      at(() => typeOut(code), 4200);
      at(loop, 9000);
    };
    loop();
    return () => ids.forEach(clearTimeout);
  }, [running, code, submit, clearTimers]);

  const done = state === "done";
  const err = state === "error";
  const caretAt = Math.min(v.length, LEN - 1);
  const showCaret = (focus || (running && !interacted)) && state === "typing" && v.length < LEN;
  const layoutSpring = reduce ? { duration: 0 } : ({ type: "spring", stiffness: 300, damping: 28 } as const);

  return (
    <div
      ref={card}
      className={`flex w-[380px] max-w-full flex-col items-center rounded-[28px] bg-white px-6 py-9 text-[#1d1d1f] shadow-[0_0_0_1px_rgba(0,0,0,.05),0_24px_50px_-30px_rgba(0,0,0,.35)] max-[360px]:px-4 dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_24px_50px_-30px_rgba(0,0,0,.9)] ${className}`}
    >
      <h3 className="m-0 text-center text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">Two-step verification</h3>
      <p className="m-0 mt-1.5 text-center text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">Enter the 6-digit code from your authenticator app.</p>
      <motion.div animate={shake} className="relative mt-8 max-w-full cursor-text" onClick={() => input.current?.focus()}>
        <LayoutGroup>
          <motion.div layout className="flex items-end" style={{ gap: done ? 2 : 12 }} transition={layoutSpring}>
            {Array.from({ length: LEN }, (_, i) => {
              const d = v[i];
              const lineOn = Boolean(d) || (showCaret && i === caretAt);
              const lineColor = err ? "bg-[#ff3b30] dark:bg-[#ff453a]" : d ? "bg-[#1d1d1f] dark:bg-[#f5f5f7]" : "bg-[#0071e3] dark:bg-[#0a84ff]";
              return (
                <motion.div layout key={i} className="relative flex h-[54px] w-[34px] items-center justify-center max-[340px]:w-[30px]" transition={layoutSpring}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {d ? (
                      <motion.span
                        key={"d" + i + d}
                        className={`text-[32px] font-semibold tabular-nums tracking-[-0.02em] ${err ? "text-[#ff3b30] dark:text-[#ff453a]" : "text-[#1d1d1f] dark:text-[#f5f5f7]"}`}
                        initial={{ opacity: 0, y: reduce ? 0 : 10, scaleY: reduce ? 1 : 0.3, filter: reduce ? "blur(0px)" : "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, scaleY: 1, filter: "blur(0px)" }}
                        exit={
                          reduce
                            ? { opacity: 0, transition: { duration: 0.15 } }
                            : { opacity: 0, y: 34, rotate: (i % 2 ? 1 : -1) * (8 + i * 3), transition: { duration: 0.4, delay: (LEN - 1 - i) * 0.05, ease: [0.5, 0, 1, 1] } }
                        }
                        transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 500, damping: 28, filter: { duration: 0.2 } }}
                      >
                        {d}
                      </motion.span>
                    ) : (
                      <motion.span
                        key={"o" + i}
                        aria-hidden="true"
                        className="h-[7px] w-[7px] rounded-full bg-[#d2d2d7] dark:bg-[#48484a]"
                        initial={{ scale: reduce ? 1 : 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: reduce ? 1 : 2.4, opacity: 0, transition: { duration: 0.15 } }}
                      />
                    )}
                  </AnimatePresence>
                  {showCaret && i === caretAt && (
                    <motion.span
                      layoutId={`${uid}-caret`}
                      aria-hidden="true"
                      className="absolute bottom-[12px] top-[10px] w-[2px] rounded-full bg-[#0071e3] dark:bg-[#0a84ff]"
                      style={{ left: d ? "auto" : "50%", right: d ? 2 : "auto" }}
                      animate={{ opacity: reduce ? 1 : [1, 1, 0.15, 1] }}
                      transition={{ opacity: reduce ? { duration: 0 } : { duration: 1.1, repeat: Infinity }, layout: reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 36 } }}
                    />
                  )}
                  {/* underline: grey track, then the coloured part stretching from the middle */}
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#e5e5ea] dark:bg-[#3a3a3c]" />
                  <motion.span
                    className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-colors duration-200 ${lineColor}`}
                    initial={false}
                    animate={{ scaleX: lineOn ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </LayoutGroup>
        {/* on success, one continuous line draws over the separate ones */}
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[3px] origin-center rounded-full bg-[#34c759] dark:bg-[#30d158]"
          initial={false}
          animate={{ scaleX: done ? 1 : 0, opacity: done ? 1 : 0 }}
          transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 160, damping: 20, delay: done ? 0.15 : 0 }}
        />
        <AnimatePresence>
          {done && (
            <motion.span
              aria-hidden="true"
              className="absolute -right-11 bottom-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#34c759] dark:bg-[#30d158]"
              initial={{ scale: reduce ? 1 : 0, rotate: reduce ? 0 : -40, opacity: reduce ? 0 : 1 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }}
              transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 500, damping: 18, delay: 0.35 }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="dark:stroke-[#1c1c1e]"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: reduce ? 0 : 0.5, duration: reduce ? 0.01 : 0.3 }}
                />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
        <label htmlFor={`${uid}-field`} className="sr-only">
          Authenticator code, 6 digits
        </label>
        <input
          id={`${uid}-field`}
          ref={input}
          value={v}
          onChange={(e) => {
            interact();
            clearTimers();
            change(e.target.value);
          }}
          onFocus={() => {
            setFocus(true);
            if (!touched.current) {
              interact();
              clearTimers();
              setV("");
              setState("typing");
            }
          }}
          onBlur={() => setFocus(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={err}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </motion.div>
      <div className="mt-6 h-5 text-[13px]" role="status" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            className={err ? "text-[#ff3b30] dark:text-[#ff453a]" : done ? "font-medium text-[#1a7f37] dark:text-[#30d158]" : "text-[#6e6e73] dark:text-[#a1a1a6]"}
            initial={{ opacity: 0, y: reduce ? 0 : 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -5 }}
            transition={{ duration: 0.18 }}
          >
            {err ? "Wrong code. Try again." : done ? "You're in." : state === "checking" ? "Checking…" : "Codes refresh every 30 seconds"}
          </motion.span>
        </AnimatePresence>
      </div>
      {done && interacted && (
        <button
          type="button"
          onClick={() => {
            clearTimers();
            setV("");
            setState("typing");
            input.current?.focus();
          }}
          className={`mt-2 rounded text-[13px] font-medium text-[#0071e3] hover:underline dark:text-[#0a84ff] ${FOCUS}`}
        >
          Try again
        </button>
      )}
    </div>
  );
}
