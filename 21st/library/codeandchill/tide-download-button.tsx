/**
 * Tide — Animated Download Button with Progress Ring, a free piece by Code and Chill.
 * Full version: 3 more skins, cancel/fail states and real downloads: https://codeandchill.store/components/tide?utm_source=21st&utm_medium=code
 */
import { useCallback, useEffect, useRef, useState } from "react";

/* =========================================================================
   Tide: a download button whose arrow lies down and becomes the file.

   One stroke, start to finish. The glyph is never swapped for another icon:
   it is a single open polyline redrawn every frame as an arrowhead, a flat
   surface, a travelling wave and a checkmark. All four are the same three
   points, so every morph is one lerp of three points.

   The ripple is the transfer rate, not a loading loop: its height follows
   how fast the readout is moving, so it is choppy while bytes pour in and
   goes glassy as the file finishes, just before the check stands up.

   This version runs a simulated download (no network) through one complete
   path: idle → dive → run → seal → done → rise → idle.
   ========================================================================= */

export type TidePhase = "idle" | "dive" | "run" | "seal" | "done" | "rise";

export interface TideDownloadButtonProps {
  /** File name shown above the meta line and used in the accessible name. */
  fileName?: string;
  /** One quiet line about the file. */
  fileMeta?: string;
  /** Size reported when the download lands, e.g. "24.6 MB". */
  fileSize?: string;
  /** How long the simulated transfer takes, in ms. */
  durationMs?: number;
  /** How long the checkmark stays up before the arrow returns, in ms. */
  holdMs?: number;
  /** Surrounding card and caption colours. The disc itself is always sapphire. */
  theme?: "dark" | "light";
  /** Called once the checkmark has landed. */
  onComplete?: () => void;
  className?: string;
}

/* ---- the geometry ------------------------------------------------------
   viewBox "-50 -50 100 100": the centre of the dial is the origin. */
type Pt = readonly [number, number];
type Shape = readonly [Pt, Pt, Pt];

const TAU = Math.PI * 2;
const R = 47.6; // the ring is the button's own rim
const CIRC = TAU * R;

const ARROW: Shape = [[-15.9, 3.4], [0, 22], [15.9, 3.4]];
const SURF: Shape = [[-25.8, 4], [0, 4], [25.8, 4]];
const CHECK: Shape = [[-18, -0.3], [-3.8, 13.1], [20.4, -9.8]];

const STEM_LEN = 45.4;
const WAVE_LEN = 43;
const AMP_MAX = 4;
const CREST_G = 3; // how sharply the water calms as the rate falls off
const CREST_AT = 0.3; // fraction-of-file per second that gives full crest
const SEG = 30;
const PIP_R = 1.85; // half the ring's stroke: the point lands as its round cap
const PIP_SWELL = 1.25;

/* The beats, in ms. Calm and smooth: no overshoot anywhere. */
const T = { dive: 420, pip: 290, seal: 400, rise: 460 };

/* ---- easings ----------------------------------------------------------- */
type Ease = (t: number) => number;
const out: Ease = (t) => 1 - (1 - t) ** 3;
const inC: Ease = (t) => t * t * t;
const io: Ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out25: Ease = (t) => 1 - (1 - t) ** 2.5; // the point's flight to the ring

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const mixSh = (A: Shape, B: Shape, t: number): Shape =>
  t <= 0 ? A : t >= 1 ? B : [mixPt(A[0], B[0], t), mixPt(A[1], B[1], t), mixPt(A[2], B[2], t)];

/* One animatable number. It captures `from` when `to()` is called. */
class Channel {
  v: number; a: number; b: number; t = 1; d = 0; e: Ease = out;
  constructor(v: number) { this.v = this.a = this.b = v; }
  to(b: number, d: number, e: Ease, instant: boolean) {
    this.a = this.v; this.b = b; this.d = d; this.e = e;
    if (d > 0 && !instant) this.t = 0; else { this.t = 1; this.v = b; }
  }
  set(v: number) { this.v = this.a = this.b = v; this.t = 1; }
  tick(dt: number) {
    if (this.t >= 1) return false;
    this.t = Math.min(1, this.t + dt / this.d);
    this.v = this.a + (this.b - this.a) * this.e(this.t);
    return true;
  }
}

/* Sample the polyline. The knot is an exact sample, so the round line join
   has a real vertex and the corner of the check stays a corner. */
function bladePath(sh: Shape, amp: number, phase: number) {
  const [p0, p1, p2] = sh;
  let d = "M";
  const put = ([x, y]: Pt) => {
    const yy = amp ? y + amp * Math.sin((TAU * x) / WAVE_LEN - phase) : y;
    d += `${x.toFixed(2)} ${yy.toFixed(2)}L`;
  };
  for (let j = 0; j <= SEG; j++) put(mixPt(p0, p1, j / SEG));
  for (let j = 1; j <= SEG; j++) put(mixPt(p1, p2, j / SEG));
  return d.slice(0, -1);
}

/* The shaft hangs off the apex and shrinks about its own middle, so it reads
   as swallowed by the head on the way down. */
function stemPath(apexY: number, k: number, dy: number) {
  if (k <= 0.012) return "";
  const mid = apexY + dy - STEM_LEN / 2;
  const half = (STEM_LEN * k) / 2;
  return `M0 ${(mid - half).toFixed(2)}L0 ${(mid + half).toFixed(2)}`;
}

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STYLES = `
.td-root{
  --td-fill:#0058d4; --td-on:#ffffff; --td-track:rgba(255,255,255,.24);
  --td-e-out:cubic-bezier(.22,1,.36,1);
  font-family:"Inter Tight",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
}
.td-dark{ --td-ink:#eef1fb; --td-muted:rgba(238,241,251,.68); --td-dim:rgba(238,241,251,.6);
  --td-line:rgba(238,241,251,.12); --td-card-a:rgba(238,241,251,.045); --td-card-b:rgba(238,241,251,.015);
  --td-ok:#8fe6c0; --td-ring:#ffffff; }
.td-light{ --td-ink:#0b1a2b; --td-muted:rgba(11,26,43,.68); --td-dim:rgba(11,26,43,.62);
  --td-line:rgba(11,26,43,.12); --td-card-a:rgba(255,255,255,.78); --td-card-b:rgba(255,255,255,.55);
  --td-ok:#0b7a4e; --td-ring:#0058d4; }
.td-card{
  display:flex; align-items:center; justify-content:center; flex-wrap:wrap;
  gap:clamp(22px,5vw,54px);
  padding:clamp(20px,2.6vw,28px) clamp(22px,4vw,40px);
  border:1px solid var(--td-line); border-radius:26px; color:var(--td-ink);
  background:linear-gradient(180deg,var(--td-card-a),var(--td-card-b));
  max-width:100%;
}
.td-light .td-card{ box-shadow:0 18px 40px -24px rgba(11,26,43,.28); }
.td-file{ display:grid; gap:.4em; max-width:26ch; min-width:0; }
.td-name{ font-size:clamp(1.15rem,2.6vw,1.5rem); font-weight:600; letter-spacing:-.02em; overflow-wrap:anywhere; }
.td-meta{ font-size:.86rem; color:var(--td-muted); line-height:1.5; }
.td-tide{ --size:160px; display:inline-grid; justify-items:center; gap:.95em; }
.td-btn{
  width:var(--size); height:var(--size); display:grid; place-items:center;
  padding:0; border:0; border-radius:50%; cursor:pointer;
  -webkit-tap-highlight-color:transparent; background:var(--td-fill);
  box-shadow:0 calc(var(--size)*.085) calc(var(--size)*.15) calc(var(--size)*-.085) rgba(0,0,0,.55);
  transition:transform .4s var(--td-e-out), background-color .4s var(--td-e-out);
}
@media (hover:hover){
  .td-btn:hover{ transform:scale(1.035); background:color-mix(in srgb,var(--td-fill) 92%,#ffffff); }
}
.td-btn:focus-visible{ outline:2px solid var(--td-ring); outline-offset:5px; }
.td-dial{ display:block; width:84%; height:84%; overflow:visible; }
.td-track{ fill:none; stroke:var(--td-track); stroke-width:3.7; }
.td-arc{ fill:none; stroke:var(--td-on); stroke-width:3.7; stroke-linecap:round; }
.td-pip{ fill:var(--td-on); }
.td-stem,.td-blade{ fill:none; stroke:var(--td-on); stroke-width:2.9; stroke-linecap:round; stroke-linejoin:round; }
.td-pct{ fill:var(--td-on); font:600 7.6px/1 "Inter Tight",ui-sans-serif,system-ui,sans-serif;
  font-variant-numeric:tabular-nums; letter-spacing:.015em; opacity:0; transition:opacity .35s var(--td-e-out); }
.td-tide[data-state="run"] .td-pct{ opacity:.94; }
.td-status{ min-height:1.5em; font-size:.82rem; font-weight:500; letter-spacing:.01em;
  color:var(--td-dim); transition:color .4s var(--td-e-out); }
.td-tide[data-state="seal"] .td-status,.td-tide[data-state="done"] .td-status{ color:var(--td-ok); }
.td-sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
@media (max-width:560px){
  .td-card{ flex-direction:column; text-align:center; }
  .td-file{ max-width:30ch; }
  .td-tide{ --size:140px; }
}
@media (forced-colors:active){
  .td-btn{ background:ButtonFace; box-shadow:none; border:1px solid ButtonText; }
  .td-root{ --td-on:ButtonText; --td-track:GrayText; }
}
@media (prefers-reduced-motion:reduce){
  .td-btn,.td-pct,.td-status{ transition:none; }
  .td-btn:hover{ transform:none; }
}
`;

export default function TideDownloadButton({
  fileName = "tide-kit.zip",
  fileMeta = "The component, its stylesheet and a demo page · ZIP",
  fileSize = "24.6 MB",
  durationMs = 3000,
  holdMs = 2000,
  theme = "light",
  onComplete,
  className = "",
}: TideDownloadButtonProps) {
  const [phase, setPhase] = useState<TidePhase>("idle");
  const [status, setStatus] = useState("Press to download");

  const bladeRef = useRef<SVGPathElement>(null);
  const stemRef = useRef<SVGPathElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const pipRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<SVGTextElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);

  /* latest props, read by the engine without restarting it */
  const opts = useRef({ fileSize, durationMs, holdMs, onComplete });
  opts.current = { fileSize, durationMs, holdMs, onComplete };

  const api = useRef<{ press: () => void } | null>(null);

  useEffect(() => {
    const open = new Channel(0); // 0 arrowhead → 1 surface
    const fold = new Channel(0); // 0 surface → 1 check
    const stemK = new Channel(1); // shaft length, fraction of rest
    const stemY = new Channel(0); // shaft offset, for the fall back in
    const stemO = new Channel(1); // shaft opacity
    const arc = new Channel(0); // fraction of the ring drawn
    const amp = new Channel(0); // crest height, dial units
    const pip = new Channel(0); // 0 on the rope → 1 on the ring
    const all = [open, fold, stemK, stemY, stemO, arc, amp, pip];

    let state: TidePhase = "idle";
    let bead = false, flying = false, sealing = false, reduced = false;
    let phaseW = 0, raf = 0, last = 0, runT0 = 0, shown = 0, rateS = 0, splash = 0, said = -1;
    let timers: number[] = [];
    let alive = true;

    const later = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (alive) fn();
      }, reduced ? 0 : Math.max(0, ms));
      timers.push(id);
    };

    const set = (next: TidePhase) => {
      state = next;
      setPhase(next);
      kick();
    };

    /* The transfer. A fast network that opens quickly and tapers, paced by an
       eased floor so the readout always shows the file arriving. */
    const pace = (x: number) => 1 - (1 - clamp(x)) ** 1.8;
    const net = (u: number) => 1 - (1 - clamp(u)) ** 1.7;

    function advance(dt: number) {
      if (state !== "run") return;
      const dur = Math.max(600, opts.current.durationMs);
      const el = performance.now() - runT0;
      const ratio = net(el / (dur * 0.87));
      const prev = shown;
      shown = Math.max(shown, Math.min(ratio, pace(el / dur)));
      arc.set(shown);

      /* rate → ripple: fast attack, slower release */
      const inst = dt > 0 ? ((shown - prev) / dt) * 1000 : 0;
      rateS += (inst - rateS) * (inst > rateS ? 0.14 : 0.1);
      splash *= 0.94;
      amp.set(reduced ? 0 : Math.min(AMP_MAX, AMP_MAX * clamp(rateS / CREST_AT) ** CREST_G + splash));

      const pc = Math.round(shown * 100);
      if (pc !== said && meterRef.current) {
        meterRef.current.setAttribute("aria-valuenow", String(pc));
        said = pc;
      }
      if (shown >= 0.999 && !sealing) seal();
    }

    function draw(dt: number) {
      let moving = false;
      for (const c of all) moving = c.tick(dt) || moving;

      const a = amp.v;
      if (a > 0.01) {
        phaseW += (0.9 + 2.6 * (a / AMP_MAX)) * dt * 0.001 * TAU; // hit harder, not just higher
        moving = true;
      }

      const sh = mixSh(mixSh(ARROW, SURF, open.v), CHECK, fold.v);
      bladeRef.current?.setAttribute("d", bladePath(sh, a, phaseW));
      const stem = stemRef.current;
      if (stem) {
        stem.setAttribute("d", stemPath(sh[1][1], stemK.v, stemY.v));
        stem.setAttribute("opacity", stemO.v.toFixed(3));
      }

      /* while filling, the ring always draws at least its round cap */
      const drawn = bead ? Math.max(arc.v, 0.0035) : arc.v;
      arcRef.current?.setAttribute("stroke-dashoffset", (CIRC * (1 - drawn)).toFixed(3));

      const p = pipRef.current;
      if (p) {
        p.setAttribute("opacity", flying ? "1" : "0");
        if (flying) {
          p.setAttribute("cy", mix(SURF[1][1], -R, pip.v).toFixed(2));
          const bulge = Math.pow(Math.sin(Math.PI * pip.v), 0.55);
          p.setAttribute("r", (PIP_R + PIP_SWELL * bulge).toFixed(2));
        }
      }
      if (pctRef.current) pctRef.current.textContent = `${Math.round(arc.v * 100)}%`;
      return moving;
    }

    function loop(t: number) {
      const dt = last ? Math.min(64, t - last) : 16.7;
      last = t;
      advance(dt);
      const moving = draw(dt);
      if (moving || (state !== "idle" && state !== "done")) raf = requestAnimationFrame(loop);
      else { raf = 0; last = 0; }
    }
    function kick() {
      if (!raf && alive) { last = 0; raf = requestAnimationFrame(loop); }
    }

    /* ---- the beats ---------------------------------------------------- */
    function press() {
      if (state === "done") { timers.forEach(clearTimeout); timers = []; rise(); return; }
      if (state !== "idle") return;
      reduced = prefersReduced();
      shown = 0; rateS = 0; said = -1; sealing = false; flying = false; bead = false;
      arc.set(0); fold.set(0); pip.set(0); stemY.set(0); stemO.set(1);
      if (meterRef.current) { meterRef.current.hidden = false; meterRef.current.setAttribute("aria-valuenow", "0"); }

      /* the dive: the shaft is swallowed, the head opens flat and strikes */
      set("dive");
      setStatus("Receiving…");
      splash = reduced ? 0 : 2.8;
      stemK.to(0, T.dive * 0.62, inC, reduced);
      open.to(1, T.dive, out, reduced);

      const startRun = () => {
        flying = false;
        bead = true; // the point is the ring's cap from here
        runT0 = performance.now();
        set("run");
      };
      if (reduced) { startRun(); return; }

      /* a point leaves the rope and rises straight up to land on the ring */
      later(T.dive * 0.82, () => {
        flying = true;
        pip.set(0);
        pip.to(1, T.pip, out25, false);
        kick();
        later(T.pip, startRun);
      });
    }

    function seal() {
      sealing = true;
      set("seal");
      amp.to(0, 260, out, reduced);
      arc.to(1, 200, out, reduced);
      if (meterRef.current) meterRef.current.hidden = true;
      later(300, () => {
        /* the flat line stands back up as a check */
        fold.to(1, T.seal, out, reduced);
        setStatus(`Saved · ${opts.current.fileSize}`);
        kick();
        later(T.seal, () => {
          set("done");
          opts.current.onComplete?.();
          later(opts.current.holdMs, rise);
        });
      });
    }

    function rise() {
      set("rise");
      bead = false; // the ring may now rewind all the way out
      arc.to(0, T.rise * 0.95, io, reduced);
      fold.to(0, T.rise * 0.55, out, reduced);
      later(T.rise * 0.42, () => {
        /* the shaft drops back in from above */
        stemY.set(reduced ? 0 : -18);
        stemK.set(1);
        stemO.set(reduced ? 1 : 0);
        stemO.to(1, 180, out, reduced);
        open.to(0, T.rise * 0.72, out, reduced);
        stemY.to(0, T.rise * 0.78, out, reduced);
        kick();
        later(T.rise * 0.86, () => {
          setStatus("Press to download");
          set("idle");
        });
      });
    }

    api.current = { press };
    arcRef.current?.setAttribute("stroke-dasharray", CIRC.toFixed(3));
    draw(0);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      api.current = null;
    };
  }, []);

  const onClick = useCallback(() => api.current?.press(), []);
  const busy = phase !== "idle" && phase !== "done";
  const label = phase === "done" ? `Downloaded ${fileName}. Press to reset` : `Download ${fileName}`;

  return (
    <div className={`td-root ${theme === "light" ? "td-light" : "td-dark"} ${className}`}>
      <style>{STYLES}</style>
      <div className="td-card">
        <div className="td-file">
          <p className="td-name">{fileName}</p>
          <p className="td-meta">{fileMeta}</p>
        </div>

        <div className="td-tide" data-state={phase}>
          <button
            type="button"
            className="td-btn"
            aria-label={label}
            aria-busy={busy || undefined}
            onClick={onClick}
          >
            <svg className="td-dial" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
              <circle className="td-track" cx="0" cy="0" r={R} />
              <circle ref={arcRef} className="td-arc" cx="0" cy="0" r={R} transform="rotate(-90)" />
              <circle ref={pipRef} className="td-pip" cx="0" cy="4" r={PIP_R} opacity="0" />
              <path ref={stemRef} className="td-stem" d="M0 -23.4L0 22" />
              <path ref={bladeRef} className="td-blade" d="M-15.9 3.4L0 22L15.9 3.4" />
              <text ref={pctRef} className="td-pct" x="0" y="25.9" textAnchor="middle" />
            </svg>
          </button>
          {/* a sibling of the button, so assistive tech can see it */}
          <span
            ref={meterRef}
            className="td-sr"
            role="progressbar"
            aria-label={`Downloading ${fileName}`}
            aria-valuemin={0}
            aria-valuemax={100}
            hidden
          />
          <span className="td-status" role="status" aria-live="polite">
            {status}
          </span>
        </div>
      </div>
    </div>
  );
}
