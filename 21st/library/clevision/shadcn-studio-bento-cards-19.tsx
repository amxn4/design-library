'use client'

import * as React from 'react'
import type { SVGAttributes } from 'react'
import { cn } from '@/lib/utils'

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

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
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

// ---- Orbiting ----

const orbitKeyframesCss = `
.animate-orbit {
  animation: orbit calc(var(--duration) * 1s) linear infinite;
}
@keyframes orbit {
  0% {
    transform: rotate(calc(var(--angle) * 1deg)) translateY(calc(var(--radius) * 1px)) rotate(calc(var(--angle) * -1deg));
  }
  100% {
    transform: rotate(calc(var(--angle) * 1deg + 360deg)) translateY(calc(var(--radius) * 1px)) rotate(calc((var(--angle) * -1deg) - 360deg));
  }
}
`

export interface OrbitingProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: React.ReactNode
  reverse?: boolean
  duration?: number
  delay?: number
  radius?: number
  dashed?: boolean
  dashedGap?: number
  path?: boolean
  speed?: number
  strokeColor?: string
  strokeWidth?: number
  startingAngle?: number
}

export function Orbiting({
  className,
  children,
  reverse,
  duration = 20,
  dashed = false,
  dashedGap = 4,
  radius = 160,
  path = true,
  speed = 1,
  strokeColor = 'var(--border)',
  strokeWidth = 2,
  startingAngle = 0,
  ...props
}: OrbitingProps) {
  const calculatedDuration = duration / speed

  return (
    <>
      {path && (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          version='1.1'
          className='pointer-events-none absolute inset-0 size-full'
        >
          <circle
            cx='50%'
            cy='50%'
            r={radius}
            fill='none'
            strokeDasharray={dashed ? `${dashedGap}` : ''}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      )}
      {React.Children.map(children, (child, index) => {
        const angle = (360 / React.Children.count(children)) * index + startingAngle

        return (
          <div
            style={
              {
                '--duration': calculatedDuration,
                '--radius': radius,
                '--angle': angle
              } as React.CSSProperties
            }
            className={cn(
              `animate-orbit absolute flex transform-gpu items-center justify-center rounded-full`,
              { '[animation-direction:reverse]': reverse },
              className
            )}
            {...props}
          >
            {child}
          </div>
        )
      })}
    </>
  )
}

// ---- Logo orbit ----
type LogoProps = string

export interface RingConfig {
  ringSize?: number
  logoSize?: number
  logos?: LogoProps[]
  duration?: number
  reverse?: boolean
  dashed?: boolean
}

export interface LogoOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  orbitData?: RingConfig[]
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  isometric?: boolean
  trigger?: 'default' | 'orbit' | 'hover'
  children?: React.ReactElement
}

const LogoOrbit = (props: LogoOrbitProps) => {
  const {
    orbitData: logoConfig,
    isometric = false,
    trigger = 'default',
    background = 'none',
    children,
    className,
    ...rest
  } = props

  const outerRing = logoConfig?.reduce(
    (max, ring) => ((ring.ringSize ?? 0) > (max?.ringSize ?? 0) ? ring : max),
    undefined as RingConfig | undefined
  )

  const containerSize = Math.max(124, (outerRing?.ringSize ?? 0) + (outerRing?.logoSize ?? 32))

  return (
    <div
      style={{
        height: containerSize,
        width: containerSize,
        ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' })
      }}
      className={cn('group relative flex flex-col items-center justify-center', className)}
      {...rest}
    >
      <style>{orbitKeyframesCss}</style>
      <IllustrationsBackground background={background} />
      {logoConfig?.map((ring, index) => (
        <Orbiting
          key={index}
          radius={(ring.ringSize ?? 100) / 2}
          duration={ring.duration}
          strokeWidth={1}
          dashed={ring.dashed}
          startingAngle={45}
          reverse={ring.reverse}
          className={cn({
            paused: trigger === 'default',
            'paused group-hover:running': trigger === 'hover'
          })}
        >
          {ring.logos?.map((logo, logoIndex) => (
            <span
              key={logoIndex}
              style={{
                height: ring.logoSize ?? 32,
                width: ring.logoSize ?? 32
              }}
              className='bg-background grid place-content-center rounded-full border p-2 shadow-sm'
            >
              <img src={logo} alt={`Logo ${logoIndex}`} className='dark:invert' />
            </span>
          ))}
        </Orbiting>
      ))}
      {children}
    </div>
  )
}


// ---- Logo ----
const Logo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg width='1em' height='1em' viewBox='0 0 328 329' fill='none' xmlns='http://www.w3.org/2000/svg' {...props}>
      <rect y='0.5' width='328' height='328' rx='164' fill='black' className='dark:fill-white' />
      <path
        d='M165.018 72.3008V132.771C165.018 152.653 148.9 168.771 129.018 168.771H70.2288'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <path
        d='M166.627 265.241L166.627 204.771C166.627 184.889 182.744 168.771 202.627 168.771L261.416 168.771'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='238.136'
        y1='98.8184'
        x2='196.76'
        y2='139.707'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='135.688'
        y1='200.957'
        x2='94.3128'
        y2='241.845'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='133.689'
        y1='137.524'
        x2='92.5566'
        y2='96.3914'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='237.679'
        y1='241.803'
        x2='196.547'
        y2='200.671'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
    </svg>
  )
}

// ---- Bento card ----
const outerLogos = [
  'https://cdn.21st.dev/assets/mirror/3b/3b816daf7bb32c03f49b79981766b5944b90d1e61851f6b400a323993e4e3ab4.png',
  'https://cdn.21st.dev/assets/mirror/f0/f06d06f886d2fda5fdd87ca459716a3dc32524bc40e582ea74c6ed66f243cca0.png',
  'https://cdn.21st.dev/assets/mirror/17/1711506c6ec7f461427b61236e6b6883312eed9dbe8694dbef069aee9524e6bd.png',
  'https://cdn.21st.dev/assets/mirror/aa/aa4a889588e0f5c64c09b7d83184374e7531cbd5563313d1e99b2fc823359294.png',
  'https://cdn.21st.dev/assets/mirror/72/723b641ad205a18be9cc2448caf762c5e5835f10c8292992124dbf2a1fb6e4f4.png',
  'https://cdn.21st.dev/assets/mirror/f0/f05fa30a1360744d67d8ad4a487988b681f36708a3d0c5df1a21ecd4231a185e.png'
]

const innerLogos = [
  'https://cdn.21st.dev/assets/mirror/bb/bb88f3681fe3c6d7c85f76156cce035c66396fc9414b4eb9eb2cca0721fd14b1.png',
  'https://cdn.21st.dev/assets/mirror/ad/ad7e97c81806fedbc8a3448a62f8ffac09a12e2d1c936e7058c1d8f58016cef1.png',
  'https://cdn.21st.dev/assets/mirror/e0/e0e1318480f1704e77b9eaf866b373549dd4c9eb3c37627afa957de2c88ea53b.png'
]

const Orbit12Illustration = () => {
  return (
    <LogoOrbit
      trigger='orbit'
      className='relative'
      orbitData={[
        {
          dashed: true,
          ringSize: 190,
          logos: outerLogos,
          logoSize: 36
        },
        {
          dashed: true,
          reverse: true,
          duration: 15,
          ringSize: 90,
          logoSize: 32,
          logos: innerLogos
        }
      ]}
    >
      <Logo className='z-1 size-9' />
    </LogoOrbit>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <Orbit12Illustration />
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
