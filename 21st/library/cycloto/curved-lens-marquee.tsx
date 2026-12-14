"use client"

import * as React from "react"
import { useEffect, useRef, useState } from "react"

/**
 * Curved Lens Marquee by Cycloto (https://cycloto.com)
 *
 * An endless strip of tall image cards seen through a curved lens: the card
 * in the middle is the biggest, and the cards get smaller and bend toward
 * both edges. The strip slides on its own and also moves as you scroll; by
 * default the section stays pinned while you scroll through it. The edges
 * can fade out, blur out (progressive blur) or both.
 *
 * Drawn with WebGL, with a simple flat row as a fallback. Drag, swipe and
 * arrow keys move it. Respects reduced motion. No dependencies besides React.
 *
 * Images must allow cross-origin use (CORS) for the WebGL version; otherwise
 * the fallback row is used.
 */

export interface LensImage {
  src: string
  alt?: string
}

export interface CurvedLensMarqueeProps {
  /** Pictures for the cards. They repeat endlessly. */
  images: LensImage[]
  /** Card width ÷ height: 0.72 tall poster, 1 square, 1.5 landscape. */
  cardRatio?: number
  /** Height of the middle card in % of the strip. */
  centerHeight?: number
  /** Width of the middle card in % on small screens. */
  phoneWidth?: number
  /** Below this width (px) `phoneWidth` is used. */
  phoneBreakpoint?: number
  /** Space between cards in px. */
  gap?: number
  /** Rounded corners in px. */
  radius?: number
  /** Card size at the edges in % (lower = stronger curve). */
  edgeSize?: number
  /** 0.6–4: low = pointed lens, high = flat middle. */
  curveShape?: number
  /** How the edges disappear. */
  edgeEffect?: "both" | "fade" | "blur" | "none"
  /** Width of the edge fade in %. */
  fadeSize?: number
  /** Blur at the edges in px. */
  edgeBlur?: number
  /** How far from the middle the blur begins, in %. */
  blurStart?: number
  /** Darkens the side cards, in %. */
  sideDim?: number
  /** Takes the colour out of the side cards, in %. */
  sideGrayscale?: number
  /** Light streak sweeping over the middle card, in % (0 = off). */
  shine?: number
  /** Slide on its own. */
  autoplay?: boolean
  /** Autoplay speed in px per second. */
  speed?: number
  direction?: "left" | "right"
  /** Stop while the mouse is over it. */
  hoverPause?: boolean
  /** Drag with the mouse, swipe on phones. */
  draggable?: boolean
  /** Pin the strip while the page scrolls through it. */
  sticky?: boolean
  /** How long it stays pinned, in vh. Only with `sticky`. */
  scrollLength?: number
  /** Cards the strip moves while you scroll past it. */
  scrollTravel?: number
  /** Height when `sticky` is off (any CSS size, or px). */
  height?: number | string
  /** Any CSS colour, or "transparent". */
  background?: string
  /** Name read out by screen readers. */
  label?: string
  className?: string
  style?: React.CSSProperties
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const mod = (n: number, m: number) => ((n % m) + m) % m

// ---------- The lens ----------
// u = how far from the middle (0 = middle, 1 = edge of the lens).
// Size at u: 1 / (1 + k * u^p). Along the strip the cards squeeze by the same
// amount, so pictures are only made smaller, never stretched.
function toStrip(x: number, half: number, k: number, p: number) {
  const a = Math.abs(x) / half
  return x * (1 + (k * Math.pow(a, p)) / (p + 1))
}
// Strip x back to screen x (a few Newton steps; used by the fallback only).
function toScreen(X: number, half: number, k: number, p: number) {
  let x = X / (1 + k / (p + 1))
  for (let i = 0; i < 8; i++) {
    const a = Math.abs(x) / half
    x -= (toStrip(x, half, k, p) - X) / (1 + k * Math.pow(a, p))
  }
  return x
}

// ---------- WebGL ----------
const VERT = "attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }"

// For every pixel: undo the lens to find the point on the flat strip, find the
// card under it, and read that card from one big picture (the atlas). Near the
// edges the pixel is read 16 times around itself for the blur.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform float uOff; uniform float uStep; uniform float uK; uniform float uP;
uniform float uRad; uniform float uCount; uniform float uFade; uniform float uBlur;
uniform float uBStart; uniform float uDim; uniform float uGray; uniform float uShine;
uniform float uPhase; uniform float uL; uniform sampler2D uTex;
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 strip(vec2 p) {
  vec2 d = p - uRes * 0.5;
  float a = abs(d.x) / uL;
  float kp = uK * pow(max(a, 0.00001), uP);
  float h = 1.0 / (1.0 + kp);
  float X = d.x * (1.0 + kp / (uP + 1.0));
  float f = (X + uOff) / uStep;
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, d.y / h);
  float al = clamp(0.5 - box(l, uCard * 0.5, uRad) * h, 0.0, 1.0);
  if (al <= 0.0) return vec4(0.0);
  float idx = mod(s, uCount);
  float col = mod(idx, uGrid.x);
  float row = floor(idx / uGrid.x + 0.001);
  vec2 uv = clamp(l / uCard + 0.5, 0.004, 0.996);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  float cs = floor(uOff / uStep + 0.5);
  if (uShine > 0.0 && abs(s - cs) < 0.5) {
    float t = uv.x + uv.y * 0.55 - uPhase;
    rgb += uShine * (exp(-t * t * 120.0) * 0.8 + exp(-t * t * 10.0) * 0.12);
  }
  return vec4(min(rgb, vec3(1.0)) * al, al);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float a = abs(p.x - uRes.x * 0.5) / (uRes.x * 0.5);
  float r = uBlur * smoothstep(uBStart, 1.0, a);
  vec4 col;
  if (r < 0.6) {
    col = strip(p);
  } else {
    col = vec4(0.0);
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      float ang = fi * 2.39996;
      float rr = r * sqrt((fi + 0.5) / 16.0);
      col += strip(p + vec2(cos(ang), sin(ang)) * rr);
    }
    col /= 16.0;
  }
  float side = smoothstep(0.06, 0.85, a);
  float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));
  col.rgb = mix(col.rgb, vec3(lum), uGray * side);
  col.rgb *= 1.0 - uDim * side;
  if (uFade > 0.0) col *= smoothstep(0.0, uFade, 1.0 - a);
  gl_FragColor = col;
}
`

type GL = WebGLRenderingContext | WebGL2RenderingContext
interface GLState {
  gl: GL
  prog: WebGLProgram
  vs: WebGLShader
  fs: WebGLShader
  buf: WebGLBuffer
  tex: WebGLTexture
  u: Record<string, WebGLUniformLocation | null>
  maxTex: number
  mips: boolean
}

function compile(gl: GL, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

// Frees everything the GPU holds. Safe with any of the parts missing.
function freeGL(
  gl: GL,
  p: {
    prog?: WebGLProgram | null
    vs?: WebGLShader | null
    fs?: WebGLShader | null
    buf?: WebGLBuffer | null
    tex?: WebGLTexture | null
  }
) {
  if (gl.isContextLost()) return
  gl.useProgram(null)
  if (p.prog) {
    if (p.vs) gl.detachShader(p.prog, p.vs)
    if (p.fs) gl.detachShader(p.prog, p.fs)
    gl.deleteProgram(p.prog)
  }
  if (p.vs) gl.deleteShader(p.vs)
  if (p.fs) gl.deleteShader(p.fs)
  if (p.buf) gl.deleteBuffer(p.buf)
  if (p.tex) gl.deleteTexture(p.tex)
}

function initGL(canvas: HTMLCanvasElement): GLState | null {
  const opts = { premultipliedAlpha: true, antialias: false, alpha: true }
  // WebGL2 can make mipmaps of any picture size, which keeps the small edge
  // cards from flickering. WebGL1 works too.
  const gl2 = canvas.getContext("webgl2", opts) as WebGL2RenderingContext | null
  const gl: GL | null = gl2 || (canvas.getContext("webgl", opts) as WebGLRenderingContext | null)
  if (!gl) return null
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  const prog = vs && fs ? gl.createProgram() : null
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  const tex = gl.createTexture()
  if (!buf || !tex) {
    freeGL(gl, { vs, fs, prog, buf, tex })
    return null
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  const u: Record<string, WebGLUniformLocation | null> = {}
  ;[
    "uRes", "uCard", "uGrid", "uOff", "uStep", "uK", "uP", "uRad", "uCount", "uFade",
    "uBlur", "uBStart", "uDim", "uGray", "uShine", "uPhase", "uL", "uTex",
  ].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)))
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048)
  return { gl, prog, vs, fs, buf, tex, u, maxTex, mips: !!gl2 }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// Packs every picture (cropped to the card shape) into one canvas.
async function buildAtlas(srcs: string[], ratio: number, maxTex: number) {
  const n = srcs.length
  const cols = Math.ceil(Math.sqrt(n))
  const rows = Math.ceil(n / cols)
  let cw = Math.min(720, Math.floor(maxTex / cols))
  let ch = Math.round(cw / ratio)
  if (ch * rows > maxTex) {
    ch = Math.floor(maxTex / rows)
    cw = Math.round(ch * ratio)
  }
  const imgs = await Promise.all(srcs.map(loadImage))
  const canvas = document.createElement("canvas")
  canvas.width = cols * cw
  canvas.height = rows * ch
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  ctx.fillStyle = "#1a1a1a"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  imgs.forEach((img, i) => {
    const x = (i % cols) * cw
    const y = Math.floor(i / cols) * ch
    if (!img || !img.naturalWidth) return
    // "Cover" crop, like object-fit: cover, clipped to its own cell.
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, cw, ch)
    ctx.clip()
    ctx.drawImage(img, x + (cw - w) / 2, y + (ch - h) / 2, w, h)
    ctx.restore()
  })
  return { canvas, cols, rows }
}

const FALLBACK_COUNT = 16

export function CurvedLensMarquee({
  images,
  cardRatio = 0.72,
  centerHeight = 70,
  phoneWidth = 46,
  phoneBreakpoint = 810,
  gap = 14,
  radius = 14,
  edgeSize = 30,
  curveShape = 2,
  edgeEffect = "both",
  fadeSize = 18,
  edgeBlur = 12,
  blurStart = 45,
  sideDim = 20,
  sideGrayscale = 0,
  shine = 30,
  autoplay = true,
  speed = 60,
  direction = "left",
  hoverPause = false,
  draggable = true,
  sticky = true,
  scrollLength = 200,
  scrollTravel = 6,
  height = "100vh",
  background = "#050505",
  label = "Image carousel",
  className = "",
  style,
}: CurvedLensMarqueeProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fbRef = useRef<HTMLDivElement>(null)
  const [useFallback, setUseFallback] = useState(false)
  const [dragging, setDragging] = useState(false)

  const list = (images || []).filter((p) => p && p.src)
  const srcKey = list.map((p) => p.src).join("|")
  const ratio = clamp(cardRatio || 0.72, 0.3, 3)

  // Everything the frame loop reads, refreshed on every render.
  const cfg = {
    list,
    ratio,
    centerHeight: clamp(centerHeight, 10, 100),
    phoneWidth: clamp(phoneWidth, 10, 100),
    phoneBreakpoint,
    gap,
    radius,
    edgeSize: clamp(edgeSize, 5, 100),
    curveShape: clamp(curveShape, 0.5, 5),
    edgeEffect,
    fadeSize,
    edgeBlur,
    blurStart,
    sideDim,
    sideGrayscale,
    shine,
    autoplay,
    speed: Math.max(0, speed),
    direction,
    hoverPause,
    draggable,
    sticky,
    scrollTravel,
  }
  const cfgRef = useRef(cfg)
  cfgRef.current = cfg

  // Shared between the loop, the input handlers and the atlas loader.
  const glRef = useRef<GLState | null>(null)
  const atlasRef = useRef<{ cols: number; rows: number } | null>(null)
  const fallbackRef = useRef(false)
  const scheduleRef = useRef<() => void>(() => {})
  const motion = useRef({ auto: 0, drag: 0, vel: 0, hovered: false, dragging: false })

  const goFallback = () => {
    if (fallbackRef.current) return
    fallbackRef.current = true
    setUseFallback(true)
    scheduleRef.current()
  }

  // ---- WebGL setup + frame loop (once) ----
  useEffect(() => {
    const host = hostRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!host || !stage || !canvas) return

    const gl = initGL(canvas)
    glRef.current = gl
    if (!gl) goFallback()
    const onLost = (e: Event) => {
      e.preventDefault()
      glRef.current = null
      goFallback()
    }
    canvas.addEventListener("webglcontextlost", onLost)

    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
    let raf = 0
    let last = 0
    let inView = true
    let alive = true
    let scroll = -1 // smoothed scroll progress (0–1), -1 = not read yet
    let phase = -0.6 // shine position
    let size = { w: 0, h: 0 }

    const schedule = () => {
      if (!raf && alive) raf = requestAnimationFrame(loop)
    }
    scheduleRef.current = schedule

    const measure = () => {
      const r = stage.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && (r.width !== size.w || r.height !== size.h)) {
        size = { w: r.width, h: r.height }
        schedule()
      }
    }

    // Card size in the middle: a share of the height, but on phones a share
    // of the width so the middle card never gets too wide.
    const layout = () => {
      const c = cfgRef.current
      const w = size.w || 1200
      const h = size.h || 800
      const small = w < c.phoneBreakpoint
      let cardH = (h * c.centerHeight) / 100
      let cardW = cardH * c.ratio
      const maxW = (w * (small ? c.phoneWidth : 46)) / 100
      if (cardW > maxW) {
        cardW = maxW
        cardH = cardW / c.ratio
      }
      cardW = Math.max(30, cardW)
      cardH = Math.max(30, cardH)
      const g = small ? Math.round(c.gap * 0.7) : c.gap
      const half = w / 2
      return {
        w, h, cardW, cardH, step: cardW + g, half,
        // The lens is never narrower than ~2 cards, so on phones the middle
        // card keeps a gentle curve instead of a sharp point.
        lens: Math.max(half, cardW * 1.8),
        k: 100 / c.edgeSize - 1,
        p: c.curveShape,
      }
    }
    type Layout = ReturnType<typeof layout>
    layoutRef.current = layout

    // How far through the section the page has scrolled (0–1).
    const scrollProgress = () => {
      const r = host.getBoundingClientRect()
      const vh = window.innerHeight || 800
      if (cfgRef.current.sticky) return clamp(-r.top / Math.max(1, r.height - vh), 0, 1)
      return clamp((vh - r.top) / Math.max(1, vh + r.height), 0, 1)
    }

    const drawGL = (L: Layout, off: number, shineAmt: number) => {
      const state = glRef.current
      const atlas = atlasRef.current
      const c = cfgRef.current
      if (!state || !atlas || !c.list.length) return false
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      const W = Math.max(1, Math.round(L.w * dpr))
      const H = Math.max(1, Math.round(L.h * dpr))
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      const fx = c.edgeEffect
      const useFade = fx === "fade" || fx === "both"
      const useBlur = fx === "blur" || fx === "both"
      const { gl: g, u } = state
      g.viewport(0, 0, W, H)
      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      g.uniform2f(u.uRes, W, H)
      g.uniform2f(u.uCard, L.cardW * dpr, L.cardH * dpr)
      g.uniform2f(u.uGrid, atlas.cols, atlas.rows)
      g.uniform1f(u.uOff, off * dpr)
      g.uniform1f(u.uStep, L.step * dpr)
      g.uniform1f(u.uK, L.k)
      g.uniform1f(u.uP, L.p)
      g.uniform1f(u.uRad, Math.min(c.radius, L.cardW / 2, L.cardH / 2) * dpr)
      g.uniform1f(u.uCount, c.list.length)
      g.uniform1f(u.uFade, useFade ? clamp(c.fadeSize, 0, 100) / 100 : 0)
      g.uniform1f(u.uBlur, useBlur ? Math.max(0, c.edgeBlur) * dpr : 0)
      g.uniform1f(u.uBStart, clamp(c.blurStart, 0, 95) / 100)
      g.uniform1f(u.uDim, clamp(c.sideDim, 0, 100) / 100)
      g.uniform1f(u.uGray, clamp(c.sideGrayscale, 0, 100) / 100)
      g.uniform1f(u.uShine, shineAmt)
      g.uniform1f(u.uPhase, phase)
      g.uniform1f(u.uL, L.lens * dpr)
      g.uniform1i(u.uTex, 0)
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
      return true
    }

    // Simple fallback when WebGL is missing: plain images placed along the
    // same lens (no blur, no bending).
    const drawFallback = (L: Layout, off: number) => {
      const c = cfgRef.current
      const fb = fbRef.current
      const n = c.list.length
      if (!fb || !n) return false
      const imgs = fb.querySelectorAll("img")
      const fx = c.edgeEffect
      const fade = fx === "fade" || fx === "both" ? c.fadeSize / 2 : 0
      const mask = fade > 0
        ? `linear-gradient(90deg, transparent 0%, #000 ${fade}%, #000 ${100 - fade}%, transparent 100%)`
        : ""
      fb.style.webkitMaskImage = mask
      fb.style.maskImage = mask
      const first = Math.floor(off / L.step) - 7
      imgs.forEach((el, i) => {
        const s = first + i
        const item = c.list[mod(s, n)]
        if (el.getAttribute("src") !== item.src) el.setAttribute("src", item.src)
        const x = toScreen(s * L.step - off, L.lens, L.k, L.p)
        const a = Math.min(Math.abs(x) / L.half, 1.5)
        const sc = 1 / (1 + L.k * Math.pow(Math.abs(x) / L.lens, L.p))
        el.style.width = L.cardW + "px"
        el.style.height = L.cardH + "px"
        el.style.marginLeft = -L.cardW / 2 + "px"
        el.style.marginTop = -L.cardH / 2 + "px"
        el.style.borderRadius = c.radius + "px"
        el.style.transform = `translateX(${x.toFixed(1)}px) scale(${sc.toFixed(4)})`
        el.style.opacity = a > 1.05 ? "0" : String(1 - (c.sideDim / 100) * Math.min(1, a))
      })
      return true
    }

    // One frame loop while on screen. It keeps running while anything moves
    // (autoplay, shine, a flick, the scroll catching up) and stops when still.
    function loop(time: number) {
      raf = 0
      if (!alive || !inView) {
        last = 0
        return
      }
      const c = cfgRef.current
      const m = motion.current
      const reduce = !!(mq && mq.matches)
      const L = layout()
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0
      last = time
      const sign = c.direction === "right" ? -1 : 1

      const playing = c.autoplay && !reduce && !m.dragging && !(c.hoverPause && m.hovered) && c.speed > 0
      if (playing) m.auto += sign * c.speed * clamp(L.w / 1200, 0.5, 1) * dt
      if (!m.dragging && m.vel) {
        m.drag += m.vel * dt
        m.vel *= Math.exp(-dt * 3.5)
        if (Math.abs(m.vel) < 1) m.vel = 0
      }
      const target = scrollProgress()
      if (scroll < 0 || reduce) scroll = target
      else scroll += (target - scroll) * Math.min(1, dt * 9)
      const settling = Math.abs(target - scroll) > 0.0002

      const shineAmt = reduce ? 0 : clamp(c.shine, 0, 100) / 100
      if (shineAmt > 0) {
        // Sweeps across the middle card every ~4 seconds.
        phase += dt * 0.55
        if (phase > 1.6) phase = -0.9
      }

      const off = m.auto + m.drag + scroll * c.scrollTravel * L.step * sign
      const ok = fallbackRef.current ? drawFallback(L, off) : drawGL(L, off, shineAmt)

      if (playing || shineAmt > 0 || m.vel || m.dragging || settling || !ok) schedule()
      else last = 0
    }

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure)
      ro.observe(stage)
    } else window.addEventListener("resize", measure)
    measure()

    // Pause everything while the strip is off screen.
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        inView = entries[entries.length - 1].isIntersecting
        last = 0
        schedule()
      })
      io.observe(host)
    }
    // Scrolling only wakes the loop; the position is read in the loop.
    window.addEventListener("scroll", schedule, { passive: true })
    const onMq = () => schedule()
    if (mq) mq.addEventListener("change", onMq)
    schedule()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      else window.removeEventListener("resize", measure)
      if (io) io.disconnect()
      window.removeEventListener("scroll", schedule)
      if (mq) mq.removeEventListener("change", onMq)
      canvas.removeEventListener("webglcontextlost", onLost)
      const state = glRef.current
      if (state) freeGL(state.gl, state) // free GPU memory on unmount
      glRef.current = null
      atlasRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Pictures → one texture (rebuilt when the images or card shape change) ----
  useEffect(() => {
    const state = glRef.current
    if (!state || fallbackRef.current || !list.length) return
    let cancelled = false
    buildAtlas(list.map((p) => p.src), ratio, state.maxTex).then((atlas) => {
      if (cancelled || glRef.current !== state) return
      if (!atlas) return goFallback()
      const g = state.gl
      g.bindTexture(g.TEXTURE_2D, state.tex)
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      // A picture from a server that blocks sharing "taints" the canvas and
      // the upload is refused; then use the simple fallback row.
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas.canvas)
      } catch {
        return goFallback()
      }
      if (state.mips) {
        g.generateMipmap(g.TEXTURE_2D)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
      }
      atlasRef.current = { cols: atlas.cols, rows: atlas.rows }
      scheduleRef.current()
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srcKey, ratio])

  // Redraw after any prop change (the loop may be resting).
  useEffect(() => {
    scheduleRef.current()
  })

  // ---- Input: drag / swipe, hover, arrow keys ----
  const layoutRef = useRef<(() => { step: number }) | null>(null)
  const dragState = useRef({ x: 0, start: 0, lastX: 0, lastT: 0, v: 0 })

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0) return
    const m = motion.current
    const d = dragState.current
    m.vel = 0
    d.x = e.clientX
    d.start = m.drag
    d.lastX = e.clientX
    d.lastT = performance.now()
    d.v = 0
    m.dragging = true
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    scheduleRef.current()
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = motion.current
    if (!m.dragging) return
    const d = dragState.current
    const now = performance.now()
    d.v = d.v * 0.6 + ((e.clientX - d.lastX) / Math.max(1, now - d.lastT)) * 0.4
    d.lastX = e.clientX
    d.lastT = now
    // Dragging moves the strip 1:1 with the finger.
    m.drag = d.start - (e.clientX - d.x)
    scheduleRef.current()
  }
  const onPointerUp = () => {
    const m = motion.current
    if (!m.dragging) return
    m.dragging = false
    setDragging(false)
    // Keep gliding a little after letting go.
    m.vel = clamp(-dragState.current.v * 1000, -4000, 4000)
    scheduleRef.current()
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    e.preventDefault()
    const step = layoutRef.current ? layoutRef.current().step : 300
    motion.current.vel = (e.key === "ArrowRight" ? 1 : -1) * step * 3.5
    scheduleRef.current()
  }

  const hostHeight = sticky
    ? `calc(100vh + ${clamp(scrollLength, 0, 2000)}vh)`
    : typeof height === "number"
      ? `${height}px`
      : height
  const alts = list.map((p) => p.alt).filter(Boolean)

  return (
    <div
      ref={hostRef}
      className={"relative block w-full " + className}
      style={{ height: hostHeight, background, ...style }}
    >
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => (motion.current.hovered = true)}
        onMouseLeave={() => {
          motion.current.hovered = false
          scheduleRef.current()
        }}
        onKeyDown={onKeyDown}
        className={
          "left-0 top-0 w-full select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " +
          (sticky ? "sticky h-svh " : "absolute h-full ") +
          (draggable ? (dragging ? "cursor-grabbing touch-pan-y" : "cursor-grab touch-pan-y") : "")
        }
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
          style={{ display: useFallback ? "none" : "block" }}
        />
        {useFallback && (
          <div ref={fbRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
            {Array.from({ length: FALLBACK_COUNT }, (_, i) => (
              <img
                key={i}
                alt=""
                draggable={false}
                className="absolute left-1/2 top-1/2 max-w-none object-cover"
              />
            ))}
          </div>
        )}
        <p className="sr-only">{alts.length ? "Images: " + alts.join(", ") : ""}</p>
      </div>
    </div>
  )
}

export default CurvedLensMarquee
