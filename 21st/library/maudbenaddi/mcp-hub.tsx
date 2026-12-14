"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * McpHub
 *
 * An AI in the middle, the team's tools on a ring around it, and the traffic
 * between them: a dot leaves the hub, reaches a tool, the tool's border runs a
 * lap of light while it is being asked, and the dot rides back with the
 * answer. The next spoke is picked at random (never the same twice running),
 * so the ring never turns into a clock, and the hub runs a "thinking" sweep.
 *
 * Logos are painted in the theme's foreground colour by default, so any logo
 * file (SVG or PNG with transparency) sits right in light and dark. With
 * reduced motion, or when paused, it shows the still hub. A pause button sits
 * in the corner, and the tools are also given to screen readers as a list.
 */

export interface McpTool {
  /** the tool's name, shown under its tile */
  name: string;
  /** a logo image URL (SVG or transparent PNG) */
  logo?: string;
  /** or any icon element, drawn in the tile instead of `logo` */
  icon?: React.ReactNode;
}

export interface McpHubProps {
  /** three to eight tools around the hub */
  tools?: McpTool[];
  /** what sits in the middle, for screen readers, e.g. "your AI agent" */
  hubLabel?: string;
  /** an icon for the hub; defaults to a spark */
  hubIcon?: React.ReactNode;
  /** dots, lit tiles and the hub; any CSS colour, defaults to the theme's primary */
  accent?: string;
  /** paint logos in the theme's foreground colour (true) or keep their own (false) */
  monochromeLogos?: boolean;
  /** seconds for one round trip, out and back */
  tripDuration?: number;
  /** milliseconds between two new trips; two usually overlap */
  pulseEvery?: number;
  /** starts paused */
  defaultPaused?: boolean;
  /** what the picture shows, for screen readers */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_TOOLS: McpTool[] = [
  { name: "Notion", logo: "https://cdn.simpleicons.org/notion" },
  { name: "Figma", logo: "https://cdn.simpleicons.org/figma" },
  { name: "Dovetail", logo: "https://cdn.simpleicons.org/dovetail" },
  { name: "Linear", logo: "https://cdn.simpleicons.org/linear" },
  { name: "GitHub", logo: "https://cdn.simpleicons.org/github" },
  { name: "Miro", logo: "https://cdn.simpleicons.org/miro" },
];

/* ---- geometry, in viewBox units (16:9) ---- */
const W = 1600;
const H = 900;
const CX = 800;
const CY = 430; // above the middle: labels hang under the tiles
const HUB = 210;
const TILE = 132;
const RX = 674;
const RY = 395;
const AIR = 16;
const R = 30; // tile corner
const STRAIGHT = TILE - 2 * R;
const PERIM = 4 * STRAIGHT + 2 * Math.PI * R;
const TAIL = 200;
const HEAD = 70;
const SWEEP = HUB * 0.85;
/* where in the trip the dot arrives and where it sets off home */
const OUT = 0.3;
const LEAVE = 0.72;

/* distance from a square's centre to its edge along a unit direction */
const edge = (half: number, ux: number, uy: number) =>
  Math.min(ux === 0 ? Infinity : half / Math.abs(ux), uy === 0 ? Infinity : half / Math.abs(uy));

/* the lap starts on the side of the tile that faces the hub */
function lapStart(ux: number, uy: number) {
  const deg = (Math.atan2(-uy, -ux) * 180) / Math.PI;
  const i = ((Math.round((deg + 90) / 45) % 8) + 8) % 8;
  return STRAIGHT / 2 + i * (PERIM / 8);
}

function layout(n: number) {
  const offset = -90 + 180 / n; // six tools: -60, 0, 60…, the ring's sides filled
  return Array.from({ length: n }, (_, i) => {
    const rad = ((offset + (i * 360) / n) * Math.PI) / 180;
    const x = CX + RX * Math.cos(rad);
    const y = CY + RY * Math.sin(rad);
    const len = Math.hypot(x - CX, y - CY);
    const ux = (x - CX) / len;
    const uy = (y - CY) / len;
    const a = edge(HUB / 2, ux, uy) + AIR;
    const b = edge(TILE / 2, ux, uy) + AIR;
    return { x, y, ux, uy, from: { x: CX + ux * a, y: CY + uy * a }, to: { x: x - ux * b, y: y - uy * b } };
  });
}

type Node = ReturnType<typeof layout>[number];

function Pulse({ node, trip, onDone }: { node: Node; trip: number; onDone: () => void }) {
  const { from, to } = node;
  const box = { x: node.x - TILE / 2, y: node.y - TILE / 2, width: TILE, height: TILE, rx: R };
  const start = lapStart(node.ux, node.uy);
  const lap = (at: number) => ({
    initial: { strokeDashoffset: -at, opacity: 0 },
    animate: { strokeDashoffset: [-at, -at, -at - PERIM, -at - PERIM], opacity: [0, 0, 0.95, 0.95, 0] },
    transition: {
      strokeDashoffset: { duration: trip, times: [0, OUT, LEAVE, 1], ease: "linear" as const },
      opacity: { duration: trip, times: [0, OUT - 0.04, OUT, LEAVE - 0.04, LEAVE + 0.04], ease: "linear" as const },
    },
  });
  return (
    <g>
      <motion.rect
        {...box}
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={3}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 1, 0] }}
        transition={{ duration: trip, times: [0, OUT - 0.06, OUT, LEAVE, LEAVE + 0.1], ease: "easeInOut" }}
      />
      <motion.rect {...box} fill="none" stroke="currentColor" strokeWidth={7} strokeOpacity={0.3} strokeLinecap="round" strokeDasharray={`${TAIL} ${PERIM - TAIL}`} {...lap(start - TAIL)} />
      <motion.rect {...box} fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${HEAD} ${PERIM - HEAD}`} {...lap(start - HEAD)} />
      <motion.circle
        r={9}
        fill="currentColor"
        initial={{ cx: from.x, cy: from.y, opacity: 0 }}
        animate={{ cx: [from.x, to.x, to.x, from.x], cy: [from.y, to.y, to.y, from.y], opacity: [0, 1, 1, 0, 0, 1, 1, 0] }}
        transition={{
          cx: { duration: trip, times: [0, OUT, LEAVE, 1], ease: "easeInOut" },
          cy: { duration: trip, times: [0, OUT, LEAVE, 1], ease: "easeInOut" },
          opacity: { duration: trip, times: [0, 0.07, OUT, OUT + 0.05, LEAVE - 0.05, LEAVE, 0.94, 1], ease: "linear" },
        }}
        onAnimationComplete={onDone}
      />
    </g>
  );
}

/* a generic AI spark: twelve rays around a point */
function Spark({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g stroke="currentColor" strokeWidth={9} strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const inner = i % 2 ? r * 0.18 : r * 0.1;
        const outer = i % 2 ? r * 0.78 : r;
        return <line key={i} x1={cx + Math.cos(a) * inner} y1={cy + Math.sin(a) * inner} x2={cx + Math.cos(a) * outer} y2={cy + Math.sin(a) * outer} />;
      })}
    </g>
  );
}

export function McpHub({
  tools = DEFAULT_TOOLS,
  hubLabel = "your AI agent",
  hubIcon,
  accent,
  monochromeLogos = true,
  tripDuration = 1.7,
  pulseEvery = 800,
  defaultPaused = false,
  ariaLabel,
  className,
}: McpHubProps) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = React.useState(defaultPaused);
  const still = !!reduce || paused;
  const list = tools.slice(0, 8);
  const nodes = React.useMemo(() => layout(list.length), [list.length]);
  const uid = React.useId().replace(/:/g, "");
  const [pulses, setPulses] = React.useState<{ key: number; at: number }[]>([]);
  const seq = React.useRef(0);
  const last = React.useRef(-1);

  React.useEffect(() => {
    if (still) {
      setPulses([]);
      return;
    }
    const spawn = () =>
      setPulses((live) => {
        const busy = new Set(live.map((p) => p.at));
        const free = nodes.map((_, i) => i).filter((i) => !busy.has(i));
        const pool = free.filter((i) => i !== last.current);
        const options = pool.length ? pool : free;
        if (!options.length) return live;
        const at = options[Math.floor(Math.random() * options.length)];
        last.current = at;
        return [...live, { key: seq.current++, at }];
      });
    spawn();
    const soon = window.setTimeout(spawn, 240);
    const id = window.setInterval(spawn, pulseEvery);
    return () => {
      window.clearTimeout(soon);
      window.clearInterval(id);
    };
  }, [still, nodes, pulseEvery]);

  const label = ariaLabel ?? `${hubLabel} in the middle, connected to ${list.map((t) => t.name).join(", ")}, asking each one in turn.`;

  return (
    <figure className={cn("relative w-full text-primary", className)} style={accent ? { color: accent } : undefined}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id={`${uid}-halo`}>
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="70%" stopColor="currentColor" stopOpacity="0.03" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-charge`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.3" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-hub`}>
            <rect x={CX - HUB / 2} y={CY - HUB / 2} width={HUB} height={HUB} rx={46} />
          </clipPath>
        </defs>

        {/* the spokes, under everything */}
        {nodes.map((n, i) => (
          <line key={i} x1={n.from.x} y1={n.from.y} x2={n.to.x} y2={n.to.y} className="stroke-border" strokeWidth={1.75} />
        ))}

        {!still &&
          pulses.map((p) => (
            <Pulse key={p.key} node={nodes[p.at]} trip={tripDuration} onDone={() => setPulses((live) => live.filter((x) => x.key !== p.key))} />
          ))}

        {/* the tools */}
        {nodes.map((n, i) => {
          const t = list[i];
          const mask = `${uid}-logo-${i}`;
          return (
            <g key={t.name + i}>
              <rect x={n.x - TILE / 2} y={n.y - TILE / 2} width={TILE} height={TILE} rx={R} className="fill-muted stroke-border" fillOpacity={0.4} strokeWidth={1.5} />
              {t.icon ? (
                <svg x={n.x - 27} y={n.y - 27} width={54} height={54} className="text-foreground" aria-hidden>
                  {t.icon}
                </svg>
              ) : t.logo && monochromeLogos ? (
                <>
                  <mask id={mask} style={{ maskType: "alpha" }}>
                    <image href={t.logo} x={n.x - 27} y={n.y - 27} width={54} height={54} preserveAspectRatio="xMidYMid meet" />
                  </mask>
                  <rect x={n.x - 27} y={n.y - 27} width={54} height={54} className="fill-foreground" mask={`url(#${mask})`} />
                </>
              ) : t.logo ? (
                <image href={t.logo} x={n.x - 27} y={n.y - 27} width={54} height={54} preserveAspectRatio="xMidYMid meet" />
              ) : null}
              <text x={n.x} y={n.y + TILE / 2 + 42} textAnchor="middle" className="fill-muted-foreground" fontSize={30} fontWeight={500}>
                {t.name}
              </text>
            </g>
          );
        })}

        {/* the hub */}
        <circle cx={CX} cy={CY} r={230} fill={`url(#${uid}-halo)`} />
        <rect x={CX - HUB / 2} y={CY - HUB / 2} width={HUB} height={HUB} rx={46} className="fill-muted" fillOpacity={0.5} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.75} />
        {!still && (
          <g clipPath={`url(#${uid}-hub)`}>
            <motion.rect
              y={CY - HUB / 2}
              width={SWEEP}
              height={HUB}
              fill={`url(#${uid}-charge)`}
              initial={{ x: CX - HUB / 2 - SWEEP }}
              animate={{ x: CX + HUB / 2 }}
              transition={{ duration: 2.1, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.7 }}
            />
          </g>
        )}
        {hubIcon ? (
          <svg x={CX - 46} y={CY - 46} width={92} height={92} aria-hidden>
            {hubIcon}
          </svg>
        ) : (
          <Spark cx={CX} cy={CY} r={46} />
        )}
      </svg>

      <figcaption className="sr-only">
        {hubLabel}, connected to:
        <ul>
          {list.map((t) => (
            <li key={t.name}>{t.name}</li>
          ))}
        </ul>
      </figcaption>

      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          title={paused ? "Play" : "Pause"}
          className="absolute bottom-[4%] right-[3%] inline-flex size-11 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      )}
    </figure>
  );
}

export default McpHub;
