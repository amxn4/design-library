"use client";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import "@fontsource/hanken-grotesk/200.css";
import "@fontsource/hanken-grotesk/300.css";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  HalfFloatType,
  LinearFilter,
  Matrix3,
  Mesh,
  Matrix4,
  NoBlending,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";

/* Hero for a cold water bathhouse. The mark is a lump of frost that is not
   one body but a cloud of loose ice crystals: thousands of specks that hold
   a soft, swollen shape, packed tight at the skin so the outline reads and
   thinning toward a soft, cool periwinkle light in the middle that shows
   between them. The colours are kept low in saturation, closer to frosted
   glass than to a coloured light. A crystal only flashes when its facet
   turns between the light and your eye, so the sparkle wanders as the cloud
   turns.

   On entry the crystals drift in from the air on a slow curl and settle into
   the shape, inside first, then the skin; the core light comes up as they
   land. The headline rises out of masks around it.

   Each crystal breathes on its own and the cloud turns slowly on a tilted
   axis. A mouse swipe cuts it like a blade through powder: the crystals on
   its path give way to both sides with a little weight, leaving one clean
   channel with the powder banked along its walls, and a few fine ones are
   thrown a bit further. The faster the stroke, the deeper the cut. After a
   short hold it narrows from its edges and closes over a second or two; a
   slow pointer only combs the surface.

   Every few seconds of rest the cloud gathers into a figure: a snowflake,
   a drop, a ring, a crystal. Each crystal has its own place in each figure,
   at the same depth it has in the lump, and neighbours stay neighbours, so
   the cloud flows over in one body over about two seconds, holds the figure
   while it keeps breathing and sparkling, then flows back. Cuts work in
   every figure. The cycle only runs while the section is on screen.
   With reduced motion it stands still, assembled and lit, without figures. Without WebGL a
   flat frosted square stands in its place.

   Brand, place and numbers are invented.

   Needs: npm i three framer-motion lucide-react */

export type FrostBlockFact = { value: string; label: string };

export type FrostBlockHeroProps = {
  brand?: string;
  place?: string;
  hours?: string;
  /** Two parts: the first stands before the frost, the second after it. */
  headline?: [string, string];
  body?: string;
  cta?: { label: string; href: string };
  facts?: FrostBlockFact[];
  /** The one accent: core light and button fill. */
  accent?: string;
  theme?: "light" | "dark";
  /** Keep original desktop proportions in a scaled landscape preview. */
  previewDesktop?: boolean;
};

const INK = "#15171d";
const MUTED = "rgba(21,23,29,0.58)";
// One family throughout, both headline words in the same hairline weight, so
// the frost between them carries the contrast.
const SANS = '"Hanken Grotesk", ui-sans-serif, system-ui, sans-serif';
const EASE = [0.22, 1, 0.36, 1] as const;

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='2.2' intercept='-0.6'/><feFuncG type='linear' slope='2.2' intercept='-0.6'/><feFuncB type='linear' slope='2.2' intercept='-0.6'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

/* ---------- colour helpers ---------- */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [
    number,
    number,
    number,
  ];
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const toCss = (c: [number, number, number]) =>
  `rgb(${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(",")})`;

function palette(accent: string) {
  const mid = hexToRgb(accent);
  return {
    mid,
    deep: mixRgb(mid, [0.17, 0.188, 0.358], 0.38),
    light: mixRgb(mid, [1, 1, 1], 0.58),
  };
}

/* ---------- shape ---------- */

// Half the edge and the bevel radius, in the shape's own units (edge = 1).
// A wide bevel keeps it soft, closer to a pebble worn by water than a cube.
const HALF = 0.5;
const BEVEL = 0.34;
const INNER = HALF - BEVEL;

/* The shape is not a clean solid: a slow, smooth swelling runs through it,
   so no two sides are alike and the edges wander a little, like ice that has
   started to melt. It only scales points along their own ray, so a point
   pulled toward the centre stays inside the shape. */
const SQUASH = new Vector3(1.08, 0.9, 1.0);
function swell(x: number, y: number, z: number) {
  return (
    1 +
    0.15 * Math.sin(2.3 * x + 1.7 * y + 0.4) * Math.cos(1.9 * z - 0.6) +
    0.09 * Math.sin(3.1 * y - 2.2 * z + 1.1) +
    0.055 * Math.cos(2.7 * x - 3.3 * z + 2.0)
  );
}
function organic(v: Vector3) {
  return v
    .clone()
    .multiplyScalar(swell(v.x, v.y, v.z))
    .multiply(SQUASH);
}
const jac = new Matrix3();
const ex = new Vector3();
const ey = new Vector3();
const ez = new Vector3();
/* The normal after the swelling: the inverse transpose of the warp's local
   slope, measured with small steps. */
function organicNormal(v: Vector3, n: Vector3) {
  const e = 1e-3;
  const d = (ax: Vector3, dx: number, dy: number, dz: number) =>
    ax
      .copy(organic(new Vector3(v.x + dx, v.y + dy, v.z + dz)))
      .sub(organic(new Vector3(v.x - dx, v.y - dy, v.z - dz)))
      .multiplyScalar(1 / (2 * e));
  d(ex, e, 0, 0);
  d(ey, 0, e, 0);
  d(ez, 0, 0, e);
  jac.set(ex.x, ey.x, ez.x, ex.y, ey.y, ez.y, ex.z, ey.z, ez.z);
  jac.invert().transpose();
  return n.clone().applyMatrix3(jac).normalize();
}

/* A random point on the rounded box before the swelling, with its normal:
   pick a face, then push the point onto the bevel radius around the inner
   box. */
function skinPoint(on: Vector3, n0: Vector3) {
  const axis = Math.floor(Math.random() * 3);
  const sign = Math.random() < 0.5 ? -1 : 1;
  const a = Math.random() - 0.5;
  const b = Math.random() - 0.5;
  if (axis === 0) on.set(sign * HALF, a, b);
  else if (axis === 1) on.set(a, sign * HALF, b);
  else on.set(a, b, sign * HALF);
  const cx = Math.max(-INNER, Math.min(INNER, on.x));
  const cy = Math.max(-INNER, Math.min(INNER, on.y));
  const cz = Math.max(-INNER, Math.min(INNER, on.z));
  n0.set(on.x - cx, on.y - cy, on.z - cz).normalize();
  on.set(cx, cy, cz).addScaledVector(n0, BEVEL);
}

const rand3 = (k: number) =>
  new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(k);

/* The crystals. Each one sits at a depth `s` along its ray from the centre
   (1 = on the skin). Most sit in a thin shell so the silhouette stays crisp,
   fewer fill the inside, and a few float just outside as a loose fringe.
   They are written inside out, so the skin draws over the core without any
   sorting. The first `glints` of the skin also get a second, larger sprite
   that can flare. */
function frostCloud(count: number, glints: number) {
  const depths = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    depths[i] =
      i % 20 === 0
        ? 1.004 + 0.05 * Math.pow(Math.random(), 1.6)
        : 1 - 0.94 * Math.pow(Math.random(), 3.4);
  }
  depths.sort();

  const home = new Float32Array(count * 3);
  const from = new Float32Array(count * 3);
  const surf = new Float32Array(count * 3);
  const facet = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const on = new Vector3();
  const n0 = new Vector3();
  for (let i = 0; i < count; i++) {
    const s = depths[i];
    skinPoint(on, n0);
    const n = organicNormal(on, n0);
    // Inner crystals scatter more freely; the skin stays tight.
    const loose = 0.004 + 0.03 * (1 - Math.min(1, s));
    const p = organic(on)
      .multiplyScalar(s)
      .add(rand3(loose * 2));
    const f = n.clone().add(rand3(2.4)).normalize();
    // Start out in the air, roughly on the crystal's own side, so the cloud
    // gathers rather than collapses through itself.
    const out = p
      .clone()
      .normalize()
      .add(rand3(1.5))
      .normalize()
      .multiplyScalar(0.55 + 1.05 * Math.random())
      .add(p);
    home.set([p.x, p.y, p.z], i * 3);
    from.set([out.x, out.y, out.z], i * 3);
    surf.set([n.x, n.y, n.z], i * 3);
    facet.set([f.x, f.y, f.z], i * 3);
    // size, phase, delay (inside lands first), swirl
    seed.set(
      [
        Math.random(),
        Math.random(),
        0.07 * Math.random() + 0.27 * Math.min(1, s),
        0.8 + 0.9 * Math.random(),
      ],
      i * 4,
    );
  }

  const make = (pick: number[] | null) => {
    const geo = new BufferGeometry();
    const take = (src: Float32Array, size: number) => {
      if (!pick) return src;
      const out = new Float32Array(pick.length * size);
      pick.forEach((j, k) => out.set(src.subarray(j * size, j * size + size), k * size));
      return out;
    };
    geo.setAttribute("position", new BufferAttribute(take(home, 3), 3));
    geo.setAttribute("aFrom", new BufferAttribute(take(from, 3), 3));
    geo.setAttribute("aSurf", new BufferAttribute(take(surf, 3), 3));
    geo.setAttribute("aFacet", new BufferAttribute(take(facet, 3), 3));
    geo.setAttribute("aSeed", new BufferAttribute(take(seed, 4), 4));
    geo.setAttribute("aDepth", new BufferAttribute(take(depths, 1), 1));
    return geo;
  };

  // Glints come from the skin only, spread evenly through it.
  const skin: number[] = [];
  for (let i = 0; i < count; i++) if (depths[i] > 0.965 && depths[i] < 1.01) skin.push(i);
  const step = Math.max(1, skin.length / glints);
  const pick: number[] = [];
  for (let k = 0; k < skin.length && pick.length < glints; k += step)
    pick.push(skin[Math.floor(k)]);

  const cloud = make(null);
  const sparks = make(pick);
  // Where each crystal goes in the current figure (xyz, plus when it sets
  // off) and the figure's normal there. Filled before each figure.
  for (const geo of [cloud, sparks]) {
    const n = geo.getAttribute("position").count;
    geo.setAttribute("aTarget", new BufferAttribute(new Float32Array(n * 4), 4));
    geo.setAttribute("aTargetN", new BufferAttribute(new Float32Array(n * 3), 3));
  }

  return { cloud, sparks, home, depths, seed, pick };
}

/* ---------- figures ---------- */

/* Now and then the cloud gathers into a figure and lets go again: a
   snowflake, a drop, a ring, a crystal. Each figure is a distance function.
   Its skin is sampled evenly, and every crystal keeps the depth it has in
   the lump, measured toward the figure's own middle (the spine of an arm,
   the core of the ring), so the figure has the same dense skin and thin
   inside as the lump. */

type Sdf = (x: number, y: number, z: number) => number;
type Figure = {
  sdf: Sdf;
  /** Half size of the box its skin is sampled in. */
  box: [number, number, number];
  /** How the figure is held in front of the camera at time t. */
  pose: (t: number, m: Matrix4) => Matrix4;
};

const ra = new Matrix4();
const rb = new Matrix4();

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const abx = bx - ax;
  const aby = by - ay;
  const h = Math.min(1, Math.max(0, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby)));
  return Math.hypot(px - ax - abx * h, py - ay - aby * h);
}

/* The flake's arms are not flat strips: each has a crest along its middle
   and thins toward its edges, like a real plate crystal, so the two sides
   of an arm take the light differently. */
const ROOF = 0.55;
const ROOF_N = 1 / Math.sqrt(1 + ROOF * ROOF);
const SIXTH = Math.PI / 3;
// One arm, pointing along x: spine, then two side branches at 60 degrees.
// [from x, from y, to x, to y, half width, half thickness on the crest]
const ARM: [number, number, number, number, number, number][] = [
  [0, 0, 0.74, 0, 0.042, 0.05],
  [0.34, 0, 0.34 + 0.2 * 0.5, 0.2 * 0.866, 0.031, 0.04],
  [0.54, 0, 0.54 + 0.13 * 0.5, 0.13 * 0.866, 0.027, 0.036],
];
function snowflake(x: number, y: number, z: number) {
  // Fold the plane into one twelfth, so a single arm draws all six.
  const r = Math.hypot(x, y);
  let a = Math.atan2(y, x);
  a -= SIXTH * Math.floor(a / SIXTH);
  a = Math.min(a, SIXTH - a);
  const px = r * Math.cos(a);
  const py = r * Math.sin(a);
  const az = Math.abs(z);
  // A small hexagonal heart, a touch thicker in the middle.
  let d = Math.max(px - 0.13, (az + 0.3 * r - 0.062) * 0.958);
  for (const [ax, ay, bx, by, w, hz] of ARM) {
    const s = segDist(px, py, ax, ay, bx, by);
    d = Math.min(d, Math.max(s - w, (az + ROOF * s - hz) * ROOF_N));
  }
  return d;
}

// A round cone: a full bottom and straight sides that meet in a fine tip.
function drop(x: number, y: number, z: number) {
  const r1 = 0.4;
  const r2 = 0.025;
  const h = 0.72;
  const qx = Math.hypot(x, z);
  const qy = y + 0.15;
  const b = (r1 - r2) / h;
  const a = Math.sqrt(1 - b * b);
  const k = -b * qx + a * qy;
  if (k < 0) return Math.hypot(qx, qy) - r1;
  if (k > a * h) return Math.hypot(qx, qy - h) - r2;
  return a * qx + b * qy - r1;
}

function ring(x: number, y: number, z: number) {
  return Math.hypot(Math.hypot(x, z) - 0.55, y) - 0.145;
}

// An octahedron drawn out along its upright axis, like a grown ice crystal.
const CRYSTAL_N = 1 / Math.sqrt(2 + 0.64 * 0.64);
function crystal(x: number, y: number, z: number) {
  return (Math.abs(x) + Math.abs(z) + 0.64 * Math.abs(y) - 0.5) * CRYSTAL_N;
}

/* Each figure faces the camera however far the lump has turned, and moves
   only a little while it is held: the flake turns in its own plane, the
   drop and the crystal turn about their upright axis so their faces catch
   the light in turn, the ring rocks. */
const FIGURES: Figure[] = [
  {
    sdf: snowflake,
    box: [0.8, 0.8, 0.075],
    pose: (t, m) =>
      m
        .makeRotationX(-0.22 + 0.06 * Math.sin(t * 0.5))
        .multiply(ra.makeRotationY(0.14 * Math.sin(t * 0.37)))
        .multiply(rb.makeRotationZ(0.3 + t * 0.06)),
  },
  {
    sdf: drop,
    box: [0.42, 0.62, 0.42],
    pose: (t, m) =>
      m
        .makeRotationX(-0.2)
        .multiply(ra.makeRotationZ(0.06 * Math.sin(t * 0.4)))
        .multiply(rb.makeRotationY(t * 0.3)),
  },
  {
    sdf: ring,
    box: [0.71, 0.16, 0.71],
    pose: (t, m) =>
      m
        .makeRotationX(0.92 + 0.07 * Math.sin(t * 0.45))
        .multiply(ra.makeRotationZ(-0.18))
        .multiply(rb.makeRotationY(t * 0.2)),
  },
  {
    sdf: crystal,
    box: [0.51, 0.79, 0.51],
    pose: (t, m) =>
      m
        .makeRotationX(-0.34)
        .multiply(ra.makeRotationZ(0.05 * Math.sin(t * 0.4)))
        .multiply(rb.makeRotationY(0.5 + t * 0.32)),
  },
];

type Sampled = { pos: Float32Array; nrm: Float32Array; reach: number };

/* Samples one figure, a few hundred crystals per step, so the work spreads
   over many frames and never stalls the turning cloud. Points are drawn in
   a thin band around the skin (which keeps them even over its area) and
   pulled onto it; a crystal with depth s below 1 then moves inward along
   the normal by (1 - s) of the way to the figure's middle. */
function* sampleFigure(fig: Figure, depths: Float32Array, out: Sampled) {
  const { sdf, box } = fig;
  const g = [0, 0, 0];
  const e = 1e-3;
  // Gradient from four samples on a tetrahedron.
  const grad = (x: number, y: number, z: number) => {
    const a = sdf(x + e, y - e, z - e);
    const b = sdf(x - e, y - e, z + e);
    const c = sdf(x - e, y + e, z - e);
    const d = sdf(x + e, y + e, z + e);
    g[0] = (a - b - c + d) / (4 * e);
    g[1] = (-a - b + c + d) / (4 * e);
    g[2] = (-a + b - c + d) / (4 * e);
    return Math.max(Math.hypot(g[0], g[1], g[2]), 1e-6);
  };
  const BAND = 0.008;
  const STEP = 0.012;
  let reach = 0;
  for (let i = 0; i < depths.length; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let f = 1;
    while (Math.abs(f) > BAND) {
      x = (Math.random() * 2 - 1) * box[0];
      y = (Math.random() * 2 - 1) * box[1];
      z = (Math.random() * 2 - 1) * box[2];
      f = sdf(x, y, z);
    }
    for (let k = 0; k < 2; k++) {
      const l = grad(x, y, z);
      const t = f / (l * l);
      x -= g[0] * t;
      y -= g[1] * t;
      z -= g[2] * t;
      f = sdf(x, y, z);
    }
    const l = grad(x, y, z);
    const nx = g[0] / l;
    const ny = g[1] / l;
    const nz = g[2] / l;
    const s = depths[i];
    let middle = 0;
    if (s < 1) {
      // Walk inward until the distance stops falling: that is the middle.
      let best = f;
      for (let d = STEP; d < 0.62; d += STEP) {
        const v = sdf(x - nx * d, y - ny * d, z - nz * d);
        if (v < best) {
          best = v;
          middle = d;
        } else if (v > best + 1e-4) break;
      }
      const inward = (1 - s) * middle;
      x -= nx * inward;
      y -= ny * inward;
      z -= nz * inward;
    } else {
      const outward = (s - 1) * 0.6;
      x += nx * outward;
      y += ny * outward;
      z += nz * outward;
    }
    // The same loose scatter as in the lump, kept inside thin parts.
    const loose = (0.004 + 0.03 * (1 - Math.min(1, s))) * Math.min(1, middle / 0.25 + 0.15);
    x += (Math.random() - 0.5) * loose * 2;
    y += (Math.random() - 0.5) * loose * 2;
    z += (Math.random() - 0.5) * loose * 2;
    out.pos.set([x, y, z], i * 3);
    out.nrm.set([nx, ny, nz], i * 3);
    reach = Math.max(reach, Math.hypot(x, y, z));
    if (i % 256 === 255) yield;
  }
  out.reach = reach;
}

// Puts the k-th smallest (along one axis) at idx[k], smaller ones before it
// and larger ones after it. Range lo..hi is inclusive.
function select(
  idx: Int32Array,
  pts: Float32Array,
  axis: number,
  lo: number,
  hi: number,
  k: number,
) {
  while (hi > lo) {
    const pivot = pts[idx[(lo + hi) >> 1] * 3 + axis];
    let i = lo;
    let j = hi;
    while (i <= j) {
      while (pts[idx[i] * 3 + axis] < pivot) i++;
      while (pts[idx[j] * 3 + axis] > pivot) j--;
      if (i <= j) {
        const t = idx[i];
        idx[i] = idx[j];
        idx[j] = t;
        i++;
        j--;
      }
    }
    if (k <= j) hi = j;
    else if (k >= i) lo = i;
    else break;
  }
}

/* Which crystal goes to which point of the figure. Both sets are seen from
   the camera, and both are split in half along the figure's widest axis,
   then each half again, until single pairs remain. Neighbours in the lump
   end up neighbours in the figure, so the cloud flows into the figure as
   one body instead of scrambling. Each depth band is matched on its own,
   so skin goes to skin and the inside to the inside. */
function* matchFigure(src: Float32Array, dst: Float32Array, bands: number[], out: Int32Array) {
  const n = out.length;
  const ia = new Int32Array(n);
  const ib = new Int32Array(n);
  for (let i = 0; i < n; i++) ia[i] = ib[i] = i;
  const stack: number[] = [];
  for (let b = 0; b + 1 < bands.length; b++) stack.push(bands[b], bands[b + 1]);
  let work = 0;
  while (stack.length) {
    const hi = stack.pop() as number;
    const lo = stack.pop() as number;
    if (hi - lo <= 1) {
      if (hi > lo) out[ia[lo]] = ib[lo];
      continue;
    }
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (let k = lo; k < hi; k++) {
      const j = ib[k] * 3;
      x0 = Math.min(x0, dst[j]);
      x1 = Math.max(x1, dst[j]);
      y0 = Math.min(y0, dst[j + 1]);
      y1 = Math.max(y1, dst[j + 1]);
      z0 = Math.min(z0, dst[j + 2]);
      z1 = Math.max(z1, dst[j + 2]);
    }
    const wx = x1 - x0;
    const wy = y1 - y0;
    const axis = wx >= wy && wx >= z1 - z0 ? 0 : wy >= z1 - z0 ? 1 : 2;
    const mid = (lo + hi) >> 1;
    select(ia, src, axis, lo, hi - 1, mid);
    select(ib, dst, axis, lo, hi - 1, mid);
    stack.push(lo, mid, mid, hi);
    work += hi - lo;
    if (work > 8000) {
      work = 0;
      yield;
    }
  }
}

// Rotates every point of a packed xyz list by the rotation part of m.
function rotateAll(src: Float32Array, m: Matrix4, out: Float32Array) {
  const e = m.elements;
  for (let i = 0; i < src.length; i += 3) {
    const x = src[i];
    const y = src[i + 1];
    const z = src[i + 2];
    out[i] = e[0] * x + e[4] * y + e[8] * z;
    out[i + 1] = e[1] * x + e[5] * y + e[9] * z;
    out[i + 2] = e[2] * x + e[6] * y + e[10] * z;
  }
}

/* ---------- shaders ---------- */

/* The cut. A swipe is not looked up segment by segment for every crystal:
   it is painted into a small screen space field that lives on the GPU and
   is stepped once per frame. Each texel keeps three numbers:

     b  how deep the cut wants to be here. The stroke paints a ridge along
        its path (highest on the line, falling off linearly to the sides),
        which then sinks at a constant rate and blurs a little, so the cut
        narrows evenly from its edges, like powder running back in.
     r  how deep it actually is. It follows b on a critically damped
        spring, so the powder takes a moment to give way and settles back
        without a snap or an overshoot.
     g  the speed of r, used for the small puff while the cut opens.

   A crystal reads the field where it would sit undisturbed and moves
   downhill, away from the ridge, so every crystal near the line lands on
   the same edge: one clean, straight channel instead of a row of holes. */
const FIELD_SIZE = 256;
// Width of the disturbed band and of the open channel, as a share of the
// canvas height. The band must stay wider than 1.6 times the channel, or
// crystals further out would overtake the ones nearer the line.
const CUT_REACH = 0.075;
const CUT_OPEN = 0.021;
// Peak depth of a full swipe; above 1.25 the channel is fully open, so the
// rest is a short hold before it starts to close.
const CUT_PEAK = 1.32;
// How fast the painted ridge sinks, per second. A full swipe is closed after
// about 2.2 s.
const CUT_SINK = 0.6;
const CUT_SPRING = 20;

const FIELD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FIELD_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform float uDt;
  uniform float uBlur;
  uniform vec4 uSeg;
  uniform vec2 uSegS;
  uniform float uPaint;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uPrev, vUv);
    float want = c.b;
    // A light blur rounds the ends and the ridge as the cut heals.
    float around =
      texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).b +
      texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).b +
      texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).b +
      texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).b;
    want += (around * 0.25 - want) * uBlur;
    // Sinking at a constant rate keeps the slope of the ridge, so the
    // channel narrows evenly instead of fading in place.
    want = max(want - ${CUT_SINK.toFixed(3)} * uDt, 0.0);
    if (uPaint > 0.5) {
      vec2 k = vec2(uAspect, 1.0);
      vec2 p = vUv * k;
      vec2 a = uSeg.xy * k;
      vec2 ab = uSeg.zw * k - a;
      float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
      float d = length(p - a - ab * h);
      float s = mix(uSegS.x, uSegS.y, h);
      want = max(want, s * max(0.0, 1.0 - d / ${CUT_REACH.toFixed(4)}));
    }
    // Critically damped spring towards the wanted depth, solved exactly for
    // this step, so it stays stable at any frame rate.
    float w = ${CUT_SPRING.toFixed(1)};
    float x0 = c.r - want;
    float k0 = c.g + w * x0;
    float e = exp(-w * uDt);
    float x = (x0 + k0 * uDt) * e;
    float v = (c.g - w * k0 * uDt) * e;
    gl_FragColor = vec4(want + x, v, want, 1.0);
  }
`;

/* Where a crystal is this frame: on its way in, then home with its own small
   drift and a breath that runs outward through the cloud, or on its way to
   or held in a figure. The cut moves the crystals in view space, so it
   works the same from every angle and in every figure. */
const PLACE = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aSurf;
  attribute vec3 aFacet;
  attribute vec4 aSeed;
  attribute float aDepth;
  attribute vec4 aTarget;
  attribute vec3 aTargetN;
  uniform float uTime;
  uniform float uMorph;
  uniform mat3 uFace;
  uniform float uReveal;
  uniform float uDrift;
  uniform vec2 uTan;
  uniform sampler2D uField;
  uniform vec2 uFieldTexel;
  uniform float uAspect;
  // Set by viewPos: crystals that sit right on the line of a cut are hidden,
  // since they may still swap sides there, and cutDepth says how deep a cut
  // runs through this spot (0 when there is none).
  float cutFade;
  float cutDepth;
  // How far this crystal is on its way into the current figure, set by
  // placeCrystal.
  float morphK;

  vec3 placeCrystal(out float arrived) {
    float local = clamp((uReveal - aSeed.z) / 0.62, 0.0, 1.0);
    arrived = local;
    float e = 1.0 - pow(1.0 - local, 4.0);
    // Crystals near the figure's middle set off first, so a figure grows
    // out to its tips and melts back from them. Each one eases in and out
    // on its own, without any overshoot.
    float m = clamp((uMorph - 0.34 * aTarget.w) / 0.66, 0.0, 1.0);
    m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
    morphK = m;
    vec3 p = mix(aFrom, mix(position, uFace * aTarget.xyz, m), e);
    // A slow curl around the upright axis on the way in.
    float a = (1.0 - e) * aSeed.w;
    float c = cos(a);
    float s = sin(a);
    p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
    float ph = aSeed.y * 6.2831;
    float breath = 0.016 * sin(uTime * 0.75 - aDepth * 4.0);
    vec3 drift = vec3(
      sin(uTime * 0.53 + ph),
      sin(uTime * 0.41 + ph * 1.7),
      sin(uTime * 0.61 + ph * 2.3)
    ) * (0.005 + 0.012 * aSeed.x + 0.02 * (1.0 - min(aDepth, 1.0)));
    // In flight the crystals loosen a little, like powder carried by air.
    drift *= mix(1.0, 0.30, m) + 2.0 * m * (1.0 - m);
    return p * (1.0 + breath * uDrift * e * mix(1.0, 0.25, m)) + drift * uDrift * e;
  }

  vec3 surfaceNormal() {
    vec3 n = mix(normalize(aSurf), uFace * aTargetN, morphK);
    return n / max(length(n), 1e-4);
  }

  vec4 viewPos(vec3 p) {
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    cutFade = 1.0;
    cutDepth = 0.0;
    vec4 clip = projectionMatrix * mv;
    vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
    vec4 f = texture2D(uField, uv);
    float s = f.r * mix(1.0, 0.88, uMorph);
    cutDepth = s;
    if (s < 0.004) return mv;

    // Downhill on the ridge, measured with the aspect taken out so the
    // direction is square to the stroke on any canvas.
    vec2 e = uFieldTexel;
    vec2 g = vec2(
      texture2D(uField, uv + vec2(e.x, 0.0)).r - texture2D(uField, uv - vec2(e.x, 0.0)).r,
      texture2D(uField, uv + vec2(0.0, e.y)).r - texture2D(uField, uv - vec2(0.0, e.y)).r
    ) / (2.0 * e);
    g.x /= uAspect;
    float slope = length(g);
    vec2 away = -g / max(slope, 1e-5);

    // A step back towards the ridge: if the field does not rise there, the
    // crystal sits on the line itself and fades out until it has settled
    // on one side.
    float back = e.y * 1.6;
    float up = texture2D(uField, uv - vec2(away.x / uAspect, away.y) * back).r - s;
    float onLine = clamp(up / max(slope * back, 1e-5), -1.0, 1.0);
    cutFade = mix(1.0, smoothstep(-0.1, 0.75, onLine), smoothstep(0.03, 0.2, s));

    // How far it steps aside: eased in and out of the depth, so the edge
    // of the disturbed band blends into still powder and a closing cut
    // starts and ends softly. Every crystal goes at least the full width,
    // which keeps the channel clean; a few fine ones are thrown further and
    // drift up a touch, and all of them overshoot a little while the cut
    // is still opening.
    float h = fract(aSeed.y * 13.71 + aSeed.w * 5.13);
    float h2 = fract(aSeed.y * 7.37 + aSeed.x * 3.91);
    // About one crystal in six lets go early as the cut heals and runs back
    // into the channel ahead of the walls, like powder trickling in.
    float late = step(0.83, h2) * (0.35 + 0.65 * fract(h2 * 17.3));
    float x = clamp((s - 0.45 * late) / (1.25 - 0.45 * late), 0.0, 1.0);
    float open = mix(x, x * x * (3.0 - 2.0 * x), 0.6);
    float fine = step(0.86, h) * (1.0 - aSeed.x);
    float puff = clamp(f.g / ${CUT_SPRING.toFixed(1)}, 0.0, 1.0);
    // The walls are not ruled lines: the width wanders slowly along the cut.
    float wander = sin(uv.x * 71.0 + uv.y * 29.0) * sin(uv.y * 53.0 - uv.x * 37.0 + 1.3);
    float reach = ${CUT_OPEN.toFixed(4)} * (1.0 + 0.14 * wander) * (open * (1.0 + 0.16 * aSeed.y + 0.85 * fine) + puff * (0.35 + 1.6 * fine));
    vec2 shift = vec2(away.x / uAspect, away.y) * reach * 2.0;
    shift.y += ${CUT_OPEN.toFixed(4)} * fine * (0.5 * open + 1.2 * puff);
    vec2 toView = uTan * -mv.z;
    mv.xy += shift * toView;
    // A little depth, so the walls of the cut read as loose crystals.
    mv.z += length(shift * toView) * (h - 0.5) * 0.9;
    return mv;
  }
`;

const CRYSTAL_VERT = /* glsl */ `
  uniform vec3 uCam;
  uniform vec3 uLight;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uLightTone;
  uniform float uGlow;
  uniform float uSpark;
  uniform float uPx;
  varying vec3 vBody;
  varying vec3 vFace;
  varying float vAlpha;
  varying float vSpec;
  ${PLACE}
  void main() {
    float arrived;
    vec3 p = placeCrystal(arrived);
    vec3 N = surfaceNormal();
    vec3 V = normalize(uCam - p);
    vec3 L = normalize(uLight);
    vec3 H = normalize(L + V);
    float skin = smoothstep(0.72, 0.97, aDepth);
    float facing = dot(N, V);

    // Each crystal has a darker body and a lit face. On a pale ground a
    // crystal that is only white disappears, so even the brightest keeps a
    // cool blue grey edge, and the faces away from the key light go deep
    // slate. That split carries the form of the lump.
    float wrapL = pow(clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0), 1.4);
    wrapL = mix(0.45, wrapL, skin);
    vec3 shade = vec3(0.416, 0.453, 0.558);
    vec3 lit = vec3(0.809, 0.831, 0.894);
    vec3 face = mix(shade, lit, wrapL);
    vec3 body = mix(shade * 0.9, vec3(0.653, 0.681, 0.765), wrapL);
    // Along the outline the shell is seen edge on: a touch darker, so the
    // silhouette stays crisp against the background.
    float edge = (1.0 - smoothstep(0.0, 0.45, abs(facing))) * skin;
    face = mix(face, body, edge * 0.5);

    // Core light: crystals near the middle take the accent, the very centre
    // lifts to its pale tone. The light is carried by crystals, not a blur.
    float r2 = dot(p, p);
    float g = exp(-r2 * 6.5) * uGlow;
    float hot = exp(-r2 * 20.0) * uGlow;
    // In a figure the light steps back a little, so its faces and arms keep
    // their own light and shade.
    float figureLight = 1.0 - 0.35 * morphK;
    float tint = clamp(g * 1.5, 0.0, 0.92) * figureLight;
    vec3 glowCol = mix(uMid, uLightTone, smoothstep(0.2, 0.85, hot));
    face = mix(face, mix(glowCol, vec3(1.0), smoothstep(0.45, 1.0, hot) * 0.7), tint);
    body = mix(body, mix(uDeep, uMid, 0.6), tint * 0.85);

    // The skin in front of the core is lit from behind, like milky ice held
    // against a lamp: paler and tinted, so the middle glows instead of
    // turning into the densest, darkest spot.
    vec3 axis = normalize(uCam);
    vec3 perp = p - dot(p, axis) * axis;
    float through = exp(-dot(perp, perp) * 7.0) * uGlow * skin * step(0.0, dot(p, axis)) * figureLight;
    face = mix(face, mix(uLightTone, vec3(1.0), 0.25), through * 0.8);
    body = mix(body, uMid, through * 0.7);

    // Crystals on the far side are seen through the glow: fainter and
    // tinted, so the light sits in front of them.
    float behind = (1.0 - smoothstep(-0.4, 0.05, dot(p, normalize(uCam)))) * skin;
    // A figure can be thin (the flake is a plate), so there the side that
    // faces away is what lies behind.
    behind = mix(behind, (1.0 - smoothstep(-0.3, 0.1, facing)) * skin, morphK);
    face = mix(face, uMid, behind * 0.3 * uGlow);
    body = mix(body, uMid, behind * 0.3 * uGlow);

    float tw = 0.5 + 0.5 * sin(uTime * (1.6 + 4.0 * aSeed.x) + aSeed.y * 40.0);
    vSpec = pow(max(dot(normalize(aFacet), H), 0.0), 6.0) * smoothstep(0.0, 0.3, facing) * skin * tw * uSpark;

    vFace = face;
    vBody = body;
    vAlpha = mix(0.72, 0.97, max(skin, tint)) * (1.0 - behind * 0.72) * smoothstep(0.0, 0.3, arrived);

    vec4 mv = viewPos(p);
    vAlpha *= cutFade;
    gl_Position = projectionMatrix * mv;
    float size = 1.1 + 1.5 * aSeed.x * aSeed.x * aSeed.x + 0.4 * tint;
    gl_PointSize = uPx * size * (5.7 / -mv.z) * (1.0 + 0.7 * vSpec);
  }
`;

const CRYSTAL_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vBody;
  varying vec3 vFace;
  varying float vAlpha;
  varying float vSpec;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    // A hard round crystal: the lit face in the middle, its darker body as a
    // thin ring, and only a hair of soft edge. Crisp at any size, no bloom.
    float disc = 1.0 - smoothstep(0.7, 0.92, d);
    float face = 1.0 - smoothstep(0.5, 0.78, d);
    vec3 c = mix(vBody, vFace, face);
    c = mix(c, vec3(1.0), clamp(vSpec * 2.2, 0.0, 1.0) * face);
    float a = disc * vAlpha;
    gl_FragColor = vec4(c * a, a);
  }
`;

const SPARK_VERT = /* glsl */ `
  uniform vec3 uCam;
  uniform vec3 uLight;
  uniform float uSpark;
  uniform float uPx;
  varying float vFlash;
  ${PLACE}
  void main() {
    float arrived;
    vec3 p = placeCrystal(arrived);
    vec3 V = normalize(uCam - p);
    vec3 H = normalize(normalize(uLight) + V);
    float facing = smoothstep(0.05, 0.35, dot(surfaceNormal(), V));
    float tw = 0.35 + 0.65 * sin(uTime * (2.2 + 4.5 * aSeed.x) + aSeed.y * 31.0);
    vFlash = pow(max(dot(normalize(aFacet), H), 0.0), 3.2) * facing * max(tw, 0.0) * uSpark;
    vec4 mv = viewPos(p);
    // Glints on the freshly cut walls would throw their rays across the
    // channel, so they rest until it has closed.
    vFlash *= cutFade * (1.0 - 0.9 * smoothstep(0.0, 0.25, cutDepth));
    gl_Position = projectionMatrix * mv;
    gl_PointSize = vFlash > 0.035 ? uPx * min(6.0 + 40.0 * pow(vFlash, 1.2), 34.0) : 0.0;
  }
`;

const SPARK_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uLightTone;
  uniform vec3 uMid;
  varying float vFlash;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    // A hard pin of light with two hair thin rays. Thin rays keep it crisp
    // instead of a soft bloom.
    float r = length(uv);
    // A small hard pin with two long hair thin rays: a star of light, not a
    // bubble. The rays carry the sparkle on the pale ground; the pin keeps a
    // touch of the accent so it does not dissolve into white.
    float pin = 1.0 - smoothstep(0.035, 0.07, r);
    float rays = exp(-abs(uv.x) * 90.0) * (1.0 - smoothstep(0.0, 0.46, abs(uv.y)))
               + exp(-abs(uv.y) * 90.0) * (1.0 - smoothstep(0.0, 0.46, abs(uv.x)));
    float k = clamp(vFlash * 2.4, 0.0, 1.0);
    // White heart, rays in the accent: on a pale ground white rays vanish,
    // tinted ones still draw the star.
    vec3 c = mix(uMid * 0.92, vec3(1.0), pin);
    float a = clamp(pin + rays, 0.0, 1.0) * k;
    gl_FragColor = vec4(c * a, a);
  }
`;

/* The light in the middle, drawn first as a flat disc that always faces the
   camera. The crystals around it carry the shape; this only fills the gaps
   between them with colour. */
const CORE_VERT = /* glsl */ `
  uniform float uSize;
  varying vec2 vUv;
  void main() {
    vUv = position.xy;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mv.xy += position.xy * uSize;
    gl_Position = projectionMatrix * mv;
  }
`;

const CORE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uMid;
  uniform vec3 uLightTone;
  uniform float uGlow;
  varying vec2 vUv;
  void main() {
    float r2 = dot(vUv, vUv) * 4.0;
    float broad = exp(-r2 * 4.2);
    float heart = exp(-r2 * 16.0);
    vec3 c = mix(uMid, uLightTone, heart * 0.85);
    float a = (broad * 0.26 + heart * 0.34) * uGlow;
    gl_FragColor = vec4(c * a, a);
  }
`;

/* ---------- scene ---------- */

// Rest pose: tipped forward and rolled a little, so the top catches the key
// light and the shape reads as a lump, not a disc.
const TILT_X = 0.5;
const TILT_Z = -0.2;
const REST_SPIN = 0.62;
// One turn in about 40 s.
const SPIN_SPEED = 0.16;
const LEAN = 0.12;
const REVEAL_SECONDS = 1.35;
// Short rests, fluid morphs and readable holds keep the symbols coming.
const FIRST_REST_SECONDS = 0.65;
const REST_SECONDS = 0.35;
const FLOW_SECONDS = 1.15;
const HOLD_SECONDS = 1.35;
// Matched with the lump as it stands shortly before the flow, so the
// pairing still fits the turned cloud when it sets off.
const MATCH_LEAD = 0.65;
// Depth bands that are matched separately, skin to skin, inside to inside.
const BAND_EDGES = [0.5, 0.75, 0.9, 0.96, 0.985, 1];
const FOV = 24;
const KEY_LIGHT = new Vector3(-0.55, 0.75, 0.55).normalize();

type FrostScene = { dispose: () => void; play: () => void };
type PointerState = { x: number; y: number; cx: number; cy: number; active: boolean };

// Fewer crystals on narrow screens: the shape is smaller there, so the same
// density needs fewer of them, and phones get the lighter load.
function crystalCount() {
  const w = window.innerWidth;
  if (w < 640) return 24000;
  if (w < 1100) return 36000;
  return 54000;
}

function buildScene(
  host: HTMLDivElement,
  opts: {
    accent: string;
    dark: boolean;
    reduce: boolean;
    pointer: RefObject<PointerState>;
    onReady: () => void;
  },
): FrostScene {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, 5.7);

  const colors = palette(opts.accent);
  const v3 = (c: [number, number, number]) => new Vector3(c[0], c[1], c[2]);

  const count = crystalCount();
  // Glints grow more slowly than the crystals, so the sparkle stays as
  // sparse as before while the body gets denser.
  const { cloud, sparks, home, depths, seed, pick } = frostCloud(count, Math.round(count * 0.42));

  /* The cut field: two half float targets that take turns, one read while
     the other is written. Without float targets the cut simply stays off. */
  const fieldOk =
    renderer.extensions.has("EXT_color_buffer_float") ||
    renderer.extensions.has("EXT_color_buffer_half_float");
  const makeField = () =>
    new WebGLRenderTarget(FIELD_SIZE, FIELD_SIZE, {
      type: HalfFloatType,
      format: RGBAFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
  let fieldRead = makeField();
  let fieldWrite = makeField();

  // One set of uniforms for every layer, so all read the same light, eye,
  // clock and pointer.
  const shared = {
    uTime: { value: 2.4 },
    uReveal: { value: opts.reduce ? 1 : 0 },
    uDrift: { value: opts.reduce ? 0 : 1 },
    uTan: { value: new Vector2(1, 1) },
    uField: { value: fieldRead.texture },
    uFieldTexel: { value: new Vector2(1 / FIELD_SIZE, 1 / FIELD_SIZE) },
    uAspect: { value: 1 },
    uCam: { value: new Vector3() },
    uLight: { value: new Vector3() },
    uGlow: { value: opts.reduce ? (opts.dark ? 0.30 : 1) : 0 },
    uSpark: { value: opts.reduce ? (opts.dark ? 0.45 : 1) : 0 },
    uPx: { value: dpr },
    uMid: { value: v3(colors.mid) },
    uDeep: { value: v3(colors.deep) },
    uLightTone: { value: v3(colors.light) },
    uMorph: { value: 0 },
    uFace: { value: new Matrix3() },
  };

  const coreGeo = new PlaneGeometry(1, 1);
  const coreMat = new ShaderMaterial({
    vertexShader: CORE_VERT,
    fragmentShader: CORE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    premultipliedAlpha: true,
    uniforms: { ...shared, uSize: { value: 1.15 } },
  });
  const core = new Mesh(coreGeo, coreMat);
  core.renderOrder = 0;

  const crystalMat = new ShaderMaterial({
    vertexShader: CRYSTAL_VERT,
    fragmentShader: CRYSTAL_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    premultipliedAlpha: true,
    uniforms: shared,
  });
  const crystals = new Points(cloud, crystalMat);
  crystals.renderOrder = 1;
  crystals.frustumCulled = false;

  const sparkMat = new ShaderMaterial({
    vertexShader: SPARK_VERT,
    fragmentShader: SPARK_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    premultipliedAlpha: true,
    uniforms: shared,
  });
  const glints = new Points(sparks, sparkMat);
  glints.renderOrder = 2;
  glints.frustumCulled = false;

  // lean (pointer) > tilt (fixed axis) > spin (turns) > frost
  const lean = new Group();
  const tilt = new Group();
  const spin = new Group();
  tilt.rotation.set(TILT_X, 0, TILT_Z);
  spin.rotation.y = REST_SPIN;
  spin.add(core, crystals, glints);
  tilt.add(spin);
  lean.add(tilt);
  scene.add(lean);

  const fieldMat = new ShaderMaterial({
    vertexShader: FIELD_VERT,
    fragmentShader: FIELD_FRAG,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
    uniforms: {
      uPrev: { value: fieldRead.texture },
      uTexel: { value: new Vector2(1 / FIELD_SIZE, 1 / FIELD_SIZE) },
      uAspect: shared.uAspect,
      uDt: { value: 0 },
      uBlur: { value: 0 },
      uSeg: { value: new Vector4() },
      uSegS: { value: new Vector2() },
      uPaint: { value: 0 },
    },
  });
  const fieldGeo = new PlaneGeometry(2, 2);
  const fieldQuad = new Mesh(fieldGeo, fieldMat);
  fieldQuad.frustumCulled = false;
  const fieldScene = new Scene();
  fieldScene.add(fieldQuad);
  const fieldCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // Start both from a healed, all zero field.
  if (fieldOk) {
    for (const target of [fieldRead, fieldWrite]) {
      renderer.setRenderTarget(target);
      renderer.clear();
    }
    renderer.setRenderTarget(null);
  }

  const inverse = new Matrix4();
  const syncUniforms = () => {
    lean.updateMatrixWorld(true);
    inverse.copy(crystals.matrixWorld).invert();
    shared.uCam.value.copy(camera.position).applyMatrix4(inverse);
    shared.uLight.value.copy(KEY_LIGHT).transformDirection(inverse);
  };

  let running = false;
  let onScreen = false;
  let last = 0;
  let time = 2.4;
  let revealStart = -1;
  let reveal = opts.reduce ? 1 : 0;
  let leanX = 0;
  let leanY = 0;
  let turned = 0;
  // The stroke as the field sees it: the last pointer sample in clip space,
  // whether it was over the canvas, and the depth painted there.
  let prevX = 0;
  let prevY = 0;
  let prevOk = false;
  let prevDepth = 0;
  let speed = 0;
  let sinceMove = 0;
  // A rough copy of the deepest cut still open, kept on this side so the
  // cloud can hold still while it is cut and the field can rest once healed.
  let cutLevel = 0;
  let hold = 0;
  let quiet = 99;
  let lastCx = 0;
  let lastCy = 0;

  /* The figure cycle. Each figure is sampled once, the first time it comes
     up, and kept; the pairing with the crystals is made fresh just before
     each flow. Both run as small steps inside the frame loop, so they only
     work while the section is on screen, like everything else here. */
  let stage: "rest" | "in" | "hold" | "out" = "rest";
  let stageTime = 0;
  let restFor = FIRST_REST_SECONDS;
  let figure = 0;
  let ready = -1;
  let morph = 0;
  let figurePoseTime = 0;
  let job: Generator<boolean | void> | null = null;
  const sampled: (Sampled | null)[] = FIGURES.map(() => null);
  const match = new Int32Array(count);
  const seen3 = new Float32Array(count * 3);
  const posed = new Float32Array(count * 3);
  const bands = [0];
  for (let i = 0, b = 0; i < count; i++) {
    while (b < BAND_EDGES.length && depths[i] >= BAND_EDGES[b]) {
      bands.push(i);
      b++;
    }
  }
  bands.push(count);
  const turnM = new Matrix4();
  const spinM = new Matrix4();
  const poseM = new Matrix4();
  const faceM = new Matrix4();
  // Rotation of the lump inside the frame the pointer leans: tilt, then spin.
  const turnNow = () =>
    turnM.makeRotationFromEuler(tilt.rotation).multiply(spinM.makeRotationFromEuler(spin.rotation));

  function* prepare(f: number): Generator<boolean | void> {
    let shape = sampled[f];
    if (!shape) {
      shape = { pos: new Float32Array(count * 3), nrm: new Float32Array(count * 3), reach: 1 };
      yield* sampleFigure(FIGURES[f], depths, shape);
      sampled[f] = shape;
    }
    while (stageTime < restFor - MATCH_LEAD) yield true;
    rotateAll(home, turnNow(), seen3);
    figurePoseTime = 0;
    rotateAll(shape.pos, FIGURES[f].pose(figurePoseTime, poseM), posed);
    yield;
    yield* matchFigure(seen3, posed, bands, match);
    const target = cloud.getAttribute("aTarget") as BufferAttribute;
    const targetN = cloud.getAttribute("aTargetN") as BufferAttribute;
    const t4 = target.array as Float32Array;
    const n3 = targetN.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const j = match[i] * 3;
      const x = shape.pos[j];
      const y = shape.pos[j + 1];
      const z = shape.pos[j + 2];
      // Sets off by its distance from the figure's middle, with a little
      // scatter so no hard front shows.
      const wait = 0.82 * Math.min(1, Math.hypot(x, y, z) / shape.reach) + 0.18 * seed[i * 4 + 1];
      t4.set([x, y, z, wait], i * 4);
      n3.set(shape.nrm.subarray(j, j + 3), i * 3);
    }
    const sparkTarget = sparks.getAttribute("aTarget") as BufferAttribute;
    const sparkTargetN = sparks.getAttribute("aTargetN") as BufferAttribute;
    const s4 = sparkTarget.array as Float32Array;
    const s3 = sparkTargetN.array as Float32Array;
    pick.forEach((i, k) => {
      s4.set(t4.subarray(i * 4, i * 4 + 4), k * 4);
      s3.set(n3.subarray(i * 3, i * 3 + 3), k * 3);
    });
    for (const attr of [target, targetN, sparkTarget, sparkTargetN]) attr.needsUpdate = true;
    ready = f;
  }

  // Runs the current job for a few milliseconds. The step cap keeps it
  // finite where the clock does not move during a frame.
  const work = () => {
    const until = performance.now() + 6;
    for (let n = 0; job && n < 48; n++) {
      const r = job.next();
      if (r.done) job = null;
      else if (r.value === true || performance.now() > until) break;
    }
  };

  const cycle = (dt: number) => {
    stageTime += dt;
    if (stage === "rest") {
      if (!job && ready !== figure) job = prepare(figure);
      if (ready === figure && stageTime >= restFor) {
        stage = "in";
        stageTime = 0;
      }
    } else if (stage === "in") {
      morph = Math.min(1, stageTime / FLOW_SECONDS);
      if (morph >= 1) {
        stage = "hold";
        stageTime = 0;
      }
    } else if (stage === "hold") {
      if (stageTime >= HOLD_SECONDS) {
        stage = "out";
        stageTime = 0;
      }
    } else {
      morph = Math.max(0, 1 - stageTime / FLOW_SECONDS);
      if (morph <= 0) {
        stage = "rest";
        stageTime = 0;
        restFor = REST_SECONDS;
        figure = (figure + 1) % FIGURES.length;
      }
    }
    work();
  };

  const stepField = (dt: number, paint: boolean) => {
    const u = fieldMat.uniforms;
    u.uPrev.value = fieldRead.texture;
    u.uDt.value = dt;
    u.uBlur.value = 1 - Math.exp(-dt * 8);
    u.uPaint.value = paint ? 1 : 0;
    renderer.setRenderTarget(fieldWrite);
    renderer.render(fieldScene, fieldCam);
    renderer.setRenderTarget(null);
    const done = fieldRead;
    fieldRead = fieldWrite;
    fieldWrite = done;
    shared.uField.value = fieldRead.texture;
  };

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    if (revealStart >= 0 && reveal < 1) {
      reveal = Math.min(1, Math.max(0, (now - revealStart) / 1000 / REVEAL_SECONDS));
    }
    // The cloud gathers from a touch smaller and further turned. While a
    // cut is open it nearly stops turning and leaning, so the crystals do
    // not drift through the channel and swap sides.
    const settle = 1 - Math.pow(1 - reveal, 3);
    hold += (smoothstep(0.05, 0.6, cutLevel) - hold) * (1 - Math.exp(-dt * 4));
    turned += dt * SPIN_SPEED * (1 - 0.75 * hold);
    spin.rotation.y = REST_SPIN + turned - (1 - settle) * 0.9;
    spin.scale.setScalar(0.92 + 0.08 * settle);
    spin.position.y = Math.sin(time * 0.7) * 0.03;

    const p = opts.pointer.current ?? { x: 0, y: 0, cx: 0, cy: 0, active: false };
    const k = 1 - Math.exp(-dt * 3 * (1 - 0.7 * hold));
    leanX += ((p.active ? p.y * LEAN : 0) - leanX) * k;
    leanY += ((p.active ? p.x * LEAN : 0) - leanY) * k;
    lean.rotation.set(leanX, leanY, 0);

    // The pointer in the canvas's own clip space, used as it is: the cut
    // follows the hand exactly. Each frame paints one segment from the last
    // sample to this one, and only when both lie over the canvas, so a
    // pointer that leaves and comes back elsewhere never draws a line
    // across the cloud. Speed is measured between real moves, so frames
    // without a pointer event do not dent the cut.
    let paint = false;
    cutLevel = Math.max(0, cutLevel - CUT_SINK * dt);
    sinceMove += dt;
    if (p.active) {
      const r = canvas.getBoundingClientRect();
      if (r.width && r.height) {
        const nx = ((p.cx - r.left) / r.width) * 2 - 1;
        const ny = -(((p.cy - r.top) / r.height) * 2 - 1);
        const inside = Math.abs(nx) < 1 && Math.abs(ny) < 1;
        if (inside && prevOk) {
          // Only a real pointer move cuts. When the page scrolls under a
          // resting pointer, the canvas moves, not the hand.
          const moved = p.cx !== lastCx || p.cy !== lastCy;
          const step = moved ? Math.hypot(nx - prevX, ny - prevY) : 0;
          if (step > 1e-4) {
            const raw = step / Math.max(sinceMove, 1 / 240);
            speed += (raw - speed) * (1 - Math.exp(-sinceMove * 30));
            sinceMove = 0;
          } else if (sinceMove > 0.06) {
            speed *= Math.exp(-dt * 12);
          }
          // A faster stroke cuts deeper and stays open longer; a slow one
          // only combs the surface. A fresh stroke starts from nothing, so
          // the cut tapers in where the blade enters.
          const depth = fieldOk ? CUT_PEAK * (1 - Math.exp(-speed / 1.6)) * settle * (1 - 0.10 * morph) : 0;
          if (step > 1e-4 && step < 1.2 && Math.max(depth, prevDepth) > 0.01) {
            fieldMat.uniforms.uSeg.value.set(
              prevX * 0.5 + 0.5,
              prevY * 0.5 + 0.5,
              nx * 0.5 + 0.5,
              ny * 0.5 + 0.5,
            );
            fieldMat.uniforms.uSegS.value.set(prevDepth, depth);
            paint = true;
            cutLevel = Math.max(cutLevel, depth);
          }
          prevDepth = depth;
        } else {
          speed = 0;
          prevDepth = 0;
          sinceMove = 0;
        }
        prevOk = inside;
        prevX = nx;
        prevY = ny;
        lastCx = p.cx;
        lastCy = p.cy;
      }
    } else {
      prevOk = false;
    }
    // Step the field while a cut is open and a moment after, for the spring
    // to come to rest; a healed field is all zeros and needs no work.
    quiet = paint || cutLevel > 0 ? 0 : quiet + dt;
    if (fieldOk && quiet < 1.2) stepField(dt, paint);
    else if (fieldOk && quiet - dt < 1.2) {
      for (const target of [fieldRead, fieldWrite]) { renderer.setRenderTarget(target); renderer.clear(); }
      renderer.setRenderTarget(null);
    }

    // The figures start once the cloud has landed. An open cut pauses the
    // cycle, so crystals do not flow through a channel while it is open.
    if (reveal >= 1) {
      const healing = cutLevel > 0.03 || quiet < 0.18;
      cycle(dt * (stage === "hold" && healing ? 0 : stage === "rest" ? 1 - hold : 1));
    }
    host.dataset.cutLevel = cutLevel.toFixed(3);
    shared.uMorph.value = morph;
    host.dataset.morphStage = stage;
    host.dataset.figure = String(figure);
    if (morph > 0) {
      // The figure is held in the frame the pointer leans, independent of
      // how far the lump has turned: undo tilt and spin, then pose it.
      FIGURES[figure].pose(figurePoseTime, poseM);
      faceM.copy(turnNow()).transpose().multiply(poseM);
      shared.uFace.value.setFromMatrix4(faceM);
    }

    shared.uTime.value = time;
    shared.uReveal.value = reveal;
    // The core light comes up as the crystals land, then breathes slowly.
    const ignite = Math.min(1, Math.max(0, (reveal - 0.3) / 0.7));
    shared.uGlow.value = ignite * ignite * (0.9 + 0.1 * Math.sin(time * 0.85)) * (opts.dark ? 0.30 : 1);
    shared.uSpark.value = Math.min(1, Math.max(0, (reveal - 0.6) / 0.4)) * (opts.dark ? 0.48 : 1);

    syncUniforms();
    renderer.render(scene, camera);
  };

  const renderStill = () => {
    spin.rotation.y = REST_SPIN;
    spin.position.y = 0;
    syncUniforms();
    renderer.render(scene, camera);
  };

  function run() {
    if (opts.reduce || running || !onScreen || document.hidden) return;
    running = true;
    last = performance.now();
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
  }

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    shared.uAspect.value = w / h;
    const t = Math.tan(((FOV / 2) * Math.PI) / 180);
    shared.uTan.value.set(t * camera.aspect, t);
    // Crystal size follows the canvas, and grows where there are fewer
    // crystals, so a phone shows the same closed surface as a desktop.
    // Size falls a little more slowly than the count rises, so more
    // crystals read as a denser body, not only as a finer one.
    shared.uPx.value =
      dpr * Math.min(1.25, Math.max(0.7, h / 560)) * Math.sqrt(31500 / count) * 1.17;
    if (opts.reduce) renderStill();
    else if (!running) frame(performance.now());
  };
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(host);
  resize();

  const seen = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    if (onScreen) run();
    else stop();
  });
  seen.observe(host);
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener("visibilitychange", onVisibility);

  opts.onReady();

  return {
    play: () => {
      if (revealStart < 0) revealStart = performance.now() + 120;
    },
    dispose: () => {
      stop();
      sizeObserver.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      coreGeo.dispose();
      coreMat.dispose();
      fieldGeo.dispose();
      fieldMat.dispose();
      fieldRead.dispose();
      fieldWrite.dispose();
      cloud.dispose();
      crystalMat.dispose();
      sparks.dispose();
      sparkMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

function hasWebGL() {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/* ---------- the frost ---------- */

function FrostBlock({
  accent,
  dark,
  reduce,
  play,
  pointer,
}: {
  accent: string;
  dark: boolean;
  reduce: boolean | null;
  play: boolean;
  pointer: RefObject<PointerState>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<FrostScene | null>(null);
  const playRef = useRef(play);
  const [state, setState] = useState<"pending" | "ready" | "none">("pending");

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduce === null) return;
    if (!hasWebGL()) {
      setState("none");
      return;
    }
    try {
      sceneRef.current = buildScene(host, {
        accent,
        dark,
        reduce,
        pointer,
        onReady: () => setState("ready"),
      });
      if (playRef.current) sceneRef.current.play();
    } catch (error) {
      console.warn("FrostBlockHero: WebGL scene failed", error);
      setState("none");
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [accent, dark, reduce, pointer]);

  useEffect(() => {
    playRef.current = play;
    if (play) sceneRef.current?.play();
  }, [play]);

  const colors = palette(accent);

  return (
    <div className="relative aspect-square w-full">
      {/* Stand in without WebGL: a flat frosted square with the core light. */}
      <div
        aria-hidden
        className="absolute inset-[19%] rounded-[22%] transition-opacity duration-700"
        style={{
          opacity: state === "none" ? 1 : 0,
          transform: "rotate(-8deg)",
          background: `radial-gradient(58% 58% at 50% 52%, ${toCss(colors.light)} 0%, ${toCss(
            colors.mid,
          )} 34%, rgba(215,219,227,0.2) 78%), linear-gradient(150deg, #f6f7f9 0%, #dadde3 55%, #c4c8d0 100%)`,
        }}
      />
      <div ref={hostRef} data-slot="frost-cloud" aria-hidden className="pointer-events-none absolute inset-[-16%]" />
    </div>
  );
}

/* ---------- the section ---------- */

export function FrostBlockHero({
  brand = "Brina",
  place = "Cold water baths, Turin",
  hours = "Open daily 7 to 22",
  headline = ["Still", "water"],
  body = "Four pools from 16 down to 4 °C, with a warm room after each one. On your first visit a guide stays in the water with you.",
  cta = { label: "Book a first visit", href: "#" },
  facts = [
    { value: "4 °C", label: "Our coldest pool" },
    { value: "12 min", label: "Longest plunge" },
    { value: "90 min", label: "One full round" },
  ],
  accent = "#909ade",
  theme = "light",
  previewDesktop = false,
}: FrostBlockHeroProps) {
  const reduce = useReducedMotion();
  const still = reduce === true;
  const dark = theme === "dark";
  const ink = dark ? "#f2f4fa" : INK;
  const muted = dark ? "rgba(224,230,245,0.70)" : MUTED;
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.3 });
  // One object the scene reads every frame, so pointer moves never re-render.
  const pointerRef = useRef<PointerState>({ x: 0, y: 0, cx: 0, cy: 0, active: false });
  const colors = palette(accent);
  const fill = toCss(colors.light);

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || still) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = pointerRef.current;
    p.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    p.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    p.cx = e.clientX;
    p.cy = e.clientY;
    p.active = true;
  };
  const onPointerLeave = () => {
    pointerRef.current.active = false;
  };

  const shown = still || inView;
  // Same props on every render, only the values change: dropping them once
  // the motion setting arrives would leave the server's hidden state behind.
  const rise = (delay: number) => ({
    initial: reduce ? (false as const) : { y: "108%" },
    animate: shown ? { y: "0%" } : { y: "108%" },
    transition: reduce ? { duration: 0 } : { duration: 1.05, ease: EASE, delay },
  });
  const lift = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 16 },
    animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: reduce ? { duration: 0 } : { duration: 0.85, ease: EASE, delay },
  });

  return (
    <section
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-label={`${brand}, ${place}`}
      className="fbh relative isolate overflow-hidden w-full min-w-0"
      data-theme={theme}
      data-preview-desktop={previewDesktop ? "true" : undefined}
      style={{ width: "100%", minWidth: 0, backgroundColor: dark ? "#090a0d" : "#e9eaed", color: ink, fontFamily: SANS }}
    >
      <style>{`
        /* A centered flex preview otherwise shrink-wraps the size-contained layout.
           Compact landscape embeds also need to fit their own short viewport. */
        .fbh-layout { container-type: inline-size; container-name: frost; }
        .fbh-word { min-width: 0; }
        @container frost (max-width: 767px) {
          .fbh-title { display: flex; flex-direction: column; }
          .fbh-art { width: min(94cqw, 500px); margin-block: -6cqw; }
          .fbh-word { font-size: clamp(2.4rem, 17cqw, 5.2rem); }
        }
        @media (max-height: 680px) and (min-width: 560px) {
          .fbh:not([data-preview-desktop]) .fbh-layout { min-height: 100svh; padding: 14px clamp(16px, 4vw, 48px) 16px; }
          .fbh:not([data-preview-desktop]) .fbh-layout header { gap: 12px; }
          .fbh:not([data-preview-desktop]) .fbh-layout header > span:first-child { font-size: 19px; }
          .fbh:not([data-preview-desktop]) .fbh-layout header > span:not(:first-child) { font-size: 11px; }
          .fbh:not([data-preview-desktop]) .fbh-main { padding-top: 6px; }
          .fbh:not([data-preview-desktop]) .fbh-title { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; }
          .fbh:not([data-preview-desktop]) .fbh-word { font-size: clamp(1.8rem, 7cqw, 4.5rem); }
          .fbh:not([data-preview-desktop]) .fbh-word:first-child { justify-self: end; }
          .fbh:not([data-preview-desktop]) .fbh-word:last-child { justify-self: start; }
          .fbh:not([data-preview-desktop]) .fbh-art { width: clamp(118px, min(34cqw, 43svh), 390px); margin: 0; }
          .fbh:not([data-preview-desktop]) .fbh-body { margin-top: 0; max-width: 54ch; font-size: clamp(12px, 2cqw, 15px); line-height: 1.45; }
          .fbh:not([data-preview-desktop]) .fbh-action { margin-top: 12px; }
          .fbh:not([data-preview-desktop]) .fbh-cta, .fbh:not([data-preview-desktop]) .fbh-fill-label { height: 38px; font-size: 13px; }
          .fbh:not([data-preview-desktop]) .fbh-facts { margin-top: 18px; gap: 12px; }
          .fbh:not([data-preview-desktop]) .fbh-facts li > span:first-child { font-size: 20px; }
          .fbh:not([data-preview-desktop]) .fbh-facts li > span:last-child { margin-top: 3px; font-size: 11px; }
        }
        .fbh[data-preview-desktop] .fbh-layout { min-height: 900px; padding: 32px 48px 56px; }
        .fbh[data-preview-desktop] header > span:nth-child(2) { display: inline; }
        .fbh[data-preview-desktop] .fbh-main { padding-top: 16px; }
        .fbh[data-preview-desktop] .fbh-title { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; }
        .fbh[data-preview-desktop] .fbh-word { font-size: clamp(3.6rem, 7.2cqw, 7.4rem); }
        .fbh[data-preview-desktop] .fbh-word:first-child { justify-self: end; }
        .fbh[data-preview-desktop] .fbh-word:last-child { justify-self: start; }
        .fbh[data-preview-desktop] .fbh-art { width: min(40cqw, 580px); max-width: 580px; margin: 0; }
        .fbh[data-preview-desktop] .fbh-body { margin-top: 24px; font-size: 17px; }
        .fbh[data-preview-desktop] .fbh-action { margin-top: 32px; }
        .fbh[data-preview-desktop] .fbh-facts { margin-top: 40px; gap: 40px; }
        .fbh[data-preview-desktop] .fbh-facts li > span:first-child > span { font-size: 30px; }
        .fbh[data-preview-desktop] .fbh-facts li > span:last-child { font-size: 13px; }
        .fbh-cloud { position: absolute; inset: -12%; background:
          radial-gradient(42% 46% at 50% 40%, #f8f9fa 0%, rgba(248,249,250,0) 72%),
          radial-gradient(55% 60% at 12% 92%, #dadde2 0%, rgba(218,221,226,0) 70%),
          radial-gradient(50% 55% at 92% 8%, #e0e2e6 0%, rgba(224,226,230,0) 70%),
          radial-gradient(60% 50% at 85% 88%, #e2e4e8 0%, rgba(226,228,232,0) 72%);
          animation: fbh-drift 26s ease-in-out infinite alternate; }
        .fbh[data-theme="dark"] .fbh-cloud { background: radial-gradient(44% 48% at 50% 40%, #11141b 0%, transparent 76%), radial-gradient(55% 60% at 12% 92%, #0d0f14 0%, transparent 72%), radial-gradient(50% 55% at 92% 8%, #101219 0%, transparent 70%); }
        @keyframes fbh-drift { from { transform: translate3d(-1.5%, -1%, 0); } to { transform: translate3d(1.5%, 1.2%, 0); } }
        .fbh-cta { position: relative; display: inline-flex; height: 48px; align-items: center; overflow: hidden; border-radius: 8px; padding: 0 22px; isolation: isolate; }
        .fbh-cta:focus-visible { outline: 2px solid ${ink}; outline-offset: 3px; }
        .fbh-cta-row { display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; }
        .fbh-cta-arrow { transition: transform 520ms cubic-bezier(0.22,1,0.36,1); }
        /* The fill is a circle wider than the button that rises from below,
           so its rounded top sweeps across like water filling a pool. The
           dark copy of the label sits inside the circle and moves the other
           way, so it stays put and the edge overtakes it letter by letter. */
        .fbh-fill { position: absolute; left: 50%; top: 100%; width: 160%; aspect-ratio: 1; margin-left: -80%; border-radius: 9999px; overflow: hidden; z-index: 1;
          transition: transform 700ms cubic-bezier(0.33,1,0.68,1); }
        .fbh-fill-inner { position: absolute; inset: 0; transition: transform 700ms cubic-bezier(0.33,1,0.68,1); }
        .fbh-fill-label { position: absolute; bottom: 100%; left: 18.75%; width: 62.5%; height: 48px; display: flex; align-items: center; justify-content: center; }
        .fbh-cta:hover .fbh-fill, .fbh-cta:focus-visible .fbh-fill { transform: translateY(-60%); }
        .fbh-cta:hover .fbh-fill-inner, .fbh-cta:focus-visible .fbh-fill-inner { transform: translateY(60%); }
        .fbh-cta:hover .fbh-cta-arrow, .fbh-cta:focus-visible .fbh-cta-arrow { transform: translate(2px, -2px); }
        @media (prefers-reduced-motion: reduce) {
          .fbh-cloud { animation: none; }
          .fbh-fill, .fbh-fill-inner, .fbh-cta-arrow { transition: none; }
        }
      `}</style>

      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="fbh-cloud" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: GRAIN,
          backgroundSize: "160px 160px",
          opacity: dark ? 0.045 : 0.3,
          mixBlendMode: dark ? "screen" : "multiply",
        }}
      />

      <div className="fbh-layout @container relative mx-auto flex w-full min-w-0 min-h-[max(760px,100svh)] max-w-[1320px] flex-col px-4 pb-12 pt-6 sm:px-8 md:min-h-[900px] md:px-12 md:pb-14 md:pt-8">
        <motion.header {...lift(0)} className="flex items-baseline justify-between gap-4">
          <span className="text-[24px] font-semibold leading-none tracking-[-0.035em]">
            {brand}
          </span>
          <span className="hidden text-[13px] md:inline" style={{ color: muted }}>
            {place}
          </span>
          <span className="text-[13px]" style={{ color: muted }}>
            {hours}
          </span>
        </motion.header>

        <div className="fbh-main flex flex-1 flex-col items-center justify-center pt-8 md:pt-4">
          <h1 className="fbh-title flex w-full flex-col items-center md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
            <span className="fbh-word relative z-[1] block overflow-hidden pb-[0.1em] text-[clamp(3.4rem,17cqw,5.2rem)] font-extralight leading-[0.95] tracking-[-0.05em] md:justify-self-end md:text-[clamp(3.6rem,7.2cqw,7.4rem)]">
              <motion.span {...rise(0.08)} className="block">
                {headline[0]}
              </motion.span>
            </span>
            <span className="fbh-art relative -my-[6cqw] block w-[98cqw] max-w-[500px] md:my-0 md:w-[40cqw] md:max-w-[580px]">
              <FrostBlock accent={accent} dark={dark} reduce={reduce} play={shown} pointer={pointerRef} />
            </span>
            <span className="fbh-word relative z-[1] block overflow-hidden pb-[0.1em] text-[clamp(3.4rem,17cqw,5.2rem)] font-extralight leading-[0.95] tracking-[-0.05em] md:justify-self-start md:text-[clamp(3.6rem,7.2cqw,7.4rem)]">
              <motion.span {...rise(0.2)} className="block pr-[0.06em]">
                {headline[1]}
              </motion.span>
            </span>
          </h1>

          <motion.p
            {...lift(0.55)}
            className="fbh-body mt-8 max-w-[44ch] text-center text-[16px] leading-[1.55] md:mt-6 md:text-[17px]"
            style={{ color: muted }}
          >
            {body}
          </motion.p>

          <motion.div {...lift(0.68)} className="fbh-action mt-8">
            <a
              href={cta.href}
              className="fbh-cta text-[15px] font-medium"
              style={{ backgroundColor: ink, color: dark ? "#15171d" : "#f5f6f9" }}
            >
              <span className="fbh-cta-row relative z-0">
                {cta.label}
                <ArrowUpRight className="fbh-cta-arrow h-4 w-4" strokeWidth={2} aria-hidden />
              </span>
              <span aria-hidden className="fbh-fill" style={{ backgroundColor: fill }}>
                <span className="fbh-fill-inner">
                  <span className="fbh-fill-label" style={{ color: INK }}>
                    <span className="fbh-cta-row">
                      {cta.label}
                      <ArrowUpRight className="fbh-cta-arrow h-4 w-4" strokeWidth={2} />
                    </span>
                  </span>
                </span>
              </span>
            </a>
          </motion.div>
        </div>

        <ul className="fbh-facts mx-auto mt-12 grid w-full max-w-[640px] grid-cols-3 gap-4 md:mt-10 md:gap-10">
          {facts.map((f, i) => (
            <li key={f.label} className="text-center">
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  {...rise(0.8 + i * 0.09)}
                  className="block text-[24px] font-light leading-none tracking-[-0.03em] tabular-nums md:text-[30px]"
                >
                  {f.value}
                </motion.span>
              </span>
              <motion.span
                {...lift(0.88 + i * 0.09)}
                className="mt-2 block text-[12.5px] md:text-[13px]"
                style={{ color: muted }}
              >
                {f.label}
              </motion.span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FrostBlockHero;
