"use client";
/**
 * Parachute — Animated Download Button with Progress, a free piece by Code and Chill.
 * Full version: cancel, error/retry and real streaming downloads: https://codeandchill.store/components/parachute?utm_source=21st&utm_medium=code
 */

import { useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * ParachuteDownloadButton
 * Press it and the ring UNROLLS into the progress track: the circle splits at
 * the top, both halves sweep down and outward, and the stroke lands flat as a
 * bar exactly one circumference long. The arrow flips to point up, opens a
 * canopy and drifts down onto the filling bar. Touchdown folds it into a check.
 *
 * The download is simulated (no network): progress runs for `duration` ms.
 * One rAF loop, SVG attributes and opacity only, no layout animation.
 */

export type ParachuteTheme = "dark" | "light";
type Phase = "idle" | "downloading" | "landing" | "complete" | "rewind";

export interface ParachuteDownloadButtonProps {
  /** File name shown under the button and read by screen readers. */
  fileName?: string;
  /** Size label shown next to the file name. Empty hides it. */
  fileSize?: string;
  /** Brand colour of the ring, bar, arrow and canopy (any CSS colour). */
  accent?: string;
  /** Length of the simulated download, in ms. */
  duration?: number;
  /** Colour scheme of the text and the empty track. */
  theme?: ParachuteTheme;
  /** Called when the simulated download lands. */
  onComplete?: (fileName: string) => void;
  className?: string;
}

/* ---- geometry, in viewBox units (480 x 480) ---------------------------- */
const CX = 240;
const RING_CY = 250;
const R = 62;
const CIRC = 2 * Math.PI * R; // the bar is exactly the ring's perimeter
const BAR_Y = RING_CY + R; // the bar forms at the ring's foot
const LAND_Y = BAR_Y - 28; // the arrow's own half-height
const LAUNCH_Y = LAND_Y - 186;
const N = 96;

const RING_PTS: Array<[number, number]> = [];
const LINE_X: number[] = [];
for (let i = 0; i <= N; i++) {
  const s = i / N;
  // crown -> left flank -> foot -> right flank -> crown, so the walk maps
  // monotonically onto the line (left end -> centre -> right end)
  const a = -(s - 0.5) * Math.PI * 2 + Math.PI / 2;
  RING_PTS.push([CX + R * Math.cos(a), RING_CY + R * Math.sin(a)]);
  LINE_X.push(CX + (s - 0.5) * CIRC);
}

function railPath(morph: number, bow: number): string {
  let d = "";
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const [rx, ry] = RING_PTS[i];
    const ly = BAR_Y + bow * Math.cos((s - 0.5) * Math.PI); // pinned at both ends
    d +=
      (i ? "L" : "M") +
      (rx + (LINE_X[i] - rx) * morph).toFixed(2) +
      " " +
      (ry + (ly - ry) * morph).toFixed(2);
  }
  return d;
}

/* ---- easing ------------------------------------------------------------ */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* ---- the bar's flex: a critically damped spring, so it never overshoots */
const STIFF = 170;
const DAMP = 2 * Math.sqrt(STIFF);

interface Anim {
  morph: number; // 0 ring, 1 line
  bow: number;
  bowV: number;
  fill: number; // 0..1 of the stroke that is lit
  rigY: number;
  sway: number;
  arrowRot: number; // 180 points down, 360 points up
  arrowScale: number;
  arrowOpacity: number;
  canopyS: number;
  canopyLift: number;
  canopyOpacity: number;
  checkDraw: number;
}

interface Tween {
  from: number;
  to: number;
  dur: number;
  delay: number;
  t: number;
  ease: (t: number) => number;
  set: (v: number) => void;
  done?: () => void;
}

const idleAnim = (): Anim => ({
  morph: 0,
  bow: 0,
  bowV: 0,
  fill: 1,
  rigY: RING_CY,
  sway: 0,
  arrowRot: 180,
  arrowScale: 1,
  arrowOpacity: 1,
  canopyS: 0,
  canopyLift: 0,
  canopyOpacity: 0,
  checkDraw: 0,
});

/** A plausible, uneven transfer: a few segments at different speeds. */
function makeProfile(): number[] {
  const w = Array.from({ length: 7 }, (_, i) => (i === 0 ? 0.7 : 0.55 + Math.random() * 0.9));
  const total = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / total);
}
function progressAt(profile: number[], u: number): number {
  if (!(u > 0)) return 0; // also guards NaN and a frame stamped before start
  if (u >= 1) return 1;
  const n = profile.length;
  const i = Math.floor(u * n);
  let p = 0;
  for (let k = 0; k < i; k++) p += profile[k];
  return p + profile[i] * (u * n - i);
}

export default function ParachuteDownloadButton({
  fileName = "paradrop-kit.zip",
  fileSize = "4.2 MB",
  accent = "#2ee6dc",
  duration = 2800,
  theme = "light",
  onComplete,
  className = "",
}: ParachuteDownloadButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const fileId = useId();

  const trackRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const rigRef = useRef<SVGGElement>(null);
  const canopyRef = useRef<SVGGElement>(null);
  const arrowRef = useRef<SVGPathElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const pctRef = useRef<HTMLParagraphElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);

  const A = useRef<Anim>(idleAnim());
  const tweens = useRef<Tween[]>([]);
  const phaseRef = useRef<Phase>("idle");
  const raf = useRef(0);
  const last = useRef(0);
  const clock = useRef(0);
  const started = useRef(0);
  const shown = useRef(0);
  const retract = useRef(0);
  const announced = useRef(-1);
  const profile = useRef<number[]>(makeProfile());
  const lastD = useRef("");
  const reduced = useRef(false);

  // keep the latest props visible to the loop without restarting it
  const opts = useRef({ fileName, duration, onComplete });
  opts.current = { fileName, duration: Math.max(800, duration), onComplete };

  const go = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  const tween = (o: Omit<Tween, "t" | "delay" | "ease"> & Partial<Pick<Tween, "delay" | "ease">>) => {
    tweens.current.push({ t: 0, delay: 0, ease: easeOut, ...o });
  };

  /* ---- render: refs only, never React state ---------------------------- */
  const render = useCallback(() => {
    const a = A.current;
    const d = railPath(a.morph, a.bow);
    if (d !== lastD.current) {
      trackRef.current?.setAttribute("d", d);
      fillRef.current?.setAttribute("d", d);
      lastD.current = d;
    }
    fillRef.current?.style.setProperty("stroke-dashoffset", String(1 - clamp01(a.fill)));
    rigRef.current?.setAttribute("transform", `translate(${CX} ${a.rigY.toFixed(2)}) rotate(${a.sway.toFixed(2)} 0 -60)`);
    const arrow = arrowRef.current;
    if (arrow) {
      arrow.setAttribute("transform", `rotate(${a.arrowRot.toFixed(2)}) scale(${a.arrowScale.toFixed(3)})`);
      arrow.style.opacity = String(a.arrowOpacity);
    }
    const canopy = canopyRef.current;
    if (canopy) {
      canopy.setAttribute(
        "transform",
        `translate(0 ${(-30 + a.canopyLift).toFixed(2)}) scale(${a.canopyS.toFixed(3)}) translate(0 30)`,
      );
      canopy.style.opacity = String(a.canopyOpacity);
    }
    const check = checkRef.current;
    if (check) {
      check.style.strokeDashoffset = String(1 - a.checkDraw);
      check.style.opacity = a.checkDraw > 0 ? "1" : "0";
    }
  }, []);

  const paint = (p: number) => {
    const pc = Math.round(p * 100);
    if (pctRef.current) pctRef.current.textContent = `${pc}%`;
    meterRef.current?.setAttribute("aria-valuenow", String(pc));
    // announce quarters only, never every frame
    const mile = Math.floor(pc / 25);
    if (mile > announced.current && pc < 100) {
      announced.current = mile;
      if (mile > 0) setStatus(`${mile * 25}% downloaded`);
    }
  };

  /* ---- the loop: runs only while something moves ------------------------ */
  const frame = useCallback(
    (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 1 / 24) || 0;
      last.current = now;
      clock.current += dt;
      const a = A.current;

      const list = tweens.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const tw = list[i];
        if (tw.delay > 0) {
          tw.delay -= dt;
          continue;
        }
        tw.t = Math.min(tw.t + dt / tw.dur, 1);
        tw.set(lerp(tw.from, tw.to, tw.ease(tw.t)));
        if (tw.t >= 1) {
          list.splice(i, 1);
          tw.done?.();
        }
      }

      a.bowV += (-STIFF * a.bow - DAMP * a.bowV) * dt;
      a.bow += a.bowV * dt;
      if (Math.abs(a.bow) < 0.01 && Math.abs(a.bowV) < 0.05) {
        a.bow = 0;
        a.bowV = 0;
      }

      if (phaseRef.current === "downloading") {
        const elapsed = Math.max(0, now - started.current);
        const target = progressAt(profile.current, elapsed / opts.current.duration);
        // glide toward the transfer so speed changes never jerk the payload
        shown.current += (target - shown.current) * (1 - Math.exp(-dt * 9));
        if (target >= 1 && shown.current > 0.996) shown.current = 1;
        const p = clamp01(shown.current);

        a.fill = Math.max(retract.current, p);
        const flightY = lerp(LAUNCH_Y, LAND_Y, p);
        const riseT = clamp01(elapsed / 560);
        a.rigY = riseT < 1 ? lerp(RING_CY, flightY, easeOut(riseT)) : flightY;
        // a slow, gentle drift under the canopy that settles as it nears the bar
        a.sway = Math.sin((clock.current * Math.PI * 2) / 2.8) * 3.2 * (1 - p);
        paint(p);
        if (p >= 1) land();
      }

      render();

      const settled = tweens.current.length === 0 && a.bow === 0 && a.bowV === 0;
      if (phaseRef.current !== "downloading" && settled) {
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(frame);
    },
    [render],
  );

  const kick = useCallback(() => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(frame);
  }, [frame]);

  /* ---- state machine ------------------------------------------------------ */
  function start() {
    tweens.current = [];
    const a = A.current;
    Object.assign(a, idleAnim());
    profile.current = makeProfile();
    shown.current = 0;
    announced.current = 0;
    started.current = performance.now();
    if (pctRef.current) pctRef.current.textContent = "0%";
    meterRef.current?.setAttribute("aria-valuenow", "0");
    go("downloading");
    setStatus(`Downloading ${opts.current.fileName}`);

    if (reduced.current) {
      // no flight, no unroll: a bar that fills, then a check
      a.morph = 1;
      a.fill = 0;
      retract.current = 0;
      a.arrowOpacity = 0;
      a.canopyOpacity = 0;
    } else {
      retract.current = 1;
      tween({ from: 1, to: 0, dur: 0.3, ease: easeInOut, set: (v) => (retract.current = v) });
      tween({
        from: 0,
        to: 1,
        dur: 0.3,
        ease: easeInOut,
        set: (v) => (a.morph = v),
        done: () => (a.bowV = -380), // the bar arrives with the unroll's momentum
      });
      tween({ from: 180, to: 360, dur: 0.5, set: (v) => (a.arrowRot = v) });
      tween({
        from: 0,
        to: 1,
        dur: 0.45,
        delay: 0.22,
        set: (v) => {
          a.canopyS = v;
          a.canopyOpacity = Math.min(1, v * 2.2);
        },
      });
    }
    kick();
  }

  function land() {
    const a = A.current;
    go("landing");
    tweens.current = [];
    shown.current = 1;
    a.fill = 1;
    a.rigY = LAND_Y;
    a.sway = 0;
    paint(1);

    const finish = () => {
      go("complete");
      setStatus(`${opts.current.fileName} downloaded`);
      opts.current.onComplete?.(opts.current.fileName);
    };

    if (reduced.current) {
      a.checkDraw = 1;
      finish();
      return;
    }
    a.bowV = 260; // the bar flexes softly under the touchdown
    tween({ from: a.canopyS, to: 0.2, dur: 0.34, set: (v) => (a.canopyS = v) });
    tween({ from: 1, to: 0, dur: 0.3, set: (v) => (a.canopyOpacity = v) });
    tween({ from: 0, to: -18, dur: 0.34, set: (v) => (a.canopyLift = v) });
    tween({ from: 1, to: 0.4, dur: 0.32, delay: 0.05, set: (v) => (a.arrowScale = v) });
    tween({ from: 1, to: 0, dur: 0.26, delay: 0.08, set: (v) => (a.arrowOpacity = v) });
    tween({ from: 0, to: 1, dur: 0.46, delay: 0.18, set: (v) => (a.checkDraw = v), done: finish });
    kick();
  }

  /** From the check back to the ring, then fly again. */
  function again() {
    const a = A.current;
    go("rewind");
    setStatus("");
    if (reduced.current) {
      start();
      return;
    }
    tweens.current = [];
    a.rigY = RING_CY;
    a.arrowRot = 180;
    a.arrowScale = 0.7;
    a.arrowOpacity = 0;
    a.canopyS = 0;
    a.canopyLift = 0;
    tween({ from: a.checkDraw, to: 0, dur: 0.22, set: (v) => (a.checkDraw = v) });
    tween({ from: 1, to: 0, dur: 0.42, ease: easeInOut, set: (v) => (a.morph = v) });
    tween({ from: 0.7, to: 1, dur: 0.34, delay: 0.16, set: (v) => (a.arrowScale = v) });
    tween({ from: 0, to: 1, dur: 0.3, delay: 0.16, set: (v) => (a.arrowOpacity = v), done: start });
    kick();
  }

  const onPress = () => {
    const p = phaseRef.current;
    if (p === "idle") start();
    else if (p === "complete") again();
  };

  /* ---- mount: first paint, reduced motion, cleanup ----------------------- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const onChange = () => (reduced.current = mq.matches);
    mq.addEventListener("change", onChange);
    render();
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [render]);

  const busy = phase === "downloading" || phase === "landing" || phase === "rewind";
  const label =
    phase === "complete"
      ? `Download ${fileName} again`
      : busy
        ? `Downloading ${fileName}`
        : `Download ${fileName}`;
  const vars =
    theme === "dark"
      ? { "--pd-accent": accent, "--pd-text": "#e6f4f6", "--pd-muted": "#7a949d", "--pd-dim": "#14262e", "--pd-focus": "#5cd8ff", "--pd-glow": "0.42" }
      : {
          "--pd-accent": `color-mix(in oklab, ${accent} 72%, #003b3f)`,
          "--pd-text": "#0b1a20",
          "--pd-muted": "#4a646d",
          "--pd-dim": "#d3e2e6",
          "--pd-focus": "#0a7fb0",
          "--pd-glow": "0.28",
        };

  return (
    <div
      className={`pd-root relative flex flex-col items-center ${className}`}
      data-state={phase}
      style={vars as React.CSSProperties}
    >
      <style>{PD_CSS}</style>

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <div className="pd-box">
        <button
          type="button"
          className="pd-btn"
          onClick={onPress}
          aria-label={label}
          aria-disabled={busy || undefined}
          aria-describedby={fileId}
        />

        <svg className="pd-svg" viewBox="0 0 480 480" aria-hidden="true">
          <g className="pd-hov">
            <path ref={trackRef} className="pd-rail pd-track" fill="none" />
            <path ref={fillRef} className="pd-rail pd-fill" fill="none" pathLength={1} />
            <g ref={rigRef} transform={`translate(${CX} ${RING_CY})`}>
              <g ref={canopyRef} className="pd-canopy" style={{ opacity: 0 }}>
                <path className="pd-dome" d="M -27 -60 A 27 21 0 0 1 27 -60 Z" />
                <path
                  className="pd-lines"
                  fill="none"
                  d="M -27 -60 L 0 -30 M -9 -60 L 0 -30 M 9 -60 L 0 -30 M 27 -60 L 0 -30"
                />
              </g>
              <path ref={arrowRef} className="pd-arrow" transform="rotate(180)" d="M -9 28 H 9 V -2 H 21 L 0 -28 L -21 -2 H -9 Z" />
              <path ref={checkRef} className="pd-check" fill="none" pathLength={1} d="M -22 -18 L -7 -2 L 23 -35" />
            </g>
          </g>
        </svg>

        <div
          ref={meterRef}
          className="sr-only"
          role="progressbar"
          aria-label={`Downloading ${fileName}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          hidden={phase === "idle" || phase === "rewind"}
        />
        <p className="pd-state" aria-hidden="true">
          Complete
        </p>
        <p ref={pctRef} className="pd-pct" aria-hidden="true" />
      </div>

      <p id={fileId} className="pd-file">
        <span>{fileName}</span>
        {fileSize ? <span className="pd-size">{fileSize}</span> : null}
      </p>
    </div>
  );
}

const PD_CSS = `
.pd-root{ --pd-ease:cubic-bezier(.22,1,.36,1); --pd-soft:cubic-bezier(.4,0,.2,1);
  font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; color:var(--pd-text); }
.pd-box{ position:relative; width:min(400px,86vw); aspect-ratio:1; }
.pd-svg{ position:absolute; inset:0; display:block; width:100%; height:100%; overflow:visible; pointer-events:none; }
.pd-hov{ transform-box:view-box; transform-origin:240px 250px; transition:transform .4s var(--pd-ease); }
.pd-rail{ stroke-linecap:round; stroke-linejoin:round; stroke-width:5; }
.pd-track{ stroke:var(--pd-dim); }
.pd-fill{ stroke:var(--pd-accent); stroke-dasharray:1 1; stroke-dashoffset:0;
  filter:drop-shadow(0 0 7px color-mix(in srgb, var(--pd-accent) calc(var(--pd-glow) * 100%), transparent)); }
.pd-arrow,.pd-dome{ fill:var(--pd-accent); }
.pd-arrow,.pd-canopy,.pd-check{
  filter:drop-shadow(0 0 8px color-mix(in srgb, var(--pd-accent) calc(var(--pd-glow) * 100%), transparent)); }
.pd-lines{ stroke:var(--pd-accent); stroke-width:2.4; stroke-linecap:round; }
.pd-check{ stroke:var(--pd-accent); stroke-width:9; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:1 1; stroke-dashoffset:1; opacity:0; }

.pd-btn{ position:absolute; z-index:1; left:50%; top:52.08%; width:30%; aspect-ratio:1;
  transform:translate(-50%,-50%); border:0; border-radius:50%; background:transparent; padding:0;
  cursor:pointer; -webkit-tap-highlight-color:transparent; outline:none;
  transition:top .4s var(--pd-ease), width .4s var(--pd-ease); }
.pd-btn:focus-visible{ box-shadow:0 0 0 2px transparent, 0 0 0 4px var(--pd-focus); }
.pd-root[data-state="idle"] .pd-btn:hover ~ .pd-svg .pd-hov,
.pd-root[data-state="idle"] .pd-btn:focus-visible ~ .pd-svg .pd-hov{ transform:scale(1.04); }
.pd-root[data-state="idle"] .pd-btn:active ~ .pd-svg .pd-hov{ transform:scale(.97); transition-duration:.15s; }
.pd-root[data-state="downloading"] .pd-btn,
.pd-root[data-state="landing"] .pd-btn,
.pd-root[data-state="rewind"] .pd-btn{ cursor:default; }
.pd-root[data-state="downloading"] .pd-btn:focus-visible,
.pd-root[data-state="landing"] .pd-btn:focus-visible{ box-shadow:none; }
.pd-root[data-state="complete"] .pd-btn{ top:55%; width:24%; }

.pd-pct,.pd-state{ position:absolute; left:0; right:0; margin:0; text-align:center; pointer-events:none; }
.pd-pct{ top:72.5%; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:clamp(12px,3vw,14px);
  font-weight:500; letter-spacing:.06em; font-variant-numeric:tabular-nums; color:var(--pd-muted);
  opacity:0; transition:opacity .35s var(--pd-soft); }
.pd-root[data-state="downloading"] .pd-pct,
.pd-root[data-state="landing"] .pd-pct,
.pd-root[data-state="complete"] .pd-pct{ opacity:1; }
.pd-state{ top:44.5%; font-size:clamp(12px,3vw,14px); font-weight:500; letter-spacing:.13em;
  text-transform:uppercase; color:var(--pd-muted); opacity:0; transform:translateY(6px);
  transition:opacity .4s var(--pd-soft), transform .4s var(--pd-ease); }
.pd-root[data-state="complete"] .pd-state{ opacity:1; transform:translateY(0); }

.pd-file{ margin:clamp(2px,1.4vw,10px) 0 0; display:flex; gap:10px; align-items:baseline; justify-content:center;
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:12px; letter-spacing:.04em; color:var(--pd-muted); }
.pd-size{ opacity:.7; }

@media (prefers-reduced-motion: reduce){
  .pd-hov,.pd-btn,.pd-pct,.pd-state{ transition-duration:.01ms; }
  .pd-root .pd-btn:hover ~ .pd-svg .pd-hov,
  .pd-root .pd-btn:active ~ .pd-svg .pd-hov{ transform:none; }
  .pd-state{ transform:none; }
}
`;
