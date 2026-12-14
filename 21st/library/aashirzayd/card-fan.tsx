"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Card Fan — a hand-annotated, physically-sprung deck of cards.

   Cards fan out around a focused centre card; the three front cards get
   handwritten notes with arrows that draw themselves in. Drag or swipe with
   momentum, click any card to bring it forward, use the arrow keys, or let
   it autoplay. The centre card tilts toward the pointer with a moving
   sheen, back cards soften into blur and greyscale, and there's a like
   counter with a heart burst. Works with photos, the built-in logo marks,
   the built-in illustrated portraits, or any React content.
   ────────────────────────────────────────────────────────────────────────── */

export type FanMark = "halo" | "prism" | "stack" | "spark" | "orbit" | "wave";

export type FanPortrait = {
  skin: string;
  hair: string;
  top: string;
  bg: string;
  glow?: string;
  style?: "long" | "short" | "bun" | "curly" | "bob";
  outfit?: "blazer" | "hoodie" | "tee";
  beard?: boolean;
};

export type FanItem = {
  id: string;
  /** Handwritten note shown next to the card when it's in front. */
  note: string;
  /** Accessible label (defaults to note). */
  label?: string;
  /** Photo URL. */
  image?: string;
  /** Built-in brand-style mark. */
  mark?: FanMark;
  /** Wordmark under a mark. */
  wordmark?: string;
  /** Built-in illustrated portrait. */
  portrait?: FanPortrait;
  /** Anything else. */
  content?: React.ReactNode;
};

export type CardFanProps = {
  items?: FanItem[];
  initialIndex?: number;
  autoplay?: boolean;
  interval?: number;
  likes?: number;
  showLikes?: boolean;
  showDots?: boolean;
  /** Ambient blue/violet aurora behind the deck. */
  background?: "aurora" | "plain";
  /** MouseUI watermark at the top; reveals a link on hover. */
  watermark?: boolean;
  watermarkHref?: string;
  onChange?: (index: number, item: FanItem) => void;
  onLike?: (count: number) => void;
  className?: string;
  style?: React.CSSProperties;
};

export const DEMO_FAN_ITEMS: FanItem[] = [
  { id: "stack", note: "Stratus Cloud", mark: "stack", wordmark: "stratus" },
  { id: "mira", note: "Mira Kapoor", portrait: { skin: "#e8b796", hair: "#2a1a14", top: "#151518", bg: "#3b1d14", glow: "#ffb547", style: "long", outfit: "blazer" } },
  { id: "leo", note: "Leo Tanaka", portrait: { skin: "#f0c7a2", hair: "#1b1b1f", top: "#2f6fe4", bg: "#1d2530", glow: "#8fb3ff", style: "short", outfit: "hoodie" } },
  { id: "prism", note: "Prism Labs", mark: "prism", wordmark: "prism labs" },
  { id: "ava", note: "Ava Brooks", portrait: { skin: "#8d5a3b", hair: "#120c0a", top: "#e9e4da", bg: "#2b2420", glow: "#f6a86b", style: "curly", outfit: "tee" } },
  { id: "halo", note: "Halo AI", mark: "halo", wordmark: "halo" },
  { id: "sam", note: "Sam Okafor", portrait: { skin: "#6e4430", hair: "#0e0b0a", top: "#1f3d33", bg: "#1a2420", glow: "#7fe0b0", style: "short", outfit: "blazer", beard: true } },
  { id: "orbit", note: "Orbit Pay", mark: "orbit", wordmark: "orbit" },
  { id: "nora", note: "Nora Lind", portrait: { skin: "#f3d0b5", hair: "#c9894a", top: "#7a3cff", bg: "#251a33", glow: "#d6a8ff", style: "bun", outfit: "tee" } },
];

/* ── art ───────────────────────────────────────────────────────────────── */

function Portrait({ p, uid }: { p: FanPortrait; uid: string }) {
  const g = "fp" + uid;
  const st = p.style ?? "short";
  const dark = (c: string, k = 0.82) => `color-mix(in srgb, ${c} ${Math.round(k * 100)}%, #000)`;
  return (
    <svg viewBox="0 0 240 270" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id={g + "bg"} cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor={p.bg} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.bg} />
        </radialGradient>
        <radialGradient id={g + "gl"} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={p.glow ?? "#ffb547"} stopOpacity="1" />
          <stop offset="0.62" stopColor={p.glow ?? "#ffb547"} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.glow ?? "#ffb547"} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g + "sk"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.skin} />
          <stop offset="1" stopColor={dark(p.skin, 0.84)} />
        </linearGradient>
        <linearGradient id={g + "tp"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={dark(p.top, 0.7)} />
        </linearGradient>
        <linearGradient id={g + "hr"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`color-mix(in srgb, ${p.hair} 85%, #fff)`} />
          <stop offset="1" stopColor={p.hair} />
        </linearGradient>
      </defs>
      <rect width="240" height="270" fill={p.bg} />
      <rect width="240" height="270" fill={`url(#${g}bg)`} />
      <circle cx="120" cy="112" r="108" fill={`url(#${g}gl)`} />
      {st === "long" && <path d="M66 124 Q60 58 120 50 Q180 58 174 124 L184 226 Q120 246 56 226 Z" fill={`url(#${g}hr)`} />}
      {st === "bob" && <path d="M70 120 Q64 60 120 54 Q176 60 170 120 L172 170 Q120 182 68 170 Z" fill={`url(#${g}hr)`} />}
      {st === "curly" &&
        [
          [78, 92, 22], [96, 70, 24], [122, 62, 26], [148, 70, 24], [164, 92, 22], [170, 118, 18], [72, 118, 18],
        ].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={`url(#${g}hr)`} />)}
      {/* body */}
      <path d="M22 270 Q28 206 88 190 L152 190 Q212 206 218 270 Z" fill={`url(#${g}tp)`} />
      <path d="M102 156 L138 156 L140 194 Q120 210 100 194 Z" fill={dark(p.skin, 0.78)} />
      {p.outfit === "blazer" && (
        <>
          <path d="M100 191 L120 246 L140 191 L132 188 L120 214 L108 188 Z" fill="#f4f2ee" opacity="0.92" />
          <path d="M88 192 L118 252 L104 270 L70 270 Z M152 192 L122 252 L136 270 L170 270 Z" fill={dark(p.top, 0.86)} opacity="0.55" />
        </>
      )}
      {p.outfit === "hoodie" && (
        <>
          <path d="M80 196 Q120 236 160 196 Q156 214 120 222 Q84 214 80 196 Z" fill={dark(p.top, 0.78)} />
          <path d="M110 220 L108 252 M130 220 L132 252" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {p.outfit === "tee" && <path d="M98 192 Q120 210 142 192" fill="none" stroke={dark(p.top, 0.75)} strokeWidth="5" strokeLinecap="round" />}
      {/* head */}
      <ellipse cx="83" cy="122" rx="7" ry="11" fill={dark(p.skin, 0.9)} />
      <ellipse cx="157" cy="122" rx="7" ry="11" fill={dark(p.skin, 0.9)} />
      <ellipse cx="120" cy="114" rx="37" ry="45" fill={`url(#${g}sk)`} />
      <ellipse cx="136" cy="122" rx="18" ry="30" fill="#000" opacity="0.06" />
      {/* face */}
      <path d="M100 108 Q106 104 112 107 M128 107 Q134 104 140 108" stroke={dark(p.hair, 0.9)} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.85" />
      <ellipse cx="106.5" cy="117" rx="3.2" ry="3.6" fill="#1a1210" opacity="0.85" />
      <ellipse cx="133.5" cy="117" rx="3.2" ry="3.6" fill="#1a1210" opacity="0.85" />
      <circle cx="102" cy="132" r="7" fill="#ff7a7a" opacity="0.13" />
      <circle cx="138" cy="132" r="7" fill="#ff7a7a" opacity="0.13" />
      <path d="M120 120 Q117 130 121 133" stroke={dark(p.skin, 0.72)} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M110 141 Q120 149 130 141" stroke={dark(p.skin, 0.55)} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      {p.beard && <path d="M84 120 Q86 160 120 164 Q154 160 156 120 Q152 150 132 150 Q120 156 108 150 Q88 150 84 120 Z" fill={p.hair} opacity="0.9" />}
      {/* hair front */}
      {(st === "long" || st === "bob") && <path d="M80 116 Q78 66 120 62 Q164 64 160 112 Q150 82 126 80 Q116 96 82 116 Z" fill={`url(#${g}hr)`} />}
      {st === "short" && <path d="M82 112 Q78 64 122 62 Q166 66 158 110 Q152 84 132 84 Q110 80 98 88 Q88 96 82 112 Z" fill={`url(#${g}hr)`} />}
      {st === "bun" && (
        <>
          <circle cx="120" cy="56" r="18" fill={`url(#${g}hr)`} />
          <path d="M82 112 Q80 66 120 66 Q160 66 158 112 Q148 82 120 82 Q92 82 82 112 Z" fill={`url(#${g}hr)`} />
        </>
      )}
      {st === "curly" && <path d="M84 106 Q90 74 120 74 Q150 74 156 106 Q140 88 120 90 Q100 88 84 106 Z" fill={`url(#${g}hr)`} />}
    </svg>
  );
}

function Mark({ m, uid }: { m: FanMark; uid: string }) {
  const g = "fm" + uid;
  return (
    <svg viewBox="0 0 120 120" className="h-[58%] w-[58%]" aria-hidden>
      <defs>
        <linearGradient id={g + "a"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5f6d" />
          <stop offset="0.5" stopColor="#ffc371" />
          <stop offset="1" stopColor="#47e2a0" />
        </linearGradient>
        <linearGradient id={g + "b"} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2d7bff" />
          <stop offset="1" stopColor="#7a5cff" />
        </linearGradient>
        <linearGradient id={g + "c"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#00c2ff" />
          <stop offset="1" stopColor="#36e39b" />
        </linearGradient>
      </defs>
      {m === "stack" && (
        <>
          <path d="M28 56 a24 24 0 0 1 45 -10 a18 18 0 0 1 22 18" fill="none" stroke={`url(#${g}a)`} strokeWidth="17" strokeLinecap="round" />
          <path d="M24 74 h64 a14 14 0 0 0 0 -28" fill="none" stroke={`url(#${g}b)`} strokeWidth="17" strokeLinecap="round" />
        </>
      )}
      {m === "prism" && (
        <>
          <path d="M60 14 L104 92 L60 74 Z" fill={`url(#${g}b)`} />
          <path d="M60 14 L16 92 L60 74 Z" fill={`url(#${g}a)`} />
          <path d="M16 92 L104 92 L60 74 Z" fill={`url(#${g}c)`} />
        </>
      )}
      {m === "halo" && (
        <>
          <circle cx="48" cy="60" r="30" fill="none" stroke={`url(#${g}b)`} strokeWidth="14" />
          <circle cx="74" cy="60" r="30" fill="none" stroke={`url(#${g}a)`} strokeWidth="14" style={{ mixBlendMode: "multiply" }} />
        </>
      )}
      {m === "spark" && <path d="M60 10 C64 46 74 56 110 60 C74 64 64 74 60 110 C56 74 46 64 10 60 C46 56 56 46 60 10 Z" fill={`url(#${g}a)`} />}
      {m === "orbit" && (
        <>
          <circle cx="60" cy="60" r="22" fill={`url(#${g}b)`} />
          <ellipse cx="60" cy="60" rx="50" ry="18" fill="none" stroke={`url(#${g}a)`} strokeWidth="7" transform="rotate(-24 60 60)" />
          <circle cx="104" cy="42" r="7" fill="#47e2a0" />
        </>
      )}
      {m === "wave" &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M14 ${40 + i * 20} q 23 -18 46 0 t 46 0`} fill="none" stroke={`url(#${g}${"abc"[i]})`} strokeWidth="11" strokeLinecap="round" />
        ))}
    </svg>
  );
}

/* hand-drawn arrows (normalised to 64×56, tip at the end) */
const ARROWS = {
  down: "M10 6 C 2 22, 30 22, 26 10 C 22 0, 8 16, 22 34 C 28 42, 38 46, 46 48",
  side: "M6 8 C 18 2, 34 6, 30 18 C 26 28, 12 22, 20 14 C 30 6, 46 20, 52 46",
  up: "M24 50 C 30 40, 40 38, 36 30 C 32 24, 22 30, 28 22 C 34 12, 30 8, 26 4",
};

function Note({ text, place, drawKey, sc }: { text: string; place: number; drawKey: string; sc: string }) {
  // place: -1 top-left, 0 below, 1 top-right
  const common = "pointer-events-none absolute z-10 flex select-none items-center whitespace-nowrap";
  const font: React.CSSProperties = { fontFamily: '"Caveat", "Segoe Print", "Bradley Hand", cursive', color: "var(--ink)" };
  const arrow = (d: string, flip: boolean, rot: number, delay: number) => (
    <svg width="58" height="52" viewBox="0 0 64 56" className="shrink-0 overflow-visible" style={{ transform: `${flip ? "scaleX(-1) " : ""}rotate(${rot}deg)` }} aria-hidden>
      <path key={drawKey} d={d} fill="none" stroke="var(--ink)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: `${sc}-draw .7s ${delay}s cubic-bezier(.6,.1,.3,1) forwards` }} />
      <path key={drawKey + "h"} d="M0 0 l-7 -4 M0 0 l-3 -7" transform={tip(d)} fill="none" stroke="var(--ink)" strokeWidth="1.7" strokeLinecap="round" style={{ opacity: 0, animation: `${sc}-fade .2s ${delay + 0.62}s forwards` }} />
    </svg>
  );
  const label = (delay: number) => (
    <span key={drawKey + "t"} className="text-[20px] font-semibold leading-none sm:text-[23px]" style={{ ...font, opacity: 0, animation: `${sc}-ink .55s ${delay}s cubic-bezier(.2,.8,.2,1) forwards` }}>
      {text}
    </span>
  );
  if (place === 0)
    return (
      <div className={cn(common, "left-1/2 top-full -translate-x-1/2 flex-col")} style={{ marginTop: 2 }} data-note>
        <div style={{ marginLeft: 46 }}>{arrow(ARROWS.up, false, 0, 0.05)}</div>
        <div className="-mt-1">{label(0.45)}</div>
      </div>
    );
  const left = place < 0;
  return (
    <div className={cn(common, "bottom-full flex-col")} style={left ? { left: "-4%", marginBottom: 2, alignItems: "flex-start" } : { right: "-4%", marginBottom: 2, alignItems: "flex-end" }} data-note>
      <div style={left ? { marginLeft: -14 } : { marginRight: -14 }}>{label(0.1)}</div>
      <div style={left ? { marginLeft: 36 } : { marginRight: 36 }}>{arrow(ARROWS.side, !left, left ? 4 : -4, 0.35)}</div>
    </div>
  );
}

/** compute a transform that puts an arrowhead at the end of a cubic path, pointing along it */
function tip(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const x = n[n.length - 2], y = n[n.length - 1], cx = n[n.length - 4], cy = n[n.length - 3];
  const a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
  return `translate(${x} ${y}) rotate(${a + 45})`;
}

const MOUSE_PX = [
  ".2222......2222.",
  "224422....224422",
  "244442....244442",
  "2244223333224422",
  ".22233333333222.",
  "..333333333333..",
  ".33305333305333.",
  ".33300333300333.",
  "1133333443333311",
  ".33333333333333.",
  "1133331331333311",
  "..333331133333..",
  "...3333333333...",
];
const MOUSE_COL = ["#141320", "#8e88a8", "#cfcbe3", "#ecebf7", "#ff8cc0", "#ffffff"];

function MouseLogo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 13) / 16} viewBox="0 0 16 13" shapeRendering="crispEdges" aria-hidden>
      {MOUSE_PX.flatMap((row, y) =>
        row.split("").map((c, x) => (c === "." ? null : <rect key={x + "-" + y} x={x} y={y} width="1.02" height="1.02" fill={MOUSE_COL[+c]} />))
      )}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function CardFan({
  items = DEMO_FAN_ITEMS,
  initialIndex,
  autoplay = true,
  interval = 3200,
  likes = 698,
  showLikes = true,
  showDots = true,
  background = "aurora",
  watermark = true,
  watermarkHref = "https://mouseui.21st.dev",
  onChange,
  onLike,
  className,
  style,
}: CardFanProps) {
  const sc = "cf" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = items.length;
  const start = initialIndex ?? Math.floor(n / 2);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const cardRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const [active, setActive] = React.useState(start);
  const [W, setW] = React.useState(900);
  const [drawGen, setDrawGen] = React.useState(0);
  const sim = React.useRef({ pos: start, vel: 0, target: start, dragging: false, lastX: 0, lastT: 0, dragV: 0, moved: 0, hover: false, settled: true });
  const activeRef = React.useRef(start);

  const narrow = W < 560;
  const cardW = Math.round(narrow ? Math.max(130, Math.min(200, W * 0.46)) : Math.max(150, Math.min(250, W * 0.215)));
  const cardH = Math.round(cardW * 1.1);
  const topPad = narrow ? 66 : 84;
  const stageH = topPad + cardH + (narrow ? 150 : 150);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const wrap = (o: number) => {
    let x = ((o % n) + n) % n;
    if (x > n / 2) x -= n;
    return x;
  };
  const layout = React.useCallback(
    (o: number) => {
      const a = Math.abs(o), s = Math.sign(o);
      const k1 = cardW * (narrow ? 0.9 : 0.97), k2 = cardW * (narrow ? 0.45 : 0.6);
      const x = s * (a <= 1 ? a * k1 : k1 + (a - 1) * k2);
      const y = Math.pow(a, 1.35) * cardW * 0.07;
      const rot = s * Math.min(a, 2.6) * 7.5;
      const scale = 1 - Math.min(a, 3) * 0.085;
      const blur = Math.max(0, a - 1.05) * 3.2;
      const gray = Math.max(0, Math.min(1, (a - 1.08) * 1.25));
      const op = a > 2.6 ? Math.max(0, 1 - (a - 2.6) * 1.6) : 1;
      return { x, y, rot, scale, blur, gray, op, z: 100 - Math.round(a * 10) };
    },
    [cardW, narrow]
  );

  /* render loop: write transforms directly */
  React.useEffect(() => {
    let raf = 0, last = performance.now();
    const step = (t: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const s = sim.current;
      if (!s.dragging) {
        let d = s.target - s.pos;
        const f = 190 * d - 24 * s.vel;
        s.vel += f * dt;
        s.pos += s.vel * dt;
        d = s.target - s.pos;
        if (Math.abs(d) < 0.0005 && Math.abs(s.vel) < 0.002) {
          s.pos = s.target;
          s.vel = 0;
        }
      }
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const o = wrap(i - s.pos);
        const L = layout(o);
        el.style.transform = `translate(-50%,-50%) translate3d(${L.x.toFixed(2)}px,${L.y.toFixed(2)}px,0) rotate(${L.rot.toFixed(3)}deg) scale(${L.scale.toFixed(4)})`;
        el.style.zIndex = String(L.z);
        el.style.opacity = L.op.toFixed(3);
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) inner.style.filter = L.blur > 0.05 || L.gray > 0.02 ? `blur(${L.blur.toFixed(2)}px) grayscale(${L.gray.toFixed(2)}) brightness(${(1 - L.gray * 0.08).toFixed(3)})` : "none";
        const note = el.querySelector("[data-note]") as HTMLElement | null;
        if (note) {
          const slot = Math.round(wrap(i - s.target));
          note.style.opacity = Math.max(0, 1 - Math.abs(o - slot) * 3).toFixed(3);
          (note.style as any).rotate = `${(-L.rot * 0.55).toFixed(2)}deg`;
        }
        el.style.pointerEvents = L.op < 0.2 ? "none" : "auto";
      }
      const r = ((Math.round(s.pos) % n) + n) % n;
      if (r !== activeRef.current && Math.abs(s.pos - Math.round(s.pos)) < 0.25) {
        activeRef.current = r;
        setActive(r);
      }
      const settled = Math.abs(s.pos - s.target) < 0.02 && !s.dragging;
      if (settled !== s.settled) {
        s.settled = settled;
        if (settled) setDrawGen((g) => g + 1);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, layout]);

  React.useEffect(() => {
    onChange?.(active, items[active]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const go = React.useCallback(
    (delta: number) => {
      const s = sim.current;
      s.target = Math.round(s.target) + delta;
    },
    []
  );
  const goTo = (i: number) => {
    const s = sim.current;
    const cur = ((Math.round(s.target) % n) + n) % n;
    s.target = Math.round(s.target) + wrap(i - cur);
  };

  /* autoplay */
  React.useEffect(() => {
    if (!autoplay) return;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let vis = true;
    const io = new IntersectionObserver((es) => (vis = es[0].isIntersecting));
    if (stageRef.current) io.observe(stageRef.current);
    const t = setInterval(() => {
      const s = sim.current;
      if (vis && !s.hover && !s.dragging && !document.hidden) go(1);
    }, interval);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [autoplay, interval, go]);

  /* drag */
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.dragV = 0;
    s.moved = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const k = 1 / (cardW * 0.97);
    s.pos -= dx * k;
    s.moved += Math.abs(dx);
    const v = (-dx * k) / Math.max(0.001, (now - s.lastT) / 1000);
    s.dragV = s.dragV * 0.7 + v * 0.3;
    s.lastX = e.clientX;
    s.lastT = now;
  };
  const onUp = () => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    const proj = s.pos + Math.max(-3, Math.min(3, s.dragV * 0.22));
    s.target = Math.round(proj);
    s.vel = s.dragV * 0.6;
  };
  const onCardClick = (i: number) => {
    if (sim.current.moved > 6) return;
    goTo(i);
  };

  /* likes */
  const [count, setCount] = React.useState(likes);
  const [liked, setLiked] = React.useState(false);
  const [bursts, setBursts] = React.useState([] as number[]);
  const like = () => {
    const c = count + 1;
    setCount(c);
    setLiked(true);
    const id = Date.now();
    setBursts((b) => b.concat(id));
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 1100);
    onLike?.(c);
  };

  /* tilt on centre card */
  const tilt = (e: React.PointerEvent, i: number) => {
    if (i !== active || sim.current.dragging) return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", ((0.5 - py) * 12).toFixed(2) + "deg");
    el.style.setProperty("--ry", ((px - 0.5) * 14).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    el.style.setProperty("--sh", "1");
  };
  const untilt = (e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--sh", "0");
  };

  const css = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap');
.${sc}{--bg:#f6f6f4;--grid:rgba(0,0,0,.055);--bezel:#ffffff;--bezel-bd:rgba(0,0,0,.06);--ink:#2b2b2e;--tx:#18181b;--tx3:rgba(24,24,27,.45);--shadow:0 1px 1px rgba(0,0,0,.04),0 10px 20px -6px rgba(0,0,0,.12),0 30px 60px -20px rgba(0,0,0,.22);--glass:rgba(255,255,255,.7);--glass-bd:rgba(0,0,0,.07);--heart:#ff3d6e;--b1:rgba(79,110,255,.4);--b2:rgba(150,92,255,.38);--b3:rgba(56,189,248,.3);--b4:rgba(236,72,153,.16);--spot:rgba(124,108,255,.22);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#0b0b0d;--grid:rgba(255,255,255,.055);--bezel:#1b1b1f;--bezel-bd:rgba(255,255,255,.08);--ink:#e9e7e2;--tx:#f4f4f5;--tx3:rgba(244,244,245,.45);--shadow:0 1px 0 rgba(255,255,255,.05) inset,0 12px 24px -8px rgba(0,0,0,.6),0 40px 80px -24px rgba(0,0,0,.8);--glass:rgba(24,24,28,.65);--glass-bd:rgba(255,255,255,.09);--heart:#ff5c85;--b1:rgba(59,92,255,.42);--b2:rgba(139,72,255,.40);--b3:rgba(34,160,240,.26);--b4:rgba(236,72,153,.18);--spot:rgba(124,108,255,.3)}
@keyframes ${sc}-draw{to{stroke-dashoffset:0}}
@keyframes ${sc}-fade{to{opacity:1}}
@keyframes ${sc}-ink{from{opacity:0;transform:translateY(4px) rotate(-2deg);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes ${sc}-pop{0%{transform:scale(1)}30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
@keyframes ${sc}-burst{0%{transform:translate(-50%,-50%) rotate(var(--a)) translateY(0) scale(.6);opacity:1}100%{transform:translate(-50%,-50%) rotate(var(--a)) translateY(-34px) scale(0);opacity:0}}
@keyframes ${sc}-float{0%{transform:translate(-50%,0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translate(calc(-50% + var(--dx)),-70px) scale(1.1);opacity:0}}
@keyframes ${sc}-drift1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(6%,-8%) scale(1.12)}}
@keyframes ${sc}-drift2{0%,100%{transform:translate(0,0) scale(1.05)}50%{transform:translate(-7%,6%) scale(.92)}}
@keyframes ${sc}-drift3{0%,100%{transform:translate(0,0)}50%{transform:translate(4%,7%) scale(1.15)}}
@keyframes ${sc}-roll{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
.${sc} .cf-card{position:absolute;left:50%;top:50%;will-change:transform;touch-action:pan-y}
.${sc} .cf-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.${sc} .cf-sheen{background:radial-gradient(380px circle at var(--mx,50%) var(--my,30%),rgba(255,255,255,.55),transparent 42%);mix-blend-mode:overlay;opacity:var(--sh,0);transition:opacity .3s}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important}}
`;

  return (
    <div
      className={cn(sc, "relative w-full select-none overflow-hidden rounded-[28px]", className)}
      style={{ background: "var(--bg)", ...style }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured cards"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      <style>{css}</style>
      {background === "aurora" && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute rounded-full" style={{ left: "-8%", top: "-30%", width: "55%", height: "120%", background: "radial-gradient(closest-side, var(--b1), transparent)", filter: "blur(30px)", animation: `${sc}-drift1 16s ease-in-out infinite` }} />
          <div className="absolute rounded-full" style={{ right: "-10%", top: "-20%", width: "58%", height: "125%", background: "radial-gradient(closest-side, var(--b2), transparent)", filter: "blur(30px)", animation: `${sc}-drift2 19s ease-in-out infinite` }} />
          <div className="absolute rounded-full" style={{ left: "28%", bottom: "-55%", width: "48%", height: "100%", background: "radial-gradient(closest-side, var(--b3), transparent)", filter: "blur(36px)", animation: `${sc}-drift3 22s ease-in-out infinite` }} />
          <div className="absolute rounded-full" style={{ right: "18%", top: "-45%", width: "30%", height: "80%", background: "radial-gradient(closest-side, var(--b4), transparent)", filter: "blur(40px)", animation: `${sc}-drift1 25s ease-in-out infinite reverse` }} />
          <div className="absolute left-1/2 -translate-x-1/2 rounded-full" style={{ top: topPad - cardH * 0.15, width: cardW * 2.6, height: cardH * 1.3, background: "radial-gradient(closest-side, var(--spot), transparent)", filter: "blur(20px)" }} />
          <div className="absolute inset-0 opacity-[.35] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>\")" }} />
        </div>
      )}
      {/* grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px)",
          backgroundSize: `${Math.round(cardW * 0.26)}px ${Math.round(cardW * 0.26)}px`,
          backgroundPosition: "center center",
          maskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, #000 40%, transparent 100%)",
        }}
      />

      <div
        ref={stageRef}
        className="relative w-full cursor-grab active:cursor-grabbing"
        style={{ height: stageH }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => (sim.current.hover = true)}
        onPointerLeave={() => {
          sim.current.hover = false;
          onUp();
        }}
      >
        <div className="absolute inset-x-0" style={{ top: topPad, height: cardH }}>
          {items.map((it, i) => {
            const slot = Math.round(wrap(i - active));
            const front = narrow ? slot === 0 : Math.abs(slot) <= 1;
            return (
              <div
                key={it.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="cf-card"
                style={{ width: cardW, height: cardH, top: "50%" }}
                onClick={() => onCardClick(i)}
                aria-label={it.label ?? it.note}
                aria-current={i === active ? "true" : undefined}
              >
                <div
                  className="cf-tilt relative h-full w-full rounded-[24px] p-[7px]"
                  style={{ background: "var(--bezel)", boxShadow: `var(--shadow), 0 0 0 1px var(--bezel-bd)`, borderRadius: Math.round(cardW * 0.11) }}
                  onPointerMove={(e) => tilt(e, i)}
                  onPointerLeave={untilt}
                >
                  <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: Math.round(cardW * 0.08), background: it.mark ? "#fff" : "#111" }}>
                    {it.image ? (
                      <img src={it.image} alt={it.label ?? it.note} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                    ) : it.portrait ? (
                      <Portrait p={it.portrait} uid={sc + i} />
                    ) : it.mark ? (
                      <div className="absolute inset-0 grid place-items-center" style={{ background: "radial-gradient(120% 90% at 50% 20%, #ffffff, #f2f2f5)" }}>
                        <Mark m={it.mark} uid={sc + i} />
                        {it.wordmark && (
                          <span className="absolute bottom-[9%] left-0 right-0 text-center text-[13px] font-semibold tracking-[-0.02em] text-[#1a1a1f] opacity-80" style={{ fontSize: Math.max(11, cardW * 0.062) }}>
                            {it.wordmark}
                          </span>
                        )}
                      </div>
                    ) : (
                      it.content
                    )}
                    <div className="cf-sheen pointer-events-none absolute inset-0" />
                    <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,.06), inset 0 -40px 60px -40px rgba(0,0,0,.25)", borderRadius: "inherit" }} />
                  </div>
                </div>
                {front && <Note text={it.note} place={slot} drawKey={`${it.id}-${drawGen}-${slot}`} sc={sc} />}
              </div>
            );
          })}
        </div>
      </div>

      {watermark && (
        <a
          href={watermarkHref}
          target="_blank"
          rel="noopener noreferrer"
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Made with MouseUI — open mouseui.21st.dev"
          className="group absolute left-1/2 top-4 z-[200] flex -translate-x-1/2 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 no-underline outline-none backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:pr-2 focus-visible:ring-2 sm:top-5"
          style={{ background: "var(--glass)", boxShadow: "0 0 0 1px var(--glass-bd), 0 6px 20px -10px rgba(0,0,0,.3)", color: "var(--tx)" }}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ background: "linear-gradient(140deg,#3a1f4a,#0d0b16)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}>
            <MouseLogo size={18} />
          </span>
          <span className="text-[13px] font-semibold tracking-[-0.02em] opacity-80 transition-opacity group-hover:opacity-100">
            Mouse<span style={{ color: "#c86bff" }}>UI</span>
          </span>
          <span className="grid max-w-0 grid-flow-col items-center gap-1 overflow-hidden whitespace-nowrap text-[12px] font-medium opacity-0 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:max-w-[180px] group-hover:opacity-100 group-focus-visible:max-w-[180px] group-focus-visible:opacity-100" style={{ color: "var(--tx3)" }}>
            <span className="mx-1 h-3.5 w-px" style={{ background: "var(--glass-bd)" }} />
            mouseui.21st.dev
            <span className="grid h-5 w-5 place-items-center rounded-full" style={{ background: "linear-gradient(140deg,#7c5cff,#ff8cc0)", color: "#fff" }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
            </span>
          </span>
        </a>
      )}

      {/* dots */}
      {showDots && (
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-2.5 py-2 backdrop-blur-md" style={{ background: "var(--glass)", boxShadow: "0 0 0 1px var(--glass-bd)" }}>
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              aria-label={`Show ${it.label ?? it.note}`}
              onClick={() => goTo(i)}
              className="h-1.5 rounded-full outline-none transition-all duration-300 focus-visible:ring-2"
              style={{ width: i === active ? 18 : 6, background: i === active ? "var(--tx)" : "var(--tx3)", opacity: i === active ? 1 : 0.5 }}
            />
          ))}
        </div>
      )}

      {/* likes */}
      {showLikes && (
        <button
          type="button"
          onClick={like}
          aria-label={`Like · ${count}`}
          className="group absolute bottom-4 right-4 flex items-center gap-2 rounded-full py-2 pl-2.5 pr-3.5 outline-none backdrop-blur-md transition-transform active:scale-95 focus-visible:ring-2 sm:bottom-5 sm:right-5"
          style={{ background: "var(--glass)", boxShadow: "0 0 0 1px var(--glass-bd), 0 8px 24px -10px rgba(0,0,0,.25)" }}
        >
          <span className="relative grid h-6 w-6 place-items-center">
            {bursts.map((b) => (
              <React.Fragment key={b}>
                {Array.from({ length: 10 }, (_, k) => (
                  <span key={k} className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full" style={{ background: k % 2 ? "var(--heart)" : "#ffb547", ["--a" as any]: k * 36 + "deg", animation: `${sc}-burst .7s cubic-bezier(.2,.8,.2,1) forwards` } as React.CSSProperties} />
                ))}
                {[-14, 6, 18].map((dx, k) => (
                  <svg key={"h" + k} width="12" height="12" viewBox="0 0 24 24" className="absolute left-1/2 top-0" style={{ ["--dx" as any]: dx + "px", animation: `${sc}-float 1s ${k * 0.08}s ease-out forwards`, opacity: 0 } as React.CSSProperties}>
                    <path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.6 5c2.1 0 3.6 1.1 5.4 3 1.8-1.9 3.3-3 5.4-3C21 5 23 8.4 21.6 11.7 19.5 16.4 12 21 12 21z" fill="var(--heart)" />
                  </svg>
                ))}
              </React.Fragment>
            ))}
            <svg key={count} width="22" height="22" viewBox="0 0 24 24" style={{ animation: liked ? `${sc}-pop .5s cubic-bezier(.2,.8,.2,1)` : undefined }}>
              <path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.6 5c2.1 0 3.6 1.1 5.4 3 1.8-1.9 3.3-3 5.4-3C21 5 23 8.4 21.6 11.7 19.5 16.4 12 21 12 21z" fill={liked ? "var(--heart)" : "none"} stroke={liked ? "var(--heart)" : "var(--tx)"} strokeWidth="1.9" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="relative h-5 overflow-hidden text-[15px] font-semibold tabular-nums leading-5">
            <span key={count} className="block" style={{ animation: liked ? `${sc}-roll .35s cubic-bezier(.2,.8,.2,1)` : undefined }}>
              {count.toLocaleString()}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

export default CardFan;
