"use client";

// Fluid Dial by Louis Studios.
// 200 more hand-made React components at https://studios.lou15.com/?ref=21st-code

/**
 * Fluid Dial
 * A round smart-home knob display. Coloured light sits behind slow dark fluid lobes, so the
 * colour only shows in the gaps and comes to razor sharp cusps where two lobes meet.
 * Four variants: clock, lighting, brightness and climate. Drag around the dial, scroll or use
 * the arrow keys to turn it. The fluid swirls with the turn and the value follows.
 * WebGL with a Canvas 2D fallback, no dependencies beyond React.
 */

import * as React from "react";

export type FluidDialVariant = "clock" | "lighting" | "brightness" | "climate";

export interface FluidDialProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "color"> {
  /** Which dial to draw: "clock", "lighting", "brightness" or "climate". */
  variant?: FluidDialVariant;
  /** Controlled value. Clock: minutes added to the shown time. Lighting and brightness: percent. Climate: degrees. */
  value?: number;
  /** Starting value when uncontrolled. Defaults to the resting pose of the variant (0, 70, 80, 14.7). */
  defaultValue?: number;
  /** Lowest value. Defaults per variant (clock -720, lighting 0, brightness 0, climate 5). */
  min?: number;
  /** Highest value. Defaults per variant (clock 720, lighting 100, brightness 100, climate 30). */
  max?: number;
  /** Size of one step for the arrow keys, the wheel and snapping. Defaults per variant (1, 1, 1, 0.1). */
  step?: number;
  /** Called with the new value whenever the dial is turned. */
  onChange?: (value: number) => void;
  /** Small text on the dial: weather under the clock, the name under the lamp, the curved word on brightness, the room line on climate. */
  label?: string;
  /** Clock only: the curved date line at the lower right. Defaults to today, for example "MON, 24 OCT". */
  caption?: string;
  /** Unit mark beside the number on brightness and climate, for example "%" or "°C". */
  unit?: string;
  /** Clock only: the time to show instead of the real time. A Date, a timestamp, or a string such as "21:03". */
  time?: Date | number | string;
  /** Colour of the light behind the fluid. Any CSS colour. Defaults per variant. */
  color?: string;
  /** Colour of the hottest light, at the cusp tips and near the rim. Defaults per variant. */
  highlight?: string;
  /** Colour of the dark fluid and the dial face. Defaults per variant. */
  background?: string;
  /** Colour of the numerals, labels and icons. */
  ink?: string;
  /** Font stack for the small labels. The large numerals are drawn as shapes and do not use it. */
  font?: string;
  /** When false the dial only displays: no drag, wheel or keys. */
  interactive?: boolean;
  /** Speed of the idle fluid motion. 1 is the default drift, 0 holds the fluid still. */
  speed?: number;
  /** Freeze the fluid at this many seconds into its loop. For stills and frame by frame capture. */
  seconds?: number;
}

/* ------------------------------------------------------------------ presets */

type Preset = {
  glow: string;
  hot: string;
  face: string;
  sheen: number[];
  rest: number;
  min: number;
  max: number;
  step: number;
  spin: number;
  blobs: number[][];
  lobes: number[][];
  fixed: number[];
  edge: number[];
  rim: number[];
  out: number[];
  shadow: number[];
  label: string;
  unit: string;
  title: string;
};

/* presets: begin */
const PRESETS: Record<FluidDialVariant, Preset> = {
  clock: {
    glow: "#0a52ee",
    hot: "#d6edff",
    face: "#04081a",
    sheen: [0, 0.405], // ls:keep
    rest: 0, min: -720, max: 720, step: 1, spin: 1, // ls:keep
    blobs: [
      [0.141, -0.626, 0.471, 0.483, 0.436, 0.551, 0.105], // ls:keep
      [0.8, 0.165, 0.085, 0.06, 0.2, 0.8, 1], // ls:keep
      [-0.705, 0.477, 0.296, 1.225, 0.019, 0.301, 0.108], // ls:keep
      [0.334, -0.4, 0.555, 0.169, -0.331, 0.46, 0.039], // ls:keep
      [-0.564, 0.153, 1.985, 0.443, -0.427, 0.194, 0], // ls:keep
      [0.22, -0.47, 0.1, 0.1, 0, 0.1, 0.1], // ls:keep
      [0.92, 0.19, 0.13, 0.17, 0, 1.15, 0.42], // ls:keep
    ],
    lobes: [
      [-0.034, -0.476, 0.229, 0.394, 0.033, 0.3, 0.006, 0.123, 2, 0.984, 0, 0.421, 0.477, 1.36], // ls:keep
      [0.581, -0.199, 0.444, 0.471, 1.215, 2.54, 0.006, 0.07, 3, 0.986, 0, 0.312, -0.47, 2], // ls:keep
      [0.139, 0.537, 0.82, 0.701, 0.078, -0.514, 0.006, 0.6, 3.114, 0.966, 0, 0.426, -0.171, 0.517], // ls:keep
      [-0.428, 0.255, 0.425, 0.658, -0.905, 1.66, 0.093, 0.6, 1.038, 0.557, 0.159, 0.081, 0.96, 1.99], // ls:keep
    ],
    fixed: [], // ls:keep
    edge: [0.014, 0.084, 0.789, 1, -0.946, 1], // ls:keep
    rim: [0.2, 0.25, 0.997, 0.009], // ls:keep
    out: [1.022, 0.12, 0.06, 0.13], // ls:keep
    shadow: [0, 0.5, 0.05], // ls:keep
    label: "Cloudy",
    unit: "",
    title: "Clock",
  },
  lighting: {
    glow: "#a8c700",
    hot: "#bce56b",
    face: "#030303",
    sheen: [0.21, 0.007], // ls:keep
    rest: 70, min: 0, max: 100, step: 1, spin: 1, // ls:keep
    blobs: [
      [-0.461, -0.343, 0.303, 0.215, -0.332, 0.9, 0], // ls:keep
      [-0.388, -0.25, 0.08, 0.071, 0.35, 0.318, 0.677], // ls:keep
      [-0.56, -0.55, 0.22, 0.12, -0.785, 0.15, 0], // ls:keep
    ],
    lobes: [
      [-0.548, 0.24, 0.419, 0.521, 0.1, -1.2, 0.004, 0.521, 0.75, 1, 0, -0.076, -0.133, 1.17], // ls:keep
      [0.198, -0.561, 0.703, 0.495, -0.141, 3.358, 0.004, 0.385, 2.5, 1, 0, -0.162, -0.143, 1.191], // ls:keep
      [0.931, -0.11, 0.321, 0.45, -0.081, 3.936, 0.008, 0.03, 1, 1, 0.5, -0.99, -0.133, 0.656], // ls:keep
      [-0.017, 0.944, 0.422, 0.321, -0.049, -2.325, 0.008, 0.03, 1, 1, 0.6, -0.19, -0.976, 0.656], // ls:keep
      [0.12, 0.12, 0.468, 0.468, 0, 4.025, 0.006, 0.006, 1, 1, 0.6, -0.439, -0.75, 2.4], // ls:keep
    ],
    fixed: [4], // ls:keep
    edge: [0.26, 0.27, 0.32, 2.258, 3.924, 2], // ls:keep
    rim: [0.2, 0.6, 0.998, 0.008], // ls:keep
    out: [1.082, 0, 0.13, 0.2], // ls:keep
    shadow: [0.3, 0, 0], // ls:keep
    label: "Lighting",
    unit: "%",
    title: "Lighting",
  },
  brightness: {
    glow: "#ebc808",
    hot: "#fef7ae",
    face: "#010000",
    sheen: [0.404, 0.022], // ls:keep
    rest: 80, min: 0, max: 100, step: 1, spin: 0, // ls:keep
    blobs: [
      [-0.001, 0.767, 0.526, 0.275, -0.002, 0.968, 0], // ls:keep
      [-0.817, 0.415, 1.062, 0.317, 1.088, 0.334, 0.731], // ls:keep
      [0.805, 0.385, 0.853, 0.331, -1.095, 0.38, 0.779], // ls:keep
      [0.006, 0.192, 0.15, 0.218, 0.102, 0.473, 1], // ls:keep
      [0.039, 0.485, 0.877, 0.192, -0.043, 0.264, 0.992], // ls:keep
      [0, 0.28, 0.2, 0.2, 0, 0.208, 1], // ls:keep
    ],
    lobes: [
      [-0.48, -0.185, 0.55, 0.653, 0.144, 0.072, 0.004, 0.195, 0.736, 1, 0, 0.421, 0.582, 1.307], // ls:keep
      [0.472, -0.143, 0.524, 0.64, -0.291, 2.89, 0.005, 0.238, 0.622, 1, 0.003, -0.231, -0.25, 0.35], // ls:keep
      [-0.026, -0.525, 0.876, 0.288, 0.079, -5.537, 0.081, 0.004, 0.4, 0.991, 0, 0, 0, 1], // ls:keep
      [0.016, -0.008, 0.366, 0.343, -0.094, 1.615, 0.122, 0.035, 0.4, 0.46, 0.9, 0.087, -1.2, 1.713], // ls:keep
    ],
    fixed: [3], // ls:keep
    edge: [0.132, 0.072, 0.9, 0.995, 1.698, 1], // ls:keep
    rim: [0.107, 0, 0.995, 0.008], // ls:keep
    out: [1.082, 0.157, 0.031, 0.15], // ls:keep
    shadow: [0.95, 0.5, 0], // ls:keep
    label: "Brightness",
    unit: "%",
    title: "Brightness",
  },
  climate: {
    glow: "#1e9ef6",
    hot: "#bbd1ef",
    face: "#000002",
    sheen: [0, 0.136], // ls:keep
    rest: 14.7, min: 5, max: 30, step: 0.1, spin: 1, // ls:keep
    blobs: [
      [0.22, -0.974, 0.05, 0.177, -0.052, 1.068, 0.379], // ls:keep
      [-0.603, -0.429, 0.183, 0.24, 0.047, 0.717, 0.072], // ls:keep
      [-1.033, -0.493, 0.251, 0.307, 0.14, 0.317, 0.457], // ls:keep
      [1.037, 0.189, 0.211, 0.08, -0.098, 0.737, 0.547], // ls:keep
      [0.39, 0.66, 0.15, 0.15, 0, 1, 0.35], // ls:keep
      [0.47, 0.8, 0.33, 0.14, -0.5, 0.8, 0.95], // ls:keep
      [-0.622, 0.749, 0.057, 0.122, 0.233, 0.17, 0.6], // ls:keep
      [-0.018, -0.051, 1.535, 1.568, -0.048, 0, 0.156], // ls:keep
    ],
    lobes: [
      [-0.687, 0.145, 0.47, 0.559, 0.229, -0.086, 0.006, 0.248, 3, 1, 0.011, -0.176, 0.131, 1.103], // ls:keep
      [0.619, 0.416, 0.344, 0.288, -0.057, 3.79, 0.006, 0.156, 3, 1, 0, 0, 0, 1], // ls:keep
      [0.023, 0.031, 0.648, 0.608, -0.159, 0.03, 0.03, 0.032, 1, 1, 0.001, 0.1, -0.128, 0.811], // ls:keep
      [0.565, -0.377, 0.648, 0.577, 0.003, 2.506, 0.005, 0.099, 3, 1, 0.007, -0.198, -0.117, 0.831], // ls:keep
      [-0.125, 0.684, 0.476, 0.424, 0.063, -1.236, 0.005, 0.328, 3, 1, 0, 0, 0, 1], // ls:keep
      [-0.163, -0.637, 0.46, 0.478, -0.038, 1.355, 0.005, 0.157, 3, 1, 0.024, 0.125, 0.02, 1.05], // ls:keep
    ],
    fixed: [2], // ls:keep
    edge: [0.26, 0.1, 0.39, 0.2, 1.173, 1], // ls:keep
    rim: [0.2, 0.85, 0.993, 0.012], // ls:keep
    out: [1.082, 0, 0.08, 0.2], // ls:keep
    shadow: [0, 0.5, 0], // ls:keep
    label: "Room: 24 \u00b0C",
    unit: "\u00b0C",
    title: "Climate",
  },
};
/* presets: end */

const TAU = Math.PI * 2;
const LOOP = 10; // seconds, the idle motion repeats exactly on this period
const SPAN = 1.4204; // canvas half size in dial radii, room for the halo
const BOX = 1.14; // root half size in dial radii
const SWEEP = (300 / 360) * TAU; // turn needed to go from min to max
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/* ------------------------------------------------------------------ shader */

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uUnit;
uniform vec4 uL0[8];
uniform vec4 uL1[8];
uniform vec4 uL2[8];
uniform vec4 uL3[8];
uniform vec4 uB0[8];
uniform vec4 uB1[8];
uniform vec3 uGlow;
uniform vec3 uHot;
uniform vec3 uFace;
uniform vec3 uSheen;
uniform vec3 uBezel;
uniform vec4 uEdge;
uniform vec4 uRim;
uniform vec4 uOut;
uniform vec4 uMisc;
uniform vec4 uSpin;
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uUnit;
  p.y = -p.y;
  float r = length(p);
  float aa = 1.2 / uUnit;
  float tw = mix(uSpin.x, uSpin.y, smoothstep(0.0, 1.0, r));
  float ct = cos(tw);
  float st = sin(tw);
  vec2 q = vec2(ct * p.x + st * p.y, -st * p.x + ct * p.y);
  vec3 acc = uFace * 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 a = uB0[i];
    vec4 b = uB1[i];
    vec2 d = q - a.xy;
    float c = cos(b.x);
    float s = sin(b.x);
    vec2 e = vec2(c * d.x + s * d.y, -s * d.x + c * d.y) / a.zw;
    float f = b.y * exp(-(e.x * e.x + e.y * e.y));
    acc += f * mix(uGlow, uHot, b.z);
  }
  acc = min(acc * uMisc.z, 1.0);
  for (int i = 0; i < 8; i++) {
    vec4 a = uL0[i];
    vec4 b = uL1[i];
    vec4 c = uL2[i];
    vec4 g = uL3[i];
    vec2 d = mix(q, p, g.z) - a.xy;
    float cr = cos(b.x);
    float sr = sin(b.x);
    vec2 e = vec2(cr * d.x + sr * d.y, -sr * d.x + cr * d.y);
    float k0 = length(e / a.zw) + 0.00001;
    float k1 = length(e / (a.zw * a.zw)) + 0.00001;
    float sd = k0 * (k0 - 1.0) / k1;
    float m = 0.5 - 0.5 * cos(atan(d.y, d.x) - b.y);
    float w = b.z + (b.w - b.z) * pow(clamp(m, 0.000001, 1.0), c.x);
    float cov = c.y * (1.0 - smoothstep(-w, w, sd));
    float rm = 0.5 * (a.z + a.w);
    vec2 sp = (e - g.xy * rm) / (c.w * rm);
    float sh = c.z * exp(-(sp.x * sp.x + sp.y * sp.y));
    acc = mix(acc, uFace + uSheen * sh, cov);
  }
  vec2 n = q / max(r, 0.00001);
  float eb = clamp(1.0 + uEdge.w * (n.x * cos(uMisc.x) + n.y * sin(uMisc.x)), 0.0, 2.0);
  float eg = uEdge.x * exp(-pow(max(1.0 - r, 0.000001) / uEdge.y, uSpin.z)) * eb * uMisc.z;
  acc += eg * mix(uGlow, uHot, uEdge.z);
  float lz = (r - uRim.z) / uRim.w;
  float line = uRim.x * exp(-lz * lz) * clamp(1.6 - 0.8 * eb, 0.0, 1.6) * (0.3 + 0.7 * uMisc.z);
  float disc = 1.0 - smoothstep(1.0 - aa, 1.0 + aa + uSpin.w, r);
  vec3 bez = uBezel + uGlow * (uOut.y * 0.25 * eb * eb * eb * uMisc.z * exp(-max(r - 1.0, 0.0) / 0.07));
  vec3 inner = mix(bez, acc, disc);
  float bm = 1.0 - smoothstep(uOut.x - aa, uOut.x + aa, r);
  float fade = 1.0 - smoothstep(1.12, 1.42, r);
  float h = exp(-max(r - uOut.x, 0.0) / uOut.w) * fade * mix(1.0, eb, uMisc.w);
  vec3 halo = uGlow * (uOut.z * h * uMisc.z);
  float ha = uMisc.y * fade;
  vec3 outc = mix(halo, inner, bm) + line * mix(uGlow, uHot, uRim.y);
  gl_FragColor = vec4(clamp(outc, 0.0, 1.0), mix(ha, 1.0, bm));
}
`;

/* ------------------------------------------------------------------ frame data, shared by WebGL and the 2D fallback */

type Frame = {
  L0: Float32Array;
  L1: Float32Array;
  L2: Float32Array;
  L3: Float32Array;
  B0: Float32Array;
  B1: Float32Array;
  glow: number[];
  hot: number[];
  face: number[];
  sheen: number[];
  bezel: number[];
  edge: number[];
  rim: number[];
  out: number[];
  misc: number[];
  spin: number[];
};

function newFrame(): Frame {
  return {
    L0: new Float32Array(32),
    L1: new Float32Array(32),
    L2: new Float32Array(32),
    L3: new Float32Array(32),
    B0: new Float32Array(32),
    B1: new Float32Array(32),
    glow: [0, 0, 0], // ls:keep
    hot: [0, 0, 0], // ls:keep
    face: [0, 0, 0], // ls:keep
    sheen: [0, 0, 0], // ls:keep
    bezel: [0, 0, 0], // ls:keep
    edge: [0, 0, 0, 0],
    rim: [0, 0, 1, 1],
    out: [1, 0, 0, 1],
    misc: [0, 0, 1, 0],
    spin: [0, 0, 1, 0],
  };
}

// sin wave that is zero at t = 0, so the first frame is always the resting pose.
function wob(t: number, n: number, ph: number): number {
  const w = (TAU / LOOP) * n;
  return Math.sin(w * t + ph) - Math.sin(ph);
}

function fillFrame(F: Frame, P: Preset, t: number, lift: number, gain: number, inner: number, outer: number): void {
  F.L0.fill(0);
  F.L1.fill(0);
  F.L2.fill(0);
  F.L3.fill(0);
  F.B0.fill(0);
  F.B1.fill(0);
  for (let i = 0; i < P.lobes.length && i < 8; i++) {
    const L = P.lobes[i];
    const fixed = P.fixed.indexOf(i) >= 0;
    const amp = fixed ? 0.008 : 0.03;
    const ph = 1.3 + i * 2.399;
    const br = 1 + (fixed ? 0.012 : 0.03) * wob(t, 1 + (i % 2), ph * 1.9);
    const j = i * 4;
    F.L0[j] = L[0] + amp * wob(t, 1 + (i % 3), ph);
    F.L0[j + 1] = L[1] + amp * wob(t, 1 + ((i + 1) % 2), ph * 0.63 + 1.1) + (fixed ? 0 : lift);
    F.L0[j + 2] = L[2] * br;
    F.L0[j + 3] = L[3] * br;
    F.L1[j] = L[4];
    F.L1[j + 1] = L[5] + (fixed ? 0 : 0.1 * wob(t, 1, ph * 2.7));
    F.L1[j + 2] = L[6];
    F.L1[j + 3] = L[7];
    F.L2[j] = L[8];
    F.L2[j + 1] = L[9];
    F.L2[j + 2] = L[10];
    F.L2[j + 3] = L[13];
    F.L3[j] = L[11];
    F.L3[j + 1] = L[12];
    F.L3[j + 2] = fixed ? 1 : 0;
  }
  for (let i = 0; i < 8; i++) {
    const j = i * 4;
    if (i < P.blobs.length) {
      const B = P.blobs[i];
      const ph = 0.7 + i * 1.71;
      F.B0[j] = B[0] + 0.02 * wob(t, 1 + (i % 2), ph);
      F.B0[j + 1] = B[1] + 0.02 * wob(t, 2 - (i % 2), ph + 2.0) + lift;
      F.B0[j + 2] = B[2];
      F.B0[j + 3] = B[3];
      F.B1[j] = B[4];
      F.B1[j + 1] = B[5] * (1 + 0.07 * wob(t, 1 + (i % 3), ph * 1.3));
      F.B1[j + 2] = B[6];
    } else {
      F.B0[j + 2] = 1;
      F.B0[j + 3] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    if (F.L0[i * 4 + 2] === 0) {
      F.L0[i * 4 + 2] = 1;
      F.L0[i * 4 + 3] = 1;
      F.L2[i * 4] = 1;
      F.L2[i * 4 + 3] = 1;
      F.L1[i * 4 + 2] = 0.01;
      F.L1[i * 4 + 3] = 0.01;
    }
  }
  F.edge[0] = P.edge[0] * (1 + 0.06 * wob(t, 1, 0.4));
  F.edge[1] = P.edge[1];
  F.edge[2] = P.edge[2];
  F.edge[3] = P.edge[3];
  F.rim = P.rim;
  F.out = P.out;
  F.misc[0] = P.edge[4];
  F.misc[1] = P.shadow[0];
  F.misc[3] = P.shadow[1];
  F.misc[2] = gain;
  F.spin[0] = inner;
  F.spin[1] = outer;
  F.spin[2] = P.edge[5];
  F.spin[3] = P.shadow[2];
}

function sstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9)));
  return t * t * (3 - 2 * t);
}

// CPU mirror of the fragment shader for browsers without WebGL. Writes premultiplied rgba (0..1) into o.
function shadePixel(F: Frame, px: number, py: number, aa: number, o: number[]): void {
  const r = Math.hypot(px, py);
  const tw = F.spin[0] + (F.spin[1] - F.spin[0]) * sstep(0, 1, r);
  const ct = Math.cos(tw);
  const sn = Math.sin(tw);
  const qx = ct * px + sn * py;
  const qy = -sn * px + ct * py;
  let cr = 0;
  let cg = 0;
  let cb = 0;
  const gain = F.misc[2];
  for (let i = 0; i < 8; i++) {
    const j = i * 4;
    const I = F.B1[j + 1];
    if (I <= 0) continue;
    const dx = qx - F.B0[j];
    const dy = qy - F.B0[j + 1];
    const c = Math.cos(F.B1[j]);
    const s = Math.sin(F.B1[j]);
    const ex = (c * dx + s * dy) / F.B0[j + 2];
    const ey = (-s * dx + c * dy) / F.B0[j + 3];
    const f = I * Math.exp(-(ex * ex + ey * ey));
    const h = F.B1[j + 2];
    cr += f * (F.glow[0] + (F.hot[0] - F.glow[0]) * h);
    cg += f * (F.glow[1] + (F.hot[1] - F.glow[1]) * h);
    cb += f * (F.glow[2] + (F.hot[2] - F.glow[2]) * h);
  }
  cr = Math.min(cr * gain, 1);
  cg = Math.min(cg * gain, 1);
  cb = Math.min(cb * gain, 1);
  for (let i = 0; i < 8; i++) {
    const j = i * 4;
    const op = F.L2[j + 1];
    if (op <= 0) continue;
    const fx = F.L3[j + 2];
    const dx = (fx ? px : qx) - F.L0[j];
    const dy = (fx ? py : qy) - F.L0[j + 1];
    const c = Math.cos(F.L1[j]);
    const s = Math.sin(F.L1[j]);
    const ex = c * dx + s * dy;
    const ey = -s * dx + c * dy;
    const rx = F.L0[j + 2];
    const ry = F.L0[j + 3];
    const k0 = Math.hypot(ex / rx, ey / ry) + 1e-5;
    const k1 = Math.hypot(ex / (rx * rx), ey / (ry * ry)) + 1e-5;
    const sd = (k0 * (k0 - 1)) / k1;
    const m = 0.5 - 0.5 * Math.cos(Math.atan2(dy, dx) - F.L1[j + 1]);
    const w = F.L1[j + 2] + (F.L1[j + 3] - F.L1[j + 2]) * Math.pow(Math.max(m, 0), F.L2[j]);
    const cov = op * (1 - sstep(-w, w, sd));
    if (cov <= 0) continue;
    const rm = 0.5 * (rx + ry);
    const sx = (ex - F.L3[j] * rm) / (F.L2[j + 3] * rm);
    const sy = (ey - F.L3[j + 1] * rm) / (F.L2[j + 3] * rm);
    const sh = F.L2[j + 2] * Math.exp(-(sx * sx + sy * sy));
    cr += (F.face[0] + F.sheen[0] * sh - cr) * cov;
    cg += (F.face[1] + F.sheen[1] * sh - cg) * cov;
    cb += (F.face[2] + F.sheen[2] * sh - cb) * cov;
  }
  const rr = Math.max(r, 1e-5);
  const eb = Math.min(2, Math.max(0, 1 + F.edge[3] * ((qx / rr) * Math.cos(F.misc[0]) + (qy / rr) * Math.sin(F.misc[0]))));
  const eg = F.edge[0] * Math.exp(-Math.pow(Math.max(1 - r, 0) / F.edge[1], F.spin[2])) * eb * gain;
  const lz = (r - F.rim[2]) / F.rim[3];
  const line = F.rim[0] * Math.exp(-lz * lz) * Math.min(1.6, Math.max(0, 1.6 - 0.8 * eb)) * (0.3 + 0.7 * gain);
  const disc = 1 - sstep(1 - aa, 1 + aa + F.spin[3], r);
  const bg = F.out[1] * 0.25 * eb * eb * eb * gain * Math.exp(-Math.max(r - 1, 0) / 0.07);
  const bm = 1 - sstep(F.out[0] - aa, F.out[0] + aa, r);
  const fade = 1 - sstep(1.12, 1.42, r);
  const h = Math.exp(-Math.max(r - F.out[0], 0) / F.out[3]) * fade * (1 + (eb - 1) * F.misc[3]);
  const ha = F.misc[1] * fade;
  const acc = [cr, cg, cb];
  for (let k = 0; k < 3; k++) {
    const eh = F.glow[k] + (F.hot[k] - F.glow[k]) * F.edge[2];
    const lh = F.glow[k] + (F.hot[k] - F.glow[k]) * F.rim[1];
    const a = acc[k] + eg * eh;
    const bez = F.bezel[k] + F.glow[k] * bg;
    const inner = bez + (a - bez) * disc;
    const halo = F.glow[k] * F.out[2] * h * gain;
    o[k] = Math.min(1, Math.max(0, halo + (inner - halo) * bm + line * lh));
  }
  o[3] = ha + (1 - ha) * bm;
}

/* ------------------------------------------------------------------ colour parsing */

let parseCtx: CanvasRenderingContext2D | null = null;
const parseCache: Record<string, number[]> = {};
function parseColor(css: string): number[] {
  const hit = parseCache[css];
  if (hit) return hit;
  let out = [1, 1, 1];
  try {
    if (!parseCtx) {
      const c = document.createElement("canvas");
      c.width = 1;
      c.height = 1;
      parseCtx = c.getContext("2d", { willReadFrequently: true });
    }
    if (parseCtx) {
      parseCtx.clearRect(0, 0, 1, 1);
      parseCtx.fillStyle = "#000000"; // ls:keep
      parseCtx.fillStyle = css;
      parseCtx.fillRect(0, 0, 1, 1);
      const d = parseCtx.getImageData(0, 0, 1, 1).data;
      out = [d[0] / 255, d[1] / 255, d[2] / 255];
    }
  } catch {
    out = [1, 1, 1];
  }
  parseCache[css] = out;
  return out;
}

/* ------------------------------------------------------------------ numerals, drawn as strokes in a 100 unit tall box */

function sq(cx: number, cy: number, rx: number, ry: number): string {
  const kx = 0.7 * rx;
  const ky = 0.56 * ry;
  return (
    `M${cx} ${cy - ry}C${cx + kx} ${cy - ry} ${cx + rx} ${cy - ky} ${cx + rx} ${cy}` +
    `C${cx + rx} ${cy + ky} ${cx + kx} ${cy + ry} ${cx} ${cy + ry}` +
    `C${cx - kx} ${cy + ry} ${cx - rx} ${cy + ky} ${cx - rx} ${cy}` +
    `C${cx - rx} ${cy - ky} ${cx - kx} ${cy - ry} ${cx} ${cy - ry}Z`
  );
}

type Glyph = { w: number; d?: string; o?: string; l?: number; r?: number; flip?: boolean };

const SIX = "M121 23C113 11.5 100 7.5 80 7.5H56C24 7.5 7.5 24 7.5 50V68" + sq(68, 68, 60.5, 24.5);

const GLYPHS: Record<string, Glyph> = {
  "0": { w: 142, d: sq(71, 50, 63.5, 42.5) },
  "1": { w: 86, l: 9, d: "M5 25L38 7.5H44V92.5M0 92.5H86" },
  "2": { w: 127, d: "M7.5 31C7.5 15 20 7.5 44 7.5H84C107 7.5 119.5 15 119.5 29C119.5 43 108 49 88 55L7.5 88V92.5H127" },
  "3": { w: 131, d: "M8 26C11 13 24 7.5 46 7.5H84C107 7.5 120 14 120 28.5C120 43 107 49.5 86 49.5H52M86 49.5C110 49.5 123.5 57 123.5 71C123.5 86 110 92.5 86 92.5H46C23 92.5 10 87 6 73" },
  "4": { w: 135, d: "M99 8L11 67.5H135M101 0V100" },
  "5": { w: 131, d: "M119 7.5H24L15 47C32 41 50 38.5 76 38.5C108 38.5 123.5 48 123.5 65C123.5 84 110 92.5 84 92.5H46C23 92.5 10 87 6 73" },
  "6": { w: 136, d: SIX },
  "7": { w: 129, d: "M7.5 25V7.5H121L54 100" },
  "8": { w: 136, d: sq(68, 27.5, 48.5, 20) + sq(68, 70, 60.5, 22.5) },
  "9": { w: 136, d: SIX, flip: true },
  ":": { w: 26, l: -1, r: 9, o: "M13 37h0.01M13 87h0.01" },
  ".": { w: 26, l: -5, r: -5, o: "M13 87h0.01" },
  "-": { w: 90, d: "M10 50H80" },
  "%": { w: 124, d: sq(30, 25, 22.5, 17.5) + sq(94, 75, 22.5, 17.5) + "M93 4L31 96" },
  "°": { w: 40, r: -10, d: sq(20, 20, 14, 14) },
  C: { w: 132, d: "M124.5 35V23C117 12 103 7.5 83 7.5H56C24 7.5 7.5 24 7.5 50C7.5 76 24 92.5 56 92.5H83C103 92.5 117 87 124.5 76" },
  F: { w: 112, d: "M7.5 100V7.5H112M7.5 53H96" },
  " ": { w: 44 },
};

function canDraw(text: string): boolean {
  for (let i = 0; i < text.length; i++) if (!GLYPHS[text[i]]) return false;
  return text.length > 0;
}

function Numerals(props: { text: string; x: number; y: number; height: number; ink: string; weight?: number }) {
  const { text, x, y, height, ink, weight = 14.5 } = props;
  const items: { g: Glyph; x: number }[] = [];
  let pen = 0;
  for (let i = 0; i < text.length; i++) {
    const g = GLYPHS[text[i]];
    if (i > 0) pen += 12;
    pen += g.l || 0;
    items.push({ g, x: pen });
    pen += g.w + (g.r || 0);
  }
  const s = height / 100;
  return (
    <g transform={`translate(${x - (pen * s) / 2} ${y - height / 2}) scale(${s})`} fill="none" stroke={ink}>
      {items.map((it, i) => (
        <g key={i} transform={`translate(${it.x} 0)${it.g.flip ? ` rotate(180 ${it.g.w / 2} 50)` : ""}`}>
          {it.g.d ? <path d={it.g.d} strokeWidth={weight} strokeLinejoin="miter" strokeMiterlimit={3.4} /> : null}
          {it.g.o ? <path d={it.g.o} strokeWidth={25} strokeLinecap="round" /> : null}
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ helpers */

function decimalsOf(step: number): number {
  const s = String(step);
  const i = s.indexOf(".");
  return i < 0 ? 0 : Math.min(3, s.length - i - 1);
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function minutesOf(time: Date | number | string | undefined, now: Date | null): { minutes: number; date: Date | null } {
  if (typeof time === "string") {
    const m = /^(\d{1,2}):(\d{2})/.exec(time);
    if (m) return { minutes: (parseInt(m[1], 10) % 24) * 60 + (parseInt(m[2], 10) % 60), date: now };
    const parsed = new Date(time);
    if (!isNaN(parsed.getTime())) return { minutes: parsed.getHours() * 60 + parsed.getMinutes(), date: parsed };
    return { minutes: 0, date: now };
  }
  const d = time instanceof Date ? time : typeof time === "number" ? new Date(time) : now;
  if (!d) return { minutes: 0, date: null };
  return { minutes: d.getHours() * 60 + d.getMinutes(), date: d };
}

function arc(r: number, a0: number, a1: number): string {
  const x0 = r * Math.cos(a0);
  const y0 = r * Math.sin(a0);
  const x1 = r * Math.cos(a1);
  const y1 = r * Math.sin(a1);
  const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  return `M${x0.toFixed(3)} ${y0.toFixed(3)}A${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${x1.toFixed(3)} ${y1.toFixed(3)}`;
}

const DEG = Math.PI / 180;

type Live = {
  t: number;
  last: number;
  raw: number;
  outer: number;
  inner: number;
  kick: number;
  lift: number;
  gain: number;
  primed: boolean;
  secs: number | null;
};

/* ------------------------------------------------------------------ component */

export function FluidDial({
  variant = "brightness",
  value,
  defaultValue,
  min,
  max,
  step,
  onChange,
  label,
  caption,
  unit,
  time,
  color,
  highlight,
  background,
  ink = "#ffffff",
  font = '"Montserrat", "Avenir Next", Avenir, "Century Gothic", "Segoe UI", system-ui, sans-serif',
  interactive = true,
  speed = 1,
  seconds,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onFocus,
  onBlur,
  ...rest
}: FluidDialProps) {
  const P = PRESETS[variant] || PRESETS.brightness;
  const lo = min !== undefined ? min : P.min;
  const hi = max !== undefined ? max : P.max;
  const stp = step !== undefined && step > 0 ? step : P.step;
  const glowColor = color || P.glow;
  const hotColor = highlight || P.hot;
  const faceColor = background || P.face;
  const labelText = label !== undefined ? label : P.label;
  const unitText = unit !== undefined ? unit : P.unit;

  const controlled = value !== undefined;
  const [own, setOwn] = React.useState<number>(defaultValue !== undefined ? defaultValue : P.rest);
  const current = Math.min(hi, Math.max(lo, controlled ? (value as number) : own));

  const [now, setNow] = React.useState<Date | null>(null);
  const [ring, setRing] = React.useState(false);
  const [grabbing, setGrabbing] = React.useState(false);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const live = React.useRef<Live>({ t: 0, last: 0, raw: current, outer: 0, inner: 0, kick: 0, lift: 0, gain: 1, primed: false, secs: null });
  const drag = React.useRef<{ id: number; angle: number } | null>(null);
  const wheelAcc = React.useRef(0);
  const drawRef = React.useRef<(() => void) | null>(null);

  // Latest props for the render loop, so the GL context is created once.
  const cfg = React.useRef({ P, lo, hi, stp, current, glowColor, hotColor, faceColor, ink, speed, seconds, controlled, onChange, interactive });
  cfg.current = { P, lo, hi, stp, current, glowColor, hotColor, faceColor, ink, speed, seconds, controlled, onChange, interactive };

  if (!drag.current) live.current.raw = current;

  const perUnit = variant === "clock" ? TAU / 60 : SWEEP / Math.max(1e-6, hi - lo);

  const commit = React.useCallback((raw: number) => {
    const c = cfg.current;
    const snapped = Math.round((raw - c.lo) / c.stp) * c.stp + c.lo;
    const dec = decimalsOf(c.stp);
    const next = Math.min(c.hi, Math.max(c.lo, parseFloat(snapped.toFixed(dec + 2))));
    if (next !== c.current) {
      if (!c.controlled) setOwn(next);
      if (c.onChange) c.onChange(next);
    }
  }, []);

  /* clock tick */
  React.useEffect(() => {
    if (variant !== "clock" || time !== undefined) {
      setNow(new Date());
      return;
    }
    setNow(new Date());
    let timer = 0;
    const arm = () => {
      timer = window.setTimeout(() => {
        setNow(new Date());
        arm();
      }, 1000 - (Date.now() % 1000) + 20);
    };
    arm();
    return () => window.clearTimeout(timer);
  }, [variant, time]);

  /* renderer */
  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const F = newFrame();
    const L = live.current;
    let raf = 0;
    let visible = true;
    let hidden = typeof document !== "undefined" && document.hidden;
    let gl: WebGLRenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let ctx2d: CanvasRenderingContext2D | null = null;
    let small: HTMLCanvasElement | null = null;
    let smallCtx: CanvasRenderingContext2D | null = null;
    let img: ImageData | null = null;
    const loc: Record<string, WebGLUniformLocation | null> = {};
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduced = !!(mq && mq.matches);

    const setupGL = (): boolean => {
      try {
        gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }) as WebGLRenderingContext | null;
      } catch {
        gl = null;
      }
      if (!gl) return false;
      const mk = (type: number, src: string) => {
        const s = gl!.createShader(type);
        if (!s) return null;
        gl!.shaderSource(s, src);
        gl!.compileShader(s);
        return gl!.getShaderParameter(s, gl!.COMPILE_STATUS) ? s : null;
      };
      const vs = mk(gl.VERTEX_SHADER, VERT);
      const fs = mk(gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram();
      if (!vs || !fs || !prog) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      ["uRes", "uUnit", "uL0", "uL1", "uL2", "uL3", "uB0", "uB1", "uGlow", "uHot", "uFace", "uSheen", "uBezel", "uEdge", "uRim", "uOut", "uMisc", "uSpin"].forEach((n) => {
        loc[n] = gl!.getUniformLocation(prog!, n);
      });
      gl.disable(gl.BLEND);
      return true;
    };

    let useGL = setupGL();
    if (!useGL) {
      gl = null;
      ctx2d = canvas.getContext("2d");
    }

    const resize = () => {
      const side = root.getBoundingClientRect().width || root.offsetWidth || 240;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.max(64, Math.round(((side * SPAN) / BOX) * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
    };

    const advance = (dt: number) => {
      const c = cfg.current;
      const p = c.P;
      const target = p.spin * (L.raw - p.rest) * (p === PRESETS.clock ? TAU / 60 : SWEEP / Math.max(1e-6, c.hi - c.lo));
      const span = Math.max(1e-6, c.hi - c.lo);
      const liftTo = p === PRESETS.brightness ? -((L.raw - p.rest) / span) * (L.raw > p.rest ? 0.5 : 0.95) : 0;
      const gainTo = p === PRESETS.lighting ? Math.min(1.3, 0.07 + (0.93 * (L.raw - c.lo)) / Math.max(1e-6, p.rest - c.lo)) : p === PRESETS.brightness ? 0.5 + 0.5 * Math.min(1.2, (L.raw - c.lo) / Math.max(1e-6, p.rest - c.lo)) : 1;
      if (!L.primed || dt <= 0) {
        L.outer = target;
        L.inner = target;
        L.kick = 0;
        L.lift = liftTo;
        L.gain = gainTo;
        L.primed = true;
        return;
      }
      L.kick *= Math.exp(-dt * 4.5);
      L.outer += (target + L.kick - L.outer) * (1 - Math.exp(-dt * 13));
      L.inner += (target - L.inner) * (1 - Math.exp(-dt * 3.2));
      L.lift += (liftTo - L.lift) * (1 - Math.exp(-dt * 7));
      L.gain += (gainTo - L.gain) * (1 - Math.exp(-dt * 7));
    };

    const settled = () => {
      const c = cfg.current;
      const p = c.P;
      const target = p.spin * (L.raw - p.rest) * (p === PRESETS.clock ? TAU / 60 : SWEEP / Math.max(1e-6, c.hi - c.lo));
      return Math.abs(L.outer - target) < 0.0005 && Math.abs(L.inner - target) < 0.0005 && Math.abs(L.kick) < 0.0005;
    };

    const draw = () => {
      const c = cfg.current;
      const p = c.P;
      fillFrame(F, p, L.t, L.lift, L.gain, L.inner, L.outer);
      const inkRgb = parseColor(c.ink);
      F.glow = parseColor(c.glowColor);
      F.hot = parseColor(c.hotColor);
      F.face = parseColor(c.faceColor);
      F.sheen = [inkRgb[0] * p.sheen[0] + F.glow[0] * p.sheen[1], inkRgb[1] * p.sheen[0] + F.glow[1] * p.sheen[1], inkRgb[2] * p.sheen[0] + F.glow[2] * p.sheen[1]];
      F.bezel = [F.face[0] * 0.25, F.face[1] * 0.25, F.face[2] * 0.25];
      const w = canvas.width;
      const unitPx = w / (2 * SPAN);
      if (gl && prog) {
        gl.viewport(0, 0, w, w);
        gl.uniform2f(loc.uRes, w, w);
        gl.uniform1f(loc.uUnit, unitPx);
        gl.uniform4fv(loc.uL0, F.L0);
        gl.uniform4fv(loc.uL1, F.L1);
        gl.uniform4fv(loc.uL2, F.L2);
        gl.uniform4fv(loc.uL3, F.L3);
        gl.uniform4fv(loc.uB0, F.B0);
        gl.uniform4fv(loc.uB1, F.B1);
        gl.uniform3fv(loc.uGlow, F.glow);
        gl.uniform3fv(loc.uHot, F.hot);
        gl.uniform3fv(loc.uFace, F.face);
        gl.uniform3fv(loc.uSheen, F.sheen);
        gl.uniform3fv(loc.uBezel, F.bezel);
        gl.uniform4fv(loc.uEdge, F.edge);
        gl.uniform4fv(loc.uRim, F.rim);
        gl.uniform4fv(loc.uOut, F.out);
        gl.uniform4fv(loc.uMisc, F.misc);
        gl.uniform4fv(loc.uSpin, F.spin);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        const n = 168;
        if (!small) {
          small = document.createElement("canvas");
          small.width = n;
          small.height = n;
          smallCtx = small.getContext("2d");
          img = smallCtx ? smallCtx.createImageData(n, n) : null;
        }
        if (smallCtx && img) {
          const o = [0, 0, 0, 0];
          const aa = (1.2 * 2 * SPAN) / n;
          for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
              shadePixel(F, (((x + 0.5) / n) * 2 - 1) * SPAN, (((y + 0.5) / n) * 2 - 1) * SPAN, aa, o);
              const k = (y * n + x) * 4;
              const a = Math.max(o[3], Math.max(o[0], o[1], o[2]));
              img.data[k] = a > 0 ? (o[0] / a) * 255 : 0;
              img.data[k + 1] = a > 0 ? (o[1] / a) * 255 : 0;
              img.data[k + 2] = a > 0 ? (o[2] / a) * 255 : 0;
              img.data[k + 3] = a * 255;
            }
          }
          smallCtx.putImageData(img, 0, 0);
          ctx2d.clearRect(0, 0, w, w);
          ctx2d.imageSmoothingEnabled = true;
          ctx2d.drawImage(small, 0, 0, w, w);
        }
      }
    };

    const frame = (nowMs: number) => {
      raf = 0;
      const c = cfg.current;
      const dt = L.last ? Math.min(0.05, (nowMs - L.last) / 1000) : 0;
      L.last = nowMs;
      if (!reduced) L.t += dt * c.speed;
      advance(reduced ? 0 : dt);
      draw();
      schedule();
    };

    const schedule = () => {
      const c = cfg.current;
      if (raf || !visible || hidden) return;
      if (c.seconds !== undefined) return;
      if (reduced || c.speed === 0) {
        if (reduced || settled()) return;
      }
      raf = requestAnimationFrame(frame);
    };

    // Called from React whenever props change, and by the drag handlers.
    drawRef.current = () => {
      const c = cfg.current;
      if (c.seconds !== undefined) {
        const dt = L.secs !== null ? c.seconds - L.secs : 0;
        L.secs = c.seconds;
        L.t = c.seconds;
        advance(dt > 0 && dt < 0.2 ? dt : 0);
        draw();
        return;
      }
      L.secs = null;
      if (reduced) {
        advance(0);
        draw();
        return;
      }
      if (!raf) {
        L.last = 0;
        if (!visible || hidden) {
          advance(0);
          draw();
        } else schedule();
      }
    };

    resize();
    advance(0);
    draw();
    schedule();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { resize(); draw(); }) : null;
    if (ro) ro.observe(root);
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((es) => {
          visible = es[es.length - 1].isIntersecting;
          if (visible) { L.last = 0; schedule(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
        })
      : null;
    if (io) io.observe(root);
    const onVis = () => {
      hidden = document.hidden;
      if (hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!hidden) { L.last = 0; schedule(); }
    };
    document.addEventListener("visibilitychange", onVis);
    const onMq = () => {
      reduced = !!(mq && mq.matches);
      if (reduced) L.t = 0;
      L.last = 0;
      advance(0);
      draw();
      schedule();
    };
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", onMq);
      else mq.addListener(onMq);
    }
    const onLost = (e: Event) => { e.preventDefault(); if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    const onRestored = () => { useGL = setupGL(); L.last = 0; draw(); schedule(); };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      drawRef.current = null;
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (mq) {
        if (mq.removeEventListener) mq.removeEventListener("change", onMq);
        else mq.removeListener(onMq);
      }
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
      }
    };
  }, []);

  /* redraw on prop changes */
  React.useEffect(() => {
    if (drawRef.current) drawRef.current();
  });

  /* wheel, registered by hand so it can call preventDefault */
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || !interactive) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = cfg.current;
      wheelAcc.current += -(e.deltaY || e.deltaX) / 40;
      const whole = wheelAcc.current > 0 ? Math.floor(wheelAcc.current) : Math.ceil(wheelAcc.current);
      if (whole !== 0) {
        wheelAcc.current -= whole;
        const L = live.current;
        if (c.P.spin === 0) L.kick = Math.max(-0.5, Math.min(0.5, L.kick + whole * 0.08));
        commit(c.current + whole * c.stp);
      }
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [interactive, commit]);

  const angleAt = (e: React.PointerEvent<HTMLDivElement>): number => {
    const b = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2));
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (onPointerDown) onPointerDown(e);
    if (!interactive || e.defaultPrevented || e.button > 0) return;
    drag.current = { id: e.pointerId, angle: angleAt(e) };
    live.current.raw = current;
    setGrabbing(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is optional */
    }
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (onPointerMove) onPointerMove(e);
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const a = angleAt(e);
    let da = a - d.angle;
    if (da > Math.PI) da -= TAU;
    if (da < -Math.PI) da += TAU;
    d.angle = a;
    const L = live.current;
    L.raw = Math.min(hi, Math.max(lo, L.raw + da / perUnit));
    if (P.spin === 0) L.kick = Math.max(-0.6, Math.min(0.6, L.kick + da * 0.55));
    commit(L.raw);
    if (drawRef.current) drawRef.current();
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerup" && onPointerUp) onPointerUp(e);
    if (e.type === "pointercancel" && onPointerCancel) onPointerCancel(e);
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setGrabbing(false);
    if (drawRef.current) drawRef.current();
  };

  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onKeyDown) onKeyDown(e);
    if (!interactive || e.defaultPrevented) return;
    let next: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = current + stp;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = current - stp;
    else if (e.key === "PageUp") next = current + stp * 10;
    else if (e.key === "PageDown") next = current - stp * 10;
    else if (e.key === "Home") next = lo;
    else if (e.key === "End") next = hi;
    if (next === null) return;
    e.preventDefault();
    if (P.spin === 0) live.current.kick = Math.max(-0.5, Math.min(0.5, live.current.kick + (next > current ? 0.1 : -0.1)));
    commit(next);
  };

  /* text */
  const dec = decimalsOf(stp);
  const clock = minutesOf(time, now);
  const shownMinutes = (((clock.minutes + Math.round(current)) % 1440) + 1440) % 1440;
  const timeText = `${pad2(Math.floor(shownMinutes / 60))}:${pad2(shownMinutes % 60)}`;
  const numberText = current.toFixed(dec);
  const dateText = caption !== undefined ? caption : clock.date ? `${WEEKDAYS[clock.date.getDay()]}, ${clock.date.getDate()} ${MONTHS[clock.date.getMonth()]}` : "";
  const valueText = variant === "clock" ? timeText : unitText === "%" ? `${numberText} percent` : `${numberText} ${unitText}`.trim();
  const small: React.CSSProperties = { fontFamily: font, fill: ink, fontWeight: 400 };

  const ticks: React.ReactNode[] = [];
  if (variant === "clock") {
    for (let i = 0; i < 40; i++) {
      const a = (i * 9 + 4.5) * DEG;
      ticks.push(<line key={i} x1={Math.cos(a) * 96.2} y1={Math.sin(a) * 96.2} x2={Math.cos(a) * 99.6} y2={Math.sin(a) * 99.6} />);
    }
  }

  const unitNode = (x: number, y: number) =>
    unitText ? (
      canDraw(unitText) ? (
        <Numerals text={unitText} x={x} y={y} height={variant === "climate" ? 7.6 : 6.2} ink={ink} weight={13} />
      ) : (
        <text x={x} y={y + 2.6} textAnchor="middle" style={{ ...small, fontSize: 7.4 }}>{unitText}</text>
      )
    ) : null;

  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={interactive ? 0 : -1}
      aria-label={P.title}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={current}
      aria-valuetext={valueText}
      aria-disabled={interactive ? undefined : true}
      aria-orientation="vertical"
      {...rest}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      onKeyDown={handleKey}
      onFocus={(e) => {
        if (onFocus) onFocus(e);
        let fv = true;
        try {
          fv = e.currentTarget.matches(":focus-visible");
        } catch {
          fv = true;
        }
        setRing(fv);
      }}
      onBlur={(e) => {
        if (onBlur) onBlur(e);
        setRing(false);
      }}
      style={{
        position: "relative",
        width: "100%",
        minWidth: 160,
        aspectRatio: "1 / 1",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        outline: "none",
        cursor: interactive ? (grabbing ? "grabbing" : "grab") : "default",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", left: "-12.3%", top: "-12.3%", width: "124.6%", height: "124.6%", pointerEvents: "none", display: "block" }}
      />
      <svg
        viewBox="-114 -114 228 228"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}
      >
        {ring ? <circle r={111} fill="none" stroke={ink} strokeOpacity={0.7} strokeWidth={1} /> : null}
        {variant === "clock" ? (
          <g>
            <g stroke={ink} strokeOpacity={0.1} strokeWidth={0.5}>{ticks}</g>
            <Numerals text={timeText} x={0} y={0.5} height={15.6} ink={ink} />
            {labelText ? (
              <g>
                <g transform="translate(-15.9 20.7) scale(0.85)" fill="none" stroke={ink} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.72}>
                  <path d="M-1.9 1.6H-2.3A2.25 2.25 0 0 1 -2.6 -2.85A3.05 3.05 0 0 1 3.2 -2.1A1.9 1.9 0 0 1 3 1.6H2.2" />
                  <circle cx={0.1} cy={1.9} r={1.25} />
                </g>
                <text x={-9.6} y={23.7} style={{ ...small, fontSize: 9.1 }} fillOpacity={0.94}>{labelText}</text>
              </g>
            ) : null}
            {dateText ? (
              <g>
                <path id={`${uid}d`} d={arc(94.9, 121.75 * DEG, 1.75 * DEG)} fill="none" />
                <text style={{ ...small, fontSize: 9.3, fontWeight: 400, letterSpacing: "0.02em" }} fillOpacity={0.6}>
                  <textPath href={`#${uid}d`} startOffset="50%" textAnchor="middle">{dateText}</textPath>
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
        {variant === "lighting" ? (
          <g>
            <g transform="translate(12 1.2)" fill="none" stroke={ink} strokeWidth={1.05} strokeLinecap="round" strokeLinejoin="round">
              <path d="M0 -11.6V-9.2M-11.4 1.4A11.4 10.6 0 0 1 11.4 1.4ZM-5.2 1.6A5.2 5.4 0 0 0 5.2 1.6" />
              <path d="M-9.3 7.2L-11 9.4M-5.6 9.3L-6.8 11.6M9.3 7.2L11 9.4M5.6 9.3L6.8 11.6" strokeWidth={1} />
            </g>
            {labelText ? <text x={12} y={30.2} textAnchor="middle" style={{ ...small, fontSize: 9.6 }} fillOpacity={0.82}>{labelText}</text> : null}
          </g>
        ) : null}
        {variant === "brightness" ? (
          <g>
            <Numerals text={numberText} x={0} y={-2.6} height={19.6} ink={ink} weight={15.5} />
            {unitNode(49.3, -17.7)}
            {labelText ? (
              <g>
                <path id={`${uid}b`} d={arc(91.4, 167.5 * DEG, 287.5 * DEG)} fill="none" />
                <text style={{ ...small, fontSize: 8.5, letterSpacing: "0.02em" }} fillOpacity={0.6}>
                  <textPath href={`#${uid}b`} startOffset="50%" textAnchor="middle">{labelText}</textPath>
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
        {variant === "climate" ? (
          <g>
            <Numerals text={numberText} x={-1} y={-2.2} height={19.5} ink={ink} />
            {unitNode(56.5, -19.5)}
            {labelText ? <text x={0} y={23.6} textAnchor="middle" style={{ ...small, fontSize: 9.2 }} fillOpacity={0.84}>{labelText}</text> : null}
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export default FluidDial;
