"use client";

import * as React from "react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

/* ------------------------------------------------------------------ */
/* Public types                                                        */
/* ------------------------------------------------------------------ */

/** One kind of incoming message and everything the router does with it. */
export interface PrismBeamRequest {
  /** Caption on the input card, e.g. "Demo request". */
  label: string;
  /** What the intent check reports once it has run. */
  intent: string;
  /** What the contact lookup reports once it has run. */
  contact: string;
  /** Caption on this request's action card before it runs, e.g. "Create lead". */
  action: string;
  /** Caption on the action card once it has run, e.g. "Lead created". */
  actionDone: string;
  /** Caption on the notify card once the message is delivered, e.g. "Sent to #sales". */
  notified: string;
}

/** Optional image URLs (SVG, PNG, data URIs). Any icon left out uses a built-in line glyph. */
export interface PrismBeamIcons {
  inputs?: string;
  intent?: string;
  contact?: string;
  hub?: string;
  actions?: readonly [string | undefined, string | undefined];
  notify?: string;
}

export interface PrismBeamRouterProps {
  /** The two request types the router can trace. */
  requests?: readonly [PrismBeamRequest, PrismBeamRequest];
  /** Idle captions for the two parallel checks. */
  checks?: { intent: string; contact: string };
  /** Name under the hub (wide layout only). */
  hubLabel?: string;
  /** Idle caption on the final notify card. */
  notifyLabel?: string;
  icons?: PrismBeamIcons;
  /** Leave unset to follow reduced motion. Pass true for explicit playback or false for stills. */
  animated?: boolean;
  /** Which request plays first. */
  initialRequest?: 0 | 1;
  /** Seconds for one full trace. */
  cycleSeconds?: number;
  /** Follows shadcn light/dark ancestors or the system color scheme by default. */
  theme?: "system" | "light" | "dark";
  className?: string;
}

/* ------------------------------------------------------------------ */
/* Defaults                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_REQUESTS: readonly [PrismBeamRequest, PrismBeamRequest] = [
  { label: "New request", intent: "New inquiry", contact: "No match", action: "Add contact",
    actionDone: "Contact added", notified: "Team notified" },
  { label: "Follow-up", intent: "Follow-up", contact: "Match found", action: "Assign owner",
    actionDone: "Owner assigned", notified: "Owner notified" },
];
const DEFAULT_CHECKS = { intent: "Read intent", contact: "Find contact" };

/* ------------------------------------------------------------------ */
/* Layout and timing                                                   */
/* ------------------------------------------------------------------ */

type Slot = 0 | 1;
type NodeId = "inA" | "inB" | "intent" | "contact" | "router" | "outA" | "outB" | "notify";
type Tone = "mail" | "intent" | "contact" | "outA" | "outB";
type Point = readonly [number, number];
type Route = { id: string; path: string; from: number; to: number; tone: Tone };
type Diagram = {
  width: number;
  height: number;
  points: Record<NodeId, Point>;
  fork: Point;
  cardWidth: number;
  cardHeight: number;
  radius: number;
};

const INPUTS: readonly [NodeId, NodeId] = ["inA", "inB"];
const OUTPUTS: readonly [NodeId, NodeId] = ["outA", "outB"];

type Format = "portrait" | "compact" | "wide";
const diagram = (format: Format): Diagram =>
  format === "portrait"
    ? {
        width: 376, height: 556, cardWidth: 140, cardHeight: 62, radius: 50, fork: [188, 106],
        points: {
          inA: [88, 49], inB: [288, 49], intent: [88, 166], contact: [288, 166],
          router: [188, 280], outA: [88, 390], outB: [288, 390], notify: [188, 499],
        },
      }
    : {
        width: 1040, height: 374, cardWidth: format === "compact" ? 158 : 144,
        cardHeight: format === "compact" ? 94 : 82, radius: 72, fork: [202, 189],
        points: {
          inA: [91, 108], inB: [91, 270], intent: [310, 94], contact: [310, 279],
          router: [532, 188], outA: [745, 103], outB: [745, 267], notify: [944, 189],
        },
      };

/** Beat sheet for an 8.6 s trace; scaled to `cycleSeconds`. */
const BASE_CYCLE = 8.6;
const BASE_BEATS = {
  start: 0.25, fork: 1.15, intent: 2.42, contact: 3.06, intentAtHub: 3.61,
  contactAtHub: 4.24, choose: 4.73, action: 5.82, send: 6.32, delivered: 7.38, turn: 0.49,
};
type Beats = typeof BASE_BEATS;
const scaleBeats = (cycle: number): Beats => {
  const k = cycle / BASE_CYCLE;
  return Object.fromEntries(Object.entries(BASE_BEATS).map(([key, v]) => [key, v * k])) as Beats;
};

function buildRoutes(layout: Diagram, portrait: boolean, active: Slot, b: Beats): Route[] {
  const { points, cardWidth, cardHeight, radius, fork } = layout;
  const port = (id: NodeId, side: -1 | 1, offset = 0): Point => {
    const [x, y] = points[id];
    const extent = id === "router" ? radius : portrait ? cardHeight / 2 : cardWidth / 2;
    return portrait ? [x + offset, y + side * extent] : [x + side * extent, y + offset];
  };
  const trace = (id: string, [x, y]: Point, [u, v]: Point, from: number, to: number, tone: Tone): Route => {
    const mid = portrait ? (y + v) / 2 : (x + u) / 2;
    const path = portrait
      ? `M${x} ${y} C${x} ${mid} ${u} ${mid} ${u} ${v}`
      : `M${x} ${y} C${mid} ${y} ${mid} ${v} ${u} ${v}`;
    return { id, path, from, to, tone };
  };
  const when = (slot: Slot, t: number) => (slot === active ? t : Infinity);
  const routes: Route[] = [];
  ([0, 1] as const).forEach((slot) => {
    routes.push(trace(INPUTS[slot], port(INPUTS[slot], 1), fork, when(slot, b.start), b.fork, "mail"));
  });
  routes.push(
    trace("fork-intent", fork, port("intent", -1), b.fork, b.intent, "intent"),
    trace("fork-contact", fork, port("contact", -1), b.fork, b.contact, "contact"),
    trace("intent-router", port("intent", 1), port("router", -1, -15), b.intent + b.turn * .37, b.intentAtHub, "intent"),
    trace("contact-router", port("contact", 1), port("router", -1, 15), b.contact + b.turn * .37, b.contactAtHub, "contact"),
  );
  ([0, 1] as const).forEach((slot) => {
    const out = OUTPUTS[slot];
    const lane = slot === 0 ? -1 : 1;
    const tone: Tone = slot === 0 ? "outA" : "outB";
    routes.push(
      trace("router-" + out, port("router", 1, lane * 15), port(out, -1), when(slot, b.choose), b.action, tone),
      trace(out + "-notify", port(out, 1), port("notify", -1, lane * 10), when(slot, b.send), b.delivered, tone),
    );
  });
  return routes;
}

function captionsAt(
  t: number,
  active: Slot,
  requests: readonly [PrismBeamRequest, PrismBeamRequest],
  checks: { intent: string; contact: string },
  hubLabel: string,
  notifyLabel: string,
  b: Beats,
): Record<NodeId, string> {
  const r = requests[active];
  const action = (slot: Slot) => (slot === active && t >= b.action ? requests[slot].actionDone : requests[slot].action);
  return {
    inA: requests[0].label,
    inB: requests[1].label,
    intent: t < b.intent ? checks.intent : r.intent,
    contact: t < b.contact ? checks.contact : r.contact,
    router: hubLabel,
    outA: action(0),
    outB: action(1),
    notify: t >= b.delivered ? r.notified : notifyLabel,
  };
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

const v = (name: string) => `var(--pbr-${name})`;
const stop = (offset: number, name: string, opacity?: number) => (
  <stop offset={offset} style={{ stopColor: v(name), stopOpacity: opacity }} />
);

function Materials({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id + "face"} x2=".85" y2="1">
        {stop(0, "face-1")}{stop(0.17, "face-2")}{stop(0.69, "face-3")}{stop(1, "face-4")}
      </linearGradient>
      <linearGradient id={id + "side"} x2=".85" y2=".28">
        {stop(0, "side-1")}{stop(0.12, "side-2")}{stop(0.48, "side-3")}{stop(0.83, "side-2")}{stop(1, "side-1")}
      </linearGradient>
      <linearGradient id={id + "edge"} x2=".72" y2="1">
        {stop(0, "edge-1")}{stop(0.19, "edge-2")}{stop(0.45, "edge-3")}{stop(0.77, "edge-2")}{stop(1, "edge-1")}
      </linearGradient>
      <linearGradient id={id + "glass"} x2=".9" y2="1">
        {stop(0, "glass-hi", 0.34)}{stop(0.27, "glass-lo", 0.07)}{stop(0.64, "glass-lo", 0.06)}{stop(1, "glass-hi", 0.34)}
      </linearGradient>
      <radialGradient id={id + "lens"} cx=".38" cy=".26" r=".86">
        {stop(0, "lens-1")}{stop(0.56, "lens-2")}{stop(0.83, "lens-3")}{stop(1, "lens-1")}
      </radialGradient>
      <radialGradient id={id + "pool"}>
        {stop(0, "pool", 0.22)}{stop(1, "pool", 0)}
      </radialGradient>
      <linearGradient id={id + "facet"} x2=".42" y2="1">
        {stop(0, "core", .76)}{stop(.28, "glass-hi", .06)}{stop(.58, "lens-1", .1)}{stop(1, "glass-hi", .56)}
      </linearGradient>
      <linearGradient id={id + "flash"} x2="1" y2=".3">
        {stop(0, "core", 0)}{stop(.49, "core", .34)}{stop(.52, "core", .16)}{stop(1, "core", 0)}
      </linearGradient>
      <pattern id={id + "grid"} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".7" style={{ fill: v("dot") }} />
      </pattern>
      <filter id={id + "glow"} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
    </defs>
  );
}

type GlyphKind = "mail" | "scan" | "search" | "plus" | "check" | "bell" | "split";
const GLYPH: Record<NodeId, GlyphKind> = {
  inA: "mail", inB: "mail", intent: "scan", contact: "search",
  router: "split", outA: "plus", outB: "check", notify: "bell",
};

function Glyph({ kind, size, href }: { kind: GlyphKind; size: number; href?: string }) {
  if (href) return <image href={href} x={-size / 2} y={-size / 2} width={size} height={size} />;
  const person = (
    <>
      <circle cx="13" cy="11" r="4.4" />
      <path d="M4.5 25v-2a7 7 0 0 1 7-7h3.2a7 7 0 0 1 4.2 1.4" />
    </>
  );
  const paths: Record<GlyphKind, React.ReactNode> = {
    mail: (
      <>
        <rect x="4" y="7.5" width="24" height="17" rx="3" />
        <path d="m5 9.5 11 8 11-8" />
      </>
    ),
    scan: (
      <>
        <path d="M5 12V7a2 2 0 0 1 2-2h5m8 0h5a2 2 0 0 1 2 2v5m0 8v5a2 2 0 0 1-2 2h-5m-8 0H7a2 2 0 0 1-2-2v-5" />
        <path d="M10 12h12m-12 4h9m-9 4h12" />
      </>
    ),
    search: (
      <>
        {person}
        <circle cx="23.5" cy="21.5" r="3.6" />
        <path d="m26.2 24.2 2.6 2.6" />
      </>
    ),
    plus: (
      <>
        {person}
        <path d="M24 15v10m-5-5h10" />
      </>
    ),
    check: (
      <>
        {person}
        <path d="m19 22 3 3 6-8" />
      </>
    ),
    bell: (
      <>
        <path d="M9 21V14a7 7 0 0 1 14 0v7l2.5 3h-19Z" />
        <path d="M13.5 27a2.6 2.6 0 0 0 5 0" />
      </>
    ),
    split: (
      <>
        <circle cx="7" cy="16" r="2.6" />
        <path d="M9.6 16h5c3 0 4-6.5 8-6.5H26m-11.4 6.5c3 0 4 6.5 8 6.5H26" />
        <path d="m23.5 7 2.8 2.5-2.8 2.5m0 8 2.8 2.5-2.8 2.5" />
      </>
    ),
  };
  return (
    <svg x={-size / 2} y={-size / 2} width={size} height={size} viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

const TONE_OF: Record<NodeId, Tone> = {
  inA: "mail", inB: "mail", intent: "intent", contact: "contact",
  router: "mail", outA: "outA", outB: "outB", notify: "mail",
};

interface StationProps {
  node: NodeId;
  layout: Diagram;
  id: string;
  caption: string;
  portrait: boolean;
  icon?: string;
  slot?: Slot;
  pressed?: boolean;
  onSelect?: (slot: Slot) => void;
}

function Station({ node, layout, id, caption, portrait, icon, slot, pressed, onSelect }: StationProps) {
  const [x, y] = layout.points[node];
  const w = layout.cardWidth, h = layout.cardHeight;
  const paint = (s: string) => `url(#${id}${s})`;
  const select = slot !== undefined && onSelect ? () => onSelect(slot) : undefined;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={"pbr-station" + (select ? " pbr-input" : "")}
      data-node={node}
      style={{ "--tone": v(TONE_OF[node]) } as CSSProperties}
      role={select ? "button" : undefined}
      tabIndex={select ? 0 : undefined}
      aria-label={select ? "Trace " + caption : undefined}
      aria-pressed={select ? pressed : undefined}
      onClick={select}
      onKeyDown={select ? (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
      } : undefined}
    >
      <rect x={-w / 2 + 4} y={-h / 2 + 10} width={w - 8} height={h - 2} rx="15" className="pbr-shadow" />
      <rect x={-w / 2} y={-h / 2 + 4} width={w} height={h} rx="14" fill={paint("side")} className="pbr-stroke" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="14" fill={paint("face")} stroke={paint("edge")} strokeWidth="1.2" />
      <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h - 6} rx="11" fill={paint("glass")} className="pbr-sheen" />
      <path d={`M${-w / 2 + 5} ${-h / 2 + 14} Q${-w / 2 + 5} ${-h / 2 + 5} ${-w / 2 + 14} ${-h / 2 + 5} H${w / 2 - 14} Q${w / 2 - 6} ${-h / 2 + 5} ${w / 2 - 5} ${-h / 2 + 14} Q0 ${-h / 2 + 8} ${-w / 2 + 5} 0 Z`}
        opacity=".45" fill={paint("facet")} />
      <rect className="pbr-lit" x={-w / 2 + 1} y={-h / 2 + 1} width={w - 2} height={h - 2} rx="13" />
      <clipPath id={id + node + "mask"}>
        <rect x={-w / 2 + 1} y={-h / 2 + 1} width={w - 2} height={h - 2} rx="13" />
      </clipPath>
      <g clipPath={paint(node + "mask")} pointerEvents="none">
        <rect className="pbr-flash" x={-w / 2} y={-h / 2} width={w} height={h} fill={paint("flash")} />
      </g>
      <g transform={`translate(0 ${-h * 0.135})`} className="pbr-glyph">
        <Glyph kind={GLYPH[node]} size={portrait ? 28 : h * .44} href={icon} />
      </g>
      <text className="pbr-caption" textAnchor="middle" lengthAdjust="spacingAndGlyphs" y={h * 0.325}>{caption}</text>
    </g>
  );
}

const octagon = (r: number) => {
  const s = r * 0.6;
  return [[-s, -r], [s, -r], [r, -s], [r, s], [s, r], [-s, r], [-r, s], [-r, -s]].map((p) => p.join(",")).join(" ");
};

function Hub({ layout, id, portrait, label, icon }: { layout: Diagram; id: string; portrait: boolean; label: string; icon?: string }) {
  const [x, y] = layout.points.router, r = layout.radius;
  const paint = (s: string) => `url(#${id}${s})`;
  return (
    <g transform={`translate(${x} ${y})`} data-node="router" className="pbr-hub">
      <ellipse rx={r * 2.2} ry={r * 1.65} fill={paint("pool")} />
      <polygon points={octagon(r - 1)} transform="translate(0 10)" className="pbr-shadow" />
      <polygon points={octagon(r)} transform="translate(0 6)" fill={paint("side")} className="pbr-stroke" />
      <polygon points={octagon(r)} fill={paint("face")} stroke={paint("edge")} strokeWidth="1.8" />
      <polygon points={octagon(r - 3)} fill={paint("glass")} className="pbr-sheen" />
      <polygon points={octagon(r - 6)} fill="none" stroke={paint("facet")} strokeWidth="1.1" />
      <circle r={r * .85} fill="none" className="pbr-scale" strokeDasharray="1 3" pathLength="240" strokeWidth="3.5" />
      <circle r={r * 0.78} className="pbr-well" />
      <circle r={r * 0.71} fill={paint("lens")} stroke={paint("edge")} strokeWidth="1.5" />
      {/* The two checks enter on opposite sides of the lens, meeting at the selected exit. */}
      <g transform={portrait ? "rotate(90) scale(1 -1)" : undefined} className="pbr-converge">
        {(["intent", "contact"] as const).map((check, i) => (
          <path key={check} pathLength="100" strokeDasharray="100 100" stroke={v(check)}
            className={"pbr-half pbr-half-" + i} fill="none" strokeLinecap="round"
            d={`M${-r * .86} 0 a${r * .86} ${r * .86} 0 0 ${i === 0 ? 1 : 0} ${r * 1.72} 0`} />
        ))}
      </g>
      <g className="pbr-rotor">
        <circle r={r * 0.755} fill="none" className="pbr-rotor-ring" strokeWidth="2.6" strokeDasharray="12 43 3 9" />
        <path d={`M${-r * 0.43} ${-r * 0.46} Q0 ${-r * 0.89} ${r * 0.46} ${-r * 0.41}`} className="pbr-glint" strokeWidth="1.4" fill="none" />
      </g>
      <circle r={r * .665} className="pbr-corona" fill="none" strokeWidth="1.7" />
      <g className="pbr-glyph" style={{ "--tone": v("mail") } as CSSProperties}>
        <Glyph kind="split" size={r * 0.8} href={icon} />
      </g>
      <g transform={`translate(0 ${r * 0.41})`}>
        <circle className="pbr-receipt" cx="-6.5" r="2.5" style={{ fill: v("intent") }} />
        <circle className="pbr-receipt" cx="6.5" r="2.5" style={{ fill: v("contact") }} />
      </g>
      {([0, 1] as const).map((slot) => {
        const lane = slot === 0 ? -15 : 15;
        return (
          <g key={slot} transform={portrait ? `translate(${lane} ${r})` : `translate(${r} ${lane}) rotate(-90)`}>
            <rect x="-5" y="-3" width="10" height="4" rx="1.5" className="pbr-socket" strokeWidth=".7" />
            <rect className={"pbr-port pbr-port-" + slot} x="-4" y="-2" width="8" height="2.5" rx="1"
              style={{ fill: v(slot === 0 ? "outA" : "outB") }} />
          </g>
        );
      })}
      {!portrait && label && <text className="pbr-hub-caption" textAnchor="middle" y={r + 24}>{label}</text>}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(notify: () => void) {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
}

/**
 * A glass routing diagram: an incoming message splits into two parallel checks,
 * meets at a hub that turns toward one of two actions, then notifies a channel.
 * Click either input card to trace it. All copy and icons come in through props.
 */
export function PrismBeamRouter({
  requests = DEFAULT_REQUESTS,
  checks = DEFAULT_CHECKS,
  hubLabel = "Router",
  notifyLabel = "Notify team",
  icons = {},
  animated,
  initialRequest = 0,
  cycleSeconds = BASE_CYCLE,
  theme = "system",
  className,
}: PrismBeamRouterProps) {
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const playing = animated ?? !reduced;
  const id = "pbr" + useId().replace(/[^a-z0-9]/gi, "");
  const frame = useRef<HTMLElement>(null);
  const elapsed = useRef(0);
  const [format, setFormat] = useState<Format>("wide");
  const portrait = format === "portrait";
  const [run, setRun] = useState<{ slot: Slot; index: number }>({ slot: initialRequest, index: 0 });
  const [beat, setBeat] = useState(0);
  const active = run.slot;

  const cycle = Number.isFinite(cycleSeconds) ? Math.max(cycleSeconds, 3) : BASE_CYCLE;
  const beats = useMemo(() => scaleBeats(cycle), [cycle]);
  const layout = useMemo(() => diagram(format), [format]);
  const routes = useMemo(() => buildRoutes(layout, portrait, active, beats), [layout, portrait, active, beats]);
  const captions = captionsAt(playing ? beat : cycle, active, requests, checks, hubLabel, notifyLabel, beats);

  const select = useCallback((slot: Slot) => {
    elapsed.current = 0;
    setBeat(0);
    setRun((r) => ({ slot, index: r.index + 1 }));
  }, []);

  useEffect(() => {
    const node = frame.current!;
    const resize = () => setFormat(node.clientWidth < 620 ? "portrait" : node.clientWidth < 885 ? "compact" : "wide");
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scene = frame.current!.querySelector("svg")!;
    const hub = scene.querySelector<SVGGElement>('[data-node="router"]')!;
    const fork = scene.querySelector<SVGGElement>(".pbr-fork")!;
    const arcs = hub.querySelectorAll<SVGPathElement>(".pbr-half");
    const lamps = hub.querySelectorAll<SVGCircleElement>(".pbr-receipt");
    const stations = Array.from(scene.querySelectorAll<SVGGElement>(".pbr-station"));
    const edges = routes.map((route) => {
      const edge = scene.querySelector<SVGGElement>(`[data-segment="${route.id}"]`)!;
      const trail = edge.querySelector<SVGPathElement>(".pbr-trail")!;
      return {
        route, edge, trail, length: trail.getTotalLength(),
        pulse: edge.querySelector<SVGGElement>(".pbr-pulse")!,
        head: edge.querySelector<SVGGElement>(".pbr-head")!,
      };
    });
    const marks = [0, beats.intent, beats.contact, beats.action, beats.delivered];
    const arrivals = [beats.intentAtHub, beats.contactAtHub];
    const litAt: Partial<Record<NodeId, number>> = {
      [INPUTS[active]]: 0, intent: beats.intent, contact: beats.contact,
      [OUTPUTS[active]]: beats.action, notify: beats.delivered,
    };
    const turnDeg = active === 0 ? -34 : 34;
    let raf = 0, previous: number | undefined, lastMark = -1;

    function draw(t: number) {
      const mark = marks.filter((m) => t >= m).pop() ?? 0;
      if (mark !== lastMark) { setBeat(mark); lastMark = mark; }
      for (const { route, edge, pulse, trail, head, length } of edges) {
        const moving = t >= route.from && t < route.to;
        const arrived = Number.isFinite(route.from) && t >= route.to;
        const state = moving ? "live" : arrived ? "passed" : "idle";
        if (edge.dataset.state !== state) {
          edge.dataset.state = state;
          if (arrived) trail.style.strokeDashoffset = "0";
        }
        if (moving) {
          const f = (t - route.from) / (route.to - route.from);
          pulse.style.setProperty("--offset", String(-100 * f));
          const p = trail.getPointAtLength(length * f);
          head.setAttribute("transform", `translate(${p.x} ${p.y})`);
          trail.style.strokeDashoffset = String(100 - 100 * f);
        }
      }
      for (const station of stations) {
        const since = t - (litAt[station.dataset.node as NodeId] ?? Infinity);
        const lit = String(since >= 0);
        if (station.dataset.lit !== lit) station.dataset.lit = lit;
        const flash = playing && since >= 0 ? Math.min(1, since / (beats.turn * 1.5)) : 1;
        if (flash < 1 || station.style.getPropertyValue("--sweep") !== "100%") {
          station.style.setProperty("--sweep", (flash * 200 - 100) + "%");
        }
      }
      fork.dataset.lit = String(t >= beats.fork);
      arrivals.forEach((at, i) => {
        lamps[i].dataset.on = String(t >= at);
        const f = Math.max(0, Math.min(1, (t - at) / (beats.choose - at)));
        arcs[i].style.strokeDashoffset = String(100 * (1 - f));
      });
      const k = Math.max(0, Math.min(1, (t - beats.contactAtHub) / beats.turn));
      const ease = k * k * (3 - 2 * k);
      hub.dataset.route = k > 0.95 ? String(active) : "";
      hub.dataset.turning = String(k > 0);
      hub.style.setProperty("--turn", turnDeg * ease + "deg");
    }
    function tick(now: number) {
      if (!document.hidden && previous !== undefined) elapsed.current += Math.min((now - previous) / 1000, 0.12);
      previous = now;
      if (elapsed.current >= cycle) { select(active === 0 ? 1 : 0); return; }
      draw(elapsed.current);
      raf = requestAnimationFrame(tick);
    }
    draw(playing ? elapsed.current : cycle);
    if (playing) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [routes, run, playing, active, select, beats, cycle]);

  // Preserve the actual labels for assistive technology, including for longer custom copy.
  useEffect(() => {
    const labels = frame.current!.querySelectorAll<SVGTextElement>(".pbr-caption");
    const fit = () => {
      labels.forEach((label) => {
        label.removeAttribute("textLength");
        const width = layout.cardWidth - 12;
        if (label.getComputedTextLength() > width) label.setAttribute("textLength", String(width));
      });
    };
    fit();
    document.fonts?.addEventListener("loadingdone", fit);
    return () => document.fonts?.removeEventListener("loadingdone", fit);
  }, [layout, beat, active, requests, playing, checks, notifyLabel]);

  const nodes = Object.keys(layout.points) as NodeId[];
  const iconFor = (node: NodeId): string | undefined => {
    if (node === "inA" || node === "inB") return icons.inputs;
    if (node === "outA") return icons.actions?.[0];
    if (node === "outB") return icons.actions?.[1];
    if (node === "intent" || node === "contact" || node === "notify") return icons[node];
    return undefined;
  };

  return (
    <section
      ref={frame}
      className={"pbr" + (className ? " " + className : "")}
      data-theme={theme}
      data-active={active}
      data-still={!playing || undefined}
      aria-label={hubLabel + " routing workflow"}
    >
      <style>{STYLES}</style>
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className={"pbr-" + format} role="group"
        aria-label={`${requests[0].label} and ${requests[1].label} routing`}>
        <desc>
          Select an input to trace its route. Both checks run in parallel, the hub picks an action, then the team is notified.
        </desc>
        <Materials id={id} />
        <rect width={layout.width} height={layout.height} fill={`url(#${id}grid)`} />
        {routes.map((route) => (
          <g key={route.id} data-segment={route.id} className="pbr-edge" fill="none" style={{ stroke: v(route.tone) }}>
            <path d={route.path} className="pbr-rail" />
            <path d={route.path} className="pbr-trail" pathLength="100" strokeDasharray="100 100" />
            <g className="pbr-pulse">
              {[40, 28, 17, 8].map((size, i) =>
                <path key={size} d={route.path} pathLength="100" strokeDasharray={size + " 100"}
                  strokeWidth={[6, 3.6, 2.7, 1.3][i]} opacity={[.36, .66, 1, 1][i]}
                  filter={i === 0 ? `url(#${id}glow)` : undefined} className={i === 3 ? "pbr-core" : undefined}
                  style={{ strokeDashoffset: `calc(${size} + var(--offset, 0))` }} />
              )}
            </g>
            <g className="pbr-head" stroke="none">
              <circle r="6" filter={`url(#${id}glow)`} style={{ fill: v(route.tone) }} />
              <circle r="3.4" style={{ fill: v(route.tone) }} /><circle r="1.8" className="pbr-spark" />
            </g>
          </g>
        ))}
        <g transform={`translate(${layout.fork.join(" ")})`} className="pbr-fork">
          <circle r="5.2" /><circle r="1.9" className="pbr-fork-core" />
        </g>
        {nodes.map((node) =>
          node === "router" ? (
            <Hub key={node} id={id} layout={layout} portrait={portrait} label={captions.router} icon={icons.hub} />
          ) : (
            <Station
              key={node}
              node={node}
              id={id}
              layout={layout}
              portrait={portrait}
              caption={captions[node]}
              icon={iconFor(node)}
              slot={node === "inA" ? 0 : node === "inB" ? 1 : undefined}
              pressed={node === INPUTS[active]}
              onSelect={select}
            />
          ),
        )}
      </svg>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Styles: theme tokens first, so light and dark share one rule set.  */
/* ------------------------------------------------------------------ */

const STYLES = `
.pbr {
  color-scheme: light dark;
  --pbr-canvas: light-dark(hsl(210 45% 98%), hsl(215 40% 10%));
  --pbr-ink: light-dark(hsl(216 49% 15%), hsl(206 64% 96%));
  --pbr-rule: color-mix(in srgb, var(--pbr-ink) 13%, transparent);
  --pbr-focus: light-dark(hsl(214 89% 44%), hsl(193 100% 80%));
  --pbr-bg: var(--pbr-canvas);
  --pbr-fg: var(--pbr-ink);
  --pbr-border: var(--pbr-rule);
  --pbr-ring: var(--pbr-focus);
}
.pbr[data-theme="system"] {
  --pbr-bg: var(--color-card, var(--color-background, var(--pbr-canvas)));
  --pbr-fg: var(--color-foreground, var(--pbr-ink));
  --pbr-border: var(--color-border, var(--pbr-rule));
  --pbr-ring: var(--color-ring, var(--pbr-focus));
}
.pbr[data-theme="light"], :where(.light, [data-theme="light"]) .pbr[data-theme="system"] { color-scheme: light; }
.pbr[data-theme="dark"], :where(.dark, [data-theme="dark"]) .pbr[data-theme="system"] { color-scheme: dark; }
.pbr {
  --pbr-muted: color-mix(in srgb, var(--pbr-fg) 72%, var(--pbr-bg));
  --pbr-glow: light-dark(hsl(204 82% 80% / .4), hsl(205 59% 28% / .54));
  --pbr-dot: color-mix(in srgb, var(--pbr-fg) 14%, transparent);
  --pbr-rail: light-dark(hsl(208 31% 58%), hsl(206 33% 59%));
  --pbr-shadow: light-dark(hsl(214 50% 30% / .2), hsl(215 80% 3% / .6));
  --pbr-face-1: light-dark(white, hsl(207 33% 31%));
  --pbr-face-2: light-dark(hsl(208 57% 98%), hsl(211 49% 17%));
  --pbr-face-3: light-dark(hsl(211 46% 94%), hsl(214 47% 13%));
  --pbr-face-4: light-dark(white, hsl(213 30% 28%));
  --pbr-side-1: light-dark(hsl(205 34% 75%), hsl(202 27% 44%));
  --pbr-side-2: light-dark(hsl(203 44% 89%), hsl(211 54% 18%));
  --pbr-side-3: light-dark(hsl(216 30% 82%), hsl(219 35% 25%));
  --pbr-edge-1: light-dark(white, hsl(196 99% 92%));
  --pbr-edge-2: light-dark(hsl(209 42% 79%), hsl(204 33% 65%));
  --pbr-edge-3: light-dark(hsl(205 22% 58%), hsl(207 25% 33%));
  --pbr-glass-hi: light-dark(white, hsl(185 100% 88%));
  --pbr-glass-lo: light-dark(hsl(212 39% 73%), hsl(208 88% 76%));
  --pbr-lens-1: light-dark(white, hsl(204 31% 39%));
  --pbr-lens-2: light-dark(hsl(210 52% 96%), hsl(211 45% 21%));
  --pbr-lens-3: light-dark(hsl(209 44% 90%), hsl(215 56% 13%));
  --pbr-pool: light-dark(hsl(202 70% 62%), hsl(197 55% 60%));
  --pbr-well: light-dark(hsl(203 37% 94%), hsl(214 56% 11%));
  --pbr-line: color-mix(in srgb, var(--pbr-rail) 82%, transparent);
  --pbr-core: white;
  --pbr-mail: light-dark(hsl(201 95% 39%), hsl(196 100% 75%));
  --pbr-intent: var(--pbr-mail);
  --pbr-contact: light-dark(hsl(254 77% 57%), hsl(252 100% 83%));
  --pbr-outA: light-dark(hsl(163 94% 31%), hsl(158 79% 68%));
  --pbr-outB: light-dark(hsl(32 93% 39%), hsl(35 92% 72%));
  --route-color: var(--pbr-outA);
}
.pbr[data-active="1"] { --route-color: var(--pbr-outB); }
.pbr {
  width: 100%; max-width: 1120px; margin: auto; box-sizing: border-box;
  overflow: hidden; isolation: isolate; border-radius: 22px;
  border: 1px solid var(--pbr-border); color: var(--pbr-fg);
  background: radial-gradient(ellipse at 49% 45%, var(--pbr-glow), transparent 72%), var(--pbr-bg);
}
.pbr > svg { display: block; width: 100%; height: auto; }
.pbr-caption { fill: var(--pbr-fg); font-size: 14px; font-weight: 550; letter-spacing: -.1px; pointer-events: none; }
.pbr-hub-caption { fill: var(--pbr-muted); font-size: 13px; pointer-events: none; }
.pbr-portrait .pbr-caption { font-size: 13px; }
.pbr-compact .pbr-caption { font-size: 16.5px; }
.pbr-compact .pbr-hub-caption { font-size: 15.5px; }
.pbr-portrait { max-width: 455px; margin-inline: auto; }
.pbr-shadow { fill: var(--pbr-shadow); filter: blur(6px); }
.pbr-flash { transform: translateX(var(--sweep, 100%)); transform-box: fill-box; }
.pbr-scale { stroke: var(--pbr-rail); opacity: .72; }
.pbr-half { stroke-width: 2.5; stroke-dashoffset: 100; filter: drop-shadow(0 0 2px var(--pbr-pool)); }
.pbr-corona { stroke: var(--route-color); opacity: 0; }
.pbr-hub[data-turning="true"] .pbr-corona { opacity: .75; filter: drop-shadow(0 0 4px var(--route-color)); }
.pbr-fork[data-lit="true"] circle:first-child { stroke: var(--pbr-mail); stroke-width: 1.5; }
.pbr-fork[data-lit="true"] .pbr-fork-core { filter: drop-shadow(0 0 3px var(--pbr-mail)); }
.pbr-station[data-node="notify"][data-lit="true"] .pbr-lit { stroke: var(--route-color); fill: var(--route-color); }
.pbr[data-still] .pbr-lit, .pbr[data-still] .pbr-rotor-ring { transition: none; }
.pbr-glyph { color: var(--tone); }
.pbr-glyph image { filter: drop-shadow(0 1.25px 1px var(--pbr-shadow)); }
.pbr-stroke { stroke: var(--pbr-line); stroke-width: .8; }
.pbr-sheen { stroke: var(--pbr-glass-hi); stroke-opacity: .18; }
.pbr-well { fill: var(--pbr-well); stroke: var(--pbr-line); stroke-opacity: .6; }
.pbr-socket { fill: var(--pbr-well); stroke: var(--pbr-line); }
.pbr-fork circle { fill: var(--pbr-well); stroke: var(--pbr-line); }
.pbr-fork .pbr-fork-core { fill: var(--pbr-mail); stroke: none; }
.pbr-glint { stroke: var(--pbr-core); opacity: .65; }
.pbr-rotor { transform: rotate(var(--turn, 0deg)); transform-box: view-box; transform-origin: 0 0; }
.pbr-rotor-ring { stroke: var(--pbr-mail); opacity: .85; transition: stroke .3s ease; }
.pbr[data-active="0"] .pbr-hub[data-turning="true"] .pbr-rotor-ring { stroke: var(--pbr-outA); }
.pbr[data-active="1"] .pbr-hub[data-turning="true"] .pbr-rotor-ring { stroke: var(--pbr-outB); }
.pbr-receipt { opacity: .16; }
.pbr-receipt[data-on="true"] { opacity: 1; }
.pbr-rail { stroke: var(--pbr-rail); stroke-opacity: .54; stroke-width: 1.45; }
.pbr-trail { opacity: 0; stroke-width: 1.6; }
.pbr-pulse { opacity: 0; stroke-linecap: round; }
.pbr-core { stroke: var(--pbr-core); }
.pbr-spark { fill: var(--pbr-core); }
.pbr-head, .pbr-port { opacity: 0; }
.pbr-edge[data-state="live"] .pbr-pulse, .pbr-edge[data-state="live"] .pbr-head { opacity: 1; }
.pbr-edge[data-state="live"] .pbr-trail { opacity: .68; }
.pbr-edge[data-state="passed"] .pbr-trail { opacity: .8; }
.pbr [data-route="0"] .pbr-port-0, .pbr [data-route="1"] .pbr-port-1 { opacity: 1; }
.pbr-lit { opacity: 0; fill: var(--tone); fill-opacity: .08; stroke: var(--tone); stroke-width: 1.55; transition: opacity .2s ease; }
.pbr-station[data-lit="true"] .pbr-lit { opacity: 1; }
.pbr-input { cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; outline: none; }
.pbr-input:hover .pbr-lit { opacity: 1; }
.pbr-input:focus-visible .pbr-lit { opacity: 1; stroke: var(--pbr-ring); stroke-width: 2.4; }
@media (prefers-reduced-motion: reduce) { .pbr-lit, .pbr-rotor-ring { transition: none; } }
@media (forced-colors: active) { .pbr-input:focus-visible .pbr-lit { stroke: Highlight; } }
`;

export default PrismBeamRouter;
