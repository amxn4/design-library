"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ═════════════════════════════════════════════════════════════════════
   Tumbler Password
   A password field rendered as a cutaway pin-tumbler lock.
   Every rule is a pin. Typing slides the key in; meeting a rule cuts
   that pin's tooth, lifting it to the shear line. All pins set → the
   plug turns and the shackle pops.

   - Contact physics: pins ride the actual key profile as it slides.
   - All motion runs in one rAF loop writing SVG attributes directly,
     so typing never re-renders the illustration per frame.
   - Optional synthesized audio (off by default) and haptics.
   ═════════════════════════════════════════════════════════════════════ */

/* ───────────────────────────── Rules ───────────────────────────── */

export type TumblerRule = {
  id: string;
  label: string;
  test: (value: string) => boolean;
};

const COMMON = [
  "password", "passw0rd", "123456", "qwerty", "letmein", "admin", "welcome",
  "iloveyou", "monkey", "dragon", "abc123", "football", "baseball", "login",
];

export function hasWeakPattern(v: string) {
  const s = v.toLowerCase();
  if (COMMON.some((w) => s.includes(w))) return true;
  if (/(.)\1\1/.test(s)) return true;
  for (let i = 0; i < s.length - 2; i++) {
    if (!/[a-z0-9]{3}/.test(s.slice(i, i + 3))) continue;
    const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
    if ((b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1)) return true;
  }
  return false;
}

export const defaultTumblerRules: TumblerRule[] = [
  { id: "len", label: "8+ characters", test: (v) => v.length >= 8 },
  { id: "case", label: "Upper & lower case", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "digit", label: "A number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
  { id: "long", label: "14+ chars, no patterns", test: (v) => v.length >= 14 && !hasWeakPattern(v) },
];

/* ─────────────────────── Entropy / crack time ─────────────────────── */

export function estimateEntropy(v: string) {
  if (!v) return 0;
  let pool = 0;
  if (/[a-z]/.test(v)) pool += 26;
  if (/[A-Z]/.test(v)) pool += 26;
  if (/\d/.test(v)) pool += 10;
  if (/[!-/:-@[-`{-~ ]/.test(v)) pool += 33;
  if (/[^\x00-\x7F]/.test(v)) pool += 100;
  let bits = v.length * Math.log2(Math.max(pool, 1));
  if (hasWeakPattern(v)) bits *= 0.45;
  return Math.max(0, Math.round(bits));
}

/** Average offline crack time at 10¹⁰ guesses/s. */
export function describeCrackTime(bits: number) {
  const s = Math.pow(2, bits - 1) / 1e10;
  if (bits === 0) return "—";
  if (s < 1) return "instant";
  const steps: [number, string][] = [[60, "s"], [60, "min"], [24, "h"], [365, "d"]];
  let t = s;
  for (const [d, u] of steps) {
    if (t < d) return `${Math.round(t)} ${u}`;
    t /= d;
  }
  if (t < 1e3) return `${Math.round(t)} yr`;
  if (t < 1e6) return `${Math.round(t / 1e3)}k yr`;
  if (t < 1e9) return `${Math.round(t / 1e6)}M yr`;
  if (t < 1e12) return `${Math.round(t / 1e9)}B yr`;
  return "heat death";
}

/* ───────────────────────────── Geometry ───────────────────────────── */
// SVG user units. y grows downward.

const SHEAR = 100; // housing / plug boundary
const KEY_TOP = 140; // top of the uncut key blade
const FLOOR = 146; // where pin tips rest with no key
const KEY_BOTTOM = 148;
const DRIVER_H = 28;
const SPRING_TOP = 40;
const PIN_LEN = [18, 26, 14, 22, 30, 16, 24, 20];
const KEY_START = 40; // key-local x of blade start
const KEY_TIP = 352; // key-local x of blade tip
const KEY_TRAVEL = 330;
const PLATEAU = 5;
const FLANK = 7;
const BOW = { cx: 30, cy: 144 };

const pinLen = (i: number) => PIN_LEN[i % PIN_LEN.length];
const pinXs = (n: number) =>
  Array.from({ length: n }, (_, i) => (n === 1 ? 224 : 124 + (200 * i) / (n - 1)));

/** Height (y) of the key's top surface at key-local x. */
function keySurface(u: number, xs: number[], teeth: number[]) {
  if (u < KEY_START || u > KEY_TIP) return FLOOR;
  let y = KEY_TOP;
  if (u > KEY_TIP - 14) y = KEY_TOP + ((u - (KEY_TIP - 14)) / 14) * (FLOOR - KEY_TOP);
  for (let i = 0; i < xs.length; i++) {
    const d = Math.abs(u - xs[i]);
    if (d <= PLATEAU) y = Math.min(y, teeth[i]);
    else if (d <= PLATEAU + FLANK) {
      const k = (d - PLATEAU) / FLANK;
      y = Math.min(y, teeth[i] + (KEY_TOP - teeth[i]) * k);
    }
  }
  return Math.min(y, FLOOR);
}

function keyPath(xs: number[], teeth: number[]) {
  let d = `M ${KEY_START} ${KEY_BOTTOM} L ${KEY_START} ${KEY_TOP}`;
  xs.forEach((x, i) => {
    d += ` L ${x - PLATEAU - FLANK} ${KEY_TOP} L ${x - PLATEAU} ${teeth[i]} L ${x + PLATEAU} ${teeth[i]} L ${x + PLATEAU + FLANK} ${KEY_TOP}`;
  });
  return `${d} L ${KEY_TIP - 14} ${KEY_TOP} L ${KEY_TIP} ${FLOOR} L ${KEY_TIP} ${KEY_BOTTOM} Z`;
}

/* ───────────────────────────── Physics ───────────────────────────── */

type Spring = { x: number; v: number; t: number };
const spring = (x: number): Spring => ({ x, v: 0, t: x });
function stepSpring(s: Spring, k: number, c: number, dt: number) {
  s.v += (-k * (s.x - s.t) - c * s.v) * dt;
  s.x += s.v * dt;
}
const restingSpring = (s: Spring) => Math.abs(s.x - s.t) < 0.02 && Math.abs(s.v) < 0.02;

/* ───────────────────────────── Audio ───────────────────────────── */

function blip(ctx: AudioContext, at: number, freq: number, dur: number, gain: number, type: OscillatorType = "triangle") {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(freq * 0.35, at + dur);
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

/* ───────────────────────────── Hooks ───────────────────────────── */

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function useTweened(target: number, ms = 450) {
  const [v, setV] = React.useState(target);
  const from = React.useRef(target);
  React.useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      const cur = a + (target - a) * e;
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return Math.round(v);
}

/* ───────────────────────────── Generator ───────────────────────────── */

// No look-alikes (0/O, 1/l/I). 55 symbols → ~5.8 bits each.
const ALPHA = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function rand(max: number) {
  // rejection sampling: no modulo bias
  const limit = Math.floor(0x100000000 / max) * max;
  const a = new Uint32Array(1);
  do globalThis.crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % max;
}

/**
 * Four groups of four from a CSPRNG, e.g. `xK7m-Qp2v-R9tz-W3nb`.
 * ~93 bits of real entropy, still easy to read and type.
 */
export function generatePassword(rules: TumblerRule[] = defaultTumblerRules) {
  for (let attempt = 0; attempt < 64; attempt++) {
    const groups = Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => ALPHA[rand(ALPHA.length)]).join(""),
    );
    const out = groups.join("-");
    if (rules.every((r) => r.test(out)) && !hasWeakPattern(out)) return out;
  }
  return Array.from({ length: 24 }, () => ALPHA[rand(ALPHA.length)]).join("");
}

function strengthWord(bits: number) {
  if (bits === 0) return "Empty";
  if (bits < 28) return "Weak";
  if (bits < 50) return "Fair";
  if (bits < 72) return "Strong";
  return "Vault-grade";
}

/* ───────────────────────────── Component ───────────────────────────── */

export interface TumblerPasswordProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "size"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Fires when the lock opens or closes. */
  onUnlockChange?: (unlocked: boolean) => void;
  /** Each rule is one pin. 3–8 rules read best. */
  rules?: TumblerRule[];
  label?: React.ReactNode;
  /** Show entropy + crack-time readout. */
  showEntropy?: boolean;
  /** Synthesized clicks. Off by default. */
  sound?: boolean;
  /** Vibration on supported devices. */
  haptics?: boolean;
  /** Small engraving on the lock body. */
  engraving?: string;
  /** Show the "cut a key for me" generator button. */
  generator?: boolean;
  className?: string;
}

export const TumblerPassword = React.forwardRef<HTMLInputElement, TumblerPasswordProps>(
  function TumblerPassword(
    {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onUnlockChange,
      rules = defaultTumblerRules,
      label = "Password",
      showEntropy = true,
      sound = false,
      haptics = true,
      engraving = "TUMBLER",
      generator = true,
      className,
      id: idProp,
      onKeyDown,
      placeholder = "Cut your key…",
      ...inputProps
    },
    ref,
  ) {
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
    const inputId = idProp ?? `tumbler-${uid}`;
    const u = (name: string) => `${name}-${uid}`;

    const [inner, setInner] = React.useState(defaultValue);
    const value = valueProp ?? inner;
    const [reveal, setReveal] = React.useState(false);
    const [binding, setBinding] = React.useState(false);
    const [focusPin, setFocusPin] = React.useState(null as number | null);
    const [capsLock, setCapsLock] = React.useState(false);
    const [generating, setGenerating] = React.useState(false);
    const [generated, setGenerated] = React.useState(null as string | null);
    const [copied, setCopied] = React.useState(false);
    const inputRef = React.useRef(null as HTMLInputElement | null);
    const tiltRef = React.useRef(null as HTMLDivElement | null);
    const genTimer = React.useRef(null as number | null);
    const setRefs = (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLInputElement | null }).current = el;
    };

    const n = rules.length;
    const xs = React.useMemo(() => pinXs(n), [n]);
    const results = rules.map((r) => r.test(value));
    const metCount = results.filter(Boolean).length;
    const insertion = value.length === 0 ? 0 : 0.2 + 0.8 * Math.min(1, value.length / 8);
    const keyHome = insertion >= 1;
    const unlocked = keyHome && n > 0 && metCount === n;
    const bits = estimateEntropy(value);
    const shownBits = useTweened(bits);

    /* ── refs to animated SVG nodes ── */
    const wrapRef = React.useRef(null as HTMLDivElement | null);
    const keyRef = React.useRef(null as SVGGElement | null);
    const keyPathRef = React.useRef(null as SVGPathElement | null);
    const bowRef = React.useRef(null as SVGGElement | null);
    const bowTurnRef = React.useRef(null as SVGGElement | null);
    const shackleRef = React.useRef(null as SVGGElement | null);
    const plugShadeRef = React.useRef(null as SVGRectElement | null);
    const driverRefs = React.useRef([] as (SVGGElement | null)[]);
    const keyPinRefs = React.useRef([] as (SVGGElement | null)[]);
    const springRefs = React.useRef([] as (SVGPathElement | null)[]);
    const glowRefs = React.useRef([] as (SVGRectElement | null)[]);

    /* ── simulation state ── */
    type Sim = {
      key: Spring; turn: Spring; shackle: Spring;
      teeth: Spring[]; pins: Spring[]; aligned: boolean[];
      raf: number; last: number; opened: boolean; quiet: boolean;
    };
    const sim = React.useRef(null as Sim | null);
    if (!sim.current || sim.current.pins.length !== n) {
      sim.current = {
        key: spring(-KEY_TRAVEL), turn: spring(0), shackle: spring(0),
        teeth: xs.map(() => spring(KEY_TOP)),
        pins: xs.map(() => spring(FLOOR)),
        aligned: xs.map(() => false),
        raf: 0, last: 0, opened: false, quiet: true,
      };
    }

    /* ── audio / haptics ── */
    const audio = React.useRef(null as AudioContext | null);
    const soundRef = React.useRef(sound);
    const hapticsRef = React.useRef(haptics);
    soundRef.current = sound;
    hapticsRef.current = haptics;
    const ctx = () => {
      if (!soundRef.current || typeof window === "undefined") return null;
      if (!audio.current) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        audio.current = new AC();
      }
      return audio.current;
    };
    const buzz = (p: number | number[]) => {
      if (hapticsRef.current && typeof navigator !== "undefined" && "vibrate" in navigator) {
        try { navigator.vibrate(p); } catch { /* noop */ }
      }
    };
    const playTick = () => {
      const c = ctx();
      if (c) blip(c, c.currentTime, 3400, 0.028, 0.05);
      buzz(5);
    };
    const playUnlock = () => {
      const c = ctx();
      if (c) {
        const t = c.currentTime;
        blip(c, t, 180, 0.16, 0.22, "sine");
        blip(c, t + 0.05, 2200, 0.05, 0.07);
        blip(c, t + 0.14, 120, 0.12, 0.12, "sine");
      }
      buzz([10, 40, 16]);
    };
    const playBind = () => {
      const c = ctx();
      if (c) blip(c, c.currentTime, 90, 0.09, 0.18, "square");
      buzz([20, 30, 20]);
    };

    /* ── per-frame DOM write ── */
    const reduced = React.useRef(false);
    const unlockedRef = React.useRef(false);
    React.useEffect(() => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      reduced.current = mq.matches;
      const on = () => (reduced.current = mq.matches);
      mq.addEventListener?.("change", on);
      return () => mq.removeEventListener?.("change", on);
    }, []);

    const write = React.useCallback(() => {
      const s = sim.current!;
      const teeth = s.teeth.map((t) => t.x);
      keyRef.current?.setAttribute("transform", `translate(${s.key.x} 0)`);
      bowRef.current?.setAttribute("transform", `translate(${s.key.x} 0)`);
      keyPathRef.current?.setAttribute("d", keyPath(xs, teeth));
      const sx = 1 - 0.84 * s.turn.x;
      bowTurnRef.current?.setAttribute(
        "transform",
        `translate(${BOW.cx + 22} ${BOW.cy}) scale(${sx} 1) translate(${-BOW.cx - 22} ${-BOW.cy})`,
      );
      shackleRef.current?.setAttribute(
        "transform",
        `translate(0 ${-26 * s.shackle.x}) rotate(${-15 * s.shackle.x} 262 22)`,
      );
      plugShadeRef.current?.setAttribute("opacity", String(Math.max(0, Math.min(0.55, s.turn.x * 0.55))));

      const keySettled = Math.abs(s.key.x - s.key.t) < 0.6 && s.key.t === 0;
      xs.forEach((x, i) => {
        const len = pinLen(i);
        const keyTopY = s.pins[i].x - len;
        const driverTop = keyTopY - DRIVER_H;
        const h0 = FLOOR - len - DRIVER_H - SPRING_TOP;
        driverRefs.current[i]?.setAttribute("transform", `translate(0 ${driverTop})`);
        keyPinRefs.current[i]?.setAttribute("transform", `translate(0 ${keyTopY})`);
        springRefs.current[i]?.setAttribute(
          "transform",
          `translate(0 ${SPRING_TOP}) scale(1 ${Math.max(0.05, (driverTop - SPRING_TOP) / h0)}) translate(0 ${-SPRING_TOP})`,
        );
        const aligned = keySettled && Math.abs(keyTopY - SHEAR) < 0.8;
        glowRefs.current[i]?.setAttribute("opacity", aligned ? "1" : "0");
        if (aligned && !s.aligned[i] && !s.quiet) playTick();
        s.aligned[i] = aligned;
      });
      // Open only once every pin physically sits on the shear line.
      if (unlockedRef.current && !s.opened && s.aligned.length > 0 && s.aligned.every(Boolean)) {
        s.opened = true;
        s.shackle.t = 1;
        s.turn.t = 1;
        if (!s.quiet) playUnlock();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [xs]);

    const loop = React.useCallback(
      (now: number) => {
        const s = sim.current!;
        const dt = Math.min(0.032, (now - (s.last || now)) / 1000 || 0.016);
        s.last = now;
        const SUB = 4;
        const h = dt / SUB;
        for (let k = 0; k < SUB; k++) {
          stepSpring(s.key, 150, 23, h);
          stepSpring(s.turn, 420, 30, h);
          stepSpring(s.shackle, 300, 13, h);
          s.teeth.forEach((t) => stepSpring(t, 260, 26, h));
          const teeth = s.teeth.map((t) => t.x);
          const present = s.key.x > -KEY_TRAVEL + 1;
          xs.forEach((x, i) => {
            const p = s.pins[i];
            const surf = present ? keySurface(x - s.key.x, xs, teeth) : FLOOR;
            p.t = surf;
            stepSpring(p, 2200, 46, h);
            if (p.x > surf) { p.x = surf; if (p.v > 0) p.v = 0; } // rigid contact: key pushes pin up
          });
        }
        write();
        const still =
          restingSpring(s.key) && restingSpring(s.turn) && restingSpring(s.shackle) &&
          s.teeth.every(restingSpring) && s.pins.every(restingSpring);
        if (still) { s.raf = 0; s.last = 0; return; }
        s.raf = requestAnimationFrame(loop);
      },
      [write, xs],
    );

    const kick = React.useCallback(() => {
      const s = sim.current!;
      if (reduced.current) {
        for (const sp of [s.key, s.turn, s.shackle, ...s.teeth]) { sp.x = sp.t; sp.v = 0; }
        const teeth = s.teeth.map((t) => t.x);
        xs.forEach((x, i) => {
          const v = s.key.x > -KEY_TRAVEL + 1 ? keySurface(x - s.key.x, xs, teeth) : FLOOR;
          s.pins[i].x = s.pins[i].t = v; s.pins[i].v = 0;
        });
        write();
        for (const sp of [s.shackle, s.turn]) { sp.x = sp.t; sp.v = 0; }
        write();
        return;
      }
      if (!s.raf) s.raf = requestAnimationFrame(loop);
    }, [loop, write, xs]);

    /* ── targets from props ── */
    const resultKey = results.join(",");
    useIsoLayoutEffect(() => {
      const s = sim.current!;
      s.key.t = -KEY_TRAVEL * (1 - insertion);
      s.teeth.forEach((t, i) => (t.t = results[i] ? SHEAR + pinLen(i) : KEY_TOP));
      unlockedRef.current = unlocked;
      if (!unlocked) {
        s.opened = false;
        s.shackle.t = 0;
        if (!binding) s.turn.t = 0;
      }
      s.quiet = false;
      kick();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [insertion, resultKey, unlocked, kick]);

    // first paint: snap to state, no animation
    useIsoLayoutEffect(() => {
      const s = sim.current!;
      for (const sp of [s.key, s.turn, s.shackle, ...s.teeth]) sp.x = sp.t;
      const teeth = s.teeth.map((t) => t.x);
      xs.forEach((x, i) => {
        const v = s.key.x > -KEY_TRAVEL + 1 ? keySurface(x - s.key.x, xs, teeth) : FLOOR;
        s.pins[i].x = s.pins[i].t = v;
      });
      s.quiet = true;
      write();
      for (const sp of [s.shackle, s.turn]) { sp.x = sp.t; sp.v = 0; }
      write();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n]);

    React.useEffect(() => () => { const s = sim.current; if (s?.raf) cancelAnimationFrame(s.raf); }, []);

    /* ── unlock side effects ── */
    const prevUnlocked = React.useRef(unlocked);
    React.useEffect(() => {
      if (prevUnlocked.current === unlocked) return;
      prevUnlocked.current = unlocked;
      onUnlockChange?.(unlocked);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [unlocked]);

    /* ── failed turn: torque, bind, shake ── */
    const attemptTurn = () => {
      const s = sim.current!;
      s.turn.t = 0.2;
      kick();
      playBind();
      setBinding(true);
      const el = wrapRef.current;
      if (el && !reduced.current) {
        el.classList.remove(u("shake"));
        void el.offsetWidth;
        el.classList.add(u("shake"));
      }
      window.setTimeout(() => { s.turn.t = 0; kick(); }, 130);
      window.setTimeout(() => setBinding(false), 900);
    };

    const update = (v: string) => {
      if (valueProp === undefined) setInner(v);
      onValueChange?.(v);
    };
    const updateRef = React.useRef(update);
    updateRef.current = update;

    const stopGenerating = () => {
      if (genTimer.current) window.clearInterval(genTimer.current);
      genTimer.current = null;
      setGenerating(false);
    };
    React.useEffect(() => () => { if (genTimer.current) window.clearInterval(genTimer.current); }, []);

    /** Types a fresh passphrase in, one character at a time, so the key visibly cuts itself. */
    const generate = () => {
      stopGenerating();
      setBinding(false);
      const pass = generatePassword(rules);
      setReveal(true);
      setGenerated(pass);
      setCopied(false);
      setGenerating(true);
      inputRef.current?.focus();
      if (reduced.current) {
        updateRef.current(pass);
        setGenerating(false);
        return;
      }
      let i = 0;
      updateRef.current("");
      genTimer.current = window.setInterval(() => {
        i++;
        updateRef.current(pass.slice(0, i));
        if (i >= pass.length) stopGenerating();
      }, 34);
    };

    const copy = async () => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch { /* clipboard blocked */ }
    };

    /* subtle 3D tilt that follows the pointer */
    const onTilt = (e: { clientX: number; clientY: number; pointerType: string }) => {
      const el = tiltRef.current;
      if (!el || reduced.current || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
    };
    const endTilt = () => {
      if (tiltRef.current) tiltRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    };

    const nextRule = value ? results.findIndex((r) => !r) : -1;

    /* ── static spring coil paths (drawn at max extension, scaled live) ── */
    const coilPath = (x: number, i: number) => {
      const h = FLOOR - pinLen(i) - DRIVER_H - SPRING_TOP;
      const coils = 7;
      let d = `M ${x} ${SPRING_TOP}`;
      for (let c = 0; c < coils; c++) {
        d += ` L ${x + (c % 2 ? -6.5 : 6.5)} ${SPRING_TOP + (h * (c + 0.5)) / coils} L ${x} ${SPRING_TOP + (h * (c + 1)) / coils}`;
      }
      return d;
    };

    const crack = describeCrackTime(bits);

    return (
      <div className={cn("w-full max-w-md", className)}>
        <style>{`
          @keyframes ${u("shake")}{0%,100%{transform:translateX(0)}15%{transform:translateX(-7px) rotate(-.6deg)}35%{transform:translateX(6px) rotate(.4deg)}55%{transform:translateX(-4px)}75%{transform:translateX(2px)}}
          .${u("shake")}{animation:${u("shake")} 420ms cubic-bezier(.36,.07,.19,.97)}
          @keyframes ${u("sweep")}{from{transform:translateX(-120px)}to{transform:translateX(320px)}}
          .${u("sweep")}{animation:${u("sweep")} 900ms cubic-bezier(.22,1,.36,1) 120ms both}
          @media (prefers-reduced-motion: reduce){.${u("shake")},.${u("sweep")}{animation:none}}
        `}</style>

        {/* ═══════════════ Illustration ═══════════════ */}
        <div ref={wrapRef} className="relative">
          <div
            ref={tiltRef}
            onPointerMove={onTilt}
            onPointerLeave={endTilt}
            onClick={() => inputRef.current?.focus()}
            className="cursor-text transition-transform duration-500 ease-out [transform-style:preserve-3d] will-change-transform"
          >
          <svg
            viewBox="0 -124 400 330"
            className="block w-full select-none overflow-visible"
            role="img"
            aria-label={unlocked ? "Lock open" : `Lock closed: ${keyHome ? metCount : 0} of ${n} pins set`}
          >
            <defs>
              <linearGradient id={u("brass")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f2d58f" />
                <stop offset=".22" stopColor="#dcb361" />
                <stop offset=".6" stopColor="#b88a3a" />
                <stop offset="1" stopColor="#8a6328" />
              </linearGradient>
              <linearGradient id={u("bevel")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".7" />
                <stop offset=".3" stopColor="#fff" stopOpacity=".05" />
                <stop offset=".85" stopColor="#000" stopOpacity=".05" />
                <stop offset="1" stopColor="#000" stopOpacity=".45" />
              </linearGradient>
              <linearGradient id={u("section")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a87e35" />
                <stop offset="1" stopColor="#c69a4a" />
              </linearGradient>
              <linearGradient id={u("plug")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f5dc9c" />
                <stop offset=".5" stopColor="#e2bd6e" />
                <stop offset="1" stopColor="#b98d3f" />
              </linearGradient>
              <linearGradient id={u("plugTurn")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".7" />
                <stop offset=".5" stopColor="#000" stopOpacity=".1" />
                <stop offset="1" stopColor="#000" stopOpacity=".6" />
              </linearGradient>
              <linearGradient id={u("steel")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#5f656e" />
                <stop offset=".32" stopColor="#f3f5f8" />
                <stop offset=".62" stopColor="#a9afb8" />
                <stop offset="1" stopColor="#575d66" />
              </linearGradient>
              <linearGradient id={u("steelBind")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#7f1d1d" />
                <stop offset=".32" stopColor="#fecaca" />
                <stop offset=".62" stopColor="#ef4444" />
                <stop offset="1" stopColor="#7f1d1d" />
              </linearGradient>
              <linearGradient id={u("pinBrass")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8d6427" />
                <stop offset=".32" stopColor="#fbe3a6" />
                <stop offset=".65" stopColor="#d1a24e" />
                <stop offset="1" stopColor="#7c5620" />
              </linearGradient>
              <linearGradient id={u("nickel")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f1f3f6" />
                <stop offset=".45" stopColor="#c3c8cf" />
                <stop offset="1" stopColor="#7d838c" />
              </linearGradient>
              <radialGradient id={u("bow")} cx=".38" cy=".32" r=".8">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".45" stopColor="#c9ced5" />
                <stop offset="1" stopColor="#6e747d" />
              </radialGradient>
              <linearGradient id={u("tube")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#7a808a" />
                <stop offset=".5" stopColor="#d9dde3" />
                <stop offset="1" stopColor="#6a707a" />
              </linearGradient>
              <linearGradient id={u("sweepGrad")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#6ee7b7" stopOpacity="0" />
                <stop offset=".5" stopColor="#ecfdf5" stopOpacity="1" />
                <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={u("innerShadow")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".55" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </linearGradient>

              <pattern id={u("hatchA")} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="#3b2a10" strokeOpacity=".28" strokeWidth="1" />
              </pattern>
              <pattern id={u("hatchB")} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="#3b2a10" strokeOpacity=".2" strokeWidth="1" />
              </pattern>

              <filter id={u("brushed")} x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.004 0.7" numOctaves="2" seed="7" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <filter id={u("glow")} x="-50%" y="-300%" width="200%" height="700%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <filter id={u("shadow")} x="-20%" y="-200%" width="140%" height="500%">
                <feGaussianBlur stdDeviation="9" />
              </filter>

              <clipPath id={u("bodyClip")}>
                <rect x="70" y="18" width="300" height="160" rx="18" />
              </clipPath>
              <clipPath id={u("windowClip")}>
                <rect x="88" y="32" width="268" height="124" rx="7" />
              </clipPath>
              <clipPath id={u("outsideClip")}>
                <rect x="-400" y="-200" width="470" height="400" />
              </clipPath>
              <clipPath id={u("keywayClip")}>
                <rect x="-400" y={SHEAR - 6} width="756" height={KEY_BOTTOM - SHEAR + 6} />
              </clipPath>
            </defs>

            {/* cast shadow */}
            <ellipse cx="222" cy="192" rx="150" ry="9" fill="#000" opacity=".38" filter={`url(#${u("shadow")})`} />

            {/* ── Shackle ── */}
            <g ref={shackleRef}>
              <path d="M 148 30 L 148 -22 A 57 57 0 0 1 262 -22 L 262 72" fill="none" stroke="#3a3f46" strokeWidth="24" />
              <path d="M 148 30 L 148 -22 A 57 57 0 0 1 262 -22 L 262 72" fill="none" stroke={`url(#${u("tube")})`} strokeWidth="21" />
              <path d="M 145 29 L 145 -22 A 54 54 0 0 1 253 -22 L 253 72" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 155 29 L 155 -22 A 47 47 0 0 1 249 -22" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="2" />
              {/* short-leg end face (visible once it pops) */}
              <ellipse cx="148" cy="30" rx="11" ry="2.4" fill="#9aa1ab" stroke="#3a3f46" strokeWidth=".8" />
            </g>

            {/* ── Body ── */}
            <g>
              <rect x="70" y="18" width="300" height="160" rx="18" fill={`url(#${u("brass")})`} />
              <g clipPath={`url(#${u("bodyClip")})`}>
                <rect x="70" y="18" width="300" height="160" filter={`url(#${u("brushed")})`} opacity=".22" style={{ mixBlendMode: "overlay" }} />
              </g>
              <rect x="70.75" y="18.75" width="298.5" height="158.5" rx="17.25" fill="none" stroke={`url(#${u("bevel")})`} strokeWidth="1.5" />
              <rect x="70" y="18" width="300" height="160" rx="18" fill="none" stroke="#000" strokeOpacity=".35" />

              {/* screws */}
              {[[80, 28], [360, 28], [80, 168], [360, 168]].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="3.6" fill="#7d5a22" />
                  <circle cx={cx} cy={cy} r="3" fill={`url(#${u("plug")})`} />
                  <line x1={cx - 2.2} y1={cy + 1.2} x2={cx + 2.2} y2={cy - 1.2} stroke="#5b4115" strokeWidth=".9" />
                </g>
              ))}

              {/* engraved pin numerals */}
              <g fontFamily="var(--font-mono, ui-monospace), SFMono-Regular, Menlo, monospace" fontSize="6.5" fontWeight="600" textAnchor="middle">
                {xs.map((x, i) => (
                  <g key={`num${i}`} style={{ transition: "opacity 200ms" }} opacity={focusPin === null || focusPin === i ? 1 : 0.45}>
                    <text x={x} y="28.4" fill="#fff" fillOpacity=".4">{i + 1}</text>
                    <text x={x} y="27.9" fill={focusPin === i ? "#3b2a0a" : "#5a4012"} fillOpacity=".85">{i + 1}</text>
                  </g>
                ))}
              </g>

              {/* engraving */}
              {engraving && (
                <g fontFamily="var(--font-mono, ui-monospace), SFMono-Regular, Menlo, monospace" fontSize="7" fontWeight="600" letterSpacing="3.6" textAnchor="middle">
                  <text x="222" y="170.6" fill="#fff" fillOpacity=".45">{engraving}</text>
                  <text x="222" y="170" fill="#3d2a0a" fillOpacity=".85">{engraving}</text>
                </g>
              )}
            </g>

            {/* ── Cutaway window ── */}
            <g clipPath={`url(#${u("windowClip")})`}>
              <rect x="88" y="32" width="268" height="124" fill="#14110c" />

              {/* housing section (hatched) */}
              <rect x="88" y="32" width="268" height={SHEAR - 32} fill={`url(#${u("section")})`} />
              <rect x="88" y="32" width="268" height={SHEAR - 32} fill={`url(#${u("hatchA")})`} />

              {/* plug section (opposite hatch, like a real section drawing) */}
              <rect x="88" y={SHEAR} width="268" height={KEY_BOTTOM + 4 - SHEAR} fill={`url(#${u("plug")})`} />
              <rect x="88" y={SHEAR} width="268" height={KEY_BOTTOM + 4 - SHEAR} fill={`url(#${u("hatchB")})`} />

              {/* keyway */}
              <rect x="88" y="128" width="268" height={KEY_BOTTOM - 128} fill="#100d09" />
              <rect x="88" y="128" width="268" height="5" fill={`url(#${u("innerShadow")})`} />

              {/* chambers */}
              {xs.map((x, i) => (
                <g key={`ch${i}`}>
                  <rect x={x - 10.5} y="36" width="21" height={128 - 36} rx="2.5" fill="#0f0c08" />
                  <rect x={x - 10.5} y="36" width="21" height="10" rx="2.5" fill={`url(#${u("innerShadow")})`} />
                  <line x1={x + 10.5} x2={x + 10.5} y1="38" y2="126" stroke="#fff" strokeOpacity=".08" />
                </g>
              ))}

              {/* shear line */}
              <line x1="88" x2="356" y1={SHEAR} y2={SHEAR} stroke="#2a1d08" strokeOpacity=".55" strokeDasharray="2 3" />

              {/* springs */}
              {xs.map((x, i) => (
                <path
                  key={`sp${i}`}
                  ref={(el) => { springRefs.current[i] = el; }}
                  d={coilPath(x, i)}
                  fill="none"
                  stroke="#c2c8d0"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {/* driver pins */}
              {xs.map((x, i) => (
                <g key={`dr${i}`} ref={(el) => { driverRefs.current[i] = el; }}>
                  <rect
                    x={x - 7.5} y="0" width="15" height={DRIVER_H} rx="3"
                    fill={`url(#${u(binding && !results[i] ? "steelBind" : "steel")})`}
                    style={{ transition: "fill 200ms" }}
                  />
                  <rect x={x - 7.5} y="0" width="15" height="2" rx="1" fill="#fff" opacity=".35" />
                </g>
              ))}

              {/* key pins */}
              {xs.map((x, i) => {
                const len = pinLen(i);
                return (
                  <g key={`kp${i}`} ref={(el) => { keyPinRefs.current[i] = el; }}>
                    <path
                      d={`M ${x - 7.5} 1.5 Q ${x - 7.5} 0 ${x - 6} 0 H ${x + 6} Q ${x + 7.5} 0 ${x + 7.5} 1.5 V ${len - 6} L ${x + 1.2} ${len - 0.4} Q ${x} ${len + 0.6} ${x - 1.2} ${len - 0.4} L ${x - 7.5} ${len - 6} Z`}
                      fill={`url(#${u("pinBrass")})`}
                      stroke="#4a3410"
                      strokeOpacity=".45"
                      strokeWidth=".6"
                    />
                  </g>
                );
              })}

              {/* per-pin shear glow (shown when that pin is set) */}
              {xs.map((x, i) => (
                <rect
                  key={`gl${i}`}
                  ref={(el) => { glowRefs.current[i] = el; }}
                  x={x - 11} y={SHEAR - 0.9} width="22" height="1.8" rx=".9"
                  fill="#34d399"
                  filter={`url(#${u("glow")})`}
                  opacity="0"
                  style={{ transition: "opacity 180ms" }}
                />
              ))}

              {/* key blade */}
              <g clipPath={`url(#${u("keywayClip")})`}>
                <g ref={keyRef} style={{ opacity: value ? 1 : 0, transition: "opacity 220ms" }}>
                  <path id={u("keyPath")} ref={keyPathRef} d={keyPath(xs, xs.map(() => KEY_TOP))} fill={`url(#${u("nickel")})`} stroke="#4b5058" strokeOpacity=".5" strokeWidth=".6" />
                  <line x1={KEY_START} x2={KEY_TIP - 16} y1="143.5" y2="143.5" stroke="#000" strokeOpacity=".22" />
                  <line x1={KEY_START} x2={KEY_TIP - 16} y1="144.5" y2="144.5" stroke="#fff" strokeOpacity=".4" />
                </g>
              </g>

              {/* focused-pin outline (linked to the rule list) */}
              {xs.map((x, i) => (
                <rect
                  key={`fo${i}`}
                  x={x - 12} y="34.5" width="24" height="95" rx="3.5"
                  fill="none" stroke="#fde68a" strokeWidth="1.2"
                  filter={`url(#${u("glow")})`}
                  opacity={focusPin === i ? 0.9 : 0}
                  style={{ transition: "opacity 180ms" }}
                  pointerEvents="none"
                />
              ))}

              {/* plug rotation shading */}
              <rect ref={plugShadeRef} x="88" y={SHEAR} width="268" height={KEY_BOTTOM + 4 - SHEAR} fill={`url(#${u("plugTurn")})`} opacity="0" pointerEvents="none" />

              {/* unlock sweep */}
              {unlocked && (
                <rect key={value.length} className={u("sweep")} x="88" y={SHEAR - 1.5} width="90" height="3" fill={`url(#${u("sweepGrad")})`} filter={`url(#${u("glow")})`} />
              )}

              {/* window inner shadow */}
              <rect x="88" y="32" width="268" height="8" fill={`url(#${u("innerShadow")})`} opacity=".6" />
            </g>
            <rect x="88" y="32" width="268" height="124" rx="7" fill="none" stroke="#2b1f0b" strokeOpacity=".8" strokeWidth="1.5" />
            {/* hover targets */}
            {xs.map((x, i) => (
              <rect
                key={`hit${i}`}
                x={x - 16} y="20" width="32" height="132" fill="transparent"
                onPointerEnter={() => setFocusPin(i)}
                onPointerLeave={() => setFocusPin((p) => (p === i ? null : p))}
              >
                <title>{`Pin ${i + 1}: ${rules[i].label}`}</title>
              </rect>
            ))}
            <rect x="87" y="31" width="270" height="126" rx="8" fill="none" stroke="#fff" strokeOpacity=".22" />

            {/* key outside the body: bow + blade up to the face */}
            <OutsideKey
              uid={uid}
              visible={!!value}
              bowRef={bowRef}
              bowTurnRef={bowTurnRef}
            />
          </svg>
          </div>
        </div>

        {/* ═══════════════ Field ═══════════════ */}
        <div className="mb-2 mt-2 flex h-6 items-center justify-between gap-3">
          <label htmlFor={inputId} className="text-sm font-medium tracking-tight text-foreground">
            {label}
          </label>
          <div className="flex items-center gap-1.5">
            <span
              aria-live="polite"
              className={cn(
                "inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-amber-600 ring-1 ring-inset ring-amber-500/25 transition-all duration-200 dark:text-amber-400",
                capsLock ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
              )}
            >
              <svg viewBox="0 0 16 16" className="size-2.5" fill="currentColor" aria-hidden><path d="M8 2 2 8.5h3.5V11h5V8.5H14L8 2Zm-2.5 11h5v1.5h-5V13Z" /></svg>
              {capsLock ? "Caps lock" : ""}
            </span>
            {generated !== null && generated === value && !generating && (
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {copied ? (
                  <svg viewBox="0 0 16 16" className="size-3 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3.5 8.5 3 3 6-7" /></svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="5.5" y="5.5" width="8" height="8" rx="1.8" /><path d="M10.5 3.2A1.8 1.8 0 0 0 9 2.5H4.3A1.8 1.8 0 0 0 2.5 4.3V9c0 .63.32 1.18.8 1.5" /></svg>
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
        </div>

        <div
          className={cn(
            "group relative flex items-center rounded-xl border bg-background shadow-[0_1px_0_0_hsl(0_0%_100%/0.04)_inset,0_1px_2px_0_hsl(0_0%_0%/0.06)] transition-[border-color,box-shadow] duration-300",
            "focus-within:ring-4",
            unlocked
              ? "border-emerald-500/60 focus-within:ring-emerald-500/15"
              : binding
                ? "border-red-500/60 focus-within:ring-red-500/15"
                : "border-input focus-within:border-foreground/30 focus-within:ring-foreground/[0.06]",
          )}
        >
          <input
            ref={setRefs}
            id={inputId}
            type={reveal ? "text" : "password"}
            autoComplete="new-password"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              if (generating) stopGenerating();
              if (binding) setBinding(false);
              update(e.target.value);
            }}
            onKeyDown={(e) => {
              setCapsLock(e.getModifierState?.("CapsLock") ?? false);
              if (e.key === "Enter" && !unlocked) attemptTurn();
              onKeyDown?.(e);
            }}
            onKeyUp={(e) => setCapsLock(e.getModifierState?.("CapsLock") ?? false)}
            onBlur={() => setCapsLock(false)}
            aria-describedby={`${inputId}-rules ${inputId}-status`}
            aria-invalid={binding || undefined}
            className="h-12 w-full min-w-0 bg-transparent pl-4 pr-2 font-mono text-base tracking-[0.04em] text-foreground caret-emerald-500 outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground/60 sm:text-[15px]"
            {...inputProps}
          />
          <div className="mr-1.5 flex shrink-0 items-center gap-0.5">
            {generator && (
              <button
                type="button"
                onClick={generate}
                aria-label="Generate a strong password"
                title="Cut a key for me"
                className="group/gen grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg viewBox="0 0 24 24" className={cn("size-[18px] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/gen:rotate-[18deg]", generating && "animate-pulse")} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="7.5" cy="15.5" r="4" />
                  <path d="M10.4 12.6 20 3M16.5 6.5l2.5 2.5M14 9l2 2" />
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? "Hide password" : "Show password"}
              aria-pressed={reveal}
              className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="2.8" />
                <path d="M4 4l16 16" style={{ strokeDasharray: 23, strokeDashoffset: reveal ? 0 : 23, transition: "stroke-dashoffset 260ms ease" }} />
              </svg>
            </button>
          </div>
        </div>

        {/* ═══════════════ Strength ═══════════════ */}
        {showEntropy && (
          <div className="mt-3.5">
            <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
              <span>Strength</span>
              <span className="tabular-nums">
                <span className={cn("transition-colors", shownBits >= 72 ? "text-emerald-500" : shownBits >= 50 ? "text-foreground" : shownBits >= 28 ? "text-amber-500" : shownBits > 0 ? "text-red-500" : "")}>
                  {strengthWord(shownBits)}
                </span>
                <span className="mx-1.5 text-muted-foreground/40">/</span>
                {shownBits} bits
              </span>
            </div>
            <div className="relative h-[3px] overflow-hidden rounded-full bg-muted" role="presentation">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{
                  width: `${Math.min(100, (bits / 100) * 100)}%`,
                  backgroundColor: bits >= 72 ? "#10b981" : bits >= 50 ? "#84cc16" : bits >= 28 ? "#f59e0b" : "#ef4444",
                }}
              />
              {[28, 50, 72].map((t) => (
                <span key={t} className="absolute inset-y-0 w-px bg-background" style={{ left: `${t}%` }} />
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════ Status ═══════════════ */}
        <div id={`${inputId}-status`} className="mt-3 flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.12em]">
          <span aria-live="polite" className={cn("flex items-center gap-2 transition-colors", unlocked ? "text-emerald-500" : binding ? "text-red-500" : "text-muted-foreground")}>
            <span className="relative flex size-1.5">
              {unlocked && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />}
              <span className={cn("relative inline-flex size-1.5 rounded-full transition-colors", unlocked ? "bg-emerald-500" : binding ? "bg-red-500" : "bg-muted-foreground/50")} />
            </span>
            {generating
              ? "Cutting key…"
              : unlocked
              ? "Unlocked"
              : binding
                ? `Binding · ${n - (keyHome ? metCount : 0)} pin${n - (keyHome ? metCount : 0) === 1 ? "" : "s"} blocking`
                : value && !keyHome
                  ? `Key not seated · ${value.length}/8`
                  : `Locked · ${metCount} of ${n} set`}
          </span>
          {showEntropy && (
            <span className="tabular-nums text-muted-foreground">
              {bits === 0 ? "—" : crack === "instant" ? "Cracked instantly" : crack === "heat death" ? "Outlasts the sun" : `≈ ${crack} to crack`}
            </span>
          )}
        </div>

        <div className="my-3.5 h-px bg-border/70" />

        {/* ═══════════════ Rules (linked to pins) ═══════════════ */}
        <ul id={`${inputId}-rules`} className="grid grid-cols-1 gap-x-4 gap-y-1 text-[13px] sm:grid-cols-2">
          {rules.map((r, i) => {
            const ok = results[i];
            const blocking = binding && !ok;
            const isNext = i === nextRule && !binding;
            const focused = focusPin === i;
            return (
              <li
                key={r.id}
                onPointerEnter={() => setFocusPin(i)}
                onPointerLeave={() => setFocusPin((p) => (p === i ? null : p))}
                className={cn("-mx-1.5 flex items-center gap-2.5 rounded-md px-1.5 py-1 transition-colors", focused && "bg-muted/70")}
              >
                <span aria-hidden className={cn("relative h-4 w-2.5 shrink-0 overflow-hidden rounded-[3px] ring-1 transition-colors", blocking ? "bg-red-500/10 ring-red-500/40" : "bg-muted ring-border")}>
                  <span
                    className={cn(
                      "absolute inset-x-[2px] h-[7px] rounded-[1.5px] transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]",
                      ok ? "bottom-[7px] bg-emerald-500" : blocking ? "bottom-[2px] bg-red-500" : "bottom-[2px] bg-muted-foreground/35",
                    )}
                  />
                </span>
                <span className="w-3 shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground/60">{i + 1}</span>
                <span className={cn("min-w-0 flex-1 truncate transition-colors", ok ? "text-foreground" : blocking ? "text-red-500" : isNext ? "text-foreground/85" : "text-muted-foreground")}>
                  {r.label}
                  <span className="sr-only">{ok ? " — met" : " — not met"}</span>
                </span>
                {isNext && (
                  <span className="shrink-0 rounded px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground ring-1 ring-inset ring-border">
                    next
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  },
);

/* Key bow + the blade segment outside the lock body. Separate so it is never clipped by the window. */
function OutsideKey({
  uid, visible, bowRef, bowTurnRef,
}: {
  uid: string;
  visible: boolean;
  bowRef: React.Ref<SVGGElement>;
  bowTurnRef: React.Ref<SVGGElement>;
}) {
  const u = (s: string) => `${s}-${uid}`;
  return (
    <g ref={bowRef} style={{ opacity: visible ? 1 : 0, transition: "opacity 220ms" }}>
      <g clipPath={`url(#${u("outsideClip")})`}>
        <use href={`#${u("keyPath")}`} />
        <line x1="40" x2="80" y1="143.5" y2="143.5" stroke="#000" strokeOpacity=".22" />
        <line x1="40" x2="80" y1="144.5" y2="144.5" stroke="#fff" strokeOpacity=".4" />
        <g ref={bowTurnRef}>
          <rect x={BOW.cx + 16} y={KEY_TOP - 6} width="8" height={KEY_BOTTOM - KEY_TOP + 12} rx="2" fill={`url(#${u("nickel")})`} stroke="#4b5058" strokeOpacity=".5" strokeWidth=".6" />
          {/* bow */}
          <path
            d={`M ${BOW.cx - 24} ${BOW.cy} a 24 24 0 1 0 48 0 a 24 24 0 1 0 -48 0 Z M ${BOW.cx - 15} ${BOW.cy} a 7 7 0 1 0 14 0 a 7 7 0 1 0 -14 0 Z`}
            fillRule="evenodd"
            fill={`url(#${u("bow")})`}
            stroke="#3f444b"
            strokeOpacity=".55"
            strokeWidth=".8"
          />
          <circle cx={BOW.cx} cy={BOW.cy} r="19" fill="none" stroke="#fff" strokeOpacity=".35" />
          <circle cx={BOW.cx} cy={BOW.cy} r="20.5" fill="none" stroke="#000" strokeOpacity=".12" />
        </g>
      </g>
    </g>
  );
}

export default TumblerPassword;
