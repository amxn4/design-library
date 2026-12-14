'use client'

import * as React from 'react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { useAnimate } from 'motion/react'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { cn } from '@/lib/utils'
import { SunMediumIcon, MoonIcon } from "lucide-react"

// ---- Carousel ----
type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      api?.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden"
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-4" : "pt-4",
        className
      )}
      {...props}
    />
  )
}

// ---- Card ----
function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

// ---- Blinking particles ----
interface MousePosition {
  x: number
  y: number
}

function MousePosition(): MousePosition {
  const [mousePosition, setMousePosition] = React.useState({
    x: 0,
    y: 0
  } as MousePosition)

  React.useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return mousePosition
}

interface BlinkingParticlesProps extends React.ComponentPropsWithoutRef<'div'> {
  className?: string
  quantity?: number
  staticity?: number
  ease?: number
  size?: number
  refresh?: boolean
  color?: string
  vx?: number
  vy?: number
  blinkSpeed?: number
  minOpacity?: number
  edgeBias?: number
}

function hexToRgb(hex: string): number[] {
  hex = hex.replace('#', '')

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map(char => char + char)
      .join('')
  }

  const hexInt = parseInt(hex, 16)
  const red = (hexInt >> 16) & 255
  const green = (hexInt >> 8) & 255
  const blue = hexInt & 255

  return [red, green, blue]
}

type Circle = {
  x: number
  y: number
  translateX: number
  translateY: number
  size: number
  alpha: number
  targetAlpha: number
  homeX: number
  homeY: number
  magnetism: number
  blinkSpeed: number
  blinkOffset: number
}

export const BlinkingParticles: React.FC<BlinkingParticlesProps> = ({
  className = '',
  quantity = 100,
  staticity = 50,
  ease = 50,
  size = 0.4,
  refresh = false,
  color = '#ffffff',
  vx = 0,
  vy = 0,
  blinkSpeed = 1,
  minOpacity = 0.2,
  edgeBias = 0,
  ...props
}) => {
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const canvasContainerRef = React.useRef(null as HTMLDivElement | null)
  const context = React.useRef(null as CanvasRenderingContext2D | null)
  const circles = React.useRef([] as Circle[])
  const mousePosition = MousePosition()
  const mouse = React.useRef({ x: 0, y: 0 } as { x: number; y: number })
  const canvasSize = React.useRef({ w: 0, h: 0 } as { w: number; h: number })
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1
  const rafID = React.useRef(null as number | null)
  const resizeTimeout = React.useRef(null as NodeJS.Timeout | null)
  const startTime = React.useRef(null as number | null)
  const cellQueue = React.useRef([] as { x: number; y: number }[])

  React.useEffect(() => {
    if (canvasRef.current) {
      context.current = canvasRef.current.getContext('2d')
    }

    initCanvas()
    rafID.current = window.requestAnimationFrame(animate)

    const handleResize = () => {
      if (resizeTimeout.current) {
        clearTimeout(resizeTimeout.current)
      }

      resizeTimeout.current = setTimeout(() => {
        initCanvas()
      }, 200)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      if (rafID.current != null) {
        window.cancelAnimationFrame(rafID.current)
      }

      if (resizeTimeout.current) {
        clearTimeout(resizeTimeout.current)
      }

      window.removeEventListener('resize', handleResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color])

  React.useEffect(() => {
    onMouseMove()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mousePosition.x, mousePosition.y])

  React.useEffect(() => {
    initCanvas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh])

  const initCanvas = () => {
    resizeCanvas()
    drawParticles()
  }

  const onMouseMove = () => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const { w, h } = canvasSize.current
      const x = mousePosition.x - rect.left - w / 2
      const y = mousePosition.y - rect.top - h / 2
      const inside = x < w / 2 && x > -w / 2 && y < h / 2 && y > -h / 2

      if (inside) {
        mouse.current.x = x
        mouse.current.y = y
      }
    }
  }

  const resizeCanvas = () => {
    if (canvasContainerRef.current && canvasRef.current && context.current) {
      canvasSize.current.w = canvasContainerRef.current.offsetWidth
      canvasSize.current.h = canvasContainerRef.current.offsetHeight

      canvasRef.current.width = canvasSize.current.w * dpr
      canvasRef.current.height = canvasSize.current.h * dpr
      canvasRef.current.style.width = `${canvasSize.current.w}px`
      canvasRef.current.style.height = `${canvasSize.current.h}px`
      context.current.scale(dpr, dpr)

      // Clear existing particles and create new ones with exact quantity
      circles.current = []
      cellQueue.current = []

      for (let i = 0; i < quantity; i++) {
        const circle = circleParams()

        drawCircle(circle)
      }
    }
  }

  // Random placement has no memory of where earlier particles landed, so it reliably throws
  // several into the same small area (real clumps, not just visual noise) while leaving other
  // spots empty. A jittered grid guarantees even spacing instead: the container is divided into
  // roughly `quantity` cells, at most one particle spawns per cell, and a small random jitter
  // inside each cell keeps the result looking organic rather than a rigid dot matrix. Every
  // cell always gets a chance at a particle — edgeBias only nudges each particle's position
  // outward within its own cell, it never removes cells, so no region (including right next to
  // the ring) is ever left completely empty.
  const CELL_JITTER_RATIO = 0.8
  const EDGE_PULL_RATIO = 0.35

  const buildCellQueue = (): { x: number; y: number }[] => {
    const { w, h } = canvasSize.current

    if (w <= 0 || h <= 0) {
      return [{ x: 0, y: 0 }]
    }

    const cols = Math.max(1, Math.round(Math.sqrt(quantity * (w / h))))
    const rows = Math.max(1, Math.ceil(quantity / cols))
    const cellW = w / cols
    const cellH = h / rows
    const centerX = w / 2
    const centerY = h / 2

    const cells: { col: number; row: number }[] = []

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        cells.push({ col, row })
      }
    }

    // Unbiased shuffle so, when the grid has a few more cells than particles, which ones get
    // dropped is random rather than always the same corner
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))

      ;[cells[i], cells[j]] = [cells[j], cells[i]]
    }

    return cells.slice(0, quantity).map(({ col, row }) => {
      const cellCenterX = col * cellW + cellW / 2
      const cellCenterY = row * cellH + cellH / 2

      const dirX = cellCenterX - centerX
      const dirY = cellCenterY - centerY
      const dirLength = Math.sqrt(dirX ** 2 + dirY ** 2) || 1
      const outwardX = dirX / dirLength
      const outwardY = dirY / dirLength

      const jitterX = (Math.random() - 0.5) * cellW * CELL_JITTER_RATIO
      const jitterY = (Math.random() - 0.5) * cellH * CELL_JITTER_RATIO
      const pullX = outwardX * edgeBias * cellW * EDGE_PULL_RATIO
      const pullY = outwardY * edgeBias * cellH * EDGE_PULL_RATIO

      return {
        x: cellCenterX + jitterX + pullX,
        y: cellCenterY + jitterY + pullY
      }
    })
  }

  const getGridSlot = () => {
    if (cellQueue.current.length === 0) {
      cellQueue.current = buildCellQueue()
    }

    return cellQueue.current.pop() ?? { x: canvasSize.current.w / 2, y: canvasSize.current.h / 2 }
  }

  const circleParams = (): Circle => {
    const gridSlot = getGridSlot()
    const x = Math.floor(gridSlot.x)
    const y = Math.floor(gridSlot.y)
    const translateX = 0
    const translateY = 0

    // Continuous range instead of the old two-step (size / size+1) split, so sizes vary
    // smoothly across the field rather than jumping between two fixed values
    const pSize = size + Math.random() * size
    const alpha = 0
    const targetAlpha = parseFloat((Math.random() * 0.6 + 0.1).toFixed(1))
    const magnetism = 0.1 + Math.random() * 4

    // Randomized per particle so the whole field doesn't pulse in unison
    const particleBlinkSpeed = (0.0008 + Math.random() * 0.001) * blinkSpeed
    const blinkOffset = Math.random() * Math.PI * 2

    return {
      x,
      y,
      translateX,
      translateY,
      size: pSize,
      alpha,
      targetAlpha,

      // The grid slot is "home" — the particle wanders a couple of px around it (see
      // animate()) instead of drifting off in a straight line, so the even spacing holds up
      // for as long as the field is on screen instead of only at the moment it spawns
      homeX: x,
      homeY: y,
      magnetism,
      blinkSpeed: particleBlinkSpeed,
      blinkOffset
    }
  }

  const rgb = hexToRgb(color)

  const drawCircle = (circle: Circle, update = false, renderAlpha?: number) => {
    if (context.current) {
      const { x, y, translateX, translateY, size } = circle
      const alpha = renderAlpha ?? circle.alpha

      context.current.translate(translateX, translateY)
      context.current.beginPath()
      context.current.arc(x, y, size, 0, 2 * Math.PI)
      context.current.fillStyle = `rgba(${rgb.join(', ')}, ${alpha})`
      context.current.fill()
      context.current.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (!update) {
        circles.current.push(circle)
      }
    }
  }

  const clearContext = () => {
    if (context.current) {
      context.current.clearRect(0, 0, canvasSize.current.w, canvasSize.current.h)
    }
  }

  const drawParticles = () => {
    clearContext()
    const particleCount = quantity

    for (let i = 0; i < particleCount; i++) {
      const circle = circleParams()

      drawCircle(circle)
    }
  }

  const remapValue = (value: number, start1: number, end1: number, start2: number, end2: number): number => {
    const remapped = ((value - start1) * (end2 - start2)) / (end1 - start1) + start2

    return remapped > 0 ? remapped : 0
  }

  const animate = (timestamp: number) => {
    if (startTime.current === null) {
      startTime.current = timestamp
    }

    const elapsed = timestamp - startTime.current

    clearContext()
    circles.current.forEach((circle: Circle, i: number) => {
      // Handle the alpha value
      const edge = [
        circle.x + circle.translateX - circle.size, // distance from left edge
        canvasSize.current.w - circle.x - circle.translateX - circle.size, // distance from right edge
        circle.y + circle.translateY - circle.size, // distance from top edge
        canvasSize.current.h - circle.y - circle.translateY - circle.size // distance from bottom edge
      ]

      const closestEdge = edge.reduce((a, b) => Math.min(a, b))

      const remapClosestEdge = parseFloat(remapValue(closestEdge, 0, 20, 0, 1).toFixed(2))

      if (remapClosestEdge > 1) {
        circle.alpha += 0.02

        if (circle.alpha > circle.targetAlpha) {
          circle.alpha = circle.targetAlpha
        }
      } else {
        circle.alpha = circle.targetAlpha * remapClosestEdge
      }

      // vx/vy pan the whole field by moving home itself, rather than the particle directly —
      // the spring pull below keeps each particle orbiting its (possibly moving) home instead
      // of wandering away and re-clustering with its neighbors over time
      circle.homeX += vx
      circle.homeY += vy
      circle.x += (circle.homeX - circle.x) * 0.02 + (Math.random() - 0.5) * 0.25
      circle.y += (circle.homeY - circle.y) * 0.02 + (Math.random() - 0.5) * 0.25
      circle.translateX += (mouse.current.x / (staticity / circle.magnetism) - circle.translateX) / ease
      circle.translateY += (mouse.current.y / (staticity / circle.magnetism) - circle.translateY) / ease

      const blink =
        minOpacity + (1 - minOpacity) * ((Math.sin(elapsed * circle.blinkSpeed + circle.blinkOffset) + 1) / 2)

      drawCircle(circle, true, circle.alpha * blink)

      // circle gets out of the canvas
      if (
        circle.x < -circle.size ||
        circle.x > canvasSize.current.w + circle.size ||
        circle.y < -circle.size ||
        circle.y > canvasSize.current.h + circle.size
      ) {
        // remove the circle from the array
        circles.current.splice(i, 1)

        // create a new circle
        const newCircle = circleParams()

        drawCircle(newCircle)
      }
    })
    rafID.current = window.requestAnimationFrame(animate)
  }

  return (
    <div
      className={cn('pointer-events-none absolute inset-0 size-full', className)}
      ref={canvasContainerRef}
      aria-hidden='true'
      {...props}
    >
      <canvas ref={canvasRef} className='size-full' />
    </div>
  )
}

// ---- Illustrations background ----
export type BackgroundProps = {
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
}

export const IllustrationsBackground = ({ background = 'none' }: BackgroundProps) => {
  return background !== 'none' ? (
    <div className='absolute top-1/2 left-1/2 size-full max-h-88 max-w-88 -translate-x-1/2 -translate-y-1/2'>
      {background === 'ripple' && (
        <>
          <div className='border-border animation-duration-[2s] absolute top-1/2 left-1/2 -z-1 size-18 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border opacity-70' />
          <div className='border-border animation-duration-[2s] absolute top-1/2 left-1/2 -z-1 size-15 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border [animation-delay:0.3s]' />
        </>
      )}

      {background === 'gradient' && (
        <div className='absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--muted-foreground),transparent_50%)] opacity-20' />
      )}

      {background === 'grid' && (
        <div className='absolute inset-0 bg-[linear-gradient(to_right,var(--color-muted)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-muted)_1px,transparent_1px)] mask-[radial-gradient(ellipse_35%_35%_at_50%_50%,#000_60%,transparent_100%)] bg-size-[36px_36px]' />
      )}

      {background === 'particles' && (
        <div className='absolute -inset-6 rounded-full max-sm:-inset-4'>
          <BlinkingParticles quantity={30} color='#808080' size={1} ease={45} staticity={40} edgeBias={0.8} />
        </div>
      )}
    </div>
  ) : null
}

// ---- Beam connection ----
type Curvature = number | [number, number]

export type BeamPathBuilder = (start: { x: number; y: number }, end: { x: number; y: number }) => string

// Under an isometric container (`rotateX/rotateZ`), the SVG drawing the beam is itself a
// descendant of that same rotated container, so it gets the same rotation applied again on
// paint. getBoundingClientRect() deltas already have that rotation baked in once (from the
// ambient transform), so drawing the path with them would rotate it a second time. Reading the
// container's own CSS transform and undoing it compensates for that without disturbing anchors
// that rely on their own `transform: translate(...)` for centering (getBoundingClientRect already
// resolves those correctly, unlike layout-only properties such as offsetLeft/offsetTop).
//
// This can't use DOMMatrix's own 3D `.inverse()`: a screen-space (x, y) delta only carries the
// x/y output of the container's 3D rotation — its z output was discarded by the browser's
// orthographic projection when painting. Full-matrix inversion assumes that missing z is 0, which
// is wrong (it generally isn't) and, since our rotation matrix is orthogonal, makes `.inverse()`
// equal to `.transpose()` — not what undoes the projection. What we actually want is the inverse
// of just the top-left 2x2 submatrix, i.e. the 2D map the rotation induces on points that started
// in the z=0 plane (which every element here does, before the container rotates it).
const getAmbientRotationInverse = (container: HTMLElement) => {
  const transform = getComputedStyle(container).transform

  if (!transform || transform === 'none') return null

  try {
    const { m11, m12, m21, m22 } = new DOMMatrix(transform)
    const det = m11 * m22 - m21 * m12

    if (!det) return null

    return (x: number, y: number) => ({
      x: (m22 * x - m21 * y) / det,
      y: (-m12 * x + m11 * y) / det
    })
  } catch {
    return null
  }
}

export interface ConnectionBeamProps {
  className?: string
  containerRef: React.RefObject<HTMLElement | null>
  fromRef: React.RefObject<HTMLElement | null>
  toRef: React.RefObject<HTMLElement | null>
  pathColor?: string
  pathWidth?: number
  pathOpacity?: number
  pathType?: 'solid' | 'dashed'
  pathDash?: number | string
  curvature?: Curvature
  bendAt?: number
  pathBuilder?: BeamPathBuilder
  restartKey?: string | number
  beamType?: 'gradient' | 'dot' | 'dash' | 'none'
  beamColor?: string
  beamSize?: number
  beamCount?: number
  dashGap?: number
  seamless?: boolean
  gradientStartColor?: string
  gradientStopColor?: string
  duration?: number
  speed?: number
  delay?: number
  travelRatio?: number
  reverse?: boolean
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
  active?: boolean
  visible?: boolean
  onMeasure?: (info: { pathLength: number; duration: number; travelRatio: number }) => void
}

interface BeamPlayback {
  time: number
  play: () => void
  pause: () => void
  stop: () => void
}

export const ConnectionBeam = (props: ConnectionBeamProps) => {
  const {
    className,
    containerRef,
    fromRef,
    toRef,
    pathColor = 'currentColor',
    pathWidth = 1,
    pathOpacity = 0.2,
    pathType = 'solid',
    pathDash = 4,
    curvature = 0,
    bendAt = 0.5,
    pathBuilder,
    restartKey,
    beamType = 'gradient',
    beamColor = 'var(--primary)',
    beamSize,
    beamCount = 1,
    dashGap,
    seamless = false,
    gradientStartColor = 'var(--destructive)',
    gradientStopColor = 'currentColor',
    duration,
    speed,
    delay = 0,
    travelRatio = 1,
    reverse = false,
    startXOffset = 0,
    startYOffset = 0,
    endXOffset = 0,
    endYOffset = 0,
    active = true,
    visible = true,
    onMeasure
  } = props

  const id = React.useId()
  const [scope, animate] = useAnimate()
  const pathRef = React.useRef(null as SVGPathElement | null)
  const gradientRef = React.useRef(null as SVGLinearGradientElement | null)
  const gradientPlaybackRef = React.useRef(null as BeamPlayback | null)
  const [pathD, setPathD] = React.useState('')
  const [pathLength, setPathLength] = React.useState(0)
  const [svgDimensions, setSvgDimensions] = React.useState({ width: 0, height: 0 })

  const [startBend, endBend] = Array.isArray(curvature) ? curvature : [curvature, curvature]

  const gradientCoordinates = reverse
    ? {
        x1: ['90%', '-10%'],
        x2: ['100%', '0%'],
        y1: ['0%', '0%'],
        y2: ['0%', '0%']
      }
    : {
        x1: ['10%', '110%'],
        x2: ['0%', '100%'],
        y1: ['0%', '0%'],
        y2: ['0%', '0%']
      }

  React.useEffect(() => {
    const updatePath = () => {
      if (containerRef.current && fromRef.current && toRef.current) {
        const container = containerRef.current

        setSvgDimensions({ width: container.offsetWidth, height: container.offsetHeight })

        const containerRect = container.getBoundingClientRect()
        const rectA = fromRef.current.getBoundingClientRect()
        const rectB = toRef.current.getBoundingClientRect()

        // Reference everything off the CENTERS of the (possibly rotated) rects, not their
        // top-left corners. A rotated rectangle's screen-space AABB has its corners shuffled by
        // the rotation (a nonlinear min/max), so corner-to-corner deltas don't correspond to any
        // consistent rotation of the pre-transform layout — but its AABB *center* always equals
        // the rotated position of the original center exactly, since the container rotates around
        // its own center (transform-origin: center). That keeps the center-to-center delta a
        // clean linear function of the container's rotation, which the inverse below can undo.
        const containerCenterX = containerRect.left + containerRect.width / 2
        const containerCenterY = containerRect.top + containerRect.height / 2

        let startX = rectA.left + rectA.width / 2 - containerCenterX
        let startY = rectA.top + rectA.height / 2 - containerCenterY
        let endX = rectB.left + rectB.width / 2 - containerCenterX
        let endY = rectB.top + rectB.height / 2 - containerCenterY

        const inverse = getAmbientRotationInverse(container)

        if (inverse) {
          const start = inverse(startX, startY)
          const end = inverse(endX, endY)

          startX = start.x
          startY = start.y
          endX = end.x
          endY = end.y
        }

        // Shift from container-center-relative back to container-top-left-relative, matching the
        // SVG's own local origin.
        startX += container.offsetWidth / 2 + startXOffset
        startY += container.offsetHeight / 2 + startYOffset
        endX += container.offsetWidth / 2 + endXOffset
        endY += container.offsetHeight / 2 + endYOffset

        if (pathBuilder) {
          setPathD(pathBuilder({ x: startX, y: startY }, { x: endX, y: endY }))

          return
        }

        const dx = endX - startX
        const dy = endY - startY

        // Bend in screen space (vertical offset), not perpendicular to the line — so beams
        // fanning out from a shared center in different directions all bow consistently
        // (positive curvature up, negative down) instead of tilting relative to each path's angle.
        const c1x = startX + dx * bendAt
        const c1y = startY + dy * bendAt - startBend
        const c2x = endX - dx * bendAt
        const c2y = endY - dy * bendAt - endBend

        setPathD(`M ${startX},${startY} C ${c1x},${c1y} ${c2x},${c2y} ${endX},${endY}`)
      }
    }

    const resizeObserver = new ResizeObserver(() => updatePath())

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    updatePath()

    return () => {
      resizeObserver.disconnect()
    }
  }, [
    containerRef,
    fromRef,
    toRef,
    startBend,
    endBend,
    bendAt,
    pathBuilder,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset
  ])

  React.useEffect(() => {
    if (pathRef.current && pathD) {
      setPathLength(pathRef.current.getTotalLength())
    }
  }, [pathD])

  // `duration` (explicit) always wins, unchanged from the original random-fallback behavior. `speed`
  // is an opt-in alternative for when travel time should scale with a beam's own measured length
  // instead of being a flat time shared across beams of different lengths (see `onMeasure` below for
  // how a caller can read this back to choreograph sibling beams, e.g. a relay that should only
  // depart once this beam's own trip has actually finished).
  const durationRef = React.useRef(duration ?? Math.random() * 3 + 4)

  const resolvedDuration = React.useMemo(() => {
    if (duration !== undefined) return duration
    if (speed !== undefined && pathLength > 0) return pathLength / speed

    return durationRef.current
  }, [duration, speed, pathLength])

  // When both `duration` (a shared total cycle) AND `speed` (this beam's own natural pace) are
  // given together, `resolvedDuration` is the fixed cycle every sibling beam in the relay shares,
  // while `dashTravelRatio` is the fraction of that cycle THIS beam actually needs to cover its own
  // length at `speed` — the rest is a hold. Sharing one literal `animation-duration` across every
  // beam in the relay (rather than each beam's own length-derived duration) is what keeps them
  // permanently in phase: CSS `infinite` animations replay on their own period with no per-lap
  // resync, so two beams with even slightly different periods drift apart after the first lap even
  // if their very first cycle was aligned via `animation-delay`. With `speed` alone (no `duration`),
  // `resolvedDuration` already equals this beam's own natural travel time, so the ratio is exactly 1
  // (marches for the whole cycle, no hold) — standalone (non-relay) `speed` usage is unaffected.
  const dashTravelRatio =
    speed === undefined || pathLength === 0 ? 1 : Math.min(1, Math.max(0.02, pathLength / speed / resolvedDuration))

  const onMeasureRef = React.useRef(onMeasure)

  onMeasureRef.current = onMeasure

  React.useEffect(() => {
    if (pathLength > 0) onMeasureRef.current?.({ pathLength, duration: resolvedDuration, travelRatio: dashTravelRatio })
  }, [pathLength, resolvedDuration, dashTravelRatio])

  // SMIL `begin`/`dur` offsets on an inline <svg> resolve against the browser's shared page
  // timeline (roughly, time since the page loaded), not against when this particular <svg>
  // happened to mount. Two beams with different `begin` values stay correctly spaced relative to
  // EACH OTHER, but which point in their shared cycle is showing at the moment someone actually
  // looks at the page is otherwise arbitrary - e.g. a beam with `delay={3}` can appear to fire
  // before one with no delay, simply because the page's clock was already partway through a cycle
  // when they came into view. Resetting this SVG's own clock to zero the instant it activates
  // gives its `begin`/`delay` offsets a real, known zero to count from, so the very first play
  // lines up the same way every later cycle already does.
  const hasSyncedClockRef = React.useRef(false)

  React.useEffect(() => {
    if (!active) {
      hasSyncedClockRef.current = false

      return
    }

    if (beamType === 'dot' && pathLength > 0 && !hasSyncedClockRef.current) {
      scope.current?.setCurrentTime(0)
      hasSyncedClockRef.current = true
    }
  }, [active, beamType, pathLength, scope])

  const travellerSize = beamSize ?? 3

  React.useEffect(() => {
    if (beamType !== 'gradient' || !gradientRef.current) return

    const playback = animate(
      gradientRef.current,
      {
        x1: gradientCoordinates.x1,
        x2: gradientCoordinates.x2,
        y1: gradientCoordinates.y1,
        y2: gradientCoordinates.y2
      },
      { delay, duration: resolvedDuration, ease: 'linear', repeat: Infinity, repeatDelay: 0 }
    )

    if (!active) playback.pause()

    gradientPlaybackRef.current = playback

    return () => playback.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beamType, reverse, resolvedDuration, delay, animate])

  React.useEffect(() => {
    const playback = gradientPlaybackRef.current

    if (!playback) return

    if (active) playback.play()
    else playback.pause()
  }, [active])

  // Before an <animateMotion>'s own `begin` time arrives, SMIL renders its target at the target's
  // un-animated default position - for a <circle> with no cx/cy, that's the SVG's (0,0) origin,
  // i.e. the container's top-left corner. With `begin={0}` that's a single imperceptible frame,
  // but a relay leg with a real `delay` (e.g. a hub-and-spoke illustration whose branches wait for
  // the spine to arrive) sits frozen at that origin for the full delay - up to several seconds -
  // every cycle. cx/cy or a static `transform` on the circle aren't a fix: `animateMotion` composes
  // its own translate on top of the element's existing position rather than replacing it, so any
  // nonzero fallback position there would double up with the path's own (already-absolute)
  // coordinates for the entire animation, not just the pre-begin window.
  //
  // Hiding it with a CSS `animation-delay` matched to this instance's own `begin` sidesteps that
  // entirely: opacity is 0 for exactly `begin` seconds (declarative, no JS timing race with SMIL's
  // internal clock), then flips to 1 right as the traveler starts actually moving off the origin.
  const dotRevealKeyframeName = `beam-dot-reveal-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const dotTravellers = pathLength > 0 && beamType === 'dot' && active && (
    <>
      <style>{`@keyframes ${dotRevealKeyframeName} { to { opacity: 1; } }`}</style>
      {Array.from({ length: Math.max(1, beamCount) }, (_, index) => {
        const begin = delay + (index * resolvedDuration) / Math.max(1, beamCount)

        // travelRatio < 1 reserves the tail of each `dur`-length cycle as a hold at the
        // endpoint (hidden behind the node sitting on top of it) instead of restarting
        // immediately - lets a beam wait out a sibling beam's own leg of a multi-hop
        // flow (e.g. hub -> spokes) so the whole trip stays a single sequential loop
        // instead of overlapping with the next one.
        const hasHold = travelRatio < 1
        const [from, to] = reverse ? ['1', '0'] : ['0', '1']

        const motionProps = {
          dur: `${resolvedDuration}s`,
          begin: `${begin}s`,
          repeatCount: 'indefinite',
          path: pathD,
          ...(reverse || hasHold
            ? {
                keyPoints: hasHold ? `${from};${to};${to}` : `${from};${to}`,
                keyTimes: hasHold ? `0;${travelRatio};1` : '0;1',
                calcMode: 'linear'
              }
            : {})
        }

        return (
          <g
            key={index}
            fill={beamColor}
            style={{ opacity: 0, animation: `${dotRevealKeyframeName} 0.01s linear ${Math.max(0, begin)}s forwards` }}
          >
            <circle r={travellerSize * 2} fillOpacity={0.15}>
              <animateMotion {...motionProps} />
            </circle>
            <circle r={travellerSize}>
              <animateMotion {...motionProps} />
            </circle>
          </g>
        )
      })}
    </>
  )

  // A short colored "chunk" riding a continuously-shifting stroke-dashoffset, producing a marching
  // dash that slides along the path — driven by CSS rather than SMIL, so it loops seamlessly without
  // the clock-sync dance `dot` needs. The dash length is proportional to the measured path length so
  // the chunk reads as a consistent proportion of the beam across illustrations of different scale,
  // while `beamSize` still lets a caller override it with a literal pixel value.
  const dashChunkLength = beamSize ?? Math.min(pathLength * 0.4, Math.max(12, pathLength * 0.12))

  // Without `dashGap`, the gap fills the rest of the path (chunk+gap === pathLength), so exactly one
  // chunk is visible per lap - the "single sliding segment" look. With `dashGap` set to a small fixed
  // pixel value, SVG's own stroke-dasharray tiling repeats "chunk gap" as many times as fits along the
  // path automatically, producing a continuous train of evenly-spaced dashes - the animation then only
  // needs to shift by ONE pattern period (not the whole pathLength) for the train to scroll seamlessly.
  // `seamless` slides the chunk in from fully before the path start to fully past the path end
  // (clipped by the path itself), so at a shared junction one beam's chunk shrinks away exactly as
  // the next one grows out, with no fade needed to hide the hard start/end of the dash. The extra
  // margin keeps the round caps from leaving a dot at either end.
  const seamMargin = seamless ? 2 : 0

  const dashGapLength = seamless ? pathLength + seamMargin * 2 : (dashGap ?? Math.max(1, pathLength - dashChunkLength))

  const dashPatternPeriod = dashGap !== undefined || seamless ? dashChunkLength + dashGapLength : pathLength
  const dashStartOffset = seamless ? dashChunkLength + seamMargin : dashPatternPeriod
  const dashEndOffset = seamless ? -(pathLength + seamMargin) : 0
  const dashFromOffset = reverse ? dashEndOffset : dashStartOffset
  const dashToOffset = reverse ? dashStartOffset : dashEndOffset

  // dashTravelRatio < 1 means this beam is part of a relay sharing one fixed cycle (`duration`) at
  // its own pace (`speed`) — it needs a per-instance keyframe (percentages can't come from a CSS
  // variable) that marches for its own slice of the cycle, then holds at the arrived offset for the
  // rest, instead of the plain shared `animate-beam-dash-move` utility that marches the full cycle.
  // The reset back to the start offset at the 0%/100% loop boundary is a hard jump, but it always
  // lands exactly on the source/destination node position, which sits visually on top of the beam.
  const dashKeyframeName = `beam-dash-relay-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const dashTravellers = pathLength > 0 && beamType === 'dash' && active && (
    <>
      {dashTravelRatio < 1 && (
        <style>{`@keyframes ${dashKeyframeName} { 0% { stroke-dashoffset: ${dashFromOffset}; } ${(dashTravelRatio * 100).toFixed(3)}% { stroke-dashoffset: ${dashToOffset}; } 100% { stroke-dashoffset: ${dashToOffset}; } }`}</style>
      )}
      {Array.from({ length: Math.max(1, beamCount) }, (_, index) => {
        const dashDelay = delay + (index * resolvedDuration) / Math.max(1, beamCount)

        return (
          <path
            key={`${index}-${restartKey ?? ''}`}
            d={pathD}
            stroke={beamColor}
            strokeWidth={Math.max(1, pathWidth + 0.5)}
            strokeLinecap='round'
            strokeDasharray={`${dashChunkLength} ${dashGapLength}`}
            className={dashTravelRatio < 1 ? undefined : 'animate-beam-dash-move'}
            style={
              dashTravelRatio < 1
                ? {
                    animationName: dashKeyframeName,
                    animationDuration: `${resolvedDuration}s`,
                    animationTimingFunction: 'linear',
                    animationIterationCount: 'infinite',
                    animationDelay: `${dashDelay}s`
                  }
                : ({
                    '--duration': `${resolvedDuration}s`,
                    '--beam-dash-from': dashFromOffset,
                    '--beam-dash-to': dashToOffset,
                    animationDelay: `${dashDelay}s`
                  } as React.CSSProperties)
            }
          />
        )
      })}
    </>
  )

  return (
    <svg
      ref={scope}
      fill='none'
      width={svgDimensions.width}
      height={svgDimensions.height}
      xmlns='http://www.w3.org/2000/svg'
      className={cn('pointer-events-none absolute top-0 left-0 transform-gpu stroke-2', className)}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
    >
      <path
        ref={pathRef}
        d={pathD}
        stroke={pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={pathOpacity}
        strokeLinecap='round'
        strokeDasharray={pathType === 'dashed' ? pathDash : undefined}
      />
      {/* Kept mounted (and animating) whenever `active`, independent of `visible` — hover reveals
          a beam already mid-cycle instead of restarting it, so hidden and revealed beams share one
          continuous loop. */}
      <g className={cn('transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0')}>
        {beamType === 'gradient' && (
          <path d={pathD} stroke={`url(#${id})`} strokeWidth={pathWidth} strokeOpacity='1' strokeLinecap='round' />
        )}
        {dotTravellers}
        {dashTravellers}
      </g>
      {beamType === 'gradient' && (
        <defs>
          <linearGradient
            ref={gradientRef}
            className='transform-gpu'
            id={id}
            gradientUnits='userSpaceOnUse'
            x1='0%'
            x2='0%'
            y1='0%'
            y2='0%'
          >
            <stop stopColor={gradientStartColor} stopOpacity='0' />
            <stop stopColor={gradientStartColor} />
            <stop offset='32.5%' stopColor={gradientStopColor} />
            <stop offset='100%' stopColor={gradientStopColor} stopOpacity='0' />
          </linearGradient>
        </defs>
      )}
    </svg>
  )
}

export interface BeamLine extends Omit<ConnectionBeamProps, 'containerRef' | 'fromRef' | 'toRef' | 'active'> {
  from: number
  to?: number
}

export interface BeamConnectionRenderProps {
  containerRef: React.RefObject<HTMLDivElement | null>
  active: boolean
  visible: boolean
}

export interface BeamConnectionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  sources?: React.ReactNode[]
  target?: React.ReactNode
  beams?: BeamLine[]
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  layout?: 'horizontal' | 'vertical'
  nodeClassName?: string
  targetClassName?: string
  isometric?: boolean
  trigger?: 'default' | 'beam' | 'hover'

  /**
   * With `sources`/`target` omitted, BeamConnection skips its built-in node grid and hands the
   * container ref + resolved `active` state to a custom layout instead — for illustrations whose
   * node arrangement doesn't fit the sources/target grid (e.g. a symmetric hub of nodes around a
   * center), while still getting the shared background/isometric/trigger plumbing for free.
   */
  children?: React.ReactNode | ((render: BeamConnectionRenderProps) => React.ReactNode)
  pathColor?: ConnectionBeamProps['pathColor']
  pathWidth?: ConnectionBeamProps['pathWidth']
  pathOpacity?: ConnectionBeamProps['pathOpacity']
  pathType?: ConnectionBeamProps['pathType']
  beamType?: ConnectionBeamProps['beamType']
  beamColor?: ConnectionBeamProps['beamColor']
  beamSize?: ConnectionBeamProps['beamSize']
  beamCount?: ConnectionBeamProps['beamCount']
  curvature?: ConnectionBeamProps['curvature']
  bendAt?: ConnectionBeamProps['bendAt']
  duration?: ConnectionBeamProps['duration']
  speed?: ConnectionBeamProps['speed']
  delay?: ConnectionBeamProps['delay']
  reverse?: ConnectionBeamProps['reverse']
}

export const BeamConnection = React.forwardRef<HTMLDivElement, BeamConnectionProps>((props, forwardedRef) => {
  const {
    sources,
    target,
    beams,
    background = 'none',
    layout = 'horizontal',
    nodeClassName,
    targetClassName,
    isometric = false,
    trigger = 'beam',
    className,
    style,
    children,
    pathColor,
    pathWidth,
    pathOpacity,
    pathType,
    beamType,
    beamColor,
    beamSize,
    beamCount,
    curvature,
    bendAt,
    duration,
    speed,
    delay,
    reverse,
    ...rest
  } = props

  const isCustomLayout = sources === undefined && target === undefined

  const containerRef = React.useRef(null as HTMLDivElement | null)
  const [isHovering, setIsHovering] = React.useState(false)

  // 'hover' keeps the beam animation running (`active`) at all times so it never restarts from
  // scratch on hover — only its on-screen visibility (`visible`) follows the hover state.
  const active = trigger !== 'default'
  const visible = trigger === 'hover' ? isHovering : active

  const sourceRefs = React.useMemo(
    () => (sources ?? []).map(() => React.createRef() as { current: HTMLDivElement | null }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sources?.length]
  )

  const targetRef = React.useRef(null as HTMLDivElement | null)

  const sharedBeamProps = {
    pathColor,
    pathWidth,
    pathOpacity,
    pathType,
    beamType,
    beamColor,
    beamSize,
    beamCount,
    curvature,
    bendAt,
    duration,
    speed,
    delay,
    reverse,
    active,
    visible
  }

  const resolvedBeams: BeamLine[] = isCustomLayout
    ? []
    : (beams ?? (sources ?? []).map((_, index) => ({ from: index })))

  return (
    <div
      ref={node => {
        containerRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      }}
      style={{ ...style, ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' }) }}
      className={cn(
        'relative',
        !isCustomLayout && ['flex items-center justify-between gap-5', { 'flex-col': layout === 'vertical' }],
        className
      )}
      onMouseEnter={() => trigger === 'hover' && setIsHovering(true)}
      onMouseLeave={() => trigger === 'hover' && setIsHovering(false)}
      {...rest}
    >
      <IllustrationsBackground background={background} />
      {isCustomLayout ? (
        typeof children === 'function' ? (
          children({ containerRef, active, visible })
        ) : (
          children
        )
      ) : (
        <>
          <div className={cn('z-1 flex gap-4', layout === 'vertical' ? 'flex-row' : 'flex-col')}>
            {sources?.map((source, index) => (
              <div
                key={index}
                ref={sourceRefs[index]}
                className={cn(
                  'bg-background grid size-10 place-content-center rounded-xl border p-2 shadow-sm',
                  nodeClassName
                )}
              >
                {source}
              </div>
            ))}
          </div>
          <div
            ref={targetRef}
            className={cn('bg-background z-1 grid place-content-center rounded-xl border shadow-sm', targetClassName)}
          >
            {target}
          </div>
          {resolvedBeams.map((beam, index) => {
            const { from, to, ...beamOverrides } = beam
            const fromRef = sourceRefs[from]

            if (!fromRef) return null

            const toRef = to === undefined ? targetRef : (sourceRefs[to] ?? targetRef)

            return (
              <ConnectionBeam
                key={index}
                containerRef={containerRef}
                fromRef={fromRef}
                toRef={toRef}
                {...sharedBeamProps}
                {...beamOverrides}
              />
            )
          })}
          {typeof children !== 'function' ? children : null}
        </>
      )}
    </div>
  )
})

BeamConnection.displayName = 'BeamConnection'

// ---- Bento card ----
const themes = [
  {
    name: 'Default',
    img: 'https://cdn.21st.dev/assets/mirror/cf/cfee017b83af0ac7392411485428c93a68649a7992527b69c035e1f491142288.png'
  },
  {
    name: 'Clean Slate',
    img: 'https://cdn.21st.dev/assets/mirror/bb/bba21e850f8e606924c6f3778abb5443e0dc74929a91932c2085ea7b5c2de0e1.png'
  },
  {
    name: 'Ghibli Studio',
    img: 'https://cdn.21st.dev/assets/mirror/bf/bf3af2c3ec4d3f1b8dc19993fd7026a5ca5015cef7b25d42116e7957550e75ae.png'
  },
  {
    name: 'Marvel',
    img: 'https://cdn.21st.dev/assets/mirror/e5/e5b84f0f4599e54d79f8f9705c6bcf70e8749cf808ab9fa89b698df3b0697932.png'
  },
  {
    name: 'Summer',
    img: 'https://cdn.21st.dev/assets/mirror/0d/0d591fbadf2d864e4faedc79a20fb4bdf3b5ce95bf1faf35d8766365c380d95a.png'
  },
  {
    name: 'Claude',
    img: 'https://cdn.21st.dev/assets/mirror/69/692e6e6bdb6759c9fe08f454953d0b5b5f892e8b3026b06f69dd46c213dd51a0.png'
  }
]

const WIDE_WIDTH = 320

const useSlotWidth = (ref: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref])

  return width
}

const ThemeToggleIllustration = ({ wide }: { wide: boolean }) => {
  const div1Ref = useRef(null as HTMLDivElement | null)
  const div2Ref = useRef(null as HTMLDivElement | null)
  const div3Ref = useRef(null as HTMLDivElement | null)
  const span1Ref = useRef(null as HTMLSpanElement | null)
  const span2Ref = useRef(null as HTMLSpanElement | null)
  const span3Ref = useRef(null as HTMLSpanElement | null)

  return (
    <BeamConnection
      key={wide ? 'wide' : 'stacked'}
      className={cn('flex w-full max-w-118 flex-1 items-center gap-4', wide ? 'justify-between' : 'flex-col')}
    >
      {({ containerRef, active }) => (
        <>
          <div className={cn('flex', wide ? 'flex-col gap-15.5' : 'gap-36.5')}>
            <div
              ref={div2Ref}
              className='bg-background z-2 flex size-10.5 items-center justify-center gap-3 rounded-xl border font-medium whitespace-nowrap shadow-sm dark:bg-white dark:text-black'
            >
              <SunMediumIcon className='size-5 shrink-0' />
            </div>
            <div
              ref={div3Ref}
              className='dark:bg-background dark:text-foreground z-2 flex size-10.5 items-center justify-center gap-3 rounded-xl border bg-black font-medium whitespace-nowrap text-white shadow-sm'
            >
              <MoonIcon className='size-5 shrink-0' />
            </div>
          </div>

          <div className={cn('flex', wide ? 'flex-col gap-12.75' : 'gap-23')}>
            <span ref={span1Ref} className='size-0.5' />
            <span ref={span2Ref} className='size-0.5' />
            <span ref={span3Ref} className='size-0.5' />
          </div>

          <div ref={div1Ref} className={cn('relative flex items-center', wide && 'h-52.5')}>
            <Carousel
              opts={{
                align: 'center',
                loop: true,
                slidesToScroll: 1
              }}
              orientation='vertical'
              plugins={[Autoplay({ delay: 3000, stopOnInteraction: false })]}
              className={cn('z-2', wide && 'bg-card')}
            >
              <CarouselContent className={cn('z-2 max-h-50 px-px', wide && '-mt-7')}>
                {themes.map(theme => (
                  <CarouselItem key={theme.name} className={cn(wide && 'basis-1/2 pt-7')}>
                    <div className='bg-card flex items-center gap-3 rounded-xl border px-3 py-2'>
                      <div className='size-6.25 shrink-0 rounded border'>
                        <img src={theme.img} alt={theme.name} className='h-full w-full rounded object-contain' />
                      </div>
                      <span className='whitespace-nowrap'>{theme.name}</span>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {wide && (
                <div className='from-card pointer-events-none absolute inset-x-0 -top-2 h-[30%] bg-linear-to-b to-transparent' />
              )}
              <div className='from-card pointer-events-none absolute inset-x-0 -bottom-2 h-[30%] bg-linear-to-t to-transparent' />
            </Carousel>
          </div>

          {!wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div1Ref}
              toRef={span2Ref}
              startYOffset={-80}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={div1Ref}
              toRef={span2Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={span1Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {!wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={span1Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={span3Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {!wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span2Ref}
              toRef={span3Ref}
              reverse
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span1Ref}
              toRef={div2Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {!wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span1Ref}
              toRef={div2Ref}
              reverse
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span3Ref}
              toRef={div3Ref}
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
          {!wide && (
            <ConnectionBeam
              containerRef={containerRef}
              fromRef={span3Ref}
              toRef={div3Ref}
              reverse
              className='text-primary z-0'
              duration={4}
              active={active}
            />
          )}
        </>
      )}
    </BeamConnection>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const slotRef = useRef(null as HTMLDivElement | null)
  const width = useSlotWidth(slotRef)
  const wide = width === 0 || width >= WIDE_WIDTH

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className={cn(
        'relative flex min-h-0 flex-1 justify-center overflow-hidden',
        wide ? 'items-center' : 'items-start'
      )}
    >
      <ThemeToggleIllustration wide={wide} />
      {!wide && (
        <div
          className={cn(
            'from-card pointer-events-none absolute inset-x-0 z-10 h-12 to-transparent',
            illustrationPosition === 'top' ? 'bottom-0 bg-linear-to-t' : 'top-0 bg-linear-to-b'
          )}
        />
      )}
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
