"use client";

// Pattern Cards by Louis Studios.
// 250 animated React components at https://studios.lou15.com/agents?ref=21st-code

import * as React from "react"

/** The six patterns the card can show, in their default order. */
export type PatternCardsPattern = "lens" | "hatch" | "pivot" | "gaze" | "drape" | "stacks"

export interface PatternCardsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Which patterns the refresh button steps through, in order. Defaults to all six: "lens", "hatch", "pivot", "gaze", "drape", "stacks". */
  patterns?: PatternCardsPattern[]
  /** Title shown under each pattern, keyed by pattern. Anything left out falls back to the built-in name (Lens, Hatch, Pivot, Gaze, Drape, Stacks). */
  titles?: Partial<Record<PatternCardsPattern, string>>
  /** Word printed before the counter in the second line, as in "Pattern · 3 / 6". */
  label?: string
  /** Pattern shown first when the card is uncontrolled, as a 0-based position in `patterns`. 2 opens on the third pattern. */
  defaultIndex?: number
  /** Controlled pattern position (0-based). Pair it with `onIndexChange`. */
  index?: number
  /** Called with the next position when the refresh button is pressed. */
  onIndexChange?: (index: number) => void
  /** Paper colour of the pattern panel. Any CSS colour. */
  color?: string
  /** Ink colour of the lines, dots and bars. Any CSS colour. */
  ink?: string
  /** Card surface colour. Any CSS colour. */
  surface?: string
  /** Title text colour. Any CSS colour. */
  textColor?: string
  /** Colour of the counter line under the title. Any CSS colour. */
  mutedColor?: string
  /** Fill of the refresh button. Any CSS colour. */
  buttonColor?: string
  /** Colour of the hairline card border and the refresh button outline. Any CSS colour. */
  borderColor?: string
  /** Backdrop painted behind the card across the whole box. Transparent by default. */
  background?: string
  /** Font stack for the title and counter. */
  font?: string
  /** Grid density as a multiple of the original. 1 is the original count (25 x 18 tiles, 27 x 19 eyes, 27 bars). */
  density?: number
  /** Strength of the pointer reaction, 0 to 1. 0 leaves every pattern at rest. */
  strength?: number
  /** How long the pattern trails the pointer, in milliseconds. 0 follows it exactly. */
  lag?: number
  /** Widest the card grows, in pixels. It shrinks to fit smaller boxes. */
  maxWidth?: number
  /** Controlled pointer for scripted demos: a position in the pattern panel from 0 to 1 on each axis, or null for no pointer. Leave undefined to use the real pointer, touch and keyboard. */
  pointer?: { x: number; y: number } | null
  /** Turns pointer, touch and keyboard reactions on or off. The refresh button always works. */
  interactive?: boolean
}

const NAMES: Record<PatternCardsPattern, string> = {
  lens: "Lens",
  hatch: "Hatch",
  pivot: "Pivot",
  gaze: "Gaze",
  drape: "Drape",
  stacks: "Stacks",
}
const ALL: PatternCardsPattern[] = ["lens", "hatch", "pivot", "gaze", "drape", "stacks"]
const TEX_ID: Record<PatternCardsPattern, number> = { lens: 0, hatch: 1, pivot: 2, gaze: 3, drape: 4, stacks: 5 }

// Layout measured from the original at its own scale: the card is 780 units wide and 645 tall,
// the pattern panel sits 11 units in and is 758 x 534 units. Everything scales with the card.
const CARD_W = 780
const CARD_H = 645
const INSET = 11
const PANEL_W = 758
const PANEL_H = 534
const HOVER_MS = 100 // the reaction eases in and out with this time constant
const FADE_MS = 240 // pattern cross-fade on refresh
const FADE_DELAY = 35 // the panel starts fading just after the title
const LABEL_OUT = 85 // title fades out...
const LABEL_SWAP = 165 // ...swaps here...
const LABEL_IN = 170 // ...and fades back in

// ---------------------------------------------------------------------------------------------
// Shader: every pattern is evaluated per pixel in panel units (758 x 534), y pointing down.
// ---------------------------------------------------------------------------------------------
const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uScale;
uniform vec2 uP;
uniform float uK;
uniform float uA;
uniform float uB;
uniform float uMix;
uniform float uDen;
uniform vec3 uCol;
uniform vec3 uInk;

float cov(float sd){ return clamp(0.5 - sd * uScale, 0.0, 1.0); }

// Lens: a fine square grid that magnifies around the pointer.
vec2 warpL(vec2 q){
  vec2 d = q - uP;
  float g = exp(-dot(d, d) / (125.0 * 125.0));
  return uP + d * (1.0 - 0.42 * uK * g);
}
vec2 lens(vec2 q){
  float cols = max(4.0, floor(726.0 / 23.0 * uDen + 0.5));
  float pitch = 726.0 / cols;
  float rows = floor(502.0 / pitch);
  vec2 o = vec2(16.0, 267.0 - 0.5 * rows * pitch);
  vec2 w = warpL(q);
  float s = length(warpL(q + vec2(1.0 / uScale, 0.0)) - w) * uScale;
  vec2 f = abs(fract((w - o) / pitch + 0.5) - 0.5) * pitch;
  float sd = min(f.x, f.y) / max(s, 0.3) - 0.8;
  vec2 bd = abs(q - vec2(379.0, 267.0)) - vec2(363.0 + 0.8, 0.5 * rows * pitch + 0.8);
  sd = max(sd, max(bd.x, bd.y));
  return vec2(cov(sd), 0.0);
}

// Hatch: diagonal hatching that thickens near the pointer.
vec2 hatch(vec2 q){
  float pitch = 17.0 / uDen;
  float w = (q.x + q.y) * 0.70710678;
  float d = length(q - uP);
  float width = 1.8 + 13.0 * uK * exp(-d * d / (120.0 * 120.0));
  float sd = abs(fract(w / pitch + 0.5) - 0.5) * pitch - 0.5 * min(width, pitch);
  vec2 bd = abs(q - vec2(379.0, 267.0)) - vec2(363.0, 251.0);
  sd = max(sd, max(bd.x, bd.y));
  return vec2(cov(sd), 0.0);
}

// Pivot: every tile holds a band through its centre that turns to face the pointer. Bands that
// point along a tile axis open up to the full tile, diagonal ones close to a hairline. At rest
// the bands stand upright and close to thin vertical strokes.
vec2 pivot(vec2 q){
  float cols = max(4.0, floor(25.0 * uDen + 0.5));
  float rows = max(3.0, floor(18.0 * uDen + 0.5));
  vec2 g0 = vec2(17.25, 18.0);
  vec2 cell = vec2(723.5, 498.0) / vec2(cols, rows);
  vec2 gp = (q - g0) / cell;
  if (gp.x < 0.0 || gp.y < 0.0 || gp.x >= cols || gp.y >= rows) return vec2(0.0);
  vec2 uv = fract(gp) - 0.5;
  vec2 X = g0 + (floor(gp) + 0.5) * cell;
  vec2 V = uP - X;
  float tt = atan(V.y, V.x + 1e-6);
  float dl = tt - 1.5707963;
  dl -= 3.1415927 * floor(dl / 3.1415927 + 0.5);
  float th = 1.5707963 + uK * dl;
  vec2 Dn = vec2(cos(th), sin(th)) / cell;
  vec2 ad = abs(Dn);
  float M = max(ad.x, ad.y);
  float mn = min(ad.x, ad.y);
  float ct = M / max(sqrt(M * M + mn * mn), 1e-6);
  // the band opens by how squarely the tile faces the pointer, scaled by the hover amount
  vec2 at = abs(V / cell);
  float Mt = max(at.x, at.y);
  float mt = min(at.x, at.y);
  float c2 = (Mt * Mt - mt * mt) / max(Mt * Mt + mt * mt, 1e-6);
  float w0 = 0.128 / max(ct, 0.7);
  float a = clamp(w0 + uK * c2 * c2 * c2 * (1.0 - w0), 0.0, 1.0);
  float sdBand;
  if (ad.x >= ad.y) {
    float m = Dn.y / Dn.x;
    float sl = m * cell.y / cell.x;
    sdBand = (abs(uv.y - m * uv.x) - 0.5 * a) * cell.y / sqrt(1.0 + sl * sl);
  } else {
    float n = Dn.x / Dn.y;
    float sl = n * cell.x / cell.y;
    sdBand = (abs(uv.x - n * uv.y) - 0.5 * a) * cell.x / sqrt(1.0 + sl * sl);
  }
  float sd = sdBand;
  vec2 bd = (abs(uv) - 0.5) * cell + 0.45;
  sd = max(sd, max(bd.x, bd.y));
  return vec2(cov(sd), 0.0);
}

// Gaze: a field of soft eyes whose pupils look at the pointer and widen as it comes close.
vec2 gaze(vec2 q){
  float p = 27.04 / uDen;
  float cols = max(4.0, floor(27.0 * uDen + 0.5));
  float rows = max(3.0, floor(19.0 * uDen + 0.5));
  vec2 o = (vec2(758.0, 534.0) - vec2(cols, rows) * p) * 0.5;
  vec2 gp = (q - o) / p;
  if (gp.x < 0.0 || gp.y < 0.0 || gp.x >= cols || gp.y >= rows) return vec2(0.0);
  vec2 c = (floor(gp) + 0.5) * p + o;
  vec2 d = uP - c;
  float dpx = length(d);
  float dc = dpx / 27.04;
  float F = pow(max(0.0, 1.0 - smoothstep(0.0, 11.86, dc)), 1.71);
  float r = (0.0703 + 0.3842 * F * uK) * p;
  float G = (1.0 - smoothstep(13.2, 17.85, dc)) * uK;
  float off = min(min(0.319 * p * G, max(0.0, 0.415 * p - r)), dpx);
  vec2 pc = c + (dpx > 1e-4 ? d / dpx * off : vec2(0.0));
  float pupil = cov(length(q - pc) - r);
  float eye = 1.0 - smoothstep(0.315 * p, 0.536 * p, length(q - c));
  return vec2(pupil, eye);
}

// Drape: upright bars whose seams split open into long lenses around the pointer.
vec2 drape(vec2 q){
  vec2 bd = abs(q - vec2(379.0, 266.0)) - vec2(363.0, 251.0);
  float sdRect = max(bd.x, bd.y);
  if (sdRect > 1.0) return vec2(0.0);
  float cols = max(3.0, floor(27.0 * uDen + 0.5));
  float pitch = 726.0 / cols;
  float i = floor((q.x - 16.0) / pitch + 0.5);
  float bx = 16.0 + i * pitch;
  vec2 dv = vec2(bx, q.y) - uP;
  float g = uK * exp(-pow(dot(dv, dv) / (142.0 * 142.0), 1.12));
  float outer = (i < 0.5 || i > cols - 0.5) ? 1.0 : 0.0;
  float W = (0.08 + 0.89 * g) * (1.0 - outer);
  float halfW = 0.5 * min(W, 1.0) * pitch;
  float sd = max(halfW - abs(q.x - bx), sdRect);
  return vec2(cov(sd), 0.0);
}

// Stacks: rows of short cylinders seen from the front and above. Near the pointer they rise.
vec2 stacks(vec2 q){
  float pc = 23.69 / uDen;
  float pr = 34.2 / uDen;
  float rx = 0.54 * pc;
  float ry = 0.27 * pc;
  float lw = 0.45;
  float i = floor((q.x - 8.0) / pc + 0.5);
  float xc = 8.0 + i * pc;
  float dx = q.x - xc;
  float ex = clamp(dx / rx, -1.0, 1.0);
  float eh = ry * sqrt(1.0 - ex * ex);
  float j0 = floor((q.y - 8.2) / pr);
  float ink = 0.0;
  for (int s = 0; s < 6; s++) {
    float j = j0 + 4.0 - float(s);
    float y0 = 8.2 + j * pr;
    vec2 dv = vec2(xc, y0) - uP;
    float h = 40.0 * uK * exp(-dot(dv, dv) / (118.0 * 118.0));
    float yt = y0 - h;
    if (q.y >= yt - eh - 1.0) {
      float e = length(vec2(dx / rx, (q.y - yt) / ry));
      float sdTop = (e - 1.0) * ry;
      float sdEdge = (0.5 * pc - abs(dx)) - lw;
      float sdBody = q.y >= yt ? sdEdge : 1e3;
      ink = cov(min(sdTop, sdBody));
      if (q.y >= yt - eh - 0.5 / uScale) break;
    }
  }
  return vec2(ink, 0.0);
}

vec2 tex(float id, vec2 q){
  if (id < 0.5) return lens(q);
  if (id < 1.5) return hatch(q);
  if (id < 2.5) return pivot(q);
  if (id < 3.5) return gaze(q);
  if (id < 4.5) return drape(q);
  return stacks(q);
}

vec3 shade(vec2 t){
  vec3 eyeCol = mix(uCol, uInk, 0.09);
  return mix(mix(uCol, eyeCol, t.y), uInk, t.x);
}

void main(){
  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec3 c = shade(tex(uA, q));
  if (uMix > 0.0) c = mix(c, shade(tex(uB, q)), uMix);
  gl_FragColor = vec4(c, 1.0);
}
`

function parseColor(c: string, fallback: [number, number, number]): [number, number, number] {
  if (typeof document === "undefined") return fallback
  const cv = document.createElement("canvas")
  cv.width = cv.height = 1
  const x = cv.getContext("2d", { willReadFrequently: true })
  if (!x) return fallback
  x.fillStyle = "rgb(1, 2, 3)" // ls:keep
  x.fillStyle = c
  x.fillRect(0, 0, 1, 1)
  const d = x.getImageData(0, 0, 1, 1).data
  return [d[0] / 255, d[1] / 255, d[2] / 255]
}

const easeOut = (t: number) => 1 - (1 - t) * (1 - t)

interface Renderer {
  draw(s: DrawState): void
  dispose(): void
}
interface DrawState {
  w: number
  h: number
  dpr: number
  p: [number, number]
  k: number
  a: number
  b: number
  mix: number
  density: number
  col: [number, number, number]
  ink: [number, number, number]
}

function makeGL(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s))
      return null
    }
    return s
  }
  const vs = sh(gl.VERTEX_SHADER, VERT)
  const fs = sh(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const U = {
    res: u("uRes"), scale: u("uScale"), p: u("uP"), k: u("uK"), a: u("uA"), b: u("uB"),
    mix: u("uMix"), den: u("uDen"), col: u("uCol"), ink: u("uInk"),
  }
  return {
    draw(s) {
      const W = Math.max(1, Math.round(s.w * s.dpr))
      const H = Math.max(1, Math.round(s.h * s.dpr))
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      gl.viewport(0, 0, W, H)
      gl.uniform2f(U.res, W, H)
      gl.uniform1f(U.scale, W / PANEL_W)
      gl.uniform2f(U.p, s.p[0], s.p[1])
      gl.uniform1f(U.k, s.k)
      gl.uniform1f(U.a, s.a)
      gl.uniform1f(U.b, s.b)
      gl.uniform1f(U.mix, s.mix)
      gl.uniform1f(U.den, s.density)
      gl.uniform3f(U.col, s.col[0], s.col[1], s.col[2])
      gl.uniform3f(U.ink, s.ink[0], s.ink[1], s.ink[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      // Give the GPU context back only once the canvas has really left the page. An effect that
      // runs again on the same canvas (React StrictMode, a changed prop) must find it alive.
      setTimeout(() => {
        if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext()
      }, 0)
    },
  }
}

// Canvas 2D fallback: the same patterns drawn tile by tile, sampled at each tile centre.
function make2D(canvas: HTMLCanvasElement): Renderer | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  const css = (c: [number, number, number], a = 1) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
  const paint = (s: DrawState, id: number, alpha: number) => {
    const { p, k, density: den } = s
    ctx.globalAlpha = alpha
    ctx.fillStyle = css(s.col)
    ctx.fillRect(0, 0, PANEL_W, PANEL_H)
    ctx.fillStyle = css(s.ink)
    ctx.strokeStyle = css(s.ink)
    if (id === 2) {
      const cols = Math.max(4, Math.round(25 * den)), rows = Math.max(3, Math.round(18 * den))
      const cw = 723.5 / cols, ch = 498 / rows
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = 17.25 + (c + 0.5) * cw, y = 18 + (r + 0.5) * ch
        const dx = k * (p[0] - x) / cw, dy = (k * (p[1] - y) + (1 - k) * 500) / ch
        const M = Math.max(Math.abs(dx), Math.abs(dy)), m = Math.min(Math.abs(dx), Math.abs(dy))
        const c2 = (M * M - m * m) / Math.max(M * M + m * m, 1e-6)
        const a = Math.max(0.12, k * c2 * c2)
        ctx.save()
        ctx.beginPath()
        ctx.rect(x - cw / 2 + 0.45, y - ch / 2 + 0.45, cw - 0.9, ch - 0.9)
        ctx.clip()
        ctx.translate(x, y)
        ctx.transform(cw, 0, 0, ch, 0, 0)
        if (Math.abs(dx) >= Math.abs(dy)) ctx.transform(1, dy / dx, 0, 1, 0, 0)
        else ctx.transform(1, 0, dx / dy, 1, 0, 0)
        ctx.fillRect(Math.abs(dx) >= Math.abs(dy) ? -1 : -a / 2, Math.abs(dx) >= Math.abs(dy) ? -a / 2 : -1, Math.abs(dx) >= Math.abs(dy) ? 2 : a, Math.abs(dx) >= Math.abs(dy) ? a : 2)
        ctx.restore()
      }
    } else if (id === 3) {
      const pp = 27.04 / den
      const cols = Math.max(4, Math.round(27 * den)), rows = Math.max(3, Math.round(19 * den))
      const ox = (PANEL_W - cols * pp) / 2, oy = (PANEL_H - rows * pp) / 2
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = ox + (c + 0.5) * pp, y = oy + (r + 0.5) * pp
        ctx.fillStyle = css([s.col[0] * 0.91 + s.ink[0] * 0.09, s.col[1] * 0.91 + s.ink[1] * 0.09, s.col[2] * 0.91 + s.ink[2] * 0.09])
        ctx.beginPath(); ctx.arc(x, y, 0.42 * pp, 0, 7); ctx.fill()
        const ddx = p[0] - x, ddy = p[1] - y, dpx = Math.hypot(ddx, ddy), dc = dpx / 27.04
        const t = Math.min(1, dc / 11.86), F = Math.pow(1 - t * t * (3 - 2 * t), 1.71)
        const rr = (0.0703 + 0.3842 * F * k) * pp
        const g0 = Math.min(1, Math.max(0, (dc - 13.2) / 4.65)), G = (1 - g0 * g0 * (3 - 2 * g0)) * k
        const off = Math.min(0.319 * pp * G, Math.max(0, 0.415 * pp - rr), dpx)
        ctx.fillStyle = css(s.ink)
        ctx.beginPath(); ctx.arc(x + (dpx ? ddx / dpx * off : 0), y + (dpx ? ddy / dpx * off : 0), rr, 0, 7); ctx.fill()
      }
    } else if (id === 4) {
      const cols = Math.max(3, Math.round(27 * den)), pitch = 726 / cols
      ctx.fillRect(16, 15, 726, 502)
      ctx.fillStyle = css(s.col)
      for (let i = 1; i < cols; i++) {
        const bx = 16 + i * pitch
        ctx.beginPath()
        for (let y = 15; y <= 517; y += 6) {
          const g = k * Math.exp(-((bx - p[0]) ** 2 + (y - p[1]) ** 2) / (138 * 138))
          ctx.lineTo(bx - 0.5 * Math.min(1, 0.08 + 0.89 * g) * pitch, y)
        }
        for (let y = 517; y >= 15; y -= 6) {
          const g = k * Math.exp(-((bx - p[0]) ** 2 + (y - p[1]) ** 2) / (138 * 138))
          ctx.lineTo(bx + 0.5 * Math.min(1, 0.08 + 0.89 * g) * pitch, y)
        }
        ctx.fill()
      }
    } else if (id === 5) {
      const pc = 23.69 / den, pr = 34.2 / den
      for (let j = -1; j * pr < PANEL_H + pr; j++) for (let i = 0; i * pc < PANEL_W + pc; i++) {
        const xc = 8 + i * pc, y0 = 8.2 + j * pr
        const h = 26 * k * Math.exp(-((xc - p[0]) ** 2 + (y0 - p[1]) ** 2) / (105 * 105))
        const yt = y0 - h
        ctx.fillStyle = css(s.col)
        ctx.fillRect(xc - pc / 2, yt, pc, PANEL_H)
        ctx.fillStyle = css(s.ink)
        ctx.fillRect(xc - pc / 2, yt, 0.8, PANEL_H)
        ctx.fillRect(xc + pc / 2 - 0.8, yt, 0.8, PANEL_H)
        ctx.beginPath(); ctx.ellipse(xc, yt, pc / 2, 0.24 * pc, 0, 0, 7); ctx.fill()
      }
    } else if (id === 1) {
      const pitch = 17 / den
      ctx.save(); ctx.beginPath(); ctx.rect(16, 16, 726, 502); ctx.clip()
      ctx.lineWidth = 1.8
      for (let w = -PANEL_H; w < PANEL_W + PANEL_H; w += pitch) {
        ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w - PANEL_H, PANEL_H); ctx.stroke()
      }
      ctx.restore()
    } else {
      const pitch = 23 / den
      ctx.save(); ctx.beginPath(); ctx.rect(16, 16, 726, 502); ctx.clip()
      ctx.lineWidth = 1.6
      const warp = (x: number, y: number): [number, number] => {
        const dx = x - p[0], dy = y - p[1], g = Math.exp(-(dx * dx + dy * dy) / (125 * 125)), f = 1 / (1 - 0.42 * k * g)
        return [p[0] + dx * f, p[1] + dy * f]
      }
      for (let x = 0; x <= PANEL_W; x += pitch) { ctx.beginPath(); for (let y = 0; y <= PANEL_H; y += 8) ctx.lineTo(...warp(x, y)); ctx.stroke() }
      for (let y = 0; y <= PANEL_H; y += pitch) { ctx.beginPath(); for (let x = 0; x <= PANEL_W; x += 8) ctx.lineTo(...warp(x, y)); ctx.stroke() }
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }
  return {
    draw(s) {
      const W = Math.max(1, Math.round(s.w * s.dpr)), H = Math.max(1, Math.round(s.h * s.dpr))
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      ctx.setTransform(W / PANEL_W, 0, 0, H / PANEL_H, 0, 0)
      paint(s, s.a, 1)
      if (s.mix > 0) paint(s, s.b, s.mix)
    },
    dispose() {},
  }
}

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function RefreshIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: "block" }}>
      <path d="M20.2 12.1a8.1 8.1 0 1 1-2.6-6" stroke={color} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <path d="M19.4 3.4v4.4H15" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function PatternCards({
  patterns = ALL,
  titles,
  label = "Pattern",
  defaultIndex = 2,
  index,
  onIndexChange,
  color = "#F2D112",
  ink = "#262103",
  surface = "#FFFFFF",
  textColor = "#111111",
  mutedColor = "#76767B",
  buttonColor = "#ECECEC",
  borderColor = "#E3E3E6",
  background = "transparent",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  density = 1,
  strength = 1,
  lag = 40,
  maxWidth = 520,
  pointer,
  interactive = true,
  className,
  style,
  ...rest
}: PatternCardsProps) {
  const list = patterns.length ? patterns : ALL
  const n = list.length
  const [inner, setInner] = React.useState(() => ((defaultIndex % n) + n) % n)
  const current = index !== undefined ? ((index % n) + n) % n : inner
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const cls = `lspc${uid}`

  const rootRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [box, setBox] = React.useState({ w: 0, h: 0 })

  // ---- animation state (refs so the loop never re-renders React) ----
  const st = React.useRef({
    p: [379, 267] as [number, number],
    pt: [379, 267] as [number, number],
    inside: false,
    k: 0,
    a: TEX_ID[list[current]],
    b: TEX_ID[list[current]],
    fadeStart: -1,
    labelStart: -1,
    labelTarget: current,
    labelSwapped: true,
    last: 0,
    raf: 0,
    visible: true,
    reduced: false,
  })
  const opts = React.useRef({ density, strength, lag, col: [0, 0, 0] as [number, number, number], ink: [0, 0, 0] as [number, number, number], w: 0, h: 0 })
  opts.current.density = Math.max(0.3, Math.min(3, density))
  opts.current.strength = Math.max(0, Math.min(1, strength))
  opts.current.lag = Math.max(0, lag)
  React.useMemo(() => {
    opts.current.col = parseColor(color, [0.949, 0.82, 0.071])
    opts.current.ink = parseColor(ink, [0.149, 0.129, 0.012])
  }, [color, ink])

  const rendererRef = React.useRef<Renderer | null>(null)
  const labelRef = React.useRef<HTMLDivElement>(null)
  const [labelIdx, setLabelIdx] = React.useState(current)
  const swapLabel = React.useRef<(i: number) => void>(() => {})
  swapLabel.current = (i: number) => setLabelIdx(i)
  const kick = React.useRef<() => void>(() => {})

  // ---- size ----
  useIsoLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ---- layout in px ----
  const pad = 16
  const availW = Math.max(200, (box.w || 360) - pad * 2)
  const availH = Math.max(200, (box.h || 360) - pad * 2)
  let cardW = Math.min(maxWidth, availW, (availH * CARD_W) / CARD_H)
  cardW = Math.max(160, cardW)
  const u = cardW / CARD_W
  const titleSize = Math.max(12, 22 * u)
  const subSize = Math.max(11, 20 * u)
  const btn = Math.max(32, 56 * u)
  const sideInset = Math.max(9, 23 * u)
  const btnInset = Math.max(8, 21.5 * u)
  const footerH = Math.max(100 * u, btn + btnInset * 2, titleSize * 1.25 + subSize * 1.3 + 14)
  const panelW = cardW - 2 * INSET * u
  const panelH = (panelW * PANEL_H) / PANEL_W
  opts.current.w = panelW
  opts.current.h = panelH
  const radius = 24 * u
  const panelRadius = 13 * u

  // ---- renderer + loop ----
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const r = makeGL(canvas) ?? make2D(canvas)
    rendererRef.current = r
    const s = st.current
    const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
    s.reduced = !!mq?.matches
    const onMq = () => { s.reduced = !!mq?.matches; kick.current() }
    mq?.addEventListener?.("change", onMq)

    const frame = (now: number) => {
      s.raf = 0
      const o = opts.current
      const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 1 / 60
      s.last = now
      const target = s.inside ? 1 : 0
      if (s.reduced) s.k = target
      else {
        // exponential ease plus a small constant pull so the tail settles cleanly
        const gap = target - s.k
        s.k += gap * (1 - Math.exp(-dt / (HOVER_MS / 1000))) + Math.sign(gap) * Math.min(Math.abs(gap), dt * 0.8)
        if (Math.abs(target - s.k) < 0.0005 || Math.sign(target - s.k) !== Math.sign(gap)) s.k = target
      }
      const lagS = o.lag / 1000
      const f = s.reduced || lagS <= 0 ? 1 : 1 - Math.exp(-dt / lagS)
      s.p[0] += (s.pt[0] - s.p[0]) * f
      s.p[1] += (s.pt[1] - s.p[1]) * f
      let mix = 0
      if (s.fadeStart >= 0) {
        const t = s.reduced ? 1 : (now - s.fadeStart - FADE_DELAY) / FADE_MS
        if (t >= 1) { s.a = s.b; s.fadeStart = -1 } else mix = easeOut(Math.max(0, t))
      }
      if (s.labelStart >= 0) {
        const t = s.reduced ? 1e4 : now - s.labelStart
        if (t >= LABEL_SWAP && !s.labelSwapped) { s.labelSwapped = true; swapLabel.current(s.labelTarget) }
        let op = 1
        if (t < LABEL_OUT) op = 1 - t / LABEL_OUT
        else if (t < LABEL_SWAP) op = 0
        else if (t < LABEL_SWAP + LABEL_IN) { const x = (t - LABEL_SWAP) / LABEL_IN; op = 1 - (1 - x) * (1 - x) }
        else s.labelStart = -1
        if (labelRef.current) labelRef.current.style.opacity = String(op)
      }
      if (r && o.w > 0) {
        r.draw({
          w: o.w, h: o.h, dpr: Math.min(2.5, window.devicePixelRatio || 1),
          p: s.p, k: s.k * o.strength, a: s.a, b: s.b, mix, density: o.density, col: o.col, ink: o.ink,
        })
      }
      const moving = Math.abs(s.pt[0] - s.p[0]) + Math.abs(s.pt[1] - s.p[1]) > 0.05
      if (s.visible && (s.k !== target || moving || s.fadeStart >= 0 || s.labelStart >= 0)) s.raf = requestAnimationFrame(frame)
      else s.last = 0
    }
    kick.current = () => {
      if (!s.raf && s.visible) s.raf = requestAnimationFrame(frame)
    }
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => {
      s.visible = es[0]?.isIntersecting !== false && !document.hidden
      if (s.visible) kick.current()
    }) : null
    io?.observe(canvas)
    const onVis = () => { s.visible = !document.hidden; if (s.visible) kick.current() }
    document.addEventListener("visibilitychange", onVis)
    kick.current()
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf)
      s.raf = 0
      io?.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      mq?.removeEventListener?.("change", onMq)
      r?.dispose()
      rendererRef.current = null
    }
  }, [])

  // redraw on any visual change
  React.useEffect(() => { kick.current() }, [panelW, density, strength, color, ink])

  // ---- pattern switching ----
  const shown = React.useRef(current)
  React.useEffect(() => {
    if (shown.current === current) return
    shown.current = current
    const s = st.current
    const id = TEX_ID[list[current]]
    if (s.fadeStart >= 0) s.a = s.b
    s.b = id
    s.fadeStart = performance.now()
    // the label fades out, swaps and fades back in, driven by the same frame loop
    s.labelStart = s.fadeStart
    s.labelTarget = current
    s.labelSwapped = false
    kick.current()
  }, [current, list])

  const next = () => {
    const ni = (current + 1) % n
    if (index === undefined) setInner(ni)
    onIndexChange?.(ni)
  }

  // ---- pointer, touch, keyboard ----
  const controlled = pointer !== undefined
  React.useEffect(() => {
    if (!controlled) return
    const s = st.current
    if (pointer) {
      const x = pointer.x * PANEL_W, y = pointer.y * PANEL_H
      if (!s.inside && s.k < 0.02) { s.p = [x, y] }
      s.pt = [x, y]
      s.inside = true
    } else s.inside = false
    kick.current()
  }, [controlled, pointer?.x, pointer?.y, pointer === null])

  const toPanel = (e: { clientX: number; clientY: number }) => {
    const el = panelRef.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * PANEL_W, y: ((e.clientY - r.top) / r.height) * PANEL_H, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }
  }
  const live = interactive && !controlled
  const touching = React.useRef(false)
  const lastTouch = React.useRef(-1e9)
  const onMove = (e: React.PointerEvent) => {
    if (!live) return
    if (e.pointerType !== "mouse" && e.type === "pointerdown") touching.current = true
    // browsers replay a tap as mouse events; ignore those so a lifted finger lets the pattern rest
    if (e.pointerType === "mouse" && e.timeStamp - lastTouch.current < 900) return
    if (e.pointerType !== "mouse" && !touching.current) return
    const q = toPanel(e)
    if (!q) return
    const s = st.current
    if (q.inside) {
      if (!s.inside && s.k < 0.02) s.p = [q.x, q.y]
      s.pt = [q.x, q.y]
      s.inside = true
    } else s.inside = false
    kick.current()
  }
  // a touch or pen lift can land outside the card, so listen for it on the window
  React.useEffect(() => {
    if (!live) return
    const end = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !touching.current) return
      touching.current = false
      lastTouch.current = e.timeStamp
      st.current.inside = false
      kick.current()
    }
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    return () => {
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
  }, [live])
  const onLeave = () => {
    if (!live) return
    st.current.inside = false
    kick.current()
  }
  const keyStep = (dx: number, dy: number) => {
    const s = st.current
    s.pt = [Math.max(0, Math.min(PANEL_W, s.pt[0] + dx)), Math.max(0, Math.min(PANEL_H, s.pt[1] + dy))]
    s.inside = true
    kick.current()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (!live) return
    const step = e.shiftKey ? 90 : 30
    if (e.key === "ArrowLeft") keyStep(-step, 0)
    else if (e.key === "ArrowRight") keyStep(step, 0)
    else if (e.key === "ArrowUp") keyStep(0, -step)
    else if (e.key === "ArrowDown") keyStep(0, step)
    else if (e.key === "Escape") { st.current.inside = false; kick.current(); return }
    else return
    e.preventDefault()
  }
  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!live) return
    // only keyboard focus plays the reaction; a tap or click focus leaves it to the pointer
    let kb = true
    try { kb = e.currentTarget.matches(":focus-visible") } catch { kb = true }
    if (!kb) return
    const s = st.current
    if (!s.inside) { s.p = [PANEL_W * 0.5, PANEL_H * 0.5]; s.pt = [PANEL_W * 0.5, PANEL_H * 0.5] }
    s.inside = true
    kick.current()
  }
  const onBlur = () => { if (!live) return; st.current.inside = false; kick.current() }

  const li = Math.min(labelIdx, n - 1)
  const title = (titles && titles[list[li]]) || NAMES[list[li]]
  const counter = `${label} · ${li + 1} / ${n}`

  return (
    <div
      ref={rootRef}
      className={className ? `${cls} ${className}` : cls}
      style={{
        position: "relative", width: "100%", height: "100%", minHeight: 360, display: "flex",
        alignItems: "center", justifyContent: "center", background, boxSizing: "border-box", ...style,
      }}
      {...rest}
    >
      <style>{`
.${cls} .lspc-panel:focus-visible{outline:none;box-shadow:0 0 0 ${Math.max(2, 3 * u)}px ${surface}, 0 0 0 ${Math.max(4, 6 * u)}px ${ink};}
.${cls} .lspc-btn{transition:background-color .15s ease, transform .12s ease;box-shadow:inset 0 1px 0 ${surface};}
.${cls} .lspc-btn:hover{filter:brightness(0.97);}
.${cls} .lspc-btn:active{transform:scale(0.96);}
.${cls} .lspc-btn:focus-visible{outline:none;box-shadow:inset 0 1px 0 ${surface}, 0 0 0 2px ${surface}, 0 0 0 4px ${ink};}
@media (prefers-reduced-motion: reduce){.${cls} .lspc-btn{transition:none !important;}}
`}</style>
      <div
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={(e) => { if (e.pointerType === "mouse" && e.timeStamp - lastTouch.current >= 900) onLeave() }}
        style={{
          position: "relative", width: cardW, height: cardW * (CARD_H - 100) / CARD_W + footerH, flex: "none",
          background: surface, borderRadius: radius, boxSizing: "border-box",
          boxShadow: `0 0 0 1px ${borderColor}, 0 1px 2px rgba(0, 0, 0, 0.06), 0 6px 16px rgba(0, 0, 0, 0.035)`,
        }}
      >
        <div
          ref={panelRef}
          className="lspc-panel"
          role="group"
          aria-roledescription="pattern"
          aria-label={`${title} pattern. It follows the pointer; focus it and use the arrow keys to steer it.`}
          tabIndex={interactive && !controlled ? 0 : -1}
          onKeyDown={onKey}
          onFocus={onFocus}
          onBlur={onBlur}
          style={{
            position: "absolute", left: INSET * u, top: INSET * u, width: panelW, height: panelH,
            borderRadius: panelRadius, overflow: "hidden", background: color, touchAction: interactive ? "pan-y" : "auto",
            cursor: interactive && !controlled ? "default" : undefined, outline: "none",
          }}
        >
          <canvas ref={canvasRef} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }} />
        </div>
        <div
          style={{
            position: "absolute", left: 0, right: 0, bottom: 0, height: footerH,
            fontFamily: font, WebkitFontSmoothing: "antialiased",
          }}
        >
          <div
            ref={labelRef}
            className="lspc-label"
            aria-live="polite"
            style={{
              position: "absolute", left: sideInset, right: btn + btnInset + 10, top: "50%",
              transform: `translateY(${-0.31 * titleSize - 0.86 * titleSize}px)`,
            }}
          >
            <div style={{ color: textColor, fontSize: titleSize, lineHeight: `${titleSize}px`, height: titleSize, fontWeight: 500, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {title}
            </div>
            <div style={{ color: mutedColor, fontSize: subSize, lineHeight: `${subSize}px`, height: subSize, marginTop: 0.11 * titleSize + 0.215 * subSize, fontWeight: 400, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
              {counter}
            </div>
          </div>
          <button
            type="button"
            className="lspc-btn"
            aria-label="Next pattern"
            onClick={next}
            style={{
              position: "absolute", right: btnInset, top: `calc(50% - ${btn / 2}px)`, width: btn, height: btn,
              display: "flex", alignItems: "center", justifyContent: "center", padding: 0, margin: 0,
              borderRadius: 11.5 * u + 2, border: `1px solid ${borderColor}`,
              background: buttonColor, cursor: "pointer", boxSizing: "border-box",
            }}
          >
            <RefreshIcon size={Math.max(16, 23 * u)} color={textColor} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatternCards
