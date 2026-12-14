// Badge: a word or two of status, ported to React from the <sg-badge> Web
// Component in sarat-asymmetrica/susegad-ui (packages/components/badge).
// MIT License, copyright (c) 2026 Sarat Chandra Gnanamgari, Asymmetrica.
//
// The text carries the meaning; a shape per tone backs it up for anyone who
// cannot tell the colours apart; colour comes last.
//
//   <Badge tone="success">Paid</Badge>
//   <Badge tone="info" busy register="playful">Saving</Badge>
//
// Props: tone (neutral | accent | success | warning | danger | info),
// busy (the thing is still happening; the words should say so), seed (the
// hand-inked outline's seed; defaults to the text), register (quiet | warm |
// playful — quiet is a plain bordered chip, warm draws a hand-inked outline,
// playful fills a chip with the tone and adds a tiny kolam flower).
"use client";

import * as React from "react";

export type BadgeTone =
  "neutral" | "accent" | "success" | "warning" | "danger" | "info";
export type BadgeRegister = "quiet" | "warm" | "playful";

const TONES: BadgeTone[] = [
  "neutral",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
];
const toneOf = (v?: string | null): BadgeTone =>
  TONES.includes(v as BadgeTone) ? (v as BadgeTone) : "neutral";

/** Mostly Latin, Devanagari or Kannada (Indic scripts carry matras above/below the line and need taller leading). */
function scriptOf(text: string): "latin" | "devanagari" | "kannada" | "other" {
  const count = { latin: 0, devanagari: 0, kannada: 0, other: 0 };
  for (const ch of text) {
    if (/\p{Script=Latin}/u.test(ch)) count.latin++;
    else if (/\p{Script=Devanagari}/u.test(ch)) count.devanagari++;
    else if (/\p{Script=Kannada}/u.test(ch)) count.kannada++;
    else if (/\p{L}/u.test(ch)) count.other++;
  }
  const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return (best[1] === 0 ? "latin" : best[0]) as
    "latin" | "devanagari" | "kannada" | "other";
}

// ── seeded randomness and noise (packages/engine/src/{rng,noise,math}.js) ──

function hashSeed(s: number | string): number {
  if (typeof s === "number") return Math.imul((s * 1000) | 0, 2654435761) >>> 0;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG (mulberry32): same seed, same drawing, every time. */
function rng(seed: number | string = 1) {
  let a = hashSeed(seed);
  const r = (() => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as (() => number) & { int: (lo: number, hi: number) => number };
  r.int = (lo: number, hi: number) => Math.floor(lo + (hi - lo + 1) * r());
  return r;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Seeded 3D Perlin noise, roughly in [-1, 1]. */
function makeNoise(seed: number | string = 1) {
  const r = rng(seed);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h: number, x: number, y: number, z: number) => {
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return (h & 1 ? -u : u) + (h & 2 ? -v : v);
  };
  return function noise(x: number, y = 0, z = 0) {
    const fx = Math.floor(x),
      fy = Math.floor(y),
      fz = Math.floor(z);
    const X = fx & 255,
      Y = fy & 255,
      Z = fz & 255;
    x -= fx;
    y -= fy;
    z -= fz;
    const u = fade(x),
      v = fade(y),
      w = fade(z);
    const A = p[X] + Y,
      AA = p[A] + Z,
      AB = p[A + 1] + Z;
    const B = p[X + 1] + Y,
      BA = p[B] + Z,
      BB = p[B + 1] + Z;
    return lerp(
      lerp(
        lerp(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u),
        lerp(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u),
        v,
      ),
      lerp(
        lerp(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u),
        lerp(
          grad(p[AB + 1], x, y - 1, z - 1),
          grad(p[BB + 1], x - 1, y - 1, z - 1),
          u,
        ),
        v,
      ),
      w,
    );
  };
}

// ── badge.core.js: the pure core ───────────────────────────────────────────

/**
 * A hand-inked rounded rectangle: the outline resampled every few pixels and
 * nudged along its normal by seeded noise, and closed with a small overlap,
 * the way a pen comes back past where it started. Two passes, the second
 * finer and offset, like a nib going round twice.
 */
function inkOutline(
  w: number,
  h: number,
  seed: string,
  {
    radius = 5,
    wobble = 0.8,
    inset = 1.5,
  }: { radius?: number; wobble?: number; inset?: number } = {},
): { d: string[] } {
  const x0 = inset,
    y0 = inset,
    x1 = w - inset,
    y1 = h - inset;
  const r = Math.max(0, Math.min(radius, (x1 - x0) / 2, (y1 - y0) / 2));
  const ideal: number[][] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 6; i++) {
      const a = a0 + (i / 6) * (Math.PI / 2);
      ideal.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  const edge = (ax: number, ay: number, bx: number, by: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
    for (let i = 1; i < n; i++)
      ideal.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
  };
  ideal.push([x0 + r, y0]);
  edge(x0 + r, y0, x1 - r, y0);
  arc(x1 - r, y0 + r, -Math.PI / 2);
  edge(x1, y0 + r, x1, y1 - r);
  arc(x1 - r, y1 - r, 0);
  edge(x1 - r, y1, x0 + r, y1);
  arc(x0 + r, y1 - r, Math.PI / 2);
  edge(x0, y1 - r, x0, y0 + r);
  arc(x0 + r, y0 + r, Math.PI);
  const cx = w / 2,
    cy = h / 2;
  const passes: number[][][] = [];
  for (let pass = 0; pass < 2; pass++) {
    const noise = makeNoise(`badge-ink:${seed}:${pass}`);
    const R = rng(`badge-ink:${seed}:${pass}`);
    const amp = wobble * (pass ? 0.7 : 1);
    const pts = ideal.map(([x, y], i) => {
      const dx = x - cx,
        dy = y - cy,
        len = Math.hypot(dx, dy) || 1;
      const k = noise(i * 0.18, pass * 7.3) * amp + (pass ? 0.35 : 0);
      return [x + (dx / len) * k, y + (dy / len) * k];
    });
    const over = 2 + R.int(0, 2);
    for (let i = 1; i <= over; i++) pts.push(pts[i]);
    passes.push(pts);
  }
  const f = (v: number) => +v.toFixed(2);
  return {
    d: passes.map((p) => `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`),
  };
}

/**
 * The playful motif: a tiny kolam flower, four petal loops drawn round a
 * centre dot, on a 12 × 12 grid.
 */
const MOTIF = {
  centre: [6, 6] as [number, number],
  petals: (
    [
      [6, 3.2],
      [8.8, 6],
      [6, 8.8],
      [3.2, 6],
    ] as [number, number][]
  ).map(([x, y]) => {
    const dx = x - 6,
      dy = y - 6,
      nx = -dy * 0.62,
      ny = dx * 0.62;
    const f = (v: number) => +v.toFixed(2);
    return `M6 6C${f(6 + dx * 0.3 + nx)} ${f(6 + dy * 0.3 + ny)} ${f(x + dx * 0.9 + nx * 0.8)} ${f(
      y + dy * 0.9 + ny * 0.8,
    )} ${f(x + dx * 0.55)} ${f(y + dy * 0.55)}C${f(x + dx * 0.9 - nx * 0.8)} ${f(
      y + dy * 0.9 - ny * 0.8,
    )} ${f(6 + dx * 0.3 - nx)} ${f(6 + dy * 0.3 - ny)} 6 6z`;
  }),
};

type Motion = "still" | "state" | "ambient" | "full";

/** Busy motion by component motion value, as WAAPI keyframes and timing, or null. */
function busyMotion(
  motion: Motion,
): { frames: Keyframe[]; timing: KeyframeAnimationOptions } | null {
  if (motion === "still" || motion === "state") return null; // quiet and reduced motion: a still mark, the word says it
  if (motion === "ambient")
    return {
      frames: [{ opacity: 1 }, { opacity: 0.4 }],
      timing: {
        duration: 1400,
        iterations: Infinity,
        direction: "alternate",
        easing: "ease-in-out",
      },
    };
  return {
    frames: [{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }],
    timing: { duration: 2400, iterations: Infinity, easing: "linear" },
  };
}

/** Component motion: 'still' under reduced motion, 'state' in quiet, then 'ambient' or 'full'. */
function componentMotion(
  register: BadgeRegister,
  reducedMotion: boolean,
): Motion {
  if (reducedMotion) return "still";
  if (register === "quiet") return "state";
  return register === "playful" ? "full" : "ambient";
}

// ── React hooks replacing the custom-element lifecycle (packages/core/component.js) ──

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useVisible(ref: React.RefObject<HTMLElement | null>): boolean {
  const [visible, setVisible] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return visible;
}

export interface BadgeProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "color"
> {
  /** neutral | accent | success | warning | danger | info. Default: neutral. */
  tone?: BadgeTone;
  /** The thing is still happening; the words should say so. */
  busy?: boolean;
  /** The hand-inked outline's seed. Defaults to the badge's own text. */
  seed?: string;
  /** quiet (plain bordered chip) | warm (hand-inked outline) | playful (filled chip + kolam). Default: warm. */
  register?: BadgeRegister;
}

/** A word or two of status: the text carries the meaning, a shape per tone backs it up, colour comes last. */
export default function Badge({
  tone,
  busy = false,
  seed,
  register = "warm",
  className,
  children,
  ...rest
}: BadgeProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const path0Ref = React.useRef<SVGPathElement>(null);
  const path1Ref = React.useRef<SVGPathElement>(null);

  const resolvedTone = toneOf(tone);
  const reducedMotion = useReducedMotion();
  const visible = useVisible(hostRef);
  const motion = componentMotion(register, reducedMotion);

  const [text, setText] = React.useState("");
  React.useLayoutEffect(() => {
    setText(hostRef.current?.textContent?.trim() ?? "");
  }, [children]);

  const script = React.useMemo(() => scriptOf(text), [text]);
  const resolvedSeed = seed || text;

  // warm: a hand-inked outline, redrawn whenever the badge resizes or its seed changes
  React.useEffect(() => {
    if (register !== "warm") return;
    const host = hostRef.current;
    const svg = svgRef.current;
    if (!host || !svg) return;
    let raf = 0;
    let key = "";
    const draw = () => {
      raf = 0;
      const b = host.getBoundingClientRect();
      const w = +b.width.toFixed(2),
        h = +b.height.toFixed(2);
      const k = `${resolvedSeed}|${w}|${h}`;
      if (!w || !h || k === key) return;
      key = k;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const wobble =
        parseFloat(getComputedStyle(host).getPropertyValue("--sg-wobble")) ||
        0.6;
      const { d } = inkOutline(w, h, resolvedSeed, {
        radius: Math.min(6, h / 2.6),
        wobble: wobble * 2.2,
      });
      path0Ref.current?.setAttribute("d", d[0]);
      path1Ref.current?.setAttribute("d", d[1]);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    schedule();
    const ro = new ResizeObserver(schedule);
    ro.observe(host);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [register, resolvedSeed]);

  // busy: breathe (warm, ::before) or turn (playful, the kolam); off screen or under reduced motion, nothing moves
  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const m = busy ? busyMotion(motion) : null;
    let anim: Animation | null = null;
    if (m) {
      if (register === "playful" && svgRef.current) {
        anim = svgRef.current.animate(m.frames, m.timing);
      } else if (register === "warm") {
        anim = host.animate(m.frames, {
          ...m.timing,
          pseudoElement: "::before",
        } as KeyframeAnimationOptions);
      }
    }
    if (anim) visible ? anim.play() : anim.pause();
    return () => anim?.cancel();
  }, [busy, motion, register, visible]);

  return (
    <span
      ref={hostRef}
      className={["sg-badge", className].filter(Boolean).join(" ")}
      data-tone={resolvedTone}
      data-skin={register}
      data-sg-script={script}
      {...rest}
    >
      {children}
      {register === "warm" && (
        <svg
          ref={svgRef}
          className="sg-badge-ink"
          aria-hidden="true"
          focusable="false"
          preserveAspectRatio="none"
        >
          <path ref={path0Ref} />
          <path ref={path1Ref} />
        </svg>
      )}
      {register === "playful" && (
        <svg
          ref={svgRef}
          className="sg-badge-motif"
          viewBox="0 0 12 12"
          aria-hidden="true"
          focusable="false"
        >
          {MOTIF.petals.map((d, i) => (
            <path key={i} d={d} />
          ))}
          <circle
            cx={MOTIF.centre[0]}
            cy={MOTIF.centre[1]}
            r={1.3}
            className="sg-badge-motif-eye"
          />
        </svg>
      )}
    </span>
  );
}
