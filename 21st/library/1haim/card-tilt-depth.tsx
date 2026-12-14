// Card Tilt Depth v3 - a wrapper that gives any card real depth: pointer-driven
// 3D tilt with a resting pose, a physical thickness (extruded body), a bevelled
// face, a shadow that slides opposite the lean, and a WebGL material layer
// (glossy or brushed-metallic) lit from one light you place by angle.
// Theme-aware: the face is bg-card / text-card-foreground by default, and the
// edge, highlight and shading colors are derived from it. On a dark face the
// light is added as highlights; on a light face (which cannot get brighter
// than paper) the face is shaded where the light misses it, so the same card
// works in light and dark themes.
// Hover, keyboard focus and press states: a one-shot glare sweep, a lift toward
// the viewer, and a press that pushes the card back down.
// Retina-crisp, renders only while something moves, no dependencies.
// Author: haim repael azoulay
// Copyright (c) 2026 haim repael azoulay. Released under the MIT License.

"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

type RGBA = { r: number; g: number; b: number; a: number }

export type CardTiltDepthProps = {
  children?: ReactNode
  /** Size the card here, e.g. "h-[200px] w-[320px]". */
  className?: string
  style?: CSSProperties
  /** Corner radius of the card, px. */
  radius?: number
  /**
   * Optional face artwork: an image or SVG URL drawn under `children`, filling
   * the card. Use the card's ratio, or faceFit="cover" and let it crop.
   */
  faceSrc?: string
  faceFit?: "cover" | "contain"
  /**
   * Classes for the face: its background and text color. Default:
   * "bg-card text-card-foreground". Any pair works, e.g.
   * "bg-primary text-primary-foreground".
   */
  faceClassName?: string
  /**
   * How the material is lit. "dark" adds highlights, "light" shades the face
   * where the light misses it. "auto" (default) reads the face color; set it
   * yourself when the face is covered by artwork.
   */
  surface?: "auto" | "light" | "dark"

  // --- body
  /** Thickness of the card body in px (0 = flat). */
  thickness?: number
  /** Color of the extruded edge, any CSS color. Default: derived from the face. */
  edgeColor?: string
  /** Bevel on the face rim, px (0 = none). Lit by the light, shaded on the far side. */
  bevel?: number

  // --- light & material
  /** Where the light sits, degrees clockwise from the top (0 = above, 90 = right). */
  lightAngle?: number
  /** 0-2. How much light the material reflects. */
  lightAmount?: number
  /** Highlight color on dark faces, any CSS color. Default: the face's text color. */
  lightColor?: string
  /** "glossy" = tight clear highlight, "metallic" = broad brushed anisotropic sheen. */
  material?: "glossy" | "metallic"
  /** 0-1. Glossy: tighter / sharper highlight. Metallic: more brushing + wider sheen. */
  materialStrength?: number

  // --- tilt
  /** Max tilt in degrees when the pointer reaches an edge. */
  tilt?: number
  /** 0.2-2. How fast the pointer drives the tilt toward its maximum (1 = at the edge). */
  tiltSensitivity?: number
  /** Resting tilt (deg) when the pointer leaves: x = around X axis, y = around Y axis. */
  restTiltX?: number
  restTiltY?: number
  /** CSS perspective, px. Lower = more dramatic. */
  perspective?: number
  /** Card scale while hovered. */
  hoverScale?: number
  /** Seconds for the tilt to ease toward the pointer / rest pose. */
  smoothing?: number

  // --- shadow
  /** Shadow travel distance (px) at full tilt. */
  shadowDistance?: number
  shadowBlur?: number
  shadowOpacity?: number

  // --- interactions
  /** Master switch for all pointer interactions (tilt, glare, lift). */
  interactions?: boolean
  /** Run a glare sweep once across the card when the pointer enters. */
  hoverGlare?: boolean
  /** Sweep duration, 200-2000 ms. */
  glareSpeed?: number
  /** 0.05-0.6. Width of the glare band (fraction of the card diagonal). */
  glareWidth?: number
  /** 0-2 brightness of the glare sweep. */
  glareIntensity?: number
  /** "single" = one band, "double" = main band + a thinner trailing band. */
  glarePasses?: "single" | "double"
  /** Glare color on dark faces, any CSS color. Default: the face's text color. */
  glareColor?: string
  /** Bring the card toward the viewer while hovered. */
  hoverLift?: boolean
  /** 5-100 px of lift. */
  liftDistance?: number
}

const DEFAULTS = {
  radius: 18,
  faceFit: "cover",
  surface: "auto",
  thickness: 6,
  bevel: 3,
  lightAngle: -35,
  lightAmount: 0.8,
  material: "glossy",
  materialStrength: 0.5,
  tilt: 10,
  tiltSensitivity: 1,
  restTiltX: 3.5,
  restTiltY: -4.5,
  perspective: 900,
  hoverScale: 1.02,
  smoothing: 0.18,
  shadowDistance: 24,
  shadowBlur: 36,
  shadowOpacity: 0.4,
  interactions: true,
  hoverGlare: true,
  glareSpeed: 900,
  glareWidth: 0.16,
  glareIntensity: 0.9,
  glarePasses: "double",
  hoverLift: true,
  liftDistance: 24,
  faceClassName: "bg-card text-card-foreground",
} satisfies CardTiltDepthProps

const VERT = `
attribute vec2 a_pos;
attribute vec2 a_uv;
varying vec2 v_uv;
void main() { v_uv = a_uv; gl_Position = vec4(a_pos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 u_res;      // CSS px
uniform float u_px;      // one device pixel in CSS px
uniform float u_radius;  // corner radius, CSS px
uniform vec2 u_tilt;     // normalised tilt (-1..1): x = around X axis, y = around Y axis
uniform vec4 u_light;    // angle(rad), amount, bevel(px), material (0 glossy, 1 metallic)
uniform vec4 u_mat;      // materialStrength, glareProgress (-1 idle), glareWidth, glareIntensity
uniform float u_passes;  // 1 or 2
uniform float u_tone;    // 1 = dark face (light is added), 0 = light face (shade where it misses)
uniform vec4 u_lcol;     // light color
uniform vec4 u_gcol;     // glare color
uniform vec3 u_ink;      // the face's text color: what a light face is shaded with
varying vec2 v_uv;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
float gaussian(float x, float w) { return exp(-0.5 * x * x / max(w * w, 0.0001)); }
float hash(float n) { return fract(sin(n) * 43758.5453); }

void main() {
  vec2 hs = u_res * 0.5;
  vec2 p = (v_uv - 0.5) * u_res;
  float r = clamp(u_radius, 0.0, min(hs.x, hs.y));
  float d = sdRoundBox(p, hs, r);
  float inside = 1.0 - smoothstep(-u_px, u_px, d);
  float edge = max(-d, 0.0);
  vec2 q = p / max(hs, vec2(1.0));          // -1..1 card space
  vec2 tl = clamp(u_tilt, vec2(-1.0), vec2(1.0));

  // one light, placed by angle (0 = above, clockwise). Tilting toward the pointer
  // slides the reflection along the light axis the way a real card does.
  float ang = u_light.x;
  vec2 L = vec2(sin(ang), -cos(ang));                 // card centre -> light
  vec2 Lt = normalize(L + vec2(-tl.y, tl.x) * 0.35);  // light seen from the tilted face
  float along = dot(q, Lt);
  float across = dot(q, vec2(-Lt.y, Lt.x));
  float bandPos = -0.1 + dot(vec2(tl.y, -tl.x), L) * 0.7;

  float metallic = u_light.w;
  float ms = clamp(u_mat.x, 0.0, 1.0);
  // glossy: tight, clear highlight + thin secondary reflection
  float wG = mix(0.22, 0.09, ms);
  float glossy = pow(gaussian(along - bandPos, wG), 1.0 + ms) + gaussian(along - bandPos - 0.3, 0.06) * 0.45;
  // metallic: broad anisotropic sheen with brushed streaks across the light axis
  float wM = mix(0.35, 0.65, ms);
  float streak = 0.0;
  for (int i = 0; i < 3; i++) {
    float f = 90.0 + float(i) * 70.0;
    streak += sin(across * f + hash(float(i) * 7.3) * 6.28 + along * 9.0) * (0.5 - float(i) * 0.12);
  }
  streak = 0.5 + 0.5 * streak / 1.2;
  // irregular brushing: random brightness per hairline so it never reads as stripes
  float hair = hash(floor(across * 160.0 + along * 2.0)) * 0.6 + hash(floor(across * 47.0)) * 0.4;
  streak = mix(streak, streak * (0.55 + 0.9 * hair), 0.7);
  float broad = gaussian(along - bandPos, wM);
  float metal = broad * mix(0.75, 0.35 + 0.65 * streak, ms) * 0.9 + gaussian(along - bandPos, wM * 0.3) * 0.3;
  float spec = mix(glossy, metal, metallic) * (0.65 + 0.35 * clamp(length(tl), 0.0, 1.0));

  // rim light + bevel from the same light
  vec2 e = vec2(0.75, 0.0);
  vec2 n = normalize(vec2(
    sdRoundBox(p + e.xy, hs, r) - sdRoundBox(p - e.xy, hs, r),
    sdRoundBox(p + e.yx, hs, r) - sdRoundBox(p - e.yx, hs, r)) + 0.00001);
  float lit = dot(n, Lt);
  float facing = 0.45 + 0.55 * clamp(lit, 0.0, 1.0);
  float rim = exp(-edge / 1.8) * facing;
  float rimSoft = exp(-edge / 7.0) * facing * 0.25;
  float bevelPx = u_light.z;
  float bev = (1.0 - smoothstep(0.0, max(bevelPx, 0.001), edge)) * step(0.5, bevelPx);
  float bevShape = bev * sin(bev * 1.5708);       // rounded bevel profile
  float bevHi = bevShape * clamp(lit, 0.0, 1.0) * 0.9;
  float bevLo = bevShape * clamp(-lit, 0.0, 1.0) * 0.55;

  // soft fill toward the light so the face reads as a lit plane
  float toLight = clamp(0.5 + 0.5 * dot(q, Lt), 0.0, 1.0);
  float amount = u_light.y;

  // one-shot hover glare: a diagonal band sweeping once across the card
  float gp = u_mat.y;
  vec2 gdir = normalize(vec2(1.0, 0.6));
  float gc = dot(q, gdir);
  float pos = mix(-1.6, 1.6, gp);
  float gw = max(u_mat.z, 0.02);
  float glare = gaussian(gc - pos, gw);
  if (u_passes > 1.5) glare += gaussian(gc - pos + gw * 2.2, gw * 0.45) * 0.6;
  glare *= step(0.0, gp) * step(gp, 1.0) * u_mat.w * (0.7 + 0.3 * sin(gp * 3.14159));

  // dark face: the light is added on top (premultiplied; alpha without color = shade)
  float hi = (spec * 0.36 + rim * 0.8 + rimSoft + toLight * 0.06 + bevHi) * amount;
  vec3 colD = u_lcol.rgb * hi * u_lcol.a + u_gcol.rgb * glare * u_gcol.a;
  float aD = clamp(hi * u_lcol.a + glare * u_gcol.a + bevLo * amount, 0.0, 1.0);
  colD = min(colD, vec3(aD));

  // light face: it cannot get brighter than paper, so it is shaded where the
  // light misses it. The highlight and the glare are the parts left untouched.
  float reach = clamp(spec * 0.8 + glare * u_gcol.a, 0.0, 1.0);
  float rimShade = exp(-edge / 1.6) * clamp(0.35 - lit * 0.65, 0.0, 1.0) * 0.3;
  float aL = (mix(0.07, 0.17, metallic) * (1.0 - reach) + (1.0 - toLight) * 0.05 + rimShade + bevLo) * amount;

  aL = clamp(aL, 0.0, 1.0);

  gl_FragColor = mix(vec4(u_ink * aL, aL), vec4(colD, aD), u_tone) * inside;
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

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

export default function CardTiltDepth(props: CardTiltDepthProps) {
  const { children, className, style } = props
  const settings = { ...DEFAULTS, ...props }
  const ref = useRef(settings)
  ref.current = settings
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const probeRef = useRef<HTMLSpanElement>(null)
  const refreshRef = useRef<() => void>(() => {})

  useEffect(() => {
    const root = rootRef.current, card = cardRef.current, face = faceRef.current
    const shadow = shadowRef.current, canvas = canvasRef.current, probe = probeRef.current
    if (!root || !card || !face || !shadow || !canvas || !probe) return
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true })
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
    const uRes = U("u_res"), uPx = U("u_px"), uRadius = U("u_radius"), uTilt = U("u_tilt")
    const uLight = U("u_light"), uMat = U("u_mat"), uPasses = U("u_passes"), uTone = U("u_tone")
    const uLcol = U("u_lcol"), uGcol = U("u_gcol"), uInk = U("u_ink")
    gl.useProgram(program)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(aUv)
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // --- colors: read from the rendered face, so theme tokens and overrides both work
    const parseColor = createColorParser()
    const customColor = (value: string | undefined, fallback: RGBA) => {
      if (!value) return fallback
      probe.style.color = ""
      probe.style.color = value
      return probe.style.color ? parseColor(getComputedStyle(probe).color) : fallback
    }
    let tone = 1
    let ink = parseColor(getComputedStyle(face).color)
    let lightColor = ink
    let glareColor = ink
    const resolveColors = () => {
      const s = ref.current
      const faceStyle = getComputedStyle(face)
      const faceColor = parseColor(faceStyle.backgroundColor)
      // the face's own text color is what lights a dark face and shades a light one
      ink = parseColor(faceStyle.color)
      const lightFace = 0.2126 * faceColor.r + 0.7152 * faceColor.g + 0.0722 * faceColor.b > 0.55
      tone = s.surface === "auto" ? (lightFace ? 0 : 1) : s.surface === "dark" ? 1 : 0
      lightColor = customColor(s.lightColor, ink)
      glareColor = customColor(s.glareColor, ink)
      // the edge is the face material seen from the side: a step toward the text color
      const ch = (v: number, to: number) => Math.round((v + (to - v) * 0.12) * 255)
      card.style.setProperty(
        "--ctd-edge",
        s.edgeColor || `rgb(${ch(faceColor.r, ink.r)} ${ch(faceColor.g, ink.g)} ${ch(faceColor.b, ink.b)})`
      )
    }

    let cssW = 1, cssH = 1, dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3)
      cssW = Math.max(1, canvas.clientWidth)
      cssH = Math.max(1, canvas.clientHeight)
      const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr)
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    // target / current tilt in normalised units (-1..1)
    let tx = 0, ty = 0, cx = 0, cy = 0, hover = 0, chover = 0, press = 0, cpress = 0
    let aimX = 0, aimY = 0                  // tilt the pointer asks for, normalised
    let pointerIn = false, focused = false
    let glareStart = -1
    let raf = 0
    let last = performance.now()
    let colorsDirty = true
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const interactive = () => ref.current.interactions && !reducedMotion.matches

    // where the card should be: following the pointer, facing a keyboard user, or at rest
    const aim = () => {
      const s = ref.current
      hover = interactive() && (pointerIn || focused) ? 1 : 0
      if (hover && pointerIn) { tx = aimX; ty = aimY }
      else if (hover) { tx = 0; ty = 0 }
      else {
        tx = s.restTiltX / Math.max(s.tilt, 0.001)
        ty = s.restTiltY / Math.max(s.tilt, 0.001)
      }
    }
    aim()
    cx = tx
    cy = ty

    const frame = (now: number) => {
      raf = 0
      const s = ref.current
      const dt = Math.min(0.05, (now - last) * 0.001)
      last = now
      if (colorsDirty) { colorsDirty = false; resolveColors() }
      aim()
      const k = 1 - Math.exp(-dt / Math.max(0.016, s.smoothing))
      cx += (tx - cx) * k
      cy += (ty - cy) * k
      chover += (hover - chover) * k
      cpress += (press * hover - cpress) * (1 - Math.exp(-dt / 0.06))

      // a press pushes the lifted card most of the way back down
      const raised = chover * (1 - 0.7 * cpress)
      const rx = cx * s.tilt, ry = cy * s.tilt
      const scale = 1 + (s.hoverScale - 1) * raised
      const lift = s.hoverLift ? clamp(s.liftDistance, 5, 100) * raised : 0
      card.style.transform = `perspective(${s.perspective}px) translateZ(${lift.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${scale.toFixed(4)})`
      // body slices step away from the viewer: opposite to the lean, plus a little downward weight
      card.style.setProperty("--ctd-ex", `${(-clamp(cy, -1, 1) * 0.9).toFixed(3)}px`)
      card.style.setProperty("--ctd-ey", `${(clamp(cx, -1, 1) * 0.9 + 0.35).toFixed(3)}px`)
      // shadow slides opposite to where the card leans toward the viewer, and spreads with the lift
      const sx = -cy * s.shadowDistance, sy = cx * s.shadowDistance
      const spread = 1 + 0.5 * chover + lift / 60
      shadow.style.transform = `translate(${(sx * spread).toFixed(2)}px, ${(sy * spread + 10 + s.thickness + lift * 0.4).toFixed(2)}px) scale(${(0.96 + 0.02 * chover).toFixed(4)})`
      shadow.style.filter = `blur(${(s.shadowBlur * (0.85 + 0.3 * chover + lift / 80)).toFixed(1)}px)`
      shadow.style.opacity = String(s.shadowOpacity * (0.85 + 0.25 * chover))

      let gp = -1
      if (glareStart >= 0) {
        gp = (now - glareStart) / clamp(s.glareSpeed, 200, 2000)
        if (gp > 1) { gp = -1; glareStart = -1 }
      }

      resize()
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, cssW, cssH)
      gl.uniform1f(uPx, 1 / dpr)
      gl.uniform1f(uRadius, s.radius)
      gl.uniform2f(uTilt, cx, cy)
      gl.uniform4f(uLight, (s.lightAngle * Math.PI) / 180, s.lightAmount, s.bevel, s.material === "metallic" ? 1 : 0)
      gl.uniform4f(uMat, s.materialStrength, gp, s.glareWidth, s.glareIntensity)
      gl.uniform1f(uPasses, s.glarePasses === "double" ? 2 : 1)
      gl.uniform1f(uTone, tone)
      gl.uniform4f(uLcol, lightColor.r, lightColor.g, lightColor.b, lightColor.a)
      gl.uniform4f(uGcol, glareColor.r, glareColor.g, glareColor.b, glareColor.a)
      gl.uniform3f(uInk, ink.r, ink.g, ink.b)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      // keep rendering only while something is still moving
      const drift = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(hover - chover) + Math.abs(press * hover - cpress)
      const moving = drift > 0.0005 || glareStart >= 0
      if (moving) raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    // props or theme changed: re-read colors and draw again
    const refresh = () => { colorsDirty = true; wake() }
    refreshRef.current = refresh

    const startGlare = () => {
      if (interactive() && ref.current.hoverGlare) glareStart = performance.now()
    }
    const onEnter = () => { pointerIn = true; startGlare(); wake() }
    const onMove = (e: PointerEvent) => {
      const b = root.getBoundingClientRect()
      const nx = ((e.clientX - b.left) / b.width) * 2 - 1
      const ny = ((e.clientY - b.top) / b.height) * 2 - 1
      const k = clamp(ref.current.tiltSensitivity, 0.2, 2)
      aimY = clamp(nx * k, -1, 1)    // left/right -> rotate around Y
      aimX = clamp(-ny * k, -1, 1)   // up/down -> rotate around X
      pointerIn = true
      wake()
    }
    const onLeave = () => { pointerIn = false; press = 0; wake() }
    const onDown = () => { press = 1; wake() }
    const onUp = () => { press = 0; wake() }
    // keyboard users get the same lift and glare when focus lands inside the card
    const onFocusIn = (e: FocusEvent) => {
      if (!(e.target instanceof Element) || !e.target.matches(":focus-visible")) return
      focused = true
      startGlare()
      wake()
    }
    const onFocusOut = () => { focused = false; wake() }
    root.addEventListener("pointerenter", onEnter)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onUp)
    root.addEventListener("focusin", onFocusIn)
    root.addEventListener("focusout", onFocusOut)

    const unwatchTheme = watchTheme(refresh)
    const ro = new ResizeObserver(wake)
    ro.observe(canvas)
    wake()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      unwatchTheme()
      refreshRef.current = () => {}
      root.removeEventListener("pointerenter", onEnter)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onUp)
      root.removeEventListener("focusin", onFocusIn)
      root.removeEventListener("focusout", onFocusOut)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  // redraw after every render so prop changes show up while the loop is idle
  useEffect(() => { refreshRef.current() })

  // the body: a stack of 1px slices behind the face gives the card a real edge in 3D
  const slices = clamp(Math.round(settings.thickness), 0, 24)
  const layers: ReactNode[] = []
  for (let i = 1; i <= slices; i++) {
    const t = i / slices
    layers.push(
      <div
        key={i}
        aria-hidden
        style={{
          position: "absolute", inset: 0, borderRadius: settings.radius,
          background: "var(--ctd-edge, transparent)",
          filter: `brightness(${(1.1 - 0.5 * t).toFixed(3)})`,
          transform: `translate(calc(var(--ctd-ex, 0px) * ${i}), calc(var(--ctd-ey, 0.35px) * ${i})) translateZ(${-i}px)`,
          pointerEvents: "none",
        }}
      />
    )
  }

  return (
    <div ref={rootRef} className={className} style={{ position: "relative", ...style }}>
      <div
        ref={shadowRef}
        aria-hidden
        style={{
          position: "absolute", inset: 0, borderRadius: settings.radius, opacity: 0,
          pointerEvents: "none", willChange: "transform, filter, opacity",
        }}
        className="bg-black"
      />
      <div
        ref={cardRef}
        style={{ position: "relative", width: "100%", height: "100%", willChange: "transform", transformStyle: "preserve-3d" }}
      >
        {layers}
        <div
          ref={faceRef}
          className={`${settings.faceClassName} ring-1 ring-inset ring-border`}
          style={{
            position: "absolute", inset: 0, borderRadius: settings.radius, overflow: "hidden",
            transform: "translateZ(0.01px)",
          }}
        >
          {settings.faceSrc ? (
            <img
              src={settings.faceSrc}
              alt=""
              draggable={false}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: settings.faceFit, pointerEvents: "none" }}
            />
          ) : null}
          <div style={{ position: "relative", width: "100%", height: "100%" }}>{children}</div>
          <canvas
            ref={canvasRef}
            aria-hidden
            style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", pointerEvents: "none" }}
          />
          <span ref={probeRef} style={{ display: "none" }} />
        </div>
      </div>
    </div>
  )
}
