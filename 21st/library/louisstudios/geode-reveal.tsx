"use client";
// Geode Reveal by Louis Studios.
// 402 more hand-made React components at https://studios.lou15.com/?ref=21st-code
/*
 * Geode Reveal, Louis Studios.
 * A rough stone sits on a plinth in a dark cave. Press Unlock and it swells and splits along glowing seams,
 * tap again and the seams widen and chips fall away, tap a third time and the shell bursts to reveal a
 * glowing gem. Drag to turn the stone or the gem, use the keyboard, or let the demo run on its own.
 * One self-contained file: React plus a WebGL2 ray marcher, nothing else.
 */

import * as React from "react";

/* ---------- public types ---------- */

export type GeodeRevealStage = 0 | 1 | 2 | 3;

export interface GeodeRevealHandle {
  /** Advances one stage: unlock, crack, then burst. */
  crack: () => void;
  /** Rewinds the stone back to its closed, locked state. */
  reset: () => void;
}

export interface GeodeRevealProps {
  /** Controlled stage: 0 locked, 1 and 2 cracked, 3 revealed. Leave undefined to let the component keep its own. */
  stage?: GeodeRevealStage;
  /** Stage the component starts at when `stage` is not controlled. */
  defaultStage?: GeodeRevealStage;
  /** Called with the next stage whenever the viewer unlocks, cracks or resets the stone. */
  onStageChange?: (stage: GeodeRevealStage) => void;
  /** Called once when the shell bursts and the gem is revealed. */
  onReveal?: () => void;
  /** Called when the button under the revealed gem is pressed. */
  onApply?: () => void;
  /** Heading above the stone. */
  title?: string;
  /** Line under the heading while the stone is still closed. */
  body?: string;
  /** Line under the heading once the gem is revealed. */
  revealedBody?: string;
  /** Text in the small badge under the copy, before the highlighted part. */
  badge?: string;
  /** Highlighted end of the badge, drawn in the accent colour. */
  badgeValue?: string;
  /** Label of the button that starts the reveal. */
  unlockLabel?: string;
  /** First word of the prompt shown while the stone is cracked. */
  hint?: string;
  /** Second word of the prompt, drawn in the accent colour. */
  hintAccent?: string;
  /** Line with a check mark shown under the revealed gem. */
  unlockedText?: string;
  /** Small note under the check mark line. */
  unlockedNote?: string;
  /** Label of the button under the revealed gem. */
  applyLabel?: string;
  /** Colours of the gem's play of colour, from its body colour to its rarest flash (five work best). */
  gemColors?: string[];
  /** Colour of the light that leaks through the cracks and haloes the gem. */
  glow?: string;
  /** Colour of the rough stone shell. */
  stone?: string;
  /** Colour of the cave walls and the plinth rock. */
  cave?: string;
  /** Darkest colour of the scene, the sky between the rocks. */
  background?: string;
  /** Accent for highlighted words. */
  accent?: string;
  /** Main text colour. */
  textColor?: string;
  /** Muted text colour for the body copy. */
  mutedColor?: string;
  /** Font stack for all text. */
  font?: string;
  /** Shows the neighbouring gems peeking in at the sides, like a carousel. Defaults to true. */
  showNeighbors?: boolean;
  /** Blocks unlocking and cracking, for a gem the viewer has not earned yet. Defaults to false. */
  disabled?: boolean;
  /** Plays the whole unlock, crack and reveal on a loop until someone touches it. Defaults to false. */
  demo?: boolean;
  /** Class name for the root element. */
  className?: string;
  /** Inline style for the root element. */
  style?: React.CSSProperties;
}

/* ---------- defaults ---------- */

const GEM_COLORS = ["#2b74e2", "#2fc9e6", "#36d26c", "#e6d23c", "#f2642a"];
const GLOW = "#3fe2cc";
const STONE = "#8c9292";
const CAVE = "#2a3031";
const BG = "#020303";
const ACCENT = "#8fe6d6";
const TEXT = "#f4f6f6";
const MUTED = "#808487";
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", system-ui, sans-serif';

/* reference timeline of the demo, seconds */
const DEMO = { t1: 2.22, t2: 3.88, t3: 5.8, tr: 9.6, loop: 10.5 };
const RW = 0.9; // rewind length

/* ---------- small math ---------- */

type V3 = [number, number, number];
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const sstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function spring(tau: number, w: number, z: number) {
  if (tau <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
}
function hash1(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
function rotYv(v: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]];
}
function rgbOf(c: string): V3 {
  let h = (c || "").trim();
  if (h.startsWith("#")) {
    h = h.slice(1);
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    if (!isNaN(n)) return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = h.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(",").map((x) => parseFloat(x));
    return [(p[0] || 0) / 255, (p[1] || 0) / 255, (p[2] || 0) / 255];
  }
  return [0.5, 0.5, 0.5];
}

/* The shell splits into eighteen pieces: a jittered Fibonacci sphere of directions. */
const NC = 18;
const CELLS: V3[] = (() => {
  const out: V3[] = [];
  for (let i = 0; i < NC; i++) {
    const y = 1 - (2 * (i + 0.5)) / NC;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996 + 0.4;
    out.push(norm([r * Math.cos(a) + (hash1(i) - 0.5) * 0.36, y + (hash1(i + 20) - 0.5) * 0.3, r * Math.sin(a) + (hash1(i + 40) - 0.5) * 0.36]));
  }
  return out;
})();
/* each piece's seven nearest neighbours and the unit normals of the seams between them */
const NK = 7;
const NBR: { j: number; n: V3 }[][] = CELLS.map((c, i) =>
  CELLS.map((d, j) => ({ j, dot: c[0] * d[0] + c[1] * d[1] + c[2] * d[2] }))
    .filter((o) => o.j !== i)
    .sort((a, b) => b.dot - a.dot)
    .slice(0, NK)
    .map((o) => ({ j: o.j, n: norm([CELLS[o.j][0] - c[0], CELLS[o.j][1] - c[1], CELLS[o.j][2] - c[2]]) })));

/* ---------- shaders ---------- */

const VS = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }`;

const FS = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 uRes;
uniform vec2 uGem;
uniform float uR;
uniform int uPass;
uniform sampler2D uBg;
uniform float uHalfW;
uniform float uPx;
uniform vec4 uGrp;
uniform float uSx;
uniform vec2 uTilt;
uniform vec4 uOp;
uniform vec4 uGlw;
uniform vec4 uBound;
uniform vec4 uFS[${NC}];
uniform vec4 uFT[${NC}];
uniform vec4 uFQ[${NC}];
uniform float uOpMix;
uniform vec4 uCh[3];
uniform vec4 uChR[3];
uniform vec4 uNb;
uniform vec3 uStone;
uniform vec3 uGlowC;
uniform vec3 uCave;
uniform vec3 uBgC;
uniform vec3 uGemA;
uniform vec3 uGemB;
uniform vec3 uGemC;
uniform vec3 uGemD;
uniform vec3 uGemE;
const int NC = ${NC};
const int NK = ${NK};
const int NBJ[${NC * NK}] = int[${NC * NK}](${NBR.map((l) => l.map((o) => o.j).join(",")).join(",")});
const vec3 NBN[${NC * NK}] = vec3[${NC * NK}](${NBR.map((l) => l.map((o) => `vec3(${o.n.map((x) => x.toFixed(5)).join(",")})`).join(",")).join(",")});
const vec3 CD[${NC}] = vec3[${NC}](${CELLS.map((c) => `vec3(${c.map((x) => x.toFixed(5)).join(",")})`).join(",")});
const float CAV = 0.56;
const float CAMD = 11.0;
const float CAMA = 0.11;

float hash3(vec3 p){ p = fract(p*0.3183099 + vec3(0.71,0.113,0.419)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float hash2(vec2 p){ p = fract(p*vec2(0.3183099,0.3678794) + vec2(0.71,0.113)); p *= 17.0; return fract(p.x*p.y*(p.x+p.y)); }
vec3 hash33(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453123); }
float vn3(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x), mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x), mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y), f.z); }
float vn2(vec2 x){ vec2 i=floor(x); vec2 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x), mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x), f.y); }
float fbm2(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s += a*vn2(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= 0.5; } return s; }
float fbm1(float x){ return fbm2(vec2(x, 0.37*x + 4.1)); }

vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
vec3 rotX(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
vec3 rotZ(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }
vec3 rotAA(vec3 p, vec3 aa){ float a = length(aa); if (a < 1e-5) return p; vec3 k = aa/a; float c=cos(a), s=sin(a); return p*c + cross(k,p)*s + k*dot(k,p)*(1.0-c); }

/* ---------------- background, painted once ---------------- */

float fbm4(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*vn2(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= 0.5; } return s; }
/* light on a soft heightfield: big rounded rock forms */
float form(vec2 p, float sc, float k, vec3 L){
  float e = 0.04;
  float h = fbm4(p*sc), hx = fbm4((p + vec2(e, 0.0))*sc), hy = fbm4((p + vec2(0.0, e))*sc);
  vec3 n = normalize(vec3(-(hx - h)/e*k, -(hy - h)/e*k, 1.0));
  return max(dot(n, L), 0.0);
}
/* fine porous grain of the stone */
float grain(vec2 p){ return vn2(p*46.0)*0.5 + vn2(p*105.0)*0.3 + vn2(p*210.0)*0.2; }

vec3 background(vec2 q){
  vec3 L = normalize(vec3(-0.45, 0.45, 0.77));
  vec3 cave = uCave;
  vec3 col = uBgC;
  float aa = 1.5/uR;
  /* stars in the gap */
  vec2 sp = gl_FragCoord.xy/(uPx*3.4);
  vec2 sc = floor(sp);
  float sh = hash2(sc*1.37 + 11.0);
  if (sh > 0.94){
    vec2 so = vec2(hash2(sc + 3.1), hash2(sc + 7.7))*0.8 + 0.1;
    float sd = length(fract(sp) - so)*3.4*uPx;
    col += vec3(0.85, 0.9, 0.95)*smoothstep(1.2*uPx, 0.0, sd)*(0.2 + 0.8*hash2(sc + 1.9))*0.5;
  }
  float y = q.y;
  /* left wall: a tall column that bulges out low down */
  float xL = -0.98 - 0.32*y + 0.22*(fbm4(vec2(y*0.7, 2.0)) - 0.5) + 0.05*(vn2(vec2(y*4.0, 5.0)) - 0.5);
  xL += 0.35*exp(-pow((y + 0.35)/0.7, 2.0));
  float mL = smoothstep(-aa, aa, xL - q.x);
  if (mL > 0.0){
    float f = form(q + vec2(3.0, 0.0), 0.75, 1.1, L);
    float b = (0.5 + 0.62*f)*(0.72 + 0.56*grain(q));
    b *= mix(1.0, 0.62, smoothstep(0.8, 5.0, y));
    b *= mix(1.08, 0.8, clamp((xL - q.x)/1.8, 0.0, 1.0))*mix(1.35, 1.0, smoothstep(-0.9, 1.2, y));
    col = mix(col, cave*b*0.78, mL);
  }
  /* right wall: one big rock leaning in */
  float xR = 0.82 + 0.31*y - 0.012*y*y + 0.16*(fbm4(vec2(y*0.6, 7.0)) - 0.5) + 0.04*(vn2(vec2(y*4.5, 1.0)) - 0.5);
  float mR = smoothstep(-aa, aa, q.x - xR);
  if (mR > 0.0){
    float f = form(q + vec2(-5.0, 2.0), 0.7, 1.1, L);
    float b = (0.5 + 0.6*f)*(0.72 + 0.56*grain(q + 3.0));
    b *= mix(1.0, 0.7, smoothstep(1.0, 5.0, y));
    b *= mix(0.9, 1.05, clamp((q.x - xR)/1.2, 0.0, 1.0));
    col = mix(col, cave*b*0.74, mR);
  }
  /* the plinth rock: a rough flat top, then a front face falling into the dark */
  float xe = uHalfW + 0.3;
  float rEnd = 2.42;
  float topY = -1.2 + 0.045*(fbm4(vec2(q.x*1.5, 1.0)) - 0.5);
  topY -= 0.9*(1.0 - sqrt(max(0.0, 1.0 - pow(clamp((q.x - rEnd + 0.35)/0.35, 0.0, 1.0), 2.0))));
  topY -= 3.0*smoothstep(rEnd - 0.02, rEnd + 0.25, q.x);
  topY -= 0.25*smoothstep(-xe + 1.2, -xe - 0.3, q.x);
  float frontY = topY - 0.36 - 0.08*fbm4(vec2(q.x*2.1, 4.0));
  float dn = max(-1.2 - q.y, 0.0);
  float xEnd = rEnd - 0.2*dn - 0.06*dn*dn;
  float mT = smoothstep(-aa, aa, topY - q.y)*smoothstep(xEnd + 0.03, xEnd - 0.03, q.x);
  if (mT > 0.0){
    float onTop = smoothstep(frontY - aa*2.0, frontY + aa*2.0, q.y);
    float ft = form(q*vec2(1.0, 3.0) + vec2(0.0, 2.0), 2.4, 0.7, normalize(vec3(-0.2, 0.85, 0.5)));
    float topB = (0.7 + 0.55*ft)*(0.68 + 0.64*grain(q*vec2(1.0, 2.2)))*mix(0.78, 1.55, smoothstep(-2.6, 1.9, q.x));
    topB *= mix(1.0, 1.25, smoothstep(topY - 0.06, topY - 0.01, q.y));
    float ff = form(q*vec2(1.3, 0.8) + vec2(2.0, 0.0), 1.2, 1.0, normalize(vec3(-0.3, 0.55, 0.78)));
    float below = max(frontY - q.y, 0.0);
    float fall = exp(-below*0.42)*smoothstep(-4.6, -2.2, q.y);
    float frontB = (0.32 + 0.5*ff)*(0.72 + 0.56*grain(q + 2.0))*fall*mix(0.55, 1.0, smoothstep(0.02, 0.35, below));
    frontB *= mix(0.6, 1.0, smoothstep(-2.8, -0.4, q.x));
    float b = mix(frontB*1.3, topB*1.45, onTop);
    b *= mix(1.0, 0.5, smoothstep(xEnd - 0.55, xEnd, q.x)*(1.0 - onTop*0.6));
    col = mix(col, cave*b*0.78, mT);
  }
  /* the plinth: a dark puck */
  vec2 pc = q - vec2(0.0, -1.075);
  float rx = 0.61, ry = 0.065, ph = 0.27;
  float ex = sqrt(max(1.0 - pc.x*pc.x/(rx*rx), 0.0));
  float side = smoothstep(rx + aa, rx - aa, abs(pc.x))*smoothstep(aa, -aa, pc.y)*smoothstep(-aa, aa, pc.y + ph + ry*ex);
  float topE = length(pc/vec2(rx, ry));
  float topM = smoothstep(1.0 + aa*9.0, 1.0 - aa*9.0, topE);
  if (side + topM > 0.0){
    float shade = 0.055 + 0.03*(1.0 - abs(pc.x)/rx) + 0.03*smoothstep(-0.2, 0.0, pc.y);
    col = mix(col, vec3(shade)*vec3(0.92, 1.0, 1.02), clamp(side, 0.0, 1.0));
    vec3 tcol = vec3(0.07, 0.078, 0.08) + vec3(0.07)*smoothstep(0.7, 0.98, topE);
    col = mix(col, tcol, topM);
  }
  /* everything falls into the dark below the plinth */
  col *= 1.0 - smoothstep(-2.1, -4.3, q.y);
  col *= 1.0 - 0.3*smoothstep(0.8, 1.15, abs(q.x)/max(uHalfW, 1.0));
  return col;
}

/* ---------------- the gem group ---------------- */

float gFace; float gEmit; float gGemD; float gLim; vec3 gLp;

float rockOuter(vec3 p){
  vec3 e = vec3(0.9, 1.14, 0.88);
  vec3 pt = p;
  pt.xz /= 0.8 + 0.2*clamp((p.y + 1.0)*0.6, 0.0, 1.2);
  pt.x -= 0.06*p.y;
  float k0 = length(pt/e), k1 = length(pt/(e*e));
  float d = k0*(k0 - 1.0)/k1;
  d = max(d, dot(p, normalize(vec3(0.22, 1.0, 0.12))) - 0.86);
  d = max(d, dot(p, normalize(vec3(-0.62, 0.22, 0.75))) - 0.58);
  d = max(d, dot(p, normalize(vec3(0.5, 0.18, 0.85))) - 0.62);
  d = max(d, dot(p, normalize(vec3(0.97, 0.3, 0.05))) - 0.7);
  d = max(d, dot(p, normalize(vec3(-1.0, -0.02, 0.1))) - 0.62);
  d = max(d, dot(p, normalize(vec3(-0.5, 0.25, -0.85))) - 0.6);
  d = max(d, dot(p, normalize(vec3(0.6, -0.1, -0.8))) - 0.62);
  d = max(d, dot(p, normalize(vec3(0.05, -1.0, 0.04))) - 0.95);
  d = max(d, dot(p, normalize(vec3(0.2, -0.6, 0.78))) - 0.68);
  d = max(d, dot(p, normalize(vec3(0.7, -0.55, 0.1))) - 0.66);
  d = max(d, dot(p, normalize(vec3(-0.62, 0.7, 0.3))) - 0.8);
  d = max(d, dot(p, normalize(vec3(-0.3, 0.62, -0.72))) - 0.78);
  d = max(d, dot(p, normalize(vec3(0.35, 0.45, 0.82))) - 0.7);
  float n = vn3(p*2.4)*0.55 + vn3(p*6.0 + 3.0)*0.25 + vn3(p*14.0 + 7.0)*0.12 + vn3(p*30.0 + 1.0)*0.05;
  float cr = 1.0 - abs(2.0*vn3(p*5.2 + 4.0) - 1.0);
  return d + (n - 0.48)*0.12 + cr*cr*cr*cr*cr*0.03;
}
float shellD(vec3 p, out float face){
  float lp = length(p);
  float o = rockOuter(p);
  o = min(o, lp - CAV - 0.05);
  float inner = CAV - lp;
  face = inner > o ? 2.0 : 0.0;
  return max(o, inner);
}
float fragD(vec3 p, int i, out float face, out vec3 lp){
  vec4 fs = uFS[i];
  face = 0.0; lp = p;
  if (fs.x < 0.0) return 1e3;
  vec3 c = CD[i];
  vec3 pf = p - c*fs.x;
  if (fs.z != 0.0){ vec3 piv = c*0.72; pf = rotAA(pf - piv, -normalize(cross(c, vec3(0.31, 0.93, 0.2)))*fs.z) + piv; }
  float cone = -1e3;
  for (int k = 0; k < NK; k++) cone = max(cone, dot(pf, NBN[i*NK + k]));
  cone += (vn3(pf*11.0 + c*7.0) - 0.5)*0.035;
  float f;
  float sh = shellD(pf, f);
  face = cone > sh ? 1.0 : f;
  lp = pf;
  return max(sh, cone);
}
float rockLocal(vec3 p){
  float d = 1e3;
  int c1 = 0, c2 = 0; float v1 = -1e3, v2 = -1e3;
  for (int i = 0; i < NC; i++){
    float v = dot(p, CD[i]);
    if (v > v1){ v2 = v1; c2 = c1; v1 = v; c1 = i; } else if (v > v2){ v2 = v; c2 = i; }
  }
  float fa, fb; vec3 la, lb;
  float da = fragD(p, c1, fa, la);
  d = da; gFace = fa; gEmit = uFS[c1].y; gLp = la;
  /* the second piece can only be closer when the point is near their shared seam */
  float seam = (v1 - v2)/max(length(CD[c1] - CD[c2]), 1e-3);
  if (seam < da){
    float db = fragD(p, c2, fb, lb);
    if (db < da){ d = db; gFace = fb; gEmit = uFS[c2].y; gLp = lb; }
  }
  float lim = 1e3;
  for (int k = 0; k < NK; k++){ if (NBJ[c1*NK + k] == c2) continue; lim = min(lim, -dot(p, NBN[c1*NK + k])); }
  gLim = max(lim, 0.0) + 0.006;
  for (int k = 0; k < NC; k++){
    vec4 ft = uFT[k];
    if (ft.w <= 0.0) continue;
    vec3 ck = CD[k];
    vec3 piv = ck*0.7;
    vec3 q = p - ft.xyz - piv;
    float bs = length(q) - 0.78*ft.w;
    if (bs > min(d, gLim)) continue;
    q = rotAA(q, -uFQ[k].xyz)/ft.w + piv;
    float f;
    float sh = shellD(q, f);
    float cn = -1e3;
    for (int m = 0; m < NK; m++) cn = max(cn, dot(q, NBN[k*NK + m]));
    cn += (vn3(q*11.0 + ck*7.0) - 0.5)*0.035;
    float fd = max(sh, cn)*ft.w;
    if (fd < d){ d = fd; gFace = cn > sh ? 1.0 : f; gEmit = uFS[k].y; gLp = q; }
  }
  return d;
}
float chipD(vec3 q){
  float d = length(q*vec3(1.0, 1.35, 1.1)) - 1.0;
  d = max(d, dot(q, normalize(vec3(0.6, 0.7, 0.4))) - 0.55);
  d = max(d, dot(q, normalize(vec3(-0.7, 0.2, 0.6))) - 0.6);
  d = max(d, dot(q, normalize(vec3(0.1, -0.9, -0.4))) - 0.5);
  return d + (vn3(q*3.0) - 0.5)*0.2;
}

float gMat;
float mapW(vec3 pw){
  float d = 1e3; gMat = 0.0; gGemD = 1e3; gFace = 0.0; gEmit = 0.0; gLp = vec3(0.0);
  float lim = 1e3;
  if (uOp.w > 0.0){
    float od = length(pw - vec3(0.0, uOp.x, 0.0)) - uOp.y;
    gGemD = od;
    d = od; gMat = 2.0;
  }
  if (uGrp.y > 0.0){
    vec3 p = pw - vec3(0.0, uGrp.x, 0.0);
    p = rotX(p, -uTilt.x); p = rotZ(p, -uTilt.y);
    p = rotY(p, -uGrp.z);
    vec3 sq = vec3((1.0 + uGrp.w*0.5)*uSx, 1.0 - uGrp.w, (1.0 + uGrp.w*0.5)*uSx)*uGrp.y;
    p /= sq;
    float sc = min(sq.x, sq.y)*0.78;
    float f0 = gFace, e0 = gEmit; vec3 l0 = gLp;
    float rd = rockLocal(p)*sc;
    lim = gLim*sc;
    if (rd < d){ d = rd; gMat = 1.0; } else { gFace = f0; gEmit = e0; gLp = l0; }
  }
  for (int k = 0; k < 3; k++){
    vec4 ch = uCh[k];
    if (ch.w <= 0.0) continue;
    vec3 q = pw - ch.xyz;
    if (length(q) - ch.w*1.3 > d) continue;
    q = rotAA(q, -uChR[k].xyz)/ch.w;
    float cd = chipD(q)*ch.w*0.8;
    if (cd < d){ d = cd; gMat = 3.0; gLp = q*0.35 + float(k)*3.0; }
  }
  gLim = lim;
  return d;
}
vec3 calcN(vec3 p, float e){
  vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy*mapW(p + k.xyy*e) + k.yyx*mapW(p + k.yyx*e) + k.yxy*mapW(p + k.yxy*e) + k.xxx*mapW(p + k.xxx*e));
}

void voro(vec3 x, out vec3 id, out float f1, out float f2){
  vec3 i = floor(x), f = fract(x);
  f1 = 8.0; f2 = 8.0; id = vec3(0.0);
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++){
    vec3 g = vec3(float(a), float(b), float(c));
    vec3 r = g + hash33(i + g) - f;
    float d = dot(r, r);
    if (d < f1){ f2 = f1; f1 = d; id = i + g; } else if (d < f2){ f2 = d; }
  }
  f1 = sqrt(f1); f2 = sqrt(f2);
}
vec3 gemRamp(float t){
  t = clamp(t, 0.0, 1.0)*4.0;
  if (t < 1.0) return mix(uGemA, uGemB, t);
  if (t < 2.0) return mix(uGemB, uGemC, t - 1.0);
  if (t < 3.0) return mix(uGemC, uGemD, t - 2.0);
  return mix(uGemD, uGemE, t - 3.0);
}
vec3 gemShade(vec3 n, vec3 rd, vec3 L1, float yaw, float mixAmt){
  vec3 ln = rotY(n, -yaw);
  vec3 w = ln*2.3 + (vec3(vn3(ln*1.7 + 1.7), vn3(ln*1.7 + 9.2), vn3(ln*1.7 + 4.4)) - 0.5)*1.0;
  vec3 id; float f1, f2;
  voro(w, id, f1, f2);
  float h = hash3(id*1.31 + 0.7);
  vec3 gd = normalize(hash33(id + 5.3)*2.0 - 1.0);
  vec3 r = reflect(rd, n);
  float hue = h*0.78 + 0.34*dot(ln, gd) + 0.16*dot(r, gd) + 0.08*(vn3(ln*6.0 + id) - 0.5);
  hue += 0.45*smoothstep(0.05, -0.7, ln.y)*smoothstep(-0.35, 0.45, ln.x);
  hue = clamp(hue, 0.0, 1.0);
  hue = pow(hue, 1.45)*1.05;
  hue = mix(0.2 + hue*0.22, hue, mixAmt);
  vec3 col = gemRamp(hue);
  vec3 id2; float g1, g2;
  voro(ln*13.0 + id*0.37, id2, g1, g2);
  col *= 0.76 + 0.44*hash3(id2);
  col *= 0.9 + 0.2*vn3(ln*48.0);
  float fl0 = 0.5 + 0.5*sin(dot(r, gd)*3.0 + h*17.0);
  col *= 0.62 + 0.42*fl0;
  vec3 rr = refract(rd, n, 0.68);
  vec3 ln2 = rotY(normalize(n*0.55 + rr*0.45), -yaw);
  vec3 idd; float e1, e2;
  voro(ln2*3.1 + 4.0, idd, e1, e2);
  float hd = hash3(idd*1.7 + 2.0);
  vec3 deep = gemRamp(clamp(mix(0.2 + hd*0.22, pow(hd, 1.3), mixAmt), 0.0, 1.0))*(0.45 + 0.35*hash3(idd + 3.0));
  float body = smoothstep(0.02, 0.09, hash3(id + 9.1));
  col = mix(col, deep, 0.28*(1.0 - smoothstep(0.55, 1.0, fl0)));
  col = mix(uGemA*vec3(0.22, 0.32, 0.62), col, body);
  col *= mix(0.86, 1.0, smoothstep(0.0, 0.03, f2 - f1));
  float dif = max(dot(n, L1), 0.0);
  float ndv = max(dot(n, -rd), 0.0);
  vec3 c = col*(0.72 + 0.26*dif)*mix(0.85, 1.0, mixAmt);
  c *= mix(0.5, 1.0, smoothstep(0.0, 0.55, ndv));
  float fr = pow(1.0 - ndv, 4.0);
  vec3 env = mix(vec3(0.04, 0.07, 0.08), vec3(0.55, 0.72, 0.78), smoothstep(-0.1, 0.9, r.y));
  c = c*(1.0 - fr*0.55) + env*fr*0.85;
  c += vec3(0.88, 0.95, 1.0)*smoothstep(0.6, 0.93, 1.0 - ndv)*smoothstep(0.4, 0.9, n.y*0.75 + n.x*0.55)*0.5;
  vec3 hv = normalize(L1 - rd);
  float nh = max(dot(n, hv), 0.0);
  c += vec3(1.0)*(pow(nh, 600.0)*0.75 + pow(nh, 50.0)*0.05);
  return c;
}
vec3 rockShade(vec3 pos, vec3 n, vec3 rd, vec3 lp, float face, float emit, vec3 L1){
  vec3 L2 = normalize(vec3(0.8, 0.25, -0.45));
  vec3 g = vec3(vn3(lp*40.0), vn3(lp*40.0 + 7.0), vn3(lp*40.0 + 13.0)) - 0.5;
  n = normalize(n + g*0.35);
  float dif = max(dot(n, L1), 0.0);
  float bk = max(dot(n, L2), 0.0);
  float amb = 0.5 + 0.5*n.y;
  float ao = 1.0;
  float hh = 0.05;
  for (int i = 0; i < 3; i++){ float h = 0.03 + 0.07*float(i); float dd = mapW(pos + n*h); ao -= (h - dd)*(2.6 - float(i)*0.6); }
  ao = clamp(ao, 0.15, 1.0);
  vec3 alb = uStone*(0.42 + 0.7*vn3(lp*26.0))*(0.7 + 0.45*vn3(lp*4.5 + 2.0));
  if (face > 0.5) alb = uStone*(0.42 + 0.4*vn3(lp*30.0));
  vec3 c = alb*(pow(dif, 1.2)*1.5 + 0.05*amb + 0.24*bk)*ao;
  c += vec3(1.0)*pow(max(dot(reflect(rd, n), L1), 0.0), 18.0)*0.06*ao;
  float rim = pow(1.0 - abs(dot(n, -rd)), 2.5);
  c += uGlowC*rim*0.16*uGlw.x;
  if (face > 0.5){
    float inner = exp(-max(length(lp) - CAV, 0.0)*40.0);
    vec3 ec = mix(uGlowC, uGemC, emit);
    c += ec*inner*uGlw.y*(face > 1.5 ? 0.35 : 0.8);
    c += ec*0.025*uGlw.y;
  }
  return c;
}

void main(){
  vec2 q = (gl_FragCoord.xy - uGem)/uR;
  if (uPass == 0){
    fragColor = vec4(background(q), 1.0);
    return;
  }
  vec3 col = texture(uBg, gl_FragCoord.xy/uRes).rgb;
  /* neighbours peeking in, out of focus */
  if (uNb.z > 0.001){
    vec2 cl = vec2(uNb.x - 0.18, -0.3);
    vec2 dl = (q - cl)/vec2(0.8, 0.88);
    float rl = length(dl);
    float ml = smoothstep(1.0, 0.9, rl)*uNb.z;
    if (ml > 0.0){
      vec3 nn = normalize(vec3(dl, sqrt(max(1.0 - rl*rl, 0.02))));
      vec3 ic = gemShade(nn, vec3(0.0, 0.0, -1.0), normalize(vec3(-0.72, 0.42, 0.56)), 2.1, 1.0);
      vec3 soft = mix(uGemA*0.9, uGemE*vec3(1.0, 0.5, 1.1), 0.35);
      ic = mix(ic, soft, 0.3)*0.78;
      ic = mix(ic, uGemA*1.2 + 0.08, smoothstep(0.72, 0.98, rl)*0.7);
      col = mix(col, ic, ml);
    }
    vec2 cr = vec2(uNb.y, -0.2);
    vec2 dr = (q - cr)/vec2(0.6, 0.86);
    float rr = length(dr) + 0.12*(vn2(dr*2.2 + 1.0) - 0.5);
    float mr = smoothstep(1.0, 0.86, rr)*uNb.z;
    if (mr > 0.0){
      float sh = (0.42 + 0.5*smoothstep(0.7, -0.9, dr.x + 0.3*dr.y))*(0.62 + 0.76*vn2(dr*5.0))*(0.8 + 0.4*vn2(dr*11.0));
      col = mix(col, uStone*sh*0.55, mr);
    }
  }
  /* the glow the gem throws on the cave */
  vec2 gc = q - vec2(0.0, uOp.x);
  col += uGlowC*uGlw.z*0.14*exp(-dot(gc, gc)/6.0);
  /* march the gem group */
  float ca = cos(CAMA), sa = sin(CAMA);
  vec3 ro = vec3(0.0, sa*CAMD, ca*CAMD);
  vec3 rd = normalize(vec3(q.x, q.y*ca, -q.y*sa) + CAMD*vec3(0.0, -sa, -ca));
  vec3 oc = ro - uBound.xyz;
  float b = dot(oc, rd), c2 = dot(oc, oc) - uBound.w*uBound.w;
  float hh = b*b - c2;
  vec3 L1 = normalize(vec3(-0.72, 0.42, 0.56));
  /* soft halo around the gem */
  vec3 oc2 = vec3(0.0, uOp.x, 0.0) - ro;
  float tca = dot(oc2, rd);
  float dmin = length(oc2 - rd*tca) - uOp.y;
  float halo = uOp.w > 0.0 ? exp(-max(dmin, 0.0)*2.6)*uGlw.x : 0.0;
  if (hh > 0.0){
    float t = max(-b - sqrt(hh), 0.0), t1 = -b + sqrt(hh);
    float hit = -1.0;
    for (int i = 0; i < 120; i++){
      vec3 p = ro + rd*t;
      float d = mapW(p);
      float eps = 0.0007*t;
      if (d < eps){ hit = t; break; }
      t += min(d, gLim);
      if (t > t1) break;
    }
    if (hit > 0.0){
      vec3 p = ro + rd*hit;
      float m = mapW(p);
      float mat = gMat, face = gFace, emit = gEmit; vec3 lp = gLp;
      vec3 n = calcN(p, 0.0012*hit);
      vec3 sc;
      if (mat > 1.5 && mat < 2.5){
        sc = gemShade(n, rd, L1, uOp.z, uOpMix);
        sc += uGlowC*uGlw.w*0.6;
      } else {
        sc = rockShade(p, n, rd, lp, mat > 2.5 ? 0.0 : face, emit, L1);
        if (hit < tca) halo *= 0.0;
      }
      col = sc;
    }
  }
  col += uGlowC*halo*0.42;
  fragColor = vec4(col, 1.0);
}`;

/* ---------- the timeline: a pure function of time and the tap times ---------- */

interface Ev { t1: number; t2: number; t3: number; tr: number; yaw0: number; full: boolean }
interface Sel { f1: number[]; f2: number[]; chipFrom: V3; gw: number[] }

interface SimOut {
  cy: number; S: number; sx: number; yaw: number; squash: number; tiltX: number; tiltZ: number;
  tilt: number[]; gap: number[]; emit: number[]; fly: number[][]; flyR: number[][];
  chips: number[][]; chipR: number[][];
  gem: [number, number, number, number]; opMix: number; glow: [number, number, number, number];
  nb: number; bound: [number, number, number, number];
}

const W0 = 0.38; // idle spin, rad per s
const W1 = 0.09; // slow drift while cracked
const W2 = 0.24; // gem spin once revealed

function yawAt(t: number, ev: Ev) {
  let y = ev.yaw0;
  if (t < ev.t1) return y + W0 * t;
  const a = t - ev.t1;
  y += W0 * ev.t1 + W1 * a + ((W0 - W1) * (1 - Math.exp(-4 * a))) / 4;
  if (t > ev.t2) y += 0.14 * (1 - Math.exp(-7 * (t - ev.t2)));
  return y;
}

function chipSim(i: number, tau: number, from: V3) {
  /* chips knocked off on the second tap: thrown right, bounce on the plinth top and settle */
  const v: V3 = [0.8 + hash1(i + 3) * 0.7, 1.4 + hash1(i + 7) * 0.9, 0.5 + hash1(i + 9) * 0.6];
  let p: V3 = [from[0] + (hash1(i + 1) - 0.5) * 0.25, from[1] + (hash1(i + 2) - 0.5) * 0.3, from[2] + 0.1];
  const size = 0.09 + hash1(i + 5) * 0.07;
  const floor = -1.22 + size * 0.75;
  let rot = 0;
  let w = 9 + hash1(i + 11) * 8;
  const dt = 1 / 240;
  const n = Math.min(Math.floor(tau / dt), 2400);
  for (let s = 0; s < n; s++) {
    v[1] -= 9.5 * dt;
    p = [p[0] + v[0] * dt, p[1] + v[1] * dt, p[2] + v[2] * dt];
    rot += w * dt;
    /* the plinth top ends near x = 2.15 */
    if (p[1] < floor && p[0] < 2.1 && v[1] < 0) {
      p[1] = floor;
      v[1] = -v[1] * 0.32;
      v[0] *= 0.55; v[2] *= 0.55; w *= 0.5;
      if (Math.abs(v[1]) < 0.25) v[1] = 0;
    }
    if (p[1] <= floor + 1e-4 && v[1] === 0) { v[0] *= 0.94; v[2] *= 0.94; w *= 0.92; }
  }
  return { p, size, rot };
}

function simulate(t: number, ev: Ev, sel: Sel): SimOut {
  /* a running rewind maps real time back onto the timeline */
  let tv = t;
  let rewinding = false;
  if (t >= ev.tr) {
    const k = clamp((t - ev.tr) / RW, 0, 1);
    const start = isFinite(ev.t3) ? Math.min(ev.tr, ev.t3 + 0.95) : Math.min(ev.tr, (isFinite(ev.t2) ? ev.t2 : ev.t1) + 0.8);
    const e = k * k * (3 - 2 * k);
    /* the demo rewinds all the way to its first frame; a viewer's rewind stops at the moment of the first tap */
    const end = ev.full ? 0 : Math.min(ev.t1, start) - 1e-6;
    tv = start + (end - start) * e;
    rewinding = true;
  }
  const a1 = tv - ev.t1, a2 = tv - ev.t2, a3 = tv - ev.t3;
  const s1 = spring(a1 - 0.03, 15, 0.55);
  const S = 1 + 0.38 * s1;
  const sx = 0.88 + 0.12 * Math.min(1.2, s1);
  const cy = -0.08 + 0.33 * spring(a1 - 0.03, 14, 0.65);
  let yaw = yawAt(tv, ev);
  if (rewinding && !ev.full) yaw = yawAt(Math.max(tv, ev.t1), ev);
  /* a jolt on each tap */
  let tiltZ = 0, tiltX = 0, squash = 0;
  for (const [a, amp] of [[a1, 0.05], [a2, 0.07]] as [number, number][]) {
    if (a > 0 && a < 2) {
      tiltZ += amp * Math.exp(-a * 6) * Math.sin(a * 22);
      tiltX += amp * 0.5 * Math.exp(-a * 7) * Math.sin(a * 17 + 1);
      squash += amp * 0.9 * Math.exp(-a * 10) * Math.cos(a * 26);
    }
  }
  const tilt: number[] = [], gap: number[] = [], emit: number[] = [], fly: number[][] = [], flyR: number[][] = [];
  let reach = 1.5 * S;
  for (let i = 0; i < NC; i++) {
    const c = CELLS[i];
    const hi = hash1(i * 3.7 + 1);
    let g = a1 > 0 ? 0.06 * sel.gw[i] * (0.75 + 0.5 * hi) * spring(a1 - 0.02, 18, 0.45) : 0;
    let em = 0;
    const inF2 = sel.f2.indexOf(i) >= 0;
    if (inF2 && a2 > 0) { g += 0.15 * spring(a2, 20, 0.45); em = 1; }
    let ft = [0, 0, 0, 0], fr = [0, 0, 0, 0];
    if (sel.f1.indexOf(i) >= 0 && a1 > 0) {
      /* the first pieces pop off and vanish */
      const tau = Math.max(0, a1 - 0.07);
      const sc = 1 - sstep(0.04, 0.26, tau);
      g = -1;
      if (sc > 0) {
        const sp = 2.6 + hi * 1.2;
        ft = [c[0] * (0.05 + sp * tau), c[1] * (0.05 + sp * tau) - 2.5 * tau * tau, c[2] * (0.05 + sp * tau) + 0.6 * tau, sc];
        fr = [(hash1(i + 50) - 0.5) * 8 * tau, (hash1(i + 60) - 0.5) * 8 * tau, (hash1(i + 70) - 0.5) * 8 * tau, 0];
      }
    } else if (a3 > 0) {
      /* the burst: every piece flies out, tumbles, falls and fades */
      const tau = a3;
      const sc = 1 - sstep(0.16, 0.5, tau);
      g = -1;
      if (sc > 0) {
        const sp = 1.9 + hi * 1.2;
        const base = 0.06 * sel.gw[i] * (0.75 + 0.5 * hi) + (inF2 ? 0.07 : 0);
        const up = 0.4 + hash1(i + 80) * 0.6;
        ft = [c[0] * (base + sp * tau), c[1] * (base + sp * tau) + up * tau - 4.6 * tau * tau, c[2] * (base + sp * tau) + 0.5 * tau, sc];
        fr = [(hash1(i + 50) - 0.5) * 9 * tau, (hash1(i + 60) - 0.5) * 9 * tau, (hash1(i + 70) - 0.5) * 9 * tau, 0];
        reach = Math.max(reach, (Math.hypot(ft[0], ft[1], ft[2]) + 1.1) * S);
      }
    }
    tilt.push(g > 0 ? (0.05 + 0.1 * hash1(i + 90)) * sel.gw[i] * spring(a1, 16, 0.5) * (hi > 0.5 ? 1 : -1) + (inF2 && a2 > 0 ? 0.26 * spring(a2, 18, 0.45) : 0) : 0);
    gap.push(g); emit.push(em); fly.push(ft); flyR.push(fr);
  }
  /* chips */
  const chips: number[][] = [], chipR: number[][] = [];
  for (let k = 0; k < 3; k++) {
    if (a2 > 0.0) {
      const st = chipSim(k, a2, sel.chipFrom);
      let size = st.size * sstep(0, 0.05, a2);
      if (a3 > 0) size *= 1 - sstep(0.1, 0.45, a3);
      chips.push([st.p[0], st.p[1], st.p[2], size]);
      chipR.push([st.rot * 0.6, st.rot, st.rot * 0.3, 0]);
    } else { chips.push([0, 0, 0, 0]); chipR.push([0, 0, 0, 0]); }
  }
  /* the gem */
  const CAV = 0.56;
  let ocy = cy, orad = CAV * S * sx * 0.97, oyaw = yaw;
  if (a3 > 0) {
    ocy = cy + (0.02 - cy) * spring(a3, 9, 0.75);
    orad = orad + (1 - orad) * spring(a3, 15, 0.38);
    oyaw = yawAt(ev.t3, ev) + 0.9 * (1 - Math.exp(-3 * a3)) + W2 * a3;
  }
  const gemOn = a1 > 0 ? 1 : 0;
  const opMix = a3 > 0 ? 0.35 + 0.65 * sstep(0, 0.25, a3) : 0.35;
  /* light */
  let halo = 0, crackE = 0, tint = 0, flash = 0;
  if (a1 > 0) { const k = sstep(0, 0.18, a1); halo = 0.1 * k; crackE = 0.75 * k; tint = 0.4 * k; }
  if (a2 > 0) { const k = sstep(0, 0.15, a2); halo += 0.04 * k; crackE += 0.3 * k; tint += 0.1 * k; }
  if (a3 > 0) {
    flash = 0.22 * Math.exp(-a3 * 6) * sstep(0, 0.05, a3);
    crackE *= 1 - sstep(0, 0.12, a3);
    const k = sstep(0, 0.6, a3);
    halo = halo * (1 - k) + 0.3 * k + flash * 0.6;
    tint = tint * (1 - k) + 0.8 * k + flash;
  }
  /* neighbours slide away while the stone is worked on */
  let nb = 1;
  if (a1 > 0) nb = 1 - sstep(0, 0.12, a1);
  if (a3 > 0) nb = sstep(0.12, 0.35, a3);
  const rockOn = a3 > 0.55 ? 0 : 1;
  const flyMax = Math.max(reach, chips.reduce((m, c) => (c[3] > 0 ? Math.max(m, Math.hypot(c[0], c[1] - cy, c[2]) + 0.3) : m), 0));
  return {
    cy, S: rockOn ? S : 0, sx, yaw, squash, tiltX, tiltZ, tilt, gap, emit, fly, flyR, chips, chipR,
    gem: [ocy, orad, oyaw, gemOn], opMix, glow: [halo, crackE, tint, flash], nb,
    bound: [0, cy, 0, Math.max(flyMax, 1.55 * S, orad + 0.1)],
  };
}

/* pick which pieces fall away, by where they face at the moment of the tap */
function pickPieces(yaw: number): Sel {
  const score = (dir: V3) =>
    CELLS.map((c, i) => ({ i, s: rotYv(c, yaw)[0] * dir[0] + rotYv(c, yaw)[1] * dir[1] + rotYv(c, yaw)[2] * dir[2] }))
      .sort((a, b) => b.s - a.s);
  const f1 = score(norm([-0.45, 0.2, 1])).slice(0, 3).map((o) => o.i);
  const f2 = score(norm([0.75, -0.5, 0.55])).filter((o) => f1.indexOf(o.i) < 0).slice(0, 2).map((o) => o.i);
  const fd = norm(f1.reduce((a, i) => [a[0] + CELLS[i][0], a[1] + CELLS[i][1], a[2] + CELLS[i][2]] as V3, [0, 0, 0] as V3));
  const gw = CELLS.map((c) => clamp(0.1 + 1.2 * Math.max(c[0] * fd[0] + c[1] * fd[1] + c[2] * fd[2], 0) + 0.7 * Math.max(c[1], 0) - 0.6 * Math.max(-c[1], 0), 0, 1));
  return { f1, f2, chipFrom: [0.75, -0.35, 0.45], gw };
}

/* ---------- reduced motion ---------- */

function useReducedMotion() {
  const [rm, setRm] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setRm(q.matches);
    on();
    q.addEventListener ? q.addEventListener("change", on) : q.addListener(on);
    return () => (q.removeEventListener ? q.removeEventListener("change", on) : q.removeListener(on));
  }, []);
  return rm;
}

/* ---------- icons ---------- */

function LockIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ display: "block" }}>
      <path d="M9.5 7V4.6a2.6 2.6 0 0 1 5.2 0V6" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <rect x="1.5" y="7" width="9.5" height="7.5" rx="1.8" fill={color} />
    </svg>
  );
}
function WaveIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size * 1.25} height={size} viewBox="0 0 20 16" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="10" cy="8" r="2.6" fill={color} />
      <path d="M6.2 4.2a5.4 5.4 0 0 0 0 7.6M13.8 4.2a5.4 5.4 0 0 1 0 7.6" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M3.4 1.8a9 9 0 0 0 0 12.4M16.6 1.8a9 9 0 0 1 0 12.4" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}
function CheckIcon({ color, ink, size }: { color: string; ink: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="8" cy="8" r="7" fill={color} />
      <path d="M4.8 8.2l2.1 2.1 4.3-4.5" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- layout ---------- */

interface Layout { w: number; h: number; s: number; gy: number; gapB: number; r: number; halfW: number }
function layoutFor(w: number, h: number): Layout {
  const k = clamp((h / Math.max(w, 1) - 1.0) / 0.8, 0, 1);
  const gapB = 250 + 103 * k;
  const total = 248 + gapB + 22 + 48;
  const s = Math.max(0.3, Math.min(w / 393, h / total));
  const gy = h / 2 + s * ((248 - (gapB + 22)) / 2 - 4.5);
  const r = 61 * s;
  return { w, h, s, gy, gapB, r, halfW: w / 2 / r };
}

/* ---------- the component ---------- */

export const GeodeReveal = React.forwardRef<GeodeRevealHandle, GeodeRevealProps>(function GeodeReveal(
  {
    stage,
    defaultStage = 0,
    onStageChange,
    onReveal,
    onApply,
    title = "Founding Gem",
    body = "Crack the stone to see what is inside. Three taps will open it.",
    revealedBody = "A rare find from deep in the cave. It is yours now.",
    badge = "Held by",
    badgeValue = "12%",
    unlockLabel = "Unlock",
    hint = "TAP",
    hintAccent = "AGAIN",
    unlockedText = "Unlocked on March 3, 2026",
    unlockedNote = "Earned by opening the stone in three taps.",
    applyLabel = "Show on profile",
    gemColors = GEM_COLORS,
    glow = GLOW,
    stone = STONE,
    cave = CAVE,
    background = BG,
    accent = ACCENT,
    textColor = TEXT,
    mutedColor = MUTED,
    font = FONT,
    showNeighbors = true,
    disabled = false,
    demo = false,
    className,
    style,
  },
  ref
) {
  const reduced = useReducedMotion();
  const uid = "ls-geode-" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const topRef = React.useRef(null as HTMLDivElement | null);
  const bodyRef = React.useRef(null as HTMLDivElement | null);
  const bodyRevRef = React.useRef(null as HTMLDivElement | null);
  const hintRef = React.useRef(null as HTMLDivElement | null);
  const unlockRef = React.useRef(null as HTMLDivElement | null);
  const ringRef = React.useRef(null as HTMLDivElement | null);
  const ring2Ref = React.useRef(null as HTMLDivElement | null);
  const doneRef = React.useRef(null as HTMLDivElement | null);
  const [lay, setLay] = React.useState((() => layoutFor(393, 700)) as () => (Layout));
  const [uiStage, setUiStage] = React.useState((stage ?? defaultStage) as number);
  const [glOk, setGlOk] = React.useState(true);

  const colors = React.useMemo(() => {
    const g = gemColors && gemColors.length ? gemColors : GEM_COLORS;
    const pick = (i: number) => rgbOf(g[Math.min(i, g.length - 1)]);
    const bgc = /^(#|rgb)/i.test((background || "").trim()) ? background : BG;
    return { a: pick(0), b: pick(1), c: pick(2), d: pick(3), e: pick(4), glow: rgbOf(glow), stone: rgbOf(stone), cave: rgbOf(cave), bg: rgbOf(bgc) };
  }, [gemColors, glow, stone, cave, background]);

  /* live state, outside React */
  const st = React.useRef({
    t0: -1, now: 0, demo, reduced,
    ev: { t1: Infinity, t2: Infinity, t3: Infinity, tr: Infinity, yaw0: 0.6, full: false } as Ev,
    sel: pickPieces(0.6),
    userYaw: 0, userVel: 0, tiltUser: 0,
    drag: null as null | { id: number; x0: number; y0: number; lx: number; lt: number; moved: boolean; t: number },
    dirty: true, bgDirty: true, onScreen: true, raf: 0,
    lay: lay, colors, showNeighbors, stageCb: onStageChange, revealCb: onReveal, controlled: stage !== undefined,
    lastStage: stage ?? defaultStage, revealed: false,
  });
  const S = st.current;
  S.colors = colors;
  S.showNeighbors = showNeighbors;
  S.stageCb = onStageChange;
  S.revealCb = onReveal;
  S.controlled = stage !== undefined;
  S.reduced = reduced;

  const stageAt = (t: number) => {
    const e = S.ev;
    if (t >= e.tr) return t >= e.tr + RW ? 0 : 3;
    return t >= e.t3 ? 3 : t >= e.t2 ? 2 : t >= e.t1 ? 1 : 0;
  };

  /* advance one stage at the current clock */
  const advance = React.useCallback((fromUser: boolean) => {
    const e = S.ev;
    const t = S.now;
    const cur = stageAt(t);
    if (cur >= 3) return;
    if (fromUser && S.controlled) {
      S.stageCb && S.stageCb((cur + 1) as GeodeRevealStage);
      return;
    }
    if (cur === 0) {
      S.sel = pickPieces(yawAt(t, e) + S.userYaw);
      e.t1 = t;
    } else if (cur === 1) e.t2 = t;
    else if (cur === 2) e.t3 = t;
    S.dirty = true;
    if (fromUser) S.stageCb && S.stageCb((cur + 1) as GeodeRevealStage);
  }, []);
  const rewind = React.useCallback((fromUser: boolean) => {
    const e = S.ev;
    const t = S.now;
    if (stageAt(t) === 0 || t >= e.tr) return;
    if (fromUser && S.controlled) { S.stageCb && S.stageCb(0); return; }
    e.tr = t;
    e.full = false;
    S.dirty = true;
    if (fromUser) S.stageCb && S.stageCb(0);
  }, []);

  React.useImperativeHandle(ref, () => ({ crack: () => advance(true), reset: () => rewind(true) }), [advance, rewind]);

  /* start at a given stage without animating */
  React.useEffect(() => {
    const s0 = stage ?? defaultStage;
    if (s0 > 0) {
      const e = S.ev;
      /* seed the taps a few seconds back so every spring has settled, with the opening facing the viewer */
      e.t1 = -3.2; if (s0 > 1) e.t2 = -2.2; if (s0 > 2) e.t3 = -1.2;
      S.sel = pickPieces(yawAt(e.t1, e));
      S.revealed = s0 >= 3;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* follow a controlled stage */
  React.useEffect(() => {
    if (stage === undefined) return;
    const cur = stageAt(S.now);
    if (stage === cur) return;
    if (stage === 0) { rewind(false); return; }
    let guard = 0;
    while (stageAt(S.now) < stage && guard++ < 3) {
      advance(false);
      if (stageAt(S.now) < stage) S.now += 0.0001;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  React.useEffect(() => { S.demo = demo; S.dirty = true; }, [demo]);
  React.useEffect(() => { S.dirty = true; }, [reduced]);

  /* size */
  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w !== S.lay.w || h !== S.lay.h) {
        const l = layoutFor(w, h);
        S.lay = l; S.bgDirty = true; S.dirty = true;
        setLay(l);
      }
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro && ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro && ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  /* WebGL */
  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) { setGlOk(false); return; }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
    } catch (err) {
      if (typeof console !== "undefined") console.warn("GeodeReveal: WebGL2 shader failed, showing the still version.", err);
      setGlOk(false);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aP");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U: Record<string, WebGLUniformLocation | null> = {};
    const u = (n: string) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(prog, n)));
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    let tw = 0, th = 0;

    const draw = () => {
      const L = S.lay;
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      let rs = Math.min(2.5, Math.max(2, dpr));
      const maxPx = 2.6e6;
      if (L.w * L.h * rs * rs > maxPx) rs = Math.sqrt(maxPx / (L.w * L.h));
      const W = Math.max(1, Math.round(L.w * rs)), H = Math.max(1, Math.round(L.h * rs));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; S.bgDirty = true; }
      const R = L.r * rs;
      const gx = W / 2, gy = H - L.gy * rs;
      const C = S.colors;
      gl.uniform2f(u("uRes"), W, H);
      gl.uniform2f(u("uGem"), gx, gy);
      gl.uniform1f(u("uR"), R);
      gl.uniform1f(u("uPx"), rs);
      gl.uniform1f(u("uHalfW"), L.halfW);
      gl.uniform3fv(u("uStone"), C.stone);
      gl.uniform3fv(u("uGlowC"), C.glow);
      gl.uniform3fv(u("uCave"), C.cave);
      gl.uniform3fv(u("uBgC"), C.bg);
      gl.uniform3fv(u("uGemA"), C.a);
      gl.uniform3fv(u("uGemB"), C.b);
      gl.uniform3fv(u("uGemC"), C.c);
      gl.uniform3fv(u("uGemD"), C.d);
      gl.uniform3fv(u("uGemE"), C.e);
      if (S.bgDirty || tw !== W || th !== H) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.viewport(0, 0, W, H);
        gl.uniform1i(u("uPass"), 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        tw = W; th = H; S.bgDirty = false;
      }
      const sim = simulate(S.now, S.ev, S.sel);
      const yawU = S.userYaw;
      gl.viewport(0, 0, W, H);
      gl.uniform1i(u("uPass"), 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u("uBg"), 0);
      gl.uniform4f(u("uGrp"), sim.cy, sim.S, sim.yaw + yawU, sim.squash);
      gl.uniform1f(u("uSx"), sim.sx);
      gl.uniform2f(u("uTilt"), sim.tiltX + S.tiltUser, sim.tiltZ);
      gl.uniform4f(u("uOp"), sim.gem[0], sim.gem[1], sim.gem[2] + yawU, sim.gem[3]);
      gl.uniform1f(u("uOpMix"), sim.opMix);
      gl.uniform4f(u("uGlw"), sim.glow[0], sim.glow[1], sim.glow[2], sim.glow[3]);
      gl.uniform4f(u("uBound"), sim.bound[0], sim.bound[1], sim.bound[2], sim.bound[3]);
      const fs = new Float32Array(NC * 4), ft = new Float32Array(NC * 4), fq = new Float32Array(NC * 4);
      for (let i = 0; i < NC; i++) {
        fs[i * 4] = sim.gap[i]; fs[i * 4 + 1] = sim.emit[i]; fs[i * 4 + 2] = sim.tilt[i];
        for (let j = 0; j < 4; j++) { ft[i * 4 + j] = sim.fly[i][j]; fq[i * 4 + j] = sim.flyR[i][j]; }
      }
      gl.uniform4fv(u("uFS[0]"), fs);
      gl.uniform4fv(u("uFT[0]"), ft);
      gl.uniform4fv(u("uFQ[0]"), fq);
      const ch = new Float32Array(12), cr = new Float32Array(12);
      for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) { ch[k * 4 + j] = sim.chips[k][j]; cr[k * 4 + j] = sim.chipR[k][j]; }
      gl.uniform4fv(u("uCh[0]"), ch);
      gl.uniform4fv(u("uChR[0]"), cr);
      const slide = (1 - sim.nb) * 1.4;
      gl.uniform4f(u("uNb"), -(L.halfW + 0.08 + slide), L.halfW + 0.04 + slide, S.showNeighbors ? sim.nb : 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    (S as any).draw = draw;
    S.dirty = true;
    return () => {
      (S as any).draw = null;
      gl.deleteTexture(tex); gl.deleteFramebuffer(fbo); gl.deleteBuffer(buf); gl.deleteProgram(prog);
    };
  }, []);

  /* the frame loop */
  React.useEffect(() => {
    const root = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (root && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => { S.onScreen = es[0] ? es[0].isIntersecting : true; }, { threshold: 0 });
      io.observe(root);
    }
    let last = -1;
    const frame = (ts: number) => {
      S.raf = requestAnimationFrame(frame);
      const hidden = typeof document !== "undefined" && document.hidden;
      if (!S.onScreen || hidden) { last = -1; return; }
      const dt = last < 0 ? 1 / 60 : Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (S.t0 < 0) S.t0 = ts;
      const e = S.ev;
      if (S.demo) {
        /* the demo runs on its own loop clock */
        const tl = (((ts - S.t0) / 1000) % DEMO.loop + DEMO.loop) % DEMO.loop;
        e.t1 = DEMO.t1; e.t2 = DEMO.t2; e.t3 = DEMO.t3; e.tr = DEMO.tr; e.yaw0 = 0.6; e.full = true;
        if (!S.sel || (S as any).demoSel !== true) { S.sel = pickPieces(yawAt(DEMO.t1, e)); (S as any).demoSel = true; }
        /* under reduced motion the demo rests on the revealed gem */
        S.now = S.reduced ? 8.4 : tl;
      } else if (!S.reduced) {
        S.now += dt;
      }
      if (S.reduced && !S.demo) {
        /* reduced motion: every change lands at once, no idle spin */
        const big = 50;
        const fix = (v: number, off: number) => {
          if (isFinite(v) && S.now - v < big - 5) { S.dirty = true; return S.now - big + off; }
          return v;
        };
        e.t1 = fix(e.t1, 0); e.t2 = fix(e.t2, 1); e.t3 = fix(e.t3, 2);
        if (isFinite(e.tr)) { e.t1 = e.t2 = e.t3 = e.tr = Infinity; S.dirty = true; }
      }
      /* a finished rewind clears the timeline */
      if (!S.demo && isFinite(e.tr) && S.now >= e.tr + RW) {
        const y = yawAt(Math.min(e.t1, e.tr), e);
        e.t1 = e.t2 = e.t3 = e.tr = Infinity;
        e.yaw0 = y; S.now = 0; S.dirty = true;
      }
      /* user spin with inertia */
      if (!S.drag && Math.abs(S.userVel) > 1e-4) { S.userYaw += S.userVel * dt; S.userVel *= Math.exp(-dt * 2.2); S.dirty = true; }
      if (!S.drag && Math.abs(S.tiltUser) > 1e-4) { S.tiltUser *= Math.exp(-dt * 6); S.dirty = true; }
      const stg = stageAt(S.now);
      if (stg === 3 && !S.revealed && S.now >= e.t3) { S.revealed = true; S.revealCb && S.revealCb(); }
      if (stg === 0) S.revealed = false;
      const moving = !S.reduced;
      if (moving || S.dirty) {
        const d = (S as any).draw;
        d && d();
        paintUi(stg);
        S.dirty = false;
      }
    };
    S.raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(S.raf); io && io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* the HTML layer follows the same clock */
  const uiRef = React.useRef(-1);
  const paintUi = (stg: number) => {
    const e = S.ev, t = S.now;
    const a1 = t - e.t1, a3 = t - e.t3;
    const rw = t >= e.tr ? clamp((t - e.tr) / RW, 0, 1) : -1;
    /* heading block */
    let top = 1, blur = 0;
    if (a1 > 0) { const k = sstep(0, 0.11, a1); top = 1 - k; blur = 6 * k; }
    if (a3 > 0) { const k = sstep(0.04, 0.26, a3); top = k; blur = 6 * (1 - k); }
    let revBody = a3 > 0 ? 1 : 0;
    if (rw >= 0) { top = 1; blur = 0; revBody = 1 - sstep(0.1, 0.7, rw); }
    const set = (el: HTMLElement | null, o: number, extra = "", b = 0) => {
      if (!el) return;
      el.style.opacity = o.toFixed(3);
      el.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
      if (extra) el.style.transform = extra;
      el.style.visibility = o < 0.005 ? "hidden" : "visible";
    };
    set(topRef.current, top, "", blur * S.lay.s);
    set(bodyRef.current, 1 - revBody);
    set(bodyRevRef.current, revBody);
    /* hint */
    let hv = 0;
    if (a1 > 0) hv = sstep(0.04, 0.2, a1);
    if (a3 > 0) hv = 1 - sstep(0, 0.12, a3);
    if (rw >= 0) hv = 0;
    set(hintRef.current, hv);
    /* unlock button and its pulse */
    let ub = 1;
    if (a1 > 0) ub = 1 - sstep(0, 0.08, a1);
    if (rw >= 0) ub = sstep(0.55, 1, rw);
    set(unlockRef.current, ub, `translate(-50%,-50%) scale(${(0.96 + 0.04 * ub).toFixed(3)})`);
    const ph = S.reduced ? 0.95 : ((t % 1.05) + 1.05) % 1.05 / 1.05;
    const r1 = ringRef.current, r2 = ring2Ref.current;
    if (r1 && r2) {
      const g1 = sstep(0, 0.7, ph), g2 = sstep(0.12, 0.85, ph);
      const pad = 15 * S.lay.s;
      r1.style.opacity = (ub * (ph < 0.1 ? sstep(0, 0.1, ph) : 1 - sstep(0.35, 0.85, ph)) * 0.85).toFixed(3);
      r1.style.transform = `translate(-50%,-50%)`;
      r1.style.width = `calc(100% + ${(2 * (3 + g1 * pad)).toFixed(2)}px)`;
      r1.style.height = `calc(100% + ${(2 * (3 + g1 * pad)).toFixed(2)}px)`;
      r2.style.opacity = (ub * (ph < 0.2 ? sstep(0.1, 0.2, ph) : 1 - sstep(0.4, 0.95, ph)) * 0.5).toFixed(3);
      r2.style.width = `calc(100% + ${(2 * (2 + g2 * pad * 1.35)).toFixed(2)}px)`;
      r2.style.height = `calc(100% + ${(2 * (2 + g2 * pad * 1.35)).toFixed(2)}px)`;
    }
    /* revealed footer */
    let dn = a3 > 0 ? sstep(1.35, 1.65, a3) : 0;
    if (rw >= 0) dn = 1 - sstep(0, 0.4, rw);
    set(doneRef.current, dn, `translateY(${((1 - dn) * 8 * S.lay.s).toFixed(2)}px)`);
    if (uiRef.current !== stg) { uiRef.current = stg; setUiStage(stg); }
  };

  /* pointer: drag turns the stone, a tap on it cracks it */
  const onPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    if ((ev.target as HTMLElement).closest("button")) return;
    if (S.demo) stopDemo();
    S.drag = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, lx: ev.clientX, lt: performance.now(), moved: false, t: performance.now() };
    S.userVel = 0;
    try { (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId); } catch (_) { /* no capture */ }
  };
  const onPointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const d = S.drag;
    if (!d || d.id !== ev.pointerId) return;
    const dx = ev.clientX - d.lx;
    const now = performance.now();
    if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 6) d.moved = true;
    const k = 1 / Math.max(40, S.lay.r * 1.6);
    S.userYaw += dx * k;
    const vt = Math.max(1, now - d.lt);
    S.userVel = S.userVel * 0.6 + ((dx * k) / vt) * 1000 * 0.4;
    S.tiltUser = clamp((ev.clientY - d.y0) / (S.lay.r * 6), -0.25, 0.25);
    d.lx = ev.clientX; d.lt = now;
    S.dirty = true;
  };
  const onPointerUp = (ev: React.PointerEvent<HTMLDivElement>) => {
    const d = S.drag;
    if (!d || d.id !== ev.pointerId) return;
    S.drag = null;
    if (performance.now() - d.lt > 80) S.userVel = 0;
    if (!d.moved && performance.now() - d.t < 600) {
      const root = rootRef.current;
      if (root) {
        const r = root.getBoundingClientRect();
        const x = ev.clientX - r.left - S.lay.w / 2, y = ev.clientY - r.top - S.lay.gy;
        if (Math.hypot(x, y) < S.lay.r * 1.8) tapGem();
      }
    }
  };
  const stopDemo = () => {
    if (!S.demo) return;
    S.demo = false;
    S.t0 = -1;
    const e = S.ev;
    /* keep what is on screen: shift the demo's timeline onto the free clock */
    if (S.now >= e.tr) { e.t1 = e.t2 = e.t3 = e.tr = Infinity; e.yaw0 = yawAt(0, e); S.now = 0; }
    else { if (S.now < e.t3) e.t3 = Infinity; if (S.now < e.t2) e.t2 = Infinity; if (S.now < e.t1) e.t1 = Infinity; e.tr = Infinity; }
    e.full = false;
  };
  const tapGem = () => {
    if (S.demo) stopDemo();
    const stg = stageAt(S.now);
    if (stg >= 3) { S.userVel += 2.4; S.dirty = true; return; }
    if (disabled) return;
    advance(true);
  };
  const onKey = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    const k = ev.key;
    if (k === "Enter" || k === " ") { ev.preventDefault(); tapGem(); }
    else if (k === "ArrowLeft" || k === "ArrowRight") { ev.preventDefault(); if (S.demo) stopDemo(); S.userVel += k === "ArrowLeft" ? -1.6 : 1.6; S.dirty = true; }
    else if (k === "ArrowUp" || k === "ArrowDown") { ev.preventDefault(); S.tiltUser = k === "ArrowUp" ? -0.18 : 0.18; S.dirty = true; }
    else if (k === "Escape" || k === "Backspace") { if (stageAt(S.now) > 0) { ev.preventDefault(); if (S.demo) stopDemo(); rewind(true); } }
  };
  const onUnlock = () => { if (S.demo) stopDemo(); if (disabled) return; if (stageAt(S.now) === 0) advance(true); };

  /* ---------- render ---------- */
  const L = lay;
  const s = L.s;
  const fz = (v: number, min = 11) => Math.max(min, v * s);
  const btnW = Math.min(328 * s, L.w - 32);
  const btnH = Math.max(36, 43 * s);
  const btnBg = `radial-gradient(120% 140% at 8% 100%, rgba(168,160,220,0.34), rgba(168,160,220,0) 45%), radial-gradient(120% 160% at 92% 100%, ${glow}66, rgba(0,0,0,0) 50%), linear-gradient(180deg, rgba(64,72,72,0.92), rgba(30,36,36,0.94))`;
  const btnStyle: React.CSSProperties = {
    position: "relative", width: "100%", height: "100%", borderRadius: 999, border: "1px solid rgba(255,255,255,0.11)",
    background: btnBg, color: textColor, font: `400 ${fz(15.5, 13)}px/1 ${font}`, letterSpacing: "-0.1px",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 7 * s, cursor: "pointer", padding: 0,
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 6px 18px rgba(0,0,0,0.35)", outline: "none",
    WebkitTapHighlightColor: "transparent",
  };
  const stepsLeft = 3 - uiStage;
  const center = (y: number): React.CSSProperties => ({ position: "absolute", left: "50%", top: L.gy + y * s, transform: "translate(-50%,-50%)" });
  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, overflow: "hidden", background, fontFamily: font, color: textColor, userSelect: "none", WebkitUserSelect: "none", touchAction: "pan-y", isolation: "isolate", ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <style>{`
        .${uid}-b:focus-visible{ box-shadow: 0 0 0 2px ${background}, 0 0 0 4px ${accent}, inset 0 1px 0 rgba(255,255,255,0.07) !important; }
        .${uid}-b:active{ transform: scale(0.97); }
        .${uid}-b{ transition: transform 0.25s cubic-bezier(.3,1.6,.5,1), filter 0.2s; }
        .${uid}-b:hover{ filter: brightness(1.12); }
        .${uid}-g:focus-visible{ outline: none; }
        .${uid}-g:focus-visible::after{ content: ""; position: absolute; inset: -6px; border-radius: 50%; border: 2px solid ${accent}; opacity: 0.85; }
      `}</style>
      {glOk ? (
        <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      ) : (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `radial-gradient(${L.r * 2.4}px ${L.r * 2.4}px at 50% ${L.gy}px, ${glow}33, transparent 70%), ${background}` }}>
          <div style={{ position: "absolute", left: "50%", top: L.gy, width: L.r * 2, height: L.r * 2, transform: "translate(-50%,-50%)", borderRadius: "50%", background: uiStage >= 3 ? `radial-gradient(circle at 35% 30%, ${gemColors[1] || GEM_COLORS[1]}, ${gemColors[0] || GEM_COLORS[0]} 55%, ${gemColors[2] || GEM_COLORS[2]})` : `radial-gradient(circle at 35% 30%, ${stone}, #2a2e2f 75%)` }} />
        </div>
      )}
      {/* the stone itself: tap, Enter or Space cracks it, arrows turn it */}
      <div
        className={`${uid}-g`}
        role="button"
        tabIndex={0}
        aria-disabled={disabled || undefined}
        aria-label={uiStage >= 3 ? `${title}, revealed. Arrow keys turn the gem, Escape puts it back in the stone.` : `${title}. ${uiStage === 0 ? "Stone is closed." : `Cracked, ${stepsLeft} more ${stepsLeft === 1 ? "tap" : "taps"} to open.`} Press Enter to crack it, arrow keys turn it.`}
        aria-keyshortcuts="Enter Space ArrowLeft ArrowRight Escape"
        onKeyDown={onKey}
        style={{ position: "absolute", left: L.w / 2 - L.r * 1.6, top: L.gy - L.r * 1.75, width: L.r * 3.2, height: L.r * 3.2, borderRadius: "50%", cursor: disabled && uiStage < 3 ? "default" : "pointer", WebkitTapHighlightColor: "transparent" }}
      />
      {/* heading */}
      <div ref={topRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ ...center(-235.5), font: `600 ${fz(19, 14)}px/1.15 ${font}`, letterSpacing: "-0.2px", color: textColor, whiteSpace: "nowrap", textAlign: "center" }}>{title}</div>
        <div style={{ ...center(-200.5), width: Math.min(352 * s, L.w - 28), textAlign: "center" }}>
          <div ref={bodyRef} style={{ font: `400 ${fz(15.5)}px/1.17 ${font}`, color: mutedColor, letterSpacing: "-0.1px" }}>{body}</div>
          <div ref={bodyRevRef} aria-hidden={uiStage < 3} style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", font: `400 ${fz(15.5)}px/1.17 ${font}`, color: mutedColor, letterSpacing: "-0.1px", opacity: 0 }}>{revealedBody}</div>
        </div>
        <div style={{ ...center(-148), display: "flex", alignItems: "center", gap: 6 * s, height: 25 * s, padding: `0 ${10 * s}px`, borderRadius: 999, background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.09)", whiteSpace: "nowrap" }}>
          <WaveIcon color={textColor} size={fz(11, 9)} />
          <span style={{ font: `600 ${fz(13)}px/1 ${font}`, color: textColor }}>{badge} <span style={{ color: accent }}>{badgeValue}</span></span>
        </div>
      </div>
      {/* tap prompt */}
      <div ref={hintRef} aria-hidden="true" style={{ ...center(116), font: `700 ${fz(12.5)}px/1 ${font}`, letterSpacing: "0.04em", whiteSpace: "nowrap", pointerEvents: "none", opacity: 0, visibility: "hidden" }}>
        <span style={{ color: textColor }}>{hint}</span> <span style={{ color: accent }}>{hintAccent}</span>
      </div>
      {/* unlock */}
      <div ref={unlockRef} style={{ ...center(L.gapB), width: btnW, height: btnH }}>
        <div ref={ringRef} aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", borderRadius: 999, border: "1px solid rgba(255,255,255,0.16)", pointerEvents: "none" }} />
        <div ref={ring2Ref} aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", borderRadius: 999, border: "1px solid rgba(255,255,255,0.1)", pointerEvents: "none" }} />
        <button type="button" className={`${uid}-b`} style={btnStyle} disabled={disabled} tabIndex={uiStage === 0 ? 0 : -1} aria-hidden={uiStage !== 0} onClick={onUnlock}>
          <LockIcon color={textColor} size={fz(14, 11)} />
          <span>{unlockLabel}</span>
        </button>
      </div>
      {/* revealed footer */}
      <div ref={doneRef} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, visibility: "hidden" }}>
        <div style={{ ...center(L.gapB - 78), display: "flex", alignItems: "center", gap: 7 * s, whiteSpace: "nowrap", font: `500 ${fz(15.5, 12)}px/1 ${font}`, color: textColor }}>
          <CheckIcon color={textColor} ink={background} size={fz(14, 11)} />
          <span>{unlockedText}</span>
        </div>
        <div style={{ ...center(L.gapB - 52), whiteSpace: "nowrap", font: `400 ${fz(11)}px/1 ${font}`, color: mutedColor }}>{unlockedNote}</div>
        <div style={{ ...center(L.gapB), width: btnW, height: btnH, pointerEvents: uiStage >= 3 ? "auto" : "none" }}>
          <button type="button" className={`${uid}-b`} style={btnStyle} tabIndex={uiStage >= 3 ? 0 : -1} aria-hidden={uiStage < 3} onClick={() => onApply && onApply()}>
            <span>{applyLabel}</span>
          </button>
        </div>
      </div>
      <div aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {uiStage === 0 ? "" : uiStage < 3 ? `Stone cracked. ${stepsLeft} more ${stepsLeft === 1 ? "tap" : "taps"}.` : `${title} revealed. ${unlockedText}.`}
      </div>
    </div>
  );
});

export default GeodeReveal;
