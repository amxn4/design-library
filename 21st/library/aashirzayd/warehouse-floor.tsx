"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Warehouse Floor — a live isometric fulfillment center.

   Rack rows are stocked with real-looking boxes per shelf level. Pickers walk
   the aisles to fetch items for incoming orders and carry them back to the
   pack station; shelves visibly empty as they pick. When a bay runs low it
   blinks red and a forklift drives out from the dock to restock it. Toggle
   the heatmap to see which aisles get the most foot traffic. Hover a bay to
   highlight it; click to inspect stock, velocity and restock by hand.
   Canvas-rendered, no dependencies.
   ────────────────────────────────────────────────────────────────────────── */

export type WarehouseSku = { name: string; hue: number };

export type WarehouseFloorProps = {
  title?: string;
  /** Number of pickers on the floor. Default 6. */
  pickers?: number;
  /** Orders per minute. Default 40. */
  rate?: number;
  skus?: WarehouseSku[];
  className?: string;
  style?: React.CSSProperties;
};

export const WAREHOUSE_SKUS: WarehouseSku[] = [
  { name: "Wireless Earbuds", hue: 214 },
  { name: "Phone Cases", hue: 330 },
  { name: "USB-C Cables", hue: 160 },
  { name: "Smart Bulbs", hue: 46 },
  { name: "Yoga Mats", hue: 262 },
  { name: "Water Bottles", hue: 190 },
  { name: "Desk Lamps", hue: 28 },
  { name: "Notebooks", hue: 8 },
  { name: "Backpacks", hue: 140 },
  { name: "Sneakers", hue: 290 },
  { name: "Coffee Beans", hue: 22 },
  { name: "Keyboards", hue: 230 },
];

/* ── layout (grid units) ────────────────────────────────────────────────── */
const GX = 18;
const GY = 12;
const RACK_X0 = 3;
const RACK_X1 = 14; // inclusive
const RACK_ROWS = [2, 3, 5, 6, 8, 9];
const AISLE_FOR: { [y: number]: number } = { 2: 1.5, 3: 4.5, 5: 4.5, 6: 7.5, 8: 7.5, 9: 10.5 };
const LEVELS = 3;
const CAP = 4; // boxes per level
const PACK = { x: 1.4, y: 11.2 };
const DOCK = { x: 16.6, y: 4.5 };

type Bay = {
  id: string;
  x: number;
  y: number;
  sku: number;
  stock: number[]; // per level 0..CAP
  picks: number;
  restocking: boolean;
  flash: number;
};

type Walker = {
  kind: "picker" | "fork";
  path: { x: number; y: number }[];
  x: number;
  y: number;
  speed: number;
  state: "idle" | "out" | "pick" | "back" | "lift";
  target?: Bay;
  until: number;
  carry: number; // hue or -1
  hue: number;
  dir: number;
};

function useScope() {
  return "wf" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}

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

const total = (b: Bay) => b.stock.reduce((s, v) => s + v, 0);
const LOW = 0.25;

/* ══════════════════════════════════════════════════════════════════════════ */

export function WarehouseFloor({
  title = "Fulfillment center · BLR-1",
  pickers = 6,
  rate = 40,
  skus = WAREHOUSE_SKUS,
  className,
  style,
}: WarehouseFloorProps) {
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const boxRef = React.useRef(null as HTMLDivElement | null);
  const cvRef = React.useRef(null as HTMLCanvasElement | null);
  const [dark, setDark] = React.useState(true);
  const [heat, setHeat] = React.useState(false);
  const [sel, setSel] = React.useState("");
  const [hoverId, setHoverId] = React.useState("");
  const [paused, setPaused] = React.useState(false);
  const [hud, setHud] = React.useState({ active: 0, pph: 0, low: 0, fill: 0, orders: 0, restocks: 0 });
  const [, setTick] = React.useState(0);
  const dragged = React.useRef(false);

  const world = React.useRef(null as null | {
    bays: Bay[];
    walkers: Walker[];
    heat: number[][];
    queue: number;
    pickStamps: number[];
    orders: number;
    restocks: number;
    nextOrder: number;
  });

  if (!world.current) {
    const R = rng(11);
    const bays: Bay[] = [];
    RACK_ROWS.forEach((y, ri) => {
      let sku = Math.floor(R() * skus.length);
      for (let x = RACK_X0; x <= RACK_X1; x++) {
        if ((x - RACK_X0) % 3 === 0) sku = Math.floor(R() * skus.length);
        bays.push({
          id: `${String.fromCharCode(65 + ri)}-${String(x - RACK_X0 + 1).padStart(2, "0")}`,
          x,
          y,
          sku,
          stock: Array.from({ length: LEVELS }, () => Math.round(1 + R() * (CAP - 1))),
          picks: 0,
          restocking: false,
          flash: 0,
        });
      }
    });
    // popularity: a few hot bays
    const walkers: Walker[] = [];
    for (let i = 0; i < pickers; i++)
      walkers.push({ kind: "picker", path: [], x: PACK.x + (i % 3) * 0.35, y: PACK.y - Math.floor(i / 3) * 0.4, speed: 2.4 + R() * 0.8, state: "idle", until: 0, carry: -1, hue: [214, 330, 160, 46, 262, 28][i % 6], dir: 1 });
    walkers.push({ kind: "fork", path: [], x: DOCK.x, y: DOCK.y, speed: 2.1, state: "idle", until: 0, carry: -1, hue: 46, dir: 1 });
    world.current = {
      bays,
      walkers,
      heat: Array.from({ length: GX }, () => new Array(GY).fill(0)),
      queue: 0,
      pickStamps: [],
      orders: 0,
      restocks: 0,
      nextOrder: 0,
    };
  }

  const pausedRef = React.useRef(paused);
  pausedRef.current = paused;
  const heatRef = React.useRef(heat);
  heatRef.current = heat;
  const selRef = React.useRef(sel);
  selRef.current = sel;
  const hoverRef = React.useRef(hoverId);
  hoverRef.current = hoverId;
  const darkRef = React.useRef(dark);
  darkRef.current = dark;
  const view = React.useRef({ ox: 0, oy: 0, tw: 64, th: 32, hz: 1, dpr: 1, w: 0, h: 0, fit: 64, zoom: 1, px: 0, py: 0, init: false });

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const check = () => setDark(!!el.closest(".dark"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  /* ── pathing ── */
  const route = (from: { x: number; y: number }, to: { x: number; y: number }, viaY: number, corridorX: number) => [
    { x: corridorX, y: from.y },
    { x: corridorX, y: viaY },
    { x: to.x, y: viaY },
    { x: to.x, y: to.y },
  ];

  const assignPick = (w: Walker, now: number) => {
    const W = world.current!;
    const avail = W.bays.filter((b) => total(b) > 0 && !b.restocking);
    if (!avail.length) return false;
    // weighted: hot SKUs (low index) more popular
    let pick = avail[0];
    let best = -1;
    for (const b of avail) {
      const score = Math.random() * (1.6 - (b.sku / skus.length)) * (1 + b.picks * 0.02);
      if (score > best) {
        best = score;
        pick = b;
      }
    }
    const ay = AISLE_FOR[pick.y];
    const stand = { x: pick.x + 0.5, y: ay };
    w.target = pick;
    w.path = route({ x: w.x, y: w.y }, stand, ay, 1.4).concat([]);
    w.state = "out";
    w.until = now;
    return true;
  };

  /* ── loop ── */
  React.useEffect(() => {
    const cv = cvRef.current;
    const box = boxRef.current;
    if (!cv || !box) return;
    const ctx = cv.getContext("2d")!;
    const W = world.current!;
    let raf = 0;
    let last = performance.now();
    let hudT = 0;
    let visible = true;

    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      cv.style.width = r.width + "px";
      cv.style.height = r.height + "px";
      // fit iso grid
      const isoW = (GX + GY) / 2;
      const isoH = (GX + GY) / 4 + 2.4;
      const v = view.current;
      v.fit = Math.min((r.width * 0.94) / isoW, (r.height * 0.9) / isoH);
      v.dpr = dpr;
      v.w = r.width;
      v.h = r.height;
      if (!v.init) {
        v.init = true;
        v.zoom = r.width < 640 ? 1.9 : 1;
        v.px = r.width < 640 ? r.width * 0.2 : 0;
      }
    };
    const layout = () => {
      const v = view.current;
      const tw = v.fit * v.zoom;
      v.tw = tw;
      v.th = tw / 2;
      v.hz = tw * 0.42;
      v.ox = v.w / 2 - ((GX - GY) / 2) * (tw / 2) + v.px;
      v.oy = v.h / 2 - (GX + GY) * (tw / 8) + v.hz * 0.7 + v.py;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(box);

    const P = (x: number, y: number, z = 0) => {
      const v = view.current;
      return [v.ox + (x - y) * (v.tw / 2), v.oy + (x + y) * (v.th / 2) - z * v.hz];
    };

    function poly(pts: number[][], fill: string, stroke?: string) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }

    function cube(x: number, y: number, z: number, sx: number, sy: number, sz: number, top: string, left: string, right: string) {
      const a = P(x, y + sy, z), b = P(x + sx, y + sy, z), c = P(x + sx, y, z);
      const a2 = P(x, y + sy, z + sz), b2 = P(x + sx, y + sy, z + sz), c2 = P(x + sx, y, z + sz), d2 = P(x, y, z + sz);
      poly([a, b, b2, a2], left);
      poly([b, c, c2, b2], right);
      poly([a2, b2, c2, d2], top);
    }

    const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

    function drawBay(b: Bay, now: number) {
      const d = darkRef.current;
      const hot = hoverRef.current === b.id || selRef.current === b.id;
      const low = total(b) / (LEVELS * CAP) <= LOW;
      const up = hot ? "#e2e8f0" : d ? "#3b6fd8" : "#2f62d0";
      const beamT = hot ? "#ffffff" : "#fb923c";
      const beamL = hot ? "#cbd5e1" : "#c2410c";
      const beamR = hot ? "#e2e8f0" : "#ea580c";
      const deck = d ? "rgba(148,163,184,.12)" : "rgba(71,85,105,.12)";
      const lvlH = 0.62;
      const h = skus[b.sku].hue;
      // back uprights
      for (const [px, py] of [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95]]) {
        const p0 = P(b.x + px, b.y + py, 0), p1 = P(b.x + px, b.y + py, LEVELS * lvlH + 0.08);
        ctx.strokeStyle = up;
        ctx.lineWidth = Math.max(1.2, view.current.tw * 0.045);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.stroke();
      }
      for (let l = 0; l < LEVELS; l++) {
        const z = 0.04 + l * lvlH;
        poly([P(b.x + 0.05, b.y + 0.05, z), P(b.x + 0.95, b.y + 0.05, z), P(b.x + 0.95, b.y + 0.95, z), P(b.x + 0.05, b.y + 0.95, z)], deck);
        cube(b.x + 0.04, b.y + 0.04, z, 0.92, 0.06, 0.05, beamT, beamL, beamR);
        const n = b.stock[l];
        for (let i = 0; i < n; i++) {
          const bx = b.x + 0.1 + (i % 2) * 0.42;
          const by = b.y + 0.1 + Math.floor(i / 2) * 0.42;
          cube(bx, by, z + 0.02, 0.37, 0.37, 0.33, d ? "#c9a06a" : "#dcb27b", d ? "#94703f" : "#ad8350", d ? "#ad8350" : "#c4955f");
          // SKU tag on the right face
          const t0 = P(bx + 0.37, by + 0.1, z + 0.14), t1 = P(bx + 0.37, by + 0.26, z + 0.14), t2 = P(bx + 0.37, by + 0.26, z + 0.24), t3 = P(bx + 0.37, by + 0.1, z + 0.24);
          poly([t0, t1, t2, t3], hsl(h, 80, 60));
        }
        cube(b.x + 0.04, b.y + 0.9, z, 0.92, 0.06, 0.05, beamT, beamL, beamR);
      }
      // front upright last so it overlaps the boxes
      {
        const p0 = P(b.x + 0.95, b.y + 0.95, 0), p1 = P(b.x + 0.95, b.y + 0.95, LEVELS * lvlH + 0.08);
        ctx.strokeStyle = up;
        ctx.lineWidth = Math.max(1.2, view.current.tw * 0.045);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(p1[0], p1[1]);
        ctx.stroke();
      }
      if (low) {
        const blink = 0.45 + 0.55 * Math.abs(Math.sin(now / 300));
        const t = P(b.x + 0.5, b.y + 0.5, LEVELS * lvlH + 0.35);
        ctx.fillStyle = `rgba(239,68,68,${blink})`;
        ctx.beginPath();
        ctx.arc(t[0], t[1], Math.max(3, view.current.tw * 0.09), 0, Math.PI * 2);
        ctx.fill();
      }
      if (b.flash > now) {
        const t = P(b.x + 0.5, b.y + 0.5, LEVELS * lvlH + 0.2);
        const k = (b.flash - now) / 500;
        ctx.fillStyle = `rgba(255,255,255,${k * 0.8})`;
        ctx.font = `700 ${Math.max(9, view.current.tw * 0.22)}px ui-monospace,monospace`;
        ctx.textAlign = "center";
        ctx.fillText("−1", t[0], t[1] - (1 - k) * 14);
      }
    }

    function drawWalker(w: Walker, now: number) {
      const d = darkRef.current;
      const v = view.current;
      const [sx, sy] = P(w.x, w.y, 0);
      // shadow + ring
      ctx.fillStyle = "rgba(0,0,0,.3)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, v.tw * 0.2, v.th * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (w.kind === "picker") {
        ctx.strokeStyle = hsl(w.hue, 90, 60, 0.8);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sx, sy, v.tw * 0.24, v.th * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (w.kind === "fork") {
        const lift = w.state === "lift" ? 0.25 + 0.25 * Math.sin(now / 200) : 0.05;
        cube(w.x - 0.3, w.y - 0.22, 0.02, 0.6, 0.44, 0.32, "#facc15", "#ca8a04", "#eab308");
        cube(w.x - 0.25, w.y - 0.18, 0.34, 0.32, 0.36, 0.28, d ? "#1f2937" : "#334155", "#111827", "#1f2937");
        cube(w.x + 0.32, w.y - 0.2, lift, 0.26, 0.4, 0.04, "#9ca3af", "#6b7280", "#9ca3af");
        if (w.carry >= 0) cube(w.x + 0.32, w.y - 0.16, lift + 0.04, 0.26, 0.32, 0.26, hsl(w.carry, 55, 66), hsl(w.carry, 45, 44), hsl(w.carry, 50, 54));
        const bl = P(w.x, w.y, 0.9);
        ctx.fillStyle = `rgba(250,204,21,${0.5 + 0.5 * Math.sin(now / 150)})`;
        ctx.beginPath();
        ctx.arc(bl[0], bl[1], Math.max(2, v.tw * 0.05), 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const walking = w.state === "out" || w.state === "back";
      const bob = walking ? Math.abs(Math.sin(now / 110 + w.hue)) * v.tw * 0.03 : 0;
      const bodyH = v.tw * 0.5;
      const bodyW = v.tw * 0.22;
      // legs
      ctx.strokeStyle = d ? "#cbd5e1" : "#334155";
      ctx.lineWidth = Math.max(1.2, v.tw * 0.04);
      const sw = walking ? Math.sin(now / 110 + w.hue) * v.tw * 0.05 : 0;
      ctx.beginPath();
      ctx.moveTo(sx - bodyW * 0.25, sy - bodyH * 0.35);
      ctx.lineTo(sx - bodyW * 0.25 + sw, sy - 1);
      ctx.moveTo(sx + bodyW * 0.25, sy - bodyH * 0.35);
      ctx.lineTo(sx + bodyW * 0.25 - sw, sy - 1);
      ctx.stroke();
      // body (vest)
      const top = sy - bodyH - bob;
      ctx.fillStyle = hsl(w.hue, 85, 55);
      ctx.beginPath();
      ctx.roundRect(sx - bodyW / 2, top + bodyH * 0.25, bodyW, bodyH * 0.45, bodyW * 0.3);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.fillRect(sx - bodyW / 2, top + bodyH * 0.45, bodyW, Math.max(1, bodyH * 0.06));
      // head
      ctx.fillStyle = "#f2c7a5";
      ctx.beginPath();
      ctx.arc(sx, top + bodyH * 0.14, bodyW * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hsl(w.hue, 70, 35);
      ctx.beginPath();
      ctx.arc(sx, top + bodyH * 0.1, bodyW * 0.44, Math.PI, 0);
      ctx.fill();
      // tote
      if (w.carry >= 0) {
        ctx.fillStyle = hsl(w.carry, 60, 60);
        ctx.fillRect(sx + bodyW * 0.3 * w.dir - bodyW * 0.35, top + bodyH * 0.42, bodyW * 0.7, bodyW * 0.55);
        ctx.strokeStyle = "rgba(0,0,0,.35)";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + bodyW * 0.3 * w.dir - bodyW * 0.35, top + bodyH * 0.42, bodyW * 0.7, bodyW * 0.55);
      }
      if (w.state === "pick") {
        const k = (w.until - now) / 700;
        ctx.strokeStyle = hsl(w.hue, 90, 60);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, top - bodyW * 0.6, bodyW * 0.35, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k));
        ctx.stroke();
      }
    }

    function step(w: Walker, dt: number) {
      if (!w.path.length) return true;
      const t = w.path[0];
      const dx = t.x - w.x, dy = t.y - w.y;
      const dist = Math.hypot(dx, dy);
      const s = w.speed * dt;
      if (Math.abs(dx) > 0.01) w.dir = dx > 0 ? 1 : -1;
      if (dist <= s) {
        w.x = t.x;
        w.y = t.y;
        w.path.shift();
      } else {
        w.x += (dx / dist) * s;
        w.y += (dy / dist) * s;
      }
      // heat
      const cx = Math.floor(w.x), cy = Math.floor(w.y);
      if (cx >= 0 && cx < GX && cy >= 0 && cy < GY) W.heat[cx][cy] += dt;
      return w.path.length === 0;
    }

    function frame(now: number) {
      raf = 0;
      const dt = pausedRef.current ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = darkRef.current;

      // orders
      if (dt > 0 && now > W.nextOrder) {
        W.queue++;
        W.orders++;
        W.nextOrder = now + (60000 / rate) * (0.4 + Math.random() * 1.2);
      }

      // pickers
      for (const w of W.walkers) {
        if (dt === 0) break;
        if (w.kind === "picker") {
          if (w.state === "idle" && W.queue > 0) {
            if (assignPick(w, now)) W.queue--;
          } else if (w.state === "out") {
            if (step(w, dt)) {
              w.state = "pick";
              w.until = now + 700;
            }
          } else if (w.state === "pick" && now >= w.until) {
            const b = w.target!;
            let lvl = -1;
            for (let l = LEVELS - 1; l >= 0; l--) if (b.stock[l] > 0) { lvl = l; break; }
            if (lvl >= 0) {
              b.stock[lvl]--;
              b.picks++;
              b.flash = now + 500;
              w.carry = skus[b.sku].hue;
              W.pickStamps.push(now);
            }
            const ay = AISLE_FOR[b.y];
            w.path = [{ x: 1.4, y: ay }, { x: 1.4, y: PACK.y - 0.2 }, { x: PACK.x + Math.random() * 0.8, y: PACK.y }];
            w.state = "back";
          } else if (w.state === "back") {
            if (step(w, dt)) {
              w.carry = -1;
              w.state = "idle";
            }
          }
        } else {
          // forklift
          if (w.state === "idle") {
            const low = W.bays.filter((b) => !b.restocking && total(b) / (LEVELS * CAP) <= LOW).sort((a, b) => total(a) - total(b))[0];
            if (low) {
              low.restocking = true;
              w.target = low;
              const ay = AISLE_FOR[low.y];
              w.path = [{ x: DOCK.x, y: ay }, { x: low.x + 0.5, y: ay }];
              w.state = "out";
              w.carry = skus[low.sku].hue;
            }
          } else if (w.state === "out") {
            if (step(w, dt)) {
              w.state = "lift";
              w.until = now + 1600;
            }
          } else if (w.state === "lift" && now >= w.until) {
            const b = w.target!;
            b.stock = b.stock.map(() => CAP);
            b.restocking = false;
            W.restocks++;
            w.carry = -1;
            const ay = AISLE_FOR[b.y];
            w.path = [{ x: DOCK.x, y: ay }, { x: DOCK.x, y: DOCK.y }];
            w.state = "back";
          } else if (w.state === "back") {
            if (step(w, dt)) w.state = "idle";
          }
        }
      }

      /* ── render ── */
      layout();
      const v = view.current;
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);

      // floor slab
      const c0 = P(0, 0), c1 = P(GX, 0), c2 = P(GX, GY), c3 = P(0, GY);
      const slabD = v.hz * 0.35;
      poly([c3, c2, [c2[0], c2[1] + slabD], [c3[0], c3[1] + slabD]], d ? "#111418" : "#b9c0ca");
      poly([c2, c1, [c1[0], c1[1] + slabD], [c2[0], c2[1] + slabD]], d ? "#171b21" : "#cdd3db");
      poly([c0, c1, c2, c3], d ? "#1a1e24" : "#e7eaee");

      // heat / tiles
      const hm = heatRef.current;
      let maxHeat = 0.001;
      if (hm) for (let x = 0; x < GX; x++) for (let y = 0; y < GY; y++) maxHeat = Math.max(maxHeat, W.heat[x][y]);
      for (let x = 0; x < GX; x++)
        for (let y = 0; y < GY; y++) {
          const isRack = RACK_ROWS.includes(y) && x >= RACK_X0 && x <= RACK_X1;
          const p = [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)];
          if (hm && !isRack) {
            const k = Math.pow(W.heat[x][y] / maxHeat, 0.6);
            if (k > 0.02) poly(p, `hsla(${(1 - k) * 220 - 10},95%,55%,${0.18 + k * 0.6})`);
          }
          ctx.strokeStyle = d ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.05)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p[0][0], p[0][1]);
          ctx.lineTo(p[1][0], p[1][1]);
          ctx.lineTo(p[2][0], p[2][1]);
          ctx.stroke();
        }
      // aisle markings
      ctx.setLineDash([v.tw * 0.18, v.tw * 0.14]);
      ctx.lineWidth = Math.max(1, v.tw * 0.03);
      ctx.strokeStyle = "rgba(250,204,21,.55)";
      for (const ay of [1.5, 4.5, 7.5, 10.5]) {
        const a = P(1, ay), b = P(GX - 1, ay);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // pack station & dock zones
      poly([P(0.3, 10.3), P(2.7, 10.3), P(2.7, 11.9), P(0.3, 11.9)], d ? "rgba(59,130,246,.18)" : "rgba(59,130,246,.15)", "rgba(59,130,246,.6)");
      poly([P(15.6, 0.4), P(17.8, 0.4), P(17.8, 11.6), P(15.6, 11.6)], d ? "rgba(250,204,21,.07)" : "rgba(250,204,21,.12)");
      for (let i = 0; i < 5; i++) {
        const y = 1 + i * 2.2;
        poly([P(17.5, y), P(18, y), P(18, y + 1.4), P(17.5, y + 1.4)], d ? "#2b3038" : "#94a3b8");
      }

      // painter's order
      const items: { k: number; f: () => void }[] = [];
      for (const b of W.bays) items.push({ k: b.x + b.y + 1, f: () => drawBay(b, now) });
      for (const w of W.walkers) items.push({ k: w.x + w.y + 0.2, f: () => drawWalker(w, now) });
      items.push({
        k: 1.0 + 11.2,
        f: () => {
          cube(0.5, 10.5, 0, 2, 0.8, 0.45, d ? "#3b82f6" : "#60a5fa", d ? "#1d4ed8" : "#2563eb", d ? "#2563eb" : "#3b82f6");
          const q = Math.min(8, W.queue);
          for (let i = 0; i < q; i++) cube(0.6 + (i % 4) * 0.45, 10.6 + Math.floor(i / 4) * 0.35, 0.45, 0.35, 0.28, 0.2, "#d4a373", "#a47148", "#c08552");
        },
      });
      items.sort((a, b) => a.k - b.k);
      for (const it of items) it.f();

      // labels
      ctx.font = `600 ${Math.max(9, v.tw * 0.2)}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = d ? "rgba(255,255,255,.55)" : "rgba(15,23,42,.55)";
      RACK_ROWS.forEach((y, i) => {
        const p = P(RACK_X0 - 0.6, y + 0.5);
        ctx.fillText(String.fromCharCode(65 + i), p[0], p[1] + 4);
      });
      const pk = P(1.5, 12.4);
      ctx.fillText(`PACK · ${W.queue} queued`, pk[0], pk[1] + 10);
      const dk = P(17.2, 0.2);
      ctx.fillText("DOCK", dk[0], dk[1] - 6);

      // HUD
      hudT += dt;
      if (hudT > 0.3) {
        hudT = 0;
        W.pickStamps = W.pickStamps.filter((t) => now - t < 30000);
        const all = W.bays.reduce((s, b) => s + total(b), 0);
        setHud({
          active: W.walkers.filter((w) => w.kind === "picker" && w.state !== "idle").length,
          pph: Math.round(W.pickStamps.length * 120),
          low: W.bays.filter((b) => total(b) / (LEVELS * CAP) <= LOW).length,
          fill: Math.round((all / (W.bays.length * LEVELS * CAP)) * 100),
          orders: W.orders,
          restocks: W.restocks,
        });
        if (selRef.current) setTick((t) => t + 1);
      }

      if (visible) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [rate, skus]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── picking bays with the pointer ── */
  const bayAt = (e: React.PointerEvent | React.MouseEvent) => {
    const cv = cvRef.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const v = view.current;
    // test top shelves first (raised), then floor footprint
    for (const z of [1.3, 0.7, 0.1]) {
      const sx = mx - v.ox, sy = my - v.oy + z * v.hz;
      const a = sx / (v.tw / 2), b = sy / (v.th / 2);
      const gx = (a + b) / 2, gy = (b - a) / 2;
      const hit = world.current!.bays.find((bb) => gx >= bb.x && gx < bb.x + 1 && gy >= bb.y && gy < bb.y + 1);
      if (hit) return hit;
    }
    return null;
  };

  const W = world.current!;
  const selBay = W.bays.find((b) => b.id === sel);

  const restock = (b: Bay) => {
    b.stock = b.stock.map(() => CAP);
    b.restocking = false;
    W.restocks++;
    setTick((t) => t + 1);
  };

  const css = `
.${sc}{--bg:#f4f5f7;--card:#ffffff;--bd:rgba(0,0,0,.09);--tx:#14161a;--tx2:rgba(20,22,26,.62);--tx3:rgba(20,22,26,.42);--hv:rgba(0,0,0,.045);--track:rgba(0,0,0,.08);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#0b0d10;--card:#14171b;--bd:rgba(255,255,255,.08);--tx:#eceef2;--tx2:rgba(236,238,242,.62);--tx3:rgba(236,238,242,.4);--hv:rgba(255,255,255,.06);--track:rgba(255,255,255,.08)}
@keyframes ${sc}-in{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
@keyframes ${sc}-blink{0%,100%{opacity:1}50%{opacity:.3}}
.${sc} .wh-in{animation:${sc}-in .2s ease-out both}
.${sc} .wh-blink{animation:${sc}-blink 1s ease-in-out infinite}
`;

  return (
    <div ref={rootRef} className={cn(sc, "relative flex h-[640px] w-full flex-col overflow-hidden rounded-[18px] border", className)} style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}>
      <style>{css}</style>

      {/* header */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3 sm:px-5" style={{ borderColor: "var(--bd)" }}>
        <div className="mr-auto flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[9px]" style={{ background: "var(--tx)", color: "var(--bg)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10" /></svg>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-semibold">{title}</div>
            <div className="flex items-center gap-1.5 text-[11.5px]" style={{ color: "var(--tx3)" }}>
              <span className={cn("h-1.5 w-1.5 rounded-full", !paused && "wh-blink")} style={{ background: paused ? "#f59e0b" : "#22c55e" }} />
              {paused ? "Paused" : "Live"} · {hud.orders.toLocaleString()} orders today
            </div>
          </div>
        </div>
        <Kpi label="Pickers active" value={`${hud.active}/${pickers}`} />
        <Kpi label="Picks / hr" value={hud.pph.toLocaleString()} />
        <Kpi label="Fill rate" value={`${hud.fill}%`} />
        <Kpi label="Low stock" value={`${hud.low}`} bad={hud.low > 0} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={heat}
            onClick={() => setHeat((h) => !h)}
            className="flex h-8 items-center gap-2 rounded-[8px] border px-2.5 text-[12px] font-medium outline-none hover:bg-[var(--hv)] focus-visible:ring-2"
            style={{ borderColor: "var(--bd)", background: heat ? "var(--tx)" : "var(--card)", color: heat ? "var(--bg)" : "var(--tx)" }}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "linear-gradient(90deg,#3b82f6,#f59e0b,#ef4444)" }} />
            Heatmap
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume" : "Pause"} className="grid h-8 w-8 place-items-center rounded-[8px] border outline-none hover:bg-[var(--hv)] focus-visible:ring-2" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
            {paused ? <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z" /></svg> : <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="2.5" y="2" width="2.5" height="8" rx=".6" /><rect x="7" y="2" width="2.5" height="8" rx=".6" /></svg>}
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1">
        <div ref={boxRef} className="relative min-w-0 flex-1">
          <canvas
            ref={cvRef}
            className="block touch-none"
            role="img"
            aria-label="Isometric warehouse with racks, pickers and a forklift"
            onPointerDown={(e) => {
              const v = view.current;
              const sx = e.clientX, sy = e.clientY, px0 = v.px, py0 = v.py;
              const el = e.currentTarget;
              el.setPointerCapture(e.pointerId);
              dragged.current = false;
              const mv = (ev: PointerEvent) => {
                if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 4) dragged.current = true;
                if (dragged.current) {
                  v.px = px0 + ev.clientX - sx;
                  v.py = py0 + ev.clientY - sy;
                }
              };
              const up = () => {
                el.removeEventListener("pointermove", mv);
                el.removeEventListener("pointerup", up);
              };
              el.addEventListener("pointermove", mv);
              el.addEventListener("pointerup", up);
            }}
            onWheel={(e) => {
              if (!e.ctrlKey && !e.metaKey) return;
              const v = view.current;
              v.zoom = Math.max(0.7, Math.min(3, v.zoom * Math.exp(-e.deltaY * 0.004)));
            }}
            onPointerMove={(e) => {
              const b = bayAt(e);
              setHoverId(b ? b.id : "");
              (e.currentTarget as HTMLElement).style.cursor = b ? "pointer" : "";
            }}
            onPointerLeave={() => setHoverId("")}
            onClick={(e) => {
              if (dragged.current) return;
              const b = bayAt(e);
              setSel(b ? (b.id === sel ? "" : b.id) : "");
            }}
          />
          {hoverId && !sel && (() => {
            const b = W.bays.find((x) => x.id === hoverId);
            if (!b) return null;
            return (
              <div className="pointer-events-none absolute left-3 top-3 rounded-[10px] border px-3 py-2 text-[12px]" style={{ background: "var(--card)", borderColor: "var(--bd)" }}>
                <span className="font-mono font-semibold">{b.id}</span> · {skus[b.sku].name} · <span className="tabular-nums">{total(b)}/{LEVELS * CAP}</span>
              </div>
            );
          })()}
          <div className="absolute bottom-3 right-3 flex overflow-hidden rounded-[9px] border" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
            {[
              ["−", () => (view.current.zoom = Math.max(0.7, view.current.zoom / 1.25)), "Zoom out"],
              ["⤢", () => Object.assign(view.current, { zoom: 1, px: 0, py: 0 }), "Fit"],
              ["+", () => (view.current.zoom = Math.min(3, view.current.zoom * 1.25)), "Zoom in"],
            ].map(([l, f, a]: any) => (
              <button key={a} type="button" aria-label={a} title={a} onClick={f} className="grid h-8 w-8 place-items-center text-[14px] outline-none hover:bg-[var(--hv)]" style={{ color: "var(--tx2)" }}>
                {l}
              </button>
            ))}
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 flex max-w-[calc(100%-130px)] flex-wrap gap-x-3 gap-y-1 text-[11px]" style={{ color: "var(--tx3)" }}>
            <Legend c="#ef4444" l="Low stock" dot />
            <Legend c="#facc15" l="Forklift restocking" />
            <Legend c="#3b82f6" l="Pack station" />
          </div>
        </div>

        {selBay && (
          <aside className="wh-in absolute inset-x-3 bottom-3 z-10 rounded-[14px] border p-4 sm:static sm:inset-auto sm:w-[280px] sm:shrink-0 sm:rounded-none sm:border-y-0 sm:border-r-0" style={{ background: "var(--card)", borderColor: "var(--bd)" }}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[12px]" style={{ color: "var(--tx3)" }}>Bay {selBay.id}</div>
                <div className="mt-0.5 text-[15px] font-semibold">{skus[selBay.sku].name}</div>
              </div>
              <button type="button" onClick={() => setSel("")} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-[7px] hover:bg-[var(--hv)]" style={{ color: "var(--tx3)" }}>
                <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l8 8M9 1L1 9" /></svg>
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {selBay.stock.slice().reverse().map((n, i) => {
                const lvl = LEVELS - i;
                return (
                  <div key={lvl} className="flex items-center gap-3 text-[12px]">
                    <span className="w-12 shrink-0" style={{ color: "var(--tx3)" }}>Level {lvl}</span>
                    <div className="flex flex-1 gap-1">
                      {Array.from({ length: CAP }, (_, j) => (
                        <span key={j} className="h-4 flex-1 rounded-[3px] transition-colors" style={{ background: j < n ? `hsl(${skus[selBay.sku].hue} 60% 58%)` : "var(--track)" }} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Mini label="On hand" value={`${total(selBay)} / ${LEVELS * CAP}`} warn={total(selBay) / (LEVELS * CAP) <= LOW} />
              <Mini label="Picks today" value={`${selBay.picks}`} />
            </div>
            <button
              type="button"
              disabled={selBay.restocking || total(selBay) === LEVELS * CAP}
              onClick={() => restock(selBay)}
              className="mt-3 h-9 w-full rounded-[9px] text-[12.5px] font-semibold outline-none transition-opacity disabled:opacity-40 focus-visible:ring-2"
              style={{ background: "var(--tx)", color: "var(--bg)" }}
            >
              {selBay.restocking ? "Forklift on the way…" : total(selBay) === LEVELS * CAP ? "Fully stocked" : "Restock now"}
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}

function Kpi({ label, value, bad }: { label: string; value: string; bad?: boolean }) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</div>
      <div className="font-mono text-[16px] font-semibold tabular-nums" style={{ color: bad ? "#ef4444" : "var(--tx)" }}>{value}</div>
    </div>
  );
}

function Mini({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-[9px] border px-2.5 py-2" style={{ borderColor: "var(--bd)" }}>
      <div className="text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{label}</div>
      <div className="font-mono text-[14px] font-semibold tabular-nums" style={{ color: warn ? "#ef4444" : "var(--tx)" }}>{value}</div>
    </div>
  );
}

function Legend({ c, l, dot }: { c: string; l: string; dot?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={dot ? "h-2 w-2 rounded-full" : "h-2 w-3 rounded-[2px]"} style={{ background: c }} />
      {l}
    </span>
  );
}

export default WarehouseFloor;
