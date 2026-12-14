'use client'

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent as ReactFocusEvent, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type SVGProps } from 'react'
import { cn } from 'cn'
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, MenuIcon, SigmaIcon, XIcon } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from 'motion/react'

// A unit circle: axes through its centre, a radius r at an angle, and the angle θ marked
const AxiomDoodleCircle = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 84 84' fill='none' aria-hidden {...props}>
      <circle cx='42' cy='42' r='30' stroke='currentColor' strokeWidth='1.3' />
      <path d='M4 42 H80 M42 4 V80' stroke='currentColor' strokeWidth='0.8' strokeDasharray='2 4' />
      <path d='M42 42 L63 21' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
      <circle cx='63' cy='21' r='2.4' fill='currentColor' />
      <path d='M54 42 A12 12 0 0 0 50.5 33.5' stroke='currentColor' strokeWidth='1' />
      <text x='56' y='38' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='9'>
        θ
      </text>
      <text x='48' y='26' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
        r
      </text>
    </svg>
  )
}

// A parabola on a pair of axes, with its vertex marked
const AxiomDoodleParabola = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 92 76' fill='none' aria-hidden {...props}>
      <path d='M6 66 H88 M46 72 V4' stroke='currentColor' strokeWidth='0.9' strokeLinecap='round' />
      <path d='M84 63 l4 3 -4 3 M43 8 l3 -4 3 4' stroke='currentColor' strokeWidth='0.9' strokeLinejoin='round' />
      <path d='M14 10 Q46 106 78 10' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
      <circle cx='46' cy='58' r='2.2' fill='currentColor' />
      <text x='80' y='60' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
        x
      </text>
      <text x='50' y='12' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
        y
      </text>
    </svg>
  )
}

// A right triangle with its sides named and the angle θ marked
const AxiomDoodleTriangle = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 96 76' fill='none' aria-hidden {...props}>
      <path d='M8 66 H86 V12 Z' stroke='currentColor' strokeWidth='1.3' strokeLinejoin='round' />
      <path d='M78 66 V58 H86' stroke='currentColor' strokeWidth='1' />
      <path d='M30 66 A22 22 0 0 0 26 54' stroke='currentColor' strokeWidth='1' />
      <text x='34' y='62' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
        θ
      </text>
      <text x='44' y='75' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
        a
      </text>
      <text x='90' y='42' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
        b
      </text>
      <text x='38' y='34' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
        c
      </text>
    </svg>
  )
}

// Two vectors from one point and their sum, closing the parallelogram with dashed sides
const AxiomDoodleVectors = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 92 70' fill='none' aria-hidden {...props}>
      <path d='M30 12 L84 26 M58 54 L84 26' stroke='currentColor' strokeWidth='0.9' strokeDasharray='2 4' />
      <path d='M4 40 L30 12 M4 40 L58 54 M4 40 L84 26' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
      <path
        d='M24 13 l6 -1 -1 6 M51 50 l7 4 -6 3 M77 24 l7 2 -5 5'
        stroke='currentColor'
        strokeWidth='1.1'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <text x='8' y='22' fill='currentColor' fontFamily='serif' fontStyle='italic' fontWeight='600' fontSize='11'>
        u
      </text>
      <text x='26' y='62' fill='currentColor' fontFamily='serif' fontStyle='italic' fontWeight='600' fontSize='11'>
        v
      </text>
    </svg>
  )
}

// Four periods of a sine, so sliding it left by half its width loops without a seam
const AxiomWaveLine = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 200 20' preserveAspectRatio='none' fill='none' aria-hidden {...props}>
      <path
        d='M0 10 Q12.5 1 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 T175 10 T200 10'
        stroke='currentColor'
        strokeWidth='2.2'
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

/**
 * Everything a buyer of this hero swaps for their own: brand, palette, navigation, copy, the board's dials and the
 * four formulas. Each formula's coloured letters can be dragged, and the drawing under it answers in the same colour
 */

const BRAND = {
  name: 'Axiom'
}

/**
 * The palette by role. index.tsx hands these to the CSS, and the canvas draws with the same values, so one edit
 * re-themes both. `vars` are the three letter colours: first, second and third letter of every formula
 */
const THEME = {
  // The page: white paper and the ink printed on it
  board: '#ffffff',
  ink: '#111418',
  soft: '#4a5260',
  grey: '#5b6472',
  line: 'rgba(17, 20, 24, 0.08)',

  // The brand colour, for action and emphasis only: the headline's accent word, the main button, focus rings, the logo
  primary: '#1d4ed8',

  // The letters' colours, used only inside the formula card. Orange, blue, magenta: vivid enough to tell apart on
  // white, and each a different lightness
  vars: ['#e8590c', '#2563eb', '#c2255c']
}

const NAV = {
  links: [
    { label: 'Courses', href: '#' },
    { label: 'Topics', href: '#' },
    { label: 'For schools', href: '#' },
    { label: 'Pricing', href: '#' }
  ],
  signIn: { label: 'Sign in', href: '#' }
}

const HERO = {
  // One line on a wide screen; `accent` is set in italic in the second letter colour, with a wave drawn under it
  headline: 'See the maths move.',
  accent: 'move.',

  // Two lines on a wide screen
  subtext:
    'Drag any letter in a formula and the graph redraws itself as you move it. Waves, throws, pendulums and money, understood instead of memorised.',
  primary: { label: 'Start learning free', href: '#' },
  secondary: { label: 'Explore topics', href: '#' }
}

/**
 * Small maths sketches and results scattered in the empty margins either side of the headline, faint and slowly
 * drifting. `x` and `y` place each one's centre as a percentage of the headline's area, so none reaches the card;
 * `size` is its width in px, `tilt` its angle in degrees. Only on screens wide enough to have margins
 */
const DOODLES: {
  kind: 'triangle' | 'circle' | 'parabola' | 'vectors' | 'formula'
  text?: string
  x: number
  y: number
  size?: number
  tilt: number
}[] = [
  { kind: 'triangle', x: 9, y: 14, size: 84, tilt: -6 },
  { kind: 'formula', text: 'a² + b² = c²', x: 16, y: 52, tilt: 3 },
  { kind: 'parabola', x: 6, y: 80, size: 78, tilt: 4 },
  { kind: 'formula', text: 'sin²θ + cos²θ = 1', x: 21, y: 94, tilt: -3 },
  { kind: 'circle', x: 90, y: 12, size: 76, tilt: 0 },
  { kind: 'formula', text: '∫ 2x dx = x² + C', x: 84, y: 48, tilt: -3 },
  { kind: 'vectors', x: 93, y: 80, size: 80, tilt: 5 },
  { kind: 'formula', text: 'F = ma', x: 79, y: 94, tilt: 2 }
]

const BOARD = {
  // Pixels of drag that move a letter through its whole range. Lower = more sensitive
  dragRange: 260,

  // Seconds the demo spends on one letter, out to its demo value and back
  demoLetter: 3.4,

  // Pause between two letters in the demo, seconds
  demoGap: 0.5,

  // true: once the demo has shown every letter it moves on to the next formula
  autoAdvance: true,

  // How quickly the drawing catches up with a letter, 0–1 per frame. Higher = snappier, lower = more glide
  follow: 0.14,

  // How long a ghost of the old curve lingers while a letter moves, ms. 0 turns the long-exposure trails off
  trail: 950,

  // Most ghosts on screen at once
  trailCount: 8,

  // Seconds a new formula takes to draw itself across the board
  drawOn: 1.2,

  // Chalk glow around the main lines, 0–1
  glow: 0.6
}

type FormulaPartType =
  | { kind: 'sym'; text: string }
  | { kind: 'op'; text: string }
  | { kind: 'var'; index: number }
  | { kind: 'frac'; top: FormulaPartType[]; bottom: FormulaPartType[] }
  | { kind: 'root'; body: FormulaPartType[] }
  | { kind: 'sup'; body: FormulaPartType[] }

type ParamType = {
  symbol: string
  name: string
  min: number
  max: number
  step: number

  // Where the letter rests, and where the demo takes it before bringing it back
  value: number
  demo: number
  format: (value: number) => string

  // The line under the formula while this letter is being moved; it sees every letter's value
  insight: (values: number[]) => string
}

type TopicType = {
  id: 'wave' | 'projectile' | 'pendulum' | 'growth'

  // The formula's name in maths, on its tab
  tab: string

  // A question students ask, set over the formula; the graph is its answer
  question: string

  // The answer under the formula while no letter is in play
  summary: string
  formula: FormulaPartType[]
  params: ParamType[]
}

// Formula builders: an italic symbol, upright text, a draggable letter, a fraction, a square root, a power
const sym = (text: string): FormulaPartType => ({ kind: 'sym', text })
const op = (text: string): FormulaPartType => ({ kind: 'op', text })
const letter = (index: number): FormulaPartType => ({ kind: 'var', index })

const frac = (top: FormulaPartType[], bottom: FormulaPartType[]): FormulaPartType => ({ kind: 'frac', top, bottom })

const root = (body: FormulaPartType[]): FormulaPartType => ({ kind: 'root', body })
const sup = (body: FormulaPartType[]): FormulaPartType => ({ kind: 'sup', body })

// Surface gravity of a few worlds, so a gravity value can be named
const WORLDS = [
  { name: 'the Moon', g: 1.62 },
  { name: 'Mars', g: 3.71 },
  { name: 'Earth', g: 9.81 },
  { name: 'Jupiter', g: 24.79 }
]

const nearestWorld = (g: number) =>
  WORLDS.reduce((best, world) => (Math.abs(world.g - g) < Math.abs(best.g - g) ? world : best))

const period = (length: number, g: number) => 2 * Math.PI * Math.sqrt(length / g)

const money = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`

const TOPICS: TopicType[] = [
  {
    id: 'wave',
    tab: 'Sine wave',
    question: 'What happens to a wave when ω gets bigger?',
    summary: 'A sine wave is just a point going round a circle, written down over time.',
    formula: [sym('y'), op(' = '), letter(0), op(' sin('), letter(1), sym('x'), op(' + '), letter(2), op(')')],
    params: [
      {
        symbol: 'A',
        name: 'Amplitude',
        min: 0.3,
        max: 1.6,
        step: 0.01,
        value: 1,
        demo: 1.55,
        format: value => value.toFixed(2),
        insight: () => 'A sets the size of the circle, so the wave stands exactly that tall.'
      },
      {
        symbol: 'ω',
        name: 'Frequency',
        min: 0.6,
        max: 3.2,
        step: 0.05,
        value: 1.2,
        demo: 2.9,
        format: value => value.toFixed(2),
        insight: () => 'ω spins the circle faster, so the waves crowd closer together.'
      },
      {
        symbol: 'φ',
        name: 'Phase',
        min: 0,
        max: 2,
        step: 0.01,
        value: 0,
        demo: 1,
        format: value => `${value.toFixed(2)}π`,
        insight: () => 'φ only changes where the point starts on the circle. The wave keeps its shape.'
      }
    ]
  },
  {
    id: 'projectile',
    tab: 'Projectile range',
    question: 'Why does a 45° throw fly the farthest?',
    summary: 'How far it lands depends on three things only: speed, angle and gravity.',
    formula: [sym('R'), op(' = '), frac([letter(0), sup([op('2')]), op(' sin 2'), letter(1)], [letter(2)])],
    params: [
      {
        symbol: 'v',
        name: 'Speed',
        min: 5,
        max: 30,
        step: 0.5,
        value: 16,
        demo: 26,
        format: value => `${value.toFixed(1)} m/s`,
        insight: () => 'v is squared: throw twice as fast and it lands four times as far.'
      },
      {
        symbol: 'θ',
        name: 'Angle',
        min: 10,
        max: 80,
        step: 1,
        value: 35,
        demo: 72,
        format: value => `${Math.round(value)}°`,
        insight: values => {
          const angle = Math.round(values[1])

          if (Math.abs(angle - 45) <= 1) return '45° flies furthest: that is where sin 2θ peaks.'

          return `${angle}° lands in exactly the same spot as ${90 - angle}°. Try it.`
        }
      },
      {
        symbol: 'g',
        name: 'Gravity',
        min: 1.6,
        max: 24.8,
        step: 0.1,
        value: 9.8,
        demo: 1.6,
        format: value => `${value.toFixed(1)} m/s²`,
        insight: values => {
          const world = nearestWorld(values[2])
          const ratio = 9.81 / values[2]

          if (world.name === 'Earth') return 'This is Earth’s pull. Weaken it and the same throw sails further.'

          return `With gravity like ${world.name}’s, the same throw flies ${ratio.toFixed(1)}× as far as on Earth.`
        }
      }
    ]
  },
  {
    id: 'pendulum',
    tab: 'Pendulum period',
    question: 'Why does a longer pendulum swing slower?',
    summary: 'The weight of the bob isn’t in the formula. Heavy or light, it keeps the same time.',
    formula: [sym('T'), op(' = 2π'), root([frac([letter(0)], [letter(1)])])],
    params: [
      {
        symbol: 'L',
        name: 'Length',
        min: 0.25,
        max: 2.5,
        step: 0.05,
        value: 1,
        demo: 2.4,
        format: value => `${value.toFixed(2)} m`,
        insight: values =>
          `L sits under a square root: four times longer is only twice as slow. One swing: ${period(values[0], values[1]).toFixed(2)} s.`
      },
      {
        symbol: 'g',
        name: 'Gravity',
        min: 1.6,
        max: 24.8,
        step: 0.1,
        value: 9.8,
        demo: 1.6,
        format: value => `${value.toFixed(1)} m/s²`,
        insight: values =>
          `With gravity like ${nearestWorld(values[1]).name}’s, one swing takes ${period(values[0], values[1]).toFixed(2)} s.`
      }
    ]
  },
  {
    id: 'growth',
    tab: 'Compound interest',
    question: 'Why does saved money grow faster every year?',
    summary: 'Small, steady growth bends into a curve that climbs faster every single year.',
    formula: [sym('A'), op(' = '), letter(0), op('(1 + '), letter(1), op(')'), sup([letter(2)])],
    params: [
      {
        symbol: 'P',
        name: 'Start with',
        min: 100,
        max: 5000,
        step: 50,
        value: 1000,
        demo: 4000,
        format: money,
        insight: () => 'Start with more and the whole curve scales up. Its shape never changes.'
      },
      {
        symbol: 'r',
        name: 'Rate a year',
        min: 1,
        max: 15,
        step: 0.5,
        value: 7,
        demo: 14,
        format: value => `${value.toFixed(1)}%`,
        insight: values =>
          `At ${values[1].toFixed(1)}% a year, money doubles about every ${(72 / values[1]).toFixed(1)} years: the rule of 72.`
      },
      {
        symbol: 'n',
        name: 'Years',
        min: 1,
        max: 40,
        step: 1,
        value: 20,
        demo: 40,
        format: value => `${Math.round(value)} yrs`,
        insight: values => {
          const growth = (1 + values[1] / 100) ** Math.round(values[2])

          return `After ${Math.round(values[2])} years it is worth ${money(values[0] * growth)}, ${growth.toFixed(1)}× what went in.`
        }
      }
    ]
  }
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// A remainder that stays positive, so marks drifting past zero wrap round instead of flipping sign
const mod = (value: number, size: number) => ((value % size) + size) % size

// Holds a value inside its letter's range and on its step, without floating-point tails like 1.2000000002
const snapTo = (value: number, param: ParamType) => {
  const stepped = Math.round((clamp(value, param.min, param.max) - param.min) / param.step) * param.step + param.min

  return Number(clamp(stepped, param.min, param.max).toFixed(4))
}

// The next round number (1, 2 or 5 times a power of ten) at or above `raw`, for axis ticks
const niceStep = (raw: number) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-6)))

  return [1, 2, 5, 10].map(factor => factor * power).find(step => step >= raw) ?? 10 * power
}

type BoxType = { x: number; y: number; w: number; h: number }

/**
 * What a scene carries from frame to frame. Motion is accumulated as phase rather than read off the clock, so a
 * letter that changes speed mid-swing bends the motion instead of making it jump
 */
type SceneStateType = {
  time: number
  phase: number
  cycles: number
  tickAt: number
  flight: number
  sweep: number
  scale: number
  yMax: number
  still: boolean

  // The colour the main line is drawn in: the letter being moved, or ink when none is
  pen: string
}

type SceneType = {
  advance: (state: SceneStateType, values: number[], dt: number, box: BoxType) => void
  draw: (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], state: SceneStateType, em: number[]) => void
  ghost: (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], state: SceneStateType, phase: number) => void
}

const createSceneState = (): SceneStateType => ({
  time: 0,
  phase: 0,
  cycles: 0,
  tickAt: -10,
  flight: 0,
  sweep: 0,
  scale: 0,
  yMax: 0,
  still: false,
  pen: THEME.ink
})

const TAU = Math.PI * 2
const MATH_FONT = '"STIX Two Text", "Times New Roman", serif'
const MONO_FONT = '"DM Mono", ui-monospace, monospace'
const [AMBER, CORAL, MINT] = THEME.vars

const tint = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16)

  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

const faint = (alpha: number) => tint(THEME.ink, alpha)

const segment = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
}

const stroke = (ctx: CanvasRenderingContext2D, color: string, width: number, dash: number[] = []) => {
  ctx.setLineDash(dash)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.setLineDash([])
}

// A chalk line: two wide faint passes make the glow, then the line itself on top
const chalk = (ctx: CanvasRenderingContext2D, color: string | CanvasGradient, width: number) => {
  if (BOARD.glow > 0) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.globalAlpha *= 0.05 * BOARD.glow
    ctx.lineWidth = width + 12
    ctx.stroke()
    ctx.globalAlpha *= 2.4
    ctx.lineWidth = width + 4
    ctx.stroke()
    ctx.restore()
  }

  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, glow = false) => {
  if (glow) {
    ctx.beginPath()
    ctx.arc(x, y, radius * 3.2, 0, TAU)
    ctx.fillStyle = tint(color, 0.08 * BOARD.glow)
    ctx.fill()
  }

  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = color
  ctx.fill()
}

const arrow = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string) => {
  const angle = Math.atan2(y2 - y1, x2 - x1)

  segment(ctx, x1, y1, x2, y2)
  stroke(ctx, color, 1.6)
  ctx.beginPath()
  ctx.moveTo(x2 - 7 * Math.cos(angle - 0.45), y2 - 7 * Math.sin(angle - 0.45))
  ctx.lineTo(x2, y2)
  ctx.lineTo(x2 - 7 * Math.cos(angle + 0.45), y2 - 7 * Math.sin(angle + 0.45))
  stroke(ctx, color, 1.6)
}

// A drafting dimension: the measured line with a short stop across each end
const dimension = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string) => {
  const across = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2
  const dx = Math.cos(across) * 5
  const dy = Math.sin(across) * 5

  segment(ctx, x1, y1, x2, y2)
  stroke(ctx, color, 1)
  ctx.beginPath()
  ctx.moveTo(x1 - dx, y1 - dy)
  ctx.lineTo(x1 + dx, y1 + dy)
  ctx.moveTo(x2 - dx, y2 - dy)
  ctx.lineTo(x2 + dx, y2 + dy)
  stroke(ctx, color, 1)
}

// A letter in the formula's own italic, so the drawing and the formula read as one piece of typesetting
const symbol = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'center'
) => {
  ctx.font = `italic 400 19px ${MATH_FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

const label = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left',
  size = 11
) => {
  ctx.font = `400 ${size}px ${MONO_FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

const withAlpha = (ctx: CanvasRenderingContext2D, alpha: number, paint: () => void) => {
  ctx.save()
  ctx.globalAlpha *= alpha
  paint()
  ctx.restore()
}

// A line that is strong where it starts and fades as it runs right, like a trace that has just been written
const fadeRight = (ctx: CanvasRenderingContext2D, from: number, to: number, color: string) => {
  const gradient = ctx.createLinearGradient(from, 0, to, 0)

  gradient.addColorStop(0, color)
  gradient.addColorStop(0.65, tint(color, 0.7))
  gradient.addColorStop(1, tint(color, 0.12))

  return gradient
}

/**
 * A measuring bracket that rides along with marks drifting right (crests of a wave): it fades in after it wraps
 * back to `start` and out before it leaves, so it never visibly jumps
 */
const riding = (offset: number, span: number, start: number) => {
  const at = start + mod(offset - start, span)
  const progress = (at - start) / span

  return { at, fade: clamp(Math.min(progress, 1 - progress) / 0.14, 0, 1) }
}

const defaultsOf = (id: TopicType['id']) => TOPICS.find(topic => topic.id === id)!.params.map(param => param.value)

// Waves: a point goes round a circle and its height, written down over time, is the sine wave

const WAVE_SPEED = 1.25

const waveLayout = (box: BoxType) => {
  const unit = Math.min(box.h * 0.25, box.w * 0.095)
  const rMax = unit * 1.6
  const cx = box.x + rMax + 4
  const x0 = cx + rMax + Math.max(36, box.w * 0.05)

  return { unit, rMax, cx, cy: box.y + box.h / 2, x0, x1: box.x + box.w, c: (box.x + box.w - x0) * 0.09 }
}

const wavePath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], phase: number) => {
  const [amplitude, omega, phi] = values
  const layout = waveLayout(box)
  const angle = phase + phi * Math.PI
  const radius = amplitude * layout.unit
  const speed = omega * WAVE_SPEED

  ctx.beginPath()

  for (let x = layout.x0; x <= layout.x1 + 1; x += 2) {
    const y = layout.cy - radius * Math.sin(angle - (speed * (x - layout.x0)) / layout.c)

    if (x === layout.x0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const wave: SceneType = {
  advance: (state, values, dt) => {
    state.phase += dt * values[1] * WAVE_SPEED
  },
  draw: (ctx, box, values, state, em) => {
    const [amplitude, omega, phi] = values
    const layout = waveLayout(box)
    const { cx, cy, x0, x1, rMax } = layout
    const radius = amplitude * layout.unit
    const angle = state.phase + phi * Math.PI
    const lambda = (TAU * layout.c) / (omega * WAVE_SPEED)

    // Axes, with ticks every quarter wavelength so the spacing itself shows the frequency
    segment(ctx, cx - rMax - 4, cy, x1, cy)
    stroke(ctx, faint(0.14), 1)
    segment(ctx, cx, cy - rMax - 4, cx, cy + rMax + 4)
    stroke(ctx, faint(0.1), 1)
    segment(ctx, x0, cy - rMax - 4, x0, cy + rMax + 4)
    stroke(ctx, faint(0.14), 1)

    for (let x = x0 + lambda / 4; x < x1 - 4; x += lambda / 4) {
      segment(ctx, x, cy - 3, x, cy + 3)
      stroke(ctx, faint(0.22), 1)
    }

    label(ctx, 'time →', x1, cy + 16, faint(0.4), 'right')

    ctx.beginPath()
    ctx.arc(cx, cy, rMax, 0, TAU)
    stroke(ctx, faint(0.09), 1, [2, 5])

    // A: the circle's size is the wave's height
    withAlpha(ctx, em[0], () => {
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, TAU)
      stroke(ctx, tint(AMBER, 0.85), 1.3)
      segment(ctx, x0, cy - radius, x1, cy - radius)
      stroke(ctx, tint(AMBER, 0.3), 1, [3, 6])
      segment(ctx, x0, cy + radius, x1, cy + radius)
      stroke(ctx, tint(AMBER, 0.3), 1, [3, 6])
      dimension(ctx, x1 - 20, cy, x1 - 20, cy - radius, AMBER)
      symbol(ctx, 'A', x1 - 34, cy - radius / 2, AMBER)
    })

    // ω: one wavelength, bracketed between two crests as they ride past
    withAlpha(ctx, em[1], () => {
      const crest = mod(angle - Math.PI / 2, TAU) * (layout.c / (omega * WAVE_SPEED))
      const span = riding(crest, lambda, (x1 - x0) * 0.04)
      const left = x0 + span.at
      const right = left + lambda
      const room = clamp((x1 - 40 - right) / 40, 0, 1)
      const y = cy - radius - 18

      withAlpha(ctx, span.fade * room, () => {
        segment(ctx, left, cy - radius, left, y)
        stroke(ctx, tint(CORAL, 0.45), 1, [2, 3])
        segment(ctx, right, cy - radius, right, y)
        stroke(ctx, tint(CORAL, 0.45), 1, [2, 3])
        dimension(ctx, left, y, right, y, CORAL)
        symbol(ctx, 'λ', (left + right) / 2, y - 13, CORAL)
        dot(ctx, left, cy - radius, 3, CORAL)
        dot(ctx, right, cy - radius, 3, CORAL)
      })
    })

    // φ: where the point starts on the circle
    withAlpha(ctx, em[2], () => {
      const start = phi * Math.PI

      segment(ctx, cx, cy, cx + radius * Math.cos(start), cy - radius * Math.sin(start))
      stroke(ctx, tint(MINT, 0.8), 1.2, [4, 4])
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, -start, true)
      stroke(ctx, MINT, 1.3)
      symbol(ctx, 'φ', cx + 38 * Math.cos(Math.max(start / 2, 0.3)), cy - 38 * Math.sin(Math.max(start / 2, 0.3)), MINT)
    })

    const px = cx + radius * Math.cos(angle)
    const py = cy - radius * Math.sin(angle)

    segment(ctx, cx, cy, px, py)
    stroke(ctx, faint(0.6), 1.2)
    segment(ctx, px, py, x0, py)
    stroke(ctx, faint(0.4), 1, [3, 4])

    wavePath(ctx, box, values, state.phase)
    chalk(ctx, fadeRight(ctx, x0, x1, state.pen), 2.6)

    dot(ctx, cx, cy, 2.5, faint(0.5))
    dot(ctx, px, py, 5, THEME.ink, true)
    dot(ctx, x0, py, 3.5, THEME.ink, true)
  },
  ghost: (ctx, box, values, state, phase) => {
    const layout = waveLayout(box)

    wavePath(ctx, box, values, phase)
    stroke(ctx, state.pen, 1)
    ctx.beginPath()
    ctx.arc(layout.cx, layout.cy, values[0] * layout.unit, 0, TAU)
    stroke(ctx, tint(AMBER, 0.6), 1)
  }
}

// Projectiles: one throw, its range read off the ground, the camera pulling back when it flies out of frame

const flightOf = ([speed, degrees, gravity]: number[]) => {
  const angle = (degrees * Math.PI) / 180

  return {
    angle,
    range: (speed * speed * Math.sin(2 * angle)) / gravity,
    peak: (speed * Math.sin(angle)) ** 2 / (2 * gravity),
    time: (2 * speed * Math.sin(angle)) / gravity
  }
}

const BASE_THROW = flightOf(defaultsOf('projectile'))

const throwLayout = (box: BoxType) => ({
  ox: box.x + 26,
  ground: box.y + box.h - 18,
  width: box.w - 26 - 64,
  height: box.h - 66
})

const heightAt = (values: number[], x: number) => {
  const [speed, degrees, gravity] = values
  const angle = (degrees * Math.PI) / 180

  return x * Math.tan(angle) - (gravity * x * x) / (2 * speed * speed * Math.cos(angle) ** 2)
}

const throwPath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], scale: number, upTo = 1) => {
  const layout = throwLayout(box)
  const range = flightOf(values).range

  ctx.beginPath()

  for (let i = 0; i <= 90; i++) {
    const x = (range * upTo * i) / 90
    const px = layout.ox + x * scale
    const py = layout.ground - heightAt(values, x) * scale

    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
}

const projectile: SceneType = {
  advance: (state, values, dt, box) => {
    const flight = flightOf(values)
    const layout = throwLayout(box)

    // The default throw fills about 60% of the width; a longer or higher one pulls the camera back to fit
    const fit = Math.min((layout.width * 0.96) / flight.range, (layout.height * 0.92) / flight.peak)
    const target = Math.min((layout.width * 0.6) / BASE_THROW.range, (layout.height * 0.7) / BASE_THROW.peak, fit)

    // The camera eases in, but never lags behind a throw that is outgrowing the frame
    state.scale = Math.min(state.scale ? state.scale + (target - state.scale) * 0.07 : target, fit)
    state.flight += dt / clamp(flight.time * 0.7, 1.1, 2.8)

    if (state.flight > 1.45) state.flight = 0
  },
  draw: (ctx, box, values, state, em) => {
    const [speed, , gravity] = values
    const flight = flightOf(values)
    const layout = throwLayout(box)
    const { ox, ground } = layout
    const scale = state.scale
    const landX = ox + flight.range * scale
    const step = niceStep(80 / scale)

    segment(ctx, box.x, ground, box.x + box.w, ground)
    stroke(ctx, faint(0.24), 1)

    for (let metres = step; ox + metres * scale < box.x + box.w - 16; metres += step) {
      const x = ox + metres * scale

      segment(ctx, x, ground, x, ground + 4)
      stroke(ctx, faint(0.3), 1)
      label(ctx, `${metres} m`, x, ground + 15, faint(0.38), 'center', 10)
    }

    throwPath(ctx, box, values, scale)
    stroke(ctx, faint(0.22), 1, [2, 5])

    const along = state.still ? 1 : Math.min(state.flight, 1)

    throwPath(ctx, box, values, scale, along)
    chalk(ctx, state.pen, 2.6)

    // The answer: the range, marked on the ground
    segment(ctx, ox, ground, landX, ground)
    stroke(ctx, faint(0.7), 2)
    segment(ctx, landX, ground - 6, landX, ground + 6)
    stroke(ctx, THEME.ink, 1.4)

    // Beside the landing mark rather than over it, where the ball comes down; on the left of it near the edge
    const roomRight = landX < box.x + box.w - 110

    label(
      ctx,
      `R = ${flight.range.toFixed(1)} m`,
      roomRight ? landX + 16 : landX - 22,
      ground - 16,
      THEME.ink,
      roomRight ? 'left' : 'right',
      12
    )

    if (!state.still && state.flight > 1) {
      const k = (state.flight - 1) / 0.45

      ctx.beginPath()
      ctx.arc(landX, ground, 4 + k * 22, 0, TAU)
      stroke(ctx, faint(0.55 * (1 - k)), 1.2)
    }

    // θ: the launch angle
    withAlpha(ctx, em[1], () => {
      ctx.beginPath()
      ctx.arc(ox, ground, 38, 0, -flight.angle, true)
      stroke(ctx, CORAL, 1.3)
      symbol(ctx, 'θ', ox + 54 * Math.cos(flight.angle / 2), ground - 54 * Math.sin(flight.angle / 2), CORAL)
    })

    // v: the launch speed, as an arrow whose length is the speed
    withAlpha(ctx, em[0], () => {
      const length = 30 + speed * 2.8
      const tipX = ox + length * Math.cos(flight.angle)
      const tipY = ground - length * Math.sin(flight.angle)

      arrow(ctx, ox, ground, tipX, tipY, AMBER)
      symbol(ctx, 'v', tipX - 14 * Math.sin(flight.angle), tipY - 14 * Math.cos(flight.angle), AMBER)
    })

    const at = state.still ? 0.5 : Math.min(state.flight, 1)
    const bx = ox + flight.range * at * scale
    const by = ground - heightAt(values, flight.range * at) * scale

    // g: the pull on the ball, longer when gravity is stronger
    withAlpha(ctx, em[2], () => {
      const length = 12 + gravity * 1.5

      arrow(ctx, bx, by + 10, bx, by + 10 + length, MINT)
      symbol(ctx, 'g', bx + 14, by + 10 + length / 2, MINT, 'left')
    })

    dot(ctx, ox, ground, 3, faint(0.6))
    dot(ctx, bx, by, 5.5, THEME.ink, true)
  },
  ghost: (ctx, box, values, state) => {
    throwPath(ctx, box, values, state.scale)
    stroke(ctx, state.pen, 1)
  }
}

// Pendulums: the bob swings, and its swing is written out beside it as a trace with one period bracketed

const SWING = 0.4
const TRACE_SECONDS = 6
const MAX_LENGTH = TOPICS.find(topic => topic.id === 'pendulum')!.params[0].max

const periodOf = (length: number, gravity: number) => TAU * Math.sqrt(length / gravity)

const swingLayout = (box: BoxType) => {
  const width = clamp(box.w * 0.3, 130, 380)
  const pivotY = box.y + 10
  const reach = box.h - 46

  return {
    width,
    pivotX: box.x + width * 0.55,
    pivotY,
    scale: reach / MAX_LENGTH,
    tx0: box.x + width + 28,
    tx1: box.x + box.w,
    tcy: pivotY + reach * 0.55,
    amp: Math.min(box.h * 0.26, 96)
  }
}

const tracePath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], phase: number) => {
  const layout = swingLayout(box)
  const period = periodOf(values[0], values[1])
  const perSecond = (layout.tx1 - layout.tx0) / TRACE_SECONDS

  ctx.beginPath()

  for (let x = layout.tx0; x <= layout.tx1 + 1; x += 2) {
    const ago = (x - layout.tx0) / perSecond
    const y = layout.tcy - Math.cos(phase - (TAU * ago) / period) * layout.amp

    if (x === layout.tx0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const pendulum: SceneType = {
  advance: (state, values, dt) => {
    state.time += dt
    state.phase += (dt * TAU) / periodOf(values[0], values[1])

    const cycles = Math.floor(state.phase / TAU)

    if (cycles !== state.cycles) {
      state.cycles = cycles
      state.tickAt = state.time
    }
  },
  draw: (ctx, box, values, state, em) => {
    const [length, gravity] = values
    const layout = swingLayout(box)
    const { pivotX, pivotY, tx0, tx1, tcy, amp } = layout
    const period = periodOf(length, gravity)
    const swing = SWING * Math.cos(state.phase)
    const rod = length * layout.scale
    const bobX = pivotX + rod * Math.sin(swing)
    const bobY = pivotY + rod * Math.cos(swing)
    const perSecond = (tx1 - tx0) / TRACE_SECONDS

    // The ceiling it hangs from, hatched like a textbook diagram
    segment(ctx, pivotX - 34, pivotY, pivotX + 34, pivotY)
    stroke(ctx, faint(0.4), 1)

    for (let i = -3; i <= 4; i++) {
      segment(ctx, pivotX + i * 9, pivotY, pivotX + i * 9 - 6, pivotY - 6)
      stroke(ctx, faint(0.2), 1)
    }

    segment(ctx, pivotX, pivotY, pivotX, pivotY + rod + 20)
    stroke(ctx, faint(0.1), 1, [2, 5])
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, rod, Math.PI / 2 - SWING, Math.PI / 2 + SWING)
    stroke(ctx, faint(0.26), 1, [2, 4])

    // L: the length, measured beside the swing
    withAlpha(ctx, em[0], () => {
      const x = Math.max(box.x + 22, pivotX - rod * Math.sin(SWING) - 30)

      dimension(ctx, x, pivotY, x, pivotY + rod, AMBER)
      symbol(ctx, 'L', x - 14, pivotY + rod / 2, AMBER)
    })

    segment(ctx, pivotX, pivotY, bobX, bobY)
    stroke(ctx, faint(0.8), 1.5)
    dot(ctx, pivotX, pivotY, 3, THEME.ink)

    // A ring leaves the bob at the end of every full swing, so the period can be felt as a beat
    const since = state.time - state.tickAt

    if (!state.still && since < 0.9) {
      ctx.beginPath()
      ctx.arc(bobX, bobY, 10 + since * 34, 0, TAU)
      stroke(ctx, faint(0.5 * (1 - since / 0.9)), 1.2)
    }

    dot(ctx, bobX, bobY, 9.5, THEME.ink, true)

    // g: the pull on the bob
    withAlpha(ctx, em[1], () => {
      const pull = 12 + gravity * 1.4

      arrow(ctx, bobX, bobY + 15, bobX, bobY + 15 + pull, MINT)
      symbol(ctx, 'g', bobX + 13, bobY + 15 + pull / 2, MINT, 'left')
    })

    // The trace: the swing over the last few seconds, newest on the left
    segment(ctx, tx0, tcy, tx1, tcy)
    stroke(ctx, faint(0.14), 1)
    segment(ctx, tx0, tcy - amp - 6, tx0, tcy + amp + 6)
    stroke(ctx, faint(0.14), 1)
    label(ctx, 'time →', tx1, tcy + amp + 14, faint(0.4), 'right')

    const traceY = tcy - Math.cos(state.phase) * amp

    segment(ctx, bobX, bobY, tx0, traceY)
    stroke(ctx, faint(0.22), 1, [3, 4])

    tracePath(ctx, box, values, state.phase)
    chalk(ctx, fadeRight(ctx, tx0, tx1, state.pen), 2.6)
    dot(ctx, tx0, traceY, 3.5, THEME.ink, true)

    // T: one full period between two peaks, riding along with the trace
    const peak = (mod(state.phase, TAU) / TAU) * period * perSecond
    const span = riding(peak, period * perSecond, (tx1 - tx0) * 0.05)
    const left = tx0 + span.at
    const right = left + period * perSecond
    const room = clamp((tx1 - 30 - right) / 40, 0, 1)
    const y = tcy - amp - 18

    withAlpha(ctx, span.fade * room, () => {
      segment(ctx, left, tcy - amp, left, y)
      stroke(ctx, faint(0.35), 1, [2, 3])
      segment(ctx, right, tcy - amp, right, y)
      stroke(ctx, faint(0.35), 1, [2, 3])
      dimension(ctx, left, y, right, y, faint(0.8))
      label(ctx, `T = ${period.toFixed(2)} s`, (left + right) / 2, y - 12, THEME.ink, 'center', 12)
    })
  },
  ghost: (ctx, box, values, state, phase) => {
    tracePath(ctx, box, values, phase)
    stroke(ctx, state.pen, 1)
  }
}

// Growth: a bar per year, each split into what was put in and what it has earned, under the curve they make

const moneyBoardScenes = (value: number) => {
  if (value >= 10000) return `$${Math.round(value / 1000)}k`
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`

  return `$${Math.round(value)}`
}

const growthLayout = (box: BoxType) => ({
  left: box.x + 52,
  right: box.x + box.w - 6,
  top: box.y + 18,
  bottom: box.y + box.h - 22
})

const growthPath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], yMax: number) => {
  const [principal, rate, years] = values
  const layout = growthLayout(box)
  const slot = (layout.right - layout.left) / (years + 1)

  ctx.beginPath()

  for (let i = 0; i <= 120; i++) {
    const k = (years * i) / 120
    const x = layout.left + slot * (k + 0.5)
    const y = layout.bottom - ((principal * (1 + rate / 100) ** k) / yMax) * (layout.bottom - layout.top)

    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const growth: SceneType = {
  advance: (state, values, dt) => {
    const [principal, rate, years] = values
    const target = principal * (1 + rate / 100) ** years * 1.18

    state.yMax = state.yMax ? state.yMax + (target - state.yMax) * 0.08 : target
    state.sweep += dt / 3.6

    if (state.sweep > 1.3) state.sweep = 0
  },
  draw: (ctx, box, values, state, em) => {
    const [principal, rate, years] = values
    const { left, right, top, bottom } = growthLayout(box)
    const yAt = (value: number) => bottom - (value / state.yMax) * (bottom - top)
    const slot = (right - left) / (years + 1)
    const xAt = (k: number) => left + slot * (k + 0.5)
    const barW = Math.min(slot * 0.56, 26)
    const valueAt = (k: number) => principal * (1 + rate / 100) ** k
    const final = valueAt(years)
    const step = niceStep(state.yMax / 4)

    for (let value = step; value < state.yMax; value += step) {
      segment(ctx, left, yAt(value), right, yAt(value))
      stroke(ctx, faint(0.06), 1)
      label(ctx, moneyBoardScenes(value), left - 12, yAt(value), faint(0.38), 'right', 10)
    }

    segment(ctx, left, bottom, right, bottom)
    stroke(ctx, faint(0.24), 1)

    // Every doubling of what went in, so the shortening gaps between them show the curve speeding up
    for (let times = 2; principal * times < state.yMax; times *= 2) {
      segment(ctx, left, yAt(principal * times), right, yAt(principal * times))
      stroke(ctx, faint(0.16), 1, [2, 6])
      label(ctx, `×${times}`, left + 6, yAt(principal * times) - 9, faint(0.45), 'left', 10)
    }

    for (let k = 0; k <= Math.ceil(years - 0.001); k++) {
      const shown = clamp(years - k + 1, 0, 1)
      const x = xAt(k) - barW / 2

      withAlpha(ctx, shown, () => {
        ctx.fillStyle = tint(AMBER, 0.12 + 0.2 * em[0])
        ctx.fillRect(x, yAt(principal), barW, bottom - yAt(principal))
        ctx.fillStyle = tint(CORAL, 0.14 + 0.3 * em[1])
        ctx.fillRect(x, yAt(valueAt(k)), barW, yAt(principal) - yAt(valueAt(k)))
      })
    }

    // P: what went in, as a line across every bar
    withAlpha(ctx, em[0], () => {
      segment(ctx, left, yAt(principal), right, yAt(principal))
      stroke(ctx, tint(AMBER, 0.75), 1, [4, 4])
      symbol(ctx, 'P', left + 8, yAt(principal) - 13, AMBER, 'left')
    })

    // r: the earned part of the bars
    withAlpha(ctx, em[1], () => {
      const k = Math.max(years * 0.55, 0.5)

      symbol(ctx, 'r', xAt(k) - barW, (yAt(valueAt(k)) + yAt(principal)) / 2, CORAL, 'right')
    })

    // n: how many years, measured along the floor
    withAlpha(ctx, em[2], () => {
      dimension(ctx, xAt(0), bottom + 11, xAt(years), bottom + 11, MINT)
      ctx.fillStyle = THEME.board
      ctx.fillRect((xAt(0) + xAt(years)) / 2 - 10, bottom + 2, 20, 18)
      symbol(ctx, 'n', (xAt(0) + xAt(years)) / 2, bottom + 11, MINT)
      ctx.strokeStyle = tint(MINT, 0.9)
      ctx.lineWidth = 1.2
      ctx.strokeRect(xAt(years) - barW / 2 - 2.5, yAt(final) - 2.5, barW + 5, bottom - yAt(final) + 2.5)
    })

    growthPath(ctx, box, values, state.yMax)
    chalk(ctx, state.pen, 2.6)

    const finalX = xAt(years)

    label(
      ctx,
      `$${Math.round(final).toLocaleString('en-US')}`,
      finalX,
      yAt(final) - 16,
      THEME.ink,
      finalX > right - 40 ? 'right' : 'center',
      12
    )

    if (!state.still && state.sweep <= 1) {
      const k = state.sweep * years

      segment(ctx, xAt(k), yAt(valueAt(k)), xAt(k), bottom)
      stroke(ctx, faint(0.18), 1)
      dot(ctx, xAt(k), yAt(valueAt(k)), 4.5, THEME.ink, true)
    }
  },
  ghost: (ctx, box, values, state) => {
    growthPath(ctx, box, values, state.yMax)
    stroke(ctx, state.pen, 1)
  }
}

const SCENES: Record< TopicType['id'], SceneType> = { wave, projectile, pendulum, growth }

type Props = {
  topic: number
  values: number[]
  active: number | null
  reduceMotion: boolean
}

type GhostType = { values: number[]; phase: number; born: number }

// How long the outgoing drawing fades before the next formula starts drawing itself on, ms
const FADE_OUT = 260

// Space under the drawing, so labels on its bottom edge are not cut off
const FOOT = 16

const toRgb = (hex: string) => [16, 8, 0].map(shift => (parseInt(hex.slice(1), 16) >> shift) & 255)

const toHex = (rgb: number[]) => `#${rgb.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')}`

/**
 * The drawing under the formula. One 2D canvas, redrawn every frame while it is on screen: the values glide toward
 * the letters' values, and while they move, faint copies of the old curve linger like a long exposure
 */
const FormulaCanvas = ({ topic, values, active, reduceMotion }: Props) => {
  // Refs
  const wrapRef = useRef< HTMLDivElement>(null)
  const canvasRef = useRef< HTMLCanvasElement>(null)
  const latestRef = useRef({ topic, values, active, reduceMotion })

  useEffect(() => {
    latestRef.current = { topic, values, active, reduceMotion }
  }, [topic, values, active, reduceMotion])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')

    if (!wrap || !canvas || !ctx) return

    // The outgoing drawing is copied here on a topic change, so it can fade while the next one draws on
    const snapshot = document.createElement('canvas')
    const snapshotCtx = snapshot.getContext('2d')

    let width = 0
    let height = 0
    let padLeft = 0
    let padRight = 0
    let dpr = 1
    let frame = 0
    let last = performance.now()
    let onScreen = true
    let shown = latestRef.current.topic
    let state = createSceneState()
    let smooth = latestRef.current.values.slice()
    let em = smooth.map(() => 1)
    let ghosts: GhostType[] = []
    let lastGhost = { at: 0, values: smooth.slice() }
    let pen = toRgb(THEME.ink)

    // The first drawing is there in full from the first frame, so it arrives with the card; later topics draw on
    let switchAt = -Infinity

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const style = getComputedStyle(wrap)

      width = rect.width
      height = rect.height
      padLeft = parseFloat(style.getPropertyValue('--axm-draw-left')) || 0
      padRight = parseFloat(style.getPropertyValue('--axm-draw-right')) || 0
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      snapshot.width = canvas.width
      snapshot.height = canvas.height
    }

    // The drawing lines up with the text around it; index.css sets its side padding per layout
    const boxOf = () => ({ x: padLeft, y: 14, w: width - padLeft - padRight, h: height - 14 - FOOT })

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      const props = latestRef.current
      const box = boxOf()

      last = now

      if (props.topic !== shown) {
        snapshotCtx?.clearRect(0, 0, snapshot.width, snapshot.height)
        snapshotCtx?.drawImage(canvas, 0, 0)
        shown = props.topic
        state = createSceneState()
        smooth = props.values.slice()
        em = smooth.map(() => 1)
        ghosts = []
        lastGhost = { at: now, values: smooth.slice() }
        switchAt = props.reduceMotion ? -Infinity : now
      }

      const topicDef = TOPICS[shown]
      const scene = SCENES[topicDef.id]

      smooth = smooth.map((value, i) => value + ((props.values[i] ?? value) - value) * BOARD.follow)
      em = em.map((value, i) => value + ((props.active === null || props.active === i ? 1 : 0.4) - value) * 0.12)

      // A ghost is dropped each time the drawing has moved a little, and fades out over BOARD.trail
      if (BOARD.trail > 0 && !props.reduceMotion) {
        const moved = topicDef.params.some(
          (param, i) => Math.abs(smooth[i] - lastGhost.values[i]) / (param.max - param.min) > 0.025
        )

        if (moved && now - lastGhost.at > 60) {
          ghosts.push({ values: smooth.slice(), phase: state.phase, born: now })
          ghosts = ghosts.slice(-BOARD.trailCount)
          lastGhost = { at: now, values: smooth.slice() }
        }

        ghosts = ghosts.filter(ghost => now - ghost.born < BOARD.trail)
      }

      // The curve takes the colour of the letter in play, easing over a few frames, so the eye goes from the letter to
      // what it changes; with no letter in play it is ink
      const target = toRgb(props.active === null ? THEME.ink : THEME.vars[props.active])

      pen = pen.map((channel, i) => channel + (target[i] - channel) * 0.12)
      state.pen = toHex(pen)
      state.still = props.reduceMotion
      scene.advance(state, smooth, props.reduceMotion ? 0 : dt, box)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const since = now - switchAt

      if (since < FADE_OUT) {
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.globalAlpha = since < 0 ? 0 : 1 - since / FADE_OUT
        ctx.drawImage(snapshot, 0, 0)
        ctx.restore()
      } else {
        const progress = Math.min((since - FADE_OUT) / (BOARD.drawOn * 1000), 1)
        const reveal = 1 - (1 - progress) ** 3
        const edge = reveal * width

        ctx.save()

        if (reveal < 1) {
          ctx.beginPath()
          ctx.rect(0, 0, edge, height)
          ctx.clip()
        }

        ghosts.forEach(ghost => {
          ctx.save()
          ctx.globalAlpha = (1 - (now - ghost.born) / BOARD.trail) ** 2 * 0.2
          scene.ghost(ctx, box, ghost.values, state, ghost.phase)
          ctx.restore()
        })

        scene.draw(ctx, box, smooth, state, em)
        ctx.restore()

        // The pen's leading edge while it draws on: a soft band of the second letter colour that fades as it finishes
        if (reveal < 1) {
          const glow = ctx.createLinearGradient(edge - 80, 0, edge, 0)

          glow.addColorStop(0, tint(THEME.vars[1], 0))
          glow.addColorStop(1, tint(THEME.vars[1], 0.08 * (1 - reveal)))
          ctx.fillStyle = glow
          ctx.fillRect(edge - 80, 0, 80, height)
        }
      }

      frame = onScreen && !document.hidden ? requestAnimationFrame(render) : 0
    }

    const start = () => {
      if (frame || !onScreen || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(render)
    }

    const resizeObserver = new ResizeObserver(resize)

    // Off screen or in a background tab, the loop stops entirely
    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      start()
    })

    resizeObserver.observe(wrap)
    viewObserver.observe(wrap)
    document.addEventListener('visibilitychange', start)
    resize()
    start()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return (
    <div ref={wrapRef} className='absolute inset-0'>
      <canvas ref={canvasRef} className='block size-full' aria-hidden />
    </div>
  )
}

/**
 * The hook of a square-root sign. It stretches to whatever it covers (preserveAspectRatio none), and its top meets
 * the overline drawn by the root's body
 */
const AxiomRadical = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 40 100' preserveAspectRatio='none' fill='none' aria-hidden {...props}>
      <path
        d='M1 62 L9 56 L21 97 L39 2'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinejoin='round'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

type Options = {
  param: ParamType
  value: number
  onChange: (value: number) => void
  onGrab: (grabbed: boolean) => void
}

/**
 * Drag sideways to change a value, measured from where the drag began (not frame to frame), so letting go and
 * grabbing again never drifts. The pointer is captured, so the drag keeps working past the letter's edge
 */
const useScrub = ({ param, value, onChange, onGrab }: Options) => {
  // Refs
  const dragRef = useRef< { x: number; value: number } | null>(null)

  const handlePointerDown = (event: ReactPointerEvent< HTMLElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, value }
    onGrab(true)
  }

  const handlePointerMove = (event: ReactPointerEvent< HTMLElement>) => {
    const drag = dragRef.current

    if (!drag) return

    const next = snapTo(drag.value + ((event.clientX - drag.x) / BOARD.dragRange) * (param.max - param.min), param)

    if (next !== value) onChange(next)
  }

  const handlePointerEnd = () => {
    if (!dragRef.current) return
    dragRef.current = null
    onGrab(false)
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd
  }
}

type PropsFormulaLine = {
  parts: FormulaPartType[]
  params: ParamType[]
  values: number[]
  active: number | null
  onChange: (index: number, value: number) => void
  onGrab: (index: number, grabbed: boolean) => void
  onHover: (index: number | null) => void
}

type LetterProps = Omit< PropsFormulaLine, 'parts' | 'params' | 'values'> & {
  index: number
  param: ParamType
  value: number
}

/**
 * One draggable letter. It is pointer-only (aria-hidden with the rest of the formula); keyboard and screen readers
 * get the same control as a slider beside the formula
 */
const FormulaLetter = ({ index, param, value, active, onChange, onGrab, onHover }: LetterProps) => {
  // Hooks
  const scrub = useScrub({
    param,
    value,
    onChange: next => onChange(index, next),
    onGrab: grabbed => onGrab(index, grabbed)
  })

  // Vars
  const color = { '--axm-c': THEME.vars[index] } as CSSProperties

  return (
    <span
      {...scrub}
      onPointerEnter={() => onHover(index)}
      onPointerLeave={() => onHover(null)}
      data-active={active === index}
      className='axm-letter'
      style={color}
    >
      {param.symbol}
    </span>
  )
}

// Typesets a formula from its parts: italic symbols, upright operators, fractions, roots and powers
const FormulaLine = (props: PropsFormulaLine) => {
  const renderParts = (parts: FormulaPartType[]) =>
    parts.map((part, i) => {
      if (part.kind === 'sym' || part.kind === 'op') {
        return (
          <span key={i} className={cn(part.kind === 'sym' ? 'axm-sym' : 'axm-op')}>
            {part.text}
          </span>
        )
      }

      if (part.kind === 'var') {
        return (
          <FormulaLetter
            key={i}
            index={part.index}
            param={props.params[part.index]}
            value={props.values[part.index]}
            active={props.active}
            onChange={props.onChange}
            onGrab={props.onGrab}
            onHover={props.onHover}
          />
        )
      }

      if (part.kind === 'frac') {
        return (
          <span key={i} className='axm-frac'>
            <span>{renderParts(part.top)}</span>
            <span>{renderParts(part.bottom)}</span>
          </span>
        )
      }

      if (part.kind === 'root') {
        return (
          <span key={i} className='axm-sqrt'>
            <AxiomRadical className='axm-radical' />
            <span className='axm-sqrt-body'>{renderParts(part.body)}</span>
          </span>
        )
      }

      return (
        <span key={i} className='axm-sup'>
          {renderParts(part.body)}
        </span>
      )
    })

  return (
    <div className='axm-math' aria-hidden>
      {renderParts(props.parts)}
    </div>
  )
}

type PropsTopicStepper = {
  value: number
  onPick: (index: number) => void
}

// One control for the four formulas: the one in view, where it sits in the set, and a step either way
const TopicStepper = ({ value, onPick }: PropsTopicStepper) => {
  // Vars
  const step = (by: number) => onPick((value + by + TOPICS.length) % TOPICS.length)

  return (
    <div className='ring-(color:--color-axm-ink)/10 inline-flex shrink-0 items-center gap-1 rounded-full p-1 ring-1 ring-inset'>
      <button
        type='button'
        onClick={() => step(-1)}
        aria-label='Previous formula'
        className='text-(color:--color-axm-soft) hover:text-(color:--color-axm-ink) hover:bg-(color:--color-axm-ink)/[0.06] focus-visible:outline-(color:--color-axm-primary) grid size-8 place-items-center rounded-full transition-colors focus-visible:outline-2'
      >
        <ChevronLeftIcon className='size-4' aria-hidden />
      </button>
      <p
        aria-live='polite'
        className='font-(family-name:--font-axm-mono) flex min-w-[11.5rem] items-baseline justify-center gap-2 text-[11px] tracking-[0.1em] uppercase'
      >
        <span className='text-(color:--color-axm-ink)'>{TOPICS[value].tab}</span>
        <span className='text-(color:--color-axm-grey) tabular-nums'>
          {value + 1}/{TOPICS.length}
        </span>
      </p>
      <button
        type='button'
        onClick={() => step(1)}
        aria-label='Next formula'
        className='text-(color:--color-axm-soft) hover:text-(color:--color-axm-ink) hover:bg-(color:--color-axm-ink)/[0.06] focus-visible:outline-(color:--color-axm-primary) grid size-8 place-items-center rounded-full transition-colors focus-visible:outline-2'
      >
        <ChevronRightIcon className='size-4' aria-hidden />
      </button>
    </div>
  )
}

type PropsVariableChips = {
  params: ParamType[]
  values: number[]
  active: number | null
  onChange: (index: number, value: number) => void
  onGrab: (index: number, grabbed: boolean) => void
  onHover: (index: number | null) => void
}

type ChipProps = Omit< PropsVariableChips, 'params' | 'values'> & { index: number; param: ParamType; value: number }

// One letter's value as a chip you can drag, or focus and move with the arrow keys; the line under it is its range
const VariableChip = ({ index, param, value, active, onChange, onGrab, onHover }: ChipProps) => {
  // Hooks
  const scrub = useScrub({
    param,
    value,
    onChange: next => onChange(index, next),
    onGrab: grabbed => onGrab(index, grabbed)
  })

  // Vars
  const nudge = Math.max(param.step, Number(((param.max - param.min) / 50).toFixed(4)))
  const filled = ((value - param.min) / (param.max - param.min)) * 100
  const style = { '--axm-c': THEME.vars[index], '--axm-fill': `${filled}%` } as CSSProperties

  const handleKeyDown = (event: ReactKeyboardEvent< HTMLDivElement>) => {
    const by = event.shiftKey ? nudge * 5 : nudge

    const next: Record< string, number> = {
      ArrowRight: value + by,
      ArrowUp: value + by,
      ArrowLeft: value - by,
      ArrowDown: value - by,
      PageUp: value + nudge * 5,
      PageDown: value - nudge * 5,
      Home: param.min,
      End: param.max
    }

    if (!(event.key in next)) return
    event.preventDefault()
    onChange(index, snapTo(next[event.key], param))
  }

  return (
    <div
      {...scrub}
      role='slider'
      tabIndex={0}
      aria-label={`${param.name} (${param.symbol})`}
      aria-valuemin={param.min}
      aria-valuemax={param.max}
      aria-valuenow={value}
      aria-valuetext={param.format(value)}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => onHover(index)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(index)}
      onBlur={() => onHover(null)}
      data-active={active === index}
      className='axm-chip'
      style={style}
    >
      <span className='flex items-baseline gap-2'>
        <span className='font-(family-name:--font-axm-math) text-[19px] leading-none text-(--axm-c) italic'>{param.symbol}</span>
        <span className='font-(family-name:--font-axm-mono) text-(color:--color-axm-ink) text-[13px] tabular-nums'>{param.format(value)}</span>
      </span>
      <span className='font-(family-name:--font-axm-mono) text-(color:--color-axm-grey) mt-1 block text-[10px] tracking-[0.12em] uppercase'>
        {param.name}
      </span>
    </div>
  )
}

const VariableChips = ({ params, values, ...handlers }: PropsVariableChips) => {
  return (
    <div className='-mx-2.5 flex flex-wrap gap-1 sm:gap-2'>
      {params.map((param, index) => (
        <VariableChip key={param.symbol} index={index} param={param} value={values[index]} {...handlers} />
      ))}
    </div>
  )
}

const EASE = [0.22, 1, 0.36, 1] as const

// The formula as words for screen readers, since the typeset version is drawn for the eye
const spoken = (parts: FormulaPartType[], params: ParamType[]): string =>
  parts
    .map(part => {
      if (part.kind === 'sym' || part.kind === 'op') return part.text
      if (part.kind === 'var') return params[part.index].symbol
      if (part.kind === 'frac') return `(${spoken(part.top, params)}) over (${spoken(part.bottom, params)})`
      if (part.kind === 'root') return ` square root of (${spoken(part.body, params)})`

      return ` to the power ${spoken(part.body, params)}`
    })
    .join('')

const setValue = (all: number[][], topic: number, index: number, value: number) =>
  all.map((row, t) => (t === topic ? row.map((current, i) => (i === index ? value : current)) : row))

/**
 * The interactive half of the hero: one card rising from the bottom edge of the page that holds the whole tool, top
 * to bottom: the question with a stepper through the four formulas, the graph, the formula beside its sliders, and
 * the answer. The graph draws in the colour of the letter being moved, so the eye goes from the letter to what it
 * changes. Until someone touches it, a demo moves each letter out and back in turn, then moves to the next formula
 */
const FormulaBoard = () => {
  // States
  const [topic, setTopic] = useState(0)
  const [values, setValues] = useState(() => TOPICS.map(item => item.params.map(param => param.value)))
  const [hovered, setHovered] = useState< number | null>(null)
  const [grabbed, setGrabbed] = useState< number | null>(null)
  const [demoParam, setDemoParam] = useState< number | null>(null)
  const [auto, setAuto] = useState(true)
  const [held, setHeld] = useState(false)

  // Refs
  const stageRef = useRef< HTMLDivElement>(null)
  const demoRef = useRef({ param: 0, elapsed: 0 })

  // Hooks
  const reduceMotion = useReducedMotion() ?? false
  const inView = useInView(stageRef, { amount: 0.25 })

  // Vars
  const current = TOPICS[topic]
  const running = auto && !held && inView && !reduceMotion
  const candidate = grabbed ?? hovered ?? demoParam

  // A letter index left over from the previous formula can point past the end of this one's letters
  const active = candidate !== null && candidate < current.params.length ? candidate : null
  const insight = active === null ? current.summary : current.params[active].insight(values[topic])
  const insightColor = { '--axm-c': active === null ? THEME.soft : THEME.vars[active] } as CSSProperties

  /**
   * The demo: each letter eases out to its demo value and back (sin² keeps both ends still), then the next letter;
   * after the last one it moves to the next topic. It holds while the console is hovered or focused, or the graph is
   * off screen
   */
  useEffect(() => {
    if (!running) return

    const params = TOPICS[topic].params
    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const demo = demoRef.current

      demo.elapsed += Math.min((now - last) / 1000, 0.1)
      last = now

      if (demo.elapsed >= BOARD.demoLetter + BOARD.demoGap) {
        demo.elapsed = 0
        demo.param += 1

        if (demo.param >= params.length) {
          demo.param = 0

          if (BOARD.autoAdvance) {
            setDemoParam(null)
            setTopic((topic + 1) % TOPICS.length)

            return
          }
        }
      }

      const param = params[demo.param]
      const progress = Math.min(demo.elapsed / BOARD.demoLetter, 1)
      const value = snapTo(param.value + (param.demo - param.value) * Math.sin(Math.PI * progress) ** 2, param)

      setDemoParam(demo.param)
      setValues(all => setValue(all, topic, demo.param, value))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, topic])

  // Touching anything ends the demo for good: someone who has chosen should not have it moved on a timer
  const stopDemo = () => {
    setAuto(false)
    setDemoParam(null)
  }

  const handlePick = (index: number) => {
    stopDemo()
    setTopic(index)
  }

  const handleChange = (index: number, value: number) => {
    stopDemo()
    setValues(all => setValue(all, topic, index, value))
  }

  const handleGrab = (index: number, isGrabbed: boolean) => {
    if (isGrabbed) stopDemo()
    setGrabbed(isGrabbed ? index : null)
  }

  const handleBlur = (event: ReactFocusEvent< HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false)
  }

  // Over the question bar or the formula row, the demo waits, so nothing moves out from under the pointer
  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: handleBlur
  }

  return (
    <div className='axm-stage axm-inset'>
      <div role='group' aria-label='Formula explorer' className='axm-card'>
        <div {...hold} className='axm-card-head'>
          <AnimatePresence mode='wait' initial={false}>
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: EASE }}
              className='axm-card-question'
            >
              <span className='font-(family-name:--font-axm-mono) text-(color:--color-axm-grey) text-[11px] tracking-[0.16em] not-italic'>Q.</span>
              {current.question}
            </motion.p>
          </AnimatePresence>
          <TopicStepper value={topic} onPick={handlePick} />
        </div>

        <div ref={stageRef} className='axm-figure'>
          <FormulaCanvas topic={topic} values={values[topic]} active={active} reduceMotion={reduceMotion} />
        </div>

        <div {...hold}>
          <AnimatePresence mode='wait' initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
              transition={{ duration: 0.3, ease: EASE }}
              className='axm-card-row'
            >
              <p className='sr-only'>Formula: {spoken(current.formula, current.params)}</p>
              <div className='axm-math-row'>
                <FormulaLine
                  parts={current.formula}
                  params={current.params}
                  values={values[topic]}
                  active={active}
                  onChange={handleChange}
                  onGrab={handleGrab}
                  onHover={setHovered}
                />
              </div>
              <span className='axm-card-rule' aria-hidden />
              <VariableChips
                params={current.params}
                values={values[topic]}
                active={active}
                onChange={handleChange}
                onGrab={handleGrab}
                onHover={setHovered}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className='axm-card-foot'>
          <span className='axm-insight-dot mt-[0.55em] size-1.5 shrink-0 rounded-full' style={insightColor} />
          <AnimatePresence mode='wait' initial={false}>
            <motion.p
              key={`${topic}-${active}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22 }}
              className='font-(family-name:--font-axm-display) text-(color:--color-axm-soft) text-[15px] leading-snug text-pretty italic sm:text-[16px]'
            >
              {insight}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// An ink tile with one sine wave in the page colour and the point that draws it in the brand colour
const AxiomMark = (props: SVGProps< SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <rect width='32' height='32' rx='9' fill='currentColor' />
      <path d='M5 21.5h22' stroke='#ffffff' strokeOpacity='0.3' strokeWidth='1.2' strokeLinecap='round' />
      <path
        d='M5 16c2.6-7.2 5.2-7.2 7.8 0s5.2 7.2 7.8 0 4.2-6 6.4-4.6'
        stroke='#ffffff'
        strokeWidth='2'
        strokeLinecap='round'
      />
      <circle cx='27' cy='11.4' r='2.4' style={{ fill: 'var(--color-axm-primary)' }} />
    </svg>
  )
}

// Printed on the same graph paper as the hero, its first row, so the two read as one page
const Navbar = () => {
  // States
  const [open, setOpen] = useState(false)

  // Refs
  const menuButtonRef = useRef< HTMLButtonElement>(null)

  // Escape closes the phone menu and hands focus back to its button
  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return (
    <header className='relative z-30'>
      <nav aria-label='Main' className='axm-inset flex h-[76px] items-center justify-between gap-6'>
        <a
          href='#top'
          className='text-(color:--color-axm-ink) focus-visible:outline-(color:--color-axm-primary) flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4'
        >
          <AxiomMark className='text-(color:--color-axm-ink) size-8' />
          <span className='font-(family-name:--font-axm-display) text-[23px] font-semibold tracking-[-0.02em]'>{BRAND.name}</span>
        </a>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {NAV.links.map(link => (
            <li key={link.label}>
              <a
                href={link.href}
                className='text-(color:--color-axm-soft) hover:text-(color:--color-axm-ink) hover:bg-(color:--color-axm-ink)/[0.06] focus-visible:outline-(color:--color-axm-primary) flex h-10 items-center rounded-full px-4 text-[14.5px] font-medium transition-colors focus-visible:outline-2'
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2 sm:gap-3'>
          <a
            href={NAV.signIn.href}
            className='text-(color:--color-axm-soft) hover:text-(color:--color-axm-ink) focus-visible:outline-(color:--color-axm-primary) hidden h-10 items-center rounded-full px-3 text-[14.5px] font-medium transition-colors focus-visible:outline-2 lg:inline-flex'
          >
            {NAV.signIn.label}
          </a>
          <button
            ref={menuButtonRef}
            type='button'
            onClick={() => setOpen(value => !value)}
            aria-expanded={open}
            aria-controls='axm-menu'
            aria-label={open ? 'Close menu' : 'Open menu'}
            className='border-(color:--color-axm-ink)/15 text-(color:--color-axm-ink) focus-visible:outline-(color:--color-axm-primary) grid size-11 place-items-center rounded-full border focus-visible:outline-2 lg:hidden'
          >
            {open ? <XIcon className='size-5' aria-hidden /> : <MenuIcon className='size-5' aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id='axm-menu'
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className='axm-menu absolute inset-x-3 top-full grid gap-1 rounded-2xl p-2 sm:inset-x-5 lg:hidden'
          >
            {[...NAV.links, NAV.signIn].map(link => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className='text-(color:--color-axm-ink) hover:bg-(color:--color-axm-ink)/[0.06] focus-visible:outline-(color:--color-axm-primary) flex h-12 items-center rounded-xl px-3 text-[15px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2'
                >
                  {link.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

// When a block starts its entrance; index.css runs the animation itself, from the first paint
const at = (seconds: number) => ({ '--axm-delay': `${seconds}s` }) as CSSProperties

const SKETCHES = {
  triangle: AxiomDoodleTriangle,
  circle: AxiomDoodleCircle,
  parabola: AxiomDoodleParabola,
  vectors: AxiomDoodleVectors
}

/**
 * A white page: the navbar, a centred headline and buttons, then one card rising from the bottom edge with the whole
 * tool in it. Small maths sketches drift faintly in the margins beside the headline. On load each block rises whole
 * from below out of a soft blur: the headline (its wave underline then draws itself), the subtext, the buttons, and
 * last the card. The entrance is CSS, so it starts with the first paint instead of waiting for JavaScript, and the
 * fallback fonts in index.css are sized to match, so the headline keeps its size when its typeface arrives
 */
const HeroSection = () => {
  // Vars
  const [before, after] = HERO.headline.split(HERO.accent)

  return (
    <div className='axm-panel'>
      <div className='axm-backdrop' aria-hidden />

      <Navbar />

      <section aria-labelledby='axm-hero-title' className='axm-layout'>
        <div className='axm-head axm-inset'>
          <div className='axm-doodles' aria-hidden>
            {DOODLES.map((doodle, index) => {
              const place = {
                left: `${doodle.x}%`,
                top: `${doodle.y}%`,
                rotate: `${doodle.tilt}deg`,
                '--axm-float-delay': `${index * -1.3}s`,
                '--axm-in-delay': `${0.8 + index * 0.06}s`
              } as CSSProperties

              if (doodle.kind === 'formula') {
                return (
                  <span key={index} className='axm-doodle axm-doodle-formula font-(family-name:--font-axm-math) italic' style={place}>
                    {doodle.text}
                  </span>
                )
              }

              const Sketch = SKETCHES[doodle.kind]

              return <Sketch key={index} className='axm-doodle' style={{ ...place, width: doodle.size }} />
            })}
          </div>

          <h1 id='axm-hero-title' className='axm-title axm-rise font-(family-name:--font-axm-display) text-(color:--color-axm-ink)' style={at(0)}>
            {before}
            <span className='axm-accent relative inline-block italic'>
              {HERO.accent}
              <span className='axm-accent-line absolute inset-x-0 overflow-hidden' aria-hidden>
                <span className='axm-drift block h-full w-[200%]'>
                  <AxiomWaveLine className='block size-full' />
                </span>
              </span>
            </span>
            {after}
          </h1>

          <p
            className='axm-rise text-(color:--color-axm-soft) mt-5 max-w-[39rem] text-[16px] leading-relaxed text-balance sm:text-[18px]'
            style={at(0.1)}
          >
            {HERO.subtext}
          </p>

          <div className='mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3'>
            <motion.a
              style={at(0.2)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={HERO.primary.href}
              className='axm-btn-primary axm-rise group text-(color:--color-axm-board) focus-visible:outline-(color:--color-axm-primary) inline-flex h-12 items-center gap-2 rounded-full pr-1 pl-4 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-[52px] sm:gap-3.5 sm:pr-1.5 sm:pl-6 sm:text-[15px]'
            >
              {HERO.primary.label}
              <span className='axm-btn-orb relative grid size-8 place-items-center overflow-hidden rounded-full sm:size-10'>
                <ArrowRightIcon
                  className='size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[220%]'
                  aria-hidden
                />
                <ArrowRightIcon
                  className='absolute size-4 -translate-x-[220%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0'
                  aria-hidden
                />
              </span>
            </motion.a>

            <motion.a
              style={at(0.26)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href={HERO.secondary.href}
              className='axm-btn-secondary axm-rise group text-(color:--color-axm-ink) focus-visible:outline-(color:--color-axm-primary) inline-flex h-12 items-center gap-1.5 rounded-full pr-4 pl-3.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-[52px] sm:gap-2.5 sm:pr-6 sm:pl-5 sm:text-[15px]'
            >
              <SigmaIcon
                className='text-(color:--color-axm-grey) group-hover:text-(color:--color-axm-ink) size-4 transition-[color,rotate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[-12deg]'
                aria-hidden
              />
              {HERO.secondary.label}
            </motion.a>
          </div>
        </div>

        <FormulaBoard />
      </section>
    </div>
  )
}

/**
 * Source Serif 4 for the headline and asides, STIX Two Text for the maths (real mathematical italics, like a
 * typeset textbook), Rethink Sans for the interface, DM Mono for every reading and label. Only the weights in use:
 * Source Serif 400, 600 and italic 400 (optical sizing kept), STIX 400 and italic, DM Mono 400
 */
const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Mono&family=Rethink+Sans:wght@400;500;600&family=STIX+Two+Text:ital@0;1&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap'

/**
 * The two Source Serif 4 files the headline uses (upright, which covers 400 and 600, and italic), as Google Fonts
 * serves them for the URL above to current browsers. Preloaded so they download beside the stylesheet instead of after
 * it, and the headline paints in its own typeface rather than swapping in after its entrance. If Google ships a new
 * version of the family, update these from the stylesheet's latin `src` entries
 */
const HEADLINE_FONTS = [
  'https://cdn.21st.dev/assets/mirror/2a/2a24bad466f09b88b8e9cbc488bf774117c912e66374c57bf4716855849143f8.woff2',
  'https://cdn.21st.dev/assets/mirror/1a/1ad786b3b94ab4366af8fdafba8018649df906567e720ad6bbaa71c465e5e438.woff2'
]

// The palette comes from config, so one place re-themes the page; the canvas draws with the same values
const PALETTE = {
  '--color-axm-board': THEME.board,
  '--color-axm-ink': THEME.ink,
  '--color-axm-soft': THEME.soft,
  '--color-axm-grey': THEME.grey,
  '--color-axm-line': THEME.line,
  '--color-axm-primary': THEME.primary,
  '--color-axm-var-1': THEME.vars[0],
  '--color-axm-var-2': THEME.vars[1],
  '--color-axm-var-3': THEME.vars[2]
} as CSSProperties

/**
 * Axiom: an ed-tech hero where maths moves. A live graph runs across a page of graph paper; drag any coloured letter
 * of the formula under it and the graph answers in the same colour, leaving a long-exposure trail of where it has been
 */
const FormulaHero = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      {HEADLINE_FONTS.map(href => (
        <link key={href} rel='preload' href={href} as='font' type='font/woff2' crossOrigin='anonymous' />
      ))}
      <link rel='stylesheet' href={GOOGLE_FONTS_URL} precedence='default' />

      <style>{BLOCK_CSS}</style>

      <MotionConfig reducedMotion='user'>
        <div id='top' className='axm-root antialiased' style={PALETTE}>
          <HeroSection />
        </div>
      </MotionConfig>
    </>
  )
}

const BLOCK_CSS = `
/* Defaults only: index.tsx sets every colour from THEME in config.ts, which the canvas also draws with. */
:root {
  --color-axm-board: #ffffff;
  --color-axm-ink: #111418;
  --color-axm-soft: #4a5260;
  --color-axm-grey: #5b6472;
  --color-axm-line: rgb(17 20 24 / 0.08);
  --color-axm-primary: #1d4ed8;
  --color-axm-var-1: #e8590c;
  --color-axm-var-2: #2563eb;
  --color-axm-var-3: #c2255c;
}

/*
 * Families load from Google Fonts in index.tsx, which also preloads the headline's two files so they are usually
 * in before the first paint. If they are not, the headline and the copy show in a local font resized to the same
 * width and line metrics (measured on the headline itself against Source Serif 4, and against Rethink Sans), so
 * nothing changes size or wraps differently when the real typeface swaps in
 */
@font-face {
  font-family: 'Axm Serif Fallback';
  src: local('Times New Roman');
  font-style: normal;
  font-weight: 400 700;
  size-adjust: 101.96%;
  ascent-override: 102%;
  descent-override: 33.35%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Axm Serif Fallback';
  src: local('Times New Roman Italic');
  font-style: italic;
  font-weight: 400 700;
  size-adjust: 97.45%;
  ascent-override: 106.72%;
  descent-override: 34.89%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Axm Sans Fallback';
  src: local('Arial');
  font-weight: 400 500;
  size-adjust: 103.55%;
  ascent-override: 95.61%;
  descent-override: 29.94%;
  line-gap-override: 0%;
}

@font-face {
  font-family: 'Axm Sans Fallback';
  src: local('Arial Bold');
  font-weight: 600 700;
  size-adjust: 93.46%;
  ascent-override: 105.93%;
  descent-override: 33.17%;
  line-gap-override: 0%;
}

:root {
  --font-(family-name:--font-axm-display): 'Source Serif 4', 'Axm Serif Fallback', ui-serif, Georgia, serif;
  --font-(family-name:--font-axm-math): 'STIX Two Text', 'Times New Roman', serif;
  --font-(family-name:--font-axm-sans): 'Rethink Sans', 'Axm Sans Fallback', ui-sans-serif, system-ui, sans-serif;
  --font-(family-name:--font-axm-mono): 'DM Mono', ui-monospace, SFMono-Regular, monospace;
}

html {
  background: var(--color-axm-board);
}

.axm-root {
  min-height: 100dvh;
  font-family: var(--font-(family-name:--font-axm-sans));
  color: var(--color-axm-ink);
  background: var(--color-axm-board);
}

/* One inner padding, shared by the navbar, the copy and the canvas. */
.axm-inset {
  padding-left: 24px;
  padding-right: 24px;
}

@media (min-width: 640px) {
  .axm-inset {
    padding-left: 40px;
    padding-right: 40px;
  }
}

@media (min-width: 1024px) {
  .axm-inset {
    padding-left: 72px;
    padding-right: 72px;
  }
}

/* The phone menu drops over the page as a lifted white sheet. */
.axm-menu {
  background: var(--color-axm-board);
  box-shadow:
    inset 0 0 0 1px var(--color-axm-line),
    0 30px 60px -30px rgb(17 20 24 / 0.35);
}

/*
 * The page: the navbar, the headline and buttons centred, then one card rising from the bottom edge that holds the
 * whole tool, top to bottom: the question and stepper, the graph, the formula beside its sliders, and the answer
 */
.axm-panel {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow: clip;
  background: var(--color-axm-board);
}

/* Behind everything: a soft glow of the brand colour around the headline. */
.axm-backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(
    60% 46% at 50% 20%,
    color-mix(in srgb, var(--color-axm-primary) 6%, transparent),
    transparent 72%
  );
}

/*
 * Maths sketches in the margins beside the headline: faint grey, each drifting a few pixels up and down on its own
 * slow cycle. They fade in after the headline has settled. Only from 1100px, where there are margins to fill
 */
.axm-doodles {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: none;
  pointer-events: none;
  color: color-mix(in srgb, var(--color-axm-ink) 24%, transparent);
}

@media (min-width: 1100px) {
  .axm-doodles {
    display: block;
  }
}

.axm-doodle {
  position: absolute;
  height: auto;
  opacity: 0;
  translate: -50% -50%;
  animation:
    axm-doodle-in 1.2s var(--axm-in-delay) cubic-bezier(0.16, 1, 0.3, 1) forwards,
    axm-float 7s var(--axm-float-delay) ease-in-out infinite alternate;
}

.axm-doodle-formula {
  font-size: 18px;
  white-space: nowrap;
  color: color-mix(in srgb, var(--color-axm-ink) 30%, transparent);
}

@keyframes axm-doodle-in {
  to {
    opacity: 1;
  }
}

@keyframes axm-float {
  from {
    translate: -50% calc(-50% - 4px);
  }

  to {
    translate: -50% calc(-50% + 4px);
  }
}

.axm-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.axm-head {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 28px;
  text-align: center;
}

/* The card's column: the side gutters, and the room between the buttons and the card's top edge. */
.axm-stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 48px;
}

/* One white card, open at the foot and set flush on the page's bottom edge. It glides up last in the entrance. */
.axm-card {
  animation: axm-rise-card 1.1s 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1180px;
  margin-inline: auto;
  border: 1px solid var(--color-axm-line);
  border-bottom: 0;
  border-radius: 26px 26px 0 0;
  background: var(--color-axm-board);
  box-shadow:
    0 -1px 2px rgb(17 20 24 / 0.03),
    0 -30px 80px -48px rgb(17 20 24 / 0.32);
}

.axm-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding: 10px 10px 10px 20px;
  border-bottom: 1px solid var(--color-axm-line);
}

.axm-card-question {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: var(--font-(family-name:--font-axm-display));
  font-size: 16px;
  font-style: italic;
  line-height: 1.35;
  color: var(--color-axm-ink);
}

/* The graph, on finer squared paper of its own. The canvas pads its sides with --axm-draw-left / --axm-draw-right. */
.axm-figure {
  position: relative;
  height: 240px;
  border-bottom: 1px solid var(--color-axm-line);
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--color-axm-primary) 6%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--color-axm-primary) 6%, transparent) 1px, transparent 1px);
  background-size: 24px 24px;
  background-position: center;
  --axm-draw-left: 20px;
  --axm-draw-right: 20px;
}

.axm-card-row {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 10px 20px 16px;
}

.axm-card-foot {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-height: 3.1em;
  padding: 11px 20px 12px;
  border-top: 1px solid var(--color-axm-line);
  background: color-mix(in srgb, var(--color-axm-ink) 2.5%, transparent);
}

.axm-card-rule {
  height: 1px;
  background: var(--color-axm-line);
}

@media (min-width: 640px) {
  .axm-figure {
    height: 280px;
  }
}

@media (min-width: 900px) {
  .axm-card-head,
  .axm-card-foot {
    padding-left: 32px;
  }

  .axm-card-question {
    font-size: 17px;
  }

  .axm-card-foot {
    min-height: 0;
  }

  .axm-figure {
    --axm-draw-left: 32px;
    --axm-draw-right: 32px;
  }

  .axm-card-row {
    flex-direction: row;
    align-items: center;
    gap: 28px;
    padding: 4px 18px 4px 32px;
  }

  .axm-card-rule {
    width: 1px;
    height: auto;
    align-self: stretch;
    margin: 12px 0;
  }

  .axm-card-row > :last-child {
    flex: 1;
  }
}

@media (min-width: 1024px) {
  .axm-panel {
    min-height: max(100dvh, 680px);
  }

  .axm-head {
    padding-top: clamp(8px, 3dvh, 36px);
  }

  .axm-stage {
    margin-top: clamp(44px, 8dvh, 88px);
  }

  .axm-figure {
    flex: 1 1 0;
    height: auto;
    min-height: 150px;
  }
}

/* On a short desktop screen the padding tightens and the graph may run shorter, so the whole card fits. */
@media (min-width: 1024px) and (max-height: 780px) {
  .axm-head {
    padding-top: 4px;
  }

  .axm-card-head {
    padding-top: 6px;
    padding-bottom: 6px;
  }

  .axm-card-foot {
    padding-top: 8px;
    padding-bottom: 9px;
  }

  .axm-figure {
    min-height: 124px;
  }
}

/*
 * The entrance: each block rises whole from below out of a soft blur, starting with the first paint. --axm-delay,
 * set inline, puts it in line. \`translate\` rather than \`transform\`, so the buttons' hover lift still composes
 */
@keyframes axm-rise {
  from {
    opacity: 0;
    translate: 0 22px;
    filter: blur(6px);
  }
}

@keyframes axm-rise-card {
  from {
    opacity: 0;
    translate: 0 64px;
    filter: blur(8px);
  }
}

@keyframes axm-draw {
  from {
    clip-path: inset(0 100% 0 0);
  }
}

.axm-rise {
  animation: axm-rise 0.8s var(--axm-delay, 0s) cubic-bezier(0.16, 1, 0.3, 1) both;
}

/*
 * The primary button, in the brand colour: lit along its top edge, shaded along its foot, a shadow tinted with its own
 * blue, and a sheen that crosses on hover. The arrow sits in a frosted orb and slides through on hover
 */
.axm-btn-primary {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-axm-primary) 86%, var(--color-axm-board)),
    var(--color-axm-primary)
  );
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.22),
    inset 0 -1px 0 rgb(0 0 0 / 0.14),
    0 1px 2px color-mix(in srgb, var(--color-axm-primary) 45%, transparent),
    0 14px 32px -12px color-mix(in srgb, var(--color-axm-primary) 65%, transparent);
  transition: box-shadow 0.3s;
}

.axm-btn-primary:hover {
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.26),
    inset 0 -1px 0 rgb(0 0 0 / 0.14),
    0 1px 2px color-mix(in srgb, var(--color-axm-primary) 45%, transparent),
    0 20px 40px -14px color-mix(in srgb, var(--color-axm-primary) 75%, transparent);
}

.axm-btn-primary::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(105deg, transparent 30%, rgb(255 255 255 / 0.2) 50%, transparent 70%);
  transform: translateX(-110%);
  transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.axm-btn-primary:hover::before {
  transform: translateX(110%);
}

.axm-btn-orb {
  background: rgb(255 255 255 / 0.16);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22);
}

/* The secondary button: neutral, so it never competes with the primary. White, a hairline ring, ink text. */
.axm-btn-secondary {
  background: var(--color-axm-board);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--color-axm-ink) 13%, transparent),
    0 1px 2px rgb(17 20 24 / 0.05);
  transition:
    box-shadow 0.3s,
    background-color 0.3s;
}

.axm-btn-secondary:hover {
  background: color-mix(in srgb, var(--color-axm-ink) 3%, var(--color-axm-board));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--color-axm-ink) 24%, transparent),
    0 8px 20px -12px rgb(17 20 24 / 0.3);
}

.axm-title {
  font-size: clamp(3rem, min(1.4rem + 6vw, 11.5dvh), 7.25rem);
  font-weight: 400;
  font-optical-sizing: auto;
  line-height: 0.95;
  letter-spacing: -0.04em;
  text-wrap: balance;
}

.axm-accent {
  color: var(--color-axm-primary);
  padding-right: 0.06em;
}

.axm-accent-line {
  bottom: -0.06em;
  height: 0.16em;
  animation: axm-draw 1s 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes axm-drift {
  to {
    transform: translateX(-50%);
  }
}

.axm-drift {
  animation: axm-drift 3.2s linear infinite;
}

/* Typeset maths. A fixed row height, so a tall fraction or root never moves the rest of the plate. */
.axm-math-row {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2.5em;
  font-size: clamp(1.75rem, min(0.9rem + 1.6vw, 5dvh), 2.6rem);
}

.axm-math {
  font-family: var(--font-(family-name:--font-axm-math));
  line-height: 1;
  white-space: nowrap;
  color: var(--color-axm-ink);
}

.axm-sym {
  font-style: italic;
}

.axm-op {
  white-space: pre;
}

.axm-frac {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: middle;
  margin: 0 0.1em;
  font-size: 0.86em;
}

.axm-frac > span:first-child {
  padding: 0 0.18em 0.1em;
  border-bottom: 0.045em solid currentColor;
}

.axm-frac > span:last-child {
  padding-top: 0.1em;
}

.axm-sqrt {
  display: inline-flex;
  align-items: stretch;
  vertical-align: middle;
  margin-left: 0.06em;
}

.axm-radical {
  width: 0.5em;
  flex-shrink: 0;
}

.axm-sqrt-body {
  padding: 0.12em 0.12em 0 0.04em;
  border-top: 0.045em solid currentColor;
}

.axm-sup {
  display: inline-block;
  font-size: 0.6em;
  vertical-align: 0.85em;
  margin-left: 0.03em;
}

/* A draggable letter: its colour, a dotted underline that says "this one moves", and a lit plate while in play. */
.axm-letter {
  position: relative;
  display: inline-block;
  font-style: italic;
  color: var(--axm-c);
  padding: 0 0.07em;
  border-radius: 0.14em;
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  text-decoration: underline dotted;
  text-decoration-thickness: 0.045em;
  text-underline-offset: 0.16em;
  text-decoration-color: color-mix(in srgb, var(--axm-c) 55%, transparent);
  transition:
    background-color 0.25s,
    text-shadow 0.25s,
    transform 0.25s;
}

.axm-letter[data-active='true'] {
  background: color-mix(in srgb, var(--axm-c) 12%, transparent);
}

.axm-letter:active {
  transform: scale(1.06);
}

/* A value chip. The line along its foot is the letter's range, filled up to where it is now. */
.axm-chip {
  position: relative;
  flex: 1 1 0;
  min-width: 6.5rem;
  padding: 8px 10px 16px;
  border-radius: 10px;
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  transition: background-color 0.25s;
}

.axm-chip:hover {
  background: color-mix(in srgb, var(--color-axm-ink) 4%, transparent);
}

.axm-chip::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 6px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(
    to right,
    var(--axm-c) var(--axm-fill),
    color-mix(in srgb, var(--color-axm-ink) 10%, transparent) var(--axm-fill)
  );
  opacity: 0.85;
}

.axm-chip[data-active='true'] {
  background: color-mix(in srgb, var(--axm-c) 8%, transparent);
}

.axm-chip:focus-visible {
  outline: 2px solid var(--axm-c);
  outline-offset: 2px;
}

.axm-insight-dot {
  background: var(--axm-c);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--axm-c) 18%, transparent);
  transition: background-color 0.3s;
}

@media (prefers-reduced-motion: reduce) {
  .axm-drift,
  .axm-rise,
  .axm-card,
  .axm-accent-line {
    animation: none;
  }

  .axm-doodle {
    animation: none;
    opacity: 1;
  }

  .axm-btn-primary::before {
    transition: none;
  }
}
`

export default FormulaHero
