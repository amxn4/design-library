"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Race Circuit Tickets — a 3D Grand Prix circuit you can buy seats on.

   A full circuit with kerbs, gravel traps, pit lane, garages, a lake and a
   live field of cars lapping it in real time. Six grandstands with every
   seat selectable, two general-admission banks, per-day pricing (practice,
   qualifying, race, 3-day pass), a live timing tower you can tap to ride
   on board with any driver, a view-from-seat window with the cars going
   past, best-available search, a hold timer and generated tickets.
   ────────────────────────────────────────────────────────────────────────── */

const PI = Math.PI;

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(h: string, to: string, k: number) {
  const a = hexToRgb(h), b = hexToRgb(to);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function makeColorFn(pal: Pal) {
  const cache: { [k: string]: string } = {};
  return (tok: string) => {
    const hit = cache[tok];
    if (hit) return hit;
    const i = tok.indexOf(":");
    const base = pal[i < 0 ? tok : tok.slice(0, i)] || "#ff00ff";
    let out = base;
    if (i >= 0 && base[0] === "#") {
      const sh = parseFloat(tok.slice(i + 1));
      out = sh < 1 ? mixHex(base, "#000000", 1 - sh) : mixHex(base, "#ffffff", sh - 1);
    }
    cache[tok] = out;
    return out;
  };
}

/* ── rng ───────────────────────────────────────────────────────────────── */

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
function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* ── rounded-rect bowl geometry ────────────────────────────────────────── */


/* ── scene graph (flat typed arrays) ───────────────────────────────────── */

type Geo = {
  v: Float32Array;
  nv: number;
  ps: Int32Array;
  pn: Uint8Array;
  tok: string[];
  kind: Uint8Array; // 0 fill · 1 seat cushion · 2 seat back · 3 line
  seat: Int32Array;
  layer: Uint8Array; // 0 ground (in order) · 1 depth-sorted
  grp: Int32Array; // depth key poly
  wid: Float32Array;
  np: number;
};

function geoBuilder(): GB {
  const v = [] as number[], ps = [] as number[], pn = [] as number[], tok = [] as string[], kind = [] as number[], seat = [] as number[], layer = [] as number[], grp = [] as number[], wid = [] as number[];
  const add = (pts: number[], t: string, k = 0, lay = 1, s = -1, w = 0) => {
    const id = ps.length;
    ps.push(v.length / 3);
    pn.push(pts.length / 3);
    for (let i = 0; i < pts.length; i++) v.push(pts[i]);
    tok.push(t);
    kind.push(k);
    layer.push(lay);
    seat.push(s);
    grp.push(id);
    wid.push(w);
    return id;
  };
  const group = (from: number, to: number, key: number) => {
    for (let i = from; i < to; i++) grp[i] = key;
  };
  const count = () => ps.length;
  const done = (): Geo => ({
    v: new Float32Array(v), nv: v.length / 3, ps: new Int32Array(ps), pn: new Uint8Array(pn), tok, kind: new Uint8Array(kind),
    seat: new Int32Array(seat), layer: new Uint8Array(layer), grp: new Int32Array(grp), wid: new Float32Array(wid), np: ps.length,
  });
  return { add, group, count, done };
}
type GB = {
  add: (pts: number[], t: string, k?: number, lay?: number, s?: number, w?: number) => number;
  group: (from: number, to: number, key: number) => void;
  count: () => number;
  done: () => Geo;
};

const vface = (x1: number, y1: number, x2: number, y2: number, z0: number, z1: number) => [x1, y1, z0, x2, y2, z0, x2, y2, z1, x1, y1, z1];
const rect = (x0: number, y0: number, x1: number, y1: number, z: number) => [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z];
const circ = (cx: number, cy: number, R: number, z: number, n = 40, a0 = 0, a1 = 2 * PI) => {
  const o = [] as number[];
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    o.push(cx + Math.cos(t) * R, cy + Math.sin(t) * R, z);
  }
  return o;
};
const shadeOf = (nx: number, ny: number) => Math.max(0.55, Math.min(1, 0.78 - ny * 0.18 - nx * 0.08)).toFixed(2);

function addSeat(G: GB, seats: SeatT[], s: SeatT) {
  const i = seats.length;
  seats.push(s);
  const ix = -s.ox, iy = -s.oy, tx = -iy, ty = ix;
  const w = 0.34, dpt = 0.27, zc = s.z + 0.42, zt = s.z + 0.98;
  const bx = s.x - ix * dpt, by = s.y - iy * dpt;
  const back = G.add([bx - tx * w, by - ty * w, zc, bx + tx * w, by + ty * w, zc, bx + tx * w - ix * 0.09, by + ty * w - iy * 0.09, zt, bx - tx * w - ix * 0.09, by - ty * w - iy * 0.09, zt], "", 2, 1, i);
  const cush = G.add([s.x - tx * w + ix * dpt, s.y - ty * w + iy * dpt, zc, s.x + tx * w + ix * dpt, s.y + ty * w + iy * dpt, zc, bx + tx * w, by + ty * w, zc, bx - tx * w, by - ty * w, zc], "", 1, 1, i);
  return [back, cush];
}


/* ── camera + renderer ─────────────────────────────────────────────────── */

type Cam = { C: number[]; r: number[]; u: number[]; f: number[]; F: number; cx: number; cy: number };
function lookCam(C: number[], T: number[], F: number, W: number, H: number): Cam {
  let f = [T[0] - C[0], T[1] - C[1], T[2] - C[2]];
  const fl = Math.hypot(f[0], f[1], f[2]) || 1;
  f = [f[0] / fl, f[1] / fl, f[2] / fl];
  let r = [f[1], -f[0], 0];
  const rl = Math.hypot(r[0], r[1]);
  r = rl < 1e-6 ? [1, 0, 0] : [r[0] / rl, r[1] / rl, 0];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return { C, r, u, f, F, cx: W / 2, cy: H / 2 };
}
type CamState = { T: number[]; yaw: number; pitch: number; D: number };
function orbitCam(s: CamState, F: number, W: number, H: number) {
  const cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
  const C = [s.T[0] + s.D * cp * Math.sin(s.yaw), s.T[1] - s.D * cp * Math.cos(s.yaw), s.T[2] + s.D * sp];
  return lookCam(C, s.T, F, W, H);
}

type Buf = { cx: Float32Array; cy: Float32Array; cz: Float32Array; sx: Float32Array; sy: Float32Array; dep: Float32Array; key: Float32Array; ord: Int32Array; cnt: Int32Array };
function makeBuf(g: Geo): Buf {
  return {
    cx: new Float32Array(g.nv), cy: new Float32Array(g.nv), cz: new Float32Array(g.nv), sx: new Float32Array(g.nv), sy: new Float32Array(g.nv),
    dep: new Float32Array(g.np), key: new Float32Array(g.np), ord: new Int32Array(g.np), cnt: new Int32Array(4097),
  };
}
type Hit = { x: Float32Array; y: Float32Array; s: Float32Array };
type SeatPaint = { c: string[]; b: string[]; hi: string[]; hib: string[] };
type RenderOpts = {
  col: (t: string) => string;
  pal: Pal;
  paint: SeatPaint;
  hoverSeat: number;
  hoverSec: number;
  mask: number;
  hit: Hit | null;
  skip: number;
  near: number;
};

function renderScene(ctx: CanvasRenderingContext2D, W: number, H: number, cam: Cam, V: Venue, buf: Buf, o: RenderOpts) {
  const g = V.geo;
  const { C, r, u, f, F, cx, cy } = cam;
  const vv = g.v;
  for (let i = 0; i < g.nv; i++) {
    const dx = vv[i * 3] - C[0], dy = vv[i * 3 + 1] - C[1], dz = vv[i * 3 + 2] - C[2];
    const x = dx * r[0] + dy * r[1] + dz * r[2];
    const y = dx * u[0] + dy * u[1] + dz * u[2];
    const z = dx * f[0] + dy * f[1] + dz * f[2];
    buf.cx[i] = x;
    buf.cy[i] = y;
    buf.cz[i] = z;
    if (z > o.near) {
      buf.sx[i] = cx + (x * F) / z;
      buf.sy[i] = cy - (y * F) / z;
    }
  }
  for (let p = 0; p < g.np; p++) {
    const s = g.ps[p], n = g.pn[p];
    let z = 0;
    for (let k = 0; k < n; k++) z += buf.cz[s + k];
    buf.dep[p] = z / n;
  }
  if (o.hit) o.hit.s.fill(0);

  const sel = V.sel, sold = V.sold, seats = V.seats;
  const seatFill = (si: number, back: boolean) => {
    if (sel[si]) return back ? o.pal.selB : o.pal.sel;
    if (sold[si]) return back ? o.pal.soldB : o.pal.sold;
    const t = seats[si].tier;
    if (o.mask && !(o.mask & (1 << t))) return back ? o.pal.dimB : o.pal.dim;
    if (si === o.hoverSeat || seats[si].sec === o.hoverSec) return back ? o.paint.hib[t] : o.paint.hi[t];
    return back ? o.paint.b[t] : o.paint.c[t];
  };

  const path = (p: number) => {
    const s = g.ps[p], n = g.pn[p];
    let behind = 0, offL = 0, offR = 0, offT = 0, offB = 0;
    for (let k = 0; k < n; k++) {
      if (buf.cz[s + k] <= o.near) behind++;
      else {
        const x = buf.sx[s + k], y = buf.sy[s + k];
        if (x < -40) offL++;
        if (x > W + 40) offR++;
        if (y < -40) offT++;
        if (y > H + 40) offB++;
      }
    }
    if (behind === n) return false;
    if (!behind && (offL === n || offR === n || offT === n || offB === n)) return false;
    ctx.beginPath();
    if (!behind) {
      ctx.moveTo(buf.sx[s], buf.sy[s]);
      for (let k = 1; k < n; k++) ctx.lineTo(buf.sx[s + k], buf.sy[s + k]);
    } else {
      let first = true;
      const emit = (x: number, y: number, z: number) => {
        const X = cx + (x * F) / z, Y = cy - (y * F) / z;
        if (first) {
          ctx.moveTo(X, Y);
          first = false;
        } else ctx.lineTo(X, Y);
      };
      for (let k = 0; k < n; k++) {
        const a = s + k, b = s + ((k + 1) % n);
        const za = buf.cz[a], zb = buf.cz[b];
        if (za > o.near) emit(buf.cx[a], buf.cy[a], za);
        if (za > o.near !== zb > o.near) {
          const t = (o.near - za) / (zb - za);
          emit(buf.cx[a] + (buf.cx[b] - buf.cx[a]) * t, buf.cy[a] + (buf.cy[b] - buf.cy[a]) * t, o.near + 1e-3);
        }
      }
      if (first) return false;
    }
    return true;
  };

  const drawOne = (p: number) => {
    const k = g.kind[p];
    if (k === 1 || k === 2) {
      const si = g.seat[p];
      if (si === o.skip) return;
      const z = buf.dep[p];
      if (z < o.near + 0.4) return;
      const size = (0.72 * F) / z;
      if (k === 2 && size < 3.4) return;
      const s = g.ps[p];
      if (k === 1 && size < 3.4) {
        const x = (buf.sx[s] + buf.sx[s + 1] + buf.sx[s + 2] + buf.sx[s + 3]) / 4;
        const y = (buf.sy[s] + buf.sy[s + 1] + buf.sy[s + 2] + buf.sy[s + 3]) / 4;
        if (x < -10 || y < -10 || x > W + 10 || y > H + 10) return;
        const w = Math.max(1.3, size * 0.92);
        ctx.fillStyle = seatFill(si, false);
        ctx.fillRect(x - w / 2, y - w / 2, w, w);
        if (o.hit) {
          o.hit.x[si] = x;
          o.hit.y[si] = y;
          o.hit.s[si] = size;
        }
        return;
      }
      if (!path(p)) return;
      ctx.fillStyle = seatFill(si, k === 2);
      ctx.fill();
      if (k === 1 && o.hit) {
        o.hit.x[si] = (buf.sx[s] + buf.sx[s + 1] + buf.sx[s + 2] + buf.sx[s + 3]) / 4;
        o.hit.y[si] = (buf.sy[s] + buf.sy[s + 1] + buf.sy[s + 2] + buf.sy[s + 3]) / 4;
        o.hit.s[si] = size;
      }
      return;
    }
    if (k === 3) {
      const s = g.ps[p], n = g.pn[p];
      for (let j = 0; j < n; j++) if (buf.cz[s + j] <= o.near) return;
      ctx.beginPath();
      ctx.moveTo(buf.sx[s], buf.sy[s]);
      for (let j = 1; j < n; j++) ctx.lineTo(buf.sx[s + j], buf.sy[s + j]);
      ctx.strokeStyle = o.col(g.tok[p]);
      ctx.lineWidth = Math.max(0.6, Math.min(7, (g.wid[p] * F) / buf.dep[p]));
      ctx.stroke();
      return;
    }
    if (!path(p)) return;
    ctx.fillStyle = o.col(g.tok[p]);
    ctx.fill();
  };

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let p = 0; p < g.np; p++) if (g.layer[p] === 0) drawOne(p);

  let mn = Infinity, mx = -Infinity, m = 0;
  for (let p = 0; p < g.np; p++) {
    if (g.layer[p] !== 1) continue;
    const d = buf.dep[g.grp[p]];
    buf.key[p] = d;
    if (d < mn) mn = d;
    if (d > mx) mx = d;
    m++;
  }
  if (!m) return;
  const NB = 4096, cnt = buf.cnt;
  cnt.fill(0);
  const span = mx - mn + 1e-6;
  for (let p = 0; p < g.np; p++) if (g.layer[p] === 1) cnt[(((mx - buf.key[p]) / span) * (NB - 1)) | 0]++;
  for (let b = 1; b < NB; b++) cnt[b] += cnt[b - 1];
  for (let p = g.np - 1; p >= 0; p--) if (g.layer[p] === 1) buf.ord[--cnt[(((mx - buf.key[p]) / span) * (NB - 1)) | 0]] = p;
  for (let i = 0; i < m; i++) drawOne(buf.ord[i]);
}

/* ── helpers ───────────────────────────────────────────────────────────── */

function useScope() {
  return "vt" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}
function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
const money = (n: number, c: string) => c + n.toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });


function Barcode({ seed }: { seed: string }) {
  const R = rng(hashStr(seed));
  const bars = [] as { x: number; w: number }[];
  let x = 0;
  while (x < 196) {
    const w = 1 + Math.floor(R() * 3);
    if (R() > 0.35) bars.push({ x, w });
    x += w + 1;
  }
  return (
    <svg width="100%" height="34" viewBox="0 0 196 34" preserveAspectRatio="none">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="34" fill="currentColor" />
      ))}
    </svg>
  );
}


/* ── circuit model ─────────────────────────────────────────────────────── */

type SeatT = { x: number; y: number; z: number; ox: number; oy: number; sec: number; row: string; ri: number; num: number; tier: number; price: number; front: boolean };
type SectionT = { id: string; stand: number; tier: number; lx: number; ly: number; lz: number; ox: number; oy: number; start: number; end: number; rows: number[][]; q: number };
type Venue = { geo: Geo; seats: SeatT[]; sold: Uint8Array; sel: Uint8Array };

type Track = { n: number; ds: number; L: number; x: Float32Array; y: Float32Array; tx: Float32Array; ty: Float32Array; k: Float32Array; v: Float32Array; corners: { s: number; n: number; x: number; y: number }[] };

const CTRL = [
  [-230, -150], [-80, -151], [80, -150], [200, -147], [252, -134], [274, -98], [266, -56], [232, -32], [210, 0], [222, 40], [258, 62], [286, 98], [282, 136], [246, 158], [206, 150],
  [160, 120], [96, 96], [24, 92], [-36, 110], [-80, 146], [-132, 160], [-188, 142], [-212, 102], [-184, 64], [-136, 46], [-112, 8], [-150, -26], [-220, -40], [-268, -70], [-286, -114], [-266, -146],
];
const START = [-30, -151];

function buildTrack(): Track {
  const m = CTRL.length;
  const dense = [] as number[][];
  for (let i = 0; i < m; i++) {
    const p0 = CTRL[(i - 1 + m) % m], p1 = CTRL[i], p2 = CTRL[(i + 1) % m], p3 = CTRL[(i + 2) % m];
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      const c = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      dense.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1], b = dense[i % dense.length];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const L = cum[dense.length];
  const n = Math.round(L / 2.5), ds = L / n;
  const rx = [] as number[], ry = [] as number[];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = i * ds;
    while (cum[j + 1] < s) j++;
    const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    const a = dense[j], b = dense[(j + 1) % dense.length];
    rx.push(a[0] + (b[0] - a[0]) * f);
    ry.push(a[1] + (b[1] - a[1]) * f);
  }
  let i0 = 0, bd = Infinity;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(rx[i] - START[0], ry[i] - START[1]);
    if (d < bd) {
      bd = d;
      i0 = i;
    }
  }
  const x = new Float32Array(n), y = new Float32Array(n), tx = new Float32Array(n), ty = new Float32Array(n), k = new Float32Array(n), v = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    x[i] = rx[(i + i0) % n];
    y[i] = ry[(i + i0) % n];
  }
  const ang = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = (i - 1 + n) % n, b = (i + 1) % n;
    const dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l;
    ty[i] = dy / l;
    ang[i] = Math.atan2(dy, dx);
  }
  for (let i = 0; i < n; i++) {
    let d = ang[(i + 1) % n] - ang[(i - 1 + n) % n];
    while (d > PI) d -= 2 * PI;
    while (d < -PI) d += 2 * PI;
    k[i] = d / (2 * ds);
  }
  for (let pass = 0; pass < 3; pass++) {
    const c = k.slice();
    for (let i = 0; i < n; i++) k[i] = (c[(i - 2 + n) % n] + c[(i - 1 + n) % n] + c[i] + c[(i + 1) % n] + c[(i + 2) % n]) / 5;
  }
  for (let i = 0; i < n; i++) v[i] = Math.min(86, Math.sqrt(40 / Math.max(1e-4, Math.abs(k[i]))));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % n] ** 2 + 2 * 42 * ds));
    for (let i = 0; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[(i - 1 + n) % n] ** 2 + 2 * 11 * ds));
  }
  const corners = [] as { s: number; n: number; x: number; y: number }[];
  let inC = false, best = 0, bi = 0;
  for (let i = 0; i <= n; i++) {
    const kk = Math.abs(k[i % n]);
    if (kk > 0.011) {
      if (!inC) {
        inC = true;
        best = 0;
      }
      if (kk > best) {
        best = kk;
        bi = i % n;
      }
    } else if (inC) {
      inC = false;
      const side = k[bi] > 0 ? -1 : 1;
      if (!corners.length || bi * ds - corners[corners.length - 1].s > 70) corners.push({ s: bi * ds, n: corners.length + 1, x: x[bi] + side * -ty[bi] * 24, y: y[bi] + side * tx[bi] * 24 });
    }
  }
  return { n, ds, L, x, y, tx, ty, k, v, corners };
}

function tAt(T: Track, s: number) {
  const L = T.L;
  s = ((s % L) + L) % L;
  const f = s / T.ds;
  const i = Math.floor(f) % T.n, j = (i + 1) % T.n, t = f - Math.floor(f);
  return [T.x[i] + (T.x[j] - T.x[i]) * t, T.y[i] + (T.y[j] - T.y[i]) * t, T.tx[i] + (T.tx[j] - T.tx[i]) * t, T.ty[i] + (T.ty[j] - T.ty[i]) * t, i];
}
function nearestS(T: Track, px: number, py: number) {
  let bi = 0, bd = Infinity;
  for (let i = 0; i < T.n; i++) {
    const d = (T.x[i] - px) ** 2 + (T.y[i] - py) ** 2;
    if (d < bd) {
      bd = d;
      bi = i;
    }
  }
  return bi * T.ds;
}
function distToTrack(T: Track, px: number, py: number) {
  let bd = Infinity;
  for (let i = 0; i < T.n; i += 2) bd = Math.min(bd, (T.x[i] - px) ** 2 + (T.y[i] - py) ** 2);
  return Math.sqrt(bd);
}

type StandDef = { name: string; short: string; price: number; at: number[]; L: number; d0: number; rows: number; rd: number; rise: number; z0: number; frontZ: number; side?: number; roof?: boolean; pit?: boolean; feats: string[]; sees: string };
const STANDS: StandDef[] = [
  { name: "Pit View Club", short: "PV", price: 1450, at: [-20, -150], L: 150, d0: 31, rows: 5, rd: 1.05, rise: 0.5, z0: 9.2, frontZ: 0, side: 1, pit: true, feats: ["Hospitality", "Pit lane view"], sees: "Pit garages, start/finish, podium" },
  { name: "Main Grandstand", short: "MG", price: 690, at: [-20, -150], L: 190, d0: 19, rows: 14, rd: 0.85, rise: 0.5, z0: 1.6, frontZ: 0, side: -1, roof: true, feats: ["Covered", "Big screen"], sees: "Start, pit stops, chequered flag" },
  { name: "Turn 1", short: "T1", price: 560, at: [272, -112], L: 110, d0: 34, rows: 12, rd: 0.85, rise: 0.55, z0: 1.4, frontZ: 0, feats: ["Braking zone", "Lap 1 action"], sees: "Heavy braking into T1, overtakes" },
  { name: "Final Corner", short: "FC", price: 460, at: [-282, -102], L: 100, d0: 30, rows: 12, rd: 0.85, rise: 0.55, z0: 1.4, frontZ: 0, feats: ["Exit to straight"], sees: "Final corner, run to the line" },
  { name: "Hairpin", short: "HP", price: 420, at: [262, 152], L: 110, d0: 30, rows: 12, rd: 0.85, rise: 0.55, z0: 1.4, frontZ: 0, feats: ["Slowest corner", "Overtaking"], sees: "Hairpin braking & DRS zone" },
  { name: "Chicane", short: "CH", price: 380, at: [-198, 120], L: 100, d0: 28, rows: 11, rd: 0.85, rise: 0.55, z0: 1.4, frontZ: 0, feats: ["Kerb-hopping"], sees: "Fast direction change" },
];
const STAND_COLORS = ["#f5b544", "#a78bfa", "#60a5fa", "#f472b6", "#2dd4bf", "#a3e635"];

type GADef = { name: string; price: number; at: number[]; L: number; d0: number; d1: number; side: number; cap: number };
const GA: GADef[] = [
  { name: "Lakeside Hill", price: 160, at: [60, 98], L: 150, d0: 16, d1: 44, side: -1, cap: 4200 },
  { name: "Esses Bank", price: 140, at: [212, 20], L: 70, d0: 15, d1: 32, side: -1, cap: 2600 },
];

const DAYS = [
  { id: "fri", label: "Fri", sub: "Practice", mult: 0.32 },
  { id: "sat", label: "Sat", sub: "Qualifying", mult: 0.58 },
  { id: "sun", label: "Sun", sub: "Race", mult: 0.82 },
  { id: "wknd", label: "3-Day", sub: "All weekend", mult: 1 },
];

type Circuit = Venue & {
  track: Track;
  sections: SectionT[];
  stands: { name: string; lx: number; ly: number; lz: number; ox: number; oy: number; sections: number[]; total: number }[];
  ga: { pts: number[]; lx: number; ly: number }[];
  soldDay: { [k: string]: Uint8Array };
  gaSold: { [k: string]: number[] };
};

function buildCircuit(): Circuit {
  const T = buildTrack();
  const G = geoBuilder();
  const seats = [] as SeatT[];
  const sections = [] as SectionT[];
  const stands = [] as Circuit["stands"];
  const R = rng(91);
  const line = (pts: number[], tok: string, w: number, lay = 0) => G.add(pts, tok, 3, lay, -1, w);
  const off = (s: number, d: number, side: number) => {
    const p = tAt(T, s);
    const ox = side * -p[3], oy = side * p[2];
    return [p[0] + ox * d, p[1] + oy * d, ox, oy];
  };

  /* ground */
  G.add(rect(-440, -300, 440, 300, 0), "grass", 0, 0);
  for (let i = 0; i < 7; i++) G.add(rect(-440 + i * 126, -300, -440 + i * 126 + 63, 300, 0), "grass:1.04", 0, 0);
  G.add(circ(62, -42, 70, 0, 48).map((v, i) => (i % 3 === 1 ? -42 + (v + 42) * 0.5 : v)), "sand", 0, 0);
  G.add(circ(62, -42, 64, 0, 48).map((v, i) => (i % 3 === 1 ? -42 + (v + 42) * 0.46 : v)), "water", 0, 0);
  G.add(circ(40, -46, 38, 0, 32).map((v, i) => (i % 3 === 1 ? -46 + (v + 46) * 0.25 : v)), "water:1.12", 0, 0);

  /* gravel traps outside corners */
  {
    let i = 0;
    while (i < T.n) {
      if (Math.abs(T.k[i]) > 0.009) {
        const side = T.k[i] > 0 ? -1 : 1;
        let j = i;
        while (j < T.n && Math.abs(T.k[j]) > 0.007 && Math.sign(T.k[j]) === Math.sign(T.k[i]) && j - i < 90) j++;
        const a = [] as number[], b = [] as number[];
        for (let q = i - 6; q <= j + 6; q += 2) {
          const p = off(q * T.ds, 9, side), o = off(q * T.ds, 26, side);
          a.push(p[0], p[1], 0);
          b.unshift(o[0], o[1], 0);
        }
        G.add(a.concat(b), "gravel", 0, 0);
        i = j + 1;
      } else i++;
    }
  }

  /* pit lane + paddock */
  const sP0 = nearestS(T, -215, -150), sP1 = nearestS(T, 185, -149);
  {
    const ribbon = (sa: number, sb: number, d0: number, d1: number, tok: string, step = 6) => {
      const a = [] as number[], b = [] as number[];
      for (let s = sa; s <= sb + 0.01; s += step) {
        const p = off(s, d0, 1), o = off(s, d1, 1);
        a.push(p[0], p[1], 0);
        b.unshift(o[0], o[1], 0);
      }
      G.add(a.concat(b), tok, 0, 0);
    };
    const span = ((sP1 - sP0) % T.L + T.L) % T.L;
    ribbon(sP0 + 40, sP0 + span - 40, 18, 46, "paddock", 10);
    ribbon(sP0 + 30, sP0 + span - 30, 10, 18, "asphalt", 10);
    const e0 = off(sP0, 7, 1), e1 = off(sP0 + 30, 10, 1), e2 = off(sP0 + 30, 18, 1), e3 = off(sP0 + 6, 7, 1);
    G.add([e0[0], e0[1], 0, e3[0], e3[1], 0, e2[0], e2[1], 0, e1[0], e1[1], 0], "asphalt", 0, 0);
    const x0 = off(sP0 + span - 30, 10, 1), x1 = off(sP0 + span - 30, 18, 1), x2 = off(sP0 + span - 6, 7, 1), x3 = off(sP0 + span, 7, 1);
    G.add([x0[0], x0[1], 0, x1[0], x1[1], 0, x3[0], x3[1], 0, x2[0], x2[1], 0], "asphalt", 0, 0);
    for (let s = sP0 + 46; s < sP0 + span - 46; s += 12) {
      const a = off(s, 18, 1), b = off(s, 13.5, 1);
      line([a[0], a[1], 0, b[0], b[1], 0], "pline:0.6", 0.15);
    }
    const g0 = G.count();
    for (let s = sP0 + 30; s < sP0 + span - 30; s += 20) {
      const a = off(s, 9.2, 1), b = off(Math.min(s + 20, sP0 + span - 30), 9.2, 1);
      const k = G.add(vface(a[0], a[1], b[0], b[1], 0, 1.1), "pitwall:" + shadeOf(-a[2], -a[3]));
      G.group(k, k + 1, k);
    }
    void g0;
  }

  /* track ribbon, kerbs, lines */
  const CH = 24;
  for (let c = 0; c < T.n; c += CH) {
    const a = [] as number[], b = [] as number[], va = [] as number[], vb = [] as number[];
    for (let i = c; i <= Math.min(T.n, c + CH); i++) {
      const s = i * T.ds;
      const p = off(s, 7, 1), q = off(s, 7, -1), vp = off(s, 10, 1), vq = off(s, 10, -1);
      a.push(p[0], p[1], 0);
      b.unshift(q[0], q[1], 0);
      va.push(vp[0], vp[1], 0);
      vb.unshift(vq[0], vq[1], 0);
    }
    G.add(va.concat(vb), "verge", 0, 0);
    G.add(a.concat(b), "asphalt", 0, 0);
  }
  for (let i = 0; i < T.n; i++) {
    if (Math.abs(T.k[i]) < 0.011) continue;
    for (const side of [-1, 1]) {
      const s = i * T.ds;
      const a = off(s, 6.8, side), b = off(s + T.ds, 6.8, side), c = off(s + T.ds, 8.3, side), d = off(s, 8.3, side);
      G.add([a[0], a[1], 0, b[0], b[1], 0, c[0], c[1], 0, d[0], d[1], 0], i % 2 ? "kerbR" : "kerbW", 0, 0);
    }
  }
  for (const side of [-1, 1]) {
    for (let c = 0; c < T.n; c += 80) {
      const pts = [] as number[];
      for (let i = c; i <= Math.min(T.n, c + 80); i++) {
        const p = off(i * T.ds, 6.4, side);
        pts.push(p[0], p[1], 0);
      }
      line(pts, "pline", 0.22);
    }
  }
  for (let r = 0; r < 2; r++)
    for (let q = 0; q < 10; q++) {
      const s = r * 1.2, d0 = -7 + q * 1.4;
      const a = tAt(T, s);
      const nx = -a[3], ny = a[2];
      const x0 = a[0] + nx * d0, y0 = a[1] + ny * d0;
      G.add([x0, y0, 0, x0 + a[2] * 1.2, y0 + a[3] * 1.2, 0, x0 + a[2] * 1.2 + nx * 1.4, y0 + a[3] * 1.2 + ny * 1.4, 0, x0 + nx * 1.4, y0 + ny * 1.4, 0], (q + r) % 2 ? "checkA" : "checkB", 0, 0);
    }
  for (let g = 0; g < 10; g++) {
    const s = -10 - g * 8;
    const side = g % 2 ? 1 : -1;
    const a = off(s, 1.2, side), b = off(s, 5, side);
    line([a[0], a[1], 0, b[0], b[1], 0], "pline", 0.25);
  }

  /* trees */
  for (let i = 0; i < 260; i++) {
    const x = -420 + R() * 840, y = -280 + R() * 560;
    if (distToTrack(T, x, y) < 60) continue;
    if (((x - 62) / 80) ** 2 + ((y + 42) / 44) ** 2 < 1) continue;
    const r = 4 + R() * 5;
    G.add(circ(x + 2, y - 2, r, 0, 8), "shadow", 0, 0);
    G.add(circ(x, y, r, 0, 8), "tree:" + (0.85 + R() * 0.3).toFixed(2), 0, 0);
  }

  /* GA zones */
  const ga = [] as { pts: number[]; lx: number; ly: number }[];
  for (const z of GA) {
    const sc = nearestS(T, z.at[0], z.at[1]);
    const a = [] as number[], b = [] as number[];
    for (let s = sc - z.L / 2; s <= sc + z.L / 2 + 0.01; s += z.L / 24) {
      const p = off(s, z.d0, z.side), o = off(s, z.d1, z.side);
      a.push(p[0], p[1], 0);
      b.unshift(o[0], o[1], 0);
    }
    const pts = a.concat(b);
    G.add(pts, "ga", 0, 0);
    for (let i = 0; i < 380; i++) {
      const s = sc + (R() - 0.5) * z.L * 0.92, d = z.d0 + 2 + R() * (z.d1 - z.d0 - 4);
      const p = off(s, d, z.side);
      const w = 0.7;
      G.add(rect(p[0] - w, p[1] - w, p[0] + w, p[1] + w, 0), "crowd" + (i % 5), 0, 0);
    }
    const c = off(sc, (z.d0 + z.d1) / 2, z.side);
    ga.push({ pts, lx: c[0], ly: c[1] });
    const fence = [] as number[];
    for (let s = sc - z.L / 2; s <= sc + z.L / 2 + 0.01; s += z.L / 12) {
      const p = off(s, z.d0 - 1, z.side);
      fence.push(p[0], p[1], 1.4);
    }
    line(fence, "fence", 0.12, 1);
  }

  /* grandstands */
  STANDS.forEach((D, si) => {
    const sc = nearestS(T, D.at[0], D.at[1]);
    const s0 = sc - D.L / 2;
    let side = D.side ?? 0;
    if (!side) {
      let kk = 0;
      for (let s = s0; s < s0 + D.L; s += 5) kk += T.k[Math.floor((((s % T.L) + T.L) % T.L) / T.ds)];
      side = kk > 0 ? -1 : 1;
    }
    const nB = Math.max(1, Math.round(D.L / 32));
    const st = { name: D.name, lx: 0, ly: 0, lz: 0, ox: 0, oy: 0, sections: [] as number[], total: 0 };
    for (let b = 0; b < nB; b++) {
      const bs0 = s0 + (b * D.L) / nB, bs1 = s0 + ((b + 1) * D.L) / nB;
      const secIdx = sections.length;
      const mid = off((bs0 + bs1) / 2, D.d0, side);
      const S: SectionT = { id: `${D.short}-${String.fromCharCode(65 + b)}`, stand: si, tier: si, lx: 0, ly: 0, lz: 0, ox: mid[2], oy: mid[3], start: seats.length, end: 0, rows: [], q: si * 10 + Math.abs(b - (nB - 1) / 2) * 1.5 };
      for (let k = 0; k < D.rows; k++) {
        const d = D.d0 + k * D.rd;
        const z = D.z0 + k * D.rise;
        // offset polyline for this row of the block
        const poly = [] as number[][];
        for (let s = bs0; s <= bs1 + 1e-6; s += 0.5) poly.push(off(s, d, side).concat([s]));
        const cl = [0];
        for (let i = 1; i < poly.length; i++) cl.push(cl[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
        const Lb = cl[cl.length - 1];
        const cnt = Math.max(0, Math.floor((Lb - 1.4) / 1.0) + 1);
        const first = Lb / 2 - ((cnt - 1) * 1.0) / 2;
        const rowSeats = [] as { s: SeatT; u: number }[];
        let pi = 0;
        for (let j = 0; j < cnt; j++) {
          const a = first + j;
          while (pi < cl.length - 2 && cl[pi + 1] < a) pi++;
          const f = (a - cl[pi]) / (cl[pi + 1] - cl[pi] || 1);
          const P = poly[pi], Q = poly[pi + 1];
          const ox = P[2] + (Q[2] - P[2]) * f, oy = P[3] + (Q[3] - P[3]) * f, ol = Math.hypot(ox, oy) || 1;
          rowSeats.push({ s: { x: P[0] + (Q[0] - P[0]) * f, y: P[1] + (Q[1] - P[1]) * f, z, ox: ox / ol, oy: oy / ol, sec: secIdx, row: String.fromCharCode(65 + k), ri: k, num: j + 1, tier: si, price: D.price, front: k < 2 }, u: P[4] + (Q[4] - P[4]) * f });
        }
        const rowStart = seats.length;
        const nCh = Math.max(1, Math.ceil((bs1 - bs0) / 4));
        let q2 = 0;
        for (let q = 0; q < nCh; q++) {
          const ca = bs0 + ((bs1 - bs0) * q) / nCh - 0.05, cb = bs0 + ((bs1 - bs0) * (q + 1)) / nCh + 0.05;
          const g0 = G.count();
          const i0 = off(ca, d - D.rd / 2, side), i1 = off(cb, d - D.rd / 2, side), o0 = off(ca, d + D.rd / 2, side), o1 = off(cb, d + D.rd / 2, side);
          const nx = (i0[2] + i1[2]) / 2, ny = (i0[3] + i1[3]) / 2;
          if (k === D.rows - 1) G.add(vface(o0[0], o0[1], o1[0], o1[1], D.pit ? 0 : z, z + 1.4), (D.pit ? "building" : "wall") + ":" + shadeOf(nx, ny));
          G.add(vface(i0[0], i0[1], i1[0], i1[1], k === 0 ? D.frontZ : z - D.rise, z), (k === 0 ? (D.pit ? "building" : "wall") : "riser") + ":" + shadeOf(-nx, -ny));
          const tr = G.add([i0[0], i0[1], z, i1[0], i1[1], z, o1[0], o1[1], z, o0[0], o0[1], z], "tread:" + (k % 2 ? "0.94" : "1"));
          if (k === 0 && D.pit) {
            const f0 = off(ca + 0.6, d - D.rd / 2 - 0.06, side), f1 = off(cb - 0.6, d - D.rd / 2 - 0.06, side);
            G.add(vface(f0[0], f0[1], f1[0], f1[1], 0.3, 4.6), q % 3 === 1 ? "garageLit" : "garage");
            line([i0[0] - nx * 0.05, i0[1] - ny * 0.05, z - 1.2, i1[0] - nx * 0.05, i1[1] - ny * 0.05, z - 1.2], "led", 0.5, 1);
          }
          if (k === 0 && !D.pit) {
            const f0 = off(ca, D.d0 - 3, side), f1 = off(cb, D.d0 - 3, side);
            line([f0[0], f0[1], 3.6, f1[0], f1[1], 3.6], "fence", 0.12, 1);
          }
          while (q2 < rowSeats.length && rowSeats[q2].u < cb - 0.05) {
            addSeat(G, seats, rowSeats[q2].s);
            q2++;
          }
          G.group(g0, G.count(), tr);
          if (D.roof && k === D.rows - 1) {
            const r0 = off(ca, D.d0 - 1.5, side), r1 = off(cb, D.d0 - 1.5, side);
            const rg = G.add([r0[0], r0[1], z + 4, r1[0], r1[1], z + 4, o1[0], o1[1], z + 4.6, o0[0], o0[1], z + 4.6], "roof");
            if (q % 3 === 0) line([o0[0], o0[1], z, o0[0], o0[1], z + 4.6], "post", 0.25, 1);
            G.group(rg, G.count(), rg);
          }
        }
        while (q2 < rowSeats.length) addSeat(G, seats, rowSeats[q2++].s);
        S.rows.push([rowStart, seats.length]);
      }
      S.end = seats.length;
      const lp = off((bs0 + bs1) / 2, D.d0 + (D.rows * D.rd) / 2, side);
      S.lx = lp[0];
      S.ly = lp[1];
      S.lz = D.z0 + (D.rows * D.rise) / 2;
      st.sections.push(secIdx);
      st.total += S.end - S.start;
      sections.push(S);
    }
    const c = off(sc, D.d0 + (D.rows * D.rd) / 2, side);
    st.lx = c[0];
    st.ly = c[1];
    st.lz = D.z0 + D.rows * D.rise + 3;
    st.ox = c[2];
    st.oy = c[3];
    stands.push(st);
  });

  /* big screen facing the main straight */
  {
    const a = off(nearestS(T, -150, -150), 50, 1), b = off(nearestS(T, -120, -150), 50, 1);
    const g0 = G.count();
    const k = G.add(vface(a[0], a[1], b[0], b[1], 6, 17), "screenIn");
    G.add(vface(a[0] - a[2] * 0.1, a[1] - a[3] * 0.1, b[0] - b[2] * 0.1, b[1] - b[3] * 0.1, 7, 16), "screen");
    line([a[0], a[1], 0, a[0], a[1], 6], "post", 0.6, 1);
    line([b[0], b[1], 0, b[0], b[1], 6], "post", 0.6, 1);
    G.group(g0, G.count(), k);
  }

  const geo = G.done();
  const soldDay: { [k: string]: Uint8Array } = {};
  ["fri", "sat", "sun"].forEach((day, di) => {
    const sold = new Uint8Array(seats.length);
    const r = rng(hashStr("sold-" + day));
    for (const S of sections)
      for (const [a, b] of S.rows) {
        let i = a;
        const p = [0.12, 0.3, 0.46][di] + (S.stand <= 1 ? 0.1 : 0) + r() * 0.1;
        while (i < b) {
          if (r() < p) {
            const len = 1 + Math.floor(r() * 6);
            for (let j = 0; j < len && i < b; j++) sold[i++] = 1;
          } else i += 1 + Math.floor(r() * 3);
        }
      }
    soldDay[day] = sold;
  });
  const gaSold = { fri: GA.map((g) => Math.round(g.cap * 0.22)), sat: GA.map((g) => Math.round(g.cap * 0.48)), sun: GA.map((g) => Math.round(g.cap * 0.71)), wknd: GA.map((g) => Math.round(g.cap * 0.71)) } as { [k: string]: number[] };
  return { geo, seats, sections, stands, ga, track: T, sold: new Uint8Array(seats.length), sel: new Uint8Array(seats.length), soldDay, gaSold };
}

function refreshSold(C: Circuit, day: string) {
  if (day === "wknd") {
    const a = C.soldDay.fri, b = C.soldDay.sat, c = C.soldDay.sun;
    for (let i = 0; i < C.sold.length; i++) C.sold[i] = a[i] | b[i] | c[i];
  } else C.sold.set(C.soldDay[day]);
}

/* ── cars ──────────────────────────────────────────────────────────────── */

const TEAMS = [
  { code: "ADR", team: "Volta", color: "#ff3b3b" },
  { code: "BLK", team: "Apex", color: "#3b82f6" },
  { code: "CRU", team: "Corsa", color: "#ff8a1f" },
  { code: "DSA", team: "Verde", color: "#22c55e" },
  { code: "EKO", team: "Sol", color: "#facc15" },
  { code: "FYN", team: "Nova", color: "#a855f7" },
  { code: "GRV", team: "Rosa", color: "#ec4899" },
  { code: "HOL", team: "Aqua", color: "#06b6d4" },
  { code: "IVO", team: "Argent", color: "#e5e7eb" },
  { code: "JAX", team: "Onyx", color: "#64748b" },
];
type Car = { dist: number; mult: number; lane: number; color: string; code: string; team: string };

function drawCars(ctx: CanvasRenderingContext2D, cam: Cam, cars: Car[], T: Track, W: number, H: number, hiCar: number, near = 0.6) {
  const { C, r, u, f, F, cx, cy } = cam;
  const proj = (x: number, y: number, z: number) => {
    const dx = x - C[0], dy = y - C[1], dz = z - C[2];
    const zz = dx * f[0] + dy * f[1] + dz * f[2];
    if (zz < near) return null;
    return [cx + ((dx * r[0] + dy * r[1] + dz * r[2]) * F) / zz, cy - ((dx * u[0] + dy * u[1] + dz * u[2]) * F) / zz, zz];
  };
  const order = cars.map((c, i) => i);
  const pos = cars.map((c) => {
    const p = tAt(T, c.dist);
    const nx = -p[3], ny = p[2];
    return [p[0] + nx * c.lane, p[1] + ny * c.lane, p[2], p[3]];
  });
  const dep = pos.map((p) => (p[0] - C[0]) * f[0] + (p[1] - C[1]) * f[1] - C[2] * f[2]);
  order.sort((a, b) => dep[b] - dep[a]);
  for (const i of order) {
    const p = pos[i];
    const a = proj(p[0] - p[2] * 2.7, p[1] - p[3] * 2.7, 0.45), b = proj(p[0] + p[2] * 2.7, p[1] + p[3] * 2.7, 0.45);
    if (!a || !b) continue;
    let dx = b[0] - a[0], dy = b[1] - a[1];
    let len = Math.hypot(dx, dy);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (mx < -30 || my < -30 || mx > W + 30 || my > H + 30) continue;
    const pxPerM = F / ((a[2] + b[2]) / 2);
    if (len < 0.01) {
      dx = 1;
      dy = 0;
      len = 1;
    }
    const L = Math.max(7, len), Wd = Math.max(3.2, pxPerM * 2);
    const ux = dx / len, uy = dy / len;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.atan2(uy, ux));
    if (L < 16) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = cars[i].color;
      ctx.beginPath();
      ctx.arc(0, 0, L * 0.75, 0, 2 * PI);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    const h = Math.min(Wd, L * 0.5);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-L / 2 + 1, -h / 2 + 1.5, L, h);
    ctx.fillStyle = "#111318";
    ctx.fillRect(-L * 0.36, -h / 2 - h * 0.12, L * 0.18, h * 1.24);
    ctx.fillRect(L * 0.2, -h / 2 - h * 0.1, L * 0.16, h * 1.2);
    ctx.fillStyle = cars[i].color;
    ctx.beginPath();
    ctx.moveTo(-L / 2, -h * 0.32);
    ctx.lineTo(L * 0.18, -h * 0.26);
    ctx.lineTo(L / 2, -h * 0.08);
    ctx.lineTo(L / 2, h * 0.08);
    ctx.lineTo(L * 0.18, h * 0.26);
    ctx.lineTo(-L / 2, h * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f5f5f7";
    ctx.fillRect(L * 0.44, -h * 0.55, L * 0.07, h * 1.1);
    ctx.fillRect(-L / 2, -h * 0.5, L * 0.08, h);
    ctx.fillStyle = "#0b0c10";
    ctx.beginPath();
    ctx.arc(-L * 0.02, 0, h * 0.16, 0, 2 * PI);
    ctx.fill();
    if (i === hiCar) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, L * 0.85, 0, 2 * PI);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/* ── palettes ──────────────────────────────────────────────────────────── */

type Pal = { [k: string]: string };
const PAL_DARK: Pal = {
  bg0: "#05070a", bg1: "#0c1117", grass: "#0f2a1a", verge: "#14331f", asphalt: "#24272e", gravel: "#3a3426", sand: "#2c2a22", water: "#0c2236", tree: "#123522", shadow: "rgba(0,0,0,0.35)",
  paddock: "#1b1e25", pitwall: "#c9ccd4", kerbR: "#d6363f", kerbW: "#e9e9ee", pline: "rgba(255,255,255,0.85)", checkA: "#f2f2f4", checkB: "#121317",
  tread: "#272a34", riser: "#1b1d25", wall: "#15171d", building: "#262a33", garage: "#14161c", garageLit: "#3a3570", led: "#7c6cff", roof: "rgba(200,210,230,0.10)", post: "#8b93a3", fence: "rgba(200,210,225,0.55)",
  ga: "#17402a", crowd0: "#e85d75", crowd1: "#5b8def", crowd2: "#f2c14e", crowd3: "#e7e7ea", crowd4: "#a78bfa", screen: "#5b4bff", screenIn: "#111427",
  sold: "#30333c", soldB: "#272a32", sel: "#ffffff", selB: "#d9d9e3", dim: "#3a3d48", dimB: "#30333c", label: "rgba(255,255,255,0.8)", labelBg: "rgba(10,11,16,0.74)",
};
const PAL_LIGHT: Pal = {
  bg0: "#dfe7ee", bg1: "#f5f8fb", grass: "#7dbb72", verge: "#8dc883", asphalt: "#5d636e", gravel: "#d9c9a3", sand: "#e8dcb9", water: "#5fa3d6", tree: "#3f8a4a", shadow: "rgba(0,0,0,0.16)",
  paddock: "#c3c8d0", pitwall: "#ffffff", kerbR: "#e0404a", kerbW: "#ffffff", pline: "rgba(255,255,255,0.95)", checkA: "#ffffff", checkB: "#1a1b20",
  tread: "#e6e9ef", riser: "#c9ced8", wall: "#bcc3ce", building: "#e9ecf1", garage: "#2a2d36", garageLit: "#6d5dfc", led: "#6d5dfc", roof: "rgba(255,255,255,0.35)", post: "#8d96a6", fence: "rgba(60,70,90,0.45)",
  ga: "#93cc87", crowd0: "#e85d75", crowd1: "#3b6fd8", crowd2: "#e0a92b", crowd3: "#ffffff", crowd4: "#8b5cf6", screen: "#6d5dfc", screenIn: "#1e1856",
  sold: "#c3c8d1", soldB: "#b2b8c3", sel: "#111318", selB: "#2a2d36", dim: "#cfd3db", dimB: "#c1c6cf", label: "rgba(17,19,24,0.82)", labelBg: "rgba(255,255,255,0.85)",
};

/* ══════════════════════════════════════════════════════════════════════════ */

export type RaceOrder = {
  day: string;
  items: { kind: "seat" | "ga"; label: string; detail: string; price: number; qty: number }[];
  subtotal: number;
  fees: number;
  total: number;
};

export type RaceCircuitTicketsProps = {
  eventName?: string;
  circuitName?: string;
  dates?: string;
  currency?: string;
  maxTickets?: number;
  holdMinutes?: number;
  feeRate?: number;
  liveSales?: boolean;
  onCheckout?: (order: RaceOrder) => void;
  className?: string;
  style?: React.CSSProperties;
};

export function RaceCircuitTickets({
  eventName = "Meridian Bay Grand Prix",
  circuitName = "Meridian Bay Circuit",
  dates = "Dec 5 – 7",
  currency = "$",
  maxTickets = 8,
  holdMinutes = 10,
  feeRate = 0.1,
  liveSales = true,
  onCheckout,
  className,
  style,
}: RaceCircuitTicketsProps) {
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const wrapRef = React.useRef(null as HTMLDivElement | null);
  const cvRef = React.useRef(null as HTMLCanvasElement | null);
  const pvRef = React.useRef(null as HTMLCanvasElement | null);

  const cRef = React.useRef(null as Circuit | null);
  if (!cRef.current) {
    cRef.current = buildCircuit();
    refreshSold(cRef.current, "sun");
  }
  const V = cRef.current;
  const T = V.track;

  const [day, setDayState] = React.useState("sun");
  const dayRef = React.useRef("sun");
  const mult = DAYS.find((d) => d.id === day)!.mult;
  const priceOf = (base: number) => Math.round(base * mult);

  const [sel, setSel] = React.useState([] as number[]);
  const [gaCart, setGaCart] = React.useState([0, 0] as number[]);
  const [ver, setVer] = React.useState(0);
  const [mask, setMask] = React.useState(0);
  const [qty, setQty] = React.useState(2);
  const [hover, setHover] = React.useState({ seat: -1, sec: -1, ga: -1, x: 0, y: 0 });
  const [dark, setDark] = React.useState(true);
  const [holdEnd, setHoldEnd] = React.useState(0);
  const [now, setNow] = React.useState(Date.now());
  const [toast, setToast] = React.useState(null as null | { text: string; tone: string; id: number });
  const [done, setDone] = React.useState(null as null | RaceOrder);
  const [board, setBoard] = React.useState({ lap: 23, rows: [] as { i: number; gap: string }[] });
  const [follow, setFollow] = React.useState(-1);
  const [topView, setTopView] = React.useState(false);
  const [carsOn, setCarsOn] = React.useState(true);

  const size = React.useRef({ W: 800, H: 600, dpr: 1, F: 900 });
  const cam = React.useRef({ T: [0, 0, 0], yaw: 0.2, pitch: 0.9, D: 700 } as CamState);
  const tween = React.useRef(null as null | { from: CamState; to: CamState; t0: number; dur: number });
  const dirty = React.useRef(true);
  const hoverRef = React.useRef({ seat: -1, sec: -1, ga: -1 });
  const maskRef = React.useRef(0);
  maskRef.current = mask;
  const flashes = React.useRef([] as { seat: number; t: number }[]);
  const hitRef = React.useRef({ x: new Float32Array(V.seats.length), y: new Float32Array(V.seats.length), s: new Float32Array(V.seats.length) } as Hit);
  const bufRef = React.useRef(null as Buf | null);
  const pvBufRef = React.useRef(null as Buf | null);
  const cacheRef = React.useRef(null as HTMLCanvasElement | null);
  const pvCacheRef = React.useRef(null as null | { c: HTMLCanvasElement; cam: Cam; W: number; H: number; dpr: number });
  const interacted = React.useRef(false);
  const followRef = React.useRef(-1);
  followRef.current = follow;
  const carsOnRef = React.useRef(true);
  carsOnRef.current = carsOn;
  const cars = React.useRef(
    TEAMS.map((t, i) => ({ dist: T.L * 3 - i * 70 - Math.random() * 20, mult: 0.965 + (9 - i) * 0.0035 + Math.random() * 0.004, lane: (i % 3) - 1, color: t.color, code: t.code, team: t.team }) as Car)
  );

  const say = React.useCallback((text: string, tone = "info") => setToast({ text, tone, id: Date.now() }), []);
  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  React.useEffect(() => {
    const check = () => {
      const el = rootRef.current;
      setDark(!!(document.documentElement.classList.contains("dark") || (el && el.closest(".dark"))));
    };
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  const pal = dark ? PAL_DARK : PAL_LIGHT;
  const paint = React.useMemo(
    () =>
      ({
        c: STAND_COLORS.slice(),
        b: STAND_COLORS.map((h) => mixHex(h, "#000000", 0.32)),
        hi: STAND_COLORS.map((h) => mixHex(h, "#ffffff", 0.45)),
        hib: STAND_COLORS.map((h) => mixHex(h, "#ffffff", 0.15)),
      }) as SeatPaint,
    []
  );
  const colFn = React.useMemo(() => makeColorFn(pal), [pal]);
  const drawCtx = React.useRef({ pal, paint, colFn });
  drawCtx.current = { pal, paint, colFn };
  React.useEffect(() => {
    dirty.current = true;
    pvCacheRef.current = null;
  }, [dark, mask, sel, ver, day]);

  const fitCam = React.useCallback((): CamState => {
    const { W, H, F } = size.current;
    const D = (385 * F) / Math.min(W * 0.5, H * 0.66);
    return { T: [0, -8, 0], yaw: 0.18, pitch: 0.92, D };
  }, []);
  const flyTo = React.useCallback((to: CamState, dur = 900) => {
    const from = { ...cam.current, T: cam.current.T.slice() };
    let dy = to.yaw - from.yaw;
    dy = ((((dy + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
    tween.current = { from, to: { ...to, yaw: from.yaw + dy }, t0: performance.now(), dur };
  }, []);

  React.useEffect(() => {
    const el = wrapRef.current, cv = cvRef.current;
    if (!el || !cv) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.max(200, r.width), H = Math.max(200, r.height);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      const cache = cacheRef.current || (cacheRef.current = document.createElement("canvas"));
      cache.width = cv.width;
      cache.height = cv.height;
      size.current = { W, H, dpr, F: Math.min(W, H) * 1.25 };
      if (!interacted.current) cam.current = fitCam();
      dirty.current = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitCam]);

  /* ── frame ── */
  const frameFn = React.useCallback((t: number, dt: number) => {
    const cv = cvRef.current, cache = cacheRef.current;
    if (!cv || !cache) return;
    const { W, H, dpr, F } = size.current;
    const { pal: P, paint: PT, colFn: CF } = drawCtx.current;
    const carsArr = cars.current;
    if (carsOnRef.current) {
      for (const c of carsArr) {
        const i = Math.floor(((((c.dist % T.L) + T.L) % T.L) / T.ds)) % T.n;
        c.dist += T.v[i] * c.mult * dt;
        const want = (Math.sign(T.k[(i + 6) % T.n]) || 1) * -2.6 * Math.min(1, Math.abs(T.k[(i + 6) % T.n]) * 60);
        c.lane += (want + ((c.mult * 1000) % 3) - 1 - c.lane) * Math.min(1, dt * 1.6);
      }
    }
    const fi = followRef.current;
    if (fi >= 0) {
      const p = tAt(T, carsArr[fi].dist);
      const want = Math.atan2(-p[2], p[3]);
      let dy = want - cam.current.yaw;
      dy = ((((dy + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
      cam.current = { T: [p[0], p[1], 1], yaw: cam.current.yaw + dy * Math.min(1, dt * 3), pitch: Math.max(0.28, Math.min(0.6, cam.current.pitch)), D: Math.min(90, Math.max(28, cam.current.D)) };
      dirty.current = true;
    }
    const c = orbitCam(cam.current, F, W, H);
    if (dirty.current) {
      dirty.current = false;
      const ctx = cache.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75);
      bg.addColorStop(0, P.bg1);
      bg.addColorStop(1, P.bg0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const buf = bufRef.current || (bufRef.current = makeBuf(V.geo));
      renderScene(ctx, W, H, c, V, buf, { col: CF, pal: P, paint: PT, hoverSeat: hoverRef.current.seat, hoverSec: hoverRef.current.sec, mask: maskRef.current, hit: hitRef.current, skip: -1, near: 0.5 });
    }
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(cache, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hit = hitRef.current;
    const proj = (x: number, y: number, z: number) => {
      const dx = x - c.C[0], dy = y - c.C[1], dz = z - c.C[2];
      const zz = dx * c.f[0] + dy * c.f[1] + dz * c.f[2];
      if (zz < 1) return null;
      return [c.cx + ((dx * c.r[0] + dy * c.r[1] + dz * c.r[2]) * F) / zz, c.cy - ((dx * c.u[0] + dy * c.u[1] + dz * c.u[2]) * F) / zz];
    };
    const seatPx = (0.72 * F) / cam.current.D;
    const pill = (txt: string, x: number, y: number, on: boolean, accent?: string) => {
      ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif";
      const w = ctx.measureText(txt).width + (accent ? 18 : 10);
      ctx.fillStyle = on ? "#ffffff" : P.labelBg;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - 8, w, 16, 5);
      ctx.fill();
      if (accent) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(x - w / 2 + 8, y, 3, 0, 2 * PI);
        ctx.fill();
      }
      ctx.fillStyle = on ? "#111" : P.label;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, x + (accent ? 4 : 0), y + 0.5);
    };
    if (fi < 0 && seatPx < 2.2) {
      for (const cn of T.corners) {
        const p = proj(cn.x, cn.y, 0);
        if (!p) continue;
        ctx.globalAlpha = 0.85;
        ctx.font = "700 9.5px ui-monospace, SFMono-Regular, monospace";
        ctx.fillStyle = P.label;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("T" + cn.n, p[0], p[1]);
        ctx.globalAlpha = 1;
      }
      V.stands.forEach((st, i) => {
        const p = proj(st.lx, st.ly, st.lz + 6);
        if (p) pill(STANDS[i].name, p[0], p[1], V.sections[hoverRef.current.sec]?.stand === i, STAND_COLORS[i]);
      });
      V.ga.forEach((g, i) => {
        const p = proj(g.lx, g.ly, 2);
        if (p) pill("GA · " + GA[i].name, p[0], p[1], hoverRef.current.ga === i, "#34d399");
      });
    } else if (fi < 0 && seatPx < 7) {
      V.sections.forEach((S, i) => {
        const p = proj(S.lx, S.ly, S.lz + 1.5);
        if (p) pill(S.id, p[0], p[1], hoverRef.current.sec === i);
      });
    }
    let n = 0;
    for (let i = 0; i < V.seats.length; i++) {
      if (!V.sel[i]) continue;
      n++;
      const s = hit.s[i];
      if (!s) continue;
      const x = hit.x[i], y = hit.y[i];
      const rr = Math.max(3.5, s * 0.55);
      ctx.lineWidth = 2;
      ctx.strokeStyle = STAND_COLORS[V.seats[i].tier];
      ctx.beginPath();
      ctx.arc(x, y, rr + 2, 0, 2 * PI);
      ctx.stroke();
      if (s < 9) {
        const py = y - 16;
        ctx.strokeStyle = P.sel;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y - rr - 2);
        ctx.lineTo(x, py + 6);
        ctx.stroke();
        ctx.fillStyle = P.sel;
        ctx.beginPath();
        ctx.arc(x, py, 7, 0, 2 * PI);
        ctx.fill();
        ctx.fillStyle = P.bg0;
        ctx.font = "700 9px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(n), x, py + 0.5);
      }
    }
    const hs = hoverRef.current.seat;
    if (hs >= 0 && hit.s[hs]) {
      ctx.strokeStyle = P.sel;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hit.x[hs], hit.y[hs], Math.max(5, hit.s[hs] * 0.7), 0, 2 * PI);
      ctx.stroke();
    }
    flashes.current = flashes.current.filter((f) => t - f.t < 1400);
    for (const fl of flashes.current) {
      const s = hit.s[fl.seat];
      if (!s) continue;
      const p = (t - fl.t) / 1400;
      ctx.strokeStyle = `rgba(244,63,94,${(1 - p).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hit.x[fl.seat], hit.y[fl.seat], 3 + p * 18, 0, 2 * PI);
      ctx.stroke();
    }
    const hg = hoverRef.current.ga;
    if (hg >= 0) {
      const pts = V.ga[hg].pts;
      ctx.beginPath();
      let ok = true;
      for (let k = 0; k < pts.length; k += 3) {
        const p = proj(pts[k], pts[k + 1], 0.2);
        if (!p) {
          ok = false;
          break;
        }
        if (k) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
      }
      if (ok) {
        ctx.closePath();
        ctx.fillStyle = "rgba(52,211,153,0.18)";
        ctx.fill();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    if (carsOnRef.current) drawCars(ctx, c, carsArr, T, W, H, fi);

    /* preview window */
    const pv = pvCacheRef.current;
    const pcv = pvRef.current;
    if (pv && pcv && carsOnRef.current) {
      const pctx = pcv.getContext("2d");
      if (pctx) {
        pctx.setTransform(1, 0, 0, 1, 0, 0);
        pctx.drawImage(pv.c, 0, 0);
        pctx.setTransform(pv.dpr, 0, 0, pv.dpr, 0, 0);
        drawCars(pctx, pv.cam, carsArr, T, pv.W, pv.H, -1, 1.5);
      }
    }
  }, [T, V]);

  React.useEffect(() => {
    let raf = 0, vis = true, last = performance.now(), acc = 0;
    const io = new IntersectionObserver((es) => {
      vis = es[0].isIntersecting;
      if (vis) dirty.current = true;
    });
    if (wrapRef.current) io.observe(wrapRef.current);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!vis) return;
      const tw = tween.current;
      if (tw) {
        const p = Math.min(1, (t - tw.t0) / tw.dur);
        const e = easeInOut(p);
        const L = (a: number, b: number) => a + (b - a) * e;
        cam.current = { T: [0, 1, 2].map((i) => L(tw.from.T[i], tw.to.T[i])), yaw: L(tw.from.yaw, tw.to.yaw), pitch: L(tw.from.pitch, tw.to.pitch), D: L(tw.from.D, tw.to.D) };
        if (p >= 1) tween.current = null;
        dirty.current = true;
      }
      frameFn(t, dt);
      acc += dt;
      if (acc > 0.5) {
        acc = 0;
        const arr = cars.current;
        const ord = arr.map((c, i) => i).sort((a, b) => arr[b].dist - arr[a].dist);
        const lead = arr[ord[0]].dist;
        setBoard({ lap: 23 + (Math.floor(lead / T.L) % 35), rows: ord.map((i, p) => ({ i, gap: p === 0 ? "Leader" : "+" + ((lead - arr[i].dist) / 62).toFixed(3) })) });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [frameFn, T]);

  /* selection */
  const applySel = React.useCallback((next: number[]) => {
    const v = cRef.current!;
    v.sel.fill(0);
    next.forEach((i) => (v.sel[i] = 1));
    setSel(next);
  }, []);
  const ticketCount = sel.length + gaCart[0] + gaCart[1];
  const toggleSeat = (i: number) => {
    if (V.sold[i]) {
      say("That seat is already taken", "warn");
      return;
    }
    if (V.sel[i]) applySel(sel.filter((x) => x !== i));
    else if (ticketCount >= maxTickets) say(`Up to ${maxTickets} tickets per order`, "warn");
    else applySel(sel.concat(i));
  };
  const addGA = (z: number, n: number) => {
    const left = GA[z].cap - V.gaSold[day][z] - gaCart[z];
    const k = Math.min(n, maxTickets - ticketCount, left);
    if (k <= 0) {
      say(left <= 0 ? "Sold out" : `Up to ${maxTickets} tickets per order`, "warn");
      return;
    }
    setGaCart((g) => g.map((v, i) => (i === z ? v + k : v)));
    say(`Added ${k} × GA · ${GA[z].name}`, "good");
  };
  const focusSection = (si: number) => {
    const S = V.sections[si];
    const { F } = size.current;
    interacted.current = true;
    setFollow(-1);
    flyTo({ T: [S.lx - S.ox * 6, S.ly - S.oy * 6, S.lz * 0.4], yaw: Math.atan2(-S.ox, S.oy), pitch: 0.55, D: Math.max(16, (0.72 * F) / 10.5) });
  };
  const focusStand = (i: number) => {
    const st = V.stands[i];
    interacted.current = true;
    setFollow(-1);
    flyTo({ T: [st.lx - st.ox * 14, st.ly - st.oy * 14, 2], yaw: Math.atan2(-st.ox, st.oy), pitch: 0.62, D: 150 });
  };

  React.useEffect(() => {
    if (!ticketCount) {
      setHoldEnd(0);
      return;
    }
    setHoldEnd((h) => h || Date.now() + holdMinutes * 60000);
  }, [ticketCount, holdMinutes]);
  React.useEffect(() => {
    if (!holdEnd) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [holdEnd]);
  React.useEffect(() => {
    if (holdEnd && now >= holdEnd) {
      applySel([]);
      setGaCart([0, 0]);
      say("Your hold expired — tickets were released", "warn");
    }
  }, [now, holdEnd, applySel, say]);

  React.useEffect(() => {
    if (!liveSales) return;
    let alive = true;
    let to = 0 as any;
    const run = () => {
      if (!alive) return;
      const v = cRef.current!;
      const R = Math.random;
      const S = v.sections[Math.floor(R() * v.sections.length)];
      const row = S.rows[Math.floor(R() * S.rows.length)];
      const d = dayRef.current;
      if (row && row[1] > row[0]) {
        const len = 1 + Math.floor(R() * 4);
        let i = row[0] + Math.floor(R() * (row[1] - row[0]));
        let got = 0;
        while (i < row[1] && got < len && !v.sold[i] && !v.sel[i]) {
          (d === "wknd" ? ["fri", "sat", "sun"] : [d]).forEach((dd) => (v.soldDay[dd][i] = 1));
          v.sold[i] = 1;
          flashes.current.push({ seat: i, t: performance.now() });
          i++;
          got++;
        }
        v.gaSold[d] = v.gaSold[d].map((x, z) => Math.min(GA[z].cap, x + Math.floor(R() * 4)));
        if (got) setVer((x) => x + 1);
      }
      to = setTimeout(run, 1500 + R() * 2500);
    };
    to = setTimeout(run, 2400);
    return () => {
      alive = false;
      clearTimeout(to);
    };
  }, [liveSales]);

  const setDay = (d: string) => {
    if (d === day) return;
    dayRef.current = d;
    refreshSold(V, d);
    applySel([]);
    setGaCart([0, 0]);
    setDayState(d);
    setVer((x) => x + 1);
    if (ticketCount) say("Day changed — cart cleared", "info");
  };

  /* pointer */
  const ptrs = React.useRef({} as { [id: string]: { x: number; y: number } });
  const nPtr = () => Object.keys(ptrs.current).length;
  const ptrVals = () => Object.values(ptrs.current);
  const drag = React.useRef({ moved: 0, pan: false, lastPinch: 0 });

  const camNow = () => {
    const { W, H, F } = size.current;
    return orbitCam(cam.current, F, W, H);
  };
  const hitAt = (x: number, y: number) => {
    const h = hitRef.current;
    let best = -1, bd = Infinity;
    for (let i = 0; i < V.seats.length; i++) {
      const s = h.s[i];
      if (!s) continue;
      const dx = h.x[i] - x, dy = h.y[i] - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bd) {
        bd = d2;
        best = i;
      }
    }
    if (best >= 0) {
      const s = h.s[best];
      if (s >= 5.5 && bd <= Math.max(s * 0.8, 5) ** 2) return { seat: best, sec: -1, ga: -1, size: s };
      if (s < 5.5 && bd <= 14 * 14) return { seat: -1, sec: V.seats[best].sec, ga: -1, size: s };
    }
    const c = camNow();
    const { F } = size.current;
    for (let z = 0; z < V.ga.length; z++) {
      const pts = V.ga[z].pts;
      const sp = [] as number[][];
      for (let k = 0; k < pts.length; k += 3) {
        const dx = pts[k] - c.C[0], dy = pts[k + 1] - c.C[1], dz = -c.C[2];
        const zz = dx * c.f[0] + dy * c.f[1] + dz * c.f[2];
        if (zz < 1) break;
        sp.push([c.cx + ((dx * c.r[0] + dy * c.r[1] + dz * c.r[2]) * F) / zz, c.cy - ((dx * c.u[0] + dy * c.u[1] + dz * c.u[2]) * F) / zz]);
      }
      if (sp.length * 3 !== pts.length) continue;
      let inside = false;
      for (let i = 0, j = sp.length - 1; i < sp.length; j = i++) {
        if (sp[i][1] > y !== sp[j][1] > y && x < ((sp[j][0] - sp[i][0]) * (y - sp[i][1])) / (sp[j][1] - sp[i][1]) + sp[i][0]) inside = !inside;
      }
      if (inside) return { seat: -1, sec: -1, ga: z, size: 0 };
    }
    return { seat: -1, sec: -1, ga: -1, size: 0 };
  };
  const setHov = (seat: number, sec: number, ga: number, x: number, y: number) => {
    const h = hoverRef.current;
    if (h.seat !== seat || h.sec !== sec || h.ga !== ga) {
      hoverRef.current = { seat, sec, ga };
      if (h.seat !== seat || h.sec !== sec) dirty.current = true;
    }
    setHover((o) => (o.seat === seat && o.sec === sec && o.ga === ga && Math.abs(o.x - x) < 1 && Math.abs(o.y - y) < 1 ? o : { seat, sec, ga, x, y }));
  };
  const local = (e: { clientX: number; clientY: number }) => {
    const r = cvRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const groundAt = (x: number, y: number) => {
    const c = camNow();
    const { F } = size.current;
    const a = (x - c.cx) / F, b = -(y - c.cy) / F;
    const d = [c.f[0] + c.r[0] * a + c.u[0] * b, c.f[1] + c.r[1] * a + c.u[1] * b, c.f[2] + c.r[2] * a + c.u[2] * b];
    if (d[2] > -1e-3) return null;
    const t = (cam.current.T[2] - c.C[2]) / d[2];
    return [c.C[0] + d[0] * t, c.C[1] + d[1] * t];
  };
  const LIM = 400;
  const zoomBy = (k: number, x?: number, y?: number) => {
    tween.current = null;
    interacted.current = true;
    const s = cam.current;
    const D = Math.max(9, Math.min(1500, s.D * k));
    let Tt = s.T;
    if (x !== undefined && y !== undefined && followRef.current < 0) {
      const g = groundAt(x, y);
      if (g) {
        const f = 1 - D / s.D;
        Tt = [s.T[0] + (g[0] - s.T[0]) * f, s.T[1] + (g[1] - s.T[1]) * f, s.T[2]];
      }
    }
    cam.current = { ...s, D, T: [Math.max(-LIM, Math.min(LIM, Tt[0])), Math.max(-LIM, Math.min(LIM, Tt[1])), Tt[2]] };
    dirty.current = true;
  };
  const panBy = (dx: number, dy: number) => {
    const s = cam.current;
    const k = s.D / size.current.F;
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const x = s.T[0] - (dx * cy + dy * sy) * k;
    const y = s.T[1] - (dx * sy - dy * cy) * k;
    cam.current = { ...s, T: [Math.max(-LIM, Math.min(LIM, x)), Math.max(-LIM, Math.min(LIM, y)), s.T[2]] };
    dirty.current = true;
  };
  React.useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e);
      zoomBy(Math.exp(e.deltaY * 0.0014), p.x, p.y);
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => cv.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = local(e);
    ptrs.current[e.pointerId] = p;
    drag.current = { moved: 0, pan: e.shiftKey || e.button === 2, lastPinch: 0 };
    if (nPtr() === 2) {
      const [a, b] = ptrVals();
      drag.current.lastPinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const p = local(e);
    const prev = ptrs.current[e.pointerId];
    if (!prev) {
      if (e.pointerType === "mouse") {
        const h = hitAt(p.x, p.y);
        setHov(h.seat, h.sec, h.ga, p.x, p.y);
      }
      return;
    }
    const dx = p.x - prev.x, dy = p.y - prev.y;
    ptrs.current[e.pointerId] = p;
    drag.current.moved += Math.abs(dx) + Math.abs(dy);
    if (nPtr() === 2) {
      const [a, b] = ptrVals();
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (drag.current.lastPinch) zoomBy(drag.current.lastPinch / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      drag.current.lastPinch = d;
      if (followRef.current < 0) panBy(dx / 2, dy / 2);
      drag.current.moved += 10;
      return;
    }
    if (drag.current.moved < 5) return;
    tween.current = null;
    interacted.current = true;
    if (drag.current.pan && followRef.current < 0) panBy(dx, dy);
    else {
      const s = cam.current;
      const pitch = Math.max(0.14, Math.min(1.53, s.pitch + dy * 0.005));
      cam.current = { ...s, yaw: s.yaw - dx * 0.0062, pitch };
      if (topView && pitch < 1.3) setTopView(false);
      dirty.current = true;
    }
    if (hoverRef.current.seat >= 0 || hoverRef.current.sec >= 0 || hoverRef.current.ga >= 0) setHov(-1, -1, -1, 0, 0);
  };
  const onUp = (e: React.PointerEvent) => {
    const p = local(e);
    const wasMulti = nPtr() > 1;
    delete ptrs.current[e.pointerId];
    if (wasMulti || drag.current.moved >= 6) return;
    const h = hitAt(p.x, p.y);
    if (h.seat >= 0) {
      toggleSeat(h.seat);
      if (e.pointerType !== "mouse") setHov(h.seat, -1, -1, p.x, p.y);
    } else if (h.sec >= 0) focusSection(h.sec);
    else if (h.ga >= 0) addGA(h.ga, qty);
  };

  /* preview */
  const preview = hover.seat >= 0 ? hover.seat : sel.length ? sel[sel.length - 1] : -1;
  React.useEffect(() => {
    const cv = pvRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(100, r.width), H = Math.max(60, r.height);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    if (preview < 0) {
      pvCacheRef.current = null;
      return;
    }
    const c = document.createElement("canvas");
    c.width = cv.width;
    c.height = cv.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, dark ? "#0b1220" : "#bcd6ef");
    bg.addColorStop(1, dark ? "#1a2030" : "#eef5fb");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const s = V.seats[preview];
    const eye = [s.x - s.ox * 0.05, s.y - s.oy * 0.05, s.z + 1.2];
    const look = [s.x - s.ox * 60, s.y - s.oy * 60, 0];
    const pc = lookCam(eye, look, W * 0.6, W, H);
    const buf = pvBufRef.current || (pvBufRef.current = makeBuf(V.geo));
    renderScene(ctx, W, H, pc, V, buf, { col: colFn, pal, paint, hoverSeat: -1, hoverSec: -1, mask: 0, hit: null, skip: preview, near: 0.35 });
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.4)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    pvCacheRef.current = { c, cam: pc, W, H, dpr };
    const pctx = cv.getContext("2d");
    if (pctx) pctx.drawImage(c, 0, 0);
  }, [preview, V, pal, paint, colFn, ver, sel, dark]);

  /* derived */
  const stats = React.useMemo(() => {
    const avail = STANDS.map(() => 0), total = STANDS.map(() => 0);
    const secAvail = new Array(V.sections.length).fill(0);
    V.seats.forEach((s, i) => {
      total[s.tier]++;
      if (!V.sold[i]) {
        avail[s.tier]++;
        secAvail[s.sec]++;
      }
    });
    return { avail, total, secAvail };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [V, ver, day]);

  const items = [
    ...sel.map((i) => {
      const s = V.seats[i];
      return { key: "s" + i, i, kind: "seat" as const, label: STANDS[s.tier].name, detail: `${V.sections[s.sec].id} · Row ${s.row} · Seat ${s.num}`, price: priceOf(s.price), qty: 1, color: STAND_COLORS[s.tier], tag: V.sections[s.sec].id };
    }),
    ...gaCart.flatMap((n, z) => (n ? [{ key: "g" + z, i: z, kind: "ga" as const, label: "General Admission", detail: GA[z].name + " · standing", price: priceOf(GA[z].price), qty: n, color: "#34d399", tag: "GA" }] : [])),
  ];
  const subtotal = items.reduce((t, x) => t + x.price * x.qty, 0);
  const fees = Math.round(subtotal * feeRate * 100) / 100;
  const total = subtotal + fees;
  const left = holdEnd ? Math.max(0, holdEnd - now) : 0;
  const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
  const dd = DAYS.find((d) => d.id === day)!;

  const bestAvailable = () => {
    let best = null as null | number[];
    let bs = Infinity;
    V.sections.forEach((S) => {
      if (mask && !(mask & (1 << S.tier))) return;
      S.rows.forEach(([a, b], k) => {
        const mid = (a + b - 1) / 2;
        let run = 0;
        for (let i = a; i < b; i++) {
          run = V.sold[i] ? 0 : run + 1;
          if (run >= qty) {
            const st = i - qty + 1;
            const sc2 = S.q * 10 + Math.abs(k - 4) * 1.4 + Math.abs((st + i) / 2 - mid) * 0.2;
            if (sc2 < bs) {
              bs = sc2;
              best = Array.from({ length: qty }, (_, j) => st + j);
            }
          }
        }
      });
    });
    if (!best) {
      say(`No ${qty} seats together${mask ? " in these stands" : ""}`, "warn");
      return;
    }
    const pick = best as number[];
    setGaCart([0, 0]);
    applySel(pick);
    const s = V.seats[pick[0]];
    focusSection(s.sec);
    say(`Found ${qty} together · ${V.sections[s.sec].id}, Row ${s.row}`, "good");
  };

  const checkout = () => {
    if (!items.length) return;
    const order: RaceOrder = { day: `${dd.label === "3-Day" ? "3-Day pass" : dd.label + " · " + dd.sub}`, items: items.map((x) => ({ kind: x.kind, label: x.label, detail: x.detail, price: x.price, qty: x.qty })), subtotal, fees, total };
    setDone(order);
    onCheckout?.(order);
  };
  const finish = () => {
    sel.forEach((i) => {
      (day === "wknd" ? ["fri", "sat", "sun"] : [day]).forEach((d) => (V.soldDay[d][i] = 1));
      V.sold[i] = 1;
    });
    V.gaSold[day] = V.gaSold[day].map((x, z) => x + gaCart[z]);
    applySel([]);
    setGaCart([0, 0]);
    setVer((x) => x + 1);
    setDone(null);
  };

  const hs = hover.seat >= 0 ? V.seats[hover.seat] : null;
  const hsec = hover.sec >= 0 ? V.sections[hover.sec] : null;
  const hga = hover.ga >= 0 ? GA[hover.ga] : null;
  const lengthKm = (T.L / 1000).toFixed(3);

  const css = `
.${sc}{--bg:#f7f8fa;--card:#ffffff;--card2:#f3f4f6;--bd:rgba(0,0,0,.08);--bd2:rgba(0,0,0,.14);--tx:#101114;--tx2:rgba(16,17,20,.64);--tx3:rgba(16,17,20,.44);--hv:rgba(0,0,0,.045);--acc:#e11d48;--acc2:rgba(225,29,72,.1);--good:#16a34a;--bad:#e11d48;--warn:#d97706;--ov:rgba(255,255,255,.8);color:var(--tx)}
.dark .${sc},.${sc}.dark{--bg:#08090c;--card:#101116;--card2:#16171d;--bd:rgba(255,255,255,.075);--bd2:rgba(255,255,255,.13);--tx:#f3f3f6;--tx2:rgba(243,243,246,.64);--tx3:rgba(243,243,246,.4);--hv:rgba(255,255,255,.05);--acc:#ff3b5c;--acc2:rgba(255,59,92,.14);--good:#34d399;--bad:#fb7185;--warn:#fbbf24;--ov:rgba(12,13,18,.74)}
@keyframes ${sc}-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ${sc}-pop{0%{opacity:0;transform:translateY(10px) scale(.97)}100%{opacity:1;transform:none}}
@keyframes ${sc}-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.4);opacity:0}}
.${sc} .vt-in{animation:${sc}-in .3s cubic-bezier(.2,.8,.2,1) both}
.${sc} .vt-ping{animation:${sc}-ping 1.6s cubic-bezier(0,0,.2,1) infinite}
.${sc} .vt-glass{background:var(--ov);backdrop-filter:blur(12px) saturate(1.4);-webkit-backdrop-filter:blur(12px) saturate(1.4);border:1px solid var(--bd)}
.${sc} .vt-scroll::-webkit-scrollbar{width:8px}.${sc} .vt-scroll::-webkit-scrollbar-thumb{background:var(--bd2);border-radius:8px}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;transition-duration:1ms!important}}
`;

  return (
    <div ref={rootRef} className={cn(sc, "relative w-full overflow-hidden rounded-[22px] border", className)} style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}>
      <style>{css}</style>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_370px]">
        <div ref={wrapRef} className="relative h-[460px] overflow-hidden sm:h-[580px] lg:h-[740px]">
          <canvas
            ref={cvRef}
            className="absolute inset-0 block touch-none select-none"
            style={{ cursor: hover.seat >= 0 || hover.sec >= 0 || hover.ga >= 0 ? "pointer" : "grab" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={(e) => {
              delete ptrs.current[e.pointerId];
            }}
            onPointerLeave={() => setHov(-1, -1, -1, 0, 0)}
            onContextMenu={(e) => e.preventDefault()}
            onDoubleClick={() => {
              setFollow(-1);
              flyTo(fitCam());
            }}
          />

          {/* timing tower */}
          <div className="vt-glass absolute left-3 top-3 w-[176px] overflow-hidden rounded-[12px] shadow-lg">
            <div className="flex items-center justify-between px-2.5 py-2 text-[10.5px] font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="relative grid h-1.5 w-1.5 place-items-center">
                  <span className="vt-ping absolute h-1.5 w-1.5 rounded-full" style={{ background: "var(--acc)" }} />
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--acc)" }} />
                </span>
                LIVE
              </span>
              <span className="font-mono tabular-nums" style={{ color: "var(--tx2)" }}>
                LAP {board.lap}/57
              </span>
            </div>
            <div className="hidden flex-col pb-1 sm:flex">
              {board.rows.map((r, p) => (
                <button
                  key={r.i}
                  type="button"
                  onClick={() => {
                    if (follow === r.i) setFollow(-1);
                    else {
                      interacted.current = true;
                      tween.current = null;
                      cam.current = { ...cam.current, D: Math.min(cam.current.D, 70), pitch: 0.45 };
                      setFollow(r.i);
                    }
                  }}
                  className="flex h-[22px] items-center gap-2 px-2.5 text-left font-mono text-[11px] outline-none transition-colors hover:bg-[var(--hv)]"
                  style={{ background: follow === r.i ? "var(--acc2)" : undefined }}
                  title={`Follow ${cars.current[r.i].code}`}
                >
                  <span className="w-4 text-right tabular-nums" style={{ color: "var(--tx3)" }}>{p + 1}</span>
                  <span className="h-3 w-[3px] rounded-full" style={{ background: cars.current[r.i].color }} />
                  <span className="font-semibold">{cars.current[r.i].code}</span>
                  <span className="ml-auto tabular-nums" style={{ color: p === 0 ? "var(--tx2)" : "var(--tx3)" }}>{r.gap}</span>
                </button>
              ))}
            </div>
          </div>

          {/* controls */}
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            {[
              { l: "+", t: "Zoom in", f: () => zoomBy(0.7) },
              { l: "−", t: "Zoom out", f: () => zoomBy(1.4) },
            ].map((b) => (
              <button key={b.t} type="button" title={b.t} aria-label={b.t} onClick={b.f} className="vt-glass grid h-8 w-8 place-items-center rounded-[9px] text-[16px] font-medium shadow-md outline-none focus-visible:ring-2">
                {b.l}
              </button>
            ))}
            <button
              type="button"
              title="Top view"
              aria-label="Toggle top view"
              onClick={() => {
                interacted.current = true;
                setFollow(-1);
                const s = cam.current;
                flyTo({ ...s, pitch: topView ? 0.92 : 1.53 }, 700);
                setTopView(!topView);
              }}
              className="vt-glass grid h-8 w-8 place-items-center rounded-[9px] font-mono text-[10.5px] font-semibold shadow-md outline-none focus-visible:ring-2"
            >
              {topView ? "3D" : "2D"}
            </button>
            <button type="button" title={carsOn ? "Hide cars" : "Show cars"} aria-label="Toggle cars" onClick={() => setCarsOn((v) => !v)} className="vt-glass grid h-8 w-8 place-items-center rounded-[9px] shadow-md outline-none focus-visible:ring-2" style={{ color: carsOn ? "var(--acc)" : "var(--tx3)" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13.5h3l1.2-3h5.6l2.2 2.2 4.5.6a1.6 1.6 0 0 1 1.5 1.6v.6h-1.6a2.2 2.2 0 0 0-4.3 0H9.3a2.2 2.2 0 0 0-4.3 0H3z" /><circle cx="7.2" cy="15.6" r="1.4" /><circle cx="17.1" cy="15.6" r="1.4" /></svg>
            </button>
            <button type="button" title="Reset view" aria-label="Reset view" onClick={() => { interacted.current = false; setFollow(-1); setTopView(false); flyTo(fitCam()); }} className="vt-glass grid h-8 w-8 place-items-center rounded-[9px] shadow-md outline-none focus-visible:ring-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
            </button>
          </div>

          {follow >= 0 && (
            <div className="vt-glass absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full py-1 pl-2 pr-1 text-[12px] font-medium shadow-lg">
              <span className="h-3 w-[3px] rounded-full" style={{ background: cars.current[follow].color }} />
              On board · <span className="font-mono font-semibold">{cars.current[follow].code}</span>
              <span style={{ color: "var(--tx3)" }}>{cars.current[follow].team}</span>
              <button type="button" onClick={() => { setFollow(-1); flyTo(fitCam()); }} className="grid h-6 w-6 place-items-center rounded-full hover:bg-[var(--hv)]" aria-label="Stop following" style={{ color: "var(--tx3)" }}>✕</button>
            </div>
          )}

          <div className="vt-glass absolute bottom-3 left-3 flex items-center gap-3 rounded-[10px] px-3 py-2 text-[11px] shadow-md" style={{ color: "var(--tx2)" }}>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `linear-gradient(135deg, ${STAND_COLORS[0]}, ${STAND_COLORS[2]}, ${STAND_COLORS[5]})` }} />Seats</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: "#34d399" }} />GA</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: pal.sold }} />Sold</span>
          </div>
          {preview < 0 && (
            <div className="vt-glass absolute bottom-3 right-3 hidden rounded-[10px] px-3 py-2 text-[11px] shadow-md md:block" style={{ color: "var(--tx3)" }}>
              Drag to orbit · Scroll to zoom · Click a stand · Tap a driver to ride along
            </div>
          )}
          <div className="vt-glass absolute bottom-14 right-3 w-[170px] overflow-hidden rounded-[12px] shadow-2xl transition-all duration-300 sm:bottom-3 sm:w-[290px]" style={{ opacity: preview >= 0 ? 1 : 0, transform: preview >= 0 ? "none" : "translateY(8px) scale(.97)", pointerEvents: "none" }}>
            <div className="flex items-center justify-between px-2.5 py-1.5 text-[10.5px]">
              <span className="flex items-center gap-1.5 font-semibold">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
                View from seat
              </span>
              {preview >= 0 && <span className="font-mono" style={{ color: "var(--tx3)" }}>{V.sections[V.seats[preview].sec].id}·{V.seats[preview].row}·{V.seats[preview].num}</span>}
            </div>
            <canvas ref={pvRef} className="block aspect-[16/10] w-full" />
          </div>

          {(hs || hsec || hga) && (
            <div className="pointer-events-none absolute z-10 w-[220px] rounded-[12px] border p-3 text-[12px] shadow-2xl" style={{ left: Math.min(hover.x + 16, size.current.W - 232), top: Math.min(hover.y + 16, size.current.H - 140), background: "var(--card)", borderColor: "var(--bd2)" }}>
              {hs ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: "var(--tx2)" }}>
                      <span className="h-2 w-2 rounded-full" style={{ background: STAND_COLORS[hs.tier] }} />
                      {STANDS[hs.tier].name}
                    </span>
                    <span className="font-mono text-[13px] font-semibold">{money(priceOf(hs.price), currency)}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1 text-center">
                    {[
                      ["Block", V.sections[hs.sec].id],
                      ["Row", hs.row],
                      ["Seat", String(hs.num)],
                    ].map(([l, v]) => (
                      <div key={l} className="rounded-[8px] py-1" style={{ background: "var(--hv)" }}>
                        <div className="text-[9.5px] uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{l}</div>
                        <div className="font-mono text-[13px] font-semibold">{v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 text-[11px]" style={{ color: V.sold[hover.seat] ? "var(--bad)" : V.sel[hover.seat] ? "var(--acc)" : "var(--tx3)" }}>
                    {V.sold[hover.seat] ? "Sold" : V.sel[hover.seat] ? "In your cart · click to remove" : "Click to add · " + dd.sub}
                  </div>
                </>
              ) : hsec ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold">{STANDS[hsec.stand].name}</span>
                    <span className="font-mono text-[11px]" style={{ color: "var(--tx3)" }}>{hsec.id}</span>
                  </div>
                  <div className="mt-0.5 text-[11.5px]" style={{ color: "var(--tx2)" }}>{STANDS[hsec.stand].sees}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {STANDS[hsec.stand].feats.map((f) => (
                      <span key={f} className="rounded-full px-1.5 py-0.5 text-[10px] font-medium" style={{ background: "var(--hv)", color: "var(--tx2)" }}>{f}</span>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-[11px]" style={{ color: "var(--tx3)" }}>
                    <span>{stats.secAvail[hover.sec]} left · {money(priceOf(STANDS[hsec.stand].price), currency)}</span>
                    <span>Click to zoom</span>
                  </div>
                </>
              ) : hga ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold">GA · {hga.name}</span>
                    <span className="font-mono text-[13px] font-semibold">{money(priceOf(hga.price), currency)}</span>
                  </div>
                  <div className="mt-0.5 text-[11.5px]" style={{ color: "var(--tx2)" }}>Unreserved grass bank · bring a blanket</div>
                  <div className="mt-2 text-[11px]" style={{ color: "var(--tx3)" }}>{(hga.cap - V.gaSold[day][hover.ga]).toLocaleString()} left · Click to add {qty}</div>
                </>
              ) : null}
            </div>
          )}

          {toast && (
            <div key={toast.id} role="status" className="vt-glass absolute left-1/2 top-14 z-20 max-w-[calc(100%-24px)] -translate-x-1/2 truncate whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium shadow-lg" style={{ animation: `${sc}-pop .3s cubic-bezier(.2,.8,.2,1) both`, color: toast.tone === "warn" ? "var(--warn)" : toast.tone === "good" ? "var(--good)" : "var(--tx)" }}>
              {toast.text}
            </div>
          )}
        </div>

        {/* panel */}
        <aside className="flex flex-col border-t lg:h-[740px] lg:border-l lg:border-t-0" style={{ borderColor: "var(--bd)", background: "var(--card)" }}>
          <div className="vt-scroll flex flex-1 flex-col lg:overflow-y-auto">
            <div className="border-b p-5" style={{ borderColor: "var(--bd)" }}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--acc)" }}>Round 22 · Season finale</span>
                <span className="font-mono text-[11px]" style={{ color: "var(--tx3)" }}>{dates}</span>
              </div>
              <div className="mt-1.5 text-[20px] font-semibold leading-tight tracking-[-0.02em]">{eventName}</div>
              <div className="mt-1 text-[12.5px]" style={{ color: "var(--tx2)" }}>{circuitName}</div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {[
                  ["Length", lengthKm + " km"],
                  ["Turns", String(T.corners.length)],
                  ["Laps", "57"],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-[9px] border px-2.5 py-1.5" style={{ borderColor: "var(--bd)" }}>
                    <div className="text-[9.5px] uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{l}</div>
                    <div className="font-mono text-[13px] font-semibold">{v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-4 gap-1 rounded-[12px] border p-1" style={{ borderColor: "var(--bd)", background: "var(--card2)" }}>
                {DAYS.map((d) => (
                  <button key={d.id} type="button" onClick={() => setDay(d.id)} aria-pressed={day === d.id} className="rounded-[9px] px-1 py-1.5 text-center outline-none transition-colors focus-visible:ring-2" style={day === d.id ? { background: "var(--card)", boxShadow: "0 1px 2px rgba(0,0,0,.15), 0 0 0 1px var(--bd)" } : undefined}>
                    <div className="text-[12px] font-semibold" style={{ color: day === d.id ? "var(--tx)" : "var(--tx2)" }}>{d.label}</div>
                    <div className="text-[10px]" style={{ color: day === d.id ? "var(--acc)" : "var(--tx3)" }}>{d.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-b p-5" style={{ borderColor: "var(--bd)" }}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-semibold">Grandstands</span>
                {mask ? (
                  <button type="button" onClick={() => setMask(0)} className="text-[11.5px] font-medium" style={{ color: "var(--acc)" }}>Show all</button>
                ) : (
                  <span className="text-[11px]" style={{ color: "var(--tx3)" }}>Tap to fly there</span>
                )}
              </div>
              <div className="flex flex-col gap-0.5">
                {STANDS.map((st, i) => {
                  const on = !mask || mask & (1 << i);
                  const pct = stats.total[i] ? stats.avail[i] / stats.total[i] : 0;
                  return (
                    <div key={st.name} className="group flex items-center gap-2 rounded-[10px] px-2 py-1.5 transition-colors hover:bg-[var(--hv)]" style={{ opacity: on ? 1 : 0.42 }}>
                      <button type="button" onClick={() => focusStand(i)} className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none focus-visible:ring-2">
                        <span className="h-6 w-1.5 shrink-0 rounded-full" style={{ background: STAND_COLORS[i] }} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-[13px] font-medium">{st.name}</span>
                            {st.roof && <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: "var(--tx3)" }}>covered</span>}
                          </span>
                          <span className="mt-1 flex items-center gap-2">
                            <span className="h-1 w-14 overflow-hidden rounded-full" style={{ background: "var(--hv)" }}>
                              <span className="block h-full rounded-full" style={{ width: `${pct * 100}%`, background: STAND_COLORS[i] }} />
                            </span>
                            <span className="text-[10.5px] tabular-nums" style={{ color: pct < 0.3 ? "var(--bad)" : "var(--tx3)" }}>{stats.avail[i].toLocaleString()} left</span>
                          </span>
                        </span>
                        <span className="font-mono text-[13px] font-semibold tabular-nums">{money(priceOf(st.price), currency)}</span>
                      </button>
                      <button type="button" title="Only this stand" aria-pressed={!!(mask & (1 << i))} onClick={() => setMask((m) => (m & (1 << i) ? m & ~(1 << i) : m | (1 << i)))} className="grid h-6 w-6 shrink-0 place-items-center rounded-[6px] outline-none hover:bg-[var(--hv)] focus-visible:ring-2" style={{ color: mask & (1 << i) ? "var(--acc)" : "var(--tx3)" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" /></svg>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex h-10 items-center rounded-[10px] border" style={{ borderColor: "var(--bd2)" }}>
                  <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-full w-9 place-items-center text-[16px] outline-none" style={{ color: "var(--tx2)" }}>−</button>
                  <span className="w-14 text-center text-[12.5px] font-medium tabular-nums">{qty} {qty === 1 ? "seat" : "seats"}</span>
                  <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(maxTickets, q + 1))} className="grid h-full w-9 place-items-center text-[16px] outline-none" style={{ color: "var(--tx2)" }}>+</button>
                </div>
                <button type="button" onClick={bestAvailable} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] text-[12.5px] font-semibold outline-none transition-transform active:scale-[.98] focus-visible:ring-2" style={{ background: "var(--acc2)", color: "var(--acc)" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 6.9L22 9.3l-5.6 4.8L18.2 22 12 18l-6.2 4 1.8-7.9L2 9.3l7.4-.4z" /></svg>
                  Best available
                </button>
              </div>
            </div>

            <div className="border-b p-5" style={{ borderColor: "var(--bd)" }}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-semibold">General admission</span>
                <span className="text-[11px]" style={{ color: "var(--tx3)" }}>Unreserved · standing</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {GA.map((g, z) => {
                  const leftN = g.cap - V.gaSold[day][z] - gaCart[z];
                  return (
                    <div key={g.name} className="flex items-center gap-3 rounded-[10px] border px-2.5 py-2" style={{ borderColor: hover.ga === z ? "#34d399" : "var(--bd)" }}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-[10px] font-bold" style={{ background: "rgba(52,211,153,.16)", color: "#10b981" }}>GA</span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-[12.5px] font-medium">{g.name}</div>
                        <div className="text-[10.5px] tabular-nums" style={{ color: "var(--tx3)" }}>{leftN.toLocaleString()} left</div>
                      </div>
                      <span className="font-mono text-[12.5px] font-semibold tabular-nums">{money(priceOf(g.price), currency)}</span>
                      <button type="button" onClick={() => addGA(z, 1)} aria-label={`Add ${g.name}`} className="grid h-7 w-7 place-items-center rounded-[8px] text-[15px] font-semibold outline-none focus-visible:ring-2" style={{ background: "var(--hv)" }}>+</button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-semibold">
                  Your tickets {ticketCount ? <span style={{ color: "var(--tx3)" }}>· {ticketCount} · {dd.label === "3-Day" ? "3-Day pass" : dd.label}</span> : null}
                </span>
                {holdEnd > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums" style={{ background: left < 60000 ? "rgba(244,63,94,.12)" : "var(--hv)", color: left < 60000 ? "var(--bad)" : "var(--tx2)" }}>
                    Held {mm}:{String(ss).padStart(2, "0")}
                  </span>
                )}
              </div>
              {!items.length ? (
                <div className="grid flex-1 place-items-center rounded-[12px] border border-dashed py-5 text-center text-[12px]" style={{ borderColor: "var(--bd2)", color: "var(--tx3)" }}>
                  <div>
                    No tickets yet.
                    <br />
                    Pick a grandstand seat or a GA zone.
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {items.map((x) => (
                    <div key={x.key} className="vt-in flex items-center gap-3 rounded-[10px] border px-2.5 py-2" style={{ borderColor: "var(--bd)", background: "var(--card2)" }}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] font-mono text-[10px] font-bold" style={{ background: x.color, color: "#111" }}>{x.tag}</span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-[12.5px] font-medium">{x.label}{x.qty > 1 ? ` × ${x.qty}` : ""}</div>
                        <div className="truncate text-[11px]" style={{ color: "var(--tx3)" }}>{x.detail}</div>
                      </div>
                      <span className="font-mono text-[12.5px] font-semibold tabular-nums">{money(x.price * x.qty, currency)}</span>
                      <button
                        type="button"
                        aria-label="Remove"
                        onClick={() => (x.kind === "seat" ? applySel(sel.filter((y) => y !== x.i)) : setGaCart((g) => g.map((v, i) => (i === x.i ? v - 1 : v))))}
                        className="grid h-6 w-6 place-items-center rounded-[6px] text-[12px] outline-none hover:bg-[var(--hv)]"
                        style={{ color: "var(--tx3)" }}
                      >
                        {x.kind === "ga" && x.qty > 1 ? "−" : "✕"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="border-t p-5 pt-4" style={{ borderColor: "var(--bd)" }}>
            <div className="flex flex-col gap-1 text-[12.5px]">
              <div className="flex justify-between" style={{ color: "var(--tx2)" }}>
                <span>Tickets</span>
                <span className="font-mono tabular-nums">{money(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between" style={{ color: "var(--tx2)" }}>
                <span>Service fees</span>
                <span className="font-mono tabular-nums">{money(fees, currency)}</span>
              </div>
              <div className="mt-1 flex justify-between border-t pt-2 text-[14px] font-semibold" style={{ borderColor: "var(--bd)" }}>
                <span>Total</span>
                <span className="font-mono tabular-nums">{money(total, currency)}</span>
              </div>
            </div>
            <button type="button" disabled={!items.length} onClick={checkout} className="mt-4 h-11 w-full rounded-[12px] text-[13.5px] font-semibold text-white outline-none transition-transform active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2" style={{ background: "var(--acc)", boxShadow: items.length ? "0 10px 30px -10px var(--acc)" : undefined }}>
              {items.length ? `Checkout · ${money(total, currency)}` : "Select tickets to continue"}
            </button>
            <div className="mt-2 text-center text-[10.5px]" style={{ color: "var(--tx3)" }}>Mobile tickets · Free paddock shuttle · Resale protected</div>
          </div>
        </aside>
      </div>

      {done && <RaceTickets order={done} currency={currency} sc={sc} onClose={finish} event={eventName} circuit={circuitName} />}
    </div>
  );
}

function RaceTickets({ order, currency, sc, onClose, event, circuit }: { order: RaceOrder; currency: string; sc: string; onClose: () => void; event: string; circuit: string }) {
  const code = React.useMemo(() => "GP-" + (hashStr(JSON.stringify(order.items)) % 1e6).toString().padStart(6, "0"), [order]);
  const tickets = order.items.flatMap((it) => Array.from({ length: it.qty }, (_, k) => ({ ...it, k })));
  const count = tickets.length;
  return (
    <div className="absolute inset-0 z-30 grid place-items-center p-4" style={{ background: "rgba(0,0,0,.55)", backdropFilter: "blur(6px)" }}>
      <div className="vt-scroll max-h-full w-full max-w-[560px] overflow-y-auto rounded-[20px] border p-5 shadow-2xl sm:p-6" style={{ background: "var(--card)", borderColor: "var(--bd2)", animation: `${sc}-pop .4s cubic-bezier(.2,.8,.2,1) both` }}>
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: "rgba(34,197,94,.14)", color: "var(--good)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[17px] font-semibold tracking-[-0.01em]">Lights out — you're in!</div>
            <div className="text-[12.5px]" style={{ color: "var(--tx2)" }}>
              Order {code} · {count} {count === 1 ? "ticket" : "tickets"} · {money(order.total, currency)}
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3">
          {tickets.map((s, i) => (
            <div key={i} className="relative flex overflow-hidden rounded-[14px] border" style={{ borderColor: "var(--bd2)", background: "var(--card2)", animation: `${sc}-pop .45s ${0.08 * i + 0.1}s cubic-bezier(.2,.8,.2,1) both` }}>
              <div className="absolute inset-y-0 left-0 w-1.5" style={{ background: "repeating-linear-gradient(180deg, var(--tx) 0 6px, transparent 6px 12px)", opacity: 0.85 }} />
              <div className="min-w-0 flex-1 p-4 pl-5">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--acc)" }}>{circuit}</div>
                <div className="truncate text-[14px] font-semibold">{event}</div>
                <div className="text-[11.5px]" style={{ color: "var(--tx3)" }}>{order.day}</div>
                <div className="mt-3 text-[10px] uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>{s.label}</div>
                <div className="truncate font-mono text-[14px] font-bold">{s.detail}</div>
              </div>
              <div className="relative w-[34%] max-w-[150px] shrink-0 border-l border-dashed p-3" style={{ borderColor: "var(--bd2)" }}>
                <span className="absolute -left-[9px] -top-[9px] h-[18px] w-[18px] rounded-full" style={{ background: "var(--card)" }} />
                <span className="absolute -bottom-[9px] -left-[9px] h-[18px] w-[18px] rounded-full" style={{ background: "var(--card)" }} />
                <div className="text-[10px] font-medium" style={{ color: "var(--tx3)" }}>Gate {String.fromCharCode(65 + (hashStr(s.detail) % 6))}</div>
                <div className="font-mono text-[13px] font-semibold">{money(s.price, currency)}</div>
                <div className="mt-2" style={{ color: "var(--tx)" }}>
                  <Barcode seed={code + s.detail + s.k} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" className="h-10 flex-1 rounded-[10px] border text-[12.5px] font-semibold outline-none focus-visible:ring-2" style={{ borderColor: "var(--bd2)" }}>
            Add to wallet
          </button>
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-[10px] text-[12.5px] font-semibold text-white outline-none focus-visible:ring-2" style={{ background: "var(--acc)" }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default RaceCircuitTickets;
