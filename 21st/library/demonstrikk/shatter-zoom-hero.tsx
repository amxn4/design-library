"use client";

import * as React from "react";

/* ------------------------------------------------------------------ *
 * ShatterZoomHero
 *
 * An editorial "plate" hero. One timeline, driven by scroll (or by an
 * autoplay loop), moves a single word through five states:
 *
 *   0.00  at rest      a hairline running head around a still word
 *   0.12  corruption  slices shear apart, RGB split, static, hard flickers
 *   0.54  lock        the corruption drains and the word fills the width
 *   0.72  full bleed  it keeps going until the type crops the whole frame
 *   0.87  turn        the plate rotates and the reverse side is revealed
 *
 * Everything moves with transform/opacity. Six custom properties are
 * written imperatively from one rAF loop, so React never re-renders per
 * frame, and each property is scoped to the smallest subtree that needs
 * it so only the shatter itself repaints.
 *
 * No dependencies beyond React. Colour comes from theme tokens, so the
 * plate inverts correctly in dark mode, and prefers-reduced-motion swaps
 * the whole effect for a still, readable two-panel layout.
 * ------------------------------------------------------------------ */

const SLICE_COUNT = 14;

const NOISE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/* Deterministic per-slice displacement: every reload shatters the same way. */
const frac = (n: number) => n - Math.floor(n);

const SLICES = Array.from({ length: SLICE_COUNT }, (_, i) => {
  const a = frac(i * 3.13 + 0.71);
  const b = frac(i * 7.77 + 2.19);
  const c = frac(i * 5.31 + 4.43);
  const top = (i / SLICE_COUNT) * 100;
  const bottom = 100 - ((i + 1) / SLICE_COUNT) * 100;
  return {
    i,
    /* 0.9% band overlap keeps hairline seams out of the resting word */
    clip: `inset(${Math.max(0, top - 0.9).toFixed(2)}% 0% ${Math.max(0, bottom - 0.9).toFixed(2)}% 0%)`,
    x: a * 2 - 1,
    y: b * 2 - 1,
    r: c * 2 - 1,
    w: 0.55 + a * 0.95,
    delay: i * 9,
  };
});

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const inv = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (p: number, a: number, b: number) => smooth(inv(p, a, b));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const CSS = `
.shz {
  --shz-ink: var(--color-foreground, var(--foreground, #0b0b0d));
  --shz-paper: var(--color-background, var(--background, #ffffff));
  --shz-mute: var(--color-muted-foreground, var(--muted-foreground, #71717a));
  --shz-rule: color-mix(in oklab, var(--shz-ink) 15%, transparent);
  --shz-faint: color-mix(in oklab, var(--shz-ink) 6%, transparent);
  --shz-accent: var(--color-primary, var(--primary, #4f46e5));
  --shz-hot: var(--color-destructive, var(--destructive, #e11d48));
  --shz-serif: Didot, "Bodoni MT", "Hoefler Text", "Playfair Display", Georgia, "Times New Roman", Times, serif;
  --shz-mono: ui-monospace, "SF Mono", "Cascadia Mono", "Cascadia Code", Menlo, Consolas, monospace;
  position: relative;
  width: 100%;
  background: var(--shz-paper);
  color: var(--shz-ink);
  font-family: var(--shz-mono);
  overflow: clip;
}
.shz * { box-sizing: border-box; }
.shz-track { position: relative; width: 100%; }
/* vh, not dvh: dynamic viewport units can resolve to 0 inside an embedded or
   headless capture, which collapses the pinned stage and renders the hero blank. */
.shz-stage { position: sticky; top: 0; width: 100%; height: 100vh; overflow: hidden; }

/* ---- the plate, rotated in 3D to show its reverse ---- */
.shz-persp { position: absolute; inset: 0; perspective: 1500px; perspective-origin: 50% 50%; }
.shz-flip {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  will-change: transform;
  transform: rotateY(var(--shz-turn, 0deg));
}
.shz-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.shz-front { --shz-turn: 0deg; }
.shz-back { transform: rotateY(180deg); --shz-turn: 0deg; --shz-chaos: 0; --shz-hdr: 0; --shz-frame: 0; }

.shz-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  --shz-turn: 0deg;
  background-image:
    linear-gradient(to right, var(--shz-faint) 1px, transparent 1px),
    linear-gradient(to bottom, var(--shz-faint) 1px, transparent 1px);
  background-size: 8.3333% 25%;
  opacity: calc(var(--shz-hdr, 1) * 0.55 + var(--shz-frame, 0) * 0.7);
}

/* ---- the zooming word ---- */
.shz-zoom {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform;
  transform: translate3d(0, var(--shz-lift, 0px), 0) scale(var(--shz-zoom, 1));
}
.shz-word { position: relative; display: inline-block; --shz-zoom: 1; user-select: none; }
.shz-glyphs {
  display: block;
  margin: 0;
  font-family: var(--shz-serif);
  font-weight: 500;
  text-transform: uppercase;
  line-height: 0.8;
  letter-spacing: -0.025em;
  white-space: nowrap;
  text-align: center;
  color: var(--shz-ink);
}
.shz-base { opacity: calc(1 - var(--shz-chaos, 0) * 0.5); }
.shz-slice {
  position: absolute;
  inset: 0;
  opacity: var(--shz-chaos, 0);
  transition: transform 240ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
.shz-chroma-a { position: absolute; inset: 0; color: var(--shz-hot); opacity: calc(var(--shz-chaos, 0) * 0.3); }
.shz-chroma-b { position: absolute; inset: 0; color: var(--shz-accent); opacity: calc(var(--shz-chaos, 0) * 0.22); }
.shz-ghost {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--shz-mono);
  font-size: 0.26em;
  line-height: 1;
  opacity: calc(var(--shz-chaos, 0) * 0.3);
}
.shz-flicker-wrap { position: absolute; inset: 0; opacity: var(--shz-chaos, 0); }
.shz-flicker { animation: shz-flick 130ms steps(1, end) infinite; }

/* ---- signal damage over the whole frame ---- */
.shz-fx { position: absolute; inset: 0; pointer-events: none; --shz-turn: 0deg; }
.shz-noise {
  position: absolute;
  inset: -20%;
  background-image: ${NOISE_URI};
  background-size: 160px 160px;
  opacity: 0.3;
  animation: shz-static 120ms steps(4, end) infinite;
}
.shz-scan {
  position: absolute;
  left: -4%;
  right: -4%;
  height: 24%;
  background: linear-gradient(
    180deg,
    transparent,
    color-mix(in oklab, var(--shz-ink) 9%, transparent) 55%,
    color-mix(in oklab, var(--shz-ink) 14%, transparent) 60%,
    transparent
  );
  animation: shz-scan 1.5s linear infinite;
}
.shz-bar { position: absolute; }
@keyframes shz-flick {
  0%   { opacity: 0.34; }
  25%  { opacity: 0.06; }
  50%  { opacity: 0.5; }
  75%  { opacity: 0.12; }
  100% { opacity: 0.28; }
}
@keyframes shz-static {
  0%   { background-position: 0 0; }
  25%  { background-position: -37px 21px; }
  50%  { background-position: 18px -44px; }
  75%  { background-position: -52px -12px; }
  100% { background-position: 29px 36px; }
}
@keyframes shz-scan {
  from { transform: translate3d(0, -120%, 0); }
  to   { transform: translate3d(0, 430%, 0); }
}

/* ---- spec frame, up while the plate is locked full bleed ---- */
.shz-frame { position: absolute; inset: 0; pointer-events: none; opacity: var(--shz-frame, 0); --shz-turn: 0deg; }
.shz-hair { position: absolute; background: var(--shz-rule); }
.shz-tick { position: absolute; width: 14px; height: 14px; border-style: solid; border-color: var(--shz-ink); border-width: 0; opacity: 0.4; }
.shz-tick-tl { border-top-width: 1px; border-left-width: 1px; }
.shz-tick-tr { border-top-width: 1px; border-right-width: 1px; }
.shz-tick-bl { border-bottom-width: 1px; border-left-width: 1px; }
.shz-tick-br { border-bottom-width: 1px; border-right-width: 1px; }
.shz-spec {
  position: absolute;
  font-size: 10px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--shz-mute);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ---- running head, only while the plate is at rest ---- */
.shz-head { position: absolute; inset: 0; pointer-events: none; opacity: var(--shz-hdr, 1); --shz-turn: 0deg; }
.shz-enter { animation: shz-enter 900ms cubic-bezier(0.32, 0.72, 0, 1) both; }
.shz-enter-2 { animation-delay: 90ms; }
.shz-enter-3 { animation-delay: 180ms; }
@keyframes shz-enter {
  from { opacity: 0; transform: translate3d(0, 14px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
.shz-cue-track { position: relative; width: 1px; height: 40px; overflow: hidden; background: var(--shz-faint); }
.shz-cue-run {
  position: absolute;
  inset: 0;
  background: var(--shz-ink);
  animation: shz-cue 2.1s cubic-bezier(0.32, 0.72, 0, 1) infinite;
}
@keyframes shz-cue {
  0%   { transform: translate3d(0, -100%, 0); }
  60%  { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(0, 100%, 0); }
}

/* ---- reverse side ---- */
.shz-plate {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: var(--shz-ink);
  color: var(--shz-paper);
  transform: scale(var(--shz-settle, 1));
}
.shz-plate-ghost {
  position: absolute;
  left: 50%;
  bottom: -7%;
  transform: translateX(-50%);
  font-family: var(--shz-serif);
  font-size: 40vw;
  line-height: 0.78;
  text-transform: uppercase;
  letter-spacing: -0.03em;
  white-space: nowrap;
  color: color-mix(in oklab, var(--shz-paper) 14%, transparent);
  pointer-events: none;
}
.shz-reg { position: absolute; width: 13px; height: 13px; border-style: solid; border-color: currentColor; border-width: 0; opacity: 0.45; }
.shz-reg-tl { border-top-width: 1px; border-left-width: 1px; }
.shz-reg-tr { border-top-width: 1px; border-right-width: 1px; }
.shz-reg-bl { border-bottom-width: 1px; border-left-width: 1px; }
.shz-reg-br { border-bottom-width: 1px; border-right-width: 1px; }
.shz-spec-row { background: color-mix(in oklab, var(--shz-ink) 86%, transparent); }
.shz-row-soft { background: color-mix(in oklab, currentColor 9%, transparent); }
.shz-turn-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 7px 7px 16px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in oklab, var(--shz-paper) 13%, transparent);
  color: inherit;
  font-family: var(--shz-mono);
  font-size: 10px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 500ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1);
}
.shz-turn-btn > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--shz-paper) 20%, transparent);
  transition: transform 500ms cubic-bezier(0.32, 0.72, 0, 1);
}
.shz-turn-btn:hover { background: color-mix(in oklab, var(--shz-paper) 22%, transparent); }
.shz-turn-btn:hover > span { transform: translate3d(3px, -1px, 0) rotate(-45deg); }
.shz-turn-btn:active { transform: scale(0.97); }
.shz-turn-btn:focus-visible { outline: 2px solid var(--shz-paper); outline-offset: 3px; }
.shz-turn-btn-light:focus-visible { outline: 2px solid var(--shz-ink); outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .shz-flicker, .shz-noise, .shz-scan, .shz-cue-run, .shz-enter { animation: none !important; }
  .shz-turn-btn, .shz-turn-btn > span { transition: none !important; }
}
`;

export interface ShatterZoomHeroProps {
  /** Word set as the front face of the plate. */
  frontWord?: string;
  /** Line under the front word; fades out as soon as the plate moves. */
  frontLine?: string;
  /** Running head, top left. */
  eyebrow?: string;
  /** Running head, top right. */
  runningHead?: string;
  /** Word set on the reverse side. */
  backWord?: string;
  /** Statement on the reverse side. */
  backLine?: string;
  /** Spec rows on the reverse side. */
  specs?: { label: string; value: string }[];
  /** "scroll" maps the timeline to scroll distance, "auto" loops it on a timer. */
  mode?: "scroll" | "auto";
  /** Milliseconds for one forward pass in "auto" mode. */
  duration?: number;
  /** Corruption intensity multiplier. 0 keeps the plate clean. */
  chaos?: number;
  className?: string;
}

type CssVars = React.CSSProperties & Record<`--${string}`, string | number>;

const glyphClass = "text-[26vw] md:text-[19vw]";

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);
  return reduced;
}

/** Write a custom property only when it actually moved, so untouched subtrees stay clean.
    The unit is part of the value: an unlabelled number in a transform drops the
    whole declaration, so lengths and angles must carry their unit here. */
function setVar(
  el: HTMLElement | null,
  name: string,
  value: number,
  unit: string,
  last: Record<string, number>,
) {
  if (!el) return;
  const prev = last[name];
  if (prev !== undefined && Math.abs(prev - value) < 0.0005) return;
  last[name] = value;
  el.style.setProperty(name, unit ? value + unit : String(value));
}

export default function ShatterZoomHero({
  frontWord = "OBVERSE",
  frontLine = "The face the press is meant to see.",
  eyebrow = "Plate 01",
  runningHead = "Front / obverse",
  backWord = "REVERSE",
  backLine = "The same plate, read from the other side of the sheet.",
  specs = [
    { label: "Stock", value: "340 gsm cotton rag" },
    { label: "Plate", value: "Offset, 2 colour" },
    { label: "Impression", value: "1.2 mm" },
    { label: "Edition", value: "1 of 1" },
  ],
  mode = "scroll",
  duration = 3000,
  chaos = 1,
  className = "",
}: ShatterZoomHeroProps) {
  const reduced = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const zoomRef = React.useRef<HTMLDivElement | null>(null);
  const flipRef = React.useRef<HTMLDivElement | null>(null);
  const wordRef = React.useRef<HTMLHeadingElement | null>(null);
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const headRef = React.useRef<HTMLDivElement | null>(null);
  const plateRef = React.useRef<HTMLDivElement | null>(null);
  const metricsRef = React.useRef({ rest: 0.5, poster: 1, bleed: 2, shatter: 40 });
  const autoplayRef = React.useRef(0);

  /* How large the type has to be to sit well, fill the width, and fill the
     frame. Layout sizes, so no transform ever contaminates the measurement. */
  React.useEffect(() => {
    if (reduced) return;
    const measure = () => {
      const stage = stageRef.current;
      const word = wordRef.current;
      if (!stage || !word) return;
      const w = word.offsetWidth || 1;
      const h = word.offsetHeight || 1;
      const sw = stage.offsetWidth || 1;
      const sh = stage.offsetHeight || 1;
      const rest = Math.max(0.18, Math.min((sh * 0.16) / h, (sw * 0.62) / w));
      const poster = Math.max(0.2, Math.min((sw * 0.94) / w, (sh * 0.52) / h));
      const bleed = Math.max(poster * 1.15, Math.min((sh * 1.04) / h, poster * 3.4));
      /* displacement is a share of the type's own height, so the shatter reads
         the same on a phone as on a desktop instead of tearing the word apart */
      const shatter = h * 0.2;
      metricsRef.current = { rest, poster, bleed, shatter };
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    if (wordRef.current) ro.observe(wordRef.current);
    window.addEventListener("resize", measure);
    const settle = window.setTimeout(measure, 300);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(settle);
    };
  }, [reduced]);

  /* One rAF loop drives the whole timeline. */
  React.useEffect(() => {
    if (reduced) return;
    const last: Record<string, number> = {};
    let frame = 0;
    let running = document.visibilityState === "visible";

    const tick = (now: number) => {
      if (!running) return;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) {
        frame = requestAnimationFrame(tick);
        return;
      }

      let p: number;
      if (mode === "auto") {
        if (autoplayRef.current === 0) autoplayRef.current = now;
        const lead = 900;
        const forward = Math.max(800, duration);
        const back = Math.max(500, Math.round(forward * 0.42));
        const hold = Math.round(forward * 0.35);
        const cycle = lead + forward + hold + back + 300;
        const t = (now - autoplayRef.current) % cycle;
        /* hold on the resting poster first so a quick capture sees the clean frame */
        if (t < lead) p = 0;
        else if (t < lead + forward) p = (t - lead) / forward;
        else if (t < lead + forward + hold) p = 1;
        else if (t < lead + forward + hold + back) p = 1 - (t - lead - forward - hold) / back;
        else p = 0;
      } else {
        const rect = track.getBoundingClientRect();
        const travel = rect.height - stage.offsetHeight;
        p = travel > 0 ? clamp01(-rect.top / travel) : 0;
      }

      const { rest, poster, bleed, shatter } = metricsRef.current;
      const corruption = ramp(p, 0.12, 0.3) * (1 - ramp(p, 0.48, 0.64)) * Math.max(0, chaos);

      /* rest -> approach -> locked to the poster -> full bleed -> ease back */
      let zoom: number;
      if (p < 0.5) zoom = lerp(rest, poster * 0.8, easeInOut(p / 0.5));
      else if (p < 0.7) zoom = lerp(poster * 0.8, poster, easeOut(inv(p, 0.5, 0.7)));
      else if (p < 0.9) zoom = lerp(poster, bleed, easeInOut(inv(p, 0.7, 0.9)));
      else zoom = lerp(bleed, bleed * 0.9, easeInOut(inv(p, 0.9, 1)));

      /* a short wind-up, then the turn */
      const wind = p < 0.86 ? -3.4 * ramp(p, 0.79, 0.86) : 0;
      const flip = easeInOut(inv(p, 0.87, 0.965)) * 180;

      setVar(stage, "--shz-chaos", corruption, "", last);
      setVar(stage, "--shz-amp", corruption * shatter, "", last);
      setVar(zoomRef.current, "--shz-zoom", zoom, "", last);
      setVar(zoomRef.current, "--shz-lift", (1 - ramp(p, 0, 0.16)) * 18, "px", last);
      setVar(flipRef.current, "--shz-turn", wind * (1 - flip / 180) + flip, "deg", last);
      setVar(frameRef.current, "--shz-frame", ramp(p, 0.54, 0.68) * (1 - ramp(p, 0.87, 0.95)), "", last);
      setVar(headRef.current, "--shz-hdr", 1 - ramp(p, 0.05, 0.18), "", last);
      setVar(plateRef.current, "--shz-settle", 1.03 - 0.03 * clamp01((p - 0.955) * 22), "", last);

      frame = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (running && !frame) frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      running = document.visibilityState === "visible";
      if (running) frame = requestAnimationFrame(tick);
      else cancelAnimationFrame((frame = 0));
    };
    if (mode === "scroll") {
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("resize", kick, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [reduced, mode, duration, chaos]);

  const restart = React.useCallback(() => {
    if (mode === "auto") {
      autoplayRef.current = performance.now();
      return;
    }
    trackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [mode]);

  /* ---------- reduced motion: same content, no motion ---------- */
  if (reduced) {
    return (
      <div className={`shz ${className}`}>
        <style>{CSS}</style>
        <div className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="flex items-baseline justify-between gap-4 border-b pb-4">
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{runningHead}</span>
          </div>
          <h1 className="shz-glyphs mt-10 text-[26vw] md:text-[16vw]">{frontWord}</h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">{frontLine}</p>
          <div className="mt-20 rounded-[2rem] bg-foreground p-6 text-background sm:p-12">
            <div className="flex items-baseline justify-between gap-4 border-b border-current/25 pb-4">
              <span className="text-[10px] uppercase tracking-[0.22em]">{backWord}</span>
              <span className="text-[10px] uppercase tracking-[0.22em] opacity-70">300 dpi</span>
            </div>
            <h2 className="mt-8 max-w-xl text-2xl leading-snug sm:text-3xl">{backLine}</h2>
            <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="shz-row-soft flex items-baseline justify-between gap-6 px-4 py-3"
                >
                  <dt className="text-[10px] uppercase tracking-[0.22em] opacity-70">{row.label}</dt>
                  <dd className="font-mono text-xs tracking-tight">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`shz ${className}`}>
      <style>{CSS}</style>
      <div
        ref={trackRef}
        className="shz-track"
        style={{ height: mode === "auto" ? "100vh" : "320vh" }}
      >
        <div
          ref={stageRef}
          className="shz-stage"
          role="group"
          aria-label={`${frontWord}: a plate that scales up, corrupts, fills the frame and turns to its reverse side`}
        >
          <div className="shz-persp">
            <div ref={flipRef} className="shz-flip">
              {/* ---------------- front ---------------- */}
              <div className="shz-face shz-front">
                <div className="shz-grid" aria-hidden="true" />

                <div ref={zoomRef} className="shz-zoom">
                  <div className="shz-word">
                    <h1 ref={wordRef} className={`${glyphClass} shz-glyphs shz-base`}>
                      {frontWord}
                    </h1>
                    {SLICES.map((s) => (
                      <span
                        key={s.i}
                        aria-hidden="true"
                        className="shz-slice"
                        style={
                          {
                            clipPath: s.clip,
                            transform:
                              `translate3d(calc(var(--sx) * var(--shz-amp, 0) * 1px), calc(var(--sy) * var(--shz-amp, 0) * 0.55px), 0) ` +
                              `rotate(calc(var(--sr) * var(--shz-chaos, 0) * ${s.r.toFixed(2)}deg)) ` +
                              `scaleY(calc(1 + var(--shz-chaos, 0) * ${(s.w * 0.06).toFixed(3)}))`,
                            transitionDelay: `${s.delay}ms`,
                            "--sx": s.x.toFixed(3),
                            "--sy": s.y.toFixed(3),
                            "--sr": s.r.toFixed(3),
                          } as CssVars
                        }
                      >
                        <span className={`${glyphClass} shz-glyphs`}>{frontWord}</span>
                    </span>
                    ))}
                    <span
                      aria-hidden="true"
                      className={`${glyphClass} shz-glyphs shz-chroma-a`}
                      style={{ transform: "translate3d(calc(var(--shz-chaos, 0) * -4px), calc(var(--shz-chaos, 0) * 2px), 0)" }}
                    >
                      {frontWord}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`${glyphClass} shz-glyphs shz-chroma-b`}
                      style={{ transform: "translate3d(calc(var(--shz-chaos, 0) * 4px), 0, 0)" }}
                    >
                      {frontWord}
                    </span>
                    <span
                      aria-hidden="true"
                      className="shz-ghost"
                      style={{ transform: "translate3d(calc(var(--shz-chaos, 0) * 11px), calc(var(--shz-chaos, 0) * -6px), 0)" }}
                    >
                      {frontWord}
                    </span>
                    <span
                      aria-hidden="true"
                      className="shz-flicker-wrap"
                      style={{ transform: "translate3d(calc(var(--shz-chaos, 0) * 3px), 0, 0)" }}
                    >
                      <span className={`${glyphClass} shz-glyphs shz-flicker`}>{frontWord}</span>
                    </span>
                  </div>
                </div>

                {/* running head, gone the moment the plate starts moving */}
                <div ref={headRef} className="shz-head" aria-hidden="true">
                  <div className="shz-hair left-5 right-5 top-[68px] h-px sm:left-8 sm:right-8 sm:top-[84px]" />
                  <div className="shz-enter absolute left-5 top-[84px] sm:left-8 sm:top-[100px]">
                    <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em]">
                      <span className="inline-block size-1.5 rounded-full" style={{ background: "var(--shz-accent)" }} />
                      {eyebrow}
                    </span>
                  </div>
                  <div className="shz-enter shz-enter-2 absolute right-5 top-[84px] text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:right-8 sm:top-[100px]">
                    {runningHead}
                  </div>
                  <div className="absolute bottom-[64px] left-5 flex flex-col gap-5 sm:bottom-[84px] sm:left-8">
                    <p className="shz-enter shz-enter-3 max-w-[26ch] text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {frontLine}
                    </p>
                    <span className="shz-enter shz-enter-2 flex items-center gap-3">
                      <span className="shz-cue-track">
                        <span className="shz-cue-run" />
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {mode === "auto" ? "Autoplay" : "Scroll to enter"}
                      </span>
                    </span>
                  </div>
                  <div className="absolute bottom-[64px] right-5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:bottom-[84px] sm:right-8">
                    01 / 02
                  </div>
                </div>

                {/* spec frame, up while the plate is locked full bleed */}
                <div ref={frameRef} className="shz-frame" aria-hidden="true">
                  <div className="shz-hair left-5 right-5 top-5 h-px sm:left-8 sm:right-8 sm:top-8" />
                  <div className="shz-hair bottom-5 left-5 right-5 h-px sm:bottom-8 sm:left-8 sm:right-8" />
                  <div className="shz-tick shz-tick-tl left-5 top-5 sm:left-8 sm:top-8" />
                  <div className="shz-tick shz-tick-tr right-5 top-5 sm:right-8 sm:top-8" />
                  <div className="shz-tick shz-tick-bl bottom-5 left-5 sm:bottom-8 sm:left-8" />
                  <div className="shz-tick shz-tick-br bottom-5 right-5 sm:bottom-8 sm:right-8" />
                  <span className="shz-spec left-5 top-[38px] sm:left-8 sm:top-[54px]">
                    {eyebrow} &middot; front
                  </span>
                  <span className="shz-spec right-5 top-[38px] sm:right-8 sm:top-[54px]">Full bleed</span>
                  <span className="shz-spec bottom-[38px] left-5 sm:bottom-[54px] sm:left-8">
                    {specs[0]?.value ?? "Full colour"}
                  </span>
                  <span className="shz-spec right-5 bottom-[38px] sm:bottom-[54px] sm:right-8">Turning over</span>
                </div>

                {/* signal damage */}
                <div className="shz-fx" style={{ opacity: "var(--shz-chaos, 0)" }} aria-hidden="true">
                  <div className="shz-noise" />
                  <div className="shz-scan" />
                  <div
                    className="shz-bar left-[9%] top-[24%] h-px w-[22%]"
                    style={{ background: "var(--shz-ink)", opacity: 0.2, transform: "translate3d(calc(var(--shz-chaos, 0) * -18px), 0, 0)" }}
                  />
                  <div
                    className="shz-bar left-[52%] top-[68%] h-px w-[28%]"
                    style={{ background: "var(--shz-hot)", opacity: 0.45, transform: "translate3d(calc(var(--shz-chaos, 0) * 24px), 0, 0)" }}
                  />
                </div>
              </div>

              {/* ---------------- reverse ---------------- */}
              <div className="shz-face shz-back">
                <div ref={plateRef} className="shz-plate">
                  <span aria-hidden="true" className="shz-plate-ghost">
                    {backWord}
                  </span>
                  <span aria-hidden="true" className="shz-reg shz-reg-tl left-5 top-5 sm:left-8 sm:top-8" />
                  <span aria-hidden="true" className="shz-reg shz-reg-tr right-5 top-5 sm:right-8 sm:top-8" />
                  <span aria-hidden="true" className="shz-reg shz-reg-bl bottom-5 left-5 sm:bottom-8 sm:left-8" />
                  <span aria-hidden="true" className="shz-reg shz-reg-br bottom-5 right-5 sm:bottom-8 sm:right-8" />

                  <div className="relative flex h-full flex-col justify-between p-5 sm:p-8">
                    <div className="flex items-baseline justify-between gap-4 border-b border-current/25 pb-4">
                      <span className="text-[10px] uppercase tracking-[0.22em]">{eyebrow} · reverse</span>
                      <span className="text-[10px] uppercase tracking-[0.22em] opacity-70">300 dpi</span>
                    </div>

                    <div className="my-auto py-8">
                      <h2 className="max-w-[16ch] text-3xl leading-[1.05] tracking-[-0.02em] sm:text-5xl sm:leading-[1.02]">
                        {backLine}
                      </h2>
                      <dl className="mt-8 grid max-w-2xl gap-px overflow-hidden rounded-2xl bg-current/20 sm:grid-cols-2">
                        {specs.map((row) => (
                          <div
                            key={row.label}
                            className="shz-spec-row flex items-baseline justify-between gap-6 px-4 py-3"
                          >
                            <dt className="text-[10px] uppercase tracking-[0.22em] opacity-60">{row.label}</dt>
                            <dd className="font-mono text-xs tracking-tight">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-current/25 pt-4">
                      <button
                        type="button"
                        id="shz-turn-to-front"
                        data-slot="shz-turn"
                        className="shz-turn-btn"
                        onClick={restart}
                      >
                        Turn to front
                        <span aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </button>
                      <span className="text-[10px] uppercase tracking-[0.22em] opacity-70">02 / 02 · turned over</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
