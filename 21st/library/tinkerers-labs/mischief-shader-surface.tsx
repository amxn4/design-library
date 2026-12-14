"use client"

import * as React from "react"
import { cn, cn as cnRenderSurface } from "@/lib/utils"

// ---- inlined from registry/default/render-surface/render-surface.tsx ----
export type SurfaceContextType = "2d" | "webgl" | "none"

export type SurfaceContextFor<K extends SurfaceContextType> = K extends "2d"
  ? CanvasRenderingContext2D
  : K extends "webgl"
    ? WebGLRenderingContext
    : null

export type SurfaceSize = {
  /** CSS pixels. The backing store is this multiplied by dpr. */
  width: number
  height: number
  dpr: number
}

export type SurfaceArgs<TState, K extends SurfaceContextType> = {
  canvas: HTMLCanvasElement
  context: SurfaceContextFor<K>
  size: SurfaceSize
  state: TState
  /** Seconds of drawing time. Time spent paused or off screen does not count. */
  time: number
  /** Seconds since the previous frame, clamped to avoid a jump after a pause. */
  delta: number
}

export type RenderSurfaceProps<
  TState,
  K extends SurfaceContextType = "2d",
> = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  contextType?: K
  /**
   * Builds whatever the drawing needs. Runs again whenever the canvas is
   * resized or a lost GPU context is restored, so it must not assume it is
   * only ever called once.
   */
  setup: (args: {
    canvas: HTMLCanvasElement
    context: SurfaceContextFor<K>
    size: SurfaceSize
  }) => TState
  draw: (args: SurfaceArgs<TState, K>) => void
  teardown?: (state: TState) => void
  /** Highest backing-store scale to use. Above 2 costs far more than it shows. */
  maxDpr?: number
  /**
   * Whether a resize rebuilds the state. Off for a setup that owns a scarce
   * resource, such as a renderer holding one of the browser's few GPU
   * contexts, which has to survive a resize rather than be built again.
   */
  rebuildOnResize?: boolean
  /**
   * Change this to ask for one more frame. Needed by any surface whose content
   * arrives late, because under reduced motion a single frame is painted, and
   * a picture that had not loaded by then would never appear at all.
   */
  revision?: string | number
  /**
   * Change this when what setup builds has itself changed -- a different
   * shader, a different program. `revision` repaints the state that exists;
   * this replaces it. Without it a surface whose setup depends on a prop keeps
   * drawing whatever it was built with the first time.
   */
  rebuildKey?: string | number
  paused?: boolean
  /** Marks the canvas as meaningful content rather than decoration. */
  label?: string
  canvasClassName?: string
}

const MAX_DELTA = 1 / 15

function readDpr(max: number) {
  if (typeof window === "undefined") return 1
  return Math.min(window.devicePixelRatio || 1, max)
}

/**
 * Runs a draw loop against a canvas that stays the size of its box, sleeps
 * whenever it is off screen or its tab is hidden, and paints a single frame
 * instead of animating when the reader has asked for reduced motion.
 */
export function RenderSurface<TState, K extends SurfaceContextType = "2d">({
  contextType,
  setup,
  draw,
  teardown,
  maxDpr = 2,
  rebuildOnResize = true,
  revision,
  rebuildKey,
  paused = false,
  label,
  className,
  canvasClassName,
  ...rootProps
}: RenderSurfaceProps<TState, K>) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = React.useState(true)
  const [reduced, setReduced] = React.useState(false)

  // Read through refs so a caller may pass inline functions without the loop
  // tearing down and rebuilding on every render.
  const latest = React.useRef({ setup, draw, teardown })
  React.useEffect(() => {
    latest.current = { setup, draw, teardown }
  })

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(query.matches)

    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? true),
      { rootMargin: "128px" }
    )

    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  const kind = contextType ?? ("2d" as K)
  const asleep = paused || !visible
  const repaint = React.useRef<(() => void) | null>(null)
  const rebuild = React.useRef<(() => void) | null>(null)
  const builtWith = React.useRef(rebuildKey)
  const controls = React.useRef<{ start: () => void; stop: () => void } | null>(
    null
  )

  // Sleeping is read through a ref so it can change without tearing the canvas
  // down. Resizing the backing store clears it, so a surface that paints once
  // and then stops would otherwise be wiped by the very act of stopping.
  const asleepRef = React.useRef(asleep)
  React.useEffect(() => {
    asleepRef.current = asleep
  })

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = (
      kind === "none"
        ? null
        : canvas.getContext(kind === "webgl" ? "webgl" : "2d", {
            alpha: true,
            antialias: true,
          })
    ) as SurfaceContextFor<K>

    if (kind !== "none" && context === null) return

    let state: TState | undefined
    let size: SurfaceSize = { width: 0, height: 0, dpr: readDpr(maxDpr) }
    let raf = 0
    let last = 0
    let elapsed = 0
    let disposed = false

    const measure = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return false

      const dpr = readDpr(maxDpr)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      size = { width: rect.width, height: rect.height, dpr }
      return true
    }

    const build = () => {
      if (!measure()) return false

      if (state !== undefined) latest.current.teardown?.(state)
      state = latest.current.setup({ canvas, context, size })
      return true
    }

    const paint = (timestamp: number) => {
      if (state === undefined) return

      const delta =
        last === 0 ? 0 : Math.min((timestamp - last) / 1000, MAX_DELTA)
      last = timestamp
      elapsed += delta

      latest.current.draw({
        canvas,
        context,
        size,
        state,
        time: elapsed,
        delta,
      })
    }

    const loop = (timestamp: number) => {
      paint(timestamp)
      raf = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (disposed || raf !== 0) return
      last = 0

      if (reduced) {
        raf = window.requestAnimationFrame((timestamp) => {
          raf = 0
          paint(timestamp)
        })
        return
      }

      raf = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      if (raf !== 0) window.cancelAnimationFrame(raf)
      raf = 0
    }

    const onLost = (event: Event) => {
      event.preventDefault()
      stop()
      state = undefined
    }

    const onRestored = () => {
      if (build()) start()
    }

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop()
      else if (!asleepRef.current) start()
    }

    if (!build()) return

    repaint.current = () => {
      if (disposed || state === undefined) return
      window.requestAnimationFrame(paint)
    }

    rebuild.current = () => {
      if (disposed) return
      stop()
      if (!build()) return
      if (asleepRef.current) window.requestAnimationFrame(paint)
      else start()
    }

    const resize = new ResizeObserver(() => {
      stop()
      if (!(rebuildOnResize ? build() : measure())) return

      // Resizing the backing store clears it, so a sleeping surface has just
      // lost whatever it was showing and needs one frame to put it back.
      if (asleepRef.current) window.requestAnimationFrame(paint)
      else start()
    })

    resize.observe(canvas)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    document.addEventListener("visibilitychange", onVisibility)

    controls.current = { start, stop }
    if (!asleepRef.current) start()

    return () => {
      disposed = true
      repaint.current = null
      rebuild.current = null
      controls.current = null
      stop()
      resize.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      document.removeEventListener("visibilitychange", onVisibility)
      if (state !== undefined) latest.current.teardown?.(state)
    }
  }, [kind, maxDpr, rebuildOnResize, reduced])

  React.useEffect(() => {
    if (asleep) controls.current?.stop()
    else controls.current?.start()
  }, [asleep])

  React.useEffect(() => {
    repaint.current?.()
  }, [revision])

  React.useEffect(() => {
    // Mounting has already built once, so only a change asks for another.
    if (builtWith.current === rebuildKey) return
    builtWith.current = rebuildKey
    rebuild.current?.()
  }, [rebuildKey])

  return (
    <div
      data-slot="render-surface"
      className={cnRenderSurface("relative isolate overflow-hidden", className)}
      {...rootProps}
    >
      <canvas
        ref={canvasRef}
        data-slot="render-surface-canvas"
        role={label ? "img" : "presentation"}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cnRenderSurface("block size-full", canvasClassName)}
      />
    </div>
  )
}

/** Straight sRGB, each channel from 0 to 1, ready to hand to a shader. */
export type SurfaceColor = readonly [number, number, number]

const BLACK: SurfaceColor = [0, 0, 0]

let scratch: CanvasRenderingContext2D | null | undefined

/**
 * Converts any colour the browser understands into plain channels, including
 * the oklch and color-mix values shadcn themes are written in. Painting one
 * pixel and reading it back is the only route that stays correct as CSS gains
 * colour spaces, so the browser does the conversion rather than this file.
 */
export function resolveColor(value: string): SurfaceColor {
  const input = value.trim()
  if (input === "") return BLACK

  if (scratch === undefined) {
    scratch = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })
  }

  if (!scratch) return BLACK

  scratch.clearRect(0, 0, 1, 1)
  scratch.fillStyle = "#000"
  scratch.fillStyle = input
  scratch.fillRect(0, 0, 1, 1)

  const [r, g, b] = scratch.getImageData(0, 0, 1, 1).data
  return [(r ?? 0) / 255, (g ?? 0) / 255, (b ?? 0) / 255]
}

/**
 * Reads theme custom properties off a mounted element and keeps them current
 * across a theme change, so a scene recolours itself to the application it was
 * installed into instead of carrying its own palette.
 */
export function useThemeColors<const Names extends readonly string[]>(
  ref: React.RefObject<HTMLElement | null>,
  names: Names
): Record<Names[number], SurfaceColor> {
  const key = names.join(",")

  const read = React.useCallback(() => {
    const element = ref.current
    const found = {} as Record<Names[number], SurfaceColor>
    if (!element) return found

    const styles = getComputedStyle(element)
    for (const name of key.split(",") as Names[number][]) {
      found[name] = resolveColor(styles.getPropertyValue(name))
    }

    return found
  }, [key, ref])

  const [colors, setColors] = React.useState<
    Record<Names[number], SurfaceColor>
  >({} as Record<Names[number], SurfaceColor>)

  React.useEffect(() => {
    const sync = () => setColors(read())
    sync()

    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributeFilter: ["class", "style", "data-theme"],
    })

    return () => observer.disconnect()
  }, [read])

  return colors
}

export function colorOf(
  colors: Record<string, SurfaceColor>,
  name: string,
  fallback: SurfaceColor = BLACK
): SurfaceColor {
  return colors[name] ?? fallback
}

export type QuadProgram = {
  program: WebGLProgram
  uniform: (name: string) => WebGLUniformLocation | null
  /** Binds the program and the quad, then draws it across the viewport. */
  paint: (width: number, height: number, dpr: number) => void
  dispose: () => void
}

const QUAD_VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }

  return shader
}

/**
 * Builds a program that covers the canvas with one rectangle, which is all a
 * background shader ever needs. Returns null rather than throwing when the
 * driver refuses the shader, so a caller can fall back to plain markup.
 */
export function createQuadProgram(
  gl: WebGLRenderingContext,
  fragmentSource: string
): QuadProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, QUAD_VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()

  if (!vertex || !fragment || !program) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )

  const position = gl.getAttribLocation(program, "aPosition")
  const cache = new Map<string, WebGLUniformLocation | null>()

  return {
    program,
    uniform: (name) => {
      if (!cache.has(name))
        cache.set(name, gl.getUniformLocation(program, name))
      return cache.get(name) ?? null
    },
    paint: (width, height, dpr) => {
      gl.viewport(0, 0, Math.round(width * dpr), Math.round(height * dpr))
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose: () => {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}

export type ShaderSurfaceVariant = "caustics" | "metal" | "plasma" | "ripple"

export type ShaderSurfaceProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: ShaderSurfaceVariant
  /** The colour the surface settles to. A theme property or a CSS colour. */
  base?: string
  /** The colour the light in it takes. */
  tint?: string
  speed?: number
  /** Size of the pattern. Larger is busier. */
  scale?: number
  paused?: boolean
  surfaceClassName?: string
}

const PRELUDE = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform float uScale;
uniform vec3 uBase;
uniform vec3 uTint;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

vec2 aspectUv() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  return (vUv - 0.5) * vec2(aspect, 1.0);
}
`

const BODIES: Record<ShaderSurfaceVariant, string> = {
  caustics: `
vec3 shade() {
  vec2 p = aspectUv() * uScale;
  float t = uTime * 0.35;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  float f = fbm(p + 4.0 * q);
  float light = pow(abs(sin(f * 6.2831 + t * 2.0)), 3.0);
  return mix(uBase, uTint, light);
}
`,
  metal: `
vec3 shade() {
  vec2 p = aspectUv() * uScale;
  float f = fbm(p * 1.2 + vec2(uTime * 0.15, uTime * 0.05));
  float bands = sin((p.x * 1.4 + f * 3.4) * 6.2831);
  float shine = pow(abs(bands), 8.0);
  vec3 body = mix(uBase, uTint, 0.3 + 0.45 * f);
  return body + shine * 0.55;
}
`,
  plasma: `
vec3 shade() {
  vec2 p = aspectUv() * uScale;
  vec2 drift = vec2(sin(uTime * 0.2), cos(uTime * 0.17)) * 1.5;
  float f = fbm(p + drift);
  return mix(uBase, uTint, smoothstep(0.25, 0.75, f));
}
`,
  ripple: `
vec3 shade() {
  vec2 p = aspectUv();
  float d = length(p);
  float wave = sin(d * uScale * 4.0 - uTime * 2.0) * 0.5 + 0.5;
  float fade = smoothstep(1.0, 0.0, d);
  return mix(uBase, uTint, wave * fade);
}
`,
}

const MAIN = `
void main() {
  gl_FragColor = vec4(clamp(shade(), 0.0, 1.0), 1.0);
}
`

type Scene = { program: QuadProgram | null }

/**
 * A shader-drawn background. Every variant reads its two colours from the
 * theme, so the same surface arrives dark in a dark application and light in a
 * light one without being told which it is in.
 */
export function ShaderSurface({
  variant = "plasma",
  base = "--background",
  tint = "--primary",
  speed = 1,
  scale = 3,
  paused,
  className,
  surfaceClassName,
  children,
  ...rootProps
}: ShaderSurfaceProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)

  const tokens = React.useMemo(
    () => [base, tint].filter((entry) => entry.startsWith("--")),
    [base, tint]
  )

  const resolved = useThemeColors(rootRef, tokens)
  const baseColor = base.startsWith("--") ? resolved[base] : undefined
  const tintColor = tint.startsWith("--") ? resolved[tint] : undefined
  const ready = baseColor !== undefined && tintColor !== undefined

  const colorsRef = React.useRef<{ base: SurfaceColor; tint: SurfaceColor }>({
    base: [0, 0, 0],
    tint: [1, 1, 1],
  })

  React.useEffect(() => {
    if (baseColor && tintColor) {
      colorsRef.current = { base: baseColor, tint: tintColor }
    }
  }, [baseColor, tintColor])

  const setup = React.useCallback(
    ({ context }: { context: WebGLRenderingContext }) => ({
      program: createQuadProgram(context, PRELUDE + BODIES[variant] + MAIN),
    }),
    [variant]
  )

  const draw = React.useCallback(
    ({
      context,
      size,
      state,
      time,
    }: {
      context: WebGLRenderingContext
      size: { width: number; height: number; dpr: number }
      state: Scene
      time: number
    }) => {
      const quad = state.program
      if (!quad) return

      const { width, height, dpr } = size
      context.useProgram(quad.program)
      context.uniform2f(quad.uniform("uResolution"), width * dpr, height * dpr)
      context.uniform1f(quad.uniform("uTime"), time * speed)
      context.uniform1f(quad.uniform("uScale"), scale)
      context.uniform3fv(quad.uniform("uBase"), colorsRef.current.base)
      context.uniform3fv(quad.uniform("uTint"), colorsRef.current.tint)

      quad.paint(width, height, dpr)
    },
    [scale, speed]
  )

  const teardown = React.useCallback((state: Scene) => {
    state.program?.dispose()
  }, [])

  return (
    <div
      ref={rootRef}
      data-slot="shader-surface"
      data-variant={variant}
      className={cn(
        "bg-background relative isolate overflow-hidden",
        className
      )}
      {...rootProps}
    >
      {ready && (
        <RenderSurface<Scene, "webgl">
          contextType="webgl"
          setup={setup}
          rebuildKey={variant}
          draw={draw}
          teardown={teardown}
          paused={paused}
          className={cn(
            "pointer-events-none absolute inset-0 -z-10",
            surfaceClassName
          )}
        />
      )}
      {children}
    </div>
  )
}

export default ShaderSurface
