// Light Runner v2 - a head-and-tail of light that travels along any SVG path,
// with optional "bulbs" that merge into the stroke like fibre-optic tips and
// flare as the runner passes.
// Theme-aware: the route uses the theme's muted-foreground and the light uses
// primary, read through semantic Tailwind utilities and re-read when the theme
// changes. On dark surfaces the runner glows (white-hot core, additive halo);
// on light surfaces it is drawn as ink, so it stays visible on white.
// WebGL fragment shader, retina-crisp, transparent background, no dependencies.
// Author: haim repael azoulay
// Copyright (c) 2026 haim repael azoulay. Released under the MIT License.

"use client"

import { useEffect, useRef } from "react"

type RGBA = { r: number; g: number; b: number; a: number }

export type LightRunnerProps = {
  className?: string
  /**
   * SVG path `d` string. Coordinates are interpreted in `viewBox` units and
   * scaled to the element ("contain"). Default: a gentle S-curve.
   */
  path?: string
  /** Width/height of the coordinate system `path` is drawn in. */
  viewBox?: { width: number; height: number }
  /** Positions of bulbs along the path, 0-1. */
  bulbs?: number[]
  /** Bulb radius in CSS px. */
  bulbRadius?: number
  /** Route stroke width in CSS px. */
  strokeWidth?: number
  /** 0-1 opacity of the resting route. */
  baseOpacity?: number
  /** Runners per lap (1-4), evenly spaced. */
  runners?: number
  /** Laps per second. */
  speed?: number
  /** 1 = forward along the path, -1 = backward. */
  direction?: 1 | -1
  /** Diameter of the bright head, CSS px. */
  headLength?: number
  /** Trailing tail length, px along the path. */
  tailLength?: number
  /** 0-1 brightness of the tail. */
  tailBrightness?: number
  /** 0-1, how soft the lateral falloff around the tail is. */
  trailSoftness?: number
  /** 0-1, how white-hot the head core gets (dark surfaces only). */
  hotCore?: number
  /** Halo radius around the head, CSS px. */
  glowRadius?: number
  /** 0-2 halo strength. */
  glowStrength?: number
  intensity?: number
  playback?: boolean
  /** When `playback` is false, 0-1 position of the (first) runner. */
  progress?: number
  /**
   * "dark" glows, "light" draws the runner as ink so it reads on a bright
   * background. "auto" (default) follows the theme's background color.
   */
  surface?: "auto" | "light" | "dark"
  /** Resting route, any CSS color. Default: the theme's muted-foreground. */
  baseColor?: string
  /** Head and tail, any CSS color. Default: the theme's primary. */
  lightColor?: string
  /** Halo around the head, any CSS color. Default: same as lightColor. */
  glowColor?: string
  /** Bulbs / tips, any CSS color. Default: same as lightColor. */
  bulbColor?: string
}

type ColorProp = "baseColor" | "lightColor" | "glowColor" | "bulbColor"

const MAX_POINTS = 96
const MAX_BULBS = 12

const DEFAULT_PATH = "M 24 110 C 140 110, 170 40, 290 40 S 440 110, 560 110 S 700 40, 776 40"

const DEFAULTS = {
  path: DEFAULT_PATH,
  viewBox: { width: 800, height: 150 },
  bulbs: [0, 0.5, 1],
  bulbRadius: 6,
  strokeWidth: 3,
  baseOpacity: 0.55,
  runners: 1,
  speed: 0.25,
  direction: 1,
  headLength: 8,
  tailLength: 120,
  tailBrightness: 0.7,
  trailSoftness: 0.7,
  hotCore: 0.7,
  glowRadius: 14,
  glowStrength: 1,
  intensity: 1,
  playback: true,
  progress: 0.35,
  surface: "auto",
} satisfies Required<Omit<LightRunnerProps, "className" | ColorProp>>

const VERT = `
attribute vec2 a_pos;
attribute vec2 a_uv;
varying vec2 v_uv;
void main() { v_uv = a_uv; gl_Position = vec4(a_pos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
#define N ${MAX_POINTS}
#define NB ${MAX_BULBS}
uniform sampler2D u_path;      // path samples, 16-bit x in rg, y in ba (normalised to u_res)
uniform int u_count;           // samples used
uniform float u_length;        // total path length in CSS px
uniform vec2 u_res;            // canvas size, CSS px
uniform float u_px;            // one device pixel in CSS px (1/dpr)
uniform vec4 u_route;          // halfStrokeWidth, baseOpacity, bulbRadius, bulbCount
uniform vec4 u_run;            // head t (0-1), runners, headLength, tailLength
uniform vec4 u_look;           // trailSoftness, hotCore, intensity, direction
uniform vec4 u_glow;           // glowRadius(px), glowStrength, tailBrightness, emissive (1 dark surface, 0 light)
uniform vec4 u_base;
uniform vec4 u_light;
uniform vec4 u_glowc;
uniform vec4 u_bulbc;
uniform vec3 u_bulbs[NB];      // x,y in CSS px, z = fraction along the path
varying vec2 v_uv;

vec2 samplePt(int i) {
  vec4 c = texture2D(u_path, vec2((float(i) + 0.5) / float(N), 0.5));
  return vec2(c.r * 256.0 + c.g, c.b * 256.0 + c.a) / 257.0 * u_res;
}

// polynomial smooth-min: merges the bulbs into the stroke like a glowing fibre tip
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.0001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 p = v_uv * u_res;
  float hw = u_route.x;
  float px = u_px;
  float emit = u_glow.w;
  // a halo is light on a dark surface; on a light one it is pigment, so it is kept fainter
  float haloK = mix(0.3, 1.0, emit);

  // --- distance to the polyline and the along-path fraction at the closest point
  float best = 1e9;
  float bestT = 0.0;
  vec2 a = samplePt(0);
  for (int i = 1; i < N; i++) {
    if (i >= u_count) break;
    vec2 b = samplePt(i);
    vec2 ab = b - a;
    float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
    float d = length(p - a - ab * h);
    if (d < best) { best = d; bestT = (float(i - 1) + h) / float(u_count - 1); }
    a = b;
  }

  // --- merged silhouette: stroke + bulbs via smooth-min (fibre tips, not dots on a line)
  float dStroke = best - hw;
  float nb = u_route.w;
  float r = u_route.z;
  for (int j = 0; j < NB; j++) {
    if (float(j) >= nb) break;
    dStroke = smin(dStroke, length(p - u_bulbs[j].xy) - r, r * 1.1);
  }
  float stroke = 1.0 - smoothstep(-px, px, dStroke);
  float outside = max(dStroke, 0.0);

  // --- runners: a comet - round bright head in front, a tail that tapers behind it
  float runners = max(u_run.y, 1.0);
  float tailLen = max(u_run.w, 1.0);
  float soft = u_look.x;
  float dir = u_look.w;
  float glowR = max(u_glow.x, 1.0);
  float glowS = u_glow.y;
  float tailB = u_glow.z;
  float headR = max(max(u_run.z, 1.0) * 0.5, hw * 1.3);
  float tail = 0.0;
  float head = 0.0;
  float halo = 0.0;
  for (int k = 0; k < 4; k++) {
    if (float(k) >= runners) break;
    float ht = fract(u_run.x + float(k) / runners);
    float dt = fract((ht - bestT) * dir);
    float sd = dt < 0.5 ? dt * u_length : -(1.0 - dt) * u_length;   // + behind the head
    float u = clamp(sd, 0.0, tailLen) / tailLen;                     // 0 at head .. 1 at tail end
    // tail radius tapers from the head radius to a small round end
    float rT = mix(headR, max(hw * 0.6, 0.8), u);
    float dTail = max(best - rT, 0.0);
    float inTail = step(0.0, sd) * step(sd, tailLen);
    float sg = 1.5 + soft * 4.0 * mix(0.4, 1.0, emit);   // ink stays crisper than light
    tail = max(tail, inTail * exp(-dTail * dTail / (2.0 * sg * sg)) * pow(1.0 - u, 1.4));
    // round head: disc centred on the head position
    float dHead = length(vec2(sd, best));
    head = max(head, 1.0 - smoothstep(headR - px, headR + px, dHead));
    // halo around the head and (fainter) along the tail
    float dHalo = max(dHead - headR, 0.0);
    float hGlow = exp(-dHalo * dHalo / (2.0 * glowR * glowR));
    float tGlow = inTail * exp(-dTail * dTail / (2.0 * glowR * glowR)) * pow(1.0 - u, 2.0) * 0.8;
    halo = max(halo, max(hGlow, tGlow));
  }

  vec3 base = u_base.rgb * u_base.a;
  vec3 light = u_light.rgb * u_light.a;
  vec3 glowc = u_glowc.rgb * u_glowc.a;
  vec3 bulbc = u_bulbc.rgb * u_bulbc.a;

  float sgRest = hw * 3.0 + 2.0;
  float restHalo = exp(-outside * outside / (2.0 * sgRest * sgRest)) * (1.0 - stroke) * 0.22 * emit;
  float haloA = halo * glowS * 0.55 * haloK;
  vec3 col = base * (stroke + restHalo) * u_route.y;
  col = mix(col, light, tail * tailB);
  col += glowc * haloA;
  col = mix(col, mix(light, vec3(1.0), u_look.y * emit), head);

  float alpha = max(stroke, restHalo) * u_route.y;
  alpha = max(alpha, tail * tailB);
  alpha = max(alpha, haloA);
  alpha = max(alpha, head);

  // --- bulbs: glass tips that flare as a runner passes
  for (int j = 0; j < NB; j++) {
    if (float(j) >= nb) break;
    float bt = u_bulbs[j].z;
    vec2 bp = u_bulbs[j].xy;
    float bd = length(p - bp);
    float body = (1.0 - smoothstep(r * 0.55, r * 1.25, bd)) * stroke;
    float flare = 0.0;
    for (int k = 0; k < 4; k++) {
      if (float(k) >= runners) break;
      float ht = fract(u_run.x + float(k) / runners);
      float dt = fract((ht - bt) * dir);
      flare = max(flare, exp(-dt * u_length / (tailLen * 1.5)));
    }
    // end tips stay lit like a fibre end; mid-route bulbs are bulges that light up on a pass
    float tipness = 1.0 - smoothstep(0.02, 0.12, min(bt, 1.0 - bt));
    float lit = max(tipness, flare);
    float halo2 = exp(-max(bd - r, 0.0) / (r * 2.2 + 3.0)) * (0.55 * tipness + flare) * haloK;
    vec2 nrm = (p - bp) / max(bd, 0.0001);
    float rimLight = pow(clamp(dot(nrm, normalize(vec2(-0.5, -0.8))), 0.0, 1.0), 2.0)
      * (1.0 - smoothstep(r * 0.7, r * 1.05, bd)) * smoothstep(r * 0.35, r * 0.95, bd);
    vec3 tip = mix(mix(base, bulbc, 0.6), mix(bulbc, vec3(1.0), 0.7 * emit), 0.15 + 0.85 * lit);
    col = mix(col, tip, body);
    col += vec3(1.0) * rimLight * (0.25 + 0.75 * lit) * stroke * emit;
    col += mix(bulbc, vec3(1.0), 0.25 * emit) * halo2 * 0.9;
    alpha = max(alpha, body);
    alpha = max(alpha, halo2 * 0.75);
  }

  col = clamp(col * u_look.z, 0.0, 1.0);
  alpha = clamp(alpha * min(u_look.z, 1.0), 0.0, 1.0);
  gl_FragColor = vec4(col / max(alpha, 0.0001), alpha);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) throw new Error("Unable to create shader")
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(s)
    gl.deleteShader(s)
    throw new Error(info || "Shader compile failed")
  }
  return s
}

function createProgram(gl: WebGLRenderingContext) {
  const prog = gl.createProgram()
  if (!prog) throw new Error("Unable to create program")
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog)
    gl.deleteProgram(prog)
    throw new Error(info || "Program link failed")
  }
  return prog
}

/** Sample an SVG path into evenly spaced points (in viewBox units). */
function samplePath(d: string, count: number): { pts: Array<[number, number]>; length: number } {
  const svgNS = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(svgNS, "svg")
  const el = document.createElementNS(svgNS, "path")
  el.setAttribute("d", d)
  svg.appendChild(el)
  svg.setAttribute("width", "0")
  svg.setAttribute("height", "0")
  svg.style.position = "absolute"
  svg.style.opacity = "0"
  svg.style.pointerEvents = "none"
  document.body.appendChild(svg)
  const length = el.getTotalLength()
  const pts: Array<[number, number]> = []
  for (let i = 0; i < count; i++) {
    const pt = el.getPointAtLength((length * i) / (count - 1))
    pts.push([pt.x, pt.y])
  }
  document.body.removeChild(svg)
  return { pts, length }
}

/** Turns a computed CSS color (rgb, oklch, color(), ...) into 0-1 RGBA for the shader. */
function createColorParser() {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (ctx) ctx.canvas.width = ctx.canvas.height = 1
  return (computed: string): RGBA => {
    if (!ctx) return { r: 0.5, g: 0.5, b: 0.5, a: 1 }
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = computed
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
    return { r: r / 255, g: g / 255, b: b / 255, a: a / 255 }
  }
}

/** Calls back when the theme may have changed (class / data-theme toggle, OS scheme). */
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  const options = { attributes: true, attributeFilter: ["class", "style", "data-theme"] }
  observer.observe(document.documentElement, options)
  observer.observe(document.body, options)
  const scheme = window.matchMedia("(prefers-color-scheme: dark)")
  scheme.addEventListener("change", onChange)
  return () => {
    observer.disconnect()
    scheme.removeEventListener("change", onChange)
  }
}

const luminance = (c: RGBA) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b

export default function LightRunner(props: LightRunnerProps) {
  const { className } = props
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tokensRef = useRef<HTMLSpanElement>(null)
  const settings = { ...DEFAULTS, ...props }
  const ref = useRef(settings)
  ref.current = settings

  useEffect(() => {
    const canvas = canvasRef.current
    const tokens = tokensRef.current
    if (!canvas || !tokens) return
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    })
    if (!gl) return

    const program = createProgram(gl)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 0, 1, 1, -1, 1, 1, -1, 1, 0, 0, -1, 1, 0, 0, 1, -1, 1, 1, 1, 1, 1, 0]),
      gl.STATIC_DRAW
    )
    const aPos = gl.getAttribLocation(program, "a_pos")
    const aUv = gl.getAttribLocation(program, "a_uv")
    const U = (n: string) => gl.getUniformLocation(program, n)
    const uPath = U("u_path"), uCount = U("u_count"), uLength = U("u_length"), uRes = U("u_res"), uPx = U("u_px")
    const uRoute = U("u_route"), uRun = U("u_run"), uLook = U("u_look"), uGlow = U("u_glow")
    const uBase = U("u_base"), uLight = U("u_light"), uGlowC = U("u_glowc"), uBulbC = U("u_bulbc")
    const uBulbs = U("u_bulbs[0]")

    gl.useProgram(program)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(aUv)
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(uPath, 0)

    // --- colors: the theme is read from hidden elements that carry semantic
    // utilities, so it works with any theme and any token format
    const parseColor = createColorParser()
    const [backgroundEl, mutedEl, primaryEl, customEl] = Array.from(tokens.children) as HTMLElement[]
    const themeColor = (el: HTMLElement) => parseColor(getComputedStyle(el).color)
    const customColor = (value: string | undefined, fallback: RGBA) => {
      if (!value) return fallback
      customEl.style.color = ""
      customEl.style.color = value
      return customEl.style.color ? themeColor(customEl) : fallback
    }
    let themeDirty = true
    let colorsKey = ""
    let emissive = 1
    let cBase = themeColor(mutedEl)
    let cLight = cBase, cGlow = cBase, cBulb = cBase
    const resolveColors = () => {
      const s = ref.current
      const key = [s.surface, s.baseColor, s.lightColor, s.glowColor, s.bulbColor].join("|")
      if (!themeDirty && key === colorsKey) return
      themeDirty = false
      colorsKey = key
      const lightSurface = luminance(themeColor(backgroundEl)) > 0.5
      emissive = s.surface === "auto" ? (lightSurface ? 0 : 1) : s.surface === "dark" ? 1 : 0
      cBase = customColor(s.baseColor, themeColor(mutedEl))
      cLight = customColor(s.lightColor, themeColor(primaryEl))
      cGlow = customColor(s.glowColor, cLight)
      cBulb = customColor(s.bulbColor, cLight)
    }
    const unwatchTheme = watchTheme(() => { themeDirty = true })

    // --- path: sampled once per `path`, re-fitted when the element or viewBox changes
    let cssW = 1, cssH = 1, dpr = 1
    let pathKey = ""
    let fitKey = ""
    let sampled: { pts: Array<[number, number]>; length: number } | null = null
    let pathLengthPx = 1
    let fit = { scale: 1, ox: 0, oy: 0 }
    const data = new Uint8Array(MAX_POINTS * 4)

    const uploadPath = () => {
      const s = ref.current
      if (s.path !== pathKey || !sampled) {
        sampled = samplePath(s.path, MAX_POINTS)
        pathKey = s.path
      }
      // contain-fit the viewBox into the canvas
      const vb = s.viewBox
      const scale = Math.min(cssW / vb.width, cssH / vb.height)
      const ox = (cssW - vb.width * scale) * 0.5
      const oy = (cssH - vb.height * scale) * 0.5
      pathLengthPx = sampled.length * scale
      fit = { scale, ox, oy }
      for (let i = 0; i < MAX_POINTS; i++) {
        const [x, y] = sampled.pts[Math.min(i, sampled.pts.length - 1)]
        const nx = Math.max(0, Math.min(1, (ox + x * scale) / cssW))
        const ny = Math.max(0, Math.min(1, (oy + y * scale) / cssH))
        const xi = Math.round(nx * 65535), yi = Math.round(ny * 65535)
        data[i * 4] = xi >> 8; data[i * 4 + 1] = xi & 255
        data[i * 4 + 2] = yi >> 8; data[i * 4 + 3] = yi & 255
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAX_POINTS, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3)
      cssW = Math.max(1, canvas.clientWidth)
      cssH = Math.max(1, canvas.clientHeight)
      const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr)
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const started = performance.now()
    const bulbArr = new Float32Array(MAX_BULBS * 3)
    let raf = 0
    let visible = true

    const frame = (now: number) => {
      raf = 0
      resize()
      const s = ref.current
      const key = `${s.path}|${s.viewBox.width}|${s.viewBox.height}|${cssW}|${cssH}`
      if (key !== fitKey) { fitKey = key; uploadPath() }
      resolveColors()

      const animate = s.playback && !reducedMotion.matches
      const t = animate ? ((now - started) * 0.001 * s.speed) % 1 : Math.max(0, Math.min(1, s.progress))
      const nb = Math.min(s.bulbs.length, MAX_BULBS)
      for (let i = 0; i < MAX_BULBS; i++) {
        const bt = i < nb ? Math.max(0, Math.min(1, s.bulbs[i])) : 0
        const fi = bt * (MAX_POINTS - 1), i0 = Math.min(MAX_POINTS - 2, Math.floor(fi)), fr = fi - i0
        const a = sampled!.pts[i0], b = sampled!.pts[i0 + 1]
        bulbArr[i * 3] = fit.ox + (a[0] + (b[0] - a[0]) * fr) * fit.scale
        bulbArr[i * 3 + 1] = fit.oy + (a[1] + (b[1] - a[1]) * fr) * fit.scale
        bulbArr[i * 3 + 2] = bt
      }
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1i(uCount, MAX_POINTS)
      gl.uniform1f(uLength, pathLengthPx)
      gl.uniform2f(uRes, cssW, cssH)
      gl.uniform1f(uPx, 1 / dpr)
      gl.uniform4f(uRoute, s.strokeWidth * 0.5, s.baseOpacity, s.bulbRadius, nb)
      gl.uniform4f(uRun, t, Math.min(4, Math.max(1, Math.round(s.runners))), s.headLength, s.tailLength)
      gl.uniform4f(uLook, s.trailSoftness, s.hotCore, s.intensity, s.direction)
      gl.uniform4f(uGlow, s.glowRadius, s.glowStrength, s.tailBrightness, emissive)
      gl.uniform4f(uBase, cBase.r, cBase.g, cBase.b, cBase.a)
      gl.uniform4f(uLight, cLight.r, cLight.g, cLight.b, cLight.a)
      gl.uniform4f(uGlowC, cGlow.r, cGlow.g, cGlow.b, cGlow.a)
      gl.uniform4f(uBulbC, cBulb.r, cBulb.g, cBulb.b, cBulb.a)
      gl.uniform3fv(uBulbs, bulbArr)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      if (visible) raf = requestAnimationFrame(frame)
    }

    // only render while the element is on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(canvas)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      unwatchTheme()
      gl.deleteTexture(tex)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <div className={["h-full w-full", className].filter(Boolean).join(" ")} aria-hidden>
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
      {/* The shader reads the theme through these hidden elements. The last one resolves color props. */}
      <span ref={tokensRef} hidden>
        <span className="text-background" />
        <span className="text-muted-foreground" />
        <span className="text-primary" />
        <span />
      </span>
    </div>
  )
}
