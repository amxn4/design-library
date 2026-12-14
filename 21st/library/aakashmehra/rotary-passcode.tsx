/**
 * Rotary Passcode. Designed & built by Aakash Mehra.
 *
 * A gold rotary phone that guards whatever you put inside it.
 *
 * - Locked: put a finger in a hole, turn the dial to the finger stop and let go. It spins back
 *   with one ratchet click per number and the digit drops into the brass plate. The right code
 *   rings the bell, lifts the handset and slides the phone aside to reveal `children`. A wrong one
 *   rattles the handset. An optional `decoy` code is shown first; dialing it gets an apology and
 *   the real code.
 * - Unlocked: it's a working phone. A short dial tone, then dial any number into the plate; after a
 *   pause it calls, rings back and connects (named if it's in `contacts`). Tap the handset to hang
 *   up, or tap it again (or the Lock button) to lock.
 * - Incoming calls: while locked, a caller from `incoming` rings every `ringEvery` seconds. Tap the
 *   handset to answer, no code needed, and again to hang up.
 *
 * Typing digits dials them; Backspace or Escape clears. Colors around the phone follow the shadcn
 * theme (light and dark). Sounds are synthesized with WebAudio, so there are no asset files.
 */
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimate,
  useSpring,
  useTransform,
} from "motion/react";
import { Lock, Phone, PhoneIncoming, PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";

export type RotaryContact = {
  /** Digits only, as dialed. */
  number: string;
  name: string;
};

export type RotaryPasscodeProps = {
  /** The passcode. Digits only. */
  code?: string;
  /** A wrong code shown first. Dialing it gets an apology and reveals the real one. Empty to skip. */
  decoy?: string;
  /** Show the code (or decoy) in the top left as a hint. */
  showCode?: boolean;
  /** What the phone guards. Revealed beside the phone once unlocked. */
  children?: ReactNode;
  /** Numbers the phone knows by name when you dial them after unlocking. */
  contacts?: RotaryContact[];
  /** Callers who ring while the phone is locked. */
  incoming?: RotaryContact[];
  /** Seconds between incoming calls while locked and idle. 0 turns them off. */
  ringEvery?: number;
  onUnlock?: () => void;
  onLock?: () => void;
  /** Fires when an outgoing call connects. */
  onCall?: (number: string, contact?: RotaryContact) => void;
  className?: string;
};

/* Dial geometry, in SVG units. Angles are clockwise from 12 o'clock. */
const CX = 300;
const CY = 474;
const STOP = 120; // finger stop, about 4 o'clock
const FIRST = 64; // the 1 hole
const STEP = 28; // between holes
const HOLE_R = 104;
const HOLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // 10 is the 0
const LETTERS: Record<number, string> = {
  2: "ABC",
  3: "DEF",
  4: "GHI",
  5: "JKL",
  6: "MNO",
  7: "PRS",
  8: "TUV",
  9: "WXY",
  10: "OPER",
};
const MAX_NUMBER = 10;

const holeAngle = (n: number) => FIRST - (n - 1) * STEP;
const travel = (n: number) => STOP - holeAngle(n);
const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  // rounded so the server and the browser print identical attributes
  const round = (v: number) => Math.round(v * 100) / 100;
  return [round(CX + r * Math.sin(a)), round(CY - r * Math.cos(a))] as const;
};

type Status = "idle" | "wrong" | "sorry" | "open";
type Call = {
  kind: "out" | "in";
  number: string;
  name?: string;
  stage: "ringing" | "connected";
  since: number;
};

export function RotaryPasscode({
  code = "1975",
  decoy = "",
  showCode = true,
  children,
  contacts = [],
  incoming = [],
  ringEvery = 0,
  onUnlock,
  onLock,
  onCall,
  className,
}: RotaryPasscodeProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef(null as SVGSVGElement | null);
  const spin = useRef([] as (SVGGElement | null)[]); // everything that turns with the finger wheel
  const rot = useRef(0);
  const busy = useRef(false); // the dial is moving on its own
  const drag = useRef(
    null as null | { n: number; last: number; acc: number; stopped: boolean },
  );
  const digitsRef = useRef("");
  const raf = useRef(0);
  const timers = useRef(new Set() as Set<number>);
  const tone = useRef(null as null | (() => void)); // dial tone / ring-back currently sounding
  const callTimer = useRef(0);
  const nextCaller = useRef(0);

  const [digits, setDigits] = useState(""); // passcode while locked, phone number once open
  const [status, setStatus] = useState("idle" as Status);
  const [revealed, setRevealed] = useState(!decoy);
  const [call, setCall] = useState(null as Call | null);
  const [grabbing, setGrabbing] = useState(false);
  const [now, setNow] = useState(0);
  const [handset, animate] = useAnimate();
  const lift = useSpring(0, { stiffness: 170, damping: 15 });
  const cord = useTransform(lift, (v) => cordPath(v));

  const open = status === "open";
  const lifted = open || call?.stage === "connected";

  /* timers that die with the component */
  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  };
  useEffect(() => {
    const all = timers.current;
    return () => {
      cancelAnimationFrame(raf.current);
      all.forEach(clearTimeout);
      tone.current?.();
    };
  }, []);

  const quiet = () => {
    tone.current?.();
    tone.current = null;
  };

  // The handset follows the state: up when you're on the line or the phone is open.
  useEffect(() => {
    lift.set(lifted ? -64 : 0);
    animate(
      handset.current,
      { rotate: lifted ? -7 : 0 },
      { type: "spring", stiffness: 160, damping: 14 },
    );
  }, [lifted, lift, animate, handset]);

  // A call's clock.
  useEffect(() => {
    if (call?.stage !== "connected") return;
    const t = setInterval(() => setNow(clock()), 500);
    return () => clearInterval(t);
  }, [call?.stage]);

  // Incoming calls while locked and idle.
  useEffect(() => {
    if (!ringEvery || !incoming.length || open || call || digits) return;
    const t = setTimeout(() => {
      const who = incoming[nextCaller.current++ % incoming.length];
      setCall({
        kind: "in",
        number: who.number,
        name: who.name,
        stage: "ringing",
        since: clock(),
      });
    }, ringEvery * 1000);
    return () => clearTimeout(t);
  }, [ringEvery, incoming, open, call, digits]);

  // While an incoming call rings: bell bursts and a rattling handset, then a missed call.
  useEffect(() => {
    if (call?.kind !== "in" || call.stage !== "ringing") return;
    let n = 0;
    const burst = () => {
      sfx.bell();
      animate(
        handset.current,
        {
          rotate: [0, -2.5, 2.5, -2, 2, -1.5, 1.5, 0],
          y: [0, -4, 0, -3, 0, -2, 0, 0],
        },
        { duration: 0.9 },
      );
    };
    burst();
    const t = setInterval(() => {
      if (++n >= 4) {
        clearInterval(t);
        setCall(null); // missed
        return;
      }
      burst();
    }, 3000);
    return () => clearInterval(t);
  }, [call?.kind, call?.stage, animate, handset]);

  const setRot = (r: number) => {
    rot.current = r;
    for (const g of spin.current)
      g?.setAttribute("transform", `rotate(${r} ${CX} ${CY})`);
  };

  const toSvg = (e: PointerEvent) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svgRef.current!.getScreenCTM()!.inverse(),
    );
  const angleOf = (p: DOMPoint) =>
    (Math.atan2(p.x - CX, -(p.y - CY)) * 180) / Math.PI;

  const canDial = () =>
    !busy.current &&
    !call &&
    (open
      ? digitsRef.current.length < MAX_NUMBER
      : status === "idle" && digitsRef.current.length < code.length);

  const clearDigits = () => {
    digitsRef.current = "";
    setDigits("");
  };

  /* ---- locked: the passcode ---- */

  const unlock = () => {
    setStatus("open");
    clearDigits();
    sfx.ring();
    later(() => (tone.current = sfx.dialTone(2.4)), 900);
    onUnlock?.();
  };

  const check = (s: string) => {
    if (s === code) return unlock();
    const sorry = !revealed && s === decoy;
    setStatus(sorry ? "sorry" : "wrong");
    if (sorry) {
      sfx.oops();
      setRevealed(true);
    } else sfx.rattle();
    animate(
      handset.current,
      {
        rotate: [0, -4, 4, -3.5, 3, -2, 1.5, 0],
        y: [0, -7, 0, -6, 0, -4, 0, 0],
      },
      { duration: 0.65 },
    );
    later(
      () => {
        clearDigits();
        setStatus("idle");
      },
      sorry ? 2600 : 1200,
    );
  };

  /* ---- open: a working phone ---- */

  const placeCall = (number: string) => {
    const who = contacts.find((c) => c.number === number);
    setCall({
      kind: "out",
      number,
      name: who?.name,
      stage: "ringing",
      since: clock(),
    });
    quiet();
    tone.current = sfx.ringBack(4.4);
    later(() => {
      sfx.pickup();
      setCall((c) =>
        c && c.kind === "out"
          ? { ...c, stage: "connected", since: clock() }
          : c,
      );
      setNow(clock());
      onCall?.(number, who);
    }, 4400);
  };

  const addDigit = (n: number) => {
    const next = digitsRef.current + String(n % 10);
    digitsRef.current = next;
    setDigits(next);
    sfx.clack();
    if (!open) {
      if (next.length === code.length) later(() => check(next), 380);
      return;
    }
    quiet(); // dial tone stops at the first digit
    clearTimeout(callTimer.current);
    if (next.length >= MAX_NUMBER) placeCall(next);
    else if (next.length >= 3)
      callTimer.current = later(() => placeCall(next), 2200);
  };

  const lock = () => {
    quiet();
    clearTimeout(callTimer.current);
    setCall(null);
    clearDigits();
    setStatus("idle");
    later(sfx.hangup, 180);
    onLock?.();
  };

  /** The handset does the obvious thing: answer, hang up, or (when open with no call) lock. */
  const onHandset = () => {
    sfx.unlock();
    if (call?.kind === "in" && call.stage === "ringing") {
      sfx.pickup();
      setCall({ ...call, stage: "connected", since: clock() });
      setNow(clock());
      return;
    }
    if (call) {
      quiet();
      clearTimeout(callTimer.current);
      setCall(null);
      sfx.hangup();
      if (open) {
        clearDigits();
        later(() => (tone.current = sfx.dialTone(1.6)), 500);
      }
      return;
    }
    if (open) return lock();
    if (digitsRef.current && !busy.current) {
      sfx.hangup();
      clearDigits();
    }
  };

  /** Let go: the governor spins the dial home at a steady speed, one click per number. */
  const release = (dialed: number | null) => {
    busy.current = true;
    let last = 0;
    const loop = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      const prev = rot.current;
      const next = Math.max(0, prev - 330 * dt);
      for (let k = Math.ceil(prev / STEP) - 1; k * STEP > next && k >= 1; k--)
        sfx.tick(dialed ? 1 : 0.5);
      setRot(next);
      if (next > 0) raf.current = requestAnimationFrame(loop);
      else {
        busy.current = false;
        if (dialed) addDigit(dialed);
      }
    };
    raf.current = requestAnimationFrame(loop);
  };

  const onHoleDown = (n: number, e: PointerEvent<SVGCircleElement>) => {
    if (!canDial()) return;
    sfx.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { n, last: angleOf(toSvg(e)), acc: 0, stopped: false };
    setGrabbing(true);
  };

  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = angleOf(toSvg(e));
    const delta = ((a - d.last + 540) % 360) - 180;
    d.last = a;
    const max = travel(d.n);
    d.acc = Math.min(max, Math.max(0, d.acc + delta));
    setRot(d.acc);
    if (!d.stopped && d.acc >= max - 0.5) {
      d.stopped = true;
      sfx.stop();
    } else if (d.acc < max - 8) d.stopped = false;
  };

  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setGrabbing(false);
    release(d.acc >= travel(d.n) - 3 ? d.n : null);
  };

  /** Keyboard: wind the dial round to the stop by itself, then let go. */
  const autoDial = (n: number) => {
    if (!canDial()) return;
    sfx.unlock();
    busy.current = true;
    let last = 0;
    const max = travel(n);
    const wind = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      const next = Math.min(max, rot.current + 620 * dt);
      setRot(next);
      if (next < max) raf.current = requestAnimationFrame(wind);
      else {
        sfx.stop();
        later(() => release(n), 90);
      }
    };
    raf.current = requestAnimationFrame(wind);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      autoDial(e.key === "0" ? 10 : Number(e.key));
    } else if (e.key === "Backspace" || e.key === "Escape") {
      e.preventDefault();
      if (call || (!open && digitsRef.current)) onHandset();
      else if (open && digitsRef.current) {
        clearTimeout(callTimer.current);
        clearDigits();
      }
    }
  };

  const g = (name: string) => `url(#${id}${name})`;
  const slotTint =
    status === "wrong"
      ? "#ffb4a8"
      : status === "sorry"
        ? "#ffe6a6"
        : open
          ? "#d8f5cc"
          : "#f8efd6";
  const message =
    status === "wrong"
      ? "Wrong number."
      : status === "sorry"
        ? `Sorry, it's ${code} actually.`
        : open
          ? call
            ? "Tap the handset to hang up."
            : digits
              ? digits.length >= 3
                ? "Calling in a moment…"
                : "Keep dialing."
              : "Unlocked. Dial a number, or tap the handset to lock."
          : call?.stage === "ringing"
            ? "Someone's calling. Tap the handset to answer."
            : call
              ? "Tap the handset to hang up."
              : digits
                ? "Keep dialing."
                : "Dial the code to unlock.";
  const elapsed =
    call?.stage === "connected"
      ? Math.max(0, Math.floor((now - call.since) / 1000))
      : 0;
  const hasPanel = open && children != null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex min-h-dvh w-full flex-col items-center justify-center gap-6 overflow-hidden bg-background px-4 py-16 font-sans text-foreground",
          className,
        )}
      >
        {/* warm spotlight that reads in light and dark */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 35%, rgb(212 170 80 / 0.16), transparent 70%)",
          }}
        />

        {showCode && (
          <div className="absolute top-5 left-5 z-10 sm:top-7 sm:left-8">
            <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground">
              CODE
            </p>
            <div className="mt-1 flex items-baseline gap-3 font-serif leading-none tracking-[0.06em] text-amber-700 italic dark:text-[#f1d98f]">
              <motion.span
                animate={
                  revealed && decoy
                    ? { opacity: 0.45, fontSize: "20px" }
                    : { opacity: 1, fontSize: "34px" }
                }
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                {decoy || code}
                {revealed && decoy && (
                  <motion.span
                    aria-hidden
                    className="absolute top-1/2 -right-1 -left-1 h-[2px] origin-left -rotate-6 rounded-full bg-destructive"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.35, delay: 0.15 }}
                  />
                )}
              </motion.span>
              {revealed && decoy && (
                <motion.span
                  className="text-[34px]"
                  initial={{ opacity: 0, x: -6, filter: "blur(6px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.6,
                    delay: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {code}
                </motion.span>
              )}
            </div>
          </div>
        )}

        {/* call card */}
        <AnimatePresence>
          {call && (
            <motion.div
              key={call.kind + call.number}
              role="status"
              initial={{ opacity: 0, y: -10, scale: 0.96, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, scale: 0.96, filter: "blur(6px)" }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="absolute top-5 z-20 flex items-center gap-3 rounded-full border border-border bg-card/90 py-2 pr-2 pl-2 text-card-foreground shadow-lg backdrop-blur sm:top-7"
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full text-white",
                  call.stage === "connected"
                    ? "bg-emerald-600"
                    : call.kind === "in"
                      ? "bg-amber-600"
                      : "bg-foreground/80",
                )}
              >
                {call.kind === "in" && call.stage === "ringing" ? (
                  <motion.span
                    animate={{ rotate: [0, -14, 14, -10, 10, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      repeatDelay: 0.4,
                    }}
                  >
                    <PhoneIncoming className="size-4" />
                  </motion.span>
                ) : (
                  <Phone className="size-4" />
                )}
              </span>
              <span className="pr-2 leading-tight">
                <span className="block text-[14px] font-semibold">
                  {call.name ?? formatNumber(call.number)}
                </span>
                <span className="block text-[12px] text-muted-foreground tabular-nums">
                  {call.stage === "connected"
                    ? `Connected · ${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`
                    : call.kind === "in"
                      ? "Incoming call"
                      : "Calling…"}
                </span>
              </span>
              <button
                type="button"
                onClick={onHandset}
                aria-label={
                  call.kind === "in" && call.stage === "ringing"
                    ? "Answer"
                    : "Hang up"
                }
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-full text-white transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  call.kind === "in" && call.stage === "ringing"
                    ? "bg-emerald-600"
                    : "bg-destructive",
                )}
              >
                {call.kind === "in" && call.stage === "ringing" ? (
                  <Phone className="size-4" />
                ) : (
                  <PhoneOff className="size-4" />
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 flex w-full max-w-[1100px] flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 200, damping: 28 }}
            className="flex flex-col items-center gap-5"
          >
            <div
              tabIndex={0}
              role="group"
              aria-label={
                open
                  ? "Rotary dial. Unlocked. Type digits to dial a number, Backspace to clear."
                  : `Rotary dial passcode. ${code.length} digits. Type digits to dial, Backspace to clear.`
              }
              onKeyDown={onKeyDown}
              className="rounded-[32px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg
                ref={svgRef}
                viewBox="0 0 600 700"
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                className={cn(
                  "block touch-none select-none",
                  grabbing && "cursor-grabbing",
                )}
                style={{
                  width: hasPanel
                    ? "min(80vw, 420px, calc(70dvh * 600 / 700))"
                    : "min(92vw, 540px, calc(80dvh * 600 / 700))",
                  height: "auto",
                  transition: "width .6s cubic-bezier(.22,1,.36,1)",
                }}
              >
                <defs>
                  {/* polished gold, lit from the top left */}
                  <linearGradient
                    id={`${id}gold`}
                    x1="0"
                    y1="0"
                    x2="0.35"
                    y2="1"
                  >
                    <stop offset="0" stopColor="#fff3c4" />
                    <stop offset="0.18" stopColor="#f6d77c" />
                    <stop offset="0.45" stopColor="#d9a93d" />
                    <stop offset="0.72" stopColor="#a87420" />
                    <stop offset="1" stopColor="#6e4a0d" />
                  </linearGradient>
                  <linearGradient
                    id={`${id}goldSide`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0" stopColor="#7a520f" />
                    <stop offset="0.12" stopColor="#c9952f" />
                    <stop offset="0.3" stopColor="#f7dd8c" />
                    <stop offset="0.5" stopColor="#d6a43a" />
                    <stop offset="0.82" stopColor="#a06e1c" />
                    <stop offset="1" stopColor="#5e3f0a" />
                  </linearGradient>
                  <radialGradient id={`${id}wheel`} cx="0.36" cy="0.3" r="0.85">
                    <stop offset="0" stopColor="#fff6d2" />
                    <stop offset="0.25" stopColor="#f2cf6c" />
                    <stop offset="0.6" stopColor="#c58f2c" />
                    <stop offset="1" stopColor="#7d5410" />
                  </radialGradient>
                  <radialGradient id={`${id}ivory`} cx="0.4" cy="0.35" r="0.8">
                    <stop offset="0" stopColor="#fffaf0" />
                    <stop offset="0.7" stopColor="#f1e6c8" />
                    <stop offset="1" stopColor="#dccb9f" />
                  </radialGradient>
                  <linearGradient id={`${id}brass`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#e7c26a" />
                    <stop offset="1" stopColor="#9a6a1c" />
                  </linearGradient>
                  <filter
                    id={`${id}shadow`}
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="150%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="18"
                      stdDeviation="16"
                      floodColor="#000"
                      floodOpacity="0.45"
                    />
                  </filter>
                  <filter id={`${id}soft`}>
                    <feGaussianBlur stdDeviation="6" />
                  </filter>
                  {/* the finger wheel: a gold disc with ten holes and an open centre; the holes turn */}
                  <mask id={`${id}holes`}>
                    <circle cx={CX} cy={CY} r="138" fill="#fff" />
                    <circle cx={CX} cy={CY} r="52" fill="#000" />
                    <g ref={(el) => void (spin.current[0] = el)}>
                      {HOLES.map((n) => {
                        const [x, y] = polar(holeAngle(n), HOLE_R);
                        return (
                          <circle key={n} cx={x} cy={y} r="23" fill="#000" />
                        );
                      })}
                    </g>
                  </mask>
                </defs>

                {/* floor shadow */}
                <ellipse
                  cx="300"
                  cy="662"
                  rx="250"
                  ry="22"
                  fill="#000"
                  opacity="0.4"
                  filter={g("soft")}
                />

                {/* coiled cord, from the handset down to the body */}
                <motion.path
                  d={cord}
                  fill="none"
                  stroke="#4a3207"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <motion.path
                  d={cord}
                  fill="none"
                  stroke="#e2b552"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <motion.path
                  d={cord}
                  fill="none"
                  stroke="#fff1bf"
                  strokeWidth="1"
                  strokeLinecap="round"
                  opacity="0.6"
                />

                {/* body */}
                <g filter={g("shadow")}>
                  <path
                    d="M120 650 C92 650 84 632 90 608 L150 300 C158 266 182 250 214 250 L386 250 C418 250 442 266 450 300 L510 608 C516 632 508 650 480 650 Z"
                    fill={g("goldSide")}
                  />
                </g>
                <path
                  d="M138 638 C116 638 110 624 115 604 L170 312 C176 284 196 270 222 270 L378 270 C404 270 424 284 430 312 L485 604 C490 624 484 638 462 638 Z"
                  fill={g("gold")}
                  opacity="0.9"
                />
                <path
                  d="M214 252 L386 252 C414 252 436 266 444 292"
                  fill="none"
                  stroke="#fff6d0"
                  strokeWidth="2"
                  opacity="0.7"
                />
                <ellipse
                  cx="205"
                  cy="360"
                  rx="34"
                  ry="110"
                  fill="#fff8dc"
                  opacity="0.18"
                  filter={g("soft")}
                  transform="rotate(12 205 360)"
                />

                {/* cradle prongs */}
                {[188, 412].map((x) => (
                  <g key={x}>
                    <rect
                      x={x - 13}
                      y="214"
                      width="26"
                      height="42"
                      rx="8"
                      fill={g("goldSide")}
                    />
                    <ellipse
                      cx={x}
                      cy="216"
                      rx="20"
                      ry="7"
                      fill={g("gold")}
                      stroke="#7a520f"
                      strokeWidth="1"
                    />
                  </g>
                ))}

                {/* brass plate: passcode slots while locked, a number window once open */}
                <rect
                  x="214"
                  y="262"
                  width="172"
                  height="54"
                  rx="12"
                  fill={g("brass")}
                  stroke="#6e4a0d"
                  strokeWidth="1.5"
                />
                <rect
                  x="216"
                  y="264"
                  width="168"
                  height="4"
                  rx="2"
                  fill="#fff3c4"
                  opacity="0.5"
                />
                {open ? (
                  <g>
                    <rect
                      x="224"
                      y="270"
                      width="152"
                      height="38"
                      rx="5"
                      fill={slotTint}
                      stroke="#5a3c0a"
                      strokeWidth="1.4"
                    />
                    <rect
                      x="226"
                      y="272"
                      width="148"
                      height="6"
                      rx="3"
                      fill="#000"
                      opacity="0.08"
                    />
                    <text
                      x="300"
                      y="297"
                      textAnchor="middle"
                      fontSize={digits.length > 7 ? 17 : 21}
                      fontWeight="600"
                      letterSpacing="1.5"
                      fontFamily="ui-serif, Georgia, serif"
                      fill={digits ? "#2b2113" : "#8a7a5a"}
                    >
                      {digits ? formatNumber(digits) : "dial"}
                    </text>
                  </g>
                ) : (
                  Array.from({ length: code.length }, (_, i) => {
                    const w = 30;
                    const gap = 8;
                    const x0 =
                      300 -
                      (code.length * w + (code.length - 1) * gap) / 2 +
                      i * (w + gap);
                    return (
                      <g key={i}>
                        <rect
                          x={x0}
                          y="270"
                          width={w}
                          height="38"
                          rx="5"
                          fill={slotTint}
                          stroke="#5a3c0a"
                          strokeWidth="1.4"
                          style={{ transition: "fill .3s" }}
                        />
                        <rect
                          x={x0 + 2}
                          y="272"
                          width={w - 4}
                          height="6"
                          rx="3"
                          fill="#000"
                          opacity="0.08"
                        />
                        {digits[i] && (
                          <motion.text
                            key={`${i}${digits[i]}`}
                            x={x0 + w / 2}
                            y="298"
                            textAnchor="middle"
                            fontSize="24"
                            fontWeight="600"
                            fontFamily="ui-serif, Georgia, serif"
                            fill="#2b2113"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 22,
                            }}
                          >
                            {digits[i]}
                          </motion.text>
                        )}
                      </g>
                    );
                  })
                )}

                {/* dial: bezel, number plate, finger wheel, centre card, finger stop */}
                <circle
                  cx={CX}
                  cy={CY}
                  r="152"
                  fill={g("goldSide")}
                  stroke="#5e3f0a"
                  strokeWidth="2"
                />
                <circle cx={CX} cy={CY} r="146" fill="#4a3207" />
                <circle cx={CX} cy={CY} r="142" fill={g("ivory")} />
                {HOLES.map((n) => {
                  const [x, y] = polar(holeAngle(n), HOLE_R);
                  return (
                    <g
                      key={n}
                      fontFamily="ui-serif, Georgia, serif"
                      fill="#2b2113"
                      textAnchor="middle"
                    >
                      <text
                        x={x}
                        y={y + (LETTERS[n] ? 2 : 7)}
                        fontSize="20"
                        fontWeight="700"
                      >
                        {n % 10}
                      </text>
                      {LETTERS[n] && (
                        <text
                          x={x}
                          y={y + 13}
                          fontSize="7"
                          letterSpacing="1"
                          fill="#6b5a3c"
                        >
                          {LETTERS[n]}
                        </text>
                      )}
                    </g>
                  );
                })}

                <g mask={g("holes")}>
                  <circle cx={CX} cy={CY} r="138" fill={g("wheel")} />
                  {/* machined rings */}
                  {Array.from({ length: 22 }, (_, i) => (
                    <circle
                      key={i}
                      cx={CX}
                      cy={CY}
                      r={54 + i * 4}
                      fill="none"
                      stroke={i % 2 ? "#fff" : "#000"}
                      strokeOpacity="0.06"
                      strokeWidth="2"
                    />
                  ))}
                  <circle
                    cx={CX}
                    cy={CY}
                    r="136"
                    fill="none"
                    stroke="#fff6d2"
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                </g>
                {/* hole rims turn with the wheel */}
                <g ref={(el) => void (spin.current[1] = el)}>
                  {HOLES.map((n) => {
                    const [x, y] = polar(holeAngle(n), HOLE_R);
                    return (
                      <g key={n}>
                        <circle
                          cx={x}
                          cy={y}
                          r="23"
                          fill="none"
                          stroke="#5e3f0a"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={x}
                          cy={y + 1}
                          r="24.5"
                          fill="none"
                          stroke="#fff3c4"
                          strokeOpacity="0.55"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={x}
                          cy={y - 2}
                          r="21"
                          fill="none"
                          stroke="#000"
                          strokeOpacity="0.18"
                          strokeWidth="3"
                        />
                      </g>
                    );
                  })}
                </g>
                <circle
                  cx={CX}
                  cy={CY}
                  r="52"
                  fill="none"
                  stroke="#5e3f0a"
                  strokeWidth="2.5"
                />

                {/* centre card */}
                <circle cx={CX} cy={CY} r="48" fill={g("ivory")} />
                <circle
                  cx={CX}
                  cy={CY}
                  r="42"
                  fill="none"
                  stroke="#b9a274"
                  strokeWidth="1"
                />
                <text
                  x={CX}
                  y={CY + 6}
                  textAnchor="middle"
                  fontSize="12"
                  fontStyle="italic"
                  fontFamily="ui-serif, Georgia, serif"
                  fill="#7a6644"
                >
                  {open ? "open" : "dial"}
                </text>

                {/* finger stop */}
                {(() => {
                  const [x1, y1] = polar(STOP + 6, 124);
                  const [x2, y2] = polar(STOP + 2, 160);
                  return (
                    <g>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#4a3207"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={g("gold")}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <line
                        x1={x1 - 1}
                        y1={y1 - 1}
                        x2={x2 - 1}
                        y2={y2 - 1}
                        stroke="#fff6d2"
                        strokeOpacity="0.7"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })()}

                {/* finger holes: grab these */}
                <g ref={(el) => void (spin.current[2] = el)}>
                  {HOLES.map((n) => {
                    const [x, y] = polar(holeAngle(n), HOLE_R);
                    return (
                      <circle
                        key={n}
                        cx={x}
                        cy={y}
                        r="24"
                        fill="transparent"
                        className={grabbing ? "cursor-grabbing" : "cursor-grab"}
                        onPointerDown={(e) => onHoleDown(n, e)}
                      />
                    );
                  })}
                </g>

                {/* handset on the cradle */}
                <motion.g
                  ref={handset}
                  style={{ y: lift }}
                  onClick={onHandset}
                  role="button"
                  aria-label={
                    call?.kind === "in" && call.stage === "ringing"
                      ? "Answer the call"
                      : call
                        ? "Hang up"
                        : open
                          ? "Hang up and lock"
                          : "Handset"
                  }
                  className={cn((open || call || digits) && "cursor-pointer")}
                >
                  <path
                    d="M98 214 C92 178 128 160 170 168 C200 174 214 186 236 182 L364 182 C386 186 400 174 430 168 C472 160 508 178 502 214 C498 238 464 244 438 236 C414 228 396 214 364 212 L236 212 C204 214 186 228 162 236 C136 244 102 238 98 214 Z"
                    fill={g("gold")}
                    stroke="#6e4a0d"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M128 182 C150 170 190 176 212 188 L388 188"
                    fill="none"
                    stroke="#fff6d2"
                    strokeOpacity="0.8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M140 232 C170 236 196 222 236 210 L364 210 C404 222 430 236 460 232"
                    fill="none"
                    stroke="#5e3f0a"
                    strokeOpacity="0.45"
                    strokeWidth="3"
                  />
                </motion.g>
              </svg>
            </div>

            <motion.p
              key={message}
              aria-live="polite"
              initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              className={cn(
                "max-w-[34ch] text-center text-[15px] tracking-[-0.01em]",
                status === "wrong"
                  ? "text-destructive"
                  : status === "sorry"
                    ? "text-amber-700 dark:text-amber-300"
                    : open
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-muted-foreground",
              )}
            >
              {message}
            </motion.p>
          </motion.div>

          {/* what the phone guards */}
          <AnimatePresence>
            {hasPanel && (
              <motion.section
                aria-label="Unlocked content"
                initial={{ opacity: 0, x: 40, filter: "blur(10px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  x: 40,
                  filter: "blur(10px)",
                  transition: { duration: 0.25 },
                }}
                transition={{
                  duration: 0.6,
                  delay: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full max-w-[440px] rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-xl sm:p-7"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-emerald-700 dark:text-emerald-300">
                    <span className="size-2 rounded-full bg-emerald-500" />{" "}
                    Unlocked
                  </span>
                  <button
                    type="button"
                    onClick={lock}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border px-3.5 text-[13px] font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Lock className="size-3.5" /> Lock
                  </button>
                </div>
                {children}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

/** Wall-clock time for call timers (only ever read in handlers and effects). */
const clock = () => Date.now();

/** 0714228 -> "071 4228", 10 digits -> "071 422 8890"; short ones as they are. */
function formatNumber(n: string) {
  if (n.length <= 4) return n;
  if (n.length <= 7) return `${n.slice(0, 3)} ${n.slice(3)}`;
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

/** The coiled cord as a looping curve from the handset down to the body; `lift` follows the handset. */
function cordPath(lift: number) {
  const P = [
    [112, 230 + lift],
    [24, 290 + lift * 0.6],
    [18, 560],
    [112, 632],
  ];
  const N = 360;
  const loops = 30;
  const amp = 8;
  let d = "";
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const mt = 1 - t;
    const bx =
      mt ** 3 * P[0][0] +
      3 * mt * mt * t * P[1][0] +
      3 * mt * t * t * P[2][0] +
      t ** 3 * P[3][0];
    const by =
      mt ** 3 * P[0][1] +
      3 * mt * mt * t * P[1][1] +
      3 * mt * t * t * P[2][1] +
      t ** 3 * P[3][1];
    const dx =
      3 * mt * mt * (P[1][0] - P[0][0]) +
      6 * mt * t * (P[2][0] - P[1][0]) +
      3 * t * t * (P[3][0] - P[2][0]);
    const dy =
      3 * mt * mt * (P[1][1] - P[0][1]) +
      6 * mt * t * (P[2][1] - P[1][1]) +
      3 * t * t * (P[3][1] - P[2][1]);
    const len = Math.hypot(dx, dy) || 1;
    const [tx, ty, nx, ny] = [dx / len, dy / len, -dy / len, dx / len];
    const phi = t * loops * Math.PI * 2;
    // a trochoid: sideways swing plus a little back-and-forth along the cord, so it reads as loops
    const x = bx + nx * Math.sin(phi) * amp + tx * Math.cos(phi) * amp * 0.55;
    const y = by + ny * Math.sin(phi) * amp + ty * Math.cos(phi) * amp * 0.55;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/* ---------------------------------------------------------------------------
 * Sound: tiny WebAudio synth, created on the first touch
 * ------------------------------------------------------------------------- */

let audio: AudioContext | null = null;
const ac = () => (audio ??= new AudioContext());

function tone(
  freq: number,
  dur: number,
  o: { type?: OscillatorType; gain?: number; at?: number; to?: number } = {},
) {
  const c = ac();
  const t = c.currentTime + (o.at ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain ?? 0.15, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(
  dur: number,
  o: {
    at?: number;
    gain?: number;
    freq?: number;
    type?: BiquadFilterType;
  } = {},
) {
  const c = ac();
  const t = c.currentTime + (o.at ?? 0);
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = o.type ?? "lowpass";
  f.frequency.value = o.freq ?? 800;
  const g = c.createGain();
  g.gain.setValueAtTime(o.gain ?? 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

/** A struck piece of metal: a few inharmonic partials, higher ones dying faster, plus a click. */
function metal(
  base: number,
  o: { at?: number; gain?: number; decay?: number } = {},
) {
  const gain = o.gain ?? 0.08;
  const decay = o.decay ?? 0.3;
  [1, 1.47, 2.09, 2.76].forEach((r, i) =>
    tone(base * r * (1 + (Math.random() - 0.5) * 0.01), decay / (1 + i * 0.6), {
      gain: gain / (1 + i * 0.9),
      at: o.at,
    }),
  );
  noise(0.01, { at: o.at, freq: 5000, type: "highpass", gain: gain * 1.5 });
}

/**
 * Telephone line tones: two sine waves mixed, switched on and off in a cadence.
 * Returns a stop so a tone can be cut short (hang up, first digit dialed).
 */
function lineTone(
  freqs: number[],
  dur: number,
  cadence?: [on: number, off: number],
) {
  const c = ac();
  const t = c.currentTime;
  const out = c.createGain();
  out.gain.value = 0;
  if (cadence) {
    for (let at = 0; at < dur; at += cadence[0] + cadence[1]) {
      out.gain.setValueAtTime(0.05, t + at);
      out.gain.setValueAtTime(0, t + Math.min(dur, at + cadence[0]));
    }
  } else {
    out.gain.setValueAtTime(0.05, t);
    out.gain.setValueAtTime(0, t + dur);
  }
  out.connect(c.destination);
  const oscs = freqs.map((f) => {
    const o = c.createOscillator();
    o.frequency.value = f;
    o.connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  });
  return () => {
    const n = c.currentTime;
    out.gain.cancelScheduledValues(n);
    out.gain.setValueAtTime(0, n);
    oscs.forEach((o) => o.stop(n + 0.02));
  };
}

const sfx = {
  unlock: () => void ac().resume(),
  /** One pulse of the governor as the dial spins home. */
  tick: (vol = 1) => {
    noise(0.007, {
      freq: 3000 + Math.random() * 600,
      type: "bandpass",
      gain: 0.55 * vol,
    });
    tone(1900, 0.018, { gain: 0.025 * vol });
  },
  /** Finger hits the stop. */
  stop: () => {
    noise(0.04, { freq: 520, gain: 0.5 });
    tone(170, 0.07, { gain: 0.12, to: 110 });
  },
  /** A digit lands in the plate. */
  clack: () => {
    noise(0.02, { freq: 2200, type: "bandpass", gain: 0.35 });
    tone(760, 0.04, { gain: 0.04 });
  },
  /** Two bursts of a real bell: the clapper strikes fast between two gongs. */
  ring: () => {
    for (const start of [0, 1.1])
      for (let i = 0; i < 18; i++)
        metal(i % 2 ? 1210 : 1150, {
          at: start + i * 0.042,
          gain: 0.045,
          decay: 0.7,
        });
  },
  /** One incoming ring. */
  bell: () => {
    for (let i = 0; i < 22; i++)
      metal(i % 2 ? 1210 : 1150, { at: i * 0.042, gain: 0.04, decay: 0.6 });
  },
  dialTone: (dur: number) => lineTone([350, 440], dur),
  ringBack: (dur: number) => lineTone([440, 480], dur, [1.4, 1.6]),
  pickup: () => {
    noise(0.03, { freq: 900, type: "bandpass", gain: 0.5 });
    metal(1400, { gain: 0.025, decay: 0.12 });
  },
  /** A sheepish little two-note bell. */
  oops: () => {
    metal(1150, { gain: 0.05, decay: 0.5 });
    metal(860, { at: 0.22, gain: 0.05, decay: 0.7 });
  },
  /** Handset rattling on the cradle, and a dull tap of the bell. */
  rattle: () => {
    for (let i = 0; i < 7; i++) {
      noise(0.03, {
        at: i * 0.075,
        freq: 1300 + Math.random() * 400,
        type: "bandpass",
        gain: 0.7,
      });
      tone(210, 0.05, { at: i * 0.075, gain: 0.05, to: 150 });
    }
    metal(620, { at: 0.04, gain: 0.05, decay: 0.3 });
  },
  hangup: () => {
    noise(0.05, { freq: 600, gain: 0.6 });
    metal(900, { gain: 0.03, decay: 0.2 });
  },
};
