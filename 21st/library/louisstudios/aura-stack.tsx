"use client"

// Aura Stack by Louis Studios.
// 140+ more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

export interface AuraStackProps {
  /** The word repeated down the stack. Pass an array to give each line its own word; lines cycle through it. */
  text?: string | string[]
  /** How many times the word is stacked, from 1 to 8. */
  lines?: number
  /** CSS font-family stack for the letters, drawn at weight 900. Any heavy grotesque works: the letters are scaled to the same tall, tight proportions, and long words are condensed further to fit. */
  font?: string
  /** Colour sets for the lines, top to bottom, each as [aura, inner] or [aura, inner, rim]. The aura is the soft outer glow, the inner colour is the smear that bleeds inside the letters, and the rim is the hot outline (derived from the other two when left out). Lines cycle through the list, and the list rolls down the stack over time. */
  palettes?: string[][]
  /** Backdrop colour behind the stack. Use "transparent" to let the page show through. */
  background?: string
  /** Size of the aura. 1 matches the designed look; 0.5 keeps it tight, 1.5 makes it bloom. */
  glow?: number
  /** Playback speed multiplier. 1 plays the 12 second loop at its designed pace; 0 holds the current frame. */
  speed?: number
  /** Lets the pointer heat the line under it: that line brightens and its aura grows, strongest near the pointer. */
  interactive?: boolean
  /** Rolls the palettes down the stack, so every few seconds each line hands its colours to the line below. Set false to keep each line in its own colours. */
  roll?: boolean
  /** Converts the text to capitals before drawing. The look is designed for all caps. */
  uppercase?: boolean
  /** Text announced to assistive technology. Defaults to the word. */
  ariaLabel?: string
  /** Class name for the outer element. Give it a size; the canvas fills it. */
  className?: string
  /** Inline styles for the outer element. */
  style?: React.CSSProperties
}

/* ------------------------------------------------------------------ */
/* Design constants                                                     */
/* ------------------------------------------------------------------ */

const DEFAULT_TEXT = "STUDIOS"
const DEFAULT_FONT = '"HelveticaNeue-CondensedBlack", "Helvetica Neue Condensed Black", "Arial Black", "Archivo Black", Impact, sans-serif'
const DEFAULT_PALETTES: string[][] = [
  ["#f59c0a", "#b85a46", "#fff8f2"],
  ["#12e8d8", "#c8ac26", "#9cf08c"],
  ["#1446f5", "#e83c92", "#fde2f2"],
  ["#f4b814", "#d42318", "#e8561a"],
]

const MAX_LINES = 8
// Seconds in one loop of the flowing noise; the palette roll takes 3 s per step, so 4 palettes also loop in 12 s.
const LOOP = 12
const STEP = 3
// Line pitch in cap heights, and the share of the frame the stack may fill.
const PITCH = 1.59
const FILL_W = 0.79
const FILL_H = 0.824
// Tracking in em. Letters are scaled horizontally so this calibration string averages CAL_W cap heights,
// which gives any heavy face the tall, tight proportions of the design; long words condense further to fit.
const TRACK = 0
const CAL = "ABCDEHKMNORSUWY"
const CAL_W = 13.75
const MIN_SQUEEZE = 0.7
// Blur levels, in cap heights: SIG0 * SIGR^k for k = 0..7.
const SIG0 = 0.006
const SIGR = 1.6
// Empty margin around each word in the mask atlas, in cap heights.
const PAD = 0.66

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number]

let parseCanvas: CanvasRenderingContext2D | null = null
function parseColor(c: string): [number, number, number, number] {
  if (!parseCanvas) {
    const cv = document.createElement("canvas")
    cv.width = cv.height = 1
    parseCanvas = cv.getContext("2d", { willReadFrequently: true } as CanvasRenderingContext2DSettings)
  }
  const x = parseCanvas
  if (!x) return [0, 0, 0, 1]
  x.clearRect(0, 0, 1, 1)
  x.fillStyle = "#000000" // ls:keep
  x.fillStyle = c
  x.fillRect(0, 0, 1, 1)
  const d = x.getImageData(0, 0, 1, 1).data
  const a = d[3] / 255
  if (a <= 0) return [0, 0, 0, 0]
  return [d[0] / 255 / a, d[1] / 255 / a, d[2] / 255 / a, a]
}

type Pal = { aura: RGB; inner: RGB; rim: RGB }

function parsePalettes(list: string[][]): Pal[] {
  const out: Pal[] = []
  for (const p of list) {
    if (!p || p.length < 2) continue
    const a = parseColor(p[0])
    const i = parseColor(p[1])
    const aura: RGB = [a[0], a[1], a[2]]
    const inner: RGB = [i[0], i[1], i[2]]
    let rim: RGB
    if (p[2]) {
      const r = parseColor(p[2])
      rim = [r[0], r[1], r[2]]
    } else {
      const m: RGB = [(aura[0] + inner[0]) / 2, (aura[1] + inner[1]) / 2, (aura[2] + inner[2]) / 2]
      const mx = Math.max(m[0], m[1], m[2], 1e-3)
      rim = [0.3 * (m[0] / mx) + 0.7, 0.3 * (m[1] / mx) + 0.7, 0.3 * (m[2] / mx) + 0.7]
    }
    out.push({ aura, inner, rim })
  }
  return out.length ? out : parsePalettes(DEFAULT_PALETTES)
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

type Atlas = {
  canvas: HTMLCanvasElement
  ct: number
  pad: number
  rowH: number
  widths: number[]
  sq: number
  rows: string[]
}

type Metrics = { natural: number[]; auto: number }

// Natural ink widths of each word in cap heights (tracking included, no squeeze) and the automatic squeeze.
function measureMetrics(rows: string[], font: string): Metrics {
  const probe = document.createElement("canvas").getContext("2d")
  if (!probe) return { natural: rows.map(() => 5), auto: 1 }
  probe.font = `900 100px ${font}`
  const capAt100 = probe.measureText("H").actualBoundingBoxAscent || 72
  const anyCtx = probe as any
  if ("letterSpacing" in anyCtx) anyCtx.letterSpacing = `${TRACK * 100}px`
  const w = (s: string) => {
    const m = probe.measureText(s)
    return ((m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width)) / capAt100
  }
  const cal = w(CAL)
  return { natural: rows.map(w), auto: Math.min(1.4, Math.max(0.55, cal > 0 ? CAL_W / cal : 1)) }
}

function buildAtlas(rows: string[], font: string, ct: number, sq: number, maxTex: number): Atlas | null {
  const probe = document.createElement("canvas").getContext("2d")
  if (!probe) return null
  probe.font = `900 100px ${font}`
  const capAt100 = probe.measureText("H").actualBoundingBoxAscent || 72
  const measure = (s: string, size: number) => {
    probe.font = `900 ${size}px ${font}`
    const anyCtx = probe as any
    if ("letterSpacing" in anyCtx) anyCtx.letterSpacing = `${TRACK * size}px`
    const m = probe.measureText(s)
    const left = m.actualBoundingBoxLeft || 0
    const right = m.actualBoundingBoxRight || m.width
    return { left, w: Math.max(1, left + right) }
  }
  // Ink widths in cap heights.
  const capW = rows.map((s) => (measure(s, 100).w * sq) / capAt100)
  const widest = Math.max(...capW)
  let c = Math.round(ct)
  const fit = Math.floor(Math.min(4096, maxTex) / (widest + 2 * PAD + 0.1))
  c = Math.max(24, Math.min(c, fit))
  const pad = Math.ceil(PAD * c)
  const rowH = c + 2 * pad
  const cv = document.createElement("canvas")
  cv.width = Math.ceil(widest * c + 2 * pad)
  cv.height = rowH * rows.length
  const x = cv.getContext("2d")
  if (!x) return null
  x.fillStyle = "#000000" // ls:keep
  x.fillRect(0, 0, cv.width, cv.height)
  const size = (100 * c) / capAt100
  rows.forEach((s, r) => {
    const m = measure(s, size)
    x.save()
    x.font = `900 ${size}px ${font}`
    const anyCtx = x as any
    if ("letterSpacing" in anyCtx) anyCtx.letterSpacing = `${TRACK * size}px`
    x.fillStyle = "#ffffff" // ls:keep
    x.textBaseline = "alphabetic"
    x.translate(pad, r * rowH)
    x.scale(sq, 1)
    x.fillText(s, m.left, pad + c)
    x.restore()
  })
  return { canvas: cv, ct: c, pad, rowH, widths: capW, sq, rows }
}

/* ------------------------------------------------------------------ */
/* Shaders                                                              */
/* ------------------------------------------------------------------ */

const VERT = `attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`

const BLUR_FRAG = `
precision highp float;
uniform sampler2D uSrc; uniform vec2 uDir; uniform vec4 uSig; uniform float uStep; uniform int uN; uniform float uFirst;
varying vec2 vUv;
void main(){
  vec4 s2 = 2.0 * uSig * uSig;
  vec4 c = texture2D(uSrc, vUv);
  c = mix(c, c.rrrr, uFirst);
  vec4 acc = c; vec4 ws = vec4(1.0);
  for (int i = 1; i < 64; i++) {
    if (i > uN) break;
    float x = float(i) * uStep;
    vec4 w = exp(-x * x / s2);
    vec4 a = texture2D(uSrc, vUv + uDir * x);
    vec4 b = texture2D(uSrc, vUv - uDir * x);
    a = mix(a, a.rrrr, uFirst);
    b = mix(b, b.rrrr, uFirst);
    acc += (a + b) * w; ws += 2.0 * w;
  }
  gl_FragColor = acc / ws;
}`

const FRAG = `
precision highp float;
#define MAXL ${MAX_LINES}
uniform vec2 uRes;
uniform float uCap;
uniform int uLines;
uniform vec4 uLine[MAXL];
uniform vec3 uAuraA[MAXL];
uniform vec3 uInnerA[MAXL];
uniform vec3 uRimA[MAXL];
uniform vec3 uAuraB[MAXL];
uniform vec3 uInnerB[MAXL];
uniform vec3 uRimB[MAXL];
uniform vec2 uState[MAXL];
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uTex;
uniform vec3 uAtlas;
uniform float uPhase;
uniform float uGlow;
uniform float uBLo;
uniform vec2 uPtr;
uniform vec4 uBg;

vec2 hash22(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}
// Gradient noise that repeats every per cells, so the loop is seamless.
float pn(vec2 p, vec2 per){
  vec2 i = floor(p); vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 i0 = mod(i, per); vec2 i1 = mod(i + 1.0, per);
  float a = dot(hash22(i0), f);
  float b = dot(hash22(vec2(i1.x, i0.y)), f - vec2(1.0, 0.0));
  float c = dot(hash22(vec2(i0.x, i1.y)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i1), f - 1.0);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float erfinv(float x){
  float w = -log((1.0 - x) * (1.0 + x));
  float p;
  if (w < 5.0) {
    w -= 2.5;
    p = 2.81022636e-08; p = 3.43273939e-07 + p * w; p = -3.5233877e-06 + p * w; p = -4.39150654e-06 + p * w;
    p = 0.00021858087 + p * w; p = -0.00125372503 + p * w; p = -0.00417768164 + p * w; p = 0.246640727 + p * w; p = 1.50140941 + p * w;
  } else {
    w = sqrt(w) - 3.0;
    p = -0.000200214257; p = 0.000100950558 + p * w; p = 0.00134934322 + p * w; p = -0.00367342844 + p * w;
    p = 0.00573950773 + p * w; p = -0.0076224613 + p * w; p = 0.00943887047 + p * w; p = 1.00167406 + p * w; p = 2.83297682 + p * w;
  }
  return p * x;
}
float gs(float x){ return exp(-x * x); }
float pick(vec4 a, vec4 b, float k){
  return dot(a, max(1.0 - abs(vec4(0.0, 1.0, 2.0, 3.0) - k), 0.0)) + dot(b, max(1.0 - abs(vec4(4.0, 5.0, 6.0, 7.0) - k), 0.0));
}
// Signed distance to the blurred letter edge in cap heights, positive outside.
float edgeDist(vec4 A, vec4 B, float k, float sig){
  float b = clamp(pick(A, B, k), 1e-4, 1.0 - 1e-4);
  return sig * 1.41421356 * erfinv(1.0 - 2.0 * b);
}

// Heat along the word: hot on the left, a warm middle, cool to the right, and a hot top right corner.
float heatAt(float un, vec2 q, float seed, float ph){
  float top = smoothstep(0.85, 0.0, q.y);
  float b = 0.04;
  b += 1.0 * gs(max(un - 0.16, 0.0) / 0.17);
  b += 0.5 * gs((un - 0.39) / 0.07);
  b += 0.62 * gs((un - 0.74) / 0.075) * (0.7 + 0.3 * smoothstep(0.2, 1.0, q.y));
  b += 1.0 * gs(max(0.0, 0.93 - un) / 0.11) * (0.6 + 0.4 * top);
  b += 0.5 * gs(max(0.0, 0.97 - un) / 0.07) * top;
  b += 0.15 * pn(vec2(q.x * 0.9 - ph * 8.0, q.y * 0.8 + seed * 3.7), vec2(8.0, 289.0));
  b *= 1.0 + 0.09 * sin(6.2831853 * ph * 4.0 + seed * 1.9);
  return b;
}

vec3 shade(vec2 frag, vec4 L, vec3 aA, vec3 iA, vec3 rA, vec3 aB, vec3 iB, vec3 rB, vec2 st, float seed){
  float ph = uPhase;
  vec2 q = (frag - L.xy) / uCap;
  float un = q.x / L.z;
  float h = heatAt(un, q, seed, ph);
  vec2 pq = (uPtr - L.xy) / uCap;
  h += st.y * (0.3 + 0.55 * gs((q.x - pq.x) / 1.3));
  h = clamp(h, 0.0, 1.45);
  float hc = min(h, 1.0);

  // Wobble and drip: the outline breathes, and hot lower edges hang down like heat.
  float wa = mix(0.008, 0.03, hc);
  vec2 wp = q * 2.6 + vec2(seed * 3.1, 0.0);
  vec2 disp = vec2(pn(wp + vec2(0.0, -ph * 12.0), vec2(289.0, 12.0)), pn(wp + vec2(5.2, 1.7 - ph * 12.0), vec2(289.0, 12.0))) * wa;
  float dr = max(0.0, 0.45 + 0.9 * pn(vec2(q.x * 3.2 + seed * 1.7, q.y * 0.5 - ph * 6.0), vec2(289.0, 6.0)));
  float drip = hc * hc * 0.17 * dr * smoothstep(0.3, 1.05, q.y);
  vec2 qs = q + disp - vec2(0.0, drip);

  // Sample the blur pyramid at the level the heat asks for.
  float sig = clamp(mix(0.012, 0.09, pow(hc, 1.2)) * uGlow * (1.0 + 0.25 * max(h - 1.0, 0.0)), ${SIG0.toFixed(4)}, ${(SIG0 * Math.pow(SIGR, 7)).toFixed(4)});
  float kf = clamp(log(sig / ${SIG0.toFixed(4)}) / log(${SIGR.toFixed(3)}), 0.0, 6.999);
  float k0 = floor(kf); float fk = kf - k0;
  vec2 tp = qs * uAtlas.x + vec2(uAtlas.y, uAtlas.y + L.w * uAtlas.z);
  vec2 uv = tp / uTex;
  vec4 A = texture2D(uTexA, uv); vec4 B = texture2D(uTexB, uv);
  float s0 = ${SIG0.toFixed(4)} * pow(${SIGR.toFixed(3)}, k0);
  float d = mix(edgeDist(A, B, k0, s0), edgeDist(A, B, k0 + 1.0, s0 * ${SIGR.toFixed(3)}), fk);
  float bl = mix(pick(A, B, k0), pick(A, B, k0 + 1.0), fk);

  float dO = max(d, 0.0); float dI = max(-d, 0.0);
  // Three bands, like stacked layer styles: an outer aura, a hot rim on the edge and an inner glow.
  // On the hot side the aura's outer edge is lumpy, like heat haze.
  float lump = pn(vec2(q.x * 4.2 + seed * 2.0, q.y * 3.0 - ph * 12.0), vec2(289.0, 12.0)) + 0.5 * pn(vec2(q.x * 9.0 - seed, q.y * 6.0 - ph * 24.0), vec2(289.0, 24.0));
  float ra = mix(0.03, 0.15, hc) * uGlow * mix(1.15, 0.82, smoothstep(-0.2, 1.2, q.y)) * (1.0 + 0.45 * max(h - 1.0, 0.0)) * (1.0 + 0.3 * hc * hc * lump);
  float ri = mix(0.018, 0.10, hc);
  float rw = mix(0.024, 0.03, hc);
  float shoulder = mix(0.012, 0.06, hc);
  float auraT = d >= 0.0 ? exp(-pow(dO / ra, 4.0)) * (mix(0.55, 0.8, hc) + mix(0.45, 0.2, hc) * smoothstep(0.0, shoulder, dO)) : mix(0.55, 0.8, hc) * exp(-pow(dI / mix(0.01, 0.022, hc), 2.0));
  auraT *= smoothstep(0.0, uBLo, bl);
  // The hot rim is white with a tight outer edge and a softer inner edge that blends into the inner colour.
  float rwe = d > 0.0 ? rw * mix(1.0, 0.72, hc) : rw * mix(1.0, 1.05, hc);
  float rimT = exp(-pow(abs(d) / rwe, mix(3.0, 2.6, hc)));
  float innT = d <= 0.0 ? exp(-pow(dI / ri, 4.0)) * (0.55 + 0.45 * smoothstep(0.0, shoulder, dI)) : 0.55 * exp(-dO * dO / 1.44e-4);

  // Inner smear: colour rises from the bottom of the letters in ragged streaks that flow left to right,
  // broken by black vertical voids and dark tongues hanging from the top inner edge.
  float st1 = pn(vec2(qs.x * 9.0 - ph * 72.0, qs.y * 1.3 - ph * 3.0 + seed), vec2(72.0, 3.0));
  float st2 = pn(vec2(qs.x * 1.8 - ph * 16.0, qs.y * 0.7 + seed * 2.3), vec2(16.0, 289.0));
  float st3 = pn(vec2(qs.x * 15.0 - ph * 120.0, qs.y * 0.55 + seed * 1.1), vec2(120.0, 289.0));
  float rise = smoothstep(0.16, 0.74, qs.y + 0.2 * st1 + 0.3 * st2 + 0.1 * st3);
  float tn = pn(vec2(qs.x * 3.6 - ph * 32.0, seed * 0.71 + 0.3), vec2(32.0, 289.0)) + 0.2 * st3;
  float tongue = 0.2 + 0.58 * smoothstep(0.1, 0.5, tn);
  float hang = smoothstep(tongue - 0.06, tongue + 0.14, qs.y + 0.05 * st1);
  float vn = pn(vec2(qs.x * 3.4 - ph * 24.0, seed * 1.37 + 7.0), vec2(24.0, 289.0)) + 0.25 * st3;
  float voids = smoothstep(0.3, 0.48, vn);
  float body = smoothstep(0.03, 0.07, dI);
  float smear = rise * smoothstep(0.3, 0.85, hc) * smoothstep(0.0, 0.03, dI) * clamp(0.88 + 0.5 * st1 + 0.45 * st3, 0.0, 1.5);
  smear *= mix(1.0, hang * (1.0 - voids), body);
  innT = max(innT * mix(1.0, 1.0 - 0.85 * voids * smoothstep(0.4, 0.9, hc), body), smear);

  // Palette roll: the next palette pours in from the top with a dripping front.
  float fy = (q.y + 0.55) / 2.1;
  float front = st.x * 1.6 - 0.3 + 0.1 * pn(vec2(q.x * 2.4 + seed * 5.0, 0.5), vec2(289.0, 289.0)) + 0.05 * pn(vec2(q.x * 7.0 + seed, 2.5), vec2(289.0, 289.0));
  float m = smoothstep(front + 0.14, front - 0.14, fy);
  vec3 aura = mix(aA, aB, m);
  vec3 inner = mix(iA, iB, m);
  vec3 rim = mix(rA, rB, m);

  // Pale rims stay white hot; coloured rims melt into the gradient where the line runs hot.
  float rimHot = mix(0.3, 1.0, smoothstep(0.4, 0.85, min(rim.r, min(rim.g, rim.b))));
  float boost = 1.0 + 0.28 * st.y * gs((q.x - pq.x) / 2.0) + 0.1 * st.y;
  vec3 col = aura * auraT * mix(0.45, 1.18, hc) + inner * innT * mix(0.6, 1.15, hc) + rim * rimT * mix(1.0, rimHot, hc);
  return col * boost;
}

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 col = vec3(0.0);
  for (int j = 0; j < MAXL; j++) {
    if (j >= uLines) break;
    vec4 L = uLine[j];
    float v = (frag.y - L.y) / uCap;
    float u = (frag.x - L.x) / uCap;
    if (v < -0.62 || v > 1.62 || u < -0.62 || u > L.z + 0.62) continue;
    col += shade(frag, L, uAuraA[j], uInnerA[j], uRimA[j], uAuraB[j], uInnerB[j], uRimB[j], uState[j], float(j) * 1.37);
  }
  // Soft shoulder: hot overlaps bloom toward white instead of clipping.
  vec3 over = max(col - 0.8, 0.0);
  col = min(col, vec3(0.8)) + 0.2 * (1.0 - exp(-over / 0.2));
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  vec3 bg = uBg.rgb * uBg.a;
  vec3 outc = bg * (1.0 - a) + col;
  float outa = uBg.a + a * (1.0 - uBg.a);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  outc += n / 255.0;
  gl_FragColor = vec4(outc, outa);
}`

/* ------------------------------------------------------------------ */
/* WebGL renderer                                                       */
/* ------------------------------------------------------------------ */

type Frame = {
  w: number
  h: number
  cap: number
  sq: number
  lines: { x: number; y: number; w: number; row: number }[]
  pals: { a: Pal; b: Pal; f: number; boost: number }[]
  phase: number
  glow: number
  ptr: [number, number]
  bg: [number, number, number, number]
}

type Renderer = {
  setAtlas: (a: Atlas) => void
  draw: (f: Frame) => void
  dispose: () => void
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s)
    gl.deleteShader(s)
    throw new Error("AuraStack shader: " + log)
  }
  return s
}

function program(gl: WebGLRenderingContext, fs: string) {
  const p = gl.createProgram()!
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs))
  gl.bindAttribLocation(p, 0, "aPos")
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("AuraStack link: " + gl.getProgramInfoLog(p))
  return p
}

function createRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const opts: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }
  let gl2 = canvas.getContext("webgl2", opts) as WebGL2RenderingContext | null
  let gl: WebGLRenderingContext | null = gl2
  if (!gl) gl = (canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts)) as WebGLRenderingContext | null
  if (!gl) return null
  const g = gl

  // Pick the most precise render target this device can filter and draw into.
  let texInternal: number = g.RGBA
  let texType: number = g.UNSIGNED_BYTE
  let precise = false
  if (gl2 && gl2.getExtension("EXT_color_buffer_float")) {
    texInternal = gl2.RGBA16F
    texType = gl2.HALF_FLOAT
    precise = true
  } else if (!gl2) {
    const hf = g.getExtension("OES_texture_half_float")
    const hfl = g.getExtension("OES_texture_half_float_linear")
    const cbf = g.getExtension("EXT_color_buffer_half_float")
    if (hf && hfl && cbf) {
      texType = (hf as any).HALF_FLOAT_OES
      precise = true
    }
  }

  let blurP: WebGLProgram
  let mainP: WebGLProgram
  try {
    blurP = program(g, BLUR_FRAG)
    mainP = program(g, FRAG)
  } catch (e) {
    console.warn(e)
    return null
  }
  const buf = g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER, buf)
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)

  const U = (p: WebGLProgram, n: string) => g.getUniformLocation(p, n)
  const bu = { src: U(blurP, "uSrc"), dir: U(blurP, "uDir"), sig: U(blurP, "uSig"), step: U(blurP, "uStep"), n: U(blurP, "uN"), first: U(blurP, "uFirst") }
  const mu: Record<string, WebGLUniformLocation | null> = {}
  for (const n of ["uRes", "uCap", "uLines", "uLine", "uAuraA", "uInnerA", "uRimA", "uAuraB", "uInnerB", "uRimB", "uState", "uTexA", "uTexB", "uTex", "uAtlas", "uPhase", "uGlow", "uBLo", "uPtr", "uBg"]) mu[n] = U(mainP, n)

  function makeTex(w: number, h: number, data: TexImageSource | null, precise: boolean) {
    const t = g.createTexture()!
    g.bindTexture(g.TEXTURE_2D, t)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    if (data) {
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false)
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, data)
    } else if (precise) {
      g.texImage2D(g.TEXTURE_2D, 0, texInternal, w, h, 0, g.RGBA, texType, null)
    } else {
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
    }
    return t
  }

  let texA: WebGLTexture | null = null
  let texB: WebGLTexture | null = null
  let atlas: Atlas | null = null
  let usePrecise = precise
  const freeTex = () => {
    if (texA) g.deleteTexture(texA)
    if (texB) g.deleteTexture(texB)
    texA = texB = null
  }

  function blurInto(src: WebGLTexture, dst: WebGLTexture, w: number, h: number, dir: [number, number], sig: number[], first: boolean) {
    const fb = g.createFramebuffer()
    g.bindFramebuffer(g.FRAMEBUFFER, fb)
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, dst, 0)
    const ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE
    if (ok) {
      g.viewport(0, 0, w, h)
      g.useProgram(blurP)
      g.activeTexture(g.TEXTURE0)
      g.bindTexture(g.TEXTURE_2D, src)
      g.uniform1i(bu.src, 0)
      const smax = Math.max(...sig)
      const step = Math.max(1, (3 * smax) / 60)
      const n = Math.min(63, Math.ceil((3 * smax) / step))
      g.uniform2f(bu.dir, dir[0], dir[1])
      g.uniform4f(bu.sig, ...(sig.map((s) => Math.max(0.35, s)) as [number, number, number, number]))
      g.uniform1f(bu.step, step)
      g.uniform1i(bu.n, n)
      g.uniform1f(bu.first, first ? 1 : 0)
      g.drawArrays(g.TRIANGLES, 0, 3)
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null)
    g.deleteFramebuffer(fb)
    return ok
  }

  function setAtlas(a: Atlas) {
    atlas = a
    freeTex()
    const w = a.canvas.width
    const h = a.canvas.height
    const mask = makeTex(w, h, a.canvas, false)
    const tmp = makeTex(w, h, null, usePrecise)
    texA = makeTex(w, h, null, usePrecise)
    texB = makeTex(w, h, null, usePrecise)
    const lv = (k: number) => SIG0 * Math.pow(SIGR, k) * a.ct
    const ga = [lv(0), lv(1), lv(2), lv(3)]
    const gb = [lv(4), lv(5), lv(6), lv(7)]
    let ok = blurInto(mask, tmp, w, h, [1 / w, 0], ga, true) && blurInto(tmp, texA, w, h, [0, 1 / h], ga, false)
    ok = ok && blurInto(mask, tmp, w, h, [1 / w, 0], gb, true) && blurInto(tmp, texB, w, h, [0, 1 / h], gb, false)
    g.deleteTexture(mask)
    g.deleteTexture(tmp)
    if (!ok && usePrecise) {
      // Half float targets refused at draw time: retry in 8 bit.
      usePrecise = false
      setAtlas(a)
    }
  }

  const lineBuf = new Float32Array(MAX_LINES * 4)
  const colBufs = Array.from({ length: 6 }, () => new Float32Array(MAX_LINES * 3))
  const stBuf = new Float32Array(MAX_LINES * 2)

  function draw(f: Frame) {
    if (!atlas || !texA || !texB) return
    g.bindFramebuffer(g.FRAMEBUFFER, null)
    g.viewport(0, 0, f.w, f.h)
    g.disable(g.BLEND)
    g.useProgram(mainP)
    g.activeTexture(g.TEXTURE0)
    g.bindTexture(g.TEXTURE_2D, texA)
    g.uniform1i(mu.uTexA, 0)
    g.activeTexture(g.TEXTURE1)
    g.bindTexture(g.TEXTURE_2D, texB)
    g.uniform1i(mu.uTexB, 1)
    const n = Math.min(MAX_LINES, f.lines.length)
    for (let i = 0; i < n; i++) {
      const l = f.lines[i]
      lineBuf.set([l.x, l.y, l.w, l.row], i * 4)
      const p = f.pals[i]
      colBufs[0].set(p.a.aura, i * 3)
      colBufs[1].set(p.a.inner, i * 3)
      colBufs[2].set(p.a.rim, i * 3)
      colBufs[3].set(p.b.aura, i * 3)
      colBufs[4].set(p.b.inner, i * 3)
      colBufs[5].set(p.b.rim, i * 3)
      stBuf.set([p.f, p.boost], i * 2)
    }
    g.uniform2f(mu.uRes, f.w, f.h)
    g.uniform1f(mu.uCap, f.cap)
    g.uniform1i(mu.uLines, n)
    g.uniform4fv(mu.uLine, lineBuf)
    g.uniform3fv(mu.uAuraA, colBufs[0])
    g.uniform3fv(mu.uInnerA, colBufs[1])
    g.uniform3fv(mu.uRimA, colBufs[2])
    g.uniform3fv(mu.uAuraB, colBufs[3])
    g.uniform3fv(mu.uInnerB, colBufs[4])
    g.uniform3fv(mu.uRimB, colBufs[5])
    g.uniform2fv(mu.uState, stBuf)
    g.uniform2f(mu.uTex, atlas.canvas.width, atlas.canvas.height)
    g.uniform3f(mu.uAtlas, atlas.ct, atlas.pad, atlas.rowH)
    g.uniform1f(mu.uPhase, f.phase)
    g.uniform1f(mu.uGlow, f.glow)
    g.uniform1f(mu.uBLo, usePrecise ? 0.003 : 0.03)
    g.uniform2f(mu.uPtr, f.ptr[0], f.ptr[1])
    g.uniform4f(mu.uBg, f.bg[0], f.bg[1], f.bg[2], f.bg[3])
    g.drawArrays(g.TRIANGLES, 0, 3)
  }

  function dispose() {
    freeTex()
    g.deleteProgram(blurP)
    g.deleteProgram(mainP)
    g.deleteBuffer(buf)
    const lose = g.getExtension("WEBGL_lose_context")
    if (lose) lose.loseContext()
  }

  return { setAtlas, draw, dispose }
}

/* ------------------------------------------------------------------ */
/* Canvas 2D fallback                                                   */
/* ------------------------------------------------------------------ */

function rgbStr(c: RGB, a = 1) {
  return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
}

function drawFallback(ctx: CanvasRenderingContext2D, f: Frame, rows: string[], font: string) {
  const { w, h, cap } = f
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, w, h)
  if (f.bg[3] > 0) {
    ctx.fillStyle = rgbStr([f.bg[0], f.bg[1], f.bg[2]], f.bg[3])
    ctx.fillRect(0, 0, w, h)
  }
  const probe = ctx
  probe.font = `900 100px ${font}`
  const capAt100 = probe.measureText("H").actualBoundingBoxAscent || 72
  const size = (100 * cap) / capAt100
  const breath = 1 + 0.08 * Math.sin(f.phase * Math.PI * 8)
  f.lines.forEach((l, i) => {
    const p = f.pals[i].a
    const text = rows[l.row]
    const baseline = l.y + cap
    const glowK = f.glow * breath * (1 + 0.3 * f.pals[i].boost)
    const grad = (c: RGB, a0: number, a1: number) => {
      const g = ctx.createLinearGradient(l.x, 0, l.x + l.w * cap, 0)
      g.addColorStop(0, rgbStr(c, a0))
      g.addColorStop(0.45, rgbStr(c, (a0 + a1) / 2))
      g.addColorStop(1, rgbStr(c, a1))
      return g
    }
    const pass = (fn: () => void) => {
      ctx.save()
      ctx.font = `900 ${size}px ${font}`
      const anyCtx = ctx as any
      if ("letterSpacing" in anyCtx) anyCtx.letterSpacing = `${TRACK * size}px`
      ctx.textBaseline = "alphabetic"
      ctx.translate(l.x, 0)
      ctx.scale(f.sq, 1)
      const m = ctx.measureText(text)
      ;(ctx as any).__left = m.actualBoundingBoxLeft || 0
      fn()
      ctx.restore()
    }
    ctx.globalCompositeOperation = "lighter"
    // Aura
    pass(() => {
      ctx.filter = `blur(${0.06 * cap * glowK}px)`
      ctx.lineJoin = "round"
      ctx.lineWidth = 0.16 * cap * glowK
      ctx.strokeStyle = grad(p.aura, 1, 0.45)
      ctx.strokeText(text, (ctx as any).__left, baseline)
    })
    // Inner smear
    pass(() => {
      ctx.filter = `blur(${0.03 * cap}px)`
      const g = ctx.createLinearGradient(0, l.y, 0, l.y + cap)
      g.addColorStop(0, rgbStr(p.inner, 0))
      g.addColorStop(0.5, rgbStr(p.inner, 0.15))
      g.addColorStop(1, rgbStr(p.inner, 0.75))
      ctx.fillStyle = g
      ctx.fillText(text, (ctx as any).__left, baseline)
    })
    // Rim
    pass(() => {
      ctx.filter = `blur(${0.008 * cap}px)`
      ctx.lineJoin = "round"
      ctx.lineWidth = 0.045 * cap
      ctx.strokeStyle = grad(p.rim, 1, 0.85)
      ctx.strokeText(text, (ctx as any).__left, baseline)
    })
    ctx.globalCompositeOperation = "source-over"
  })
  ctx.filter = "none"
}

/* ------------------------------------------------------------------ */
/* Component                                                            */
/* ------------------------------------------------------------------ */

export function AuraStack({
  text = DEFAULT_TEXT,
  lines = 4,
  font = DEFAULT_FONT,
  palettes = DEFAULT_PALETTES,
  background = "#000000",
  glow = 1,
  speed = 1,
  interactive = true,
  roll = true,
  uppercase = true,
  ariaLabel,
  className,
  style,
}: AuraStackProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  const words = React.useMemo(() => {
    const list = (Array.isArray(text) ? text : [text]).map((s) => (uppercase ? String(s).toUpperCase() : String(s)))
    return list.length ? list : [DEFAULT_TEXT]
  }, [Array.isArray(text) ? text.join("\u0000") : text, uppercase])
  const count = Math.max(1, Math.min(MAX_LINES, Math.round(lines)))
  const palKey = JSON.stringify(palettes)

  const live = React.useRef({ palettes, background, glow, speed, interactive, roll, palKey })
  live.current = { palettes, background, glow, speed, interactive, roll, palKey }

  React.useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const rows = Array.from(new Set(words))
    const lineRows = Array.from({ length: count }, (_, i) => rows.indexOf(words[i % words.length]))
    const reduce = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null

    let renderer: Renderer | null = createRenderer(canvas)
    let ctx2d: CanvasRenderingContext2D | null = null
    if (!renderer) ctx2d = canvas.getContext("2d")
    const maxTex = 4096

    let atlas: Atlas | null = null
    let metrics: Metrics | null = null
    let W = 0
    let H = 0
    let dpr = 1
    let raf = 0
    let running = false
    let visible = true
    let onScreen = true
    let last = -1
    let clock = 0
    let pals: Pal[] = parsePalettes(live.current.palettes)
    let palKeySeen = live.current.palKey
    let bgKey = ""
    let bg: [number, number, number, number] = [0, 0, 0, 1]
    const boost = new Array(count).fill(0)
    const target = new Array(count).fill(0)
    const ptr: [number, number] = [-1e4, -1e4]
    const ptrT: [number, number] = [-1e4, -1e4]
    let disposed = false

    const layout = () => {
      if (!metrics) metrics = measureMetrics(rows, font)
      const nat = metrics.natural
      const widest = Math.max(...nat)
      const stackH = (count - 1) * PITCH + 1
      // Fill the height first; condense long words to fit the width before shrinking them.
      let cap = Math.max(4, (H * FILL_H) / stackH)
      let sq = Math.min(metrics.auto, (W * FILL_W) / (widest * cap))
      if (sq < metrics.auto * MIN_SQUEEZE) {
        sq = metrics.auto * MIN_SQUEEZE
        cap = Math.max(4, (W * FILL_W) / (widest * sq))
      }
      if (atlas && Math.abs(atlas.sq - sq) / sq < 0.012) sq = atlas.sq
      const top = (H - stackH * cap) / 2
      return {
        cap,
        sq,
        pitch: PITCH * cap,
        lines: lineRows.map((r, i) => ({ x: (W - nat[r] * sq * cap) / 2, y: top + i * PITCH * cap, w: nat[r] * sq, row: r })),
      }
    }

    const rebuild = () => {
      if (!W || !H) return
      const lay = layout()
      const want = Math.min(288, Math.max(40, lay.cap))
      if (renderer && (!atlas || Math.abs(atlas.ct - want) / atlas.ct > 0.18 || Math.abs(atlas.sq - lay.sq) / lay.sq > 0.012)) {
        const a = buildAtlas(rows, font, want, lay.sq, maxTex)
        if (a) {
          atlas = a
          renderer.setAtlas(a)
        }
      }
    }

    const resize = () => {
      const r = wrap.getBoundingClientRect()
      const cssW = Math.max(1, r.width)
      const cssH = Math.max(1, r.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      // Keep the fragment work bounded on very large screens.
      const budget = 4.2e6
      if (cssW * cssH * dpr * dpr > budget) dpr = Math.max(1, Math.sqrt(budget / (cssW * cssH)))
      W = Math.round(cssW * dpr)
      H = Math.round(cssH * dpr)
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      rebuild()
      if (!running) frame(performance.now(), true)
    }

    const frame = (now: number, still = false) => {
      if (disposed) return
      const lv = live.current
      const dt = last < 0 ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      const reduced = !!(reduce && reduce.matches)
      if (!reduced && !still) clock += dt * Math.max(0, lv.speed)
      if (lv.palKey !== palKeySeen) {
        pals = parsePalettes(lv.palettes)
        palKeySeen = lv.palKey
      }
      if (lv.background !== bgKey) {
        bgKey = lv.background
        bg = lv.background === "transparent" ? [0, 0, 0, 0] : parseColor(lv.background)
      }
      // Pointer heat eases in and out.
      const kb = 1 - Math.exp(-dt / 0.22)
      const kp = 1 - Math.exp(-dt / 0.1)
      let settling = false
      for (let i = 0; i < count; i++) {
        const t = lv.interactive ? target[i] : 0
        boost[i] += (t - boost[i]) * (dt > 0 ? kb : 0)
        if (Math.abs(t - boost[i]) > 0.002) settling = true
      }
      if (ptrT[0] > -1e3) {
        if (ptr[0] < -1e3) {
          ptr[0] = ptrT[0]
          ptr[1] = ptrT[1]
        } else {
          ptr[0] += (ptrT[0] - ptr[0]) * kp
          ptr[1] += (ptrT[1] - ptr[1]) * kp
        }
      }

      const lay = layout()
      const n = pals.length
      const stepPos = lv.roll && n > 1 ? clock / STEP : 0
      const k = Math.floor(stepPos)
      const fr = stepPos - k
      const fGlobal = smooth(0.38, 1, fr)
      const stagger = 0.3
      const framePals = lay.lines.map((_, j) => {
        const fj = Math.min(1, Math.max(0, fGlobal * (1 + stagger * (count - 1)) - stagger * j))
        const fe = fj * fj * (3 - 2 * fj)
        const ia = (((j - k) % n) + n) % n
        const ib = (((j - k - 1) % n) + n) % n
        return { a: pals[ia], b: pals[ib], f: lv.roll ? fe : 0, boost: Math.min(1, boost[j]) }
      })
      const f: Frame = {
        w: W,
        h: H,
        cap: lay.cap,
        sq: lay.sq,
        lines: lay.lines,
        pals: framePals,
        phase: (((clock / LOOP) % 1) + 1) % 1,
        glow: Math.max(0.2, Math.min(1.6, lv.glow)),
        ptr: [ptr[0], ptr[1]],
        bg,
      }
      if (renderer) renderer.draw(f)
      else if (ctx2d) drawFallback(ctx2d, f, rows, font)

      const animating = !reduced && lv.speed > 0
      if (running && (animating || settling)) raf = requestAnimationFrame((t) => frame(t))
      else if (running) {
        running = false
        last = -1
      }
    }

    const start = () => {
      if (running || disposed || !visible || !onScreen) return
      running = true
      last = -1
      raf = requestAnimationFrame((t) => frame(t))
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const ro = new ResizeObserver(() => resize())
    ro.observe(wrap)
    const io = new IntersectionObserver((e) => {
      onScreen = e[0] ? e[0].isIntersecting : true
      if (onScreen) start()
      else stop()
    })
    io.observe(wrap)
    const onVis = () => {
      visible = document.visibilityState !== "hidden"
      if (visible) start()
      else stop()
    }
    document.addEventListener("visibilitychange", onVis)
    const onMotion = () => start()
    reduce?.addEventListener?.("change", onMotion)

    const onMove = (e: PointerEvent) => {
      if (!live.current.interactive) return
      const r = wrap.getBoundingClientRect()
      const x = (e.clientX - r.left) * dpr
      const y = (e.clientY - r.top) * dpr
      ptrT[0] = x
      ptrT[1] = y
      const lay = layout()
      let best = -1
      let bd = 1e9
      lay.lines.forEach((l, i) => {
        const dy = Math.abs(y - (l.y + lay.cap / 2))
        const inX = x > l.x - 0.4 * lay.cap && x < l.x + (l.w + 0.4) * lay.cap
        if (inX && dy < lay.pitch * 0.5 && dy < bd) {
          bd = dy
          best = i
        }
      })
      for (let i = 0; i < count; i++) target[i] = i === best ? 1 : 0
      start()
    }
    const onLeave = () => {
      for (let i = 0; i < count; i++) target[i] = 0
      start()
    }
    wrap.addEventListener("pointermove", onMove)
    wrap.addEventListener("pointerdown", onMove)
    wrap.addEventListener("pointerleave", onLeave)
    wrap.addEventListener("pointercancel", onLeave)

    const onLost = (e: Event) => {
      e.preventDefault()
      stop()
    }
    const onRestored = () => {
      renderer = createRenderer(canvas)
      atlas = null
      rebuild()
      start()
    }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    // Rebuild once a web font named in the stack has loaded.
    const fontsApi = (document as any).fonts
    if (fontsApi && fontsApi.load) {
      fontsApi
        .load(`900 100px ${font}`, rows.join(""))
        .then(() => {
          if (disposed) return
          metrics = null
          atlas = null
          rebuild()
          if (!running) frame(performance.now(), true)
        })
        .catch(() => {})
    }

    resize()
    start()

    return () => {
      disposed = true
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      reduce?.removeEventListener?.("change", onMotion)
      wrap.removeEventListener("pointermove", onMove)
      wrap.removeEventListener("pointerdown", onMove)
      wrap.removeEventListener("pointerleave", onLeave)
      wrap.removeEventListener("pointercancel", onLeave)
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      if (renderer) renderer.dispose()
      renderer = null
    }
  }, [words.join("\u0000"), count, font])

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={ariaLabel ?? words.join(" ")}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", touchAction: "pan-y", ...style }}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  )
}

export default AuraStack
