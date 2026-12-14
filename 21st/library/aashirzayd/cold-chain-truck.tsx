"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Cold Chain Truck — a reefer trailer you can see the temperature inside.

   A cutaway isometric trailer with a live thermal simulation: the reefer
   unit at the front pushes cold air toward the rear, heat leaks in through
   the walls, and opening the rear doors floods the back with warm air. The
   floor shows the air temperature field; each pallet shows its product
   temperature, which lags the air because cargo has thermal mass. Three
   probes log to a live chart against the allowed band, and any pallet that
   leaves the band starts an excursion timer. Switch between pharma (2–8 °C)
   and frozen (−18 °C) loads, change the setpoint, or kill the reefer.
   ────────────────────────────────────────────────────────────────────────── */

export type ColdChainMode = "pharma" | "frozen";

export type ColdChainTruckProps = {
  title?: string;
  mode?: ColdChainMode;
  /** Outside temperature in °C. Default 34. */
  ambient?: number;
  className?: string;
  style?: React.CSSProperties;
};

const MODES = {
  pharma: { label: "Pharma", lo: 2, hi: 8, set: 5, min: -2, max: 12, cargo: ["Vaccines", "Insulin", "Biologics", "Blood plasma", "Antibiotics"] },
  frozen: { label: "Frozen", lo: -25, hi: -15, set: -18, min: -28, max: -8, cargo: ["Ice cream", "Seafood", "Frozen peas", "Chicken", "Berries"] },
};

/* geometry (iso units) */
const L = 12;
const W = 4.2;
const H = 3.0;
const NX = 24;
const NY = 8;
const PAL_COLS = 5;
const PAL_ROWS = 2;

type Pallet = { x: number; y: number; t: number; name: string; id: string; exc: number; peak: number };
type Air = { x: number; y: number; z: number; life: number; warm: boolean };

function useScope() {
  return "cc" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

function tempHue(t: number, lo: number, hi: number) {
  const n = (t - lo) / (hi - lo);
  if (n < 0) return 220 + clamp(-n, 0, 1) * 20;
  if (n <= 1) return 200 - n * 55;
  return clamp(50 - (n - 1) * 30, 0, 50);
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function ColdChainTruck({ title = "Reefer RF-2207 · BLR → HYD", mode: modeProp = "pharma", ambient = 34, className, style }: ColdChainTruckProps) {
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const hostRef = React.useRef(null as HTMLDivElement | null);
  const cvRef = React.useRef(null as HTMLCanvasElement | null);
  const [dark, setDark] = React.useState(true);
  const [mode, setMode] = React.useState(modeProp);
  const M = MODES[mode];
  const [setpoint, setSetpoint] = React.useState(M.set);
  const [doors, setDoors] = React.useState(false);
  const [power, setPower] = React.useState(true);
  const [hover, setHover] = React.useState(null as null | { p: Pallet; x: number; y: number });
  const [hud, setHud] = React.useState({ probes: [M.set, M.set, M.set], hist: [] as number[][], exc: 0, worst: M.set, clock: 0, out: 0, door: 0, pallets: [] as Pallet[] });

  const sim = React.useRef(null as null | { T: number[][]; pallets: Pallet[]; air: Air[]; door: number; doorOpenS: number; clock: number; hist: number[][]; sampleT: number });

  const init = React.useCallback(
    (m: ColdChainMode) => {
      const mm = MODES[m];
      const T = Array.from({ length: NX }, () => new Array(NY).fill(mm.set));
      const pallets: Pallet[] = [];
      for (let c = 0; c < PAL_COLS; c++)
        for (let r = 0; r < PAL_ROWS; r++)
          pallets.push({
            x: 1.6 + c * 2.0,
            y: 0.45 + r * 2.0,
            t: mm.set + (Math.random() - 0.5),
            name: mm.cargo[(c + r * 2) % mm.cargo.length],
            id: `PLT-${String.fromCharCode(65 + r)}${c + 1}`,
            exc: 0,
            peak: mm.set,
          });
      sim.current = { T, pallets, air: [], door: 0, doorOpenS: 0, clock: 0, hist: [], sampleT: 0 };
    },
    [],
  );
  if (!sim.current) init(modeProp);

  const switchMode = (m: ColdChainMode) => {
    setMode(m);
    setSetpoint(MODES[m].set);
    init(m);
  };

  const st = React.useRef({ doors, power, setpoint, mode, dark, ambient, hover });
  st.current = { doors, power, setpoint, mode, dark, ambient, hover };
  const view = React.useRef({ ox: 0, oy: 0, t: 30, dpr: 1, w: 0, h: 0 });

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const check = () => setDark(!!el.closest(".dark"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  React.useEffect(() => {
    const cv = cvRef.current, host = hostRef.current;
    if (!cv || !host) return;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    let hudT = 0;
    let visible = true;

    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      cv.style.width = r.width + "px";
      cv.style.height = r.height + "px";
      const v = view.current;
      const sx = L + 4.5, sy = W + 2;
      const isoW = (sx + sy) * 0.866;
      const isoH = (sx + sy) * 0.5 + H + 1.2;
      v.t = Math.min((r.width * 0.94) / isoW, (r.height * 0.9) / isoH);
      v.dpr = dpr;
      v.w = r.width;
      v.h = r.height;
      const cx = L / 2 + 0.6, cy = W / 2;
      v.ox = r.width / 2 - (cx - cy) * 0.866 * v.t;
      v.oy = r.height / 2 - (cx + cy) * 0.5 * v.t + (H / 2 + 0.2) * v.t;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(host);

    const P = (x: number, y: number, z: number) => {
      const v = view.current;
      return [v.ox + (x - y) * 0.866 * v.t, v.oy + (x + y) * 0.5 * v.t - z * v.t];
    };
    const poly = (pts: number[][], fill: string, stroke?: string, lw = 1) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };
    const cube = (x: number, y: number, z: number, sx: number, sy: number, sz: number, top: string, left: string, right: string, edge?: string) => {
      const A = P(x, y + sy, z), B = P(x + sx, y + sy, z), C = P(x + sx, y, z);
      const A2 = P(x, y + sy, z + sz), B2 = P(x + sx, y + sy, z + sz), C2 = P(x + sx, y, z + sz), D2 = P(x, y, z + sz);
      poly([A, B, B2, A2], left, edge, 0.7);
      poly([B, C, C2, B2], right, edge, 0.7);
      poly([A2, B2, C2, D2], top, edge, 0.7);
    };
    const line = (a: number[], b: number[], c: string, lw = 1) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    };

    function step(dt: number) {
      const S = sim.current!;
      const s = st.current;
      const mm = MODES[s.mode];
      const T = S.T;
      S.door += ((s.doors ? 1 : 0) - S.door) * Math.min(1, dt * 4);
      S.clock += dt * 30;
      const supply = s.setpoint - 2;
      const fan = s.power ? 3.2 : 0.4;
      const N2 = new Array(NX);
      for (let i = 0; i < NX; i++) {
        N2[i] = T[i].slice();
        for (let j = 0; j < NY; j++) {
          let t = T[i][j];
          // advection front→rear (upwind)
          const up = i > 0 ? T[i - 1][j] : s.power ? supply : t;
          t += fan * (up - t) * dt * 0.9;
          // diffusion
          const nb = (i > 0 ? T[i - 1][j] : t) + (i < NX - 1 ? T[i + 1][j] : t) + (j > 0 ? T[i][j - 1] : t) + (j < NY - 1 ? T[i][j + 1] : t);
          t += (nb / 4 - t) * dt * 2.2;
          // wall leak (more at edges)
          const edge = j === 0 || j === NY - 1 ? 2.2 : 1;
          t += (s.ambient - t) * dt * 0.012 * edge;
          // reefer pull near the front
          if (s.power && i < 2) t += (supply - t) * dt * 2.5;
          // open doors
          if (S.door > 0.05 && i >= NX - 6) t += (s.ambient - t) * dt * S.door * (0.3 + (i - (NX - 6)) * 0.16);
          N2[i][j] = clamp(t, -40, 60);
        }
      }
      S.T = N2;
      // product temps lag air
      for (const p of S.pallets) {
        const i0 = Math.floor((p.x / L) * NX), i1 = Math.floor(((p.x + 1.6) / L) * NX);
        const j0 = Math.floor((p.y / W) * NY), j1 = Math.floor(((p.y + 1.6) / W) * NY);
        let sum = 0, n = 0;
        for (let i = clamp(i0, 0, NX - 1); i <= clamp(i1, 0, NX - 1); i++)
          for (let j = clamp(j0, 0, NY - 1); j <= clamp(j1, 0, NY - 1); j++) {
            sum += N2[i][j];
            n++;
          }
        const air = sum / Math.max(1, n);
        p.t += (air - p.t) * dt * 0.12;
        if (p.t > mm.hi || p.t < mm.lo) p.exc += dt * 30;
        p.peak = Math.max(p.peak, p.t);
      }
      // airflow particles
      if (s.power && S.air.length < 90 && Math.random() < dt * 40) S.air.push({ x: 0.2, y: 0.3 + Math.random() * (W - 0.6), z: H - 0.35 - Math.random() * 0.4, life: 0, warm: false });
      if (S.door > 0.3 && Math.random() < dt * 30 * S.door) S.air.push({ x: L - 0.1, y: 0.3 + Math.random() * (W - 0.6), z: 0.4 + Math.random() * 2.2, life: 0, warm: true });
      for (const a of S.air) {
        a.life += dt;
        if (a.warm) {
          a.x -= dt * 1.6;
          a.z += dt * 0.25;
        } else {
          a.x += dt * fan * 1.3;
          a.z -= dt * 0.12;
        }
        a.y += Math.sin(a.life * 4 + a.x) * dt * 0.1;
      }
      S.air = S.air.filter((a) => (a.warm ? a.life < 2.2 && a.x > L - 5 : a.x < L - 0.2 && a.life < 6));
    }

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const S = sim.current!;
      const s = st.current;
      const mm = MODES[s.mode];
      const d = s.dark;
      const v = view.current;
      for (let k = 0; k < 3; k++) step(dt / 3);

      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);

      // ground
      const gx0 = -3.4, gx1 = L + 4, gy0 = -1.4, gy1 = W + 1.8;
      poly([P(gx0, gy0, -0.9), P(gx1, gy0, -0.9), P(gx1, gy1, -0.9), P(gx0, gy1, -0.9)], d ? "#15181c" : "#dfe3e8");
      ctx.strokeStyle = "rgba(250,204,21,.4)";
      ctx.setLineDash([v.t * 0.6, v.t * 0.4]);
      line(P(gx0, gy1 - 0.4, -0.9), P(gx1, gy1 - 0.4, -0.9), "rgba(250,204,21,.45)", Math.max(1, v.t * 0.05));
      ctx.setLineDash([]);
      // shadow
      poly([P(-2.6, -0.2, -0.9), P(L + 0.3, -0.2, -0.9), P(L + 0.3, W + 0.4, -0.9), P(-2.6, W + 0.4, -0.9)], "rgba(0,0,0,.3)");
      // wheels
      for (const ax of [L - 2.6, L - 1.6, L - 0.6, -1.9, -0.9])
        for (const yy of [-0.02, W + 0.02]) {
          const c = P(ax, yy, -0.45);
          ctx.fillStyle = "#0b0d10";
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], v.t * 0.42, v.t * 0.48, -0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#6b7280";
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], v.t * 0.17, v.t * 0.2, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      // chassis
      cube(-2.8, 0.6, -0.55, L + 2.9, W - 1.2, 0.35, d ? "#262b32" : "#64748b", d ? "#15181c" : "#334155", d ? "#1d2127" : "#475569");
      // tractor cab
      cube(-3.2, 0.1, -0.2, 2.2, W - 0.2, 2.2, d ? "#2563eb" : "#3b82f6", d ? "#1e3a8a" : "#1d4ed8", d ? "#1d4ed8" : "#2563eb", "rgba(0,0,0,.3)");
      poly([P(-3.2, W - 0.1, 1.0), P(-1.9, W - 0.1, 1.0), P(-1.9, W - 0.1, 1.8), P(-3.2, W - 0.1, 1.8)], "#bae6fd");

      // trailer floor
      poly([P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)], d ? "#1f2329" : "#cbd5e1");
      // temperature field on the floor
      const cw = L / NX, ch = W / NY;
      for (let i = 0; i < NX; i++)
        for (let j = 0; j < NY; j++) {
          const t = S.T[i][j];
          const hue = tempHue(t, mm.lo, mm.hi);
          poly([P(i * cw, j * ch, 0.01), P((i + 1) * cw, j * ch, 0.01), P((i + 1) * cw, (j + 1) * ch, 0.01), P(i * cw, (j + 1) * ch, 0.01)], `hsla(${hue},85%,${d ? 48 : 56}%,${d ? 0.75 : 0.7})`);
        }
      // back walls (cutaway: far side + front bulkhead)
      const wallF = d ? "rgba(226,232,240,.1)" : "rgba(148,163,184,.22)";
      const wallE = d ? "rgba(226,232,240,.35)" : "rgba(71,85,105,.45)";
      poly([P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H)], wallF, wallE);
      for (let i = 1; i < 12; i++) line(P(i, 0, 0), P(i, 0, H), d ? "rgba(255,255,255,.05)" : "rgba(15,23,42,.06)");
      poly([P(0, 0, 0), P(0, W, 0), P(0, W, H), P(0, 0, H)], d ? "rgba(226,232,240,.16)" : "rgba(148,163,184,.3)", wallE);
      // reefer evaporator inside front wall
      cube(0, 0.4, H - 0.75, 0.35, W - 0.8, 0.55, d ? "#cbd5e1" : "#e2e8f0", d ? "#64748b" : "#94a3b8", d ? "#94a3b8" : "#cbd5e1");
      for (let k = 0; k < 4; k++) {
        const fy = 0.8 + k * ((W - 1.6) / 3);
        const c = P(0.36, fy, H - 0.47);
        ctx.strokeStyle = s.power ? "#38bdf8" : "#64748b";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const a0 = s.power ? now / 80 : 0;
        for (let q = 0; q < 3; q++) {
          const a = a0 + (q * Math.PI * 2) / 3;
          ctx.moveTo(c[0], c[1]);
          ctx.lineTo(c[0] + Math.cos(a) * v.t * 0.16, c[1] + Math.sin(a) * v.t * 0.12);
        }
        ctx.stroke();
      }

      // cold air particles (behind pallets in depth order is approximated)
      const drawAir = (back: boolean) => {
        for (const a of S.air) {
          if ((a.y < W / 2) !== back) continue;
          const c = P(a.x, a.y, a.z);
          const al = a.warm ? Math.max(0, 1 - a.life / 2.2) : Math.min(1, a.life * 2) * Math.max(0, 1 - a.x / L);
          ctx.fillStyle = a.warm ? `rgba(251,146,60,${al * 0.8})` : `rgba(125,211,252,${al * 0.7})`;
          ctx.beginPath();
          ctx.arc(c[0], c[1], Math.max(1.2, v.t * 0.05), 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawAir(true);

      // pallets (painter: x+y)
      const order = S.pallets.slice().sort((a, b) => a.x + a.y - (b.x + b.y));
      const hv = s.hover;
      for (const p of order) {
        const hue = tempHue(p.t, mm.lo, mm.hi);
        const hot = hv && hv.p.id === p.id;
        // pallet base
        cube(p.x, p.y, 0, 1.6, 1.6, 0.18, d ? "#a17a4b" : "#c69c6d", d ? "#6b4f2c" : "#8c6a40", d ? "#86653b" : "#a98155");
        // wrapped cargo
        const sz = 1.55;
        cube(p.x + 0.06, p.y + 0.06, 0.18, 1.48, 1.48, sz, `hsl(${hue} 70% ${hot ? 78 : 66}%)`, `hsl(${hue} 60% ${hot ? 50 : 40}%)`, `hsl(${hue} 65% ${hot ? 62 : 52}%)`, "rgba(0,0,0,.3)");
        // carton lines
        for (const zz of [0.18 + sz / 3, 0.18 + (2 * sz) / 3]) {
          line(P(p.x + 0.06, p.y + 1.54, zz), P(p.x + 1.54, p.y + 1.54, zz), "rgba(0,0,0,.18)", 1);
          line(P(p.x + 1.54, p.y + 0.06, zz), P(p.x + 1.54, p.y + 1.54, zz), "rgba(0,0,0,.18)", 1);
        }
        // readout tag
        if (v.t < 17) continue;
        const tp = P(p.x + 0.8, p.y + 0.8, 0.18 + sz + 0.02);
        const txt = `${p.t.toFixed(1)}°`;
        ctx.font = `700 ${Math.max(8, v.t * 0.26)}px ui-monospace, monospace`;
        const tw = ctx.measureText(txt).width + 8;
        const out = p.t > mm.hi || p.t < mm.lo;
        ctx.fillStyle = out ? "rgba(239,68,68,.95)" : "rgba(10,12,16,.75)";
        ctx.beginPath();
        ctx.roundRect(tp[0] - tw / 2, tp[1] - v.t * 0.2, tw, v.t * 0.38, 4);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, tp[0], tp[1] - 0.5);
      }
      drawAir(false);

      // probes
      const probes = [
        [1.0, W / 2],
        [L / 2, W / 2],
        [L - 0.9, W / 2],
      ];
      probes.forEach(([px], k) => {
        const c = P(px, 0.02, H - 0.25);
        ctx.fillStyle = ["#38bdf8", "#a78bfa", "#f472b6"][k];
        ctx.beginPath();
        ctx.arc(c[0], c[1], Math.max(3, v.t * 0.09), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d ? "rgba(255,255,255,.75)" : "rgba(15,23,42,.75)";
        ctx.font = `700 ${Math.max(8, v.t * 0.2)}px ui-monospace,monospace`;
        ctx.textAlign = "center";
        ctx.fillText(`P${k + 1}`, c[0], c[1] - v.t * 0.25);
      });

      // cutaway frame (near edges) + rear doors
      const edge = d ? "#cbd5e1" : "#475569";
      const lw = Math.max(1.2, v.t * 0.05);
      line(P(0, W, H), P(L, W, H), edge, lw);
      line(P(L, 0, H), P(L, W, H), edge, lw);
      line(P(0, 0, H), P(L, 0, H), edge, lw);
      line(P(0, 0, H), P(0, W, H), edge, lw);
      line(P(0, W, 0), P(L, W, 0), edge, lw);
      line(P(0, W, 0), P(0, W, H), edge, lw);
      line(P(L, W, 0), P(L, W, H), edge, lw);
      line(P(L, 0, 0), P(L, 0, H), edge, lw);
      line(P(L, 0, 0), P(L, W, 0), edge, lw);
      // lower near wall (skirt) so it still reads as a box
      poly([P(0, W, 0), P(L, W, 0), P(L, W, 0.5), P(0, W, 0.5)], d ? "rgba(226,232,240,.14)" : "rgba(148,163,184,.3)");
      poly([P(0, W, -0.3), P(L, W, -0.3), P(L, W, 0), P(0, W, 0)], d ? "#e2e8f0" : "#f8fafc", "rgba(0,0,0,.2)");
      // brand stripe on skirt
      poly([P(0.3, W, -0.22), P(L - 0.3, W, -0.22), P(L - 0.3, W, -0.08), P(0.3, W, -0.08)], "#0ea5e9");
      // doors
      const a = S.door * 1.6;
      const dw = W / 2;
      const door = (hingeY: number, dir: number) => {
        const ex = L + Math.sin(a) * dw, ey = hingeY + dir * Math.cos(a) * dw;
        poly([P(L, hingeY, 0), P(ex, ey, 0), P(ex, ey, H), P(L, hingeY, H)], d ? "rgba(241,245,249,.85)" : "rgba(255,255,255,.95)", d ? "#94a3b8" : "#64748b", 1);
        line(P((L + ex) / 2, (hingeY + ey) / 2, 0.2), P((L + ex) / 2, (hingeY + ey) / 2, H - 0.2), "#94a3b8", 1);
      };
      door(0, 1);
      door(W, -1);
      // reefer unit on the front, outside
      cube(-0.55, 0.5, H - 1.3, 0.55, W - 1.0, 1.25, d ? "#e5e7eb" : "#f8fafc", d ? "#9ca3af" : "#cbd5e1", d ? "#d1d5db" : "#e2e8f0", "rgba(0,0,0,.25)");
      const lcd = P(-0.55, W / 2, H - 0.55);
      ctx.fillStyle = "#0b0d10";
      ctx.fillRect(lcd[0] - v.t * 0.55, lcd[1] - v.t * 0.25, v.t * 1.1, v.t * 0.42);
      ctx.fillStyle = s.power ? "#22d3ee" : "#ef4444";
      ctx.font = `700 ${Math.max(8, v.t * 0.24)}px ui-monospace,monospace`;
      ctx.textAlign = "center";
      ctx.fillText(s.power ? `${s.setpoint.toFixed(0)}°C` : "OFF", lcd[0], lcd[1] - 0.04 * v.t);

      // HUD sampling
      hudT += dt;
      S.sampleT += dt;
      const probeT = probes.map(([px, py]) => {
        const i = clamp(Math.floor((px / L) * NX), 0, NX - 1), j = clamp(Math.floor((py / W) * NY), 0, NY - 1);
        return S.T[i][j];
      });
      if (S.sampleT > 0.4) {
        S.sampleT = 0;
        S.hist.push(probeT);
        if (S.hist.length > 90) S.hist.shift();
      }
      if (hudT > 0.15) {
        hudT = 0;
        const worst = S.pallets.reduce((m, p) => (Math.abs(p.t - mm.set) > Math.abs(m - mm.set) ? p.t : m), mm.set);
        setHud({
          probes: probeT,
          hist: S.hist.slice(),
          exc: S.pallets.reduce((m, p) => Math.max(m, p.exc), 0),
          worst,
          clock: S.clock,
          out: S.pallets.filter((p) => p.t > mm.hi || p.t < mm.lo).length,
          door: S.door,
          pallets: S.pallets.map((p) => ({ ...p })),
        });
      }
      if (visible) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const cv = cvRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const v = view.current;
    const P = (x: number, y: number, z: number) => [v.ox + (x - y) * 0.866 * v.t, v.oy + (x + y) * 0.5 * v.t - z * v.t];
    let hit: Pallet | null = null;
    for (const p of sim.current!.pallets.slice().sort((a, b) => a.x + a.y - (b.x + b.y))) {
      const c = P(p.x + 0.8, p.y + 0.8, 0.9);
      if (Math.abs(c[0] - mx) < v.t * 1.1 && Math.abs(c[1] - my) < v.t * 1.0) hit = p;
    }
    setHover(hit ? { p: hit, x: mx, y: my } : null);
  };

  const fmtDur = (s: number) => {
    const m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return m ? `${m}m ${String(ss).padStart(2, "0")}s` : `${ss}s`;
  };
  const inBand = hud.out === 0;
  const statusColor = !power ? "#ef4444" : hud.out ? "#ef4444" : doors ? "#f59e0b" : "#22c55e";
  const status = !power ? "Reefer offline" : hud.out ? `${hud.out} pallet${hud.out > 1 ? "s" : ""} out of range` : doors ? "Doors open" : "In range";

  const css = `
.${sc}{--bg:#f4f6f8;--card:#ffffff;--bd:rgba(0,0,0,.09);--tx:#14161a;--tx2:rgba(20,22,26,.62);--tx3:rgba(20,22,26,.42);--hv:rgba(0,0,0,.045);--track:rgba(0,0,0,.08);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#080b0f;--card:#12161b;--bd:rgba(255,255,255,.08);--tx:#eceef2;--tx2:rgba(236,238,242,.62);--tx3:rgba(236,238,242,.4);--hv:rgba(255,255,255,.06);--track:rgba(255,255,255,.08)}
@keyframes ${sc}-blink{0%,100%{opacity:1}50%{opacity:.3}}
.${sc} .cc-blink{animation:${sc}-blink .8s ease-in-out infinite}
.${sc} input[type=range]{accent-color:#0ea5e9}
`;

  const chartW = 260, chartH = 92;
  const ymin = M.min, ymax = Math.max(M.max, Math.ceil(Math.max(...hud.hist.flat(), M.max) + 1));
  const Y = (t: number) => chartH - ((clamp(t, ymin, ymax) - ymin) / (ymax - ymin)) * chartH;
  const PC = ["#38bdf8", "#a78bfa", "#f472b6"];

  return (
    <div ref={rootRef} className={cn(sc, "relative flex h-[640px] w-full flex-col overflow-hidden rounded-[18px] border", className)} style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}>
      <style>{css}</style>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3 sm:px-5" style={{ borderColor: "var(--bd)" }}>
        <div className="mr-auto flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#0ea5e9] text-white">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18M9 3l3 3 3-3M9 21l3-3 3 3" /></svg>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-semibold">{title}</div>
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium" style={{ color: statusColor }}>
              <span className={cn("h-1.5 w-1.5 rounded-full", !inBand && "cc-blink")} style={{ background: statusColor }} />
              {status}
            </div>
          </div>
        </div>
        <Kpi label="Band" value={`${M.lo}…${M.hi}`} unit="°C" />
        <Kpi label="Worst pallet" value={hud.worst.toFixed(1)} unit="°C" warn={hud.worst > M.hi || hud.worst < M.lo} />
        <Kpi label="Excursion" value={hud.exc > 0 ? fmtDur(hud.exc) : "none"} warn={hud.exc > 0} />
        <div className="flex h-8 overflow-hidden rounded-[8px] border text-[12px] font-medium" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
          {(["pharma", "frozen"] as const).map((m) => (
            <button key={m} type="button" onClick={() => switchMode(m)} className="px-2.5 outline-none" style={mode === m ? { background: "var(--tx)", color: "var(--bg)" } : { color: "var(--tx2)" }}>
              {MODES[m].label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="relative min-h-0 min-w-0 flex-1">
          <div ref={hostRef} className="absolute inset-0">
            <canvas ref={cvRef} className="block" role="img" aria-label="Cutaway reefer trailer showing temperatures" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
          </div>
          {hover && (() => {
            const p = hud.pallets.find((x) => x.id === hover.p.id) || hover.p;
            const out = p.t > M.hi || p.t < M.lo;
            return (
              <div className="pointer-events-none absolute z-10 w-[200px] rounded-[10px] border p-2.5 text-[12px]" style={{ left: Math.min(hover.x + 14, (hostRef.current?.clientWidth || 400) - 210), top: Math.max(8, hover.y - 100), background: "var(--card)", borderColor: "var(--bd)", boxShadow: "0 16px 36px -10px rgba(0,0,0,.4)" }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">{p.id}</span>
                  <span className="rounded-full px-1.5 text-[10.5px] font-semibold text-white" style={{ background: out ? "#ef4444" : "#22c55e" }}>{out ? "OUT" : "OK"}</span>
                </div>
                <div className="mt-1" style={{ color: "var(--tx2)" }}>{p.name}</div>
                <div className="mt-1 grid grid-cols-2 font-mono text-[11px]" style={{ color: "var(--tx3)" }}>
                  <span>Now {p.t.toFixed(1)}°</span>
                  <span className="text-right">Peak {p.peak.toFixed(1)}°</span>
                  <span>Excursion</span>
                  <span className="text-right" style={{ color: p.exc ? "#ef4444" : undefined }}>{p.exc ? fmtDur(p.exc) : "—"}</span>
                </div>
              </div>
            );
          })()}
          <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-2 text-[10.5px]" style={{ color: "var(--tx3)" }}>
            <span className="font-mono">{M.min}°</span>
            <span className="h-2 w-28 rounded-full" style={{ background: `linear-gradient(90deg, hsl(235 85% 55%), hsl(200 85% 55%), hsl(145 85% 50%), hsl(50 90% 55%), hsl(0 85% 55%))` }} />
            <span className="font-mono">{M.max}°+</span>
            <span className="ml-2 hidden items-center gap-1 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#7dd3fc]" /> cold air</span>
            <span className="hidden items-center gap-1 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#fb923c]" /> warm air</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-4 border-t p-4 md:w-[300px] md:border-l md:border-t-0" style={{ borderColor: "var(--bd)" }}>
          <div>
            <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>
              <span>Air probes</span>
              <span className="font-mono normal-case tracking-normal">last 36s</span>
            </div>
            <div className="mb-2 grid grid-cols-3 gap-1.5">
              {hud.probes.map((t, k) => (
                <div key={k} className="rounded-[8px] border px-2 py-1.5" style={{ borderColor: "var(--bd)" }}>
                  <div className="flex items-center gap-1 text-[10px]" style={{ color: "var(--tx3)" }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: PC[k] }} />
                    P{k + 1} {["front", "mid", "rear"][k]}
                  </div>
                  <div className="font-mono text-[14px] font-semibold tabular-nums" style={{ color: t > M.hi || t < M.lo ? "#ef4444" : "var(--tx)" }}>{t.toFixed(1)}°</div>
                </div>
              ))}
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-[92px] w-full overflow-visible rounded-[8px] border" style={{ borderColor: "var(--bd)" }} preserveAspectRatio="none">
              <rect x={0} y={Y(M.hi)} width={chartW} height={Math.max(0, Y(M.lo) - Y(M.hi))} fill="rgba(34,197,94,.12)" />
              <line x1={0} x2={chartW} y1={Y(M.hi)} y2={Y(M.hi)} stroke="rgba(34,197,94,.6)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
              <line x1={0} x2={chartW} y1={Y(M.lo)} y2={Y(M.lo)} stroke="rgba(34,197,94,.6)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
              {[0, 1, 2].map((k) =>
                hud.hist.length > 1 ? (
                  <polyline key={k} fill="none" stroke={PC[k]} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" points={hud.hist.map((h, i) => `${(i / 89) * chartW},${Y(h[k])}`).join(" ")} />
                ) : null,
              )}
            </svg>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-[12px]">
              <span style={{ color: "var(--tx2)" }}>Setpoint</span>
              <span className="font-mono font-semibold">{setpoint}°C</span>
            </div>
            <input type="range" min={M.min} max={M.max - 2} value={setpoint} onChange={(e) => setSetpoint(Number(e.target.value))} aria-label="Reefer setpoint" className="w-full" />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDoors((x) => !x)}
                className="h-9 rounded-[9px] border text-[12.5px] font-semibold outline-none transition-colors focus-visible:ring-2"
                style={doors ? { background: "#f59e0b", borderColor: "#f59e0b", color: "#111" } : { borderColor: "var(--bd)", background: "var(--card)" }}
              >
                {doors ? "Close doors" : "Open doors"}
              </button>
              <button
                type="button"
                onClick={() => setPower((x) => !x)}
                className="h-9 rounded-[9px] border text-[12.5px] font-semibold outline-none transition-colors focus-visible:ring-2"
                style={!power ? { background: "#ef4444", borderColor: "#ef4444", color: "#fff" } : { borderColor: "var(--bd)", background: "var(--card)" }}
              >
                {power ? "Reefer on" : "Reefer off"}
              </button>
            </div>
            <div className="text-[11px] leading-relaxed" style={{ color: "var(--tx3)" }}>
              Outside {ambient}°C. Cargo lags the air, so a short door opening warms the rear pallets slowly — and they take a while to recover.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, unit, warn }: { label: string; value: string; unit?: string; warn?: boolean }) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</div>
      <div className="whitespace-nowrap font-mono text-[16px] font-semibold tabular-nums" style={{ color: warn ? "#ef4444" : "var(--tx)" }}>
        {value}
        {unit && <span className="ml-0.5 text-[11px] font-medium" style={{ color: "var(--tx3)" }}>{unit}</span>}
      </div>
    </div>
  );
}

export default ColdChainTruck;
