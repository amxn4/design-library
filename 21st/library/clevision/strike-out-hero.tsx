'use client'

/**
 * HeroSection56: an editorial career-coaching hero. A full-screen intro walks a traveller from "Stuck" to "Clarity",
 * then opens a window onto the hero: a headline that rises line by line, a fill-in-the-blank field sentence, a path
 * selector, a large struggle word you strike out with your pointer (or Enter/Space) to reveal its outcome, a lit
 * background grid, and a trust strip with a counting rating.
 *
 * Colours come only from the shadcn theme tokens (`--color-background`, `--color-foreground`, `--color-primary`,
 * `--color-primary-foreground`, `--color-muted-foreground`, `--color-border`), so it follows any theme in light and dark.
 *
 * Dependencies: react, motion (`motion/react`), lucide-react, `cn` from `@/lib/utils`. Tailwind CSS v4.
 *
 * Usage:
 *   <HeroSection56 navigation={navigation} content={content} />
 */

// React Imports
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import type {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
  SVGAttributes
} from 'react'

// Third-party Imports
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform
} from 'motion/react'
import type { AnimationPlaybackControls, MotionStyle, MotionValue } from 'motion/react'
import { ArrowRightIcon, PlayIcon } from 'lucide-react'

// Util Imports
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------------------------------------------------------
 * Public types
 * ---------------------------------------------------------------------------------------------------------------- */

export type JourneyType = 'straight' | 'steps' | 'wander'

export type StrokeGestureType = { rise: number; bow: number }

export type PathOptionType = {
  /** Label on the path selector, e.g. "Switch Career" */
  label: string
  /** The struggle words that get struck out */
  from: string[]
  /** The outcome words revealed by each strike, paired by index with `from` */
  to: string[]
  /** The shape of the arrow between the two words */
  journey: JourneyType
  /** The designed strike line: how far it climbs and how much it bows, in units of a 120-unit-tall word */
  stroke: StrokeGestureType
}

export type PathsType = {
  label: string
  fromLabel: string
  toLabel: string
  strikeHint: string
  doneNote: string
  /** Index of the path selected on load */
  selected: number
  options: PathOptionType[]
}

export type FieldCopyType = {
  lead: string
  join: string
  placeholder: string
  choose: string
  options: string[]
  other: string
  otherPlaceholder: string
  /** Shown once a field is picked; `{field}` is replaced with it */
  match: string
  /** Seconds before the blank starts cycling through the options */
  cycleStart: number
  /** Seconds each option is held before being struck through */
  cycleHold: number
}

export type CopyType = {
  eyebrow: string
  headline: string[]
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
}

export type TrustType = {
  label: string[]
  steps: { number: string; text: string }[]
  rating: { score: string; stars: number; label: string[] }
}

export type SplashType = {
  from: string
  to: string
  line: string
  skip: string

  // The breath before the traveller sets off, and how long it takes to walk the path, in seconds
  start: number
  walk: number

  // The pause on arrival before the destination opens, and how long the opening takes, in seconds
  arrive: number
  open: number
}

export type NavigationType = {
  brand: { name: string; href: string }
  links: { label: string; href: string; active?: boolean }[]
  login: { label: string; href: string }
  cta: { label: string; href: string }
  menuNote: string
}

export type HeroContentType = {
  brandName: string
  copy: CopyType
  paths: PathsType
  fieldCopy: FieldCopyType
  trust: TrustType
  splash: SplashType
}

/** Screen-reader and control labels. Every key is optional; English defaults are used for any that are omitted. */
export type LabelsType = {
  /** `aria-label` of the header's `<nav>`. Default `'Main'` */
  nav: string
  /** Mobile menu toggle while closed. Default `'Open menu'` */
  openMenu: string
  /** Mobile menu toggle while open. Default `'Close menu'` */
  closeMenu: string
  /** Label of the intro dialog; `{brand}` is replaced with the brand name. Default `'{brand} introduction'` */
  intro: string
  /** Label of the field blank once a field is chosen; `{field}` is replaced. Default `'Your field: {field}. Change your field'` */
  changeField: string
  /** Label of the strike zone over the struggle word; `{word}` is replaced. Default `'Strike out {word}'` */
  strikeOut: string
  /** Label of a hidden outcome in the word list; `{index}` is replaced (1-based). Default `'Outcome {index}, revealed once its struggle is struck out'` */
  hiddenOutcome: string
  /** Live-region text once the current word is struck; `{path}`, `{from}`, `{to}` are replaced. Default `'{path}: {from} struck out, {to}'` */
  struck: string
  /** Live-region text while the current word waits; `{path}`, `{from}` are replaced. Default `'{path}: {from}, waiting to be struck out'` */
  waiting: string
  /** Label of the star rating; `{score}` is replaced with the score, its "/" read as "out of". Default `'Rated {score}'` */
  rating: string
}

export interface HeroSection56Props {
  /** Brand, nav links, log-in link, call to action and mobile-menu note for the sticky header. Omit to render without a header. */
  navigation?: NavigationType
  /** All content: brand name, headline and CTAs, the paths and their words, the field sentence, trust strip and intro splash. */
  content: HeroContentType
  /** Play the full-screen "from → to" intro before revealing the hero. Default `true`. */
  showIntro?: boolean
  /** Stylesheet URL for the Imbue, Newsreader and Inter faces. Defaults to Google Fonts; pass `null` to load fonts yourself. */
  fontsHref?: string | null
  /** Overrides for the screen-reader and control labels (see `LabelsType`). Default: English labels. */
  labels?: Partial< LabelsType >
  /** Extra classes for the root element, merged with `cn()`. */
  className?: string
}

/* ------------------------------------------------------------------------------------------------------------------
 * Shared constants
 * ---------------------------------------------------------------------------------------------------------------- */

const ROOT_SLOT = 'hero-section-56'

const DEFAULT_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Imbue:opsz,wght@10..100,800&family=Inter:wght@400;500&family=Newsreader:opsz,wght@6..72,400..500&display=swap'

const EASE = [0.22, 1, 0.36, 1] as const

const STRIKE_EASE = [0.7, 0, 0.2, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const CAPS =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] font-medium tracking-[0.24em] uppercase'

const TRIM = '[text-box:trim-both_cap_alphabetic]'

const WRAP = 'mx-auto w-[min(100%_-_2*var(--ps-gutter),1280px)]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

const SPLASH_FOCUS =
  'focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

// The shadcn/ui ghost + sm button classes the block was built on, so links keep the exact same look without the Button primitive
const GHOST_BUTTON =
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50 h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5"

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent aria-expanded:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const BODY = 'text-[length:var(--ps-body)] [font-variation-settings:"opsz"_18] leading-[1.5]'

const GRID = { cell: 44 }

const DEFAULT_LABELS: LabelsType = {
  nav: 'Main',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  intro: '{brand} introduction',
  changeField: 'Your field: {field}. Change your field',
  strikeOut: 'Strike out {word}',
  hiddenOutcome: 'Outcome {index}, revealed once its struggle is struck out',
  struck: '{path}: {from} struck out, {to}',
  waiting: '{path}: {from}, waiting to be struck out',
  rating: 'Rated {score}'
}

const LabelsContext = createContext< LabelsType >(DEFAULT_LABELS)

const useLabels = () => useContext(LabelsContext)

// Replaces each {key} in a label template with its value
const fill = (template: string, values: Record< string, string | number >) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))

const prefersReducedMotion = () => globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

// The pen cursor is drawn in the element's current text colour (the theme's primary), read when the pointer arrives so
// it follows the theme; `crosshair` is the fallback
const setPenCursor = (element: HTMLElement) => {
  const ink = encodeURIComponent(getComputedStyle(element).color)

  element.style.cursor = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='5' fill='${ink}'/%3E%3Ccircle cx='10' cy='10' r='8.5' fill='none' stroke='${ink}' stroke-opacity='.35'/%3E%3C/svg%3E") 10 10, crosshair`
}

/* ------------------------------------------------------------------------------------------------------------------
 * Scoped CSS: fallback faces, palette tokens, keyframes and data-URI textures
 * ---------------------------------------------------------------------------------------------------------------- */

// Times New Roman and Arial resized to Newsreader's, Imbue's and Inter's metrics, so text keeps its size and wrapping
// when the real fonts swap in
const FALLBACK_FACES = `
@font-face { font-family: 'Ps Serif Fallback'; src: local('Times New Roman'); font-weight: 400 500; size-adjust: 111.12%; ascent-override: 66.59%; descent-override: 23.4%; line-gap-override: 0%; }
@font-face { font-family: 'Ps Display Fallback'; src: local('Times New Roman Bold'), local('TimesNewRomanPS-BoldMT'); font-weight: 800; size-adjust: 56.23%; ascent-override: 168.96%; descent-override: 44.46%; line-gap-override: 0%; }
@font-face { font-family: 'Ps Sans Fallback'; src: local('Arial'); font-weight: 400 500; size-adjust: 97.47%; ascent-override: 99.51%; descent-override: 24.62%; line-gap-override: 0%; }
`

const ROOT = `[data-slot="${ROOT_SLOT}"]`

const STYLES = `
${ROOT}{
  --ps-body:17px;--ps-gutter:20px;--ps-h1:clamp(42px,13.6vw,72px);--ps-nav-h:64px;
  --ps-grid-fade:linear-gradient(to right,transparent,var(--color-foreground) 14%,var(--color-foreground) 86%,transparent);
  --ps-grid-color:color-mix(in srgb,var(--color-foreground) 4.5%,transparent);
  --ps-capsule:color-mix(in srgb,var(--color-background) 45%,transparent);
  --ps-clarity:var(--color-primary);
  --ps-cta-hover:color-mix(in oklab,var(--color-primary) 85%,var(--color-foreground));
  --ps-cta-mark:color-mix(in srgb,var(--color-primary-foreground) 70%,transparent);
  --ps-dim:var(--color-muted-foreground);--ps-dim-soft:var(--color-muted-foreground);
  --ps-faint:var(--color-muted-foreground);--ps-quiet:var(--color-muted-foreground);
  --ps-muted:color-mix(in oklab,var(--color-muted-foreground) 60%,var(--color-background));
  --ps-mark-idle:color-mix(in oklab,var(--color-muted-foreground) 45%,var(--color-background));
  --ps-rule:color-mix(in oklab,var(--color-muted-foreground) 65%,var(--color-background));
  --ps-rule-soft:var(--color-border);
  --ps-glow:color-mix(in oklab,var(--color-primary) 22%,var(--color-background));
  --ps-pill:color-mix(in oklab,var(--color-primary) 12%,var(--color-background));
  --ps-sage:color-mix(in oklab,var(--color-primary) 70%,var(--color-muted-foreground));
  --ps-worn-a:color-mix(in oklab,var(--color-muted-foreground) 55%,var(--color-background));
  --ps-worn-b:var(--color-muted-foreground);
  --ps-worn-c:color-mix(in oklab,var(--color-muted-foreground) 60%,var(--color-foreground));
}
@media (min-width:40rem){${ROOT}{--ps-body:19px;--ps-gutter:32px;--ps-h1:clamp(64px,11vw,88px)}}
@media (min-width:64rem){${ROOT}{--ps-body:clamp(17px,1.42vw,20.5px);--ps-gutter:40px;--ps-h1:clamp(60px,6.1vw,88px);--ps-nav-h:74px}}
@keyframes ps-fade{from{opacity:0}}
@keyframes ps-star-in{from{opacity:.15;transform:scale(.6)}}
@keyframes ps-mark-draw{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}
@keyframes ps-arrow-through{45%{translate:140% 0}46%{translate:-140% 0}}
.ps-ink-worn{color:transparent;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .8 0 0 0 0 .79 0 0 0 0 .77 -2 0 0 0 .78'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)'/%3E%3C/svg%3E"),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='480'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.022' numOctaves='5' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .29 3.2 0 0 0 -1.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23b)'/%3E%3C/svg%3E"),linear-gradient(90deg,var(--ps-worn-a),var(--ps-worn-b) 48%,var(--ps-worn-c));background-size:220px 220px,480px 480px,100% 100%;-webkit-background-clip:text;background-clip:text}
.ps-pen{cursor:crosshair}
.ps-ink-forest{color:transparent;background-color:var(--ps-clarity);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='640'%3E%3Cfilter id='m'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .4 0 0 0 0 .32 1.7 0 0 0 -.92'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23m)'/%3E%3C/svg%3E"),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='520'%3E%3Cfilter id='d'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .06 0 0 0 0 .13 0 0 0 0 .09 2.2 0 0 0 -1.05'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23d)'/%3E%3C/svg%3E");background-size:640px 640px,520px 520px;-webkit-background-clip:text;background-clip:text}
`

/* ------------------------------------------------------------------------------------------------------------------
 * Inline SVG art (was assets/svg/pathstudio-*)
 * ---------------------------------------------------------------------------------------------------------------- */

const PathMark = (props: SVGAttributes< SVGElement >) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <path
        d='M6.5 21.5c0-6.5 4.5-6 7.2-8.4 2.4-2.1 1.8-6.6 7.8-6.6'
        stroke='currentColor'
        strokeWidth='1.7'
        strokeLinecap='round'
      />
      <circle cx='6.5' cy='21.5' r='2.6' fill='currentColor' />
      <circle cx='21.5' cy='6.5' r='2.6' stroke='currentColor' strokeWidth='1.7' />
    </svg>
  )
}

const NoteArrow = (props: SVGAttributes< SVGElement >) => {
  return (
    <svg
      viewBox='0 0 28 22'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.1'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      <path d='M1.5 5.5c6.2-3.6 14.6-4.1 19.4.4 3 2.8 3.2 7.3 1.6 12.6' />
      <path d='m19.2 15.6 3.1 3.6 3.2-3.4' />
    </svg>
  )
}

const StarGlyph = ({ size, ...props }: SVGAttributes< SVGElement > & { size?: number }) => {
  return (
    <svg viewBox='0 0 24 24' width={size} height={size} fill='currentColor' aria-hidden {...props}>
      <path d='M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z' />
    </svg>
  )
}

const JOURNEY_LINES: Record< JourneyType, { line: string; marks: string[] } > = {
  straight: { line: 'M12 1v61', marks: [] },
  steps: { line: 'M12 1v61', marks: ['M8.5 15h7', 'M8.5 28h7', 'M8.5 41h7'] },
  wander: { line: 'M12 1C4.5 6 4.5 12 12 17s7.5 11 0 16v29', marks: [] }
}

const ARROW_HEAD = 'M6.5 56 12 62l5.5-6'

type SegmentProps = { d: string; progress: MotionValue< number >; from: number; to: number }

const Segment = ({ d, progress, from, to }: SegmentProps) => {
  const pathLength = useTransform(progress, [from, to], [0, 1])

  // Hidden until it has real length, or the round cap would leave a dot behind when the line slips back
  const opacity = useTransform(progress, [from + 0.02, from + 0.06], [0, 1])

  return <motion.path d={d} vectorEffect='non-scaling-stroke' style={{ pathLength, opacity }} />
}

type DownArrowProps = Omit<
  SVGAttributes< SVGElement >,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & { journey: JourneyType; progress: MotionValue< number > }

const DownArrow = ({ journey, progress, ...props }: DownArrowProps) => {
  const { line, marks } = JOURNEY_LINES[journey]

  return (
    <svg
      viewBox='0 0 24 64'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.25'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      <path d={line} vectorEffect='non-scaling-stroke' strokeOpacity={0.16} />
      <path d={ARROW_HEAD} vectorEffect='non-scaling-stroke' strokeOpacity={0.16} />
      <Segment d={line} progress={progress} from={0} to={0.85} />
      {marks.map((mark, index) => (
        <Segment key={mark} d={mark} progress={progress} from={0.2 + index * 0.2} to={0.35 + index * 0.2} />
      ))}
      <Segment d={ARROW_HEAD} progress={progress} from={0.82} to={1} />
    </svg>
  )
}

type StrokePointType = { x: number; y: number; speed: number }

const INK_SPACING = 3

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))

  return t * t * (3 - 2 * t)
}

const round1 = (value: number) => Math.round(value * 10) / 10

type SampleType = { x: number; y: number; s: number; speed: number }

// Walks the drawn points at an even spacing, so the outline stays smooth however the pointer events arrived
const resample = (points: StrokePointType[]) => {
  const out: SampleType[] = []
  let s = 0
  let carry = 0

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const length = Math.hypot(b.x - a.x, b.y - a.y)

    if (length === 0) continue

    let at = carry

    while (at <= length) {
      const t = at / length

      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        s: s + at,
        speed: a.speed + (b.speed - a.speed) * t
      })
      at += INK_SPACING
    }

    carry = at - length
    s += length
  }

  return out
}

// Joins outline points with curves through their midpoints, so the edge reads as one drawn line, not facets
const smoothPath = (points: { x: number; y: number }[]) =>
  points.reduce((d, point, index) => {
    if (index === 0) return `M${round1(point.x)} ${round1(point.y)}`

    const previous = points[index - 1]

    return `${d}Q${round1(previous.x)} ${round1(previous.y)} ${round1((previous.x + point.x) / 2)} ${round1((previous.y + point.y) / 2)}`
  }, '')

type InkStrokeProps = Omit< SVGAttributes< SVGElement >, 'points' > & {
  points: StrokePointType[]

  // The pen's full weight in px, before pressure and tapering
  weight: number

  // The length the stroke will end at, once known, so its last stretch can thin to a point
  finalLength?: number

  // Where along the stroke, in px, that last thinning begins
  taperFrom?: number

  // The drawing box's size in px, so one unit is one pixel and the line keeps its weight
  box: { width: number; height: number }
}

const InkStroke = ({ points, weight, finalLength, taperFrom, box, ...props }: InkStrokeProps) => {
  const samples = resample(points)
  let d = ''

  if (samples.length > 1) {
    const length = samples[samples.length - 1].s
    const lead = Math.min(weight * 2.2, length * 0.3)

    const halfWidth = (sample: SampleType) => {
      const start = 0.25 + 0.75 * smoothstep(0, lead, sample.s)
      const pressure = Math.min(1.12, Math.max(0.78, 1.18 - sample.speed * 0.2))
      const end = finalLength ? 1 - 0.85 * smoothstep(taperFrom ?? finalLength * 0.6, finalLength, sample.s) : 1

      return (weight / 2) * start * pressure * end
    }

    const left: { x: number; y: number }[] = []
    const right: { x: number; y: number }[] = []

    samples.forEach((sample, index) => {
      const before = samples[Math.max(0, index - 2)]
      const after = samples[Math.min(samples.length - 1, index + 2)]
      const dx = after.x - before.x
      const dy = after.y - before.y
      const span = Math.hypot(dx, dy) || 1
      const half = halfWidth(sample)

      left.push({ x: sample.x - (dy / span) * half, y: sample.y + (dx / span) * half })
      right.push({ x: sample.x + (dy / span) * half, y: sample.y - (dx / span) * half })
    })

    // Each end closes with a round cap the width of the line there
    const capEnd = halfWidth(samples[samples.length - 1])
    const capStart = halfWidth(samples[0])
    const lastRight = right[right.length - 1]
    const firstLeft = left[0]

    d =
      `${smoothPath(left)}A${round1(capEnd)} ${round1(capEnd)} 0 0 0 ${round1(lastRight.x)} ${round1(lastRight.y)}` +
      `${smoothPath([...right].reverse()).replace(/^M/, 'L')}` +
      `A${round1(capStart)} ${round1(capStart)} 0 0 0 ${round1(firstLeft.x)} ${round1(firstLeft.y)}Z`
  }

  return (
    <svg viewBox={`0 0 ${box.width} ${box.height}`} overflow='visible' aria-hidden {...props}>
      {d && <path d={d} fill='currentColor' />}
    </svg>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Read-only star rating (was components/ui/rating, readOnly path only)
 * ---------------------------------------------------------------------------------------------------------------- */

type StarRatingProps = { count: number; label: string; className?: string; style?: CSSProperties }

const StarRating = ({ count, label, className, style }: StarRatingProps) => {
  return (
    <div
      data-slot='rating'
      data-readonly
      role='img'
      aria-label={label}
      style={style}
      className={cn(
        'focus-visible:ring-ring/50 flex gap-px focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        className
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} data-slot='rating-star' className='relative' aria-hidden>
          <span data-slot='rating-item' data-filled className='[&_svg]:pointer-events-none'>
            <StarGlyph size={12} className='text-foreground fill-current transition-colors' />
          </span>
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Path state (was path.tsx)
 * ---------------------------------------------------------------------------------------------------------------- */

type PathContextType = {
  paths: PathsType
  fieldCopy: FieldCopyType
  path: number
  pair: number
  previewPair: number | null
  hasInteracted: boolean
  isStruck: (path: number, pair: number) => boolean
  markStruck: (path: number, pair: number) => void
  selectPath: (index: number, pairIndex?: number) => void
  selectPair: (index: number) => void
  setPreviewPair: (index: number | null) => void
  field: string | null
  setField: (field: string | null) => void
  isGoalChosen: boolean
  chooseGoal: () => void
  round: number
  restart: () => void
}

type PathProviderProps = { paths: PathsType; fieldCopy: FieldCopyType; children: ReactNode }

const KEY_STEPS: Record< string, number > = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// How long the strike across a field takes before the next one is written in, in seconds
const FIELD_STRIKE = 0.3

const MARKS =
  '[--ps-mark:9px] [--ps-mark-out:0px] [--ps-mark-color:var(--ps-mark-idle)] before:pointer-events-none before:absolute before:top-(--ps-mark-out) before:left-(--ps-mark-out) before:z-1 before:size-(--ps-mark) before:border-solid before:border-(color:--ps-mark-color) before:[border-width:1px_0_0_1px] before:[transition:top_450ms_cubic-bezier(0.22,1,0.36,1),left_450ms_cubic-bezier(0.22,1,0.36,1),width_450ms_cubic-bezier(0.22,1,0.36,1),height_450ms_cubic-bezier(0.22,1,0.36,1),border-color_300ms_ease] after:pointer-events-none after:absolute after:right-(--ps-mark-out) after:bottom-(--ps-mark-out) after:z-1 after:size-(--ps-mark) after:border-solid after:border-(color:--ps-mark-color) after:[border-width:0_1px_1px_0] after:[transition:right_450ms_cubic-bezier(0.22,1,0.36,1),bottom_450ms_cubic-bezier(0.22,1,0.36,1),width_450ms_cubic-bezier(0.22,1,0.36,1),height_450ms_cubic-bezier(0.22,1,0.36,1),border-color_300ms_ease]'

type BookCallButtonProps = {
  href: string
  label: string
  size: 'nav' | 'hero'
  className?: string
  onClick?: () => void
}

const BookCallButton = ({ href, label, size, className, onClick }: BookCallButtonProps) => {
  return (
    <a
      href={href}
      onClick={onClick}
      data-slot='button'
      className={cn(
        GHOST_BUTTON,
        BARE,
        FOCUS,
        MARKS,
        SERIF,
        'bg-primary text-primary-foreground hover:text-primary-foreground relative inline-flex h-(--ps-cta-size) items-center justify-center gap-4 text-[16px] whitespace-nowrap transition-[background-color,color] duration-350 ease-[ease] [--ps-cta-size:46px] [--ps-mark-color:var(--color-primary)] hover:bg-(--ps-cta-hover) hover:[--ps-mark-color:var(--ps-cta-mark)] hover:[--ps-mark-out:5px] hover:[--ps-mark:14px] focus-visible:bg-(--ps-cta-hover) focus-visible:[--ps-mark-color:var(--ps-cta-mark)] focus-visible:[--ps-mark-out:5px] focus-visible:[--ps-mark:14px]',
        size === 'nav'
          ? 'px-[22px]!'
          : 'px-[26px]! text-[16.5px] [--ps-cta-size:51px] lg:text-[clamp(15px,1.15vw,16.5px)] lg:[--ps-cta-size:clamp(46px,3.55vw,51px)]',
        className,
        'leading-[1.5]'
      )}
    >
      <span className={cn(TRIM, 'relative')}>{label}</span>
      <span className='grid shrink-0 place-items-center overflow-hidden'>
        <ArrowRightIcon
          strokeWidth={1.5}
          aria-hidden
          className='size-4 group-hover/button:animate-[ps-arrow-through_600ms_cubic-bezier(0.65,0,0.35,1)] group-focus-visible/button:animate-[ps-arrow-through_600ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:animate-none!'
        />
      </span>
    </a>
  )
}

const PathContext = createContext< PathContextType | null >(null)

// Apart from the main context so the font becoming ready doesn't re-render everything that reads it
const ReadyContext = createContext(false)

// Holds the entrance until the headline's Newsreader face has loaded, or 1.2s at most, so it rises in its own
// typeface instead of swapping in after. Reads the FontFaceSet rather than fonts.check(), which reports true before
// the Google stylesheet has declared any faces
const useHeadlineFontReady = () => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fonts = document.fonts
    let done = false

    const release = () => {
      if (done) return
      done = true
      setReady(true)
    }

    const check = () => {
      const loaded = Array.from(fonts as unknown as Iterable< FontFace >).some(
        face => face.family.replace(/["']/g, '') === 'Newsreader' && face.status === 'loaded'
      )

      if (loaded) release()
    }

    const timer = window.setTimeout(release, 1200)

    if (!fonts) {
      window.setTimeout(release, 0)

      return () => window.clearTimeout(timer)
    }

    fonts.addEventListener('loadingdone', check)
    void Promise.resolve().then(check)

    return () => {
      window.clearTimeout(timer)
      fonts.removeEventListener('loadingdone', check)
    }
  }, [])

  return ready
}

const useReady = () => useContext(ReadyContext)

const PathProvider = ({ paths, fieldCopy, children }: PathProviderProps) => {
  const [path, setPath] = useState< number >(paths.selected)
  const [pair, setPair] = useState(0)
  const [previewPair, setPreviewPair] = useState< number | null >(null)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [struck, setStruck] = useState< Record< string, boolean > >({})
  const [round, setRound] = useState(0)
  const [field, setField] = useState< string | null >(null)
  const [isGoalChosen, setIsGoalChosen] = useState(false)
  const ready = useHeadlineFontReady()

  const isStruck = (pathIndex: number, pairIndex: number) => Boolean(struck[`${pathIndex}-${pairIndex}`])

  const markStruck = (pathIndex: number, pairIndex: number) => {
    setStruck(current => ({ ...current, [`${pathIndex}-${pairIndex}`]: true }))
  }

  const selectPath = (index: number, pairIndex = 0) => {
    if (index === path) return

    setHasInteracted(true)
    setPath(index)
    setPair(pairIndex)
    setPreviewPair(null)
  }

  const selectPair = (index: number) => {
    if (index === pair) return

    setHasInteracted(true)
    setPair(index)
  }

  const restart = () => {
    setRound(current => current + 1)
    setStruck({})
    setPath(0)
    setPair(0)
    setPreviewPair(null)
  }

  return (
    <PathContext.Provider
      value={{
        paths,
        fieldCopy,
        path,
        pair,
        previewPair,
        hasInteracted,
        isStruck,
        markStruck,
        selectPath,
        selectPair,
        setPreviewPair,
        round,
        restart,
        field,
        setField,
        isGoalChosen,
        chooseGoal: () => setIsGoalChosen(true)
      }}
    >
      <ReadyContext.Provider value={ready}>
        <MotionConfig reducedMotion='user'>{children}</MotionConfig>
      </ReadyContext.Provider>
    </PathContext.Provider>
  )
}

const usePath = () => {
  const context = useContext(PathContext)

  if (!context) throw new Error('usePath must be used inside PathProvider')

  return context
}

const PathSelector = () => {
  const optionRefs = useRef< (HTMLButtonElement | null)[] >([])

  const { paths, path, selectPath, chooseGoal } = usePath()

  const count = paths.options.length

  const handleSelect = (index: number) => {
    chooseGoal()
    selectPath(index)
  }

  const handleKeyDown = (event: KeyboardEvent< HTMLDivElement >) => {
    const step = KEY_STEPS[event.key]

    if (!step) return

    event.preventDefault()
    const next = (path + step + count) % count

    chooseGoal()
    selectPath(next)
    optionRefs.current[next]?.focus()
  }

  return (
    <div
      role='radiogroup'
      aria-label={paths.label}
      onKeyDown={handleKeyDown}
      className='flex h-[42px] w-full gap-[min(12px,1vw)] sm:inline-flex sm:w-auto lg:h-[clamp(38px,2.92vw,42px)]'
    >
      {paths.options.map((option, index) => {
        const isActive = index === path

        return (
          <button
            key={option.label}
            ref={element => {
              optionRefs.current[index] = element
            }}
            type='button'
            role='radio'
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleSelect(index)}
            className={cn(
              MARKS,
              SERIF,
              FOCUS,
              'bg-background group/path relative flex flex-auto items-center justify-center gap-[min(6px,1.5vw)] px-[min(9px,1.4vw)] text-[min(13.5px,3.2vw)] whitespace-nowrap transition-colors duration-300 hover:[--ps-mark-color:var(--color-primary)] sm:flex-none sm:gap-2.5 sm:px-[22px] sm:text-[15px] lg:gap-[7px] lg:px-[11px] lg:text-[13.5px] xl:gap-2.5 xl:px-[clamp(18px,1.53vw,22px)] xl:text-[clamp(14px,1.04vw,15px)]',
              isActive ? 'text-primary [--ps-mark-color:var(--color-primary)]' : 'text-foreground hover:text-primary'
            )}
          >
            {isActive && (
              <motion.span
                aria-hidden
                layoutId='ps-path-pill'
                className='absolute inset-0 bg-(--ps-pill)'
                transition={{ duration: 0.55, ease: EASE }}
              />
            )}
            <span
              aria-hidden
              className={cn(
                'relative grid size-[10px] shrink-0 place-items-center rounded-full border-[1.25px] transition-colors duration-300 sm:size-[13px]',
                isActive ? 'border-primary' : 'group-hover/path:border-primary border-(--ps-dim)'
              )}
            >
              <span
                className={cn(
                  'bg-primary size-[4px] rounded-full transition-transform duration-300 sm:size-[5px]',
                  isActive ? 'scale-100' : 'scale-0 group-hover/path:scale-100'
                )}
              />
            </span>
            <span className={cn(TRIM, 'relative')}>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

const FieldSentence = () => {
  const [cycleIndex, setCycleIndex] = useState< number | null >(null)
  const [isStriking, setIsStriking] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [draft, setDraft] = useState('')

  const pickerId = useId()
  const rootRef = useRef< HTMLDivElement >(null)
  const blankRef = useRef< HTMLButtonElement >(null)
  const inputRef = useRef< HTMLInputElement >(null)
  const timersRef = useRef< ReturnType< typeof setTimeout >[] >([])

  const { fieldCopy, field, setField } = usePath()
  const ready = useReady()
  const labels = useLabels()

  const cycling = cycleIndex === null ? null : fieldCopy.options[cycleIndex]
  const shown = field ?? cycling

  const stopCycle = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    setCycleIndex(null)
    setIsStriking(false)
  }

  // Each field is written in, held, struck through and replaced by the next; after the last, the blank waits
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return

    const timers = timersRef.current
    const step = fieldCopy.cycleHold + FIELD_STRIKE

    fieldCopy.options.forEach((_, index) => {
      const at = fieldCopy.cycleStart + index * step

      timers.push(
        setTimeout(() => {
          setIsStriking(false)
          setCycleIndex(index)
        }, at * 1000)
      )
      timers.push(setTimeout(() => setIsStriking(true), (at + fieldCopy.cycleHold) * 1000))
    })

    timers.push(
      setTimeout(
        () => {
          setIsStriking(false)
          setCycleIndex(null)
        },
        (fieldCopy.cycleStart + fieldCopy.options.length * step) * 1000
      )
    )

    return () => timers.forEach(clearTimeout)
  }, [fieldCopy, ready])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  useEffect(() => {
    if (isTyping) inputRef.current?.focus()
  }, [isTyping])

  const handleBlankClick = () => {
    stopCycle()
    setIsOpen(open => !open)
  }

  const handleChoose = (option: string) => {
    setField(option)
    setIsOpen(false)
    blankRef.current?.focus()
  }

  const handleOther = () => {
    setDraft(field && !fieldCopy.options.includes(field) ? field : '')
    setIsOpen(false)
    setIsTyping(true)
  }

  const handleCommit = () => {
    const typed = draft.trim().slice(0, 32)

    if (typed) setField(typed)
    setIsTyping(false)
  }

  const handleInputKeyDown = (event: KeyboardEvent< HTMLInputElement >) => {
    if (event.key === 'Enter') handleCommit()

    if (event.key === 'Escape') {
      setDraft('')
      setIsTyping(false)
    }
  }

  const handlePickerKeyDown = (event: KeyboardEvent< HTMLDivElement >) => {
    if (event.key !== 'Escape') return

    setIsOpen(false)
    blankRef.current?.focus()
  }

  return (
    <div ref={rootRef}>
      <p className={cn(BODY, SERIF, 'text-foreground/85')}>
        {fieldCopy.lead}{' '}
        {isTyping ? (
          <input
            ref={inputRef}
            value={draft}
            maxLength={32}
            aria-label={fieldCopy.otherPlaceholder}
            placeholder={fieldCopy.otherPlaceholder}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={handleInputKeyDown}
            onBlur={handleCommit}
            className='text-primary border-primary border-b bg-transparent px-1 italic outline-none placeholder:text-(--ps-muted)'
            style={{ width: `${Math.max(draft.length, fieldCopy.otherPlaceholder.length) + 1}ch` }}
          />
        ) : (
          <button
            ref={blankRef}
            type='button'
            aria-expanded={isOpen}
            aria-controls={pickerId}
            aria-label={field ? fill(labels.changeField, { field }) : fieldCopy.choose}
            onClick={handleBlankClick}
            onPointerEnter={stopCycle}
            className={cn(
              FOCUS,
              'border-primary/40 hover:border-primary relative inline-grid min-w-[8.5ch] cursor-pointer border-b px-1 text-left align-baseline transition-colors duration-300'
            )}
          >
            <AnimatePresence mode='wait' initial={false}>
              <motion.span
                key={shown ?? 'placeholder'}
                className={cn(
                  'relative col-start-1 row-start-1 whitespace-nowrap',
                  shown ? 'text-primary' : 'text-(--ps-muted) italic'
                )}
                initial={{ clipPath: 'inset(-20% 100% -20% 0%)' }}
                animate={{ clipPath: 'inset(-20% -2% -20% 0%)' }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {shown ?? fieldCopy.placeholder}
                {cycling && !field && (
                  <motion.span
                    aria-hidden
                    className='bg-primary absolute top-[55%] right-[-2px] left-[-2px] h-[1.5px] origin-left'
                    initial={false}
                    animate={{ transform: isStriking ? 'scaleX(1)' : 'scaleX(0)' }}
                    transition={{ duration: FIELD_STRIKE, ease: STRIKE_EASE }}
                  />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
        {fieldCopy.join}
      </p>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={pickerId}
            className='overflow-hidden'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div
              role='radiogroup'
              aria-label={fieldCopy.choose}
              onKeyDown={handlePickerKeyDown}
              className={cn(
                SERIF,
                'flex snap-x items-center gap-x-[18px] overflow-x-auto pt-3 pr-10 pb-1 text-[clamp(15px,1.2vw,16.5px)] whitespace-nowrap [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_right,var(--color-foreground)_calc(100%_-_40px),transparent)] sm:flex-wrap sm:gap-y-1 sm:overflow-visible sm:pr-0 [&::-webkit-scrollbar]:hidden'
              )}
            >
              {fieldCopy.options.map(option => (
                <button
                  key={option}
                  type='button'
                  role='radio'
                  aria-checked={field === option}
                  onClick={() => handleChoose(option)}
                  className={cn(
                    FOCUS,
                    'shrink-0 snap-start border-b py-1 transition-colors duration-300',
                    field === option
                      ? 'text-primary border-primary'
                      : 'text-foreground/75 hover:text-primary border-transparent'
                  )}
                >
                  {option}
                </button>
              ))}
              <button
                type='button'
                onClick={handleOther}
                className={cn(
                  FOCUS,
                  'hover:text-primary shrink-0 snap-start py-1.5 text-(--ps-sage) italic transition-colors duration-300'
                )}
              >
                {fieldCopy.other}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const rise = (delay: number, ready: boolean) => ({
  initial: { opacity: 0, transform: 'translateY(14px)' },
  animate: ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(14px)' },
  transition: { delay, duration: 0.8, ease: EASE }
})

const HeroCopy = ({ copy }: { copy: CopyType }) => {
  const { fieldCopy, field } = usePath()
  const ready = useReady()

  return (
    <div data-ps-copy className='min-w-0'>
      <motion.p
        className={cn(CAPS, 'text-[10.5px] text-(--ps-sage) sm:text-[11px]')}
        initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
        animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
        transition={{ delay: 0.15, duration: 0.9, ease: EASE }}
      >
        {copy.eyebrow}
      </motion.p>

      <h1
        className={cn(
          SERIF,
          'text-primary mt-5 text-[length:var(--ps-h1)] font-medium tracking-[-0.025em] [font-variation-settings:"opsz"_72] lg:mt-[clamp(16px,1.4vw,20px)]',
          TRIM,
          'leading-none'
        )}
      >
        {copy.headline.map((line, index) => (
          <span key={line} className='block [clip-path:inset(-30%_-10%_-14%_-10%)]'>
            <motion.span
              className='block'
              initial={{ transform: 'translateY(115%)' }}
              animate={{ transform: ready ? 'translateY(0%)' : 'translateY(115%)' }}
              transition={{ delay: 0.25 + index * 0.12, duration: 1.05, ease: EASE }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.div
        className='mt-8 max-w-[490px] lg:mt-[clamp(28px,2.5vw,36px)] lg:max-w-[min(490px,100%)]'
        {...rise(0.6, ready)}
      >
        <FieldSentence />
      </motion.div>

      <motion.div className='mt-3 lg:mt-[clamp(10px,0.9vw,13px)]' {...rise(0.72, ready)}>
        <PathSelector />
      </motion.div>

      <motion.div
        className='mt-10 flex flex-col gap-3 sm:flex-row sm:gap-[14px] lg:mt-[clamp(36px,3.3vw,48px)]'
        {...rise(0.84, ready)}
      >
        <BookCallButton href={copy.primary.href} label={copy.primary.label} size='hero' />
        <a
          href={copy.secondary.href}
          data-slot='button'
          className={cn(
            GHOST_BUTTON,
            BARE,
            FOCUS,
            MARKS,
            SERIF,
            'text-primary hover:text-primary bg-background relative inline-flex h-(--ps-cta-size) items-center justify-center gap-3 px-[22px]! text-[16.5px] whitespace-nowrap transition-[background-color,color] duration-350 ease-[ease] [--ps-cta-size:51px] hover:[--ps-mark-color:var(--color-primary)] hover:[--ps-mark:14px] focus-visible:[--ps-mark-color:var(--color-primary)] focus-visible:[--ps-mark:14px] lg:text-[clamp(15px,1.15vw,16.5px)] lg:[--ps-cta-size:clamp(46px,3.55vw,51px)]',
            'leading-[1.5]'
          )}
        >
          <PlayIcon
            strokeWidth={0}
            aria-hidden
            className='size-[13px] shrink-0 fill-current transition-[translate] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px]'
          />
          <span className={TRIM}>{copy.secondary.label}</span>
        </a>
      </motion.div>

      <AnimatePresence>
        {field && (
          <motion.p
            key={field}
            className={cn(SERIF, 'mt-4 text-[15px] text-(--ps-sage) italic [font-variation-settings:"opsz"_14]')}
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {fieldCopy.match.replace('{field}', fieldCopy.options.includes(field) ? field.toLowerCase() : field)}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Transformation art: the strike-out word, arrow, outcome word and word lists (was artwork.tsx)
 * ---------------------------------------------------------------------------------------------------------------- */

type WordRole = 'from' | 'to'

// A point as a fraction of the drawing area, so a stroke survives the area being resized
type NormPointType = { x: number; y: number; speed: number }

type StrokeType = { points: NormPointType[]; shown: number; isFinal: boolean; taperFrom?: number }

type EaseType = readonly [number, number, number, number]

const WORD =
  'font-[family-name:"Imbue","Ps_Display_Fallback","Didot",ui-serif,Georgia,serif] font-extrabold [font-variation-settings:"opsz"_60] tracking-(--ps-track) uppercase [text-box:trim-both_cap_alphabetic] -m-[0.05em] me-[calc(-0.05em_-_var(--ps-track))] p-[0.05em]'

const WORD_FROM =
  '[--ps-track:0.08em] text-[length:calc((100cqi_-_var(--ps-list-w))*var(--ps-stuck-size)/100*var(--ps-fit,1))] leading-[0.74]'

const WORD_TO =
  '[--ps-track:0.03em] text-[length:calc((100cqi_-_var(--ps-list-w))*var(--ps-clarity-size)/100*var(--ps-fit,1))] leading-[0.74]'

const DRAW = 'absolute top-(--ps-draw-top) left-(--ps-stroke-left) h-(--ps-draw-height) w-(--ps-stroke-width)'

const LIST =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] text-[10px] leading-none font-medium tracking-[0.22em] uppercase'

const ART = {
  stuckSize: 31.5,
  claritySize: 33.5,

  // Width of the column holding the two word lists, in px at full size
  listWidth: 148,

  // The widest a word may run, as a share of the space the words have; a longer word is set smaller until it fits
  maxWidth: { from: 0.86, to: 0.97 },

  // The strike through the word, in % of the word's box
  stroke: { left: -17, width: 126, top: 26, height: 62 },

  strokeWeight: 0.075,

  // The area a drawn line can travel, in % of the word's height
  drawArea: { top: -40, height: 180 },

  // How much of a struck word's ink stays once the line has crossed it, from 0 (gone) to 1 (untouched)
  struckInk: 0.62
}

const MOTION = {
  strike: 0.6,
  journeySpring: { stiffness: 110, damping: 26 },
  focusSpring: { stiffness: 90, damping: 24 },
  dragStrike: 0.6,
  advanceDelay: 1.2,
  nextPathDelay: 1.8,
  demo: { first: 0.9, duration: 1.1, reach: 0.42 },
  autoStrike: { first: 2.8, next: 1.5 },
  restartDelay: 1.6,
  load: { from: 0.6, to: 0.9, lists: 1.35 },
  swap: { from: 0, to: 0.1 }
}

const EMPTY: StrokeType = { points: [], shown: 0, isFinal: false }

const DESIGNED_POINTS = 120

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const toArea = (wordY: number) => (wordY - ART.drawArea.top / 100) / (ART.drawArea.height / 100)

const designedPath = ({ rise: lift, bow }: StrokeGestureType, count = DESIGNED_POINTS): NormPointType[] =>
  Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1)
    const units = (120 + lift) / 2 - lift * t - Math.sin(Math.PI * t) * bow
    const wordY = ART.stroke.top / 100 + (ART.stroke.height / 100) * (units / 120)

    return { x: 0.008 + t * 0.984, y: toArea(wordY), speed: 0.45 + Math.sin(Math.PI * t) * 1.05 }
  })

const designedY = (gesture: StrokeGestureType, x: number) => {
  const path = designedPath(gesture, 60)

  return path[Math.round(clamp(x, 0, 1) * 59)].y
}

const pathLength = (points: { x: number; y: number }[]) =>
  points.reduce(
    (sum, point, index) => (index ? sum + Math.hypot(point.x - points[index - 1].x, point.y - points[index - 1].y) : 0),
    0
  )

const furthest = (points: NormPointType[]) => points.reduce((max, point) => Math.max(max, point.x), 0)

const ROLES = {
  from: { track: '0.08em', size: ART.stuckSize, maxWidth: ART.maxWidth.from },
  to: { track: '0.03em', size: ART.claritySize, maxWidth: ART.maxWidth.to }
}

// How far each word must shrink to fit its row, as a factor of its set size (1 when it already fits)
const useWordFit = () => {
  const { paths } = usePath()

  const [fits, setFits] = useState< Record< string, number > >({})

  useEffect(() => {
    let isCancelled = false

    const measure = () => {
      const roles = ['from', 'to'] as const
      const probes: { key: string; track: string; size: number; maxWidth: number; element: HTMLSpanElement }[] = []

      paths.options.forEach(option => {
        roles.forEach(role => {
          const { track, size, maxWidth } = ROLES[role]

          option[role].forEach(word => {
            const element = document.createElement('span')

            element.className = WORD
            element.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;margin:0;padding:0;letter-spacing:${track}`
            element.textContent = word
            probes.push({ key: `${role}:${word}`, track, size, maxWidth, element })
          })
        })
      })

      document.body.append(...probes.map(probe => probe.element))

      const next: Record< string, number > = {}

      probes.forEach(({ key, track, size, maxWidth, element }) => {
        const ratio = (element.getBoundingClientRect().width - parseFloat(track) * 100) / 100

        next[key] = Math.min(1, maxWidth / ((ratio * size) / 100))
      })

      probes.forEach(({ element }) => element.remove())

      if (!isCancelled) setFits(next)
    }

    // Wait for the display face itself, not just the fonts in flight, so nothing is measured in the fallback
    Promise.all([document.fonts.load('800 100px Imbue'), document.fonts.ready]).then(measure, measure)

    return () => {
      isCancelled = true
    }
  }, [paths])

  return (word: string, role: WordRole) => fits[`${role}:${word}`] ?? 1
}

type FocusWordProps = { word: string; fit: number; delay: number; progress: MotionValue< number > }

const FocusWord = ({ word, fit, delay, progress }: FocusWordProps) => {
  const ready = useReady()
  const focus = useSpring(progress, MOTION.focusSpring)
  const opacity = useTransform(focus, [0, 0.4, 1], [0.12, 0.22, 1])
  const filter = useTransform(focus, [0.2, 1], ['blur(26px)', 'blur(0px)'])
  const track = useTransform(focus, [0.3, 1], ['0.09em', '0.03em'])
  const backgroundPosition = useTransform(focus, [0.3, 1], ['90px 40px, -70px 30px', '0px 0px, 0px 0px'])

  return (
    <motion.div
      className='col-start-1 row-start-1'
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.24, ease: EASE } }}
      transition={{ delay, duration: 0.6, ease: EASE }}
    >
      <motion.p
        aria-hidden
        className={cn(WORD, WORD_TO, 'ps-ink-forest')}
        style={{ '--ps-fit': fit, '--ps-track': track, opacity, filter, backgroundPosition } as MotionStyle}
      >
        <ins className='no-underline'>{word}</ins>
      </motion.p>
    </motion.div>
  )
}

type WordListProps = {
  items: string[]
  label: string
  role: WordRole
  delay: number
  className: string
}

const WordList = ({ items, label, role, delay, className }: WordListProps) => {
  const { path, pair, previewPair, isStruck, selectPair, setPreviewPair } = usePath()
  const ready = useReady()
  const labels = useLabels()

  const shown = previewPair ?? pair
  const isFrom = role === 'from'

  return (
    <motion.ul
      data-ps-text
      aria-label={label}
      onPointerLeave={() => setPreviewPair(null)}
      className={cn(LIST, 'relative flex flex-col self-center sm:ml-[18px]', className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ delay, duration: 0.6 }}
    >
      <motion.span
        aria-hidden
        className='absolute inset-y-0 left-0 w-px origin-top bg-(--ps-rule)'
        initial={{ transform: 'scaleY(0)' }}
        animate={{ transform: ready ? 'scaleY(1)' : 'scaleY(0)' }}
        transition={{ delay, duration: 0.8, ease: EASE }}
      />

      {items.map((item, index) => {
        const isShown = index === shown
        const isDone = isStruck(path, index)
        const isBlank = !isFrom && !isDone

        return (
          <li key={index} className='relative'>
            {isShown && (
              <motion.span
                aria-hidden
                layoutId={`ps-mark-${role}`}
                className={cn('absolute inset-y-[3px] left-0 w-px', isFrom ? 'bg-foreground' : 'bg-primary')}
                transition={{ duration: 0.45, ease: EASE }}
              />
            )}
            <button
              type='button'
              aria-pressed={index === pair}
              aria-label={isBlank ? fill(labels.hiddenOutcome, { index: index + 1 }) : undefined}
              onClick={() => selectPair(index)}
              onPointerEnter={() => setPreviewPair(index)}
              onFocus={() => setPreviewPair(index)}
              onBlur={() => setPreviewPair(null)}
              className={cn(
                FOCUS,
                'grid cursor-pointer py-[9.5px] pl-[18px] text-left uppercase transition-colors duration-300 sm:pl-5',
                isShown && (isFrom ? 'text-foreground' : 'text-primary'),
                !isShown && isDone && (isFrom ? 'text-(--ps-quiet)' : 'text-primary/70'),
                !isShown && !isDone && 'hover:text-foreground text-(--ps-faint)'
              )}
            >
              <span className='col-start-1 row-start-1 grid overflow-y-clip'>
                <AnimatePresence initial={false}>
                  <motion.span
                    key={item}
                    className='relative col-start-1 row-start-1 whitespace-nowrap'
                    initial={{ transform: 'translateY(110%)', opacity: 0 }}
                    animate={{ transform: 'translateY(0%)', opacity: 1 }}
                    exit={{ transform: 'translateY(-110%)', opacity: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.5, ease: EASE }}
                  >
                    {isFrom ? (
                      item
                    ) : (
                      <motion.span
                        className='inline-block'
                        initial={false}
                        animate={{ clipPath: isDone ? 'inset(-20% -5% -20% 0%)' : 'inset(-20% 100% -20% 0%)' }}
                        transition={{ duration: 0.8, delay: isDone ? 0.35 : 0, ease: STRIKE_EASE }}
                      >
                        {item}
                      </motion.span>
                    )}

                    {!isFrom && (
                      <motion.span
                        aria-hidden
                        className='absolute right-[0.22em] bottom-0 left-0 h-px origin-right bg-current opacity-50'
                        initial={false}
                        animate={{ transform: isDone ? 'scaleX(0)' : 'scaleX(1)' }}
                        transition={{ duration: 0.8, delay: isDone ? 0.35 : 0, ease: STRIKE_EASE }}
                      />
                    )}
                    {isFrom && isDone && (
                      <motion.span
                        aria-hidden
                        className='absolute top-1/2 right-[0.25em] -left-[0.15em] h-px origin-left bg-current'
                        initial={{ transform: 'scaleX(0)' }}
                        animate={{ transform: 'scaleX(1)' }}
                        transition={{ duration: 0.5, ease: STRIKE_EASE }}
                      />
                    )}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
          </li>
        )
      })}
    </motion.ul>
  )
}

const GhostPen = ({ at, opacity }: { at: StrokePointType; opacity: MotionValue< number > }) => {
  return (
    <motion.span
      className='absolute grid size-[22px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-current/35'
      style={{ left: at.x, top: at.y, opacity }}
    >
      <span className='size-[10px] rounded-full bg-current' />
    </motion.span>
  )
}

type StrikeWordProps = {
  word: string
  fit: number
  gesture: StrokeGestureType
  delay: number
  progress: MotionValue< number >
  isStruck: boolean
  note?: string
  showHint: boolean
  onStrike: () => void
}

const StrikeWord = ({ word, fit, gesture, delay, progress, isStruck, note, showHint, onStrike }: StrikeWordProps) => {
  const ready = useReady()
  const labels = useLabels()
  const [box, setBox] = useState({ width: 0, height: 0 })
  const [isDrawing, setIsDrawing] = useState(false)

  const [stroke, setStroke] = useState< StrokeType >(() =>
    isStruck ? { points: designedPath(gesture), shown: DESIGNED_POINTS, isFinal: true } : EMPTY
  )

  const [ghostShown, setGhostShown] = useState(0)

  const zoneRef = useRef< HTMLButtonElement >(null)
  const pointsRef = useRef< NormPointType[] >([])
  const handRef = useRef({ x: 0, y: 0, time: 0, speed: 0, moved: 0, startX: 0, startY: 0 })
  const isHoveringRef = useRef(false)
  const hasBegunRef = useRef(false)
  const ghostRef = useRef< AnimationPlaybackControls | null >(null)

  const reach = useMotionValue(isStruck ? 1 : 0)
  const ink = useMotionValue(1)
  const press = useMotionValue(1)
  const ghostInk = useMotionValue(0)
  const ghostStrokeInk = useTransform(ghostInk, value => value * 0.32)

  const wordMask = useTransform(reach, value => {
    const at = ART.stroke.left + value * ART.stroke.width

    return `linear-gradient(90deg, color-mix(in srgb, var(--color-foreground) ${ART.struckInk * 100}%, transparent) ${at - 4}%, var(--color-foreground) ${at + 4}%)`
  })

  const canStrike = !isStruck
  const weight = (box.height / (ART.drawArea.height / 100)) * ART.strokeWeight

  const toPx = (points: { x: number; y: number; speed: number }[]): StrokePointType[] =>
    points.map(point => ({ x: point.x * box.width, y: point.y * box.height, speed: point.speed }))

  useEffect(() => {
    const zone = zoneRef.current

    if (!zone) return

    const observer = new ResizeObserver(([entry]) => {
      setBox({ width: entry.contentRect.width, height: entry.contentRect.height })
    })

    observer.observe(zone)

    return () => observer.disconnect()
  }, [])

  const setReach = (points: NormPointType[]) => {
    const value = furthest(points)

    reach.set(value)
    progress.set(value)
  }

  // As the line lands the ink presses once into the paper; a phone also gives a faint tap, but only for the visitor's own stroke
  const land = (byHand: boolean) => {
    animate(press, [1, 1.1, 1], { duration: 0.45, ease: EASE })
    if (byHand) navigator.vibrate?.(8)
    onStrike()
  }

  const reveal = (points: NormPointType[], from: number, duration: number, ease: EaseType, byHand = false) => {
    animate(from, points.length, {
      duration,
      ease: [...ease],
      onUpdate: value => {
        const shown = Math.max(2, Math.round(value))

        setStroke(current => ({ ...current, shown }))
        setReach(points.slice(0, shown))
      }
    }).then(() => land(byHand))
  }

  const stopGhost = () => {
    ghostRef.current?.stop()
    animate(ghostInk, 0, { duration: 0.25, ease: EASE }).then(() => setGhostShown(0))
  }

  const strikeWhole = () => {
    if (hasBegunRef.current) return

    hasBegunRef.current = true
    stopGhost()

    const points = designedPath(gesture)

    ink.set(1)
    setStroke({ points, shown: 2, isFinal: true })
    reveal(points, 2, MOTION.strike, STRIKE_EASE)
  }

  // A released drag past the threshold: the line carries on from the hand and settles toward the word's end, thinning to a point
  const strikeFromHand = () => {
    const hand = pointsRef.current
    const last = hand[hand.length - 1]
    const before = hand[Math.max(0, hand.length - 6)]
    const end = { x: 0.992, y: designedY(gesture, 0.992) + (last.y - designedY(gesture, last.x)) * 0.5 }
    const lastPx = { x: last.x * box.width, y: last.y * box.height }
    const endPx = { x: end.x * box.width, y: end.y * box.height }
    const span = Math.hypot(endPx.x - lastPx.x, endPx.y - lastPx.y)
    const dirX = (last.x - before.x) * box.width
    const dirY = (last.y - before.y) * box.height
    const dirLength = Math.hypot(dirX, dirY) || 1
    const controlPx = { x: lastPx.x + (dirX / dirLength) * span * 0.35, y: lastPx.y + (dirY / dirLength) * span * 0.35 }
    const speed = clamp(handRef.current.speed, 0.9, 2.2)
    const count = Math.max(2, Math.ceil(span / 6))

    const tail = Array.from({ length: count }, (_, index) => {
      const t = (index + 1) / count
      const x = (1 - t) ** 2 * lastPx.x + 2 * (1 - t) * t * controlPx.x + t * t * endPx.x
      const y = (1 - t) ** 2 * lastPx.y + 2 * (1 - t) * t * controlPx.y + t * t * endPx.y

      return { x: x / box.width, y: y / box.height, speed }
    })

    const points = [...hand, ...tail]
    const handLength = pathLength(toPx(hand))
    const fullLength = pathLength(toPx(points))

    setStroke({ points, shown: hand.length, isFinal: true, taperFrom: Math.max(handLength, fullLength * 0.6) })
    reveal(points, hand.length, 0.16 + 0.4 * (1 - last.x), EASE, true)
  }

  const handlePointerDown = (event: PointerEvent< HTMLButtonElement >) => {
    if (event.button !== 0 || !canStrike || !zoneRef.current || !box.width) return

    const zone = zoneRef.current.getBoundingClientRect()
    const x = event.clientX - zone.left
    const y = event.clientY - zone.top
    const first = { x: x / box.width, y: y / box.height, speed: 0.4 }

    zoneRef.current.setPointerCapture(event.pointerId)
    hasBegunRef.current = true
    stopGhost()
    handRef.current = { x, y, time: event.timeStamp, speed: 0.4, moved: 0, startX: x, startY: y }
    pointsRef.current = [first]
    ink.set(1)
    setStroke({ points: [first], shown: 1, isFinal: false })
    setIsDrawing(true)
  }

  const handlePointerMove = (event: PointerEvent< HTMLButtonElement >) => {
    if (!isDrawing || !zoneRef.current) return

    const zone = zoneRef.current.getBoundingClientRect()
    const x = clamp(event.clientX - zone.left, 0, box.width)
    const y = clamp(event.clientY - zone.top, 0, box.height)
    const hand = handRef.current
    const distance = Math.hypot(x - hand.x, y - hand.y)

    if (distance < 3) return

    const speed = hand.speed * 0.6 + (distance / Math.max(1, event.timeStamp - hand.time)) * 0.4
    const moved = Math.max(hand.moved, Math.hypot(x - hand.startX, y - hand.startY))

    handRef.current = { ...hand, x, y, time: event.timeStamp, speed, moved }
    pointsRef.current = [...pointsRef.current, { x: x / box.width, y: y / box.height, speed }]
    setStroke({ points: pointsRef.current, shown: pointsRef.current.length, isFinal: false })
    setReach(pointsRef.current)
  }

  const handlePointerUp = () => {
    if (!isDrawing) return

    setIsDrawing(false)

    if (handRef.current.moved >= 6 && reach.get() >= MOTION.dragStrike) {
      strikeFromHand()

      return
    }

    hasBegunRef.current = false
    animate(ink, 0, { duration: 0.35, ease: EASE }).then(() => setStroke(EMPTY))
    animate(reach, 0, { duration: 0.45, ease: EASE })
    animate(progress, 0, { duration: 0.45, ease: EASE })
  }

  // The demonstration plays on the first word only; any word still waiting a few seconds later has its line draw itself through
  useEffect(() => {
    if (!canStrike || !ready) return

    const timers: ReturnType< typeof setTimeout >[] = []
    const after = (seconds: number, run: () => void) => timers.push(setTimeout(run, seconds * 1000))
    const isBusy = () => isHoveringRef.current || hasBegunRef.current

    let onScreen = true

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
    })

    if (zoneRef.current) observer.observe(zoneRef.current)

    const demonstrate = () => {
      if (isBusy()) return

      const count = Math.round(DESIGNED_POINTS * MOTION.demo.reach)

      ghostInk.set(1)

      const ghost = animate(2, count, {
        duration: MOTION.demo.duration,
        ease: [...EASE],
        onUpdate: value => setGhostShown(Math.round(value))
      })

      ghostRef.current = ghost
      ghost.then(() => {
        if (!isBusy()) stopGhost()
      })
    }

    const autoStrike = () => {
      if (isBusy() || !onScreen || document.hidden) {
        after(1.5, autoStrike)

        return
      }

      strikeWhole()
    }

    if (showHint) after(delay + MOTION.demo.first, demonstrate)
    after(delay + (showHint ? MOTION.autoStrike.first : MOTION.autoStrike.next), autoStrike)

    return () => {
      timers.forEach(clearTimeout)
      observer.disconnect()
      ghostRef.current?.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scheduled once per word, once the entrance can start; the handlers read refs, so the first ones stay correct
  }, [ready])

  // Enter or Space strike it out for keyboard users; a pointer click never does, only a drawn stroke
  const handleClick = (event: MouseEvent< HTMLButtonElement >) => {
    if (event.detail === 0 && canStrike) strikeWhole()
  }

  return (
    <motion.div
      className='relative col-start-1 row-start-1'
      exit={{
        opacity: 0,
        transform: 'translateY(-14px)',
        filter: 'blur(6px)',
        transition: { duration: 0.24, ease: EASE }
      }}
    >
      <motion.del
        aria-hidden
        className={cn(WORD, WORD_FROM, 'ps-ink-worn block no-underline')}
        style={{ '--ps-fit': fit, maskImage: wordMask, WebkitMaskImage: wordMask } as MotionStyle}
        initial={{ opacity: 0, transform: 'scale(1.06)', filter: 'blur(4px)' }}
        animate={
          ready
            ? { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }
            : { opacity: 0, transform: 'scale(1.06)', filter: 'blur(4px)' }
        }
        transition={{ delay, duration: 0.55, ease: EASE }}
      >
        {word}
      </motion.del>

      <motion.div className={cn(DRAW, 'text-primary pointer-events-none')} style={{ opacity: ink, scaleY: press }}>
        {box.width > 0 && (
          <InkStroke
            points={toPx(stroke.points.slice(0, stroke.shown))}
            weight={weight}
            finalLength={stroke.isFinal ? pathLength(toPx(stroke.points)) : undefined}
            taperFrom={stroke.taperFrom}
            box={box}
            className='block size-full'
          />
        )}
      </motion.div>

      {ghostShown > 1 && box.width > 0 && (
        <div className={cn(DRAW, 'text-primary pointer-events-none')} aria-hidden>
          <motion.div className='absolute inset-0' style={{ opacity: ghostStrokeInk }}>
            <InkStroke
              points={toPx(designedPath(gesture).slice(0, ghostShown))}
              weight={weight}
              box={box}
              className='block size-full'
            />
          </motion.div>
          <GhostPen at={toPx(designedPath(gesture).slice(ghostShown - 1, ghostShown))[0]} opacity={ghostInk} />
        </div>
      )}

      <button
        ref={zoneRef}
        type='button'
        aria-label={fill(labels.strikeOut, { word })}
        disabled={!canStrike}
        className={cn(DRAW, FOCUS, 'ps-pen text-primary touch-pan-y rounded-[4px] select-none disabled:pointer-events-none')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={event => {
          isHoveringRef.current = true
          setPenCursor(event.currentTarget)
          stopGhost()
        }}
        onPointerLeave={() => {
          isHoveringRef.current = false
        }}
        onClick={handleClick}
      />

      <AnimatePresence mode='wait'>
        {note && !isDrawing && ready && (
          <motion.span
            key={note}
            aria-hidden
            data-ps-text
            className={cn(
              SERIF,
              'pointer-events-none absolute bottom-full left-0 mb-[clamp(10px,1.8cqi,20px)] flex items-end gap-1.5 text-[length:clamp(13px,2.1cqi,15.5px)] whitespace-nowrap text-(--ps-sage) italic [font-variation-settings:"opsz"_14]'
            )}
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{
              opacity: 1,
              transform: 'translateY(0px)',
              transition: { delay: canStrike ? delay + 0.5 : 0.4, duration: 0.5, ease: EASE }
            }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {note}
            <NoteArrow className='mb-[-0.55em] h-[1.35em] w-auto shrink-0' />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const TransformationArt = () => {
  const [isHintDone, setIsHintDone] = useState(false)

  const advanceRef = useRef< ReturnType< typeof setTimeout > >(undefined)

  const { paths, path, pair, hasInteracted, isStruck, markStruck, selectPair, selectPath, round, restart } = usePath()
  const getFit = useWordFit()
  const labels = useLabels()
  const progress = useMotionValue(0)
  const journey = useSpring(progress, MOTION.journeySpring)

  const option = paths.options[path]
  const from = option.from[pair]
  const to = option.to[pair]
  const story = `${round}-${path}-${pair}`

  const [firstStory] = useState(story)
  const struck = isStruck(path, pair)
  const timing = hasInteracted ? MOTION.swap : MOTION.load

  // The first programme's first pair holds each row's height, so a shorter word never shifts the layout
  const rows = { from: paths.options[0].from[0], to: paths.options[0].to[0] }

  const dials = {
    '--ps-list-col': `${ART.listWidth}px`,
    '--ps-stuck-size': ART.stuckSize,
    '--ps-clarity-size': ART.claritySize,
    '--ps-stroke-left': `${ART.stroke.left}%`,
    '--ps-stroke-width': `${ART.stroke.width}%`,
    '--ps-draw-top': `${ART.drawArea.top}%`,
    '--ps-draw-height': `${ART.drawArea.height}%`
  } as CSSProperties

  useEffect(() => {
    const settle = animate(progress, struck ? 1 : 0, { duration: 0.3, ease: EASE })

    return () => settle.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new story resets the stroke; striking the current one is the visitor's own doing
  }, [story])

  useEffect(() => () => clearTimeout(advanceRef.current), [story])

  const showHint = !isHintDone && story === firstStory

  // Struck counts the pair just struck too, which the context has not stored yet when the strike lands
  const isDone = (pathIndex: number, pairIndex: number) =>
    (pathIndex === path && pairIndex === pair) || isStruck(pathIndex, pairIndex)

  const firstOpen = (pathIndex: number) =>
    paths.options[pathIndex].from.findIndex((_, pairIndex) => !isDone(pathIndex, pairIndex))

  const isComplete = paths.options.every((_, pathIndex) => firstOpen(pathIndex) === -1)

  // After a strike, the next struggle not yet struck follows on its own; after the last one everything rewinds to the start
  const handleStrike = () => {
    markStruck(path, pair)
    setIsHintDone(true)

    const count = option.from.length

    const nextPair = Array.from({ length: count - 1 }, (_, step) => (pair + 1 + step) % count).find(
      index => !isDone(path, index)
    )

    if (nextPair !== undefined) {
      advanceRef.current = setTimeout(() => selectPair(nextPair), MOTION.advanceDelay * 1000)

      return
    }

    const total = paths.options.length

    const nextPath = Array.from({ length: total - 1 }, (_, step) => (path + 1 + step) % total).find(
      index => firstOpen(index) !== -1
    )

    if (nextPath === undefined) {
      advanceRef.current = setTimeout(restart, MOTION.restartDelay * 1000)

      return
    }

    advanceRef.current = setTimeout(() => selectPath(nextPath, firstOpen(nextPath)), MOTION.nextPathDelay * 1000)
  }

  return (
    <div
      className='@container mx-auto grid w-full max-w-[760px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center [--ps-list-w:0px] sm:grid-cols-[minmax(0,1fr)_var(--ps-list-w)] sm:[--ps-list-w:var(--ps-list-col)] lg:max-w-none'
      style={dials}
    >
      <p className='sr-only' aria-live='polite'>
        {fill(struck ? labels.struck : labels.waiting, { path: option.label, from, to })}
      </p>

      <div data-ps-text className='col-[1/3] row-1 grid place-items-center sm:col-1'>
        <span aria-hidden className={cn(WORD, WORD_FROM, 'invisible col-start-1 row-start-1')}>
          {rows.from}
        </span>
        <AnimatePresence mode='wait'>
          <StrikeWord
            key={story}
            word={from}
            fit={getFit(from, 'from')}
            gesture={option.stroke}
            delay={timing.from}
            progress={progress}
            isStruck={struck}
            note={struck ? (isComplete ? paths.doneNote : undefined) : showHint ? paths.strikeHint : undefined}
            showHint={showHint}
            onStrike={handleStrike}
          />
        </AnimatePresence>
      </div>

      <div data-ps-text className='text-primary col-[1/3] row-2 flex justify-center py-[max(14px,4.6cqi)] sm:col-1'>
        <AnimatePresence mode='wait'>
          <motion.div key={option.journey} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
            <DownArrow journey={option.journey} progress={journey} className='h-[max(30px,8cqi)] w-auto' />
          </motion.div>
        </AnimatePresence>
      </div>

      <div data-ps-text className='col-[1/3] row-3 grid place-items-center sm:col-1'>
        <span aria-hidden className={cn(WORD, WORD_TO, 'invisible col-start-1 row-start-1')}>
          {rows.to}
        </span>
        <AnimatePresence mode='wait'>
          <FocusWord key={story} word={to} fit={getFit(to, 'to')} delay={timing.to} progress={progress} />
        </AnimatePresence>
      </div>

      <WordList
        items={option.from}
        label={paths.fromLabel}
        role='from'
        delay={hasInteracted ? 0 : MOTION.load.lists}
        className='col-1 row-4 mt-10 sm:col-2 sm:row-1 sm:mt-0'
      />
      <WordList
        items={option.to}
        label={paths.toLabel}
        role='to'
        delay={hasInteracted ? 0 : MOTION.load.lists + 0.25}
        className='col-2 row-4 mt-10 sm:col-2 sm:row-3 sm:mt-0'
      />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Header (was header.tsx)
 * ---------------------------------------------------------------------------------------------------------------- */

const BurgerLines = ({ isOpen }: { isOpen: boolean }) => {
  return (
    <span aria-hidden className='relative block h-[10px] w-[22px]'>
      <motion.span
        className='bg-primary absolute inset-x-0 top-0 h-[1.5px] rounded-full'
        animate={
          isOpen ? { transform: 'translateY(4.25px) rotate(45deg)' } : { transform: 'translateY(0px) rotate(0deg)' }
        }
        transition={{ duration: 0.4, ease: EASE }}
      />
      <motion.span
        className='bg-primary absolute right-0 bottom-0 h-[1.5px] rounded-full'
        animate={
          isOpen
            ? { transform: 'translateY(-4.25px) rotate(-45deg)', width: 22 }
            : { transform: 'translateY(0px) rotate(0deg)', width: 14 }
        }
        transition={{ duration: 0.4, ease: EASE }}
      />
    </span>
  )
}

const RollText = ({ text }: { text: string }) => {
  return (
    <span aria-hidden className='inline-flex overflow-hidden leading-[1.25]'>
      {[...text].map((letter, index) => (
        <span
          key={index}
          data-letter={letter}
          style={{ '--ps-roll-i': index } as CSSProperties}
          className='text-foreground after:text-primary relative inline-block whitespace-pre transition-[translate] [transition-delay:calc(var(--ps-roll-i)*28ms)] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full after:absolute after:top-full after:left-0 after:content-[attr(data-letter)] motion-reduce:duration-1'
        >
          {letter === ' ' ? ' ' : letter}
        </span>
      ))}
    </span>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, login, cta, menuNote } = navigation
  const ready = useReady()
  const labels = useLabels()
  const menuId = useId()

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [pointed, setPointed] = useState< number | null >(null)

  const activeIndex = Math.max(
    0,
    links.findIndex(link => link.active)
  )

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    const root = document.documentElement
    const previous = root.style.overflow
    const handleKey = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && setIsMenuOpen(false)

    root.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)

    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [isMenuOpen])

  return (
    <header
      className={cn(
        'border-border sticky top-0 z-30 border-b transition-[background-color,box-shadow] duration-350 ease-[ease] motion-reduce:duration-1',
        isMenuOpen
          ? 'bg-background'
          : isScrolled
            ? 'bg-[color-mix(in_srgb,var(--color-background)_86%,transparent)] shadow-[0_10px_30px_-22px_color-mix(in_srgb,var(--color-foreground)_35%,transparent)] backdrop-blur-[14px]'
            : 'bg-[color-mix(in_srgb,var(--color-background)_0%,transparent)]'
      )}
    >
      <motion.nav
        initial={{ opacity: 0, transform: 'translateY(-10px)' }}
        animate={ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(-10px)' }}
        transition={{ delay: 0, duration: 0.8, ease: EASE }}
        aria-label={labels.nav}
        className={cn(WRAP, 'grid h-(--ps-nav-h) grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]')}
      >
        <a
          href={brand.href}
          className={cn(
            SERIF,
            FOCUS,
            'group/brand text-primary flex items-center gap-2 justify-self-start text-[26px] font-medium tracking-[-0.02em] [font-variation-settings:"opsz"_48] lg:text-[28px]'
          )}
        >
          <PathMark className='size-[27px] shrink-0 lg:size-[30px] group-hover/brand:[&_path]:animate-[ps-mark-draw_700ms_cubic-bezier(0.65,0,0.35,1)_both] group-hover/brand:[&_path]:[stroke-dasharray:40] group-focus-visible/brand:[&_path]:animate-[ps-mark-draw_700ms_cubic-bezier(0.65,0,0.35,1)_both] group-focus-visible/brand:[&_path]:[stroke-dasharray:40] motion-reduce:[&_path]:animate-none!' />
          <span className={TRIM}>{brand.name}</span>
        </a>

        <ul
          onPointerLeave={() => setPointed(null)}
          className={cn(
            SERIF,
            'text-foreground border-border hidden items-center rounded-full border bg-(--ps-capsule) p-1 text-[15px] whitespace-nowrap lg:flex xl:text-[15.5px]'
          )}
        >
          {links.map((link, index) => {
            const hasPill = (pointed ?? activeIndex) === index

            return (
              <li key={link.label} className='relative'>
                {hasPill && (
                  <motion.span
                    aria-hidden
                    layoutId='ps-nav-pill'
                    className='bg-primary/[0.07] absolute inset-0 rounded-full'
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
                <a
                  href={link.href}
                  data-slot='button'
                  aria-current={link.active ? 'page' : undefined}
                  onPointerEnter={() => setPointed(index)}
                  onFocus={() => setPointed(index)}
                  onBlur={() => setPointed(null)}
                  className={cn(
                    GHOST_BUTTON,
                    BARE,
                    FOCUS,
                    SERIF,
                    'relative flex h-9 items-center rounded-full px-[clamp(8px,calc(2.4vw-16.6px),18px)]! text-[15px] transition-colors duration-300 xl:text-[15.5px]',
                    hasPill ? 'text-primary hover:text-primary' : 'text-foreground/80 hover:text-foreground/80',
                    'leading-[1.5]'
                  )}
                >
                  <span className={TRIM}>{link.label}</span>
                  {link.active && <span aria-hidden className='bg-primary ml-2 size-1 rounded-full' />}
                </a>
              </li>
            )
          })}
        </ul>

        <div className='flex items-center gap-[clamp(20px,2.5vw,36px)] justify-self-end whitespace-nowrap'>
          <a
            href={login.href}
            aria-label={login.label}
            data-slot='button'
            className={cn(
              GHOST_BUTTON,
              BARE,
              FOCUS,
              SERIF,
              'group/roll relative hidden items-center py-2! text-[16px] lg:inline-flex',
              'leading-[1.5]'
            )}
          >
            <RollText text={login.label} />
          </a>
          <span aria-hidden className='bg-border -mx-[clamp(6px,0.9vw,14px)] hidden h-5 w-px xl:block' />
          <BookCallButton href={cta.href} label={cta.label} size='nav' className='hidden lg:inline-flex' />
          <button
            type='button'
            data-slot='button'
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            aria-label={isMenuOpen ? labels.closeMenu : labels.openMenu}
            onClick={() => setIsMenuOpen(open => !open)}
            className={cn(
              GHOST_BUTTON,
              BARE,
              FOCUS,
              '-mr-2.5 flex size-11 items-center justify-center rounded-full lg:hidden'
            )}
          >
            <BurgerLines isOpen={isMenuOpen} />
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id={menuId}
            className='bg-background fixed inset-x-0 top-(--ps-nav-h) bottom-0 flex flex-col overflow-y-auto lg:hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <ul className={cn(WRAP, SERIF, 'text-foreground flex flex-col pt-6')}>
              {[...links, login].map((link, index) => (
                <motion.li
                  key={link.label}
                  className='border-border border-b'
                  initial={{ opacity: 0, transform: 'translateY(18px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  transition={{ delay: 0.06 + index * 0.05, duration: 0.6, ease: EASE }}
                >
                  <a
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      FOCUS,
                      'flex min-h-[68px] items-baseline gap-4 text-[clamp(28px,8vw,36px)] tracking-[-0.015em] [font-variation-settings:"opsz"_48]'
                    )}
                  >
                    <span className={cn(CAPS, 'w-6 shrink-0 text-[10px] text-(--ps-sage)')}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              className={cn(WRAP, 'mt-auto pt-10 pb-[max(28px,env(safe-area-inset-bottom))]')}
              initial={{ opacity: 0, transform: 'translateY(18px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{ delay: 0.32, duration: 0.6, ease: EASE }}
            >
              <BookCallButton
                href={cta.href}
                label={cta.label}
                size='hero'
                onClick={() => setIsMenuOpen(false)}
                className='w-full'
              />
              <p className={cn(SERIF, 'text-muted-foreground mt-3 text-center text-[14px] italic')}>{menuNote}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Intro splash (was splash.tsx)
 * ---------------------------------------------------------------------------------------------------------------- */

type PhaseType = 'splash' | 'opening' | 'done'

type StageType = 'waiting' | 'walking' | 'arrived' | 'opening'

const SPLASH_WORD =
  'font-[family-name:"Imbue","Ps_Display_Fallback","Didot",ui-serif,Georgia,serif] text-[66px] font-extrabold tracking-[0.06em] uppercase [font-variation-settings:"opsz"_60]'

const GRID_LINES =
  '[background-image:linear-gradient(to_right,var(--ps-grid-color)_1px,transparent_1px),linear-gradient(to_bottom,var(--ps-grid-color)_1px,transparent_1px)] [mask-image:var(--ps-grid-fade)] [background-size:var(--ps-grid-cell)_var(--ps-grid-cell)] [background-position:center_top]'

const LAYOUTS = {
  wide: {
    viewBox: '0 0 1000 580',
    path: 'M150 430C150 300 400 330 500 280S700 150 850 150',
    start: { x: 150, y: 430 },
    end: { x: 850, y: 150 },
    className: 'hidden h-auto max-h-[60svh] w-[min(1080px,100%)] sm:block'
  },
  tall: {
    viewBox: '0 0 600 860',
    path: 'M140 690C140 540 330 570 300 430S460 300 460 175',
    start: { x: 140, y: 690 },
    end: { x: 460, y: 175 },
    className: 'h-full max-h-[62svh] w-auto max-w-full sm:hidden'
  }
}

type DrawingProps = {
  layout: keyof typeof LAYOUTS
  splash: SplashType
  progress: MotionValue< number >
  arrival: MotionValue< number >
  isWaiting: boolean
  onRing: (ring: SVGCircleElement | null) => void
}

const SplashDrawing = ({ layout, splash, progress, arrival, isWaiting, onRing }: DrawingProps) => {
  const pathRef = useRef< SVGPathElement >(null)

  const { viewBox, path, start, end, className } = LAYOUTS[layout]

  const pointAt = (value: number) => {
    const line = pathRef.current

    return line ? line.getPointAtLength(line.getTotalLength() * value) : start
  }

  const travellerX = useTransform(progress, value => pointAt(value).x)
  const travellerY = useTransform(progress, value => pointAt(value).y)
  const travellerOpacity = useTransform(progress, [0, 0.02], [0, 1])
  const clarityFilter = useTransform(arrival, [0, 1], ['blur(7px)', 'blur(0px)'])
  const clarityOpacity = useTransform(arrival, [0, 1], [0.25, 1])

  return (
    <svg viewBox={viewBox} className={cn('overflow-visible', className)} fill='none' aria-hidden>
      <path
        d={path}
        stroke='var(--color-primary)'
        strokeOpacity={0.14}
        strokeWidth={2}
        vectorEffect='non-scaling-stroke'
      />
      <motion.path
        ref={pathRef}
        d={path}
        stroke='var(--color-primary)'
        strokeWidth={2.5}
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
        style={{ pathLength: progress }}
      />

      {isWaiting && (
        <motion.circle
          cx={start.x}
          cy={start.y}
          fill='none'
          stroke='var(--color-primary)'
          strokeWidth={1.5}
          vectorEffect='non-scaling-stroke'
          r={10}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ transform: 'scale(1)', opacity: 0.4 }}
          animate={{ transform: 'scale(3.4)', opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <circle cx={start.x} cy={start.y} r={10} fill='var(--ps-dim)' />

      <motion.circle
        ref={onRing}
        cx={end.x}
        cy={end.y}
        r={14}
        stroke='var(--color-primary)'
        strokeWidth={2.5}
        vectorEffect='non-scaling-stroke'
        fill='var(--color-primary)'
        fillOpacity={arrival}
      />

      <motion.circle r={7} fill='var(--color-primary)' cx={travellerX} cy={travellerY} opacity={travellerOpacity} />

      <text x={start.x} y={start.y + 92} textAnchor='middle' className={SPLASH_WORD} fill='var(--ps-dim)'>
        {splash.from}
      </text>
      <motion.text
        x={end.x}
        y={end.y - 50}
        textAnchor='middle'
        className={SPLASH_WORD}
        fill='var(--color-primary)'
        style={{ filter: clarityFilter, opacity: clarityOpacity }}
      >
        {splash.to}
      </motion.text>
    </svg>
  )
}

type HeroSplashProps = {
  brandName: string
  splash: SplashType
  onOpen: () => void
  onDone: () => void
}

const HeroSplash = ({ brandName, splash, onOpen, onDone }: HeroSplashProps) => {
  const [stage, setStage] = useState< StageType >('waiting')
  const labels = useLabels()

  const ringsRef = useRef< (SVGCircleElement | null)[] >([])
  const walkRef = useRef< AnimationPlaybackControls | null >(null)
  const isLeavingRef = useRef(false)

  const progress = useMotionValue(0)
  const arrival = useMotionValue(0)
  const radius = useMotionValue(0)
  const reach = useMotionValue(1)
  const centerX = useMotionValue(0)
  const centerY = useMotionValue(0)
  const fade = useMotionValue(1)

  const edgeSize = useTransform(radius, value => value * 2)

  const edgeOpacity = useTransform([radius, reach], ([value, max]: number[]) =>
    value < 2 ? 0 : 1 - (value / max) ** 3
  )

  const opening = useMotionTemplate`radial-gradient(circle at ${centerX}px ${centerY}px, transparent ${radius}px, var(--color-foreground) calc(${radius}px + 1px))`

  const gridDials = { '--ps-grid-cell': `${GRID.cell}px` } as CSSProperties

  // Opens a window onto the hero from the destination ring (or the middle of the screen when skipped); with reduced motion it just fades
  const openOnto = (from?: { x: number; y: number }) => {
    if (isLeavingRef.current) return

    isLeavingRef.current = true
    walkRef.current?.stop()

    const width = globalThis.innerWidth
    const height = globalThis.innerHeight
    const x = from?.x ?? width / 2
    const y = from?.y ?? height / 2

    centerX.set(x)
    centerY.set(y)
    setStage('opening')
    onOpen()

    if (prefersReducedMotion()) {
      animate(fade, 0, { duration: 0.5, ease: EASE }).then(onDone)

      return
    }

    const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))

    reach.set(farthest)
    animate(radius, farthest, { duration: splash.open, ease: [0.65, 0, 0.35, 1] }).then(onDone)
  }

  const arrive = () => {
    if (isLeavingRef.current) return

    setStage('arrived')
    animate(arrival, 1, { duration: 0.6, ease: EASE })

    setTimeout(() => {
      // Of the two drawings only one is on screen; the opening grows from its ring
      const ring = ringsRef.current.map(element => element?.getBoundingClientRect()).find(box => box && box.width > 0)

      openOnto(ring ? { x: ring.left + ring.width / 2, y: ring.top + ring.height / 2 } : undefined)
    }, splash.arrive * 1000)
  }

  useEffect(() => {
    const start = setTimeout(() => {
      if (isLeavingRef.current) return

      setStage('walking')

      const walk = animate(progress, 1, { duration: splash.walk, ease: [0.65, 0, 0.35, 1] })

      walkRef.current = walk
      walk.then(arrive)
    }, splash.start * 1000)

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') openOnto()
    }

    globalThis.addEventListener('keydown', handleKeyDown)

    return () => {
      clearTimeout(start)
      walkRef.current?.stop()
      globalThis.removeEventListener('keydown', handleKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the sequence plays once, on mount; its steps only touch refs and motion values
  }, [])

  const handleRing = (index: number) => (ring: SVGCircleElement | null) => {
    ringsRef.current[index] = ring
  }

  return (
    <>
      <motion.div
        role='dialog'
        aria-modal='true'
        aria-label={fill(labels.intro, { brand: brandName })}
        className={cn(
          'bg-background fixed inset-0 z-50 grid min-h-svh grid-rows-[auto_1fr_auto] overflow-x-clip select-none',
          stage === 'opening' && 'pointer-events-none'
        )}
        style={{
          opacity: fade,
          maskImage: stage === 'opening' ? opening : undefined,
          WebkitMaskImage: stage === 'opening' ? opening : undefined
        }}
      >
        <span aria-hidden className={cn('pointer-events-none absolute inset-0', GRID_LINES)} style={gridDials} />

        <div className={cn(WRAP, 'relative flex h-16 items-center justify-between lg:h-[74px]')}>
          <span
            className={cn(
              SERIF,
              'text-primary flex items-center gap-2 text-[26px] font-medium tracking-[-0.02em] [font-variation-settings:"opsz"_48] lg:text-[28px]'
            )}
          >
            <PathMark className='size-[27px] shrink-0 lg:size-[30px]' />
            {brandName}
          </span>
          <button
            type='button'
            onClick={() => openOnto()}
            className={cn(
              CAPS,
              SPLASH_FOCUS,
              'hover:text-primary -mr-2 rounded-full px-2 py-3 text-[10.5px] tracking-[0.24em] text-(--ps-sage) transition-colors duration-300'
            )}
          >
            {splash.skip}
          </button>
        </div>

        <div className='relative grid min-h-0 place-items-center px-5'>
          {(['wide', 'tall'] as const).map((layout, index) => (
            <SplashDrawing
              key={layout}
              layout={layout}
              splash={splash}
              progress={progress}
              arrival={arrival}
              isWaiting={stage === 'waiting'}
              onRing={handleRing(index)}
            />
          ))}
        </div>

        <div className='relative flex flex-col items-center px-5 pb-[max(40px,env(safe-area-inset-bottom))] text-center lg:pb-16'>
          <p
            className={cn(
              SERIF,
              'text-muted-foreground text-[clamp(17px,1.6vw,21px)] italic [font-variation-settings:"opsz"_18]'
            )}
          >
            {splash.line}
          </p>
        </div>
      </motion.div>

      {stage === 'opening' && (
        <motion.span
          aria-hidden
          className='border-primary pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px]'
          style={{ left: centerX, top: centerY, width: edgeSize, height: edgeSize, opacity: edgeOpacity }}
        />
      )}
    </>
  )
}

type HeroIntroProps = { brandName: string; splash: SplashType; enabled: boolean; children: ReactNode }

// The hero renders underneath from the start; when the splash begins to open the hero is remounted, so its entrance plays in the window that opens onto it
const HeroIntro = ({ brandName, splash, enabled, children }: HeroIntroProps) => {
  const [phase, setPhase] = useState< PhaseType >(enabled ? 'splash' : 'done')

  const isDone = phase === 'done'

  useEffect(() => {
    if (isDone) return

    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = 'hidden'

    return () => {
      root.style.overflow = previous
    }
  }, [isDone])

  return (
    <>
      <div key={phase === 'splash' ? 'waiting' : 'live'} className='contents'>
        {children}
      </div>
      {!isDone && (
        <HeroSplash
          brandName={brandName}
          splash={splash}
          onOpen={() => setPhase('opening')}
          onDone={() => setPhase('done')}
        />
      )}
    </>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Grid glow and trust strip (was hero-section-56.tsx)
 * ---------------------------------------------------------------------------------------------------------------- */

type BloomType = { column: number; row: number; startedAt: number; lifetime: number; peak: number }

const GRID_GLOW = {
  fallbackColor: 'transparent',
  everyMs: 170,
  maxLit: 8,
  duration: [1.4, 3] as const,
  strength: [0.45, 0.9] as const
}

const STRIP_START = 1.9

// The stars fill in one after another; the base delay is set per round, so hovering the rating replays them at once
const STARS_IN =
  '[&>*]:animate-[ps-star-in_450ms_cubic-bezier(0.22,1,0.36,1)_var(--ps-star-delay)_both] motion-reduce:[&>*]:animate-none [&>:nth-child(1)]:[--ps-star-delay:var(--ps-star-base)] [&>:nth-child(2)]:[--ps-star-delay:calc(var(--ps-star-base)+0.08s)] [&>:nth-child(3)]:[--ps-star-delay:calc(var(--ps-star-base)+0.16s)] [&>:nth-child(4)]:[--ps-star-delay:calc(var(--ps-star-base)+0.24s)] [&>:nth-child(5)]:[--ps-star-delay:calc(var(--ps-star-base)+0.32s)]'

const STARS_HIDDEN = '[&>*]:opacity-15 [&>*]:scale-60'

// Everything with words in it: no box lights behind these, so the text always sits on quiet paper
const TEXT_AREAS = '[data-ps-copy] > *, [data-ps-text]'

// Keeps the grid whole and lights its boxes in a pale brand green; the cell is fitted so whole rows end on the strip's line
const GridGlow = () => {
  const canvasRef = useRef< HTMLCanvasElement >(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const context = canvas?.getContext('2d')

    if (!canvas || !host || !context) return

    const isStill = prefersReducedMotion()
    const blooms: BloomType[] = []
    const between = (range: readonly [number, number]) => range[0] + Math.random() * (range[1] - range[0])
    let frame = 0
    let lastSpawn = 0
    let isVisible = true

    // Text boxes are measured on layout changes and read from here in the frame loop; while the entrance still moves the copy they are read live
    let boxes: { left: number; top: number; right: number; bottom: number }[] | null = null
    const settleAt = performance.now() + 3000

    const invalidate = () => {
      boxes = null
    }

    const measureBoxes = () => {
      const origin = canvas.getBoundingClientRect()

      return [...host.querySelectorAll< HTMLElement >(TEXT_AREAS)].map(element => {
        const box = element.getBoundingClientRect()

        return {
          left: box.left - origin.left,
          top: box.top - origin.top,
          right: box.right - origin.left,
          bottom: box.bottom - origin.top
        }
      })
    }

    // The glow colour is a token, so it follows the theme; it is resolved through the canvas's own `color` so a
    // token written as color-mix() or oklch() still reaches the 2D context as a concrete colour
    let glow: string = GRID_GLOW.fallbackColor

    const readGlow = () => {
      canvas.style.color = 'var(--ps-glow)'
      glow = getComputedStyle(canvas).color || GRID_GLOW.fallbackColor
    }

    readGlow()

    const themeObserver = new MutationObserver(readGlow)

    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })

    let isBlank = true
    let size = { width: 0, height: 0, cell: GRID.cell, offsetX: 0, columns: 0, rows: 0 }

    const resize = () => {
      const ratio = Math.min(globalThis.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const strip = host.querySelector< HTMLElement >('[data-ps-strip]')
      const area = strip ? strip.offsetTop : height
      const rows = Math.max(1, Math.round(area / GRID.cell))
      const cell = area / rows
      const offsetX = ((width / 2 - cell / 2) % cell) - cell

      host.style.setProperty('--ps-grid-cell', `${cell}px`)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      size = { width, height, cell, offsetX, columns: Math.ceil((width - offsetX) / cell), rows }
    }

    const strength = (bloom: BloomType, age: number) => {
      const t = Math.min(1, Math.max(0, age / bloom.lifetime))

      return bloom.peak * Math.sin(Math.PI * t) ** 1.2
    }

    const draw = (now: number) => {
      frame = 0

      if (!isVisible) return

      if (now - lastSpawn > GRID_GLOW.everyMs && blooms.length < GRID_GLOW.maxLit) {
        lastSpawn = now

        let textBoxes

        if (now < settleAt) {
          textBoxes = measureBoxes()
        } else {
          boxes ??= measureBoxes()
          textBoxes = boxes
        }

        const isClear = (column: number, row: number) => {
          const left = size.offsetX + column * size.cell
          const top = row * size.cell

          return textBoxes.every(
            box =>
              left + size.cell < box.left - 6 ||
              left > box.right + 6 ||
              top + size.cell < box.top - 6 ||
              top > box.bottom + 6
          )
        }

        let column = -1
        let row = -1

        for (let tries = 0; tries < 30; tries++) {
          const nextColumn = 1 + Math.floor(Math.random() * Math.max(1, size.columns - 2))
          const nextRow = Math.floor(Math.random() * size.rows)

          if (
            isClear(nextColumn, nextRow) &&
            !blooms.some(bloom => bloom.column === nextColumn && bloom.row === nextRow)
          ) {
            column = nextColumn
            row = nextRow
            break
          }
        }

        if (column >= 0) {
          const peak = between(GRID_GLOW.strength)

          blooms.push({ column, row, startedAt: now, lifetime: between(GRID_GLOW.duration) * 1000, peak })
        }
      }

      if (!blooms.length && isBlank) {
        frame = requestAnimationFrame(draw)

        return
      }

      context.clearRect(0, 0, size.width, size.height)
      context.fillStyle = glow

      for (let index = blooms.length - 1; index >= 0; index--) {
        const bloom = blooms[index]
        const age = now - bloom.startedAt

        if (age > bloom.lifetime) {
          blooms.splice(index, 1)
          continue
        }

        context.globalAlpha = strength(bloom, age)
        context.fillRect(
          size.offsetX + bloom.column * size.cell + 1,
          bloom.row * size.cell + 1,
          size.cell - 1,
          size.cell - 1
        )
      }

      context.globalAlpha = 1
      isBlank = !blooms.length
      frame = requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      if (isVisible && !frame && !isStill) frame = requestAnimationFrame(draw)
    })

    const resizeObserver = new ResizeObserver(() => {
      invalidate()
      resize()
    })

    const contentObserver = new ResizeObserver(invalidate)
    const observeText = () => host.querySelectorAll< HTMLElement >(TEXT_AREAS).forEach(el => contentObserver.observe(el))

    const mutationObserver = new MutationObserver(() => {
      invalidate()
      observeText()
    })

    observeText()
    mutationObserver.observe(host, { childList: true, subtree: true, characterData: true })
    host.addEventListener('transitionend', invalidate)
    host.addEventListener('animationend', invalidate)
    document.fonts.ready.then(invalidate)
    globalThis.addEventListener('resize', invalidate)

    resize()
    resizeObserver.observe(host)

    if (!isStill) {
      observer.observe(canvas)
      frame = requestAnimationFrame(draw)
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      contentObserver.disconnect()
      mutationObserver.disconnect()
      themeObserver.disconnect()
      host.removeEventListener('transitionend', invalidate)
      host.removeEventListener('animationend', invalidate)
      globalThis.removeEventListener('resize', invalidate)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 -z-10 size-full' />
}

const TrustStrip = ({ trust }: { trust: TrustType }) => {
  const [starRound, setStarRound] = useState(0)

  const count = useMotionValue(0)
  const shownScore = useTransform(count, value => value.toFixed(1))

  const { field, isGoalChosen } = usePath()
  const ready = useReady()
  const labels = useLabels()

  // The score split into the number that counts up and what follows it ("4.9" and "/5")
  const [, score, scoreRest] = trust.rating.score.match(/^([\d.]+)(.*)$/) ?? ['', '0', trust.rating.score]

  // Step one is done once a field is written in, step two once a goal is chosen; step three is the call itself
  const done = [Boolean(field), isGoalChosen, false]

  useEffect(() => {
    if (!ready) return

    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => count.set(parseFloat(score)))

      return () => cancelAnimationFrame(frame)
    }

    const counting = animate(count, parseFloat(score), { delay: STRIP_START + 0.45, duration: 1.4, ease: EASE })

    return () => counting.stop()
  }, [score, count, ready])

  return (
    <motion.div
      data-ps-strip
      className='bg-background relative'
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ delay: STRIP_START, duration: 0.8, ease: EASE }}
    >
      <motion.span
        aria-hidden
        className='bg-border absolute inset-x-0 top-0 h-px origin-left'
        initial={{ transform: 'scaleX(0)' }}
        animate={{ transform: ready ? 'scaleX(1)' : 'scaleX(0)' }}
        transition={{ delay: STRIP_START, duration: 1.4, ease: EASE }}
      />

      <div
        className={cn(WRAP, 'flex flex-wrap items-center gap-x-10 gap-y-7 py-8 xl:flex-nowrap xl:gap-x-0 xl:py-[30px]')}
      >
        <motion.p
          className={cn(CAPS, 'order-1 shrink-0 text-[10px] leading-[1.7] text-(--ps-dim-soft)')}
          initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
          transition={{ delay: STRIP_START + 0.1, duration: 0.9, ease: EASE }}
        >
          {trust.label.map(line => (
            <span key={line} className='block'>
              {line}
            </span>
          ))}
        </motion.p>

        <ol className='order-2 flex w-full flex-col gap-3 sm:order-3 sm:flex-row sm:items-center sm:gap-0 xl:order-2 xl:w-auto xl:flex-1 xl:px-[clamp(16px,3vw,48px)]'>
          {trust.steps.map((step, index) => {
            const isDone = done[index]
            const isNext = !isDone && done.slice(0, index).every(Boolean)

            return (
              <motion.li
                key={step.number}
                className='flex items-center gap-3 sm:flex-1'
                initial={{ opacity: 0, transform: 'translateY(8px)' }}
                animate={
                  ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(8px)' }
                }
                transition={{ delay: STRIP_START + 0.25 + index * 0.1, duration: 0.7, ease: EASE }}
              >
                <span
                  className={cn(
                    CAPS,
                    'shrink-0 text-[10.5px] transition-colors duration-500',
                    isDone || isNext ? 'text-primary' : 'text-(--ps-muted)'
                  )}
                >
                  {step.number}
                </span>
                <span
                  className={cn(
                    SERIF,
                    'relative text-[15.5px] whitespace-nowrap transition-colors duration-500',
                    isDone ? 'text-primary' : isNext ? 'text-foreground' : 'text-(--ps-quiet)'
                  )}
                >
                  {step.text}
                  <motion.span
                    aria-hidden
                    className='bg-primary absolute -bottom-1 left-0 h-px w-full origin-left'
                    initial={false}
                    animate={{ transform: isDone ? 'scaleX(1)' : 'scaleX(0)' }}
                    transition={{ duration: 0.6, ease: STRIKE_EASE }}
                  />
                </span>
                {index < trust.steps.length - 1 && (
                  <span aria-hidden className='bg-border mx-4 hidden h-px flex-1 sm:block' />
                )}
              </motion.li>
            )
          })}
        </ol>

        <div
          onPointerEnter={() => setStarRound(current => current + 1)}
          className='relative order-3 flex shrink-0 items-center gap-7 sm:order-2 sm:ml-auto xl:order-3 xl:py-2 xl:pl-[clamp(24px,2.7vw,44px)]'
        >
          <motion.span
            aria-hidden
            className='absolute inset-y-0 left-0 hidden w-px origin-top bg-(--ps-rule-soft) xl:block'
            initial={{ transform: 'scaleY(0)' }}
            animate={{ transform: ready ? 'scaleY(1)' : 'scaleY(0)' }}
            transition={{ delay: STRIP_START + 0.3, duration: 0.8, ease: EASE }}
          />
          <div>
            <p
              className={cn(
                SERIF,
                'text-primary text-[30px] leading-none tabular-nums [font-variation-settings:"opsz"_36]'
              )}
            >
              <span className='sr-only'>{trust.rating.score}</span>
              <span aria-hidden>
                <motion.span>{shownScore}</motion.span>
                {scoreRest}
              </span>
            </p>
            <StarRating
              key={starRound}
              count={trust.rating.stars}
              label={fill(labels.rating, { score: trust.rating.score.replace('/', ' out of ') })}
              style={{ '--ps-star-base': `${starRound === 0 ? STRIP_START + 0.9 : 0}s` } as CSSProperties}
              className={cn('[&_svg]:text-primary mt-2 gap-[5px]', ready ? STARS_IN : STARS_HIDDEN)}
            />
          </div>
          <p className={cn(CAPS, 'text-[10px] leading-[1.9] tracking-[0.24em] whitespace-nowrap text-(--ps-dim)')}>
            {trust.rating.label.map(line => (
              <span key={line} className='block'>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

const HeroLayout = ({ navigation, content }: { navigation?: NavigationType; content: HeroContentType }) => {
  const ready = useReady()

  const gridDials = { '--ps-grid-cell': `${GRID.cell}px` } as CSSProperties

  return (
    <section className='bg-background relative flex min-h-svh flex-col overflow-x-clip'>
      {navigation && <Header navigation={navigation} />}
      <div
        className={cn(
          'relative isolate flex flex-1 flex-col before:absolute before:inset-0 before:-z-10',
          'before:[background-image:linear-gradient(to_right,var(--ps-grid-color)_1px,transparent_1px),linear-gradient(to_bottom,var(--ps-grid-color)_1px,transparent_1px)] before:[mask-image:var(--ps-grid-fade)] before:[background-size:var(--ps-grid-cell)_var(--ps-grid-cell)] before:[background-position:center_top]',
          ready ? 'before:animate-[ps-fade_1.4s_ease-out_both] motion-reduce:before:animate-none' : 'before:opacity-0'
        )}
        style={gridDials}
      >
        <GridGlow />
        <div
          className={cn(
            WRAP,
            'grid flex-1 content-center gap-y-16 pt-12 pb-14 lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:items-center lg:gap-x-[clamp(24px,2.3vw,32px)] lg:py-[clamp(40px,8svh,88px)] xl:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]'
          )}
        >
          <HeroCopy copy={content.copy} />
          <TransformationArt />
        </div>
        <TrustStrip trust={content.trust} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------------------------------
 * Public component
 * ---------------------------------------------------------------------------------------------------------------- */

const HeroSection56 = ({
  navigation,
  content,
  showIntro = true,
  fontsHref = DEFAULT_FONTS_HREF,
  labels,
  className
}: HeroSection56Props) => {
  return (
    <div
      data-slot={ROOT_SLOT}
      className={cn(
        'bg-background text-foreground w-full font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif] subpixel-antialiased [text-rendering:auto]',
        className
      )}
    >
      {fontsHref ? <style>{`@import url("${fontsHref}");`}</style> : null}
      <style>{FALLBACK_FACES}</style>
      <style>{STYLES}</style>
      <LabelsContext.Provider value={{ ...DEFAULT_LABELS, ...labels }}>
        <HeroIntro brandName={content.brandName} splash={content.splash} enabled={showIntro}>
          <PathProvider paths={content.paths} fieldCopy={content.fieldCopy}>
            <HeroLayout navigation={navigation} content={content} />
          </PathProvider>
        </HeroIntro>
      </LabelsContext.Provider>
    </div>
  )
}

export { HeroSection56 }
export default HeroSection56
