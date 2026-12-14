"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Locker Wall — a smart parcel-locker bank, in isometric 3D.

   A courier cart brings parcels; each one is assigned to the smallest free
   compartment it fits (best-fit, waist-height first), the door swings open,
   the parcel slides in and a pickup code goes out. Customers walk up, the
   door pops, they grab the parcel and leave. Status LEDs, overdue parcels,
   a waiting queue when the wall is full, and a live event log. Click any
   compartment to inspect it or open it remotely.
   ────────────────────────────────────────────────────────────────────────── */

export type LockerSize = "S" | "M" | "L";

export type LockerWallProps = {
  title?: string;
  /** Deliveries per minute. Default 26. */
  rate?: number;
  /** Seconds a parcel waits before pickup, min/max (simulated). Default [10, 34]. */
  dwell?: [number, number];
  className?: string;
  style?: React.CSSProperties;
};

/* layout (iso units) */
const D = 1.1; // wall depth, front face at y = D
const COLS = 10;
const WALL_H = 6;
const SIZE_H: { [k: string]: number } = { S: 0.75, M: 1.5, L: 2.25 };
const SIZE_RANK: { [k: string]: number } = { S: 0, M: 1, L: 2 };
const KIOSK = 4;
const PATTERNS: LockerSize[][] = [
  ["L", "L", "M"],
  ["M", "M", "M", "M"],
  ["L", "M", "S", "S", "S"],
  ["S", "S", "S", "S", "S", "S", "S", "S"],
  [],
  ["M", "S", "S", "M", "M"],
  ["L", "L", "M"],
  ["M", "M", "S", "S", "M"],
  ["S", "S", "M", "S", "S", "M", "S"],
  ["L", "M", "L"],
];

const NAMES = ["Priya", "Daniel", "Ana", "Tomás", "Mei", "Omar", "Lena", "Kofi", "Sara", "Yuki", "Ravi", "Chloé", "Ivan", "Zara", "Arjun", "Noor"];

type Box = { size: LockerSize; w: number; d: number; h: number; hue: number };
type Cell = {
  id: number;
  label: string;
  col: number;
  z: number;
  size: LockerSize;
  door: number; // 0..1 open amount (animated)
  doorTarget: number;
  box: Box | null;
  status: "free" | "busy" | "held";
  name: string;
  code: string;
  since: number;
  due: number;
  hold: number; // timestamp the door can close
};
type Flight = { box: Box; from: number[]; to: number[]; t0: number; dur: number; cell: Cell; out: boolean; done?: boolean };
type Person = { cell: Cell; t0: number; leave: number; hue: number; holding: Box | null };
type Log = { t: number; kind: "in" | "out" | "wait" | "open"; text: string };

function useScope() {
  return "lw" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}

const mkBox = (): Box => {
  const r = Math.random();
  const size: LockerSize = r < 0.5 ? "S" : r < 0.85 ? "M" : "L";
  const base = size === "S" ? [0.55, 0.55, 0.45] : size === "M" ? [0.7, 0.65, 1.0] : [0.75, 0.7, 1.7];
  return { size, w: base[0], d: base[1], h: base[2] * (0.8 + Math.random() * 0.2), hue: [28, 30, 32, 26][Math.floor(Math.random() * 4)] };
};
const code = () => String(100000 + Math.floor(Math.random() * 899999));

/* ══════════════════════════════════════════════════════════════════════════ */

export function LockerWall({ title = "Parcel lockers · Indiranagar", rate = 26, dwell = [10, 34], className, style }: LockerWallProps) {
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const boxRef = React.useRef(null as HTMLDivElement | null);
  const cvRef = React.useRef(null as HTMLCanvasElement | null);
  const [dark, setDark] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const [sel, setSel] = React.useState(-1);
  const [hov, setHov] = React.useState(-1);
  const [logs, setLogs] = React.useState([] as Log[]);
  const [hud, setHud] = React.useState({ occ: 0, total: 0, queue: 0, delivered: 0, picked: 0, overdue: 0 });
  const [, setTick] = React.useState(0);

  const world = React.useRef(null as null | { cells: Cell[]; flights: Flight[]; people: Person[]; queue: Box[]; next: number; delivered: number; picked: number });
  if (!world.current) {
    const cells: Cell[] = [];
    let id = 0;
    PATTERNS.forEach((p, col) => {
      let z = 0;
      p.forEach((s) => {
        id++;
        cells.push({ id, label: String(id).padStart(2, "0"), col, z, size: s, door: 0, doorTarget: 0, box: null, status: "free", name: "", code: "", since: 0, due: 0, hold: 0 });
        z += SIZE_H[s];
      });
    });
    // pre-fill some
    const now = performance.now();
    cells.forEach((c, i) => {
      if (i % 3 !== 0) {
        const b = mkBox();
        if (SIZE_RANK[b.size] <= SIZE_RANK[c.size]) {
          c.box = b;
          c.status = "busy";
          c.name = NAMES[i % NAMES.length];
          c.code = code();
          c.since = now - Math.random() * 20000;
          c.due = now + (dwell[0] + Math.random() * (dwell[1] - dwell[0])) * 1000 * 0.6;
        }
      }
    });
    world.current = { cells, flights: [], people: [], queue: [], next: now + 800, delivered: 0, picked: 0 };
  }

  const pausedRef = React.useRef(paused);
  pausedRef.current = paused;
  const darkRef = React.useRef(dark);
  darkRef.current = dark;
  const selRef = React.useRef(sel);
  selRef.current = sel;
  const hovRef = React.useRef(hov);
  hovRef.current = hov;
  const view = React.useRef({ ox: 0, oy: 0, t: 40, dpr: 1, w: 0, h: 0 });

  const log = (l: { kind: Log["kind"]; text: string }) => setLogs((x) => [{ ...l, t: Date.now() }, ...x].slice(0, 30));

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const check = () => setDark(!!el.closest(".dark"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  /* ── actions ── */
  const assign = (b: Box) => {
    const W = world.current!;
    const free = W.cells.filter((c) => c.status === "free" && SIZE_RANK[c.size] >= SIZE_RANK[b.size] && SIZE_H[c.size] >= b.h);
    if (!free.length) return null;
    free.sort((a, c) => SIZE_RANK[a.size] - SIZE_RANK[c.size] || Math.abs(a.z + SIZE_H[a.size] / 2 - 2.6) - Math.abs(c.z + SIZE_H[c.size] / 2 - 2.6));
    return free[0];
  };

  const deliver = (b: Box, now: number) => {
    const W = world.current!;
    const c = assign(b);
    if (!c) {
      W.queue.push(b);
      log({ kind: "wait", text: `No ${b.size} compartment free — parcel queued` });
      return;
    }
    c.status = "held";
    c.doorTarget = 1;
    c.hold = now + 1500;
    c.name = NAMES[Math.floor(Math.random() * NAMES.length)];
    c.code = code();
    W.flights.push({ box: b, from: [-1.3, 3.1, 0.55], to: [c.col + 0.5 - b.w / 2, D - 0.15 - b.d, c.z + 0.08], t0: now + 380, dur: 720, cell: c, out: false });
  };

  const pickup = (c: Cell, now: number, manual = false) => {
    const W = world.current!;
    if (c.status !== "busy" || !c.box) return;
    c.status = "held";
    W.people.push({ cell: c, t0: now, leave: now + 2600, hue: [214, 330, 160, 262, 28][Math.floor(Math.random() * 5)], holding: null });
    setTimeout(() => {
      c.doorTarget = 1;
      c.hold = performance.now() + 1500;
    }, 650);
    setTimeout(() => {
      if (!c.box) return;
      W.flights.push({ box: c.box, from: [c.col + 0.5 - c.box.w / 2, D - 0.15 - c.box.d, c.z + 0.08], to: [c.col + 0.5 - c.box.w / 2, D + 1.05, 0.95], t0: performance.now(), dur: 520, cell: c, out: true });
      c.box = null;
    }, 1000);
    log({ kind: manual ? "open" : "out", text: `${c.name} picked up from #${c.label}${manual ? " (remote open)" : ""}` });
  };

  /* ── loop ── */
  React.useEffect(() => {
    const cv = cvRef.current, host = boxRef.current;
    if (!cv || !host) return;
    const ctx = cv.getContext("2d")!;
    const W = world.current!;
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
      const isoW = (COLS + 1.5 + 3.6) * 0.866;
      const isoH = (COLS + 4.2) * 0.5 + WALL_H + 1.6;
      v.t = Math.min((r.width * 0.92) / isoW, (r.height * 0.9) / isoH);
      v.dpr = dpr;
      v.w = r.width;
      v.h = r.height;
      v.ox = r.width / 2 - ((COLS - 1.5) / 2 - 2.6) * 0.866 * v.t;
      v.oy = r.height / 2 - ((COLS + 4.2) / 2) * 0.5 * v.t + (WALL_H * v.t) / 2 + v.t * 0.4;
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
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };
    const cube = (x: number, y: number, z: number, sx: number, sy: number, sz: number, top: string, left: string, right: string, edge?: string) => {
      const A = P(x, y + sy, z), B = P(x + sx, y + sy, z), C = P(x + sx, y, z);
      const A2 = P(x, y + sy, z + sz), B2 = P(x + sx, y + sy, z + sz), C2 = P(x + sx, y, z + sz), D2 = P(x, y, z + sz);
      poly([A, B, B2, A2], left, edge, 0.8);
      poly([B, C, C2, B2], right, edge, 0.8);
      poly([A2, B2, C2, D2], top, edge, 0.8);
    };
    const parcel = (b: Box, x: number, y: number, z: number, alpha = 1) => {
      ctx.globalAlpha = alpha;
      cube(x, y, z, b.w, b.d, b.h, `hsl(${b.hue} 52% 70%)`, `hsl(${b.hue} 42% 46%)`, `hsl(${b.hue} 48% 58%)`, "rgba(0,0,0,.3)");
      // tape + label
      const t1 = P(x + b.w / 2, y, z + b.h), t2 = P(x + b.w / 2, y + b.d, z + b.h);
      ctx.strokeStyle = "rgba(255,255,255,.4)";
      ctx.lineWidth = Math.max(1, view.current.t * 0.06);
      ctx.beginPath();
      ctx.moveTo(t1[0], t1[1]);
      ctx.lineTo(t2[0], t2[1]);
      ctx.stroke();
      poly([P(x + 0.12, y + b.d, z + b.h * 0.35), P(x + 0.4, y + b.d, z + b.h * 0.35), P(x + 0.4, y + b.d, z + b.h * 0.62), P(x + 0.12, y + b.d, z + b.h * 0.62)], "rgba(255,255,255,.92)");
      ctx.globalAlpha = 1;
    };
    const person = (x: number, y: number, hue: number, alpha: number, now: number, walking: boolean) => {
      const v = view.current;
      const [sx, sy] = P(x, y, 0);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, v.t * 0.32, v.t * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      const H = v.t * 1.75, Wd = v.t * 0.46;
      const sw = walking ? Math.sin(now / 120) * v.t * 0.1 : 0;
      ctx.strokeStyle = darkRef.current ? "#cbd5e1" : "#334155";
      ctx.lineWidth = Math.max(2, v.t * 0.12);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx - Wd * 0.2, sy - H * 0.42);
      ctx.lineTo(sx - Wd * 0.2 + sw, sy - 2);
      ctx.moveTo(sx + Wd * 0.2, sy - H * 0.42);
      ctx.lineTo(sx + Wd * 0.2 - sw, sy - 2);
      ctx.stroke();
      ctx.fillStyle = `hsl(${hue} 70% 55%)`;
      ctx.beginPath();
      ctx.roundRect(sx - Wd / 2, sy - H * 0.82, Wd, H * 0.44, Wd * 0.3);
      ctx.fill();
      ctx.fillStyle = "#f1c6a3";
      ctx.beginPath();
      ctx.arc(sx, sy - H * 0.9, Wd * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `hsl(${hue} 50% 25%)`;
      ctx.beginPath();
      ctx.arc(sx, sy - H * 0.93, Wd * 0.37, Math.PI, 0);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    function frame(now: number) {
      raf = 0;
      const dt = pausedRef.current ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = darkRef.current;
      const v = view.current;

      /* sim */
      if (dt > 0) {
        if (now > W.next) {
          W.next = now + (60000 / rate) * (0.5 + Math.random());
          deliver(mkBox(), now);
        }
        if (W.queue.length && !W.flights.some((f) => !f.out)) {
          const b = W.queue[0];
          if (assign(b)) {
            W.queue.shift();
            deliver(b, now);
          }
        }
        for (const c of W.cells) {
          c.door += (c.doorTarget - c.door) * Math.min(1, dt * 7);
          if (c.doorTarget === 1 && now > c.hold && c.status !== "held") c.doorTarget = 0;
          if (c.status === "busy" && c.due && now > c.due && !W.people.some((p) => p.cell === c) && Math.random() < 0.02) pickup(c, now);
        }
        for (const f of W.flights) {
          if (now >= f.t0 + f.dur && !f.done) {
            f.done = true;
            const c = f.cell;
            if (!f.out) {
              c.box = f.box;
              c.status = "busy";
              c.since = now;
              c.due = now + (dwell[0] + Math.random() * (dwell[1] - dwell[0])) * 1000;
              c.hold = now + 250;
              W.delivered++;
              log({ kind: "in", text: `#${c.label} (${c.size}) · code ${c.code} sent to ${c.name}` });
            } else {
              c.status = "free";
              c.hold = now + 300;
              W.picked++;
              const p = W.people.find((pp) => pp.cell === c);
              if (p) p.holding = f.box;
            }
          }
        }
        W.flights = W.flights.filter((f) => !f.done);
        for (const c of W.cells) if (c.status === "held" && c.box && c.doorTarget === 1 && now > c.hold) c.status = "busy";
        W.people = W.people.filter((p) => now < p.leave + 900);
      }

      /* draw */
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);

      // floor platform
      const fx0 = -3, fx1 = COLS + 1, fy0 = -0.4, fy1 = D + 3.6;
      poly([P(fx0, fy1, 0), P(fx1, fy1, 0), P(fx1, fy1, -0.25), P(fx0, fy1, -0.25)], d ? "#14171b" : "#c3c9d1");
      poly([P(fx1, fy0, 0), P(fx1, fy1, 0), P(fx1, fy1, -0.25), P(fx1, fy0, -0.25)], d ? "#1a1e23" : "#d3d8df");
      poly([P(fx0, fy0, 0), P(fx1, fy0, 0), P(fx1, fy1, 0), P(fx0, fy1, 0)], d ? "#1c2026" : "#e8ebef");
      ctx.strokeStyle = d ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.05)";
      ctx.lineWidth = 1;
      for (let i = Math.ceil(fx0); i <= fx1; i++) {
        const a = P(i, fy0, 0), b = P(i, fy1, 0);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // wall body
      const body = d ? "#23272e" : "#3a4150";
      cube(-0.15, 0, 0, COLS + 0.3, D, WALL_H + 0.35, d ? "#2d323a" : "#4a5263", d ? "#1b1e23" : "#2c323d", body);
      // brand header
      const hb = [P(-0.15, D, WALL_H + 0.05), P(COLS + 0.15, D, WALL_H + 0.05), P(COLS + 0.15, D, WALL_H + 0.33), P(-0.15, D, WALL_H + 0.33)];
      poly(hb, "#f97316");
      ctx.save();
      const hm = P(COLS / 2, D, WALL_H + 0.19);
      ctx.translate(hm[0], hm[1]);
      ctx.transform(1, 0.577, 0, 1, 0, 0);
      ctx.fillStyle = "#fff";
      ctx.font = `800 ${Math.max(9, v.t * 0.22)}px Geist, Inter, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PICKUP POINT  ·  24/7", 0, 0);
      ctx.restore();

      // compartments
      const hov = hovRef.current, selId = selRef.current;
      const openDoors: Cell[] = [];
      for (const c of W.cells) {
        const h = SIZE_H[c.size];
        const x0 = c.col + 0.05, x1 = c.col + 0.95, z0 = c.z + 0.04, z1 = c.z + h - 0.04;
        const face = [P(x0, D, z0), P(x1, D, z0), P(x1, D, z1), P(x0, D, z1)];
        if (c.door > 0.03) {
          // recess
          poly(face, d ? "#0b0d10" : "#1e232b");
          poly([P(x0, D, z0), P(x0, D - 0.9, z0), P(x0, D - 0.9, z1), P(x0, D, z1)], d ? "#15181d" : "#2b313b");
          poly([P(x0, D, z0), P(x1, D, z0), P(x1, D - 0.9, z0), P(x0, D - 0.9, z0)], d ? "#1b1f25" : "#353c47");
          if (c.box) parcel(c.box, c.col + 0.5 - c.box.w / 2, D - 0.15 - c.box.d, c.z + 0.08);
          openDoors.push(c);
        } else {
          const hot = hov === c.id || selId === c.id;
          poly(face, hot ? (d ? "#3d4653" : "#f8fafc") : d ? "#2b3139" : "#dde2e8", d ? "#14171b" : "#9aa3af", 1);
          // handle + vent lines
          const hdl = [P(x1 - 0.14, D, z0 + h * 0.35), P(x1 - 0.1, D, z0 + h * 0.35), P(x1 - 0.1, D, z1 - h * 0.35), P(x1 - 0.14, D, z1 - h * 0.35)];
          poly(hdl, d ? "#6b7280" : "#9aa3af");
          drawLed(c, x0, z1, now);
          // label
          ctx.save();
          const lp = P(x0 + 0.14, D, z1 - 0.2);
          ctx.translate(lp[0], lp[1]);
          ctx.transform(1, 0.577, 0, 1, 0, 0);
          ctx.fillStyle = d ? "rgba(255,255,255,.45)" : "rgba(15,23,42,.5)";
          ctx.font = `700 ${Math.max(7, v.t * 0.16)}px ui-monospace, monospace`;
          ctx.textAlign = "left";
          ctx.fillText(c.label, 0, 0);
          ctx.restore();
        }
      }
      // kiosk
      {
        const x0 = KIOSK + 0.05, x1 = KIOSK + 0.95;
        poly([P(x0, D, 0.04), P(x1, D, 0.04), P(x1, D, WALL_H - 0.04), P(x0, D, WALL_H - 0.04)], d ? "#1a1d22" : "#2c323d");
        const s0 = 2.6, s1 = 3.7;
        poly([P(x0 + 0.08, D, s0), P(x1 - 0.08, D, s0), P(x1 - 0.08, D, s1), P(x0 + 0.08, D, s1)], "#0ea5e9");
        poly([P(x0 + 0.12, D, s0 + 0.06), P(x1 - 0.12, D, s0 + 0.06), P(x1 - 0.12, D, s1 - 0.06), P(x0 + 0.12, D, s1 - 0.06)], d ? "#082f49" : "#0c4a6e");
        ctx.save();
        const kp = P((x0 + x1) / 2, D, 3.3);
        ctx.translate(kp[0], kp[1]);
        ctx.transform(1, 0.577, 0, 1, 0, 0);
        ctx.fillStyle = "#7dd3fc";
        ctx.font = `700 ${Math.max(7, v.t * 0.15)}px ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.fillText("ENTER", 0, 0);
        ctx.fillText("CODE", 0, v.t * 0.2);
        ctx.restore();
        for (let r = 0; r < 3; r++)
          for (let k = 0; k < 3; k++) {
            const kx = x0 + 0.2 + k * 0.22, kz = 2.35 - r * 0.22;
            poly([P(kx, D, kz), P(kx + 0.15, D, kz), P(kx + 0.15, D, kz + 0.15), P(kx, D, kz + 0.15)], d ? "#4b5563" : "#94a3b8");
          }
        poly([P(x0 + 0.25, D, 1.2), P(x1 - 0.25, D, 1.2), P(x1 - 0.25, D, 1.55), P(x0 + 0.25, D, 1.55)], "#111");
      }
      // open doors (far to near)
      openDoors.sort((a, b) => b.col - a.col);
      for (const c of openDoors) {
        const h = SIZE_H[c.size];
        const a = c.door * 1.75;
        const x0 = c.col + 0.05, z0 = c.z + 0.04, z1 = c.z + h - 0.04;
        const ex = x0 + Math.cos(a) * 0.9, ey = D + Math.sin(a) * 0.9;
        const pts = [P(x0, D, z0), P(ex, ey, z0), P(ex, ey, z1), P(x0, D, z1)];
        poly(pts, d ? "#323943" : "#eef1f4", d ? "#14171b" : "#9aa3af", 1);
        drawLed(c, x0, z1, now, true);
      }

      // courier cart
      {
        const qn = Math.min(6, W.queue.length + 2);
        cube(-2.1, 2.5, 0.1, 1.3, 1.1, 0.12, d ? "#475569" : "#64748b", d ? "#334155" : "#475569", d ? "#3b4a5e" : "#56657a");
        for (let i = 0; i < qn; i++) {
          const b: Box = { size: "S", w: 0.55, d: 0.5, h: 0.42, hue: 28 + (i % 3) * 2 };
          parcel(b, -2.0 + (i % 2) * 0.6, 2.55 + Math.floor(i / 4) * 0.5, 0.22 + Math.floor((i % 4) / 2) * 0.44);
        }
        const hp = [P(-2.1, 2.5, 0.2), P(-2.1, 2.5, 1.5)];
        ctx.strokeStyle = d ? "#94a3b8" : "#475569";
        ctx.lineWidth = Math.max(2, v.t * 0.08);
        ctx.beginPath();
        ctx.moveTo(hp[0][0], hp[0][1]);
        ctx.lineTo(hp[1][0], hp[1][1]);
        ctx.stroke();
        for (const [wx, wy] of [[-1.9, 3.6], [-1.0, 3.6]]) {
          const c = P(wx, wy, 0.05);
          ctx.fillStyle = "#111";
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], v.t * 0.12, v.t * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (W.queue.length) {
          const tp = P(-1.45, 3.0, 2.2);
          ctx.fillStyle = "#f59e0b";
          ctx.font = `700 ${Math.max(9, v.t * 0.22)}px ui-monospace, monospace`;
          ctx.textAlign = "center";
          ctx.fillText(`${W.queue.length} WAITING`, tp[0], tp[1]);
        }
      }

      // people
      for (const p of W.people) {
        const c = p.cell;
        const tIn = Math.min(1, (now - p.t0) / 500);
        const walkOut = Math.max(0, (now - p.leave) / 900);
        const x = c.col + 0.5 + walkOut * 2.2;
        const y = D + 1.35 + walkOut * 1.2 + (1 - tIn) * 1.2;
        person(x, y, p.hue, Math.min(tIn, 1 - walkOut), now, tIn < 1 || walkOut > 0);
        if (p.holding) {
          const [sx, sy] = P(x, y, 1.0);
          ctx.globalAlpha = Math.max(0, 1 - walkOut);
          ctx.fillStyle = `hsl(${p.holding.hue} 52% 62%)`;
          ctx.fillRect(sx - v.t * 0.24, sy - v.t * 0.2, v.t * 0.48, v.t * 0.36);
          ctx.globalAlpha = 1;
        }
      }

      // flights
      for (const f of W.flights) {
        const u = Math.max(0, Math.min(1, (now - f.t0) / f.dur));
        if (now < f.t0) continue;
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const x = f.from[0] + (f.to[0] - f.from[0]) * e;
        const y = f.from[1] + (f.to[1] - f.from[1]) * e;
        const arc = Math.sin(Math.PI * e) * (f.out ? 0.6 : 1.4);
        const z = f.from[2] + (f.to[2] - f.from[2]) * e + arc;
        const sh = P(x + f.box.w / 2, y + f.box.d / 2, 0);
        ctx.fillStyle = "rgba(0,0,0,.2)";
        ctx.beginPath();
        ctx.ellipse(sh[0], sh[1], v.t * 0.35, v.t * 0.17, 0, 0, Math.PI * 2);
        ctx.fill();
        parcel(f.box, x, y, z);
      }

      // HUD
      hudT += dt;
      if (hudT > 0.25) {
        hudT = 0;
        const busy = W.cells.filter((c) => c.box || c.status === "held").length;
        setHud({
          occ: busy,
          total: W.cells.length,
          queue: W.queue.length,
          delivered: W.delivered,
          picked: W.picked,
          overdue: W.cells.filter((c) => c.status === "busy" && c.due && now > c.due + 6000).length,
        });
        if (selRef.current >= 0) setTick((t) => t + 1);
      }
      if (visible) raf = requestAnimationFrame(frame);
    }

    function drawLed(c: Cell, x0: number, z1: number, now: number, onDoor = false) {
      const v = view.current;
      const overdue = c.status === "busy" && c.due && now > c.due + 6000;
      const col = c.status === "free" ? "#22c55e" : c.status === "held" ? "#38bdf8" : overdue ? "#ef4444" : "#f59e0b";
      const blink = c.status === "held" || overdue ? 0.4 + 0.6 * Math.abs(Math.sin(now / 160)) : 1;
      const p = onDoor ? P(x0 + 0.15, D + 0.05, z1 - 0.12) : P(x0 + 0.78, D, z1 - 0.12);
      ctx.globalAlpha = blink;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(2, v.t * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    raf = requestAnimationFrame(frame);
    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [rate, dwell]); // eslint-disable-line react-hooks/exhaustive-deps

  /* hit testing */
  const cellAt = (e: React.PointerEvent | React.MouseEvent) => {
    const cv = cvRef.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const v = view.current;
    const P = (x: number, y: number, z: number) => [v.ox + (x - y) * 0.866 * v.t, v.oy + (x + y) * 0.5 * v.t - z * v.t];
    for (const c of world.current!.cells) {
      const h = SIZE_H[c.size];
      const pts = [P(c.col, D, c.z), P(c.col + 1, D, c.z), P(c.col + 1, D, c.z + h), P(c.col, D, c.z + h)];
      let inside = false;
      for (let i = 0, j = 3; i < 4; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > my !== yj > my && mx < ((xj - xi) * (my - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) return c;
    }
    return null;
  };

  const W = world.current!;
  const selCell = W.cells.find((c) => c.id === sel);
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
  const counts = { S: 0, M: 0, L: 0 } as { [k: string]: number };
  const freeCounts = { S: 0, M: 0, L: 0 } as { [k: string]: number };
  W.cells.forEach((c) => {
    counts[c.size]++;
    if (c.status === "free") freeCounts[c.size]++;
  });

  const css = `
.${sc}{--bg:#f4f5f7;--card:#ffffff;--bd:rgba(0,0,0,.09);--tx:#14161a;--tx2:rgba(20,22,26,.62);--tx3:rgba(20,22,26,.42);--hv:rgba(0,0,0,.045);--track:rgba(0,0,0,.08);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#0b0d10;--card:#14171b;--bd:rgba(255,255,255,.08);--tx:#eceef2;--tx2:rgba(236,238,242,.62);--tx3:rgba(236,238,242,.4);--hv:rgba(255,255,255,.06);--track:rgba(255,255,255,.08)}
@keyframes ${sc}-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
@keyframes ${sc}-blink{0%,100%{opacity:1}50%{opacity:.3}}
.${sc} .lw-in{animation:${sc}-in .22s ease-out both}
.${sc} .lw-blink{animation:${sc}-blink 1s ease-in-out infinite}
.${sc} .lw-scroll::-webkit-scrollbar{width:8px}.${sc} .lw-scroll::-webkit-scrollbar-thumb{background:var(--track);border-radius:8px}
`;

  return (
    <div ref={rootRef} className={cn(sc, "relative flex h-[660px] w-full flex-col overflow-hidden rounded-[18px] border", className)} style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}>
      <style>{css}</style>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3 sm:px-5" style={{ borderColor: "var(--bd)" }}>
        <div className="mr-auto flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#f97316] text-white">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 3v18M3 9h9M3 15h9M12 12h9" /></svg>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-semibold">{title}</div>
            <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: "var(--tx3)" }}>
              <span className={cn("h-1.5 w-1.5 rounded-full", !paused && "lw-blink")} style={{ background: paused ? "#f59e0b" : "#22c55e" }} />
              {paused ? "Paused" : "Online"} · {hud.delivered} in · {hud.picked} out today
            </div>
          </div>
        </div>
        <Kpi label="Occupied" value={`${hud.occ}/${hud.total}`} bar={hud.total ? hud.occ / hud.total : 0} />
        <Kpi label="Free S · M · L" value={`${freeCounts.S} · ${freeCounts.M} · ${freeCounts.L}`} />
        <Kpi label="Waiting" value={`${hud.queue}`} warn={hud.queue > 0} />
        <Kpi label="Overdue" value={`${hud.overdue}`} warn={hud.overdue > 0} />
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume" : "Pause"} className="grid h-8 w-8 place-items-center rounded-[8px] border outline-none hover:bg-[var(--hv)] focus-visible:ring-2" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
          {paused ? <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z" /></svg> : <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="2.5" y="2" width="2.5" height="8" rx=".6" /><rect x="7" y="2" width="2.5" height="8" rx=".6" /></svg>}
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="relative min-h-0 min-w-0 flex-1">
          <div ref={boxRef} className="absolute inset-0">
            <canvas
              ref={cvRef}
              className="block"
              role="img"
              aria-label="Isometric smart parcel locker wall"
              onPointerMove={(e) => {
                const c = cellAt(e);
                setHov(c ? c.id : -1);
                (e.currentTarget as HTMLElement).style.cursor = c ? "pointer" : "";
              }}
              onPointerLeave={() => setHov(-1)}
              onClick={(e) => {
                const c = cellAt(e);
                setSel(c ? (c.id === sel ? -1 : c.id) : -1);
              }}
            />
          </div>
          <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap gap-3 text-[11px]" style={{ color: "var(--tx3)" }}>
            {[
              ["#22c55e", "Free"],
              ["#f59e0b", "Parcel inside"],
              ["#38bdf8", "Door open"],
              ["#ef4444", "Overdue"],
            ].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
                {l}
              </span>
            ))}
          </div>
          {selCell && (
            <div className="lw-in absolute left-4 top-4 w-[230px] rounded-[12px] border p-3.5 text-[12px]" style={{ background: "var(--card)", borderColor: "var(--bd)", boxShadow: "0 16px 36px -10px rgba(0,0,0,.35)" }}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold">Locker #{selCell.label}</span>
                <span className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--hv)" }}>Size {selCell.size}</span>
              </div>
              {selCell.box || selCell.status !== "free" ? (
                <>
                  <div className="mt-2 grid grid-cols-2 gap-y-1.5" style={{ color: "var(--tx2)" }}>
                    <span>Recipient</span>
                    <span className="text-right font-medium" style={{ color: "var(--tx)" }}>{selCell.name || "—"}</span>
                    <span>Pickup code</span>
                    <span className="text-right font-mono font-semibold tracking-[0.1em]" style={{ color: "var(--tx)" }}>{selCell.code || "—"}</span>
                    <span>Waiting</span>
                    <span className="text-right font-mono" style={{ color: "var(--tx)" }}>{selCell.since ? `${Math.max(0, Math.round((nowMs - selCell.since) / 1000))}s` : "—"}</span>
                  </div>
                  <button
                    type="button"
                    disabled={selCell.status !== "busy"}
                    onClick={() => pickup(selCell, performance.now(), true)}
                    className="mt-3 h-8 w-full rounded-[8px] text-[12px] font-semibold text-white outline-none disabled:opacity-40 focus-visible:ring-2"
                    style={{ background: "#f97316" }}
                  >
                    {selCell.status === "busy" ? "Open remotely" : "Door in use…"}
                  </button>
                </>
              ) : (
                <div className="mt-2" style={{ color: "var(--tx2)" }}>Empty · ready for a {selCell.size === "S" ? "small" : selCell.size === "M" ? "medium" : "large"} parcel.</div>
              )}
            </div>
          )}
        </div>

        <div className="flex max-h-[30%] flex-col border-t md:max-h-none md:w-[260px] md:border-l md:border-t-0" style={{ borderColor: "var(--bd)" }}>
          <div className="px-4 pb-1.5 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>Activity</div>
          <div className="lw-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {logs.length === 0 && <div className="px-2 py-2 text-[12px]" style={{ color: "var(--tx3)" }}>Waiting for the first courier…</div>}
            {logs.map((l, i) => (
              <div key={l.t + "-" + i} className={cn("flex gap-2.5 rounded-[8px] px-2 py-1.5 text-[12px]", i === 0 && "lw-in")}>
                <span className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white" style={{ background: l.kind === "in" ? "#f59e0b" : l.kind === "wait" ? "#ef4444" : l.kind === "open" ? "#38bdf8" : "#22c55e" }}>
                  {l.kind === "in" ? "↓" : l.kind === "wait" ? "!" : "↑"}
                </span>
                <span className="min-w-0 leading-snug" style={{ color: "var(--tx2)" }}>{l.text}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5 border-t p-3 text-center text-[11px]" style={{ borderColor: "var(--bd)" }}>
            {(["S", "M", "L"] as const).map((s) => (
              <div key={s} className="rounded-[8px] border py-1.5" style={{ borderColor: "var(--bd)" }}>
                <div className="font-mono text-[13px] font-semibold">{counts[s] - freeCounts[s]}/{counts[s]}</div>
                <div style={{ color: "var(--tx3)" }}>{s === "S" ? "Small" : s === "M" ? "Medium" : "Large"}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, warn, bar }: { label: string; value: string; warn?: boolean; bar?: number }) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</div>
      <div className="font-mono text-[16px] font-semibold tabular-nums" style={{ color: warn ? "#ef4444" : "var(--tx)" }}>{value}</div>
      {bar != null && (
        <div className="mt-1 h-[3px] w-full overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
          <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${bar * 100}%`, background: bar > 0.9 ? "#ef4444" : "#f97316" }} />
        </div>
      )}
    </div>
  );
}

export default LockerWall;
