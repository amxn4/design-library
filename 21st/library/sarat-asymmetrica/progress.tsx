"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { kolamArt } from "@/components/ui/progress-utils/progress-kolam";

// Ported from susegad-ui (MIT, Sarat Chandra Gnanamgari / Asymmetrica):
// packages/components/progress/{progress.js,progress.css,skins/{quiet,warm,playful}.js}
// https://github.com/sarat-asymmetrica/susegad-ui
//
// The original is a light-DOM custom element, <sg-progress>, that enhances a
// native <progress> child. This React port keeps the same visible structure,
// class names, copy and behaviour; the native-child "slot" becomes `value`/
// `max`/`ariaLabel` props, and the lazily-loaded "skin" contract becomes two
// presentational subcomponents (WarmArt / PlayfulArt) driving the exact same
// SVG markup and Web Animations API calls as the originals.

export type ProgressRegister = "quiet" | "warm" | "playful";

export interface ProgressProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "role"
> {
  /** The value on the native element, or null/undefined when indeterminate. */
  value?: number | null;
  /** Defaults to 1, as on the native <progress>. */
  max?: number;
  /** The words shown above the bar, which also name it for screen readers. */
  label?: string;
  /** Set this when there is no visible label, mirroring the native element's own aria-label. */
  ariaLabel?: string;
  /** quiet | warm | playful. Defaults to warm. */
  register?: ProgressRegister;
  /** Fires once when the value reaches the maximum (the original's `sg-complete` event). */
  onComplete?: (detail: { label: string }) => void;
}

/** Every string people read, per register where the register changes the words. */
const STRINGS = {
  working: {
    quiet: "In progress",
    warm: "Working on it",
    playful: "On its way",
  },
  done: { quiet: "Complete", warm: "Done", playful: "Done" },
  percent: (n: number) => `${n}%`,
} as const;

/**
 * Pure: the state a skin draws. `value` and `max` as the native element holds
 * them; `determinate` is false when there is no value.
 */
export function progressState({
  value = 0,
  max = 1,
  determinate = true,
  label = "",
  register = "warm",
}: {
  value?: number;
  max?: number;
  determinate?: boolean;
  label?: string;
  register?: ProgressRegister;
} = {}) {
  const m = max > 0 ? max : 1;
  const fraction = determinate ? Math.min(1, Math.max(0, value / m)) : null;
  const percent = fraction === null ? null : Math.floor(fraction * 100 + 1e-9);
  const done = fraction === 1;
  const words = STRINGS[done ? "done" : "working"] as Record<
    ProgressRegister,
    string
  >;
  return {
    label,
    determinate,
    fraction,
    percent,
    done,
    register,
    text:
      fraction === null
        ? (words[register] ?? words.warm)
        : done
          ? (words[register] ?? words.warm)
          : STRINGS.percent(percent as number),
  };
}

/** Warm skin: a small hand-inked kolam that draws exactly as far as the value and closes at 100%. */
function WarmArt({
  fraction,
  done,
  moving,
  visible,
}: {
  fraction: number | null;
  done: boolean;
  moving: boolean;
  visible: boolean;
}) {
  const art = React.useMemo(() => kolamArt(7), []);
  const reactId = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const fid = `sg-kolam-hand-${reactId}`;
  const lineRef = React.useRef<SVGPathElement>(null);
  const dotRefs = React.useRef<(SVGCircleElement | null)[]>([]);
  const shownRef = React.useRef(0);
  const animsRef = React.useRef<Animation[]>([]);

  React.useEffect(() => {
    const line = lineRef.current;
    const dots = dotRefs.current;
    if (!line) return;
    const stop = () => {
      animsRef.current.forEach((a) => a.cancel());
      animsRef.current = [];
    };
    const breathe = () => {
      if (animsRef.current.length || !moving) return;
      animsRef.current = dots
        .map((c, i) =>
          c?.animate([{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], {
            duration: 2800,
            delay: art.rings[i] * 350,
            iterations: Infinity,
            easing: "ease-in-out",
          }),
        )
        .filter(Boolean) as Animation[];
    };
    if (fraction === null) {
      line.style.strokeDashoffset = "100";
      shownRef.current = 0;
      breathe();
      animsRef.current.forEach((a) => (visible ? a.play() : a.pause()));
      return;
    }
    stop();
    const to = fraction * 100;
    if (to !== shownRef.current && moving && visible) {
      // the hand draws on to the new value, and no further
      line.animate(
        [
          { strokeDashoffset: 100 - shownRef.current },
          { strokeDashoffset: 100 - to },
        ],
        { duration: 420, easing: "cubic-bezier(0.45, 0.05, 0.25, 1)" },
      );
    }
    line.style.strokeDashoffset = String(100 - to);
    shownRef.current = to;
    const fill = done
      ? "var(--sg-accent, CanvasText)"
      : "var(--sg-ink-soft, GrayText)";
    dots.forEach((c) => c?.setAttribute("fill", fill));
    return () => stop();
  }, [fraction, done, moving, visible, art]);

  return (
    <svg
      className="sg-progress__art"
      viewBox="-4 -4 108 108"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={0.9}
            numOctaves={1}
            seed={3}
            result="n"
          />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={1.4} />
        </filter>
      </defs>
      <path
        d={art.d}
        fill="none"
        stroke="var(--sg-ink-soft, GrayText)"
        strokeOpacity={0.45}
        strokeWidth={1.1}
        strokeDasharray="0.1 3"
        strokeLinecap="round"
      />
      <path
        ref={lineRef}
        d={art.d}
        fill="none"
        stroke="var(--sg-ink, CanvasText)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        strokeDasharray="100 100"
        strokeDashoffset={100}
        style={{ filter: `url(#${fid})` }}
      />
      {(art.dots as [number, number][]).map(([x, y], i) => (
        <circle
          key={i}
          ref={(el) => {
            dotRefs.current[i] = el;
          }}
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          r={(art.cell * 0.1).toFixed(2)}
          fill="var(--sg-ink-soft, GrayText)"
        />
      ))}
    </svg>
  );
}

const GLASS = { cx: 40, top: 22, bottom: 94, rt: 25, rb: 19 };
const halfWidth = (y: number) =>
  GLASS.rt +
  (GLASS.rb - GLASS.rt) * ((y - GLASS.top) / (GLASS.bottom - GLASS.top));
// An empty glass is empty: at 0 the tea (and its foam) sits below the glass, out of sight.
const levelY = (f: number) =>
  f <= 0
    ? GLASS.bottom + 4
    : GLASS.bottom - 4 - f * (GLASS.bottom - 4 - (GLASS.top + 7));
/** The level eases to the value, dips a little below it and settles. A larger y is lower tea. */
function sloshFrames(from: number, to: number): [number, number][] {
  const target = levelY(to);
  const dip = Math.min(2.2, Math.abs(levelY(from) - target) * 0.25);
  return [
    [levelY(from), 0],
    [target, 0.62],
    [target + dip, 0.8],
    [target + dip * 0.3, 0.92],
    [target, 1],
  ];
}
/** A steam wisp, a gentle S rising from the rim, as an SVG path. */
function wisp(i: number) {
  const x0 = GLASS.cx - 9 + i * 9;
  const pts: string[] = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    const y = GLASS.top - 3 - t * 34;
    pts.push(
      `${(x0 + Math.sin(t * 5.2 + i * 1.7) * (2 + t * 5)).toFixed(2)} ${y.toFixed(2)}`,
    );
  }
  return "M" + pts.join("L");
}

/** Playful skin: a cutting-chai glass that fills with tea as the value rises, steam curling off the top. */
function PlayfulArt({
  fraction,
  moving,
  visible,
}: {
  fraction: number | null;
  moving: boolean;
  visible: boolean;
}) {
  const { cx, top, bottom, rt, rb } = GLASS;
  const reactId = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const clipId = `sg-chai-${reactId}`;
  const bodyRef = React.useRef<SVGGElement>(null);
  const steamRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const pourRef = React.useRef<SVGPathElement>(null);
  const shownRef = React.useRef<number | null>(null);
  const loopsRef = React.useRef<Animation[]>([]);
  const modeRef = React.useRef("");

  const inside = `M${cx - rt + 1.5} ${top}L${cx + rt - 1.5} ${top}L${cx + rb - 1.5} ${bottom - 3}Q${cx} ${bottom + 1} ${cx - rb + 1.5} ${bottom - 3}Z`;

  const flutes = React.useMemo(() => {
    const out: string[] = [];
    for (let k = 1; k <= 6; k++) {
      const u = k / 7 - 0.5;
      const y0 = bottom - 6;
      const y1 = top + 24;
      out.push(
        `M${cx + u * 2 * (halfWidth(y0) - 2)} ${y0}L${cx + u * 2 * (halfWidth(y1) - 2)} ${y1}`,
      );
    }
    return out;
  }, [cx, top, bottom]);

  React.useEffect(() => {
    const stop = () => {
      loopsRef.current.forEach((a) => a.cancel());
      loopsRef.current = [];
    };
    const f = fraction ?? 0;
    if (
      shownRef.current !== null &&
      f !== shownRef.current &&
      moving &&
      visible &&
      bodyRef.current
    ) {
      // the tea moves to the new value and sloshes a little, always below it
      bodyRef.current.animate(
        sloshFrames(shownRef.current, f).map(([y, offset]) => ({
          transform: `translateY(${y}px)`,
          offset,
        })),
        { duration: 560, easing: "ease-out" },
      );
    }
    if (bodyRef.current)
      bodyRef.current.style.transform = `translateY(${levelY(f)}px)`;
    shownRef.current = f;

    const wantSteam = fraction === null || fraction > 0.04;
    const wantPour = fraction === null;
    const next = `${wantSteam}|${wantPour}|${moving}`;
    if (next === modeRef.current) {
      loopsRef.current.forEach((a) => (visible ? a.play() : a.pause()));
      return;
    }
    modeRef.current = next;
    stop();
    // At rest the steam is drawn whole and faint; moving, a window of it travels up each wisp.
    steamRefs.current.forEach((p, i) => {
      if (!p) return;
      p.setAttribute(
        "opacity",
        wantSteam && !moving ? String(0.42 - i * 0.08) : "0",
      );
      p.setAttribute("stroke-dasharray", moving ? "38 100" : "none");
    });
    pourRef.current?.setAttribute("opacity", wantPour ? "0.9" : "0");
    if (!moving) return;
    if (wantSteam) {
      loopsRef.current.push(
        ...(steamRefs.current
          .map((p, i) =>
            p?.animate(
              [
                { strokeDashoffset: 38, opacity: 0 },
                { opacity: 0.75, offset: 0.35 },
                { strokeDashoffset: -100, opacity: 0 },
              ],
              {
                duration: 3200,
                delay: i * 1050,
                iterations: Infinity,
                easing: "ease-out",
              },
            ),
          )
          .filter(Boolean) as Animation[]),
      );
    }
    if (wantPour && pourRef.current) {
      loopsRef.current.push(
        pourRef.current.animate(
          [{ strokeDashoffset: 12 }, { strokeDashoffset: 0 }],
          { duration: 260, iterations: Infinity },
        ),
      );
    }
    loopsRef.current.forEach((a) => (visible ? a.play() : a.pause()));
  }, [fraction, moving, visible]);

  return (
    <svg
      className="sg-progress__art"
      viewBox="0 -16 80 118"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={inside} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g ref={bodyRef}>
          <rect
            x={cx - rt}
            y={0}
            width={rt * 2}
            height={120}
            fill="var(--sg-chai, #c28550)"
          />
          <ellipse
            cx={cx}
            cy={0}
            rx={rt}
            ry={2.6}
            fill="var(--sg-chai-foam, #ead0a4)"
          />
        </g>
      </g>
      <path
        d={inside}
        fill="color-mix(in oklab, var(--sg-pool, #6fa3ad) 14%, transparent)"
      />
      {flutes.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke="var(--sg-ink, CanvasText)"
          strokeOpacity={0.22}
          strokeWidth={0.9}
          fill="none"
        />
      ))}
      <path
        d={`M${cx - rt} ${top}L${cx - rb} ${bottom - 3}Q${cx} ${bottom + 2.5} ${cx + rb} ${bottom - 3}L${cx + rt} ${top}`}
        fill="none"
        stroke="var(--sg-ink, CanvasText)"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx={cx}
        cy={top}
        rx={rt}
        ry={3.4}
        fill="none"
        stroke="var(--sg-ink, CanvasText)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${cx - rt + 6} ${top + 8}L${cx - rb + 5} ${bottom - 12}`}
        stroke="#fffaf0"
        strokeOpacity={0.7}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          ref={(el) => {
            steamRefs.current[i] = el;
          }}
          d={wisp(i)}
          fill="none"
          stroke="var(--sg-ink-soft, GrayText)"
          strokeWidth={1.6}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="38 100"
          opacity={0}
        />
      ))}
      <path
        ref={pourRef}
        d={`M${cx + 3} -14L${cx + 3} ${bottom - 6}`}
        stroke="var(--sg-chai, #c28550)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray="7 5"
        opacity={0}
      />
    </svg>
  );
}

let uid = 0;

export default function Progress({
  value = null,
  max = 1,
  label = "",
  ariaLabel,
  register = "warm",
  className,
  onComplete,
  ...rest
}: ProgressProps) {
  const determinate = value !== null && value !== undefined;
  const s = React.useMemo(
    () =>
      progressState({ value: value ?? 0, max, determinate, label, register }),
    [value, max, determinate, label, register],
  );

  const idRef = React.useRef<string>();
  if (!idRef.current) idRef.current = `sg-progress-${++uid}`;
  const labelId = idRef.current;

  const lastDoneRef = React.useRef(false);
  React.useEffect(() => {
    if (s.done && !lastDoneRef.current) onComplete?.({ label: s.label });
    lastDoneRef.current = s.done;
  }, [s.done, s.label, onComplete]);

  const hostRef = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Component motion: 'still' under reduced motion, 'state' in quiet, 'ambient'/'full' otherwise.
  const moving = !reducedMotion && register !== "quiet";

  return (
    <div
      ref={hostRef}
      className={cn("sg-progress", className)}
      data-skin={register}
      {...rest}
    >
      {register === "warm" && (
        <WarmArt
          fraction={s.fraction}
          done={s.done}
          moving={moving}
          visible={visible}
        />
      )}
      {register === "playful" && (
        <PlayfulArt fraction={s.fraction} moving={moving} visible={visible} />
      )}
      <span className="sg-progress__head">
        {label ? (
          <span className="sg-progress__label" id={labelId}>
            {label}
          </span>
        ) : null}
        <span className="sg-progress__value" aria-hidden="true">
          {s.text}
        </span>
      </span>
      <progress
        className="sg-progress__native"
        value={determinate ? (value as number) : undefined}
        max={max}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel : undefined}
      >
        {s.text}
      </progress>
    </div>
  );
}
