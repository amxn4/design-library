"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Container Loader — load planning you can watch.

   A real 3D packing algorithm (heightmap "wall building" with rotations and
   support checks) loads parcels into an isometric trailer one by one. Every
   box drops into its slot, colored by delivery stop, so multi-drop routes
   load last-stop-first. Live space utilization, payload, and the weight
   split between kingpin and rear axle (from the real center of mass) update
   as it fills. Boxes that don't fit are kicked to an overflow list.
   ────────────────────────────────────────────────────────────────────────── */

export type CargoBox = {
  id: string;
  /** Size in grid units (1 unit ≈ 0.48 m). */
  l: number;
  w: number;
  h: number;
  kg: number;
  /** Delivery stop index (0 = first drop). */
  stop: number;
  /** Must stay upright (no tipping). */
  upright?: boolean;
};

export type ContainerLoaderProps = {
  boxes?: CargoBox[];
  stops?: string[];
  /** Container size in grid units. Default 20 × 5 × 5 (≈ 40 ft). */
  size?: [number, number, number];
  /** Max payload in kg. Default 26000. */
  maxKg?: number;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
};

export const LOADER_STOPS = ["Pune", "Mumbai", "Surat"];
const STOP_HUES = [214, 28, 152, 280, 340];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCargo(n = 64, seed = 3, stops = 3): CargoBox[] {
  const R = rng(seed);
  const out: CargoBox[] = [];
  for (let i = 0; i < n; i++) {
    const kind = R();
    const [l, w, h] = kind < 0.18 ? [2, 2, 2] : kind < 0.36 ? [3, 2, 1] : kind < 0.55 ? [2, 1, 1] : kind < 0.72 ? [1, 1, 1] : kind < 0.86 ? [3, 2, 2] : [2, 2, 1];
    const vol = l * w * h;
    out.push({ id: "PKG-" + (4100 + i), l, w, h, kg: Math.round(vol * (22 + R() * 50)), stop: Math.floor(R() * stops), upright: R() < 0.25 });
  }
  return out;
}

type Placed = { box: CargoBox; x: number; y: number; z: number; l: number; w: number; h: number; t: number };

/* ── packing ────────────────────────────────────────────────────────────── */

function orientations(b: CargoBox) {
  const o: [number, number, number][] = [
    [b.l, b.w, b.h],
    [b.w, b.l, b.h],
  ];
  if (!b.upright) o.push([b.l, b.h, b.w], [b.h, b.l, b.w], [b.w, b.h, b.l], [b.h, b.w, b.l]);
  const seen = new Set([] as string[]);
  return o.filter((d) => {
    const k = d.join("x");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function place(hm: number[][], b: CargoBox, L: number, W: number, H: number) {
  let best: null | { x: number; y: number; z: number; l: number; w: number; h: number; s: number } = null;
  for (const [l, w, h] of orientations(b)) {
    if (l > L || w > W || h > H) continue;
    for (let x = 0; x + l <= L; x++)
      for (let y = 0; y + w <= W; y++) {
        let z = 0;
        for (let i = x; i < x + l; i++) for (let j = y; j < y + w; j++) z = Math.max(z, hm[i][j]);
        if (z + h > H) continue;
        let sup = 0;
        for (let i = x; i < x + l; i++) for (let j = y; j < y + w; j++) if (hm[i][j] === z) sup++;
        if (sup / (l * w) < 0.75) continue;
        // load from the front wall, keep walls flat, prefer lying flat
        const s = x * 1000 + z * 30 + y * 3 + h;
        if (!best || s < best.s) best = { x, y, z, l, w, h, s };
      }
  }
  return best;
}

function useScope() {
  return "cl" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function ContainerLoader({
  boxes: boxesProp,
  stops = LOADER_STOPS,
  size = [20, 5, 5],
  maxKg = 26000,
  title = "Trailer TRL-0921 · 40 ft",
  className,
  style,
}: ContainerLoaderProps) {
  const [L, W, H] = size;
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const boxRef = React.useRef(null as HTMLDivElement | null);
  const cvRef = React.useRef(null as HTMLCanvasElement | null);

  const [seed, setSeed] = React.useState(3);
  const cargo = React.useMemo(() => boxesProp ?? makeCargo(64, seed, stops.length), [boxesProp, seed, stops.length]);
  const [optimize, setOptimize] = React.useState(true);
  const [playing, setPlaying] = React.useState(true);
  const [speed, setSpeed] = React.useState(1);
  const [dark, setDark] = React.useState(true);
  const [hover, setHover] = React.useState(null as null | { p: Placed; x: number; y: number });
  const [state, setState] = React.useState({ placed: [] as Placed[], overflow: [] as CargoBox[], idx: 0 });

  const order = React.useMemo(() => {
    const list = cargo.slice();
    if (optimize) list.sort((a, b) => b.stop - a.stop || b.l * b.w * b.h - a.l * a.w * a.h || b.kg - a.kg);
    return list;
  }, [cargo, optimize]);

  const reset = React.useCallback(() => setState({ placed: [], overflow: [], idx: 0 }), []);
  React.useEffect(() => {
    reset();
    setPlaying(true);
  }, [order, reset]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const check = () => setDark(!!el.closest(".dark"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  // loading tick
  React.useEffect(() => {
    if (!playing) return;
    if (state.idx >= order.length) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => {
      setState((s) => {
        if (s.idx >= order.length) return s;
        const hm = Array.from({ length: L }, () => new Array(W).fill(0));
        for (const p of s.placed) for (let i = p.x; i < p.x + p.l; i++) for (let j = p.y; j < p.y + p.w; j++) hm[i][j] = Math.max(hm[i][j], p.z + p.h);
        const b = order[s.idx];
        const loaded = s.placed.reduce((t, p) => t + p.box.kg, 0);
        const spot = loaded + b.kg > maxKg ? null : place(hm, b, L, W, H);
        if (!spot) return { ...s, overflow: [...s.overflow, b], idx: s.idx + 1 };
        return { ...s, placed: [...s.placed, { box: b, x: spot.x, y: spot.y, z: spot.z, l: spot.l, w: spot.w, h: spot.h, t: performance.now() }], idx: s.idx + 1 };
      });
    }, 230 / speed);
    return () => clearTimeout(t);
  }, [playing, state.idx, order, L, W, H, speed, maxKg]);

  /* ── stats ── */
  const vol = state.placed.reduce((s, p) => s + p.l * p.w * p.h, 0);
  const util = (vol / (L * W * H)) * 100;
  const kg = state.placed.reduce((s, p) => s + p.box.kg, 0);
  const cx = kg ? state.placed.reduce((s, p) => s + p.box.kg * (p.x + p.l / 2), 0) / kg : L / 2;
  const KP = -1.2, RA = L * 0.86;
  const rear = kg ? (kg * (cx - KP)) / (RA - KP) : 0;
  const king = kg - rear;
  const kingMax = 12000, rearMax = 18000;

  /* ── draw ── */
  const view = React.useRef({ ox: 0, oy: 0, t: 30, dpr: 1, w: 0, h: 0 });
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const hoverRef = React.useRef(hover);
  hoverRef.current = hover;
  const darkRef = React.useRef(dark);
  darkRef.current = dark;

  React.useEffect(() => {
    const cv = cvRef.current, box = boxRef.current;
    if (!cv || !box) return;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let visible = true;
    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      cv.style.width = r.width + "px";
      cv.style.height = r.height + "px";
      const v = view.current;
      const isoW = (L + W + 3) * 0.866;
      const isoH = (L + W) * 0.5 + H * 1.0 + 2.5;
      v.t = Math.min((r.width * 0.9) / isoW, (r.height * 0.86) / isoH);
      v.dpr = dpr;
      v.w = r.width;
      v.h = r.height;
      v.ox = r.width / 2 - ((L - W) / 2) * 0.866 * v.t;
      v.oy = r.height / 2 - ((L + W) / 2) * 0.5 * v.t + (H * v.t) / 2 + v.t * 0.6;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(box);

    const P = (x: number, y: number, z: number) => {
      const v = view.current;
      return [v.ox + (x - y) * 0.866 * v.t, v.oy + (x + y) * 0.5 * v.t - z * v.t];
    };
    const poly = (pts: number[][], fill: string, stroke?: string, lw = 1) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };
    const line = (a: number[], b: number[], c: string, lw = 1) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    };

    function sorted(list: Placed[]) {
      // topological painter's order for non-overlapping boxes
      const n = list.length;
      const behind = (a: Placed, b: Placed) => a.x + a.l <= b.x || a.y + a.w <= b.y || a.z + a.h <= b.z;
      const out: Placed[] = [];
      const done = new Array(n).fill(false);
      for (let k = 0; k < n; k++) {
        let pick = -1;
        for (let i = 0; i < n && pick < 0; i++) {
          if (done[i]) continue;
          let ok = true;
          for (let j = 0; j < n; j++) {
            if (i === j || done[j]) continue;
            if (behind(list[j], list[i]) && !behind(list[i], list[j])) {
              ok = false;
              break;
            }
          }
          if (ok) pick = i;
        }
        if (pick < 0) pick = done.indexOf(false);
        done[pick] = true;
        out.push(list[pick]);
      }
      return out;
    }

    let cache: { key: number; list: Placed[] } = { key: -1, list: [] };

    function frame(now: number) {
      raf = 0;
      const v = view.current;
      const d = darkRef.current;
      const st = stateRef.current;
      const hv = hoverRef.current;
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);

      // ground shadow & chassis
      const sh = [P(-1.5, -0.6, -0.9), P(L + 1, -0.6, -0.9), P(L + 1, W + 0.6, -0.9), P(-1.5, W + 0.6, -0.9)];
      poly(sh, "rgba(0,0,0,.28)");
      // chassis rails + wheels
      const rail = d ? "#2b3038" : "#475569";
      poly([P(-0.8, 0.8, -0.35), P(L, 0.8, -0.35), P(L, W - 0.8, -0.35), P(-0.8, W - 0.8, -0.35)], d ? "#1b1f25" : "#64748b");
      for (const ax of [L * 0.78, L * 0.86, L * 0.94]) {
        for (const yy of [-0.05, W + 0.05]) {
          const c = P(ax, yy, -0.5);
          ctx.fillStyle = "#111318";
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], v.t * 0.42, v.t * 0.5, -0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#6b7280";
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], v.t * 0.18, v.t * 0.22, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const ax of [1.5, 2.2]) {
        const c = P(ax, W / 2, -0.45);
        ctx.fillStyle = rail;
        ctx.fillRect(c[0] - v.t * 0.06, c[1] - v.t * 0.1, v.t * 0.12, v.t * 0.5);
      }

      // floor
      poly([P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)], d ? "#3a3027" : "#b08a5e");
      for (let i = 1; i < L; i++) line(P(i, 0, 0), P(i, W, 0), d ? "rgba(0,0,0,.35)" : "rgba(0,0,0,.15)");
      // back walls (x=0 front bulkhead, y=0 side wall)
      const wall = d ? "rgba(148,163,184,.13)" : "rgba(100,116,139,.16)";
      const wallLine = d ? "rgba(148,163,184,.35)" : "rgba(71,85,105,.4)";
      poly([P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H)], wall, wallLine);
      for (let i = 1; i < L; i++) line(P(i, 0, 0), P(i, 0, H), d ? "rgba(148,163,184,.12)" : "rgba(71,85,105,.12)");
      poly([P(0, 0, 0), P(0, W, 0), P(0, W, H), P(0, 0, H)], d ? "rgba(148,163,184,.2)" : "rgba(100,116,139,.24)", wallLine);

      // boxes
      if (cache.key !== st.placed.length) cache = { key: st.placed.length, list: sorted(st.placed) };
      for (const p of cache.list) {
        const age = Math.min(1, (now - p.t) / 360);
        const e = 1 - Math.pow(1 - age, 3);
        const drop = (1 - e) * 3.2;
        const z = p.z + drop;
        const hue = STOP_HUES[p.box.stop % STOP_HUES.length];
        const hot = hv && hv.p.box.id === p.box.id;
        const lt = d ? 0 : 6;
        const top = `hsl(${hue} 70% ${(hot ? 78 : 66) + lt}%)`;
        const left = `hsl(${hue} 55% ${(hot ? 58 : 44) + lt}%)`;
        const right = `hsl(${hue} 62% ${(hot ? 68 : 54) + lt}%)`;
        const { x, y, l, w, h } = p;
        ctx.globalAlpha = 0.35 + e * 0.65;
        const A = P(x, y + w, z), B = P(x + l, y + w, z), C = P(x + l, y, z);
        const A2 = P(x, y + w, z + h), B2 = P(x + l, y + w, z + h), C2 = P(x + l, y, z + h), D2 = P(x, y, z + h);
        const edge = "rgba(0,0,0,.35)";
        poly([A, B, B2, A2], left, edge, 0.8);
        poly([B, C, C2, B2], right, edge, 0.8);
        poly([A2, B2, C2, D2], top, edge, 0.8);
        // tape
        const m1 = P(x + l / 2, y, z + h), m2 = P(x + l / 2, y + w, z + h);
        line(m1, m2, "rgba(255,255,255,.35)", Math.max(1, v.t * 0.08));
        if (p.box.upright) {
          const c = P(x + l / 2, y + w, z + h * 0.55);
          ctx.fillStyle = "rgba(255,255,255,.85)";
          ctx.font = `700 ${Math.max(8, v.t * 0.36)}px ui-sans-serif,system-ui`;
          ctx.textAlign = "center";
          ctx.fillText("↑↑", c[0], c[1]);
        }
        ctx.globalAlpha = 1;
      }

      // open side frame (front edges) + doors
      const edgeC = d ? "#94a3b8" : "#475569";
      line(P(L, 0, H), P(L, W, H), edgeC, 2);
      line(P(0, W, H), P(L, W, H), edgeC, 2);
      line(P(L, W, 0), P(L, W, H), edgeC, 2);
      line(P(0, W, 0), P(L, W, 0), edgeC, 2);
      line(P(L, 0, 0), P(L, W, 0), edgeC, 2);
      line(P(L, 0, 0), P(L, 0, H), edgeC, 2);
      // swung-open rear doors
      const door = d ? "rgba(203,213,225,.18)" : "rgba(148,163,184,.35)";
      poly([P(L, 0, 0), P(L + W / 2, -0.4, 0), P(L + W / 2, -0.4, H), P(L, 0, H)], door, edgeC);
      poly([P(L, W, 0), P(L + W / 2, W + 0.4, 0), P(L + W / 2, W + 0.4, H), P(L, W, H)], door, edgeC);
      // center-of-mass marker
      const kg2 = st.placed.reduce((s, p) => s + p.box.kg, 0);
      if (kg2) {
        const cx2 = st.placed.reduce((s, p) => s + p.box.kg * (p.x + p.l / 2), 0) / kg2;
        const a = P(cx2, -0.2, -0.05), b = P(cx2, W + 0.2, -0.05);
        line(a, b, "#facc15", 2);
        const lb = P(cx2, W + 0.6, -0.4);
        ctx.fillStyle = "#facc15";
        ctx.font = `700 ${Math.max(9, v.t * 0.34)}px ui-monospace,monospace`;
        ctx.textAlign = "center";
        ctx.fillText("CoG", lb[0], lb[1]);
      }
      // labels
      ctx.font = `600 ${Math.max(9, v.t * 0.32)}px ui-monospace,monospace`;
      ctx.fillStyle = d ? "rgba(255,255,255,.45)" : "rgba(15,23,42,.5)";
      ctx.textAlign = "center";
      const f = P(-0.4, W / 2, H + 0.6);
      ctx.fillText("FRONT", f[0], f[1]);
      const r = P(L + 1.6, W / 2, H + 0.4);
      ctx.fillText("DOORS", r[0], r[1]);

      if (visible) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [L, W, H]);

  /* hover hit-test: front-most box under the cursor */
  const hit = (e: React.PointerEvent) => {
    const cv = cvRef.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const v = view.current;
    const P = (x: number, y: number, z: number) => [v.ox + (x - y) * 0.866 * v.t, v.oy + (x + y) * 0.5 * v.t - z * v.t];
    let best: Placed | null = null;
    let bestDepth = -Infinity;
    for (const p of state.placed) {
      const pts = [P(p.x, p.y + p.w, p.z), P(p.x + p.l, p.y + p.w, p.z), P(p.x + p.l, p.y, p.z), P(p.x + p.l, p.y, p.z + p.h), P(p.x, p.y, p.z + p.h), P(p.x, p.y + p.w, p.z + p.h)];
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > my !== yj > my && mx < ((xj - xi) * (my - yi)) / (yj - yi) + xi) inside = !inside;
      }
      const depth = p.x + p.l + p.y + p.w + p.z + p.h;
      if (inside && depth > bestDepth) {
        best = p;
        bestDepth = depth;
      }
    }
    return best ? { p: best, x: mx, y: my } : null;
  };

  const done = state.idx >= order.length;
  const css = `
.${sc}{--bg:#f4f5f7;--card:#ffffff;--bd:rgba(0,0,0,.09);--tx:#14161a;--tx2:rgba(20,22,26,.62);--tx3:rgba(20,22,26,.42);--hv:rgba(0,0,0,.045);--track:rgba(0,0,0,.08);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#0b0d10;--card:#14171b;--bd:rgba(255,255,255,.08);--tx:#eceef2;--tx2:rgba(236,238,242,.62);--tx3:rgba(236,238,242,.4);--hv:rgba(255,255,255,.06);--track:rgba(255,255,255,.08)}
@keyframes ${sc}-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.${sc} .cl-in{animation:${sc}-in .2s ease-out both}
.${sc} .cl-scroll::-webkit-scrollbar{width:8px}.${sc} .cl-scroll::-webkit-scrollbar-thumb{background:var(--track);border-radius:8px}
`;

  const nextUp = order.slice(state.idx, state.idx + 40);

  return (
    <div ref={rootRef} className={cn(sc, "relative flex h-[660px] w-full flex-col overflow-hidden rounded-[18px] border", className)} style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}>
      <style>{css}</style>

      {/* header */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3 sm:px-5" style={{ borderColor: "var(--bd)" }}>
        <div className="mr-auto flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px]" style={{ background: "var(--tx)", color: "var(--bg)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></svg>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-semibold">{title}</div>
            <div className="text-[11.5px]" style={{ color: "var(--tx3)" }}>
              {done ? `Load plan complete · ${state.placed.length} loaded${state.overflow.length ? `, ${state.overflow.length} overflow` : ""}` : playing ? `Loading ${state.idx + 1} of ${order.length}…` : "Paused"}
            </div>
          </div>
        </div>
        <Meter label="Space used" value={util} text={`${util.toFixed(1)}%`} good={util > 70} />
        <Meter label="Payload" value={(kg / maxKg) * 100} text={`${(kg / 1000).toFixed(1)} / ${(maxKg / 1000).toFixed(0)} t`} warn={kg > maxKg} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={optimize}
            onClick={() => setOptimize((o) => !o)}
            className="flex h-8 items-center gap-2 rounded-[8px] border px-2.5 text-[12px] font-medium outline-none hover:bg-[var(--hv)] focus-visible:ring-2"
            style={{ borderColor: "var(--bd)", background: optimize ? "var(--tx)" : "var(--card)", color: optimize ? "var(--bg)" : "var(--tx)" }}
            title="Sort by last stop first, then largest box"
          >
            ✦ Optimize
          </button>
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="h-8 rounded-[8px] border px-2.5 text-[12px] font-medium outline-none hover:bg-[var(--hv)] focus-visible:ring-2" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
            New batch
          </button>
          <div className="flex h-8 overflow-hidden rounded-[8px] border" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
            {[1, 3].map((k) => (
              <button key={k} type="button" onClick={() => setSpeed(k)} className="px-2 font-mono text-[11.5px] outline-none" style={speed === k ? { background: "var(--tx)", color: "var(--bg)" } : { color: "var(--tx2)" }}>
                {k}×
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (done) {
                reset();
                setPlaying(true);
              } else setPlaying((p) => !p);
            }}
            aria-label={done ? "Replay" : playing ? "Pause" : "Play"}
            className="grid h-8 w-8 place-items-center rounded-[8px] border outline-none hover:bg-[var(--hv)] focus-visible:ring-2"
            style={{ borderColor: "var(--bd)", background: "var(--card)" }}
          >
            {done ? <span className="text-[14px]">↺</span> : playing ? <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="2.5" y="2" width="2.5" height="8" rx=".6" /><rect x="7" y="2" width="2.5" height="8" rx=".6" /></svg> : <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z" /></svg>}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* queue */}
        <div className="order-2 flex max-h-[34%] flex-col border-t md:order-1 md:max-h-none md:w-[230px] md:border-r md:border-t-0" style={{ borderColor: "var(--bd)" }}>
          <div className="flex items-center justify-between px-4 pb-1.5 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>
            <span>Queue · {Math.max(0, order.length - state.idx)}</span>
            <span>kg</span>
          </div>
          <div className="cl-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {nextUp.map((b, i) => (
              <div key={b.id} className={cn("flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[12px]", i === 0 && playing && "cl-in")} style={{ background: i === 0 ? "var(--hv)" : undefined, opacity: 1 - i * 0.015 }}>
                <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: `hsl(${STOP_HUES[b.stop % STOP_HUES.length]} 65% 58%)` }} />
                <span className="font-mono">{b.id}</span>
                <span className="font-mono text-[11px]" style={{ color: "var(--tx3)" }}>{b.l}×{b.w}×{b.h}</span>
                {b.upright && <span className="text-[10px]" title="This side up" style={{ color: "var(--tx3)" }}>↑↑</span>}
                <span className="ml-auto font-mono tabular-nums" style={{ color: "var(--tx2)" }}>{b.kg}</span>
              </div>
            ))}
            {state.overflow.length > 0 && (
              <>
                <div className="px-2 pb-1 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#ef4444]">Overflow · {state.overflow.length}</div>
                {state.overflow.map((b) => (
                  <div key={b.id} className="cl-in flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[12px]" style={{ background: "rgba(239,68,68,.08)" }}>
                    <span className="h-3 w-3 shrink-0 rounded-[3px] border border-[#ef4444]" />
                    <span className="font-mono">{b.id}</span>
                    <span className="font-mono text-[11px]" style={{ color: "var(--tx3)" }}>{b.l}×{b.w}×{b.h}</span>
                    <span className="ml-auto text-[10.5px] text-[#ef4444]">no space</span>
                  </div>
                ))}
              </>
            )}
            {nextUp.length === 0 && state.overflow.length === 0 && <div className="px-2 py-3 text-[12px]" style={{ color: "var(--tx3)" }}>Everything is loaded.</div>}
          </div>
        </div>

        {/* stage */}
        <div className="relative order-1 min-h-0 min-w-0 flex-1 md:order-2">
          <div ref={boxRef} className="absolute inset-0">
            <canvas
              ref={cvRef}
              className="block"
              role="img"
              aria-label="Isometric trailer being loaded with parcels"
              onPointerMove={(e) => setHover(hit(e))}
              onPointerLeave={() => setHover(null)}
            />
          </div>
          {/* stop legend */}
          <div className="pointer-events-none absolute left-4 top-3 flex flex-wrap gap-3 text-[11.5px]" style={{ color: "var(--tx2)" }}>
            {stops.map((s, i) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `hsl(${STOP_HUES[i % STOP_HUES.length]} 65% 58%)` }} />
                Stop {i + 1} · {s}
              </span>
            ))}
          </div>
          {/* axle loads */}
          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap gap-4 sm:right-auto">
            <Axle label="Kingpin" kg={king} max={kingMax} />
            <Axle label="Rear axles" kg={rear} max={rearMax} />
          </div>
          {hover && (
            <div className="pointer-events-none absolute z-10 w-[190px] rounded-[10px] border p-2.5 text-[12px]" style={{ left: Math.min(hover.x + 14, (boxRef.current?.clientWidth || 400) - 200), top: Math.max(8, hover.y - 90), background: "var(--card)", borderColor: "var(--bd)", boxShadow: "0 16px 36px -10px rgba(0,0,0,.35)" }}>
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold">{hover.p.box.id}</span>
                <span className="rounded-full px-1.5 text-[10.5px] font-semibold text-white" style={{ background: `hsl(${STOP_HUES[hover.p.box.stop % STOP_HUES.length]} 65% 50%)` }}>{stops[hover.p.box.stop]}</span>
              </div>
              <div className="mt-1 font-mono text-[11px]" style={{ color: "var(--tx2)" }}>
                {(hover.p.l * 0.48).toFixed(2)} × {(hover.p.w * 0.48).toFixed(2)} × {(hover.p.h * 0.48).toFixed(2)} m · {hover.p.box.kg} kg
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--tx3)" }}>
                Slot x{hover.p.x} y{hover.p.y} z{hover.p.z}
                {hover.p.box.upright ? " · this side up" : ""}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value, text, good, warn }: { label: string; value: number; text: string; good?: boolean; warn?: boolean }) {
  return (
    <div className="w-[150px] leading-tight">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</span>
        <span className="whitespace-nowrap font-mono text-[13px] font-semibold tabular-nums" style={{ color: warn ? "#ef4444" : "var(--tx)" }}>{text}</span>
      </div>
      <div className="mt-1.5 h-[5px] overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, value)}%`, background: warn ? "#ef4444" : good ? "#22c55e" : "#3b82f6" }} />
      </div>
    </div>
  );
}

function Axle({ label, kg, max }: { label: string; kg: number; max: number }) {
  const p = Math.max(0, kg) / max;
  const c = p > 1 ? "#ef4444" : p > 0.85 ? "#f59e0b" : "#22c55e";
  return (
    <div className="w-[150px] rounded-[10px] border px-2.5 py-2 backdrop-blur-md" style={{ borderColor: "var(--bd)", background: "color-mix(in srgb, var(--card) 80%, transparent)" }}>
      <div className="flex items-baseline justify-between text-[10.5px]">
        <span className="font-medium uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</span>
        <span className="font-mono font-semibold tabular-nums" style={{ color: c }}>{(Math.max(0, kg) / 1000).toFixed(1)} t</span>
      </div>
      <div className="mt-1.5 h-[4px] overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, p * 100)}%`, background: c }} />
      </div>
    </div>
  );
}

export default ContainerLoader;
