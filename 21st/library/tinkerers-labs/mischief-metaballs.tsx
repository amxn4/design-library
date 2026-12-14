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

const MAX_BALLS = 12

export type MetaballsProps = React.HTMLAttributes<HTMLDivElement> & {
  count?: number
  base?: string
  tint?: string
  speed?: number
  /** Size of each blob, as a fraction of the shorter edge. */
  radius?: number
  /** How sharply the blobs end. Lower is gooier. */
  edge?: number
  /**
   * Makes the pointer one of the blobs, so it merges with the rest as it moves
   * through them. Tracked on the window rather than on this element, so it
   * still works when the field is a backdrop behind other content.
   */
  pointer?: boolean
  paused?: boolean
  surfaceClassName?: string
}

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform vec3 uBase;
uniform vec3 uTint;
uniform float uRadius;
uniform float uEdge;
uniform int uCount;
uniform vec2 uBalls[${MAX_BALLS}];
uniform vec2 uPointer;
uniform float uPointerStrength;

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  float field = 0.0;
  for (int i = 0; i < ${MAX_BALLS}; i++) {
    if (i >= uCount) break;
    vec2 d = p - uBalls[i];
    field += (uRadius * uRadius) / max(dot(d, d), 0.0001);
  }

  // The pointer is a slightly larger blob, and fades in rather than appearing,
  // so arriving at the field does not make one pop into existence.
  if (uPointerStrength > 0.001) {
    vec2 d = p - uPointer;
    field +=
      (uRadius * uRadius * 1.7 * uPointerStrength) / max(dot(d, d), 0.0001);
  }

  float mask = smoothstep(1.0 - uEdge, 1.0 + uEdge, field);
  gl_FragColor = vec4(mix(uBase, uTint, mask), 1.0);
}
`

type Scene = { quad: QuadProgram | null; balls: Float32Array }

export function Metaballs({
  count = 7,
  base = "--background",
  tint = "--primary",
  speed = 1,
  radius = 0.16,
  edge = 0.35,
  pointer = false,
  paused,
  className,
  surfaceClassName,
  children,
  ...rootProps
}: MetaballsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const total = Math.max(1, Math.min(MAX_BALLS, Math.round(count)))

  const cursor = React.useRef({ x: 0, y: 0, want: 0, at: 0, sx: 0, sy: 0 })

  React.useEffect(() => {
    if (!pointer) return

    const move = (event: PointerEvent) => {
      const box = rootRef.current?.getBoundingClientRect()
      if (!box || box.width === 0 || box.height === 0) return

      const x = (event.clientX - box.left) / box.width
      const y = (event.clientY - box.top) / box.height
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1

      cursor.current.want = inside ? 1 : 0
      if (!inside) return

      // The same space the blobs move in: centred, and widened by the aspect.
      cursor.current.x = (x - 0.5) * (box.width / Math.max(box.height, 1))
      cursor.current.y = 0.5 - y
    }

    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [pointer])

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
    ({ context }: { context: WebGLRenderingContext }): Scene => ({
      quad: createQuadProgram(context, FRAGMENT),
      balls: new Float32Array(MAX_BALLS * 2),
    }),
    []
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
      const quad = state.quad
      if (!quad) return

      const t = time * speed

      // The field is measured across the longer edge, so a wide box has to
      // spread its blobs wider or they all bunch into the middle third and
      // merge into one shape.
      const aspect = size.width / Math.max(size.height, 1)

      for (let index = 0; index < total; index += 1) {
        const fx = 0.21 + index * 0.037
        const fy = 0.17 + index * 0.043
        state.balls[index * 2] =
          Math.sin(t * fx * 6.28 + index * 1.7) * 0.34 * aspect
        state.balls[index * 2 + 1] =
          Math.cos(t * fy * 6.28 + index * 2.3) * 0.28
      }

      // Eased, so the blob follows the pointer rather than teleporting with it.
      const chase = Math.min(1, 8 * (1 / 60))
      cursor.current.sx += (cursor.current.x - cursor.current.sx) * chase
      cursor.current.sy += (cursor.current.y - cursor.current.sy) * chase
      cursor.current.at += (cursor.current.want - cursor.current.at) * 0.08

      const { width, height, dpr } = size
      context.useProgram(quad.program)
      context.uniform2f(quad.uniform("uResolution"), width * dpr, height * dpr)
      context.uniform3fv(quad.uniform("uBase"), colorsRef.current.base)
      context.uniform3fv(quad.uniform("uTint"), colorsRef.current.tint)
      context.uniform1f(quad.uniform("uRadius"), radius)
      context.uniform1f(quad.uniform("uEdge"), edge)
      context.uniform1i(quad.uniform("uCount"), total)
      context.uniform2fv(quad.uniform("uBalls"), state.balls)
      context.uniform2f(
        quad.uniform("uPointer"),
        cursor.current.sx,
        cursor.current.sy
      )
      context.uniform1f(quad.uniform("uPointerStrength"), cursor.current.at)

      quad.paint(width, height, dpr)
    },
    [edge, radius, speed, total]
  )

  const teardown = React.useCallback((state: Scene) => {
    state.quad?.dispose()
  }, [])

  return (
    <div
      ref={rootRef}
      data-slot="metaballs"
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

export default Metaballs
