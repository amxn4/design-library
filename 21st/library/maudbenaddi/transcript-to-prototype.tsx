"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * TranscriptToPrototype
 *
 * A meeting transcript turns into a screen, one message at a time. A line of
 * the conversation lights up, a dot carries it to the AI in the middle, the AI
 * works for a beat, a second dot carries the result on, and the screen gains
 * exactly what that line asked for:
 *
 * 1. the first message builds the shell and the screen's title,
 * 2. the second adds the main action, top right,
 * 3. the third adds four metric cards,
 * 4. the fourth rearranges them into a 2x2 block and adds a to-do list.
 *
 * Then the finished screen holds, fades, and the loop starts again. With
 * reduced motion, or when paused, it shows the finished picture. A pause
 * button sits in the corner, and the conversation is also given to screen
 * readers as a plain ordered list.
 */

export interface TranscriptMessage {
  /** who is speaking, e.g. "PM" */
  who: string;
  /** a timestamp, e.g. "12:04" */
  at: string;
  /** what they said; wrapped to fit the transcript column */
  text: string;
}

export interface TranscriptToPrototypeProps {
  /** the meeting's name, at the top of the transcript */
  title?: string;
  /** a line under it, e.g. who was there and how long it ran */
  meta?: string;
  /** exactly four messages: shell, main action, metrics, rearrange + to-do list */
  messages?: [TranscriptMessage, TranscriptMessage, TranscriptMessage, TranscriptMessage];
  /** the title drawn on the screen being built */
  screenTitle?: string;
  /** highlight, dots, main action and AI tile; any CSS colour, defaults to the theme's primary */
  accent?: string;
  /** colour of the fake label on the main action; pick one that contrasts with `accent` */
  accentForeground?: string;
  /** seconds per message (read, travel, build) */
  stepDuration?: number;
  /** characters per line before a message wraps */
  wrapAt?: number;
  /** starts paused, on the finished screen */
  defaultPaused?: boolean;
  /** what the picture shows, for screen readers */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_MESSAGES: TranscriptToPrototypeProps["messages"] = [
  { who: "PM", at: "12:04", text: "We need a screen for the new dashboard." },
  { who: "Designer", at: "12:11", text: "Put the main action at the top." },
  { who: "PM", at: "12:29", text: "We could add multiple metrics." },
  { who: "Designer", at: "12:34", text: "It would be great if users could see their next actions too." },
];

/* ---- geometry, in viewBox units (16:9) ---- */
const W = 1600;
const H = 900;
const MID = 450;
const M = 40;
const SRC_X = M;
const SRC_W = 470;
const SRC_Y = 70;
const SRC_H = 760;
const HUB = 150;
const HUB_X = SRC_X + SRC_W + 95;
const OUT_W = 710;
const OUT_H = 440;
const OUT_X = W - M - OUT_W;
const OUT_Y = MID - OUT_H / 2;
const PAD = 36;
const SPEAKER_X = SRC_X + PAD;
const QUOTE_X = SRC_X + 150;
const LINE_STEP = 32;
const ENTRY_GAP = 56;
const FIRST_ENTRY = 280;
const AIR = 16;
const LEG_1 = { x1: SRC_X + SRC_W + AIR, x2: HUB_X - AIR };
const LEG_2 = { x1: HUB_X + HUB + AIR, x2: OUT_X - AIR };
const SWEEP = HUB * 0.85;
const IN_X = OUT_X + 30;
const IN_W = OUT_W - 60;
const BODY_Y = OUT_Y + 120;
const BODY_H = OUT_H - 150;
const CARD_W = (IN_W - 3 * 18) / 4;
const CARD_H = (BODY_H - 18) / 2;
const ROW_Y = BODY_Y + (BODY_H - CARD_H) / 2;
const STRIDE_X = CARD_W + 18;
const STRIDE_Y = CARD_H + 18;
const TODO_X = IN_X + 2 * STRIDE_X;
const TODO_W = IN_X + IN_W - TODO_X;

/* ---- timing, as fractions of one step ---- */
const HL_IN = 0.11;
const OUT_AT = 0.11;
const LEG = 0.25;
const WORK_AT = 0.36;
const WORK = 0.2;
const IN_AT = 0.55;
const ADD_AT = 0.8;
const ADD = 0.125;
const EASE = [0.22, 1, 0.36, 1] as const;
const PANEL = 0.4;

/* Colours come from theme classes (fill-muted, stroke-border...) so Tailwind always
   emits them; the accent is currentColor, set on the figure (text-primary by default). */

const spot = (i: number, together: boolean) =>
  together
    ? { x: IN_X + (i % 2) * STRIDE_X, y: BODY_Y + Math.floor(i / 2) * STRIDE_Y }
    : { x: IN_X + i * STRIDE_X, y: ROW_Y };

function wrap(text: string, max: number): string[] {
  return text.split(/\s+/).reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + " " + word).length <= max) lines[lines.length - 1] = last + " " + word;
    else lines.push(word);
    return lines;
  }, []);
}

/* fake text: a rounded bar at the height of a line */
function Bar({ x, y, w, h = 12, tone = "fill-muted-foreground", fill, opacity = 0.28 }: { x: number; y: number; w: number; h?: number; tone?: string; fill?: string; opacity?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} className={fill ? undefined : tone} fill={fill} fillOpacity={opacity} />;
}

/* a generic AI spark: twelve rays around a point */
function Spark({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const inner = i % 2 ? r * 0.18 : r * 0.1;
        const outer = i % 2 ? r * 0.78 : r;
        return (
          <line key={i} x1={cx + Math.cos(a) * inner} y1={cy + Math.sin(a) * inner} x2={cx + Math.cos(a) * outer} y2={cy + Math.sin(a) * outer} />
        );
      })}
    </g>
  );
}

type Box = { x: number; y: number; width: number; height: number };

export function TranscriptToPrototype({
  title = "Kickoff: new dashboard",
  meta = "PM & Designer · 42:16",
  messages = DEFAULT_MESSAGES,
  screenTitle = "Dashboard",
  accent,
  accentForeground,
  stepDuration = 2.8,
  wrapAt = 22,
  defaultPaused = false,
  ariaLabel,
  className,
}: TranscriptToPrototypeProps) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = React.useState(defaultPaused);
  const still = !!reduce || paused;
  const steps = React.useMemo(
    () => (messages ?? DEFAULT_MESSAGES)!.map((m) => ({ ...m, lines: wrap(m.text, wrapAt).slice(0, 4) })),
    [messages, wrapAt],
  );
  const SLOTS = steps.length + 1;
  const [tick, setTick] = React.useState(0);
  const slot = tick % SLOTS;
  const reached = still ? steps.length - 1 : slot;
  const running = !still && slot < steps.length;
  const cycle = Math.floor(tick / SLOTS);
  const together = reached >= 3;
  const S = stepDuration;
  const uid = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setTick((t) => t + 1), S * 1000);
    return () => window.clearInterval(id);
  }, [still, S]);

  /* where each message starts, stacked from the one above it */
  const tops = steps.reduce<number[]>(
    (acc, _s, i) => acc.concat(i === 0 ? FIRST_ENTRY : acc[i - 1] + steps[i - 1].lines.length * LINE_STEP + ENTRY_GAP),
    [],
  );

  /* the highlight hugs the words, so it is measured, and measured again once the font lands */
  const lineRefs = React.useRef<(SVGTextElement | null)[]>([]);
  const [boxes, setBoxes] = React.useState<Record<number, Box>>({});
  const key = (i: number, j: number) => i * 4 + j;
  React.useLayoutEffect(() => {
    const measure = () => {
      const next: Record<number, Box> = {};
      lineRefs.current.forEach((el, i) => {
        if (!el) return;
        const b = el.getBBox();
        next[i] = { x: b.x, y: b.y, width: b.width, height: b.height };
      });
      setBoxes(next);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
  }, [steps]);

  const label =
    ariaLabel ?? `${title}: a meeting transcript turning into a ${screenTitle.toLowerCase()} screen, one message at a time.`;

  const Rider = ({ x1, x2, delay }: { x1: number; x2: number; delay: number }) => (
    <motion.circle
      r={9}
      cy={MID}
      fill="currentColor"
      initial={{ cx: x1, opacity: 0 }}
      animate={{ cx: x2, opacity: [0, 1, 1, 0] }}
      transition={{
        cx: { duration: LEG * S, delay, ease: "easeInOut" },
        opacity: { duration: LEG * S, delay, times: [0, 0.12, 0.85, 1], ease: "linear" },
      }}
    />
  );
  const lands = (n: number, extra = 0) => (!still && slot === n ? ADD_AT * S + extra : 0);

  return (
    <figure className={cn("relative w-full text-primary", className)} style={accent ? { color: accent } : undefined}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`${uid}-charge`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.32" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-hub`}>
            <rect x={HUB_X} y={MID - HUB / 2} width={HUB} height={HUB} rx={34} />
          </clipPath>
          <clipPath id={`${uid}-screen`}>
            <rect x={OUT_X} y={OUT_Y} width={OUT_W} height={OUT_H} rx={24} />
          </clipPath>
        </defs>

        {/* the two legs */}
        <line className="stroke-border" x1={LEG_1.x1} y1={MID} x2={LEG_1.x2} y2={MID} strokeWidth={1.75} />
        <line className="stroke-border" x1={LEG_2.x1} y1={MID} x2={LEG_2.x2} y2={MID} strokeWidth={1.75} />

        {/* the transcript */}
        <rect className="fill-muted stroke-border" x={SRC_X} y={SRC_Y} width={SRC_W} height={SRC_H} rx={28} fillOpacity={PANEL} strokeWidth={1.5} />
        <rect x={SPEAKER_X} y={126} width={26} height={26} rx={8} fill="currentColor" />
        <text className="fill-foreground" x={SPEAKER_X + 42} y={148} fontSize={28} fontWeight={600}>
          {title}
        </text>
        <text className="fill-muted-foreground" x={SPEAKER_X} y={200} fontSize={22}>
          {meta}
        </text>
        <line className="stroke-border" x1={SPEAKER_X} y1={228} x2={SRC_X + SRC_W - PAD} y2={228} strokeWidth={1.5} />

        {steps.map((s, i) => {
          const top = tops[i];
          const lit = running && i === slot;
          return (
            <g key={i}>
              <text className="fill-foreground" x={SPEAKER_X} y={top} fillOpacity={0.8} fontSize={21} fontWeight={600}>
                {s.who}
              </text>
              <text x={SPEAKER_X} y={top + 28} className={lit ? "" : "fill-muted-foreground"} fill={lit ? "currentColor" : undefined} fontSize={20}>
                {s.at}
              </text>
              {lit &&
                s.lines.map((_, j) => {
                  const b = boxes[key(i, j)];
                  if (!b || !b.width) return null;
                  return (
                    <motion.rect
                      key={`hl-${tick}-${j}`}
                      x={b.x - 8}
                      y={b.y - 5}
                      width={b.width + 16}
                      height={b.height + 10}
                      rx={7}
                      fill="currentColor"
                      fillOpacity={0.28}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: HL_IN * S, delay: j * 0.06, ease: EASE }}
                    />
                  );
                })}
              {s.lines.map((line, j) => (
                <text
                  key={j}
                  ref={(el) => {
                    lineRefs.current[key(i, j)] = el;
                  }}
                  x={QUOTE_X}
                  y={top + j * LINE_STEP}
                  className={lit ? "fill-foreground" : "fill-muted-foreground"}
                  fontSize={24}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        {running && <Rider key={`out-${tick}`} x1={LEG_1.x1} x2={LEG_1.x2} delay={OUT_AT * S} />}

        {/* the AI, working only while something is in its hands */}
        <rect className="fill-muted" x={HUB_X} y={MID - HUB / 2} width={HUB} height={HUB} rx={34} fillOpacity={PANEL} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.75} />
        {running && (
          <g clipPath={`url(#${uid}-hub)`}>
            <motion.rect
              key={`work-${tick}`}
              y={MID - HUB / 2}
              width={SWEEP}
              height={HUB}
              fill={`url(#${uid}-charge)`}
              initial={{ x: HUB_X - SWEEP }}
              animate={{ x: HUB_X + HUB }}
              transition={{ duration: WORK * S, delay: WORK_AT * S, ease: "easeInOut" }}
            />
          </g>
        )}
        <Spark cx={HUB_X + HUB / 2} cy={MID} r={34} color="currentColor" />

        {running && <Rider key={`in-${tick}`} x1={LEG_2.x1} x2={LEG_2.x2} delay={IN_AT * S} />}

        {/* the screen, built one message at a time */}
        <motion.g
          clipPath={`url(#${uid}-screen)`}
          animate={{ opacity: slot === SLOTS - 1 && !still ? [1, 1, 0] : 1 }}
          transition={slot === SLOTS - 1 && !still ? { duration: S, times: [0, 0.6, 0.92], ease: "easeInOut" } : { duration: 0 }}
        >
          <rect className="fill-muted stroke-border" x={OUT_X} y={OUT_Y} width={OUT_W} height={OUT_H} rx={24} fillOpacity={PANEL} strokeWidth={1.5} />
          {slot === 0 && !still && (
            <motion.rect className="fill-muted stroke-border"
 key={`empty-${cycle}`}
 x={OUT_X}
 y={OUT_Y}
 width={OUT_W}
 height={OUT_H}
 rx={24}
 fillOpacity={PANEL}
 
 strokeWidth={1.5}
 strokeDasharray="22 18"
 animate={{ opacity: [1, 1, 0] }}
 transition={{ duration: S, times: [0, ADD_AT, ADD_AT + ADD] }}
 />
          )}

          {/* 1: the shell and its title */}
          {reached >= 0 && (
            <motion.g key={`p0-${cycle}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: ADD * S, delay: lands(0), ease: EASE }}>
              <text className="fill-foreground" x={IN_X} y={OUT_Y + 66} fontSize={30} fontWeight={600}>
                {screenTitle}
              </text>
              <Bar x={IN_X} y={OUT_Y + 84} w={128} h={10} />
            </motion.g>
          )}

          {/* 2: the main action, top right */}
          {reached >= 1 && (
            <motion.g key={`p1-${cycle}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: ADD * S, delay: lands(1), ease: EASE }}>
              <rect x={IN_X + IN_W - 190} y={OUT_Y + 38} width={190} height={50} rx={25} fill="currentColor" />
              <Bar x={IN_X + IN_W - 148} y={OUT_Y + 57} w={106} h={12} tone="fill-primary-foreground" fill={accentForeground} />
            </motion.g>
          )}

          {/* 3: the metrics, and 4: where they go once the list arrives */}
          {reached >= 2 &&
            [0, 1, 2, 3].map((k) => {
              const at = spot(k, together);
              const from = spot(k, false);
              const move = { duration: 0.6, delay: lands(3), ease: EASE };
              return (
                <motion.g
                  key={`m${k}-${cycle}`}
                  initial={{ opacity: 0, x: from.x, y: from.y + 10 }}
                  animate={{ opacity: 1, x: at.x, y: at.y }}
                  transition={{ opacity: { duration: ADD * S, delay: lands(2) }, x: move, y: move }}
                >
                  <rect className="fill-muted stroke-border" width={CARD_W} height={CARD_H} rx={18} fillOpacity={0.35} strokeWidth={1.5} />
                  <Bar x={20} y={22} w={64} h={10} />
                  <Bar x={20} y={46} w={54 + k * 6} h={22} tone="fill-muted-foreground" opacity={0.45} />
                  {[0, 1, 2, 3, 4].map((b) => {
                    const tall = 10 + ((b * 7 + k * 5) % 22);
                    return <rect className="fill-muted-foreground" key={b} x={20 + b * 15} y={CARD_H - 24 - tall} width={9} height={tall} rx={4} fillOpacity={0.3} />;
                  })}
                </motion.g>
              );
            })}

          {/* 4: what to do next, in the room the metrics just made */}
          {reached >= 3 && (
            <motion.g key={`p3-${cycle}`} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: lands(3, 0.22), ease: EASE }}>
              <rect className="fill-muted stroke-border" x={TODO_X} y={BODY_Y} width={TODO_W} height={BODY_H} rx={18} fillOpacity={0.35} strokeWidth={1.5} />
              <Bar x={TODO_X + 22} y={BODY_Y + 26} w={112} h={12} tone="fill-muted-foreground" opacity={0.45} />
              {[0, 1, 2, 3].map((r) => (
                <g key={r}>
                  <rect x={TODO_X + 22} y={BODY_Y + 66 + r * 42} width={18} height={18} rx={6} fill="none" className={r === 0 ? "" : "stroke-border"} stroke={r === 0 ? "currentColor" : undefined} strokeWidth={1.5} />
                  <Bar x={TODO_X + 52} y={BODY_Y + 70 + r * 42} w={TODO_W - 96 - r * 16} h={10} />
                </g>
              ))}
            </motion.g>
          )}
        </motion.g>
      </svg>

      {/* the conversation as text, for screen readers */}
      <figcaption className="sr-only">
        <p>
          {title}, {meta}
        </p>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              {s.who} at {s.at}: {s.text}
            </li>
          ))}
        </ol>
      </figcaption>

      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          title={paused ? "Play" : "Pause"}
          className="absolute bottom-[6%] right-[3%] inline-flex size-11 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      )}
    </figure>
  );
}

export default TranscriptToPrototype;
