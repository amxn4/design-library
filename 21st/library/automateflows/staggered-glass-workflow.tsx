"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

/* ------------------------------------------------------------------ */
/* Public types                                                        */
/* ------------------------------------------------------------------ */

export interface WorkflowStep {
  /** App or step name, used as the tile's accessible name. */
  name: string;
  /** Logo shown on the glass tile (SVG, PNG or data URI). Falls back to the name's first letter. */
  logo?: string;
  /** Optional CSS color for light passing through this block. */
  tint?: string;
  /** Lead-in of the decision shown above the lifted tile, e.g. "Email contains a". */
  reason: string;
  /** Highlighted end of the decision, e.g. "demo request". */
  result: string;
}

export interface StaggeredGlassWorkflowProps {
  /** Two to six steps, left to right. */
  steps?: readonly WorkflowStep[];
  /** Leave unset to follow reduced motion. Pass true for explicit playback or false for stills. */
  animated?: boolean;
  /** Seconds each step stays lifted. */
  stepDuration?: number;
  /** Alternate the tiles' heights. */
  staggered?: boolean;
  /** Depth of the glass blocks in SVG units (8 to 28). */
  thickness?: number;
  /** Follows shadcn light/dark ancestors or the system color scheme by default. */
  theme?: "system" | "light" | "dark";
  className?: string;
}

const DEFAULT_STEPS: readonly WorkflowStep[] = [
  { name: "Intake", reason: "Request", result: "received" },
  { name: "Validate", reason: "Details", result: "verified" },
  { name: "Route", reason: "Owner", result: "assigned" },
  { name: "Notify", reason: "Update", result: "sent" },
];

/* ------------------------------------------------------------------ */
/* Motion                                                              */
/* ------------------------------------------------------------------ */

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** Lift in, hold, settle, then send the signal to the next tile. */
function phaseAt(progress: number, still: boolean) {
  const time = still ? 0.5 : progress;
  const spread = smooth(time / 0.17) * (1 - smooth((time - 0.71) / 0.13));
  return { spread, flight: time >= 0.84, travel: Math.max(0, Math.min(1, (time - 0.84) / 0.16)) };
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function usePlayback(count: number, animated: boolean | undefined) {
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const [active, setActive] = useState(0);
  const progress = useRef(0);
  const select = useCallback((index: number) => {
    progress.current = 0;
    setActive(index);
  }, []);
  useEffect(() => {
    if (active >= count) select(0);
  }, [active, count, select]);
  return { active: Math.min(active, count - 1), progress, select, still: !(animated ?? !reduced) };
}

/* ------------------------------------------------------------------ */
/* Glass tile: a rounded square seen at an angle, with a solid wall.  */
/* ------------------------------------------------------------------ */

const HALF = 53, RADIUS = 16;
const ANGLE = (-17 * Math.PI) / 180;
const A = Math.cos(ANGLE), C = -Math.sin(ANGLE), B = -C * 0.73, D = A * 0.73;
const CORNERS = [[HALF - RADIUS, -HALF + RADIUS], [HALF - RADIUS, HALF - RADIUS], [-HALF + RADIUS, HALF - RADIUS], [-HALF + RADIUS, -HALF + RADIUS]];
const PERIMETER = CORNERS.flatMap(([x, y], corner) =>
  Array.from({ length: 17 }, (_, i) => {
    const t = ((corner - 1 + i / 16) * Math.PI) / 2;
    const u = x + RADIUS * Math.cos(t), w = y + RADIUS * Math.sin(t);
    return [72 + A * u + C * w, 64 + B * u + D * w];
  }),
);
const RIGHT = PERIMETER.reduce((best, p, i) => (p[0] > PERIMETER[best][0] ? i : best), 0);
const LEFT = PERIMETER.reduce((best, p, i) => (p[0] < PERIMETER[best][0] ? i : best), 0);
const NEAR = [...PERIMETER, ...PERIMETER].slice(RIGHT, (LEFT > RIGHT ? LEFT : LEFT + PERIMETER.length) + 1);
const contour = (points: number[][], z: number) => points.map(([x, y]) => x.toFixed(2) + " " + (y + z).toFixed(2)).join(" L");
const FACE = "matrix(" + [A, B, C, D, 72, 64].join(" ") + ")";

const v = (name: string) => `var(--sgw-${name})`;
const stop = (offset: number, name: string, opacity: number) => (
  <stop offset={offset} style={{ stopColor: v(name), stopOpacity: opacity }} />
);

function GlassTile({ step, thickness }: { step: WorkflowStep; thickness: number }) {
  const wall = "M" + contour(NEAR, 0) + " L" + contour([...NEAR].reverse(), thickness) + " Z";
  const id = "sgw" + useId().replace(/[^a-z0-9]/gi, "");
  const paint = (name: string) => `url(#${id}${name})`;
  return (
    <svg viewBox="0 0 144 144" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id={id + "wall"} x2="100%" y2="12%">
          {stop(0, "wall-hi", 0.8)}{stop(0.07, "wall-mid", 0.77)}{stop(0.28, "wall-lo", 0.83)}
          {stop(0.62, "wall-mid", 0.64)}{stop(0.84, "wall-lo", 0.8)}{stop(1, "wall-hi", 0.86)}
        </linearGradient>
        <linearGradient id={id + "face"} x2="90%" y2="100%">
          {stop(0, "face-hi", 0.37)}{stop(0.18, "face-lo", 0.17)}{stop(0.55, "face-lo", 0.09)}
          {stop(0.85, "face-lo", 0.15)}{stop(1, "face-hi", 0.31)}
        </linearGradient>
        <linearGradient id={id + "rim"} x2="86%" y2="100%">
          {stop(0, "rim-hi", 1)}{stop(0.27, "rim-hi", 0.67)}{stop(0.51, "rim-lo", 0.43)}{stop(0.8, "rim-hi", 0.63)}{stop(1, "rim-hi", 1)}
        </linearGradient>
        <linearGradient id={id + "sheen"} x2="1" y2=".24">
          {stop(0, "rim-hi", 0)}{stop(.38, "rim-hi", .04)}{stop(.5, "rim-hi", .42)}
          {stop(.53, "rim-hi", .18)}{stop(.61, "rim-hi", .02)}{stop(1, "rim-hi", 0)}
        </linearGradient>
        <linearGradient id={id + "fire"} x2="1" y2="0">
          {stop(0, "rim-hi", .08)}
          <stop offset=".23" stopColor="var(--tint)" />
          {stop(.42, "rim-hi", 1)}
          <stop offset=".72" stopColor="var(--tint)" />
          {stop(1, "rim-hi", .18)}
        </linearGradient>
        <clipPath id={id + "cut"}><rect x="-52" y="-52" width="104" height="104" rx="15" /></clipPath>
      </defs>
      <path d={wall} fill={paint("wall")} className="sgw-wall" strokeWidth=".75" />
      <path d={"M" + contour(NEAR, thickness - 2.4)} fill="none" className="sgw-seam" strokeWidth=".9" />
      <path d={wall} className="sgw-refraction" fill={paint("fire")} />
      <path d={"M" + contour(NEAR, thickness * .72)} fill="none" stroke={paint("fire")} strokeWidth="1.5" opacity="var(--open)" />
      <g transform={FACE}>
        <rect x="-53" y="-53" width="106" height="106" rx="16" className="sgw-cut" />
        <rect x="-53" y="-53" width="106" height="106" rx="16" fill={paint("face")} stroke={paint("rim")} strokeWidth="1.75" />
        <rect x="-50.5" y="-50.5" width="101" height="101" rx="14" fill="none" className="sgw-inner" strokeWidth=".8" />
        <g clipPath={paint("cut")}>
          <rect x="-105" y="-78" width="210" height="156" className="sgw-sheen" fill={paint("sheen")} />
        </g>
        <rect x="-53" y="-53" width="106" height="106" rx="16" pathLength="100" className="sgw-rim" />
        <rect x="-53" y="-53" width="106" height="106" rx="16" pathLength="100" className="sgw-fleck" />
        {step.logo ? (
          <image className="sgw-logo" x="-33" y="-33" width="66" height="66" href={step.logo} />
        ) : (
          <text className="sgw-monogram" textAnchor="middle" dominantBaseline="central">
            {step.name.trim().charAt(0).toUpperCase()}
          </text>
        )}
      </g>
      <circle data-port="in" cx={PERIMETER[LEFT][0]} cy={PERIMETER[LEFT][1] + thickness / 2} r=".2" opacity="0" />
      <circle data-port="out" cx={PERIMETER[RIGHT][0]} cy={PERIMETER[RIGHT][1] + thickness / 2} r=".2" opacity="0" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const STAGGER = [55, 71, 53, 68];
type Point = { x: number; y: number };

interface SceneProps {
  steps: readonly WorkflowStep[];
  active: number;
  progress: { current: number };
  still: boolean;
  staggered: boolean;
  thickness: number;
  stepDuration: number;
  onSelect: (index: number) => void;
}

function Scene({ steps, active, progress, still, staggered, thickness, stepDuration, onSelect }: SceneProps) {
  const stage = useRef<HTMLDivElement>(null);
  const step = steps[active];
  const count = steps.length;

  useEffect(() => {
    const el = stage.current!;
    const nodes = Array.from(el.querySelectorAll<HTMLButtonElement>(".sgw-node"));
    const wires = Array.from(el.querySelectorAll<SVGPathElement>(".sgw-wire"));
    const label = el.querySelector<HTMLElement>(".sgw-reason")!;
    const packet = el.querySelector<SVGGElement>(".sgw-packet");
    const head = packet?.querySelector<SVGGElement>(".sgw-head");
    const tile = nodes[active];
    const duration = (Number.isFinite(stepDuration) ? Math.max(stepDuration, 1) : 3.35) * 1000;
    let lift = 0, frame = 0, length = 0;
    let previous: number | undefined;
    let lastRise = -1;
    let ports: { input: Point; output: Point }[] = [];

    function measure() {
      const bounds = el.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      // Convert viewport positions back to local coordinates, including in scaled previews.
      const sx = el.clientWidth / bounds.width, sy = el.clientHeight / bounds.height;
      lift = Math.max(27, Math.min(60, el.clientWidth * 0.058));
      const station = tile.getBoundingClientRect();
      const center = (station.x + station.width / 2 - bounds.x) * sx;
      const baseline = (station.y + station.height / 2 - bounds.y) * sy;
      const x = Math.max(12, Math.min(el.clientWidth - label.offsetWidth - 12, center - label.offsetWidth / 2));
      const top = baseline - station.height * sy * .39 - label.offsetHeight - 15;
      lift = Math.max(0, Math.min(lift, top - 10));
      label.style.left = x + "px";
      label.style.top = Math.max(10, top - lift) + "px";
      label.style.setProperty("--anchor", center - x + "px");
      ports = nodes.map((node) => {
        const button = node.getBoundingClientRect();
        const body = node.querySelector(".sgw-block")!.getBoundingClientRect();
        const read = (port: string) => {
          const mark = node.querySelector('[data-port="' + port + '"]')!.getBoundingClientRect();
          return {
            x: (mark.x + mark.width / 2 - bounds.x) * sx,
            y: (mark.y + mark.height / 2 - body.y + button.y - bounds.y) * sy,
          };
        };
        return { input: read("in"), output: read("out") };
      });
      lastRise = -1;
      draw();
    }

    function draw() {
      if (!ports.length) return;
      const time = still ? .5 : progress.current;
      const { spread, flight, travel } = phaseAt(time, still);
      const rise = lift * spread;
      if (rise !== lastRise) {
        lastRise = rise;
        tile.style.setProperty("--rise", rise + "px");
        tile.style.setProperty("--open", String(spread));
        label.style.opacity = String(smooth((spread - .25) / .65));
        label.style.transform = "translateY(" + 5 * (1 - spread) + "px)";
        wires.forEach((wire, i) => {
          const start = ports[i].output, end = ports[i + 1].input;
          const y1 = start.y - (i === active ? rise : 0);
          const y2 = end.y - (i + 1 === active ? rise : 0);
          const mid = (start.x + end.x) / 2;
          const path = `M${start.x} ${y1} C${mid} ${y1} ${mid} ${y2} ${end.x} ${y2}`;
          wire.setAttribute("d", path);
          if (i === active && packet) {
            packet.querySelectorAll("path").forEach(p => p.setAttribute("d", path));
            length = 0;
          }
        });
      }
      // One reflection runs around the bevel while the decision is visible.
      tile.style.setProperty("--spin", String(-100 * time));
      tile.style.setProperty("--sweep", (smooth((time - .03) / .65) - .5) * 215 + "px");
      if (!packet || !head) return;
      packet.style.opacity = flight ? "1" : "0";
      if (flight) {
        const wire = wires[active];
        length ||= wire.getTotalLength();
        const p = wire.getPointAtLength(length * travel);
        head.setAttribute("transform", `translate(${p.x} ${p.y})`);
        packet.style.setProperty("--offset", String(-100 * travel));
      }
    }

    function tick(now: number) {
      if (!document.hidden && previous !== undefined) progress.current += Math.min(now - previous, 100) / duration;
      previous = now;
      if (progress.current >= 1) {
        onSelect((active + 1) % count);
        return;
      }
      draw();
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(label);
    measure();
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const key of ["--rise", "--open", "--spin", "--sweep"]) tile.style.removeProperty(key);
    };
  }, [active, progress, still, staggered, thickness, steps, count, stepDuration, onSelect]);

  return (
    <div ref={stage} className="sgw-scene" style={{ "--count": count } as CSSProperties}>
      <svg className="sgw-tracks" width="100%" height="100%" aria-hidden="true">
        {steps.slice(1).map((s, i) => (
          <path key={i + s.name} className="sgw-wire" data-passed={i < active || undefined} />
        ))}
        {active < count - 1 && (
          <g className="sgw-packet" style={{ "--tint": step.tint || v("signal") } as CSSProperties}>
            {[45, 32, 20, 9].map((size) => (
              <path key={size} pathLength="100" strokeDasharray={size + " 120"}
                style={{ strokeDashoffset: `calc(${size} + var(--offset, 0))` }} />
            ))}
            <g className="sgw-head"><circle r="3.4" /><circle r="1.7" /></g>
          </g>
        )}
      </svg>
      {steps.map((s, i) => (
        <button
          key={i + s.name}
          type="button"
          className="sgw-node"
          style={{
            "--x": ((i + .5) / count) * 100 + "%",
            "--y": staggered ? STAGGER[i % STAGGER.length] + "%" : "62%",
            "--tint": s.tint || v("signal"),
          } as CSSProperties}
          aria-label={s.name + ": " + s.reason + " " + s.result}
          aria-current={active === i ? "step" : undefined}
          onClick={() => onSelect(i)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            const next = (i + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
            stage.current?.querySelectorAll("button")[next].focus({ preventScroll: true });
            onSelect(next);
          }}
        >
          <span className="sgw-shadow" />
          <span className="sgw-caustic" />
          <span className="sgw-block"><GlassTile step={s} thickness={thickness} /></span>
        </button>
      ))}
      <span className="sgw-reason" aria-hidden="true">
        {step.reason} <strong>{step.result}</strong>
      </span>
    </div>
  );
}

/**
 * A row of angled glass blocks that lift one at a time to show the decision made at
 * each step, then pass a signal along the wire to the next. Click a block to jump to it.
 */
export function StaggeredGlassWorkflow({
  steps = DEFAULT_STEPS,
  animated,
  stepDuration = 3.35,
  staggered = true,
  thickness = 19,
  theme = "system",
  className,
}: StaggeredGlassWorkflowProps) {
  const list = useMemo(() => steps.length >= 2 ? steps.slice(0, 6) : DEFAULT_STEPS, [steps]);
  const depth = Number.isFinite(thickness) ? Math.max(8, Math.min(28, thickness)) : 19;
  const { active, progress, select, still } = usePlayback(list.length, animated);
  return (
    <section
      className={"sgw" + (className ? " " + className : "")}
      data-theme={theme}
      aria-label={"Workflow: " + list.map((s) => s.name).join(", ")}
    >
      <style>{STYLES}</style>
      <div className="sgw-stage" data-staggered={staggered || undefined}>
        <Scene
          steps={list}
          active={Math.min(active, list.length - 1)}
          progress={progress}
          still={still}
          staggered={staggered}
          stepDuration={stepDuration}
          thickness={depth}
          onSelect={select}
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Styles: theme tokens first, so light and dark share one rule set.  */
/* ------------------------------------------------------------------ */

const STYLES = `
.sgw {
  color-scheme: light dark;
  --sgw-canvas: light-dark(hsl(210 45% 98%), hsl(215 40% 10%));
  --sgw-ink: light-dark(hsl(216 49% 15%), hsl(206 64% 96%));
  --sgw-rule: color-mix(in srgb, var(--sgw-ink) 13%, transparent);
  --sgw-focus: light-dark(hsl(214 89% 44%), hsl(193 100% 80%));
  --sgw-bg: var(--sgw-canvas);
  --sgw-fg: var(--sgw-ink);
  --sgw-border: var(--sgw-rule);
  --sgw-ring: var(--sgw-focus);
}
.sgw[data-theme="system"] {
  --sgw-bg: var(--color-card, var(--color-background, var(--sgw-canvas)));
  --sgw-fg: var(--color-foreground, var(--sgw-ink));
  --sgw-border: var(--color-border, var(--sgw-rule));
  --sgw-ring: var(--color-ring, var(--sgw-focus));
}
.sgw[data-theme="light"], :where(.light, [data-theme="light"]) .sgw[data-theme="system"] { color-scheme: light; }
.sgw[data-theme="dark"], :where(.dark, [data-theme="dark"]) .sgw[data-theme="system"] { color-scheme: dark; }
.sgw {
  --sgw-wire: light-dark(hsl(204 30% 49%), hsl(198 48% 75%));
  --sgw-signal: light-dark(hsl(200 94% 44%), hsl(184 100% 75%));
  --sgw-shadow: light-dark(hsl(214 44% 37%), hsl(216 82% 3%));
  --sgw-wall-hi: light-dark(white, hsl(190 100% 91%));
  --sgw-wall-mid: light-dark(hsl(201 46% 83%), hsl(201 40% 43%));
  --sgw-wall-lo: light-dark(hsl(213 36% 66%), hsl(215 57% 19%));
  --sgw-wall-line: light-dark(hsl(208 40% 58%), hsl(201 77% 80%));
  --sgw-face-hi: light-dark(white, hsl(184 100% 94%));
  --sgw-face-lo: light-dark(hsl(203 52% 89%), hsl(209 67% 78%));
  --sgw-rim-hi: white;
  --sgw-rim-lo: var(--sgw-wall-line);
  --sgw-accent: light-dark(hsl(165 96% 23%), hsl(161 93% 77%));
  --sgw-tint-a: light-dark(hsl(193 82% 72% / .28), hsl(193 67% 40% / .29));
  --sgw-tint-b: light-dark(hsl(239 77% 76% / .22), hsl(240 67% 68% / .23));
  width: min(100%, 1020px); margin: auto; box-sizing: border-box; overflow: hidden;
  border: 1px solid var(--sgw-border); border-radius: clamp(16px, 2vw, 22px);
  color: var(--sgw-fg); container-type: inline-size;
  background:
    radial-gradient(ellipse at 86% 80%, var(--sgw-tint-b), transparent 54%),
    radial-gradient(ellipse at 16% 84%, var(--sgw-tint-a), transparent 59%),
    linear-gradient(140deg, transparent 18%, color-mix(in srgb, var(--sgw-wire) 6%, transparent) 54%, transparent 85%),
    var(--sgw-bg);
}
.sgw-stage { position: relative; height: clamp(190px, 34cqw, 345px); }
.sgw-stage[data-staggered] { height: clamp(200px, 37cqw, 376px); }
.sgw-scene {
  --tile: min(20cqw, calc(80cqw / var(--count)));
  position: relative; isolation: isolate; height: 100%;
}
.sgw-tracks { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sgw-tracks path { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.sgw-wire { stroke: var(--sgw-wire); stroke-width: 1.25; opacity: .57; }
.sgw-wire[data-passed] { stroke: var(--sgw-signal); opacity: .74; }
.sgw-packet { opacity: 0; stroke: var(--tint); filter: drop-shadow(0 0 3px var(--tint)); }
.sgw-packet path:nth-child(1) { stroke-width: 5; opacity: .23; }
.sgw-packet path:nth-child(2) { stroke-width: 3.3; opacity: .7; }
.sgw-packet path:nth-child(3) { stroke-width: 2.6; }
.sgw-packet path:nth-child(4) { stroke: var(--sgw-rim-hi); stroke-width: 1.3; }
.sgw-head { fill: var(--tint); stroke: none; }
.sgw-head circle + circle { fill: var(--sgw-rim-hi); }
.sgw-node {
  --open: 0; --rise: 0px;
  position: absolute; left: var(--x); top: var(--y); width: var(--tile); aspect-ratio: 1;
  transform: translate(-50%, -50%); appearance: none; border: 0; padding: 0; border-radius: 26%;
  background: transparent; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
}
.sgw-node:focus-visible { outline: none; }
.sgw-node:focus-visible .sgw-block { outline: 2px solid var(--sgw-ring); outline-offset: 1px; border-radius: 24%; }
.sgw-shadow, .sgw-block, .sgw-caustic { position: absolute; display: block; }
.sgw-shadow {
  inset: 58% 12% 1%; border-radius: 42%; transform: rotate(-12deg); pointer-events: none;
  background: var(--sgw-shadow); opacity: calc(.32 - .15 * var(--open));
  filter: blur(clamp(4px, 1cqw, 12px));
}
.sgw-caustic {
  inset: 51% 6% -5%; pointer-events: none; border-radius: 50%; transform: rotate(-12deg);
  background: radial-gradient(closest-side, var(--tint) 7%, transparent 98%);
  opacity: calc(.33 * var(--open)); filter: blur(clamp(3px, .58cqw, 7px));
}
.sgw-block { inset: 0; transform: translateY(calc(0px - var(--rise))); }
.sgw-block svg { display: block; }
.sgw-cut { fill: light-dark(hsl(206 100% 99% / .58), hsl(209 48% 24% / .25)); stroke: var(--sgw-wall-line); stroke-width: 2.25; stroke-opacity: .49; }
.sgw-wall { stroke: var(--sgw-wall-line); stroke-opacity: .64; }
.sgw-refraction { opacity: calc(.52 * var(--open)); }
.sgw-seam { stroke: var(--sgw-wall-line); stroke-opacity: .65; }
.sgw-inner { stroke: var(--sgw-rim-hi); stroke-opacity: .42; }
.sgw-sheen { transform: translateX(var(--sweep, -110px)); opacity: calc(.76 * var(--open)); }
.sgw-rim, .sgw-fleck { fill: none; opacity: var(--open); stroke-linecap: round; stroke-dashoffset: var(--spin, 0); }
.sgw-rim { stroke: var(--tint); stroke-width: 1.5; stroke-dasharray: 24 76; filter: drop-shadow(0 0 2px var(--tint)); }
.sgw-fleck { stroke: var(--sgw-rim-hi); stroke-width: 1.25; stroke-dasharray: 7 93; }
.sgw-logo { filter: drop-shadow(0 3px 2px color-mix(in srgb, var(--sgw-shadow) 19%, transparent)); }
.sgw-node:hover .sgw-inner { stroke: var(--tint); stroke-opacity: .8; }
.sgw-monogram { fill: var(--sgw-fg); font-size: 44px; font-weight: 600; letter-spacing: -.02em; }
.sgw-reason {
  position: absolute; width: max-content; max-width: calc(100% - 24px); overflow-wrap: anywhere;
  text-wrap: balance; text-align: center; pointer-events: none; opacity: 0;
  font-size: clamp(12px, 1.7cqw, 16px); line-height: 1.35; font-weight: 480; letter-spacing: -.015em;
}
.sgw-reason strong { font-weight: 650; color: var(--sgw-accent); }
.sgw-reason::after {
  content: ""; position: absolute; top: calc(100% + 4px); left: var(--anchor); width: 1px; height: 12px;
  background: linear-gradient(var(--sgw-wire), transparent);
}
@media (forced-colors: active) {
  .sgw-node { outline: 1px solid ButtonText; }
  .sgw-node:focus-visible .sgw-block { outline-color: Highlight; }
}
`;

export default StaggeredGlassWorkflow;
