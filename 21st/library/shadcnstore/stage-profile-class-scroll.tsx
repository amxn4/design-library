"use client"

/**
 * Stage Profile Class Scroll: a 45 minute Spin Climb at Limber (a boutique studio network) drawn
 * as a cycling stage profile in 3D. The route is a solid ridge: a zone-coloured wall, a road on
 * top and a cast shadow on the floor. A rider dot climbs it minute by minute while the cue card
 * rolls its resistance and cadence over, and the ridge swings round and pushes in so each climb
 * faces you.
 *
 * Plays on its own. "Next climb" rides to the next climb in 900 ms; the wheel, a drag and the
 * arrow keys scrub the class. The wheel is captured only while the stage is fully on screen,
 * never in the middle of a page scroll, never with Ctrl (pinch zoom), and let go at both ends;
 * nothing locks the page. While the ride has keyboard focus it holds still, so a screen reader
 * is not read a new value every second. `id="next-climb"` is the click target 21st's video uses:
 * keep it unique on the page.
 *
 * Every colour is a shadcn token reached through `currentColor`, `var(--color-x)` and
 * `color-mix()`, so a theme or dark-mode change repaints the ridge live. All data is fixed below;
 * nothing reads the clock (except to animate) or randomness.
 */

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react"
import { Bike, Mountain, Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------ */
/* Data: one point a minute, six segments. Segment minutes add up to 45.                      */
/* ------------------------------------------------------------------------------------------ */

type Zone = 1 | 2 | 3 | 4 | 5

type ProfilePoint = {
  /** Resistance on the bike's 1 to 10 dial. */
  resistance: number
  /** Target cadence in revolutions a minute. */
  rpm: number
  /** Height of the virtual route in metres; it shapes the ridge. */
  elevation: number
}

type Segment = {
  id: string
  name: string
  detail: string
  start: number
  end: number
  /** Which of `chart-1..5` colours the segment. */
  zone: Zone
  /** Climbs tilt the ridge up towards you. */
  climb: boolean
  /** A stop of the ride button: the climbs and the summit, in order, then back to the start. */
  climbStart: boolean
  /** How the ride button names this stop: "Ride to Kinglake". */
  stop?: string
  /** The camera centres this segment fully (the summit), instead of a gentle pan. */
  centre?: boolean
  /** Degrees the ridge swings round while this segment is ridden. */
  yaw: number
  /** How far the camera pushes in; climbs fill more of the frame. */
  zoom: number
  cue: string
}

/** [resistance, rpm, elevation] for minutes 1 to 45 of the class. */
const POINT_ROWS: [number, number, number][] = [
  // Warm-up spin, minutes 1 to 6
  [2, 84, 40], [3, 88, 42], [3, 90, 45], [4, 92, 49], [4, 95, 53], [3, 92, 56],
  // Seated climb "1 in 20", minutes 7 to 14: about 17 m a minute, a 5% road
  [5, 82, 70], [6, 80, 88], [6, 78, 105], [7, 76, 123], [7, 74, 140], [7, 72, 158], [8, 70, 175], [8, 70, 193],
  // Sprint block, minutes 15 to 22: four flat-out minutes, each followed by an easy one
  [6, 112, 198], [3, 88, 202], [6, 116, 199], [3, 88, 204], [6, 118, 201], [3, 86, 206], [6, 120, 203], [3, 84, 207],
  // Standing climb "Kinglake", minutes 23 to 33: out of the saddle, about 24 m a minute
  [7, 68, 226], [8, 66, 249], [8, 64, 273], [8, 64, 297], [9, 62, 322], [9, 60, 347], [8, 64, 370], [9, 60, 395], [9, 58, 421], [9, 58, 446], [8, 62, 468],
  // Peak, minutes 34 to 38
  [9, 56, 489], [10, 52, 508], [9, 56, 522], [10, 50, 537], [10, 54, 544],
  // Spin-out, minutes 39 to 45
  [5, 88, 531], [4, 92, 497], [3, 92, 448], [3, 90, 386], [2, 86, 312], [2, 82, 228], [1, 78, 146],
]

const POINTS: ProfilePoint[] = POINT_ROWS.map(([resistance, rpm, elevation]) => ({ resistance, rpm, elevation }))

const SEGMENTS: Segment[] = [
  { id: "warm-up", name: "Warm-up spin", detail: "Easy legs", start: 0, end: 6, zone: 2, climb: false, climbStart: false, yaw: -6, zoom: 1, cue: "Find your rhythm. Light legs, breathe through the nose." },
  { id: "seated", name: "Seated climb", detail: "1 in 20", start: 6, end: 14, zone: 4, climb: true, climbStart: true, stop: "the seated climb", yaw: -10, zoom: 1.05, cue: "Stay seated, hands wide, push through the whole stroke." },
  { id: "sprint", name: "Sprint block", detail: "4 × 1 min", start: 14, end: 22, zone: 3, climb: false, climbStart: false, yaw: 3, zoom: 1, cue: "Flat out for a minute, easy for a minute. Four times." },
  { id: "kinglake", name: "Standing climb", detail: "Kinglake", start: 22, end: 33, zone: 5, climb: true, climbStart: true, stop: "Kinglake", yaw: 17, zoom: 1.3, cue: "Out of the saddle. Add a quarter turn when it eases." },
  { id: "peak", name: "Peak", detail: "Top of Kinglake", start: 33, end: 38, zone: 1, climb: true, climbStart: true, stop: "the summit", centre: true, yaw: -15, zoom: 1.42, cue: "Your heaviest gear for five minutes. Then it is downhill." },
  { id: "spin-out", name: "Spin-out", detail: "Legs loose", start: 38, end: 45, zone: 2, climb: false, climbStart: false, yaw: 2, zoom: 1, cue: "Drop the gear, spin it out and let the heart rate fall." },
]

const CLASS_MINUTES = 45

const COACH = { name: "Marco Silva", initials: "MS" }
const LEDE = "Two climbs, one sprint block and a seven-minute spin-out. You see the route before you book."
const LAST_WEEK = "Last week, Thu 19 Nov"
/** The section's own anchor; the booking link points at it so it is never a dead end. */
const SECTION_ID = "spin-climb-45"

const ZONE_CLASS: Record<Zone, string> = {
  1: "text-chart-1",
  2: "text-chart-2",
  3: "text-chart-3",
  4: "text-chart-4",
  5: "text-chart-5",
}

/* ------------------------------------------------------------------------------------------ */
/* Profile maths                                                                              */
/* ------------------------------------------------------------------------------------------ */

const LAST_POINT = POINTS.length - 1
const ELEVATION_MIN = Math.min(...POINTS.map(point => point.elevation))
const ELEVATION_MAX = Math.max(...POINTS.map(point => point.elevation))
/** Index of the highest point: before it the card prefers the left of the rider. */
const SUMMIT = POINTS.reduce((best, point, index) => (point.elevation > POINTS[best].elevation ? index : best), 0)

/**
 * Height of the route at any minute, 0 to 1. Each point sits in the middle of its minute and a
 * Catmull-Rom curve runs through them, so the road is smooth without moving any point. The first
 * and last half minutes carry on at the end slopes: clamping them flat left a level step at the
 * foot of the descent, where the road suddenly showed its top.
 */
function heightAt(minute: number): number {
  if (minute < 0.5 || minute > LAST_POINT + 0.5) {
    const [a, b] = minute < 0.5 ? [POINTS[0], POINTS[1]] : [POINTS[LAST_POINT - 1], POINTS[LAST_POINT]]
    const anchor = minute < 0.5 ? POINTS[0].elevation : POINTS[LAST_POINT].elevation
    const offset = minute < 0.5 ? minute - 0.5 : minute - (LAST_POINT + 0.5)
    return (anchor + offset * (b.elevation - a.elevation) - ELEVATION_MIN) / (ELEVATION_MAX - ELEVATION_MIN)
  }
  const position = minute - 0.5
  const index = Math.min(Math.floor(position), POINTS.length - 2)
  const t = position - index
  const at = (i: number) => POINTS[Math.min(Math.max(i, 0), LAST_POINT)].elevation
  const p0 = at(index - 1)
  const p1 = at(index)
  const p2 = at(index + 1)
  const p3 = at(index + 2)
  const value =
    0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)
  return (value - ELEVATION_MIN) / (ELEVATION_MAX - ELEVATION_MIN)
}

function segmentIndexAt(minute: number): number {
  const index = SEGMENTS.findIndex(segment => minute < segment.end)
  return index === -1 ? SEGMENTS.length - 1 : index
}

/**
 * What a position reads as. The minute label and the numbers come from the same rounded minute,
 * so the card never shows minute 6 with minute 5's resistance and segment.
 */
function readingAt(position: number) {
  const minute = Math.min(CLASS_MINUTES, Math.max(0, Math.round(position)))
  const index = Math.min(minute, LAST_POINT)
  return { minute, index, point: POINTS[index], segmentIndex: segmentIndexAt(index + 0.5) }
}

function rangeOf(values: number[]): string {
  const low = Math.min(...values)
  const high = Math.max(...values)
  return low === high ? `${low}` : `${low} to ${high}`
}

/** Minutes of the route sampled every quarter minute, ends included. */
function samples(from: number, to: number, step = 0.25): number[] {
  const list = [from]
  for (let minute = Math.floor(from / step + 1) * step; minute < to - 1e-6; minute += step) {
    list.push(minute)
  }
  list.push(to)
  return list
}

/* ------------------------------------------------------------------------------------------ */
/* The 3D stage                                                                               */
/* ------------------------------------------------------------------------------------------ */

/**
 * The scene is projected in script rather than built from CSS 3D planes. A CSS `rotateX` on a
 * flat SVG can only show the profile lying on a tilted card; the road on top is curved, so it
 * cannot be a plane, and stacked 3D layers flicker where they meet as the plane tilts. A tiny
 * camera (pan, swing, tilt, push-in, 1,100 px perspective) writing plain SVG paths gives a solid
 * ridge with faces drawn back to front, stays vector-sharp at any pixel ratio and never z-fights.
 */
type Layout = {
  /** viewBox width; always 1000 so every constant below reads as a share of it. */
  w: number
  h: number
  /** World units per class minute. */
  unit: number
  /** Thickness of the ridge, front to back. */
  depth: number
  /** Height of the tallest point above the plinth. */
  rise: number
  plinth: number
  /** Screen height of the camera's pivot. */
  pivotY: number
  /** How far the camera may pan before an end of the route comes inside the frame. */
  maxPan: number
  perspective: number
}

function layoutFor(aspect: number): Layout {
  const w = 1000
  const h = w / aspect
  const portrait = aspect < 0.95
  // The whole route stays in frame with the summit visible, on a phone too: the profile is the
  // picture. A longer, panning route on a phone was tried and showed a flat stub under the card.
  const length = w * (portrait ? 0.9 : 0.88)
  return {
    w,
    h,
    unit: length / CLASS_MINUTES,
    depth: Math.min(Math.max(length * 0.075, 52), 90),
    rise: h * (portrait ? 0.6 : 0.66),
    plinth: h * 0.06,
    pivotY: h * (portrait ? 0.48 : 0.53),
    maxPan: Math.max(w * 0.05, length / 2 - w * 0.42),
    // 1,100 CSS px of perspective on an 800 px stage, written in viewBox units.
    perspective: 1100 * (w / 800) * 1.5,
  }
}

type Camera = { pan: number; yaw: number; tilt: number; zoom: number }

type Project = (x: number, y: number, z: number) => [number, number]

/**
 * x runs along the route (world units, 0 at mid-class), y up, z towards you (0 is the front
 * face, -depth the back). The ridge swings about a vertical axis through the middle of the view
 * and the camera pitches about a point halfway up the ridge, so perspective is even top to
 * bottom instead of ballooning the summit.
 */
function projector(layout: Layout, camera: Camera): Project {
  const cosYaw = Math.cos(camera.yaw)
  const sinYaw = Math.sin(camera.yaw)
  const cosTilt = Math.cos(camera.tilt)
  const sinTilt = Math.sin(camera.tilt)
  const half = layout.depth / 2
  const pivot = layout.plinth + layout.rise * 0.5
  return (x, y, z) => {
    const across = x - camera.pan
    const inward = z + half
    const x1 = across * cosYaw + inward * sinYaw
    const z1 = -across * sinYaw + inward * cosYaw - half
    const up = y - pivot
    const screenUp = up * cosTilt - z1 * sinTilt
    const away = -up * sinTilt - z1 * cosTilt
    const scale = (layout.perspective / (layout.perspective + away)) * camera.zoom
    return [layout.w / 2 + x1 * scale, layout.pivotY - screenUp * scale]
  }
}

/** A light from front-left and above. Faces turning towards it brighten as the ridge swings. */
const LIGHT = (() => {
  const v = [-0.55, 0.7, 0.75]
  const length = Math.hypot(v[0], v[1], v[2])
  return v.map(value => value / length) as [number, number, number]
})()

/** Brightness 0..1 of a face with normal (nx, ny, nz) after the ridge swings by `yaw`. */
function lambert(nx: number, ny: number, nz: number, yaw: number): number {
  const x = nx * Math.cos(yaw) + nz * Math.sin(yaw)
  const z = -nx * Math.sin(yaw) + nz * Math.cos(yaw)
  const length = Math.hypot(x, ny, z) || 1
  return Math.max(0, (x * LIGHT[0] + ny * LIGHT[1] + z * LIGHT[2]) / length)
}

/** A screen polygon's signed area; positive when it faces the camera with our winding. */
function facing(points: [number, number][]): boolean {
  let sum = 0
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[(i + 1) % points.length]
    sum += x1 * y2 - x2 * y1
  }
  return sum > 0
}

function pathOf(points: [number, number][], close = true): string {
  let d = ""
  for (let i = 0; i < points.length; i++) {
    d += `${i === 0 ? "M" : "L"}${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)}`
  }
  return close ? `${d}Z` : d
}

/**
 * Face colours. "Away from the light" means towards the page background (the face recedes) and
 * the wall's floor of contrast means towards the foreground (it stands off the page), so the
 * same two words hold on a light theme, a dark one, or a brand whose light theme is dark. An
 * earlier version used a `dark:` override to pick "black" in each mode; it assumed `.dark`
 * means a dark palette, and could not follow a theme that breaks that.
 */
const WALL_BASE = "color-mix(in oklab, currentColor 84%, var(--color-foreground))"
const recede = (colour: string, percent: number) =>
  `color-mix(in oklab, ${colour} ${100 - percent}%, var(--color-background))`

/* ------------------------------------------------------------------------------------------ */
/* Springs and timing                                                                         */
/* ------------------------------------------------------------------------------------------ */

type Spring = { x: number; v: number }

/**
 * Semi-implicit Euler in 4 ms substeps. The camera, ghost and card springs run inside the one
 * rAF loop that draws the ridge, rather than as `motion` springs with a frame loop of their own,
 * so a frame is one read of state and one write of the scene.
 */
function stepSpring(spring: Spring, target: number, stiffness: number, damping: number, dt: number) {
  const steps = Math.max(1, Math.ceil(dt / 0.004))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    spring.v += (-stiffness * (spring.x - target) - damping * spring.v) * h
    spring.x += spring.v * h
  }
}

function settled(spring: Spring, target: number, tolerance: number) {
  return Math.abs(spring.x - target) < tolerance && Math.abs(spring.v) < tolerance
}

/** An on-screen move, so ease in and out (cubic). */
function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

const DEG = Math.PI / 180
/** Climbs tilt the plane this many degrees towards you (52 to 44 at the default tilt). */
const CLIMB_TILT = 8
/** Wheel, drag or key input pauses the autoplay ride for this long. */
const IDLE_RESUME_MS = 5000
/** Last week's dot rides this many minutes behind. */
const GHOST_GAP = 1.6
/** Share of the gap the shown progress closes each 60 Hz frame. */
const SMOOTHING = 0.15
const RIDE_MS = 900
const REWIND_MS = 1400
const FINISH_HOLD_MS = 1400
/** A wheel event this soon after one the page took also goes to the page: no grabbing mid-flick. */
const WHEEL_RELEASE_MS = 200
/** Fling speed cap, in class minutes a second. */
const MAX_FLING = 36

/* ------------------------------------------------------------------------------------------ */
/* Rolling numbers                                                                            */
/* ------------------------------------------------------------------------------------------ */

/** One digit on a 0 to 9 drum that always turns the short way round. */
function RollDigit({ digit, reduced }: { digit: number; reduced: boolean }) {
  const position = useRef(digit)
  const spring = useSpring(digit, { stiffness: 280, damping: 18, mass: 0.3 })
  // The drum holds 0 to 9 three times, so a turn past 9 or 0 never shows an empty slot.
  const y = useTransform(spring, value => `${-((((value % 10) + 10) % 10) + 10)}em`)

  useEffect(() => {
    const current = ((position.current % 10) + 10) % 10
    let delta = digit - current
    if (delta > 5) delta -= 10
    if (delta < -5) delta += 10
    position.current += delta
    if (reduced) {
      spring.jump(position.current)
    } else {
      spring.set(position.current)
    }
  }, [digit, reduced, spring])

  return (
    // Clipped with clip-path, not overflow: an overflow-hidden inline-block sits on its bottom
    // edge instead of the text baseline, which lifts the digits above the words around them.
    // The invisible zero keeps the baseline and the width.
    <span className="relative inline-block leading-none [clip-path:inset(0)]">
      <span className="invisible">0</span>
      <motion.span className="absolute inset-x-0 top-0 flex flex-col" style={{ y }}>
        {Array.from({ length: 30 }, (_, index) => (
          <span key={index} className="block h-[1em] leading-none">
            {index % 10}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

/** A whole number whose digits roll; leading columns fold away instead of showing zeros. */
function RollNumber({ value, columns, reduced }: { value: number; columns: number; reduced: boolean }) {
  const text = String(value).padStart(columns, "0")
  const used = String(value).length
  return (
    <span className="inline-flex tabular-nums" aria-hidden="true">
      {text.split("").map((char, index) => {
        const hidden = index < columns - used
        return (
          // Width, a layout property, on purpose. A scaleX fold with a negative margin was the
          // transform-only alternative, but the margin has to match a glyph width in `ch` that
          // differs by font, and any mismatch leaves a gap before "/10". The fold runs only at 9
          // to 10 and 99 to 100, inside a fixed-width card, so it never reflows anything else.
          <motion.span
            key={index}
            className="inline-block [clip-path:inset(0)]"
            initial={false}
            animate={{ width: hidden ? "0ch" : "1ch", opacity: hidden ? 0 : 1 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: [0.23, 1, 0.32, 1] }}
          >
            <RollDigit digit={Number(char)} reduced={reduced} />
          </motion.span>
        )
      })}
    </span>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The static SVG                                                                             */
/* ------------------------------------------------------------------------------------------ */

type SceneRefs = {
  svg: SVGSVGElement | null
  floor: SVGPathElement | null
  grid: SVGPathElement | null
  shadow: SVGPathElement | null
  capStart: SVGPathElement | null
  capEnd: SVGPathElement | null
  topRidden: (SVGPathElement | null)[]
  topAhead: (SVGPathElement | null)[]
  walls: (SVGPathElement | null)[]
  edges: (SVGPathElement | null)[]
  fade: SVGPathElement | null
  fadeGradient: SVGLinearGradientElement | null
  road: SVGPathElement | null
  drop: SVGPathElement | null
  rider: SVGGElement | null
  halo: SVGCircleElement | null
  ghost: SVGGElement | null
  ruler: (HTMLSpanElement | null)[]
}

function emptyRefs(): SceneRefs {
  return {
    svg: null,
    floor: null,
    grid: null,
    shadow: null,
    capStart: null,
    capEnd: null,
    topRidden: [],
    topAhead: [],
    walls: [],
    edges: [],
    fade: null,
    fadeGradient: null,
    road: null,
    drop: null,
    rider: null,
    halo: null,
    ghost: null,
    ruler: [],
  }
}

/**
 * The SVG and the floor ruler, memoised. The loop writes every attribute through refs, so this
 * renders again only when the zone colouring changes, not once a minute with the cue card:
 * re-rendering it each minute re-attached 34 ref callbacks for nothing.
 */
const StageScene = memo(function StageScene({
  refs,
  svgId,
  showZones,
}: {
  refs: SceneRefs
  svgId: string
  showZones: boolean
}) {
  const zoneClass = (zone: Zone) => (showZones ? ZONE_CLASS[zone] : "text-foreground")

  return (
    <>
      <svg
        ref={element => {
          refs.svg = element
        }}
        aria-hidden="true"
        viewBox="0 0 1000 769"
        preserveAspectRatio="none"
        className={cn(
          "pointer-events-none absolute inset-0 size-full overflow-visible",
          // Faded at the sides, so a pushed-in camera runs the route out of frame softly.
          "[mask-image:linear-gradient(to_right,transparent,currentColor_5%,currentColor_95%,transparent)]"
        )}
      >
        <defs>
          <radialGradient id={`${svgId}-floor`} cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="62%" stopColor="currentColor" stopOpacity="0.6" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <mask id={`${svgId}-vignette`} maskContentUnits="objectBoundingBox" style={{ maskType: "alpha" }}>
            <rect width="1" height="1" fill={`url(#${svgId}-floor)`} />
          </mask>
          <linearGradient
            ref={element => {
              refs.fadeGradient = element
            }}
            id={`${svgId}-fade`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1="0"
            y2="700"
          >
            <stop offset="0%" style={{ stopColor: "var(--color-background)" }} stopOpacity="0" />
            <stop offset="55%" style={{ stopColor: "var(--color-background)" }} stopOpacity="0" />
            <stop offset="100%" style={{ stopColor: "var(--color-background)" }} stopOpacity="0.5" />
          </linearGradient>
        </defs>

        <g mask={`url(#${svgId}-vignette)`}>
          <path
            ref={element => {
              refs.floor = element
            }}
            style={{ fill: "color-mix(in oklab, var(--color-foreground) 3%, transparent)" }}
          />
          <path
            ref={element => {
              refs.grid = element
            }}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            style={{ stroke: "var(--color-border)" }}
          />
          <path
            ref={element => {
              refs.shadow = element
            }}
            style={{ fill: "color-mix(in oklab, var(--color-foreground) 9%, transparent)" }}
          />
        </g>

        <path
          ref={element => {
            refs.capStart = element
          }}
          className={zoneClass(SEGMENTS[0].zone)}
        />
        <path
          ref={element => {
            refs.capEnd = element
          }}
          className={zoneClass(SEGMENTS[SEGMENTS.length - 1].zone)}
        />

        {SEGMENTS.map((item, index) => (
          <g key={`top-${item.id}`} className={zoneClass(item.zone)}>
            {/* A hairline in the face's own colour closes the anti-aliasing seam between faces. */}
            <path
              ref={element => {
                refs.topAhead[index] = element
              }}
              strokeWidth={0.6}
              style={{ stroke: "currentColor", strokeOpacity: 0.12 }}
            />
            <path
              ref={element => {
                refs.topRidden[index] = element
              }}
            />
          </g>
        ))}

        {SEGMENTS.map((item, index) => (
          <path
            key={`wall-${item.id}`}
            ref={element => {
              refs.walls[index] = element
            }}
            className={zoneClass(item.zone)}
            strokeWidth={0.6}
          />
        ))}
        <path
          ref={element => {
            refs.fade = element
          }}
          fill={`url(#${svgId}-fade)`}
        />

        {SEGMENTS.map((item, index) => (
          <path
            key={`edge-${item.id}`}
            ref={element => {
              refs.edges[index] = element
            }}
            className={zoneClass(item.zone)}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ stroke: "color-mix(in oklab, currentColor 74%, var(--color-foreground))" }}
          />
        ))}
        <path
          ref={element => {
            refs.road = element
          }}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1.25}
          strokeDasharray="5 7"
          style={{ stroke: "color-mix(in oklab, var(--color-foreground) 30%, transparent)" }}
        />

        <path
          ref={element => {
            refs.drop = element
          }}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1.5}
          strokeDasharray="2 4"
          style={{ stroke: "var(--color-background)" }}
        />
        <g
          ref={element => {
            refs.ghost = element
          }}
        >
          <circle
            r={7.5}
            vectorEffect="non-scaling-stroke"
            strokeWidth={2.5}
            style={{ fill: "var(--color-background)", stroke: "color-mix(in oklab, var(--color-foreground) 55%, transparent)" }}
          />
        </g>
        <g
          ref={element => {
            refs.rider = element
          }}
          className="text-primary"
        >
          <circle
            ref={element => {
              refs.halo = element
            }}
            r={14}
            style={{ fill: "currentColor" }}
            opacity={0.2}
          />
          <circle
            r={10.5}
            vectorEffect="non-scaling-stroke"
            strokeWidth={3.5}
            style={{ fill: "currentColor", stroke: "var(--color-background)" }}
          />
        </g>
      </svg>

      {/* Minute ruler, placed on the floor by the loop. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {Array.from({ length: CLASS_MINUTES / 5 + 1 }, (_, index) => (
          <span
            key={index}
            ref={element => {
              refs.ruler[index] = element
            }}
            className="absolute top-0 left-0 font-mono text-[11px] tabular-nums text-muted-foreground"
          >
            {String(index * 5).padStart(2, "0")}
          </span>
        ))}
      </div>
    </>
  )
})

/* ------------------------------------------------------------------------------------------ */
/* Component                                                                                  */
/* ------------------------------------------------------------------------------------------ */

export type StageProfileClassScrollProps = {
  /** Ride the class on its own, looping. */
  autoRide?: boolean
  /** Seconds the autoplay ride spends on each class minute. */
  rideSpeed?: number
  /** Where the first frame sits, 0 to 1 of the class. The default opens on the Kinglake climb. */
  startAt?: number
  /** Wheel travel in pixels for the whole class. 0 leaves the wheel to the page. */
  wheelTravel?: number
  /** Camera tilt in degrees on flat segments; climbs tilt 8 degrees further towards you. */
  tilt?: number
  showGhost?: boolean
  /** Colour the segments with chart-1..5; off draws the ridge in foreground tones. */
  showZones?: boolean
  eyebrow?: string
  headline?: string
  ctaLabel?: string
  className?: string
}

type Live = {
  autoRide: boolean
  rideSpeed: number
  wheelTravel: number
  tilt: number
  showGhost: boolean
  userPaused: boolean
  reducedMotion: boolean
}

export default function StageProfileClassScroll({
  autoRide = true,
  rideSpeed = 0.9,
  startAt = 0.53,
  wheelTravel = 2400,
  tilt = 52,
  showGhost = true,
  showZones = true,
  eyebrow = "Spin Climb 45 · Southbank Terrace",
  headline = "Forty-five minutes, mapped before you clip in.",
  ctaLabel = "Book Thursday 18:30 · 4 bikes left",
  className,
}: StageProfileClassScrollProps) {
  const reducedMotion = useReducedMotion() ?? false
  const headingId = useId()
  const svgId = useId().replace(/[^a-zA-Z0-9_-]/g, "")

  const startMinute = Math.min(Math.max(startAt, 0), 1) * CLASS_MINUTES
  /** The ridden position, rounded: drives the cue card (about once a second). */
  const [shownMinute, setShownMinute] = useState(() => Math.round(startMinute))
  /** Where the ride is heading, rounded: drives the slider value, so a key press shows at once. */
  const [targetMinute, setTargetMinute] = useState(() => Math.round(startMinute))
  const [userPaused, setUserPaused] = useState(false)

  const live = useRef<Live>({ autoRide, rideSpeed, wheelTravel, tilt, showGhost, userPaused, reducedMotion })
  // Committed values only: a render React throws away never reaches the loop.
  useLayoutEffect(() => {
    live.current = { autoRide, rideSpeed, wheelTravel, tilt, showGhost, userPaused, reducedMotion }
  })

  const stageRef = useRef<HTMLDivElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const refs = useRef<SceneRefs>(emptyRefs()).current

  const world = useRef({
    layout: layoutFor(1.3),
    /** CSS px per viewBox unit. */
    scale: 0.8,
    stageWidth: 800,
    stageHeight: 615,
    cardWidth: 232,
    cardHeight: 150,
    /** Next climb's box in stage px, plus a margin: the card keeps out of it. */
    nextBox: [0, 0, 0, 0] as [number, number, number, number],
  })

  const sim = useRef({
    target: startMinute,
    shown: startMinute,
    tween: null as null | { from: number; to: number; start: number; duration: number; rewind?: boolean },
    finishHoldUntil: 0,
    /** Fling speed in class minutes a second. */
    velocity: 0,
    dragging: false,
    dragX: 0,
    dragT: 0,
    lastInput: -Infinity,
    /** True while the ride has keyboard focus: it holds still. */
    held: false,
    wheelReleasedAt: -Infinity,
    wheelReleasedDirection: 0,
    tilt: { x: 0, v: 0 },
    yaw: { x: 0, v: 0 },
    pan: { x: 0, v: 0 },
    zoom: { x: 1, v: 0 },
    ghost: { x: Math.max(0, startMinute - GHOST_GAP), v: 0 },
    cardX: { x: 0, v: 0 },
    cardY: { x: 0, v: 0 },
    cardSlot: -1,
    fade: 1,
    onScreen: true,
    frame: 0,
    last: 0,
    shownMinute: Math.round(startMinute),
    targetMinute: Math.round(startMinute),
    /** Camera and layout the static geometry was last drawn for. */
    cameraKey: "",
    topKeys: [] as string[],
    written: new WeakMap<Element, Record<string, string>>(),
  })

  /** Camera targets for the segment being ridden; reduced motion keeps one still overview. */
  const cameraTarget = useCallback((minute: number): Camera => {
    const { layout } = world.current
    const base = live.current.tilt * DEG
    if (live.current.reducedMotion) {
      return { pan: 0, yaw: -4 * DEG, tilt: base, zoom: 1 }
    }
    const segment = SEGMENTS[segmentIndexAt(minute)]
    const middle = ((segment.start + segment.end) / 2 - CLASS_MINUTES / 2) * layout.unit
    // A segment marked `centre` gets the camera's full attention: the pan is not held back.
    const reach = segment.centre ? (CLASS_MINUTES / 2) * layout.unit : layout.maxPan
    return {
      pan: Math.min(Math.max(middle, -reach), reach),
      yaw: segment.yaw * DEG,
      tilt: segment.climb ? base - CLIMB_TILT * DEG : base,
      zoom: segment.zoom,
    }
  }, [])

  /**
   * Writes an attribute or style only when it changed. While the camera rests, a frame then
   * touches the rider, its drop line, the ghost and the current segment's road, not all 32
   * paths; rewriting everything kept the whole scene invalid and made the first pointer move
   * into the page wait on it.
   */
  const write = useCallback((element: Element | null | undefined, name: string, value: string, asStyle = false) => {
    if (!element) return
    const cache = sim.current.written
    let record = cache.get(element)
    if (!record) {
      record = {}
      cache.set(element, record)
    }
    const key = asStyle ? `style:${name}` : name
    if (record[key] === value) return
    record[key] = value
    if (asStyle) {
      ;(element as HTMLElement).style.setProperty(name, value)
    } else {
      element.setAttribute(name, value)
    }
  }, [])

  const draw = useCallback(
    (now: number) => {
      const { layout, scale } = world.current
      const state = sim.current
      const camera: Camera = { pan: state.pan.x, yaw: state.yaw.x, tilt: state.tilt.x, zoom: state.zoom.x }
      const project = projector(layout, camera)
      const unit = layout.unit
      const depth = layout.depth
      const xAt = (minute: number) => (minute - CLASS_MINUTES / 2) * unit
      const yAt = (minute: number) => layout.plinth + heightAt(minute) * layout.rise
      const shown = state.shown

      // Everything that moves only with the camera is drawn when the camera (or the layout)
      // has moved by a visible amount, and skipped while it rests.
      const cameraKey = [
        layout.w,
        layout.h.toFixed(1),
        camera.pan.toFixed(1),
        camera.yaw.toFixed(4),
        camera.tilt.toFixed(4),
        camera.zoom.toFixed(4),
      ].join("|")
      if (cameraKey !== state.cameraKey) {
        state.cameraKey = cameraKey

        // Floor and grid: a patch wider than the route, faded by a fixed vignette mask.
        const floorFront = depth * 1.3
        const floorBack = -depth * 5
        const floorLeft = xAt(0) - unit * 9
        const floorRight = xAt(CLASS_MINUTES) + unit * 9
        write(
          refs.floor,
          "d",
          pathOf([
            project(floorLeft, 0, floorFront),
            project(floorRight, 0, floorFront),
            project(floorRight, 0, floorBack),
            project(floorLeft, 0, floorBack),
          ])
        )
        let grid = ""
        for (let minute = 0; minute <= CLASS_MINUTES; minute += 5) {
          grid += pathOf([project(xAt(minute), 0, floorFront * 0.9), project(xAt(minute), 0, floorBack)], false)
        }
        for (const z of [floorFront * 0.9, -depth * 2.2, -depth * 3.6]) {
          grid += pathOf([project(floorLeft, 0, z), project(floorRight, 0, z)], false)
        }
        write(refs.grid, "d", grid)

        // Cast shadow: the ridge's top laid on the floor behind it, away from the light.
        const route = samples(0, CLASS_MINUTES, 0.5)
        const shadow: [number, number][] = route.map(minute => project(xAt(minute), 0, -depth))
        for (let i = route.length - 1; i >= 0; i--) {
          const height = yAt(route[i])
          shadow.push(project(xAt(route[i]) + height * 0.38, 0, -depth - height * 0.8))
        }
        write(refs.shadow, "d", pathOf(shadow))

        // End caps: only the one turned towards the camera is drawn.
        const startHeight = yAt(0)
        const endHeight = yAt(CLASS_MINUTES)
        const capStart: [number, number][] = [
          project(xAt(0), startHeight, -depth),
          project(xAt(0), startHeight, 0),
          project(xAt(0), 0, 0),
          project(xAt(0), 0, -depth),
        ]
        const capEnd: [number, number][] = [
          project(xAt(CLASS_MINUTES), endHeight, 0),
          project(xAt(CLASS_MINUTES), endHeight, -depth),
          project(xAt(CLASS_MINUTES), 0, -depth),
          project(xAt(CLASS_MINUTES), 0, 0),
        ]
        write(refs.capStart, "d", facing(capStart) ? pathOf(capStart) : "")
        write(refs.capEnd, "d", facing(capEnd) ? pathOf(capEnd) : "")
        const capRecede = (normalX: number) => Math.round((1 - lambert(normalX, 0, 0, camera.yaw)) * 45 + 12)
        write(refs.capStart, "fill", recede(WALL_BASE, capRecede(-1)), true)
        write(refs.capEnd, "fill", recede(WALL_BASE, capRecede(1)), true)

        // Walls and their top edges, segment by segment.
        const wallRecede = Math.round((1 - lambert(0, 0, 1, camera.yaw)) * 30)
        let topOfRidge = Infinity
        SEGMENTS.forEach((segment, index) => {
          const edge = samples(segment.start, segment.end).map(minute => project(xAt(minute), yAt(minute), 0))
          for (const point of edge) topOfRidge = Math.min(topOfRidge, point[1])
          write(refs.walls[index], "d", pathOf([...edge, project(xAt(segment.end), 0, 0), project(xAt(segment.start), 0, 0)]))
          write(refs.walls[index], "fill", recede(WALL_BASE, wallRecede), true)
          // The seam hairline in the face's own colour, so it closes the gap without a line.
          write(refs.walls[index], "stroke", recede(WALL_BASE, wallRecede), true)
          write(refs.edges[index], "d", pathOf(edge, false))

          const slope = (yAt(segment.end) - yAt(segment.start)) / Math.max(1, (segment.end - segment.start) * unit)
          const topRecede = Math.round((1 - lambert(-slope, 1, 0, camera.yaw)) * 40)
          // The road: a pale tint of the zone ahead of the rider, a deeper one behind.
          write(refs.topRidden[index], "fill", recede("color-mix(in oklab, currentColor 58%, var(--color-background))", topRecede), true)
          write(refs.topAhead[index], "fill", recede("color-mix(in oklab, currentColor 22%, var(--color-background))", topRecede), true)
        })

        // One fade over the whole wall so its foot sinks into the floor.
        const fullEdge = route.map(minute => project(xAt(minute), yAt(minute), 0))
        const groundLeft = project(xAt(0), 0, 0)
        const groundRight = project(xAt(CLASS_MINUTES), 0, 0)
        write(refs.fade, "d", pathOf([...fullEdge, groundRight, groundLeft]))
        write(refs.fadeGradient, "y1", topOfRidge.toFixed(1))
        write(refs.fadeGradient, "y2", Math.max(groundLeft[1], groundRight[1]).toFixed(1))

        // Road centre line.
        write(
          refs.road,
          "d",
          pathOf(
            route.map(minute => project(xAt(minute), yAt(minute) + 0.5, -depth / 2)),
            false
          )
        )

        // Minute ruler on the floor in front of the ridge, in CSS px. Labels outside the stage
        // are hidden, not just clipped, so a phone never holds text past its edge.
        refs.ruler.forEach((label, i) => {
          if (!label) return
          const [x, y] = project(xAt(i * 5), 0, depth * 0.62)
          const inside = x > 14 && x < layout.w - 14
          write(
            label,
            "transform",
            `translate(${(inside ? x * scale : (layout.w / 2) * scale).toFixed(1)}px, ${(y * scale).toFixed(1)}px) translate(-50%, -50%)`,
            true
          )
          write(label, "opacity", inside ? "1" : "0", true)
        })
      }

      // The road splits at the rider; only the segments whose split moved are redrawn.
      SEGMENTS.forEach((segment, index) => {
        const ridden = Math.min(Math.max(shown, segment.start), segment.end)
        const key = `${cameraKey}|${ridden.toFixed(3)}`
        if (state.topKeys[index] === key) return
        state.topKeys[index] = key
        const topFace = (from: number, to: number) => {
          if (to - from < 1e-4) return ""
          const list = samples(from, to)
          const front = list.map(minute => project(xAt(minute), yAt(minute), 0))
          const back = list.map(minute => project(xAt(minute), yAt(minute), -depth)).reverse()
          return pathOf([...front, ...back])
        }
        write(refs.topRidden[index], "d", topFace(segment.start, ridden))
        write(refs.topAhead[index], "d", topFace(ridden, segment.end))
      })

      // Rider, its drop line, and last week's ghost.
      const riderTop = project(xAt(shown), yAt(shown), -depth / 2)
      const riderFront = project(xAt(shown), yAt(shown), 0)
      const riderFoot = project(xAt(shown), 0, 0)
      write(refs.drop, "d", pathOf([riderFront, riderFoot], false))
      write(refs.rider, "transform", `translate(${riderTop[0].toFixed(1)}px, ${riderTop[1].toFixed(1)}px)`, true)
      write(refs.rider, "opacity", state.fade.toFixed(3), true)
      write(refs.drop, "opacity", state.fade.toFixed(3), true)
      // The halo breathes only while the loop runs; asleep, it rests at a fixed size.
      const phase = live.current.reducedMotion ? 0.35 : (now / 1700) % 1
      write(refs.halo, "r", (11 + phase * 14).toFixed(1))
      write(refs.halo, "opacity", ((1 - phase) * 0.32).toFixed(2))
      const ghostMinute = Math.min(Math.max(state.ghost.x, 0), CLASS_MINUTES)
      const ghost = project(xAt(ghostMinute), yAt(ghostMinute), -depth / 2)
      write(refs.ghost, "transform", `translate(${ghost[0].toFixed(1)}px, ${ghost[1].toFixed(1)}px)`, true)
      write(refs.ghost, "opacity", live.current.showGhost ? "1" : "0", true)

      return [riderTop[0] * scale, riderTop[1] * scale] as const
    },
    [refs, write]
  )

  /**
   * Where the cue card goes for a rider at (x, y): the first of six places around the rider
   * whose box, kept inside the stage, clears the rider, the legend, the pause button and Next
   * climb. It stays where it is while that place still works, so it does not hop each frame.
   * A single "above the rider" rule was clamped back over the rider at the Peak and on the
   * descent, the moments the ridge is built to show.
   */
  const cardTarget = useCallback((x: number, y: number, minute: number) => {
    const { stageWidth: sw, stageHeight: sh, cardWidth: cw, cardHeight: ch } = world.current
    const state = sim.current
    const preferLeft = minute < SUMMIT + 0.5
    const gap = 22
    const places: [number, number][] = [
      [x - cw - gap, y - ch - gap], // 0 above left
      [x + gap, y - ch - gap], // 1 above right
      [x - cw - gap * 1.6, y - ch / 2], // 2 left
      [x + gap * 1.6, y - ch / 2], // 3 right
      [x - cw - gap, y + gap * 1.4], // 4 below left
      [x + gap, y + gap * 1.4], // 5 below right
    ]
    const order = preferLeft ? [0, 2, 1, 3, 4, 5] : [1, 3, 0, 2, 5, 4]
    const keepOut: [number, number, number, number][] = [
      [x - 34, y - 34, x + 34, y + 34],
      [0, 0, 220, 52],
      [sw - 60, 0, sw, 60],
      world.current.nextBox,
    ]
    const clampBox = ([left, top]: [number, number]): [number, number] => [
      Math.min(Math.max(left, 12), sw - cw - 12),
      Math.min(Math.max(top, 12), sh - ch - 12),
    ]
    const clear = ([left, top]: [number, number]) =>
      keepOut.every(([x0, y0, x1, y1]) => left + cw < x0 || left > x1 || top + ch < y0 || top > y1)

    if (state.cardSlot >= 0) {
      const box = clampBox(places[state.cardSlot])
      if (clear(box)) return box
    }
    for (const slot of order) {
      const box = clampBox(places[slot])
      if (clear(box)) {
        state.cardSlot = slot
        return box
      }
    }
    // Nowhere is fully clear (a very small stage): take the place farthest from the rider.
    let best = order[0]
    let bestDistance = -1
    for (const slot of order) {
      const [left, top] = clampBox(places[slot])
      const distance = Math.hypot(left + cw / 2 - x, top + ch / 2 - y)
      if (distance > bestDistance) {
        bestDistance = distance
        best = slot
      }
    }
    state.cardSlot = best
    return clampBox(places[best])
  }, [])

  const tick = useCallback(
    (now: number) => {
      const state = sim.current
      const opts = live.current
      const dt = Math.min(Math.max((now - (state.last || now)) / 1000, 0), 0.05)
      state.last = now
      const reduced = opts.reducedMotion

      const autoplay =
        opts.autoRide &&
        !opts.userPaused &&
        !reduced &&
        !state.held &&
        !state.dragging &&
        now - state.lastInput > IDLE_RESUME_MS

      if (state.tween) {
        const t = Math.min(1, (now - state.tween.start) / state.tween.duration)
        state.target = state.tween.from + (state.tween.to - state.tween.from) * easeInOut(t)
        state.shown = state.target
        if (t >= 1) state.tween = null
      } else {
        if (autoplay) {
          if (state.finishHoldUntil) {
            if (now >= state.finishHoldUntil) {
              state.finishHoldUntil = 0
              state.tween = { from: state.shown, to: 0, start: now, duration: REWIND_MS, rewind: true }
            }
          } else {
            state.target += dt / Math.max(0.1, opts.rideSpeed)
            if (state.target >= CLASS_MINUTES) {
              state.target = CLASS_MINUTES
              state.finishHoldUntil = now + FINISH_HOLD_MS
            }
          }
        }
        // A fling travels by time, not by frame, so it carries as far at 120 Hz as at 60.
        if (!state.dragging && state.velocity !== 0) {
          state.target += state.velocity * dt
          state.velocity *= Math.pow(0.9, dt * 60)
          if (Math.abs(state.velocity) < 0.15) state.velocity = 0
        }
        state.target = Math.min(Math.max(state.target, 0), CLASS_MINUTES)
        if (reduced) {
          state.shown = state.target
        } else {
          state.shown += (state.target - state.shown) * (1 - Math.pow(1 - SMOOTHING, dt * 60))
          if (Math.abs(state.target - state.shown) < 1e-4) state.shown = state.target
        }
      }

      const goal = cameraTarget(state.shown)
      const ghostGoal = Math.max(0, state.shown - GHOST_GAP)
      if (reduced) {
        state.tilt.x = goal.tilt
        state.yaw.x = goal.yaw
        state.pan.x = goal.pan
        state.zoom.x = goal.zoom
        state.ghost.x = ghostGoal
        state.tilt.v = state.yaw.v = state.pan.v = state.zoom.v = state.ghost.v = 0
        state.fade = Math.min(1, state.fade + dt / 0.2)
      } else {
        stepSpring(state.tilt, goal.tilt, 220, 30, dt)
        stepSpring(state.yaw, goal.yaw, 220, 30, dt)
        stepSpring(state.pan, goal.pan, 220, 30, dt)
        stepSpring(state.zoom, goal.zoom, 220, 30, dt)
        stepSpring(state.ghost, ghostGoal, 90, 16, dt)
        state.fade = 1
      }

      const [riderX, riderY] = draw(now)
      const [cardX, cardY] = cardTarget(riderX, riderY, state.shown)
      if (reduced) {
        state.cardX.x = cardX
        state.cardY.x = cardY
      } else {
        stepSpring(state.cardX, cardX, 300, 30, dt)
        stepSpring(state.cardY, cardY, 300, 30, dt)
      }
      write(cardRef.current, "transform", `translate3d(${state.cardX.x.toFixed(1)}px, ${state.cardY.x.toFixed(1)}px, 0)`, true)
      // The rewind sweeps the rider back faster than the card can follow, so the card steps aside.
      write(cardRef.current, "opacity", reduced ? state.fade.toFixed(3) : state.tween?.rewind ? "0" : "1", true)

      const shownMinute = Math.min(CLASS_MINUTES, Math.max(0, Math.round(state.shown)))
      if (shownMinute !== state.shownMinute) {
        state.shownMinute = shownMinute
        setShownMinute(shownMinute)
      }
      const targetMinute = Math.min(CLASS_MINUTES, Math.max(0, Math.round(state.target)))
      if (targetMinute !== state.targetMinute) {
        state.targetMinute = targetMinute
        setTargetMinute(targetMinute)
      }

      const moving =
        autoplay ||
        state.tween !== null ||
        state.dragging ||
        state.velocity !== 0 ||
        Math.abs(state.target - state.shown) > 1e-4 ||
        state.fade < 1 ||
        !settled(state.tilt, goal.tilt, 1e-4) ||
        !settled(state.yaw, goal.yaw, 1e-4) ||
        !settled(state.pan, goal.pan, 0.05) ||
        !settled(state.zoom, goal.zoom, 1e-4) ||
        !settled(state.ghost, ghostGoal, 1e-3) ||
        !settled(state.cardX, cardX, 0.05) ||
        !settled(state.cardY, cardY, 0.05)

      if (moving && state.onScreen && !document.hidden) {
        state.frame = requestAnimationFrame(tick)
      } else {
        state.frame = 0
        state.last = 0
      }
    },
    [cameraTarget, cardTarget, draw, write]
  )

  const wake = useCallback(() => {
    const state = sim.current
    if (!state.frame && state.onScreen && !document.hidden) {
      state.last = 0
      state.frame = requestAnimationFrame(tick)
    }
  }, [tick])

  /**
   * Snaps every spring to where it should be. Used on mount only: a resize re-fits the layout
   * and lets the springs carry on, so a stage that changes size while the camera swings never
   * snaps the swing.
   */
  const seed = useCallback(() => {
    const state = sim.current
    const goal = cameraTarget(state.shown)
    state.tilt = { x: goal.tilt, v: 0 }
    state.yaw = { x: goal.yaw, v: 0 }
    state.pan = { x: goal.pan, v: 0 }
    state.zoom = { x: goal.zoom, v: 0 }
    state.cardSlot = -1
    const [riderX, riderY] = draw(performance.now())
    const [cardX, cardY] = cardTarget(riderX, riderY, state.shown)
    state.cardX = { x: cardX, v: 0 }
    state.cardY = { x: cardY, v: 0 }
    write(cardRef.current, "transform", `translate3d(${cardX.toFixed(1)}px, ${cardY.toFixed(1)}px, 0)`, true)
  }, [cameraTarget, cardTarget, draw, write])

  const measure = useCallback(() => {
    const stage = stageRef.current
    const card = cardRef.current
    if (!stage) return
    const width = stage.clientWidth || 800
    const height = stage.clientHeight || 615
    const layout = layoutFor(width / height)
    // The button is centred with a transform, so its box is read from layout, once per resize.
    const stageBox = stage.getBoundingClientRect()
    const nextBox = nextRef.current?.getBoundingClientRect()
    world.current = {
      layout,
      scale: width / layout.w,
      stageWidth: width,
      stageHeight: height,
      cardWidth: card?.offsetWidth || 232,
      cardHeight: card?.offsetHeight || 150,
      nextBox: nextBox
        ? [nextBox.left - stageBox.left - 8, nextBox.top - stageBox.top - 8, nextBox.right - stageBox.left + 8, height]
        : [0, 0, 0, 0],
    }
    write(refs.svg, "viewBox", `0 0 ${layout.w} ${layout.h.toFixed(1)}`)
  }, [refs, write])

  // First paint: measure and draw before the browser paints, so frame one is the cover.
  useLayoutEffect(() => {
    measure()
    seed()
    const stage = stageRef.current
    if (!stage) return
    const resize = new ResizeObserver(() => {
      measure()
      wake()
    })
    resize.observe(stage)
    if (cardRef.current) resize.observe(cardRef.current)
    // Its label names the next stop, so its width changes; the card's keep-out box follows.
    if (nextRef.current) resize.observe(nextRef.current)
    return () => resize.disconnect()
  }, [measure, seed, wake])

  // The loop: off screen or in a hidden tab it stops; coming back wakes it.
  useEffect(() => {
    const state = sim.current
    const stage = stageRef.current
    if (!stage) return
    const visibility = new IntersectionObserver(entries => {
      state.onScreen = entries.some(entry => entry.isIntersecting)
      wake()
    })
    visibility.observe(stage)
    const onVisibility = () => wake()
    document.addEventListener("visibilitychange", onVisibility)
    wake()
    return () => {
      visibility.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      cancelAnimationFrame(state.frame)
      state.frame = 0
    }
  }, [wake])

  // A settings change wakes the loop and redraws once.
  useEffect(() => {
    wake()
  }, [autoRide, rideSpeed, tilt, showGhost, showZones, userPaused, reducedMotion, wake])

  // Moving the start point in the settings panel moves the rider there.
  const seenStart = useRef(startMinute)
  useEffect(() => {
    if (seenStart.current === startMinute) return
    seenStart.current = startMinute
    const state = sim.current
    state.tween = null
    state.target = state.shown = startMinute
    state.ghost.x = Math.max(0, startMinute - GHOST_GAP)
    wake()
  }, [startMinute, wake])

  const rideTo = useCallback(
    (minute: number) => {
      const state = sim.current
      const to = Math.min(Math.max(minute, 0), CLASS_MINUTES)
      state.finishHoldUntil = 0
      state.velocity = 0
      // A click rides there and carries on riding; scrubbing input takes the controls a while.
      state.lastInput = -Infinity
      if (live.current.reducedMotion) {
        state.tween = null
        state.target = state.shown = to
        state.fade = 0
      } else {
        state.tween = { from: state.shown, to, start: performance.now(), duration: RIDE_MS }
      }
      wake()
    },
    [wake]
  )

  const nextClimb = useCallback(() => {
    const shown = sim.current.shown
    const next =
      SEGMENTS.find(segment => segment.climbStart && segment.start > shown + 0.25) ??
      SEGMENTS.find(segment => segment.climbStart)
    if (next) rideTo(next.start)
  }, [rideTo])

  /** Wheel scrubbing on the stage only. See the header for when the page keeps the wheel. */
  useEffect(() => {
    const stage = sliderRef.current
    if (!stage) return
    const onWheel = (event: WheelEvent) => {
      const state = sim.current
      const { wheelTravel: travel, reducedMotion: reduced } = live.current
      const now = performance.now()
      // Pinch zoom arrives as a wheel with Ctrl held: it belongs to the browser.
      if (event.ctrlKey || travel <= 0) return
      const release = () => {
        state.wheelReleasedAt = now
        state.wheelReleasedDirection = Math.sign(event.deltaY || event.deltaX)
      }
      // Mid-flick: the page is scrolling, so let the rest of the gesture keep scrolling it. A
      // turn the other way is a new gesture, and the stage takes it.
      const direction = Math.sign(event.deltaY || event.deltaX)
      if (now - state.wheelReleasedAt < WHEEL_RELEASE_MS && direction === state.wheelReleasedDirection) return release()
      const rect = stage.getBoundingClientRect()
      if (rect.top < -2 || rect.bottom > window.innerHeight + 2) return release()
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      const pixels = event.deltaMode === 1 ? delta * 16 : event.deltaMode === 2 ? delta * stage.clientHeight : delta
      const position = state.tween ? state.tween.to : state.target
      if ((position <= 0 && pixels < 0) || (position >= CLASS_MINUTES && pixels > 0) || pixels === 0) {
        return release()
      }
      event.preventDefault()
      state.tween = null
      state.finishHoldUntil = 0
      state.lastInput = now
      state.target = Math.min(Math.max(position + (pixels / Math.max(200, travel)) * CLASS_MINUTES, 0), CLASS_MINUTES)
      if (reduced) state.fade = 0
      wake()
    }
    stage.addEventListener("wheel", onWheel, { passive: false })
    return () => stage.removeEventListener("wheel", onWheel)
  }, [wake])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const state = sim.current
    state.dragging = true
    state.dragX = event.clientX
    state.dragT = event.timeStamp
    state.velocity = 0
    state.tween = null
    state.finishHoldUntil = 0
    state.lastInput = performance.now()
    event.currentTarget.setPointerCapture(event.pointerId)
    wake()
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = sim.current
    if (!state.dragging) return
    const dx = event.clientX - state.dragX
    const seconds = Math.max(0.004, (event.timeStamp - state.dragT) / 1000)
    state.dragX = event.clientX
    state.dragT = event.timeStamp
    // The rider follows the finger: one class minute per minute of road on screen.
    const minutes = dx / Math.max(1, world.current.layout.unit * world.current.scale)
    state.target = Math.min(Math.max(state.target + minutes, 0), CLASS_MINUTES)
    state.velocity = state.velocity * 0.84 + (minutes / seconds) * 0.16
    state.lastInput = performance.now()
    if (live.current.reducedMotion) state.fade = Math.min(state.fade, 0.6)
    wake()
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = sim.current
    if (!state.dragging) return
    state.dragging = false
    // A finger that stopped before lifting does not fling.
    const still = event.timeStamp - state.dragT > 80
    state.velocity = live.current.reducedMotion || still ? 0 : Math.min(Math.max(state.velocity, -MAX_FLING), MAX_FLING)
    state.lastInput = performance.now()
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    wake()
  }

  /**
   * The ride holds while it has keyboard focus (WCAG 2.2.2), and carries on when focus leaves.
   * Focus from a mouse press (a drag) is not keyboard focus, so a drag does not hold the ride
   * for good; a key pressed after it does.
   */
  const setHeld = (held: boolean) => {
    const state = sim.current
    // Leaving the ride always hands it back at once, even after a drag.
    if (!held) state.lastInput = -Infinity
    state.held = held
    wake()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") return
    setHeld(true)
    const state = sim.current
    const from = Math.round(state.tween ? state.tween.to : state.target)
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }
    let to: number | null = null
    if (event.key in steps) to = from + steps[event.key]
    if (event.key === "Home") to = 0
    if (event.key === "End") to = CLASS_MINUTES
    if (to === null) return
    event.preventDefault()
    state.tween = null
    state.finishHoldUntil = 0
    state.velocity = 0
    state.lastInput = performance.now()
    state.target = Math.min(Math.max(to, 0), CLASS_MINUTES)
    state.targetMinute = state.target
    setTargetMinute(state.target)
    if (live.current.reducedMotion) {
      state.shown = state.target
      state.fade = 0
    }
    wake()
  }

  const shownReading = readingAt(shownMinute)
  const shownSegment = SEGMENTS[shownReading.segmentIndex]
  const targetReading = readingAt(targetMinute)
  // The button names where it goes, so it is true at every stop: "Ride to the summit".
  const nextStop =
    SEGMENTS.find(segment => segment.climbStart && segment.start > shownMinute + 0.25) ??
    SEGMENTS.find(segment => segment.climbStart)
  const nextLabel = `Ride to ${nextStop?.stop ?? nextStop?.name.toLowerCase() ?? "the start"}`
  const targetSegment = SEGMENTS[targetReading.segmentIndex]
  const valueText = `Minute ${targetReading.minute}, ${targetSegment.name.toLowerCase()}, resistance ${targetReading.point.resistance}`
  const zoneClass = (zone: Zone) => (showZones ? ZONE_CLASS[zone] : "text-foreground")

  return (
    <section
      id={SECTION_ID}
      aria-labelledby={headingId}
      className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:py-12 lg:grid-cols-[2fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8 lg:px-8">
        {/* Copy column on the right on desktop, first on a phone. */}
        <header className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {headline}
          </h2>
          <p className="text-base text-pretty text-muted-foreground">{LEDE}</p>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full border bg-muted font-mono text-xs font-medium"
            >
              {COACH.initials}
            </span>
            <span className="flex flex-col text-sm leading-tight">
              <span className="font-medium">Coach {COACH.name}</span>
              <span className="text-muted-foreground">Thu 18:30 · Southbank Terrace · 45 min</span>
            </span>
          </div>
        </header>

        {/* The stage. Its height is its own, so nothing that opens beside it can resize it mid-swing. */}
        <div
          ref={stageRef}
          className="relative aspect-[10/11] w-full min-w-0 overflow-hidden select-none sm:aspect-[16/11] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-[760px] lg:self-start"
        >
          <div
            ref={sliderRef}
            role="slider"
            tabIndex={0}
            aria-label="Spin Climb 45 class route"
            aria-valuemin={0}
            aria-valuemax={CLASS_MINUTES}
            aria-valuenow={targetReading.minute}
            aria-valuetext={valueText}
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            onFocus={event => {
              if (event.currentTarget.matches(":focus-visible")) setHeld(true)
            }}
            onBlur={() => setHeld(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="absolute inset-0 cursor-grab touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:cursor-grabbing"
          >
            <StageScene refs={refs} svgId={svgId} showZones={showZones} />
          </div>

          {/* Cue card: follows the rider on a spring (300/30); its numbers roll. */}
          <div
            ref={cardRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[200px] rounded-xl border bg-card/90 transition-opacity duration-200 p-3 text-card-foreground shadow-lg shadow-foreground/5 backdrop-blur sm:w-[232px] sm:p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className={cn("size-2 shrink-0 rounded-full bg-current ring-1 ring-foreground/25", zoneClass(shownSegment.zone))} />
                <span className="truncate text-sm font-medium">{shownSegment.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                MIN <RollNumber value={shownReading.minute} columns={2} reduced={reducedMotion} />
                /45
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Resistance</span>
                <span className="flex items-baseline gap-1 text-2xl font-semibold tabular-nums">
                  <RollNumber value={shownReading.point.resistance} columns={2} reduced={reducedMotion} />
                  <span className="text-xs font-normal text-muted-foreground">/10</span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Cadence</span>
                <span className="flex items-baseline gap-1 text-2xl font-semibold tabular-nums">
                  <RollNumber value={shownReading.point.rpm} columns={3} reduced={reducedMotion} />
                  <span className="text-xs font-normal text-muted-foreground">rpm</span>
                </span>
              </div>
            </div>
            <p className="mt-3 hidden text-xs leading-snug text-pretty text-muted-foreground sm:block">{shownSegment.cue}</p>
          </div>

          {/* Legend and pause, in the stage's top corners. */}
          <div aria-hidden="true" className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5 font-mono text-[11px] text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-primary ring-2 ring-background" />
              You, today
            </span>
            {showGhost && (
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full border-2 border-foreground/55 bg-background" />
                {LAST_WEEK}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setUserPaused(paused => !paused)}
            aria-pressed={userPaused}
            aria-label={userPaused ? "Resume the ride" : "Pause the ride"}
            disabled={!autoRide || reducedMotion}
            className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            {userPaused || !autoRide || reducedMotion ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>

          {/*
            The one click target, pinned at the stage's bottom centre, under the rider. Filled here,
            unlike the paid block where booking is the filled action: on 21st this piece is judged
            on what one click does, the generated video clicks this button, and the cover has to
            show where to click. The booking link stays outlined so the two do not compete.
          */}
          <button
            ref={nextRef}
            id="next-climb"
            data-slot="profile-jump"
            type="button"
            onClick={nextClimb}
            className="absolute bottom-3 left-1/2 flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-lg shadow-foreground/10 transition-transform duration-150 ease-out hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:scale-[0.97]"
          >
            <Mountain className="size-4" aria-hidden="true" />
            {nextLabel}
          </button>
        </div>

        {/* Segments: the class as text, and a way to ride straight to any part of it. */}
        <div className="flex flex-col gap-6 lg:col-start-2 lg:row-start-2">
          <ol className="flex flex-col border-t" aria-label="Class segments">
            {SEGMENTS.map((item, index) => {
              const current = index === targetReading.segmentIndex
              const points = POINTS.slice(item.start, item.end)
              return (
                <li key={item.id} className="border-b">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetMinute(item.start)
                      rideTo(item.start)
                    }}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "group flex min-h-11 w-full items-center gap-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      current ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {/*
                      A track behind every bar, so the zone colour of a row that is not being ridden
                      stays visible on themes where a chart colour sits close to the page.
                    */}
                    <span aria-hidden="true" className="h-6 w-1 shrink-0 overflow-hidden rounded-full bg-foreground/15">
                      <span
                        className={cn(
                          "block size-full bg-current transition-opacity duration-200",
                          zoneClass(item.zone),
                          current ? "opacity-100" : "opacity-60"
                        )}
                      />
                    </span>
                    <span className="w-16 shrink-0 font-mono text-[11px] tabular-nums">
                      {String(item.start).padStart(2, "0")} to {item.end}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={cn("truncate", current && "font-medium")}>
                        {item.name} <span className="text-muted-foreground">· {item.detail}</span>
                      </span>
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        R {rangeOf(points.map(p => p.resistance))} · {rangeOf(points.map(p => p.rpm))} rpm
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="flex flex-col gap-2">
            <a
              href={`#${SECTION_ID}`}
              className="flex h-11 items-center justify-center gap-2 rounded-full border bg-background px-5 text-sm font-medium transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Bike className="size-4" aria-hidden="true" />
              {ctaLabel}
            </a>
            <p className="text-center text-xs text-muted-foreground">18 bikes · free cancellation up to 24 hours before</p>
          </div>
        </div>
      </div>
    </section>
  )
}
