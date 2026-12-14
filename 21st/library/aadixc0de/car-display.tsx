"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { flushSync } from "react-dom"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-on-media:oklch(1 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-teal:oklch(0.540 0.095 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-on-media:oklch(1 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-teal:oklch(0.770 0.100 190)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-car-display")) {
  const style = document.createElement("style")
  style.id = "chatcn-car-display"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type VoiceOrbState =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "interrupted"
  | "muted"
  | "error"

/* -------------------------------------------------------------------------------------------------
 * Level and band sources
 *
 * Voice components take audio levels as plain values or as getters. A number re-renders the
 * component on every change, which is fine at 20 updates a second. A getter is read once per
 * animation frame and never re-renders anything, which is what a 60 fps meter wants.
 * -----------------------------------------------------------------------------------------------*/

/** A level from 0 to 1, or a function that returns the current one. */
type ChatcnLevel = number | (() => number)

export interface CarVoiceBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The orb's state. The bar rises when it leaves `idle` and falls when it returns. */
  state?: VoiceOrbState
  level?: ChatcnLevel
  inputLevel?: ChatcnLevel
  outputLevel?: ChatcnLevel
  /** One line: what was heard while listening, what is said while speaking. */
  transcript?: string
  /** Replaces the voice orb, such as with another presence. */
  core?: React.ReactNode
  onStop?: () => void
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type CarScreen = "wide" | "portrait"

interface CarContextValue {
  screen: CarScreen
  /** A small viewport (under 1280 wide, 960 in portrait): fewer details, larger type for the size. */
  compact: boolean
  reduced: boolean
}

const CarContext = React.createContext<CarContextValue>({
  screen: "wide",
  compact: false,
  reduced: false,
})

/* -------------------------------------------------------------------------------------------------
 * Timing
 * -----------------------------------------------------------------------------------------------*/

/**
 * Delayed presence for loaders: stays hidden for `delay` ms after `active` turns on, and once
 * shown stays for at least `minDuration` ms. A wait shorter than the delay shows nothing at all,
 * so the indicator can never flash.
 */
function useDelayedPresence(active: boolean, delay = 300, minDuration = 400) {
  const [shown, setShown] = React.useState(false)
  const shownAt = React.useRef(0)

  React.useEffect(() => {
    if (active && !shown) {
      const id = window.setTimeout(() => {
        shownAt.current = Date.now()
        setShown(true)
      }, delay)
      return () => window.clearTimeout(id)
    }
    if (!active && shown) {
      const left = minDuration - (Date.now() - shownAt.current)
      if (left <= 0) {
        setShown(false)
        return
      }
      const id = window.setTimeout(() => setShown(false), left)
      return () => window.clearTimeout(id)
    }
  }, [active, shown, delay, minDuration])

  return shown
}

type VoiceOrbSize = "sm" | "md" | "lg" | "xl"

interface VoiceOrbProps extends Omit<React.ComponentProps<"div">, "children"> {
  state?: VoiceOrbState
  /**
   * Audio level from 0 to 1: the user's input while listening, the agent's output while speaking.
   * Pass a getter (`() => number`) to animate at 60 fps without re-rendering.
   */
  level?: ChatcnLevel
  /** Input level, when you meter both sides. Used while listening. Falls back to `level`. */
  inputLevel?: ChatcnLevel
  /** Output level, when you meter both sides. Used while speaking. Falls back to `level`. */
  outputLevel?: ChatcnLevel
  /**
   * Drive listening and speaking with a built-in speech simulator wherever no level is passed.
   * For demos, empty states and design reviews without a microphone. Default `false`.
   */
  simulate?: boolean
  /** 40, 72, 144 or 224 px, or any number of px. Default `lg`. */
  size?: VoiceOrbSize | number
  /**
   * `canvas` draws the moving sphere. `svg` is the lightweight fallback: the same forms, still,
   * with the level scaling the whole orb. `auto` picks canvas and falls back where 2D canvas is
   * missing. Default `auto`.
   */
  renderer?: "auto" | "canvas" | "svg"
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
  /** Accessible name. Defaults to the state, for example "Voice: listening". */
  label?: string
}

const SIZES: Record<VoiceOrbSize, number> = { sm: 40, md: 72, lg: 144, xl: 224 }

/* -------------------------------------------------------------------------------------------------
 * Reduced motion
 * -----------------------------------------------------------------------------------------------*/

const REDUCED = "(prefers-reduced-motion: reduce)"

/** True when the user asked for reduced motion. Updates live when the setting changes. */
function useChatcnPrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia?.(REDUCED)
    if (!query) return
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

interface ChatcnSpeechLevel {
  /** Current smoothed level from 0 to 1. Call it every frame. */
  getLevel: () => number
  /** `count` band levels from 0 to 1, lowest first, with two moving formant humps. */
  getBands: (count: number) => Float32Array
  setSpeaking: (speaking: boolean) => void
  isSpeaking: () => boolean
}

/* -------------------------------------------------------------------------------------------------
 * Simulated speech levels
 *
 * Demos, tests and design reviews need a voice without a microphone. A random walk reads as
 * noise; speech has syllables (about four a second), short gaps between words and a slower phrase
 * contour. This generator models those three layers so a meter driven by it looks like someone
 * talking.
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnSpeechLevelOptions {
  /** Changes the rhythm, so two voices never move in lockstep. Default 1. */
  seed?: number
  /** Syllables per second. Default 4.2. */
  syllableRate?: number
  /** Peak level from 0 to 1. Default 0.8. */
  loudness?: number
  /** Level while silent, so a live meter never looks dead. Default 0.02. */
  floor?: number
}

const fract = (x: number) => x - Math.floor(x)

const hash = (n: number, seed: number) => fract(Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453)

/** A speech-like level source you start and stop. Framework free; see `useChatcnSimulatedLevel`. */
export function createChatcnSpeechLevel(options: ChatcnSpeechLevelOptions = {}): ChatcnSpeechLevel {
  const { seed = 1, syllableRate = 4.2, loudness = 0.8, floor = 0.02 } = options
  let speaking = false
  let envelope = floor
  let last = 0
  let phase = 0
  let syllable = 0

  const target = (t: number) => {
    if (!speaking) return floor + 0.01 * (0.5 + 0.5 * Math.sin(t * 7.3 + seed))
    const k = Math.floor(phase)
    const u = phase - k
    let amp = 0.45 + 0.55 * hash(k, seed)
    // Roughly one slot in six is the gap between words.
    if (hash(k * 1.7 + 3, seed) < 0.17) amp *= 0.08
    const shape = u < 0.22 ? (u / 0.22) ** 0.7 : (1 - (u - 0.22) / 0.78) ** 1.5
    const contour = 0.78 + 0.22 * Math.sin(t * 0.55 + seed * 2)
    return loudness * contour * (0.12 + 0.88 * amp * shape)
  }

  const getLevel = () => {
    const now = performance.now()
    if (now - last < 8) return envelope
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    const t = now / 1000
    // Syllable length jitters by up to 40 percent, so the rhythm never ticks like a clock.
    const k = Math.floor(phase)
    phase += dt * syllableRate * (0.8 + 0.4 * hash(k * 3.1, seed))
    syllable = k
    const goal = target(t)
    const rate = goal > envelope ? 28 : 9
    envelope += (goal - envelope) * (1 - Math.exp(-rate * dt))
    return envelope
  }

  const getBands = (count: number) => {
    const level = getLevel()
    const out = new Float32Array(Math.max(0, count))
    const t = performance.now() / 1000
    // Formants move per syllable: vowels change where the energy sits.
    const f1 = 0.16 + 0.1 * hash(syllable * 2.3, seed)
    const f2 = 0.42 + 0.18 * hash(syllable * 5.9 + 1, seed)
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : i / (count - 1)
      const bump = Math.exp(-(((x - f1) / 0.14) ** 2)) + 0.75 * Math.exp(-(((x - f2) / 0.2) ** 2))
      const air = 0.18 * (1 - x)
      const flicker = 0.85 + 0.15 * Math.sin(t * 23 + i * 1.9 + seed)
      out[i] = Math.min(1, level * (bump + air) * flicker * 1.15)
    }
    return out
  }

  return {
    getLevel,
    getBands,
    setSpeaking: (next) => {
      speaking = next
    },
    isSpeaking: () => speaking,
  }
}

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0)

/** Reads a level source. Undefined reads as silence. */
function readLevel(level: ChatcnLevel | undefined): number {
  if (level === undefined) return 0
  return clamp01(typeof level === "function" ? level() : level)
}

const voiceOrbStateLabels: Record<VoiceOrbState, string> = {
  idle: "Ready",
  connecting: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  interrupted: "Interrupted",
  muted: "Muted",
  error: "Disconnected",
}

/* -------------------------------------------------------------------------------------------------
 * Form
 *
 * The orb is a sphere drawn as fine contour lines, tilted toward the viewer. Lines facing you are
 * darker and heavier, lines turning away are lighter, and the far side shows through faintly, so
 * the form reads as volume without a single gradient. Every state is a set of form parameters;
 * the canvas eases the current form toward the target every frame, so any state can follow any
 * other and the sphere morphs instead of cutting.
 *
 * - idle: calm, breathing slowly, the surface barely drifting.
 * - connecting: each line traced only in part, the traces chasing around the sphere.
 * - listening: waves travel inward to the front of the sphere and swell with the user's voice.
 * - thinking: smaller, turning on its axis, a band of light sweeping down it. Masks latency.
 * - speaking: waves travel outward from the front and the sphere swells with the agent's voice.
 * - interrupted: pressed flat, the waves stopped, the moment the user cuts in.
 * - muted: dotted lines, faint and still.
 * - error: the sphere split in two.
 *
 * The direction of the waves says who is talking, so the orb reads with the sound off.
 * -----------------------------------------------------------------------------------------------*/

interface OrbForm {
  /** Radius multiplier. */
  scale: number
  /** Flowing surface displacement. */
  flow: number
  /** How fast the surface flows. */
  stir: number
  /** Height of the waves running across the front. */
  wave: number
  /** Wave speed. Positive travels outward from the front, negative inward. */
  travel: number
  /** Turn speed around the vertical axis, in radians per second. */
  turn: number
  /** Breathing amplitude. */
  breathe: number
  /** Line opacity. */
  ink: number
  /** Opacity of the far side, seen through the front. */
  back: number
  /** Share of each line drawn, 1 whole. Below 1 the traces chase around the sphere. */
  trace: number
  /** 0 solid lines, 1 dotted. */
  dots: number
  /** 0 whole, 1 split in two. */
  split: number
  /** 0 round, 1 flattened. */
  squash: number
  /** A band of light sweeping down the lines, the orb's version of the Thinking shimmer. */
  shimmer: number
}

/** Level-driven additions. Listening draws waves inward; speaking sends them out and swells. */
function withLevel(form: OrbForm, state: VoiceOrbState, level: number): OrbForm {
  if (state === "listening") {
    return {
      ...form,
      scale: form.scale + 0.06 * level,
      flow: form.flow + 0.05 * level,
      stir: form.stir + 1.1 * level,
      wave: form.wave + 0.05 * level,
      travel: form.travel - 2.2 * level,
    }
  }
  if (state === "speaking") {
    return {
      ...form,
      scale: form.scale + 0.08 * level,
      flow: form.flow + 0.03 * level,
      stir: form.stir + 1.4 * level,
      wave: form.wave + 0.065 * level,
      travel: form.travel + 2.6 * level,
    }
  }
  return form
}

function f(partial: Partial<OrbForm>): OrbForm {
  return {
    scale: 0.9,
    flow: 0,
    stir: 0,
    wave: 0,
    travel: 0,
    turn: 0,
    breathe: 0,
    ink: 1,
    back: 0.11,
    trace: 1,
    dots: 0,
    split: 0,
    squash: 0,
    shimmer: 0,
    ...partial,
  }
}

const FORMS: Record<VoiceOrbState, OrbForm> = {
  idle: f({ flow: 0.022, stir: 0.32, turn: 0.1, breathe: 0.014 }),
  connecting: f({ scale: 0.86, flow: 0.012, stir: 0.4, turn: 0.5, trace: 0.3, back: 0.08 }),
  listening: f({ flow: 0.03, stir: 0.6, wave: 0.014, travel: -0.9, turn: 0.16, breathe: 0.01 }),
  thinking: f({ scale: 0.84, flow: 0.08, stir: 1.3, turn: 1, breathe: 0.024, shimmer: 1 }),
  speaking: f({ flow: 0.026, stir: 0.7, wave: 0.02, travel: 1.3, turn: 0.22 }),
  interrupted: f({ scale: 0.88, flow: 0.016, squash: 0.16, back: 0.1 }),
  muted: f({ scale: 0.86, ink: 0.62, back: 0.05, dots: 1 }),
  error: f({ scale: 0.86, ink: 0.55, back: 0.06, split: 1 }),
}

/** Mid level for still frames, so listening and speaking still differ in shape. */
const STILL_LEVEL = 0.4

/** A state's form as a still frame: no breathing, and a longer trace so connecting reads. */
function stillForm(state: VoiceOrbState): OrbForm {
  const form = withLevel(FORMS[state], state, STILL_LEVEL)
  return { ...form, breathe: 0, trace: form.trace < 1 ? 0.55 : 1 }
}

/** Lines and samples per line for an orb of `px` CSS pixels. */
function density(px: number) {
  return {
    lines: Math.round(Math.min(22, Math.max(5, px / 10))),
    samples: px > 120 ? 120 : px > 60 ? 84 : 56,
  }
}

/** Phases that advance with time. Kept apart from the form so speed changes never jump. */
interface OrbPhase {
  flow: number
  wave: number
  turn: number
  breath: number
  trace: number
  /** Shimmer position, 0 above the sphere to 1 below it. */
  sweep: number
}

/* -------------------------------------------------------------------------------------------------
 * Geometry, shared by the canvas and the SVG renderers
 * -----------------------------------------------------------------------------------------------*/

type Point = [number, number]

interface Strokes {
  /** Front polylines by depth band (nearest last), then by shimmer step: `band * GLOWS + step`. */
  front: Point[][][]
  /** Far side polylines. */
  back: Point[][]
}

/** Depth bands for the front lines. Each band strokes once, so a frame is a handful of strokes. */
const BANDS = 5

/** Shimmer steps per depth band. Lines move between them a step at a time as the light passes. */
const GLOWS = 4

/** View tilt: the top of the sphere leans toward the viewer, so the upper lines open into rings. */
const TILT2 = 0.36

const COS_T = Math.cos(TILT2)

const SIN_T = Math.sin(TILT2)

/** Contour lines of the sphere at radius `r` around (cx, cy), sorted into depth bands. */
function sphere(
  form: OrbForm,
  phase: OrbPhase,
  cx: number,
  cy: number,
  r: number,
  lines: number,
  samples: number,
): Strokes {
  const front: Point[][][] = Array.from({ length: BANDS * GLOWS }, () => [])
  const back: Point[][] = []
  const breath = 1 + form.breathe * Math.sin(phase.breath)
  const radius = r * form.scale * breath
  const sx = 1 + form.squash * 0.5
  const sy = 1 - form.squash
  const ct = Math.cos(phase.turn)
  const st = Math.sin(phase.turn)

  for (let i = 0; i < lines; i++) {
    const lat = -Math.PI / 2 + (Math.PI * (i + 1)) / (lines + 1)
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    // Each line's trace starts a little later than the one above, so traces spiral.
    const start = phase.trace + i * 0.06
    // How lit this line is by the shimmer band, in steps. Full light everywhere without shimmer.
    // Lines count from the bottom, so the light runs from the top of the sphere down.
    const off = (1 - (i + 0.5) / lines - (phase.sweep * 1.3 - 0.15)) / 0.18
    const near = Math.exp(-off * off)
    const lit = 1 - form.shimmer * (1 - near)
    const step = Math.round(lit * (GLOWS - 1))

    let line: Point[] | null = null
    let band = -2
    let prev: Point | null = null
    let prevZ = 0
    let prevOn = false

    for (let j = 0; j <= samples; j++) {
      const a = (j / samples) * Math.PI * 2
      const ux = cl * Math.cos(a)
      const uy = sl
      const uz = cl * Math.sin(a)
      // The flow field turns with the sphere; the lines themselves are symmetric.
      const fx = ux * ct - uz * st
      const fz = ux * st + uz * ct
      // Tilt toward the viewer: view space y and depth.
      const vy = uy * COS_T - uz * SIN_T
      const vz = uy * SIN_T + uz * COS_T

      const flow =
        0.5 * Math.sin(2.3 * fx + 1.4 * uy + phase.flow) +
        0.3 * Math.sin(3.1 * uy - 1.9 * fz - phase.flow * 1.27 + 1.1) +
        0.2 * Math.sin(4.3 * fz + 2.6 * fx + phase.flow * 0.71 + 2.4)
      // Waves run out from (or in to) the point of the sphere nearest the viewer.
      const front01 = Math.max(vz, 0)
      const dist = Math.acos(Math.min(1, Math.max(-1, vz)))
      const wave = Math.sin(dist * 8 - phase.wave) * front01

      // Small rings near the poles move less, so they never crumple into polygons.
      const give = 0.3 + 0.7 * cl
      const rr = radius * (1 + give * (form.flow * flow + form.wave * wave))
      // Waves also lift the lines on screen, so they read even where the surface faces you.
      const lift = form.wave * wave * radius * 0.7 * give
      const point: Point = [cx + ux * rr * sx, cy - (vy * rr + lift) * sy]

      let on = true
      // Near whole, draw whole: the last sliver of a trace would show as a pinhole gap.
      if (form.trace < 0.985) {
        const u = (((j / samples - start) % 1) + 1) % 1
        on = u < form.trace
      }

      if (prev && on && prevOn) {
        const z = (prevZ + vz) / 2
        const next = z < 0 ? -1 : Math.min(BANDS - 1, Math.floor(z * BANDS)) * GLOWS + step
        if (next !== band || !line) {
          line = [prev]
          if (next < 0) back.push(line)
          else (front[next] as Point[][]).push(line)
          band = next
        }
        line.push(point)
      } else {
        line = null
        band = -2
      }
      prev = point
      prevZ = vz
      prevOn = on
    }
  }
  return { front, back }
}

const STILL_PHASE: OrbPhase = {
  flow: 1.3,
  wave: 2.2,
  turn: 0.6,
  breath: 0,
  trace: 0.15,
  sweep: 0.4,
}

/** Base line weight in CSS pixels for an orb of `px`. */
const lineWeight = (px: number) => Math.min(1.6, Math.max(0.9, px / 130))

/** Moves `current` toward `target` with an exponential approach: critically damped, no bounce. */
function approach(current: number, target: number, rate: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

function polylineData(points: Point[]) {
  let d = ""
  for (let k = 0; k < points.length; k++) {
    const p = points[k] as Point
    d += `${k ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  }
  return d
}

/** Opacity and weight of a front band: the nearer, the darker and heavier, then the shimmer. */
function bandStyle(index: number) {
  const z = (Math.floor(index / GLOWS) + 0.5) / BANDS
  const lit = (index % GLOWS) / (GLOWS - 1)
  return { alpha: (0.28 + 0.72 * z ** 0.8) * (0.45 + 0.55 * lit), weight: 0.7 + 0.55 * z }
}

/* -------------------------------------------------------------------------------------------------
 * SVG renderer: the fallback, and the form reference
 * -----------------------------------------------------------------------------------------------*/

function OrbSvg({
  state,
  px,
  levelFor,
  reducedMotion,
}: {
  state: VoiceOrbState
  px: number
  levelFor: () => number
  reducedMotion: boolean
}) {
  // A plain id: useId's punctuation is not valid inside url(#...).
  const id = `orb${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const scaleRef = React.useRef<SVGGElement>(null)
  const form = stillForm(state)
  const C = 50
  const R = 45
  const { lines, samples } = density(px)
  const strokes = sphere(form, STILL_PHASE, C, C, R, lines, samples)
  // Stroke widths in viewBox units, so lines keep their CSS pixel weight at any size.
  const unit = 100 / px
  const weight = lineWeight(px) * unit
  const live = !reducedMotion && (state === "listening" || state === "speaking")

  // Level drives a scale on the whole sphere, written straight to the DOM at about 30 fps.
  const levelRef = React.useRef(levelFor)
  levelRef.current = levelFor
  React.useEffect(() => {
    const el = scaleRef.current
    if (!el) return
    if (!live) {
      el.style.scale = ""
      return
    }
    let raf = 0
    let last = 0
    let env = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < 33) return
      const dt = last ? (now - last) / 1000 : 0.033
      last = now
      const lvl = levelRef.current()
      env = approach(env, lvl, lvl > env ? 16 : 5, dt)
      el.style.scale = String(1 + env * 0.08)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live])

  const dash = form.dots > 0.5 ? `0 ${(weight * 3.2).toFixed(2)}` : undefined
  const drawing = (
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {strokes.back.length ? (
        <path
          d={strokes.back.map(polylineData).join("")}
          strokeOpacity={form.back * form.ink}
          strokeWidth={weight * 0.7}
          strokeDasharray={dash}
        />
      ) : null}
      {strokes.front.map((bandLines, band) => {
        if (!bandLines.length) return null
        const style = bandStyle(band)
        return (
          <path
            // Bands are fixed positions from near to far.
            key={band}
            d={bandLines.map(polylineData).join("")}
            strokeOpacity={style.alpha * form.ink}
            strokeWidth={weight * style.weight * (form.dots > 0.5 ? 1.5 : 1)}
            strokeDasharray={dash}
          />
        )
      })}
    </g>
  )

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-slot="voice-orb-svg"
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <clipPath id={`${id}-top`}>
          <rect x="0" y="0" width="100" height="50" />
        </clipPath>
        <clipPath id={`${id}-bottom`}>
          <rect x="0" y="50" width="100" height="50" />
        </clipPath>
      </defs>
      <g
        ref={scaleRef}
        className="origin-center transition-[scale] duration-100 ease-linear [transform-box:view-box]"
      >
        {form.split > 0 ? (
          <>
            <g transform={`translate(0 ${-R * 0.06})`}>
              <g clipPath={`url(#${id}-top)`}>{drawing}</g>
            </g>
            <g transform={`translate(0 ${R * 0.06})`}>
              <g clipPath={`url(#${id}-bottom)`}>{drawing}</g>
            </g>
          </>
        ) : (
          drawing
        )}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Theme colors for canvas
 * -----------------------------------------------------------------------------------------------*/

/** Resolved theme colors as CSS strings the canvas understands. Alpha goes through `globalAlpha`. */
interface ChatcnVoiceColors {
  /** The canvas `color`, so `text-*` classes tint the drawing. Defaults to the foreground. */
  fg: string
  muted: string
  subtle: string
  faint: string
  border: string
  fill: string
  bg: string
}

/* -------------------------------------------------------------------------------------------------
 * useChatcnVoiceCanvas
 * -----------------------------------------------------------------------------------------------*/

interface ChatcnVoiceFrame {
  ctx: CanvasRenderingContext2D
  /** CSS pixels. The context is already scaled for the device pixel ratio. */
  width: number
  height: number
  dpr: number
  /** Seconds of animated time. Only advances while frames run, so nothing jumps on resume. */
  t: number
  /** Seconds since the previous frame, capped at 50 ms. */
  dt: number
  colors: ChatcnVoiceColors
  reducedMotion: boolean
}

/** Draws one frame. Return true to keep animating, false to sleep until `invalidate()`. */
type ChatcnVoiceDraw = (frame: ChatcnVoiceFrame) => boolean

interface UseChatcnVoiceCanvasOptions {
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
}

interface ChatcnVoiceCanvas {
  /** Attach to a `<canvas>`. Its CSS size is observed; the backing store follows it. */
  ref: (element: HTMLCanvasElement | null) => void
  /** Ask for a frame. Call after props change; the loop sleeps when the drawing settles. */
  invalidate: () => void
  reducedMotion: boolean
  /** False until the canvas has a 2D context. Render a fallback while false. */
  supported: boolean
}

function readColors(element: Element): ChatcnVoiceColors {
  const style = getComputedStyle(element)
  const v = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  const fg = style.color || v("--chatcn-fg", "currentColor")
  return {
    fg,
    muted: v("--chatcn-fg-muted", fg),
    subtle: v("--chatcn-fg-subtle", fg),
    faint: v("--chatcn-fg-faint", fg),
    border: v("--chatcn-border", fg),
    fill: v("--chatcn-fill-active", fg),
    bg: v("--chatcn-bg", "transparent"),
  }
}

/**
 * A sleeping requestAnimationFrame loop for voice visuals. Handles device pixel ratio, resizes,
 * theme changes (colors are re-read from CSS, so dark mode and `text-*` classes just work), and
 * pauses while the canvas is off screen or the tab is hidden. The draw function decides when to
 * sleep, so a settled orb or a silent meter costs nothing.
 */
function useChatcnVoiceCanvas(
  draw: ChatcnVoiceDraw,
  options: UseChatcnVoiceCanvasOptions = {},
): ChatcnVoiceCanvas {
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reducedMotion = options.reducedMotion ?? prefersReduced
  const [supported, setSupported] = React.useState(true)

  const drawRef = React.useRef(draw)
  drawRef.current = draw
  const reducedRef = React.useRef(reducedMotion)
  reducedRef.current = reducedMotion

  const s = React.useRef({
    canvas: null as HTMLCanvasElement | null,
    ctx: null as CanvasRenderingContext2D | null,
    colors: null as ChatcnVoiceColors | null,
    raf: 0,
    running: false,
    visible: true,
    last: 0,
    t: 0,
    cleanup: [] as (() => void)[],
  })

  const frame = React.useCallback((now: number) => {
    const st = s.current
    st.raf = 0
    const canvas = st.canvas
    const ctx = st.ctx
    if (!canvas || !ctx) {
      st.running = false
      return
    }
    const dt = st.last ? Math.min(0.05, Math.max(0, (now - st.last) / 1000)) : 1 / 60
    st.last = now
    st.t += dt

    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const bw = Math.max(1, Math.round(width * dpr))
    const bh = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw
      canvas.height = bh
    }
    if (!st.colors) st.colors = readColors(canvas)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.globalAlpha = 1

    const keep =
      width > 0 &&
      height > 0 &&
      drawRef.current({
        ctx,
        width,
        height,
        dpr,
        t: st.t,
        dt,
        colors: st.colors,
        reducedMotion: reducedRef.current,
      })

    if (keep && st.visible) {
      st.raf = requestAnimationFrame(frameRef.current)
    } else {
      st.running = false
      st.last = 0
    }
  }, [])
  const frameRef = React.useRef(frame)
  frameRef.current = frame

  const invalidate = React.useCallback(() => {
    const st = s.current
    if (st.running || !st.ctx) return
    st.running = true
    st.raf = requestAnimationFrame(frameRef.current)
  }, [])

  const ref = React.useCallback(
    (canvas: HTMLCanvasElement | null) => {
      const st = s.current
      for (const fn of st.cleanup) fn()
      st.cleanup = []
      if (st.raf) cancelAnimationFrame(st.raf)
      st.raf = 0
      st.running = false
      st.canvas = canvas
      st.ctx = null
      st.colors = null
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) {
        setSupported(false)
        return
      }
      st.ctx = ctx

      const refreshColors = () => {
        st.colors = null
        invalidate()
      }

      const resize = new ResizeObserver(() => invalidate())
      resize.observe(canvas)
      st.cleanup.push(() => resize.disconnect())

      const io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1]
        st.visible = entry ? entry.isIntersecting && !document.hidden : true
        if (st.visible) invalidate()
      })
      io.observe(canvas)
      st.cleanup.push(() => io.disconnect())

      const onVisibility = () => {
        st.visible = !document.hidden
        if (st.visible) invalidate()
      }
      document.addEventListener("visibilitychange", onVisibility)
      st.cleanup.push(() => document.removeEventListener("visibilitychange", onVisibility))

      // Theme switches toggle a class or attribute on <html>; the system theme fires a query.
      const mo = new MutationObserver(refreshColors)
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      })
      st.cleanup.push(() => mo.disconnect())
      const dark = window.matchMedia?.("(prefers-color-scheme: dark)")
      dark?.addEventListener("change", refreshColors)
      st.cleanup.push(() => dark?.removeEventListener("change", refreshColors))

      invalidate()
    },
    [invalidate],
  )

  // Reduced motion changes the drawing, so draw again.
  React.useEffect(() => {
    void reducedMotion
    invalidate()
  }, [reducedMotion, invalidate])

  React.useEffect(
    () => () => {
      const st = s.current
      for (const fn of st.cleanup) fn()
      if (st.raf) cancelAnimationFrame(st.raf)
    },
    [],
  )

  return { ref, invalidate, reducedMotion, supported }
}

const KEYS = Object.keys(FORMS.idle) as (keyof OrbForm)[]

/** Breathing period per state, in seconds. */
const BREATH: Partial<Record<VoiceOrbState, number>> = { idle: 4.6, listening: 3.4, thinking: 1.8 }

function tracePolyline(ctx: CanvasRenderingContext2D, points: Point[]) {
  const first = points[0] as Point
  ctx.moveTo(first[0], first[1])
  for (let k = 1; k < points.length; k++) {
    const p = points[k] as Point
    ctx.lineTo(p[0], p[1])
  }
}

/* -------------------------------------------------------------------------------------------------
 * Canvas renderer
 * -----------------------------------------------------------------------------------------------*/

function OrbCanvas({
  state,
  levelFor,
  reducedMotion,
  onUnsupported,
}: {
  state: VoiceOrbState
  levelFor: () => number
  reducedMotion?: boolean
  onUnsupported: () => void
}) {
  const stateRef = React.useRef(state)
  stateRef.current = state
  const levelRef = React.useRef(levelFor)
  levelRef.current = levelFor

  const m = React.useRef({
    form: { ...FORMS[state] },
    phase: { ...STILL_PHASE },
    level: 0,
    first: true,
  })

  const canvas = useChatcnVoiceCanvas(
    ({ ctx, width, height, dt, colors, reducedMotion: reduced }) => {
      const st = m.current
      const current = stateRef.current
      const raw = current === "listening" || current === "speaking" ? levelRef.current() : 0

      // Reduced motion: the target form at fixed phases. Nothing moves; each state is a still.
      let form: OrbForm
      let phase: OrbPhase
      if (reduced) {
        form = stillForm(current)
        phase = STILL_PHASE
        st.form = { ...form }
        st.phase = { ...STILL_PHASE }
        st.level = 0
      } else {
        // Fast attack, slower release: syllables swell and settle, never flicker.
        st.level = approach(st.level, raw, raw > st.level ? 16 : 5, dt)
        const target = withLevel(FORMS[current], current, st.level)
        for (const key of KEYS) {
          // Splits and squashes land quickly; everything else glides.
          const rate = key === "split" || key === "squash" ? 11 : key === "trace" ? 4 : 6
          st.form[key] = st.first ? target[key] : approach(st.form[key], target[key], rate, dt)
        }
        st.first = false
        form = st.form
        st.phase.flow += dt * form.stir
        st.phase.wave += dt * form.travel * 6
        st.phase.turn += dt * form.turn
        st.phase.breath += (dt * Math.PI * 2) / (BREATH[current] ?? 3.6)
        st.phase.trace += dt * 0.42
        // One sweep every 1.8 s, the same pace as the Thinking label's shimmer.
        st.phase.sweep = (st.phase.sweep + dt / 1.8) % 1
        phase = st.phase
      }

      const px = Math.min(width, height)
      const cx = width / 2
      const cy = height / 2
      const r = (px / 2) * 0.9
      const { lines, samples } = density(px)
      const strokes = sphere(form, phase, cx, cy, r, lines, samples)
      const weight = lineWeight(px)

      const paint = () => {
        ctx.strokeStyle = colors.fg
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        if (form.dots > 0.5) ctx.setLineDash([0, weight * 3.2])
        else if (form.dots > 0.01) ctx.setLineDash([weight * 6 * (1 - form.dots), weight * 3.2])
        if (form.back > 0.005 && strokes.back.length) {
          ctx.beginPath()
          for (const line of strokes.back) tracePolyline(ctx, line)
          ctx.globalAlpha = form.back * form.ink
          ctx.lineWidth = weight * 0.7
          ctx.stroke()
        }
        strokes.front.forEach((bandLines, band) => {
          if (!bandLines.length) return
          const style = bandStyle(band)
          ctx.beginPath()
          for (const line of bandLines) tracePolyline(ctx, line)
          ctx.globalAlpha = style.alpha * form.ink
          ctx.lineWidth = weight * style.weight * (form.dots > 0.5 ? 1.5 : 1)
          ctx.stroke()
        })
        ctx.setLineDash([])
        ctx.globalAlpha = 1
      }

      if (form.split > 0.01) {
        const gap = form.split * r * 0.12
        for (const half of [-1, 1]) {
          ctx.save()
          // Move first, then clip in the moved space, so each half keeps a clean cut edge.
          ctx.translate(0, (gap / 2) * half)
          ctx.beginPath()
          ctx.rect(0, half < 0 ? 0 : cy, width, half < 0 ? cy : height - cy)
          ctx.clip()
          paint()
          ctx.restore()
        }
      } else {
        paint()
      }

      if (reduced) return false
      // Sleep once the form has settled and nothing moves.
      const target = withLevel(FORMS[current], current, st.level)
      const settled = KEYS.every((key) => Math.abs(st.form[key] - target[key]) < 0.0015)
      const moving =
        (form.stir > 0.002 && form.flow > 0.0005) ||
        form.breathe > 0.0005 ||
        form.turn > 0.002 ||
        form.trace < 0.985 ||
        form.shimmer > 0.005 ||
        (Math.abs(form.travel) > 0.002 && form.wave > 0.0005)
      return !settled || moving || st.level > 0.002
    },
    { reducedMotion },
  )

  React.useEffect(() => {
    void state
    canvas.invalidate()
  }, [state, canvas.invalidate])

  React.useEffect(() => {
    if (!canvas.supported) onUnsupported()
  }, [canvas.supported, onUnsupported])

  return (
    // The wrapper is role="img", so the canvas is already presentational.
    <canvas ref={canvas.ref} data-slot="voice-orb-canvas" className="absolute inset-0 size-full" />
  )
}

/* -------------------------------------------------------------------------------------------------
 * VoiceOrb
 * -----------------------------------------------------------------------------------------------*/

/**
 * The voice presence. A monochrome sphere of fine contour lines whose form and motion carry the
 * whole state machine: no color, no glow. Feed it a level (a number, or a getter for 60 fps) and
 * a state; it morphs between states on its own. Canvas by default, an SVG fallback with the same
 * forms, and a still form per state under reduced motion.
 */
function VoiceOrb({
  state = "idle",
  level,
  inputLevel,
  outputLevel,
  simulate = false,
  size = "lg",
  renderer = "auto",
  reducedMotion: reducedProp,
  label,
  className,
  style,
  ...props
}: VoiceOrbProps) {
  const px = typeof size === "number" ? size : SIZES[size]
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reducedMotion = reducedProp ?? prefersReduced
  const [canvasFailed, setCanvasFailed] = React.useState(false)
  const useSvg = renderer === "svg" || (renderer === "auto" && canvasFailed)

  // Two simulated voices, made on first use, so a plain orb costs nothing extra.
  const sims = React.useRef<{ user: ChatcnSpeechLevel; agent: ChatcnSpeechLevel } | null>(null)
  if (simulate && !sims.current) {
    sims.current = {
      user: createChatcnSpeechLevel({ seed: 3 }),
      agent: createChatcnSpeechLevel({ seed: 7, loudness: 0.85 }),
    }
  }
  React.useEffect(() => {
    const s = sims.current
    if (!s) return
    s.user.setSpeaking(simulate && state === "listening")
    s.agent.setSpeaking(simulate && state === "speaking")
  }, [simulate, state])

  const sources = React.useRef({ level, inputLevel, outputLevel, state, simulate })
  sources.current = { level, inputLevel, outputLevel, state, simulate }
  const levelFor = React.useCallback(() => {
    const { level: l, inputLevel: i, outputLevel: o, state: st, simulate: sim } = sources.current
    const s = sim ? sims.current : null
    if (st === "listening") {
      const source = i ?? l
      return source === undefined && s ? s.user.getLevel() : readLevel(source)
    }
    if (st === "speaking") {
      const source = o ?? l
      return source === undefined && s ? s.agent.getLevel() : readLevel(source)
    }
    return 0
  }, [])
  const onUnsupported = React.useCallback(() => setCanvasFailed(true), [])

  return (
    <div
      role="img"
      aria-label={label ?? `Voice: ${voiceOrbStateLabels[state].toLowerCase()}`}
      data-slot="voice-orb"
      data-voice-state={state}
      data-renderer={useSvg ? "svg" : "canvas"}
      style={{ width: px, height: px, ...style }}
      className={cn("text-(color:--chatcn-fg) relative shrink-0 select-none", className)}
      {...props}
    >
      {useSvg ? (
        <OrbSvg state={state} px={px} levelFor={levelFor} reducedMotion={reducedMotion} />
      ) : (
        <OrbCanvas
          state={state}
          levelFor={levelFor}
          reducedMotion={reducedProp}
          onUnsupported={onUnsupported}
        />
      )}
    </div>
  )
}

const ORB = { full: 44, compact: 36 }

/**
 * The only shimmer in chatcn: a status label such as "Thinking". Static under reduced motion.
 * Pass `active={false}` to settle it into plain subtle text.
 */
function ShimmerText({
  active = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn("font-medium", active ? "chatcn-shimmer" : "text-(color:--chatcn-fg-subtle)", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarVoiceBar
 * -----------------------------------------------------------------------------------------------*/

const STOP_LABEL: Partial<Record<VoiceOrbState, string>> = {
  listening: "Stop listening",
  thinking: "Cancel",
  speaking: "Stop speaking",
}

const press =
  "ease-(--chatcn-ease-out) transition-[background-color,color,scale] duration-150 active:scale-[0.97]"

const carFocus =
  "outline-none focus-visible:[outline:var(--cd-ring)_solid_var(--chatcn-accent)] focus-visible:[outline-offset:var(--cd-ring)]"

/**
 * The assistant's bar over the bottom of the tiles: the voice orb, one line of transcript and a
 * stop button. It rises 24 px when `state` leaves `idle` and falls back when it returns. The line
 * stays on one line and fades at its end when it runs long. While thinking, the words stay for
 * 300 ms and then give way to the kit's "Thinking" shimmer, held at least 400 ms. Controls it
 * covers stay in the tab order unless you leave room under the bar or make them `inert` while it
 * is up.
 */
export function CarVoiceBar({
  state = "idle",
  level,
  inputLevel,
  outputLevel,
  transcript,
  core,
  onStop,
  className,
  ...props
}: CarVoiceBarProps) {
  const { compact, reduced } = React.useContext(CarContext)
  const open = state !== "idle"
  const thinking = useDelayedPresence(state === "thinking")
  const line = React.useRef<HTMLSpanElement>(null)
  const [long, setLong] = React.useState(false)

  // Fade the end only when the words run past it.
  React.useLayoutEffect(() => {
    const el = line.current
    if (!el) return
    const check = () => setLong(el.scrollWidth > el.clientWidth + 1)
    check()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [transcript])

  // Screen readers hear what was asked once listening ends, and the answer once it is spoken.
  const [said, setSaid] = React.useState("")
  const prev = React.useRef(state)
  React.useEffect(() => {
    if (prev.current !== state && (prev.current === "listening" || prev.current === "speaking"))
      setSaid(transcript ?? "")
    prev.current = state
  }, [state, transcript])

  const empty = !transcript && state === "listening"
  return (
    <div
      data-slot="car-voice-bar"
      data-state={open ? "open" : "closed"}
      data-voice-state={state}
      aria-hidden={open ? undefined : true}
      inert={open ? undefined : true}
      className={cn(
        "relative z-10 flex h-(--cd-bar) min-w-0 items-center self-end rounded-full bg-[var(--cd-raise)]",
        "ms-5 me-[calc(var(--cd-pad)+20px)] mb-[calc(var(--cd-pad)+20px)]",
        "shadow-[inset_0_0_0_1px_var(--cd-edge),var(--chatcn-shadow-lg)] forced-colors:border",
        reduced
          ? "transition-opacity duration-150"
          : open
            ? "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-[260ms]"
            : "ease-(--chatcn-ease-out) transition-[opacity,translate] duration-[195ms]",
        open
          ? "translate-y-0 opacity-100"
          : cn("pointer-events-none opacity-0", !reduced && "translate-y-6"),
        className,
      )}
      {...props}
    >
      <span data-slot="car-voice-bar-core" className="flex shrink-0 ps-(--cd-orb-in)">
        {core ?? (
          <VoiceOrb
            state={state}
            level={level}
            inputLevel={inputLevel}
            outputLevel={outputLevel}
            size={compact ? ORB.compact : ORB.full}
            reducedMotion={reduced || undefined}
          />
        )}
      </span>
      <span className="relative grid min-w-0 flex-1 items-center px-[0.75em] leading-[1.3] text-(length:--cd-t2)">
        <span
          ref={line}
          dir="auto"
          data-slot="car-voice-bar-transcript"
          data-long={long ? "" : undefined}
          className={cn(
            // Hugs its words and sits at the bar's start, beside the orb, in either layout and
            // whatever language the words are in; it never grows past the space it has.
            "col-start-1 row-start-1 max-w-full justify-self-start overflow-hidden whitespace-nowrap",
            // The fade follows the words' own direction (`dir="auto"`), not the page's: an English
            // line on a right to left page still runs out at its right end.
            "data-[long]:[mask-image:linear-gradient(to_right,black_calc(100%-2.5em),transparent)] data-[long]:[&:dir(rtl)]:[mask-image:linear-gradient(to_left,black_calc(100%-2.5em),transparent)]",
            // One line gives way to the other: out first, then in, never both at once.
            "ease-(--chatcn-ease-out) transition-[opacity,color]",
            thinking ? "opacity-0 duration-[120ms]" : "opacity-100 delay-[120ms] duration-150",
            empty || state === "thinking" ? "text-(color:--chatcn-fg-subtle)" : "text-(color:--chatcn-fg)",
          )}
        >
          {empty ? "Listening…" : transcript}
        </span>
        <span
          aria-hidden={!thinking || undefined}
          className={cn(
            "ease-(--chatcn-ease-out) col-start-1 row-start-1 transition-opacity",
            thinking ? "opacity-100 delay-[120ms] duration-150" : "opacity-0 duration-[120ms]",
          )}
        >
          <ShimmerText active={thinking}>Thinking</ShimmerText>
        </span>
      </span>
      <button
        type="button"
        aria-label={STOP_LABEL[state] ?? "Stop"}
        data-slot="car-voice-bar-stop"
        onClick={onStop}
        className={cn(
          "relative me-[calc((var(--cd-bar)-var(--cd-stop))/2)] grid size-(--cd-stop) shrink-0 place-items-center rounded-full",
          "before:absolute before:-inset-1.5 before:rounded-full",
          "text-(color:--chatcn-fg) bg-[var(--cd-key-on)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_oklab,var(--chatcn-fg)_28%,var(--cd-raise))]",
          "forced-colors:border",
          press,
          carFocus,
        )}
      >
        <span
          aria-hidden="true"
          className="size-[30%] rounded-[4px] bg-current forced-colors:bg-[ButtonText]"
        />
      </button>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  )
}

export type CarTilePlace = "main" | "side"

export interface CarTileProps extends React.ComponentProps<"section"> {
  /** `main` is the large start tile, `side` the end one (in portrait: top and bottom). Tiles with the same place share it, and only the shown one is seen. */
  place?: CarTilePlace
  /** Fades out (2 px blur at the crossing) and leaves the tab order; the tile it shares a place with fades in. */
  hidden?: boolean
}

/**
 * A rounded tile for map, media and answer content. Two tiles may share a place: the hidden one
 * fades out with a 2 px blur while the shown one fades in from 98%, in the same box, so nothing
 * around them moves.
 */
export function CarTile({ place = "main", hidden = false, className, style, ...props }: CarTileProps) {
  const { reduced } = React.useContext(CarContext)
  return (
    <section
      data-slot="car-tile"
      data-place={place}
      data-state={hidden ? "hidden" : "shown"}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-(--cd-r) bg-[var(--cd-tile)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--cd-edge)] forced-colors:border",
        reduced
          ? "transition-opacity duration-150"
          : hidden
            ? "ease-(--chatcn-ease-out) transition-[opacity,scale,filter] duration-[210ms]"
            : "ease-(--chatcn-ease-out) transition-[opacity,scale,filter] duration-[280ms]",
        hidden
          ? cn("pointer-events-none opacity-0", !reduced && "scale-[0.98] blur-[2px]")
          : "blur-0 scale-100 opacity-100",
        className,
      )}
      style={{ gridArea: place, ...style }}
      {...props}
    />
  )
}

export interface CarMapStop {
  id: string
  /** Where on the route, from 0 (the car) to 1 (the top edge). */
  at: number
  label: string
  /** Fades the marker out before it is removed. */
  hidden?: boolean
}

export interface CarMapProps extends React.ComponentProps<"div"> {
  /** The next turn, in the panel at the top. */
  maneuver?: { distance: string; road: string }
  /** Arrival time, time left and distance left, in the panel at the bottom. */
  eta?: { arrival: string; duration: string; distance: string }
  stops?: CarMapStop[]
}

/** Route corners, in the turned grid: north from the car, right at the junction, north again. */
const ROUTE: [number, number][] = [
  [440, 420],
  [440, 220],
  [700, 220],
  [700, -160],
]

/* -------------------------------------------------------------------------------------------------
 * CarMap
 * -----------------------------------------------------------------------------------------------*/

/** The map is drawn in this box and covers its tile from the centre. */
const MAP = { w: 1000, h: 680 }

/** The street grid is turned a little, as real streets are. */
const TILT = -11

/** The park's block, kept free of streets. */
const PARK = { x0: 800, y0: 220, x1: 990, y1: 420 }

/** Street lines in the turned grid, spaced unevenly the way a real district is. */
const XS = [-250, -150, -60, 40, 132, 222, 330, 440, 536, 612, 700, 800, 884, 990, 1090, 1190]

const MAJOR_X = [440, 700]

const YS = [-260, -168, -70, 30, 120, 220, 316, 420, 520, 610, 712, 820]

const MAJOR_Y = [220, 520]

/**
 * Minor streets as block edges. About one edge in six is left out (a deterministic pick), so
 * some blocks merge into larger ones and the grid stops reading as graph paper.
 */
const STREETS = (() => {
  const keep = (i: number, j: number) => (i * 7 + j * 13 + i * j) % 6 !== 2
  const inPark = (x: number, y0: number, y1: number, vertical: boolean) =>
    vertical
      ? x > PARK.x0 && x < PARK.x1 && y0 >= PARK.y0 && y1 <= PARK.y1
      : x > PARK.y0 && x < PARK.y1 && y0 >= PARK.x0 && y1 <= PARK.x1
  let minor = ""
  XS.forEach((x, i) => {
    if (MAJOR_X.includes(x)) return
    for (let j = 0; j < YS.length - 1; j++) {
      const y0 = YS[j] as number
      const y1 = YS[j + 1] as number
      if (keep(i, j) && !inPark(x, y0, y1, true)) minor += `M${x} ${y0}V${y1}`
    }
  })
  YS.forEach((y, j) => {
    if (MAJOR_Y.includes(y)) return
    for (let i = 0; i < XS.length - 1; i++) {
      const x0 = XS[i] as number
      const x1 = XS[i + 1] as number
      if (keep(j + 3, i) && !inPark(y, x0, x1, false)) minor += `M${x0} ${y}H${x1}`
    }
  })
  const major =
    MAJOR_X.map((x) => `M${x} -400V1100`).join("") + MAJOR_Y.map((y) => `M-400 ${y}H1400`).join("")
  return { minor, major }
})()

/** The route as a path with rounded corners, the way a navigation line follows the streets. */
function routePath(r = 34) {
  let d = `M${ROUTE[0]?.join(" ")}`
  for (let i = 1; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i - 1] as [number, number]
    const [bx, by] = ROUTE[i] as [number, number]
    const [cx, cy] = ROUTE[i + 1] as [number, number]
    const l1 = Math.hypot(bx - ax, by - ay)
    const l2 = Math.hypot(cx - bx, cy - by)
    d += ` L${bx - ((bx - ax) * r) / l1} ${by - ((by - ay) * r) / l1}`
    d += ` Q${bx} ${by} ${bx + ((cx - bx) * r) / l2} ${by + ((cy - by) * r) / l2}`
  }
  return `${d} L${ROUTE[ROUTE.length - 1]?.join(" ")}`
}

const ROUTE_D = routePath()

function routeLength() {
  let total = 0
  for (let i = 1; i < ROUTE.length; i++) {
    const a = ROUTE[i - 1] as [number, number]
    const b = ROUTE[i] as [number, number]
    total += Math.hypot(b[0] - a[0], b[1] - a[1])
  }
  return total
}

const ROUTE_LEN = routeLength()

/** The share of the route inside the map; stops at 0 to 1 land between the car and the top edge. */
const ROUTE_SEEN = 0.82

function pointAt(t: number): [number, number] {
  let left = Math.min(1, Math.max(0, t)) * ROUTE_LEN * ROUTE_SEEN
  for (let i = 1; i < ROUTE.length; i++) {
    const a = ROUTE[i - 1] as [number, number]
    const b = ROUTE[i] as [number, number]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (left <= len)
      return [a[0] + ((b[0] - a[0]) * left) / len, a[1] + ((b[1] - a[1]) * left) / len]
    left -= len
  }
  return ROUTE[ROUTE.length - 1] as [number, number]
}

/** A stop on the route: a ring in the route's blue around a charge glyph. It arrives with a short fade from 90%. */
function StopMarker({ at, hidden, reduced }: { at: number; hidden: boolean; reduced: boolean }) {
  const [x, y] = pointAt(at)
  const [shown, setShown] = React.useState(reduced)
  React.useEffect(() => {
    if (shown) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    return () => cancelAnimationFrame(id)
  }, [shown])
  return (
    <g data-slot="car-map-stop" transform={`translate(${x} ${y}) rotate(${-TILT})`}>
      <g
        className="ease-(--chatcn-ease-out) [transform-origin:center] transition-[opacity,scale] duration-[240ms] [transform-box:fill-box]"
        style={{ opacity: shown && !hidden ? 1 : 0, scale: shown && !hidden ? "1" : "0.9" }}
      >
        <circle r={25} fill="var(--cd-tile)" stroke="var(--cd-route)" strokeWidth={5} />
        <path
          d="M2.5 -12 L-8 2.5 H0.5 L-2.5 12 L8 -2.5 H-0.5 Z"
          fill="var(--cd-route)"
          stroke="var(--cd-route)"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </g>
    </g>
  )
}

/**
 * A calm route map drawn from the theme: a turned street grid, a river and a park in tints of
 * the theme's blue and green, the route in blue with a casing, the car where it starts and a
 * marker for each stop. No map tiles, no provider. Panels for the next turn and the arrival sit
 * on top. It covers its tile from the centre, so any tile size keeps the car and route in view.
 */
export function CarMap({ maneuver, eta, stops = [], className, ...props }: CarMapProps) {
  const { compact, reduced } = React.useContext(CarContext)
  const car = ROUTE[0] as [number, number]
  const panel =
    "absolute start-(--cd-in) z-10 rounded-(--cd-ir) bg-[var(--cd-tile)] shadow-[inset_0_0_0_1px_var(--cd-edge)] forced-colors:border"
  return (
    <div
      data-slot="car-map"
      className={cn("absolute inset-0 overflow-hidden bg-[var(--cd-map)]", className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${MAP.w} ${MAP.h}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <g
          transform={`rotate(${TILT} ${MAP.w / 2} ${MAP.h / 2})`}
          fill="none"
          strokeLinecap="round"
        >
          <path
            d="M880 -320 C 900 -140, 1010 -40, 1110 60 S 1240 260, 1420 330"
            stroke="color-mix(in oklab, var(--chatcn-blue) 16%, var(--cd-map))"
            strokeWidth={56}
          />
          <rect
            x={PARK.x0 + 10}
            y={PARK.y0 + 10}
            width={PARK.x1 - PARK.x0 - 20}
            height={PARK.y1 - PARK.y0 - 20}
            rx={10}
            fill="color-mix(in oklab, var(--chatcn-green) 9%, var(--cd-map))"
          />
          <path
            d={STREETS.minor}
            stroke="color-mix(in oklab, var(--chatcn-fg) 7%, var(--cd-map))"
            strokeWidth={3}
          />
          <path
            d={STREETS.major}
            stroke="color-mix(in oklab, var(--chatcn-fg) 13%, var(--cd-map))"
            strokeWidth={9}
          />
          <path
            d={ROUTE_D}
            stroke="color-mix(in oklab, var(--cd-route) 45%, var(--cd-map))"
            strokeWidth={20}
            strokeLinejoin="round"
          />
          <path d={ROUTE_D} stroke="var(--cd-route)" strokeWidth={12} strokeLinejoin="round" />
          <text
            x={640}
            y={507}
            fontSize={compact ? 21 : 17}
            textAnchor="middle"
            fill="var(--chatcn-fg-subtle)"
            stroke="var(--cd-map)"
            strokeWidth={5}
            paintOrder="stroke"
            className="font-medium"
          >
            Kirk Street
          </text>
          {stops.map((s) => (
            <StopMarker key={s.id} at={s.at} hidden={!!s.hidden} reduced={reduced} />
          ))}
          <g data-slot="car-map-car" transform={`translate(${car[0]} ${car[1]})`}>
            <circle r={30} fill="color-mix(in oklab, var(--cd-route) 18%, transparent)" />
            <circle r={19} fill="var(--cd-route)" stroke="var(--cd-tile)" strokeWidth={5} />
            <path d="M0 -9 L7.5 8 L0 4 L-7.5 8 Z" fill="var(--cd-tile)" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      {stops.length ? (
        <ul className="sr-only" aria-label="Stops on the route">
          {stops
            .filter((s) => !s.hidden)
            .map((s) => (
              <li key={s.id}>{s.label}</li>
            ))}
        </ul>
      ) : null}
      {maneuver ? (
        <div
          data-slot="car-map-maneuver"
          className={cn(
            panel,
            "top-(--cd-in) flex items-center gap-[0.6em] py-[0.55em] ps-[0.6em] pe-[0.9em] text-(length:--cd-t2)",
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-[1.6em] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 21v-8.5A4.5 4.5 0 0 1 11.5 8H19" />
            <path d="m15 4 4 4-4 4" />
          </svg>
          <span className="flex min-w-0 flex-col">
            <span
              dir="auto"
              className="leading-[1.05] font-semibold tracking-[-0.02em] text-(length:--cd-t1) tabular-nums"
            >
              {maneuver.distance}
            </span>
            <span className="text-(color:--chatcn-fg-muted) mt-[0.15em] truncate leading-[1.25] text-(length:--cd-t3)">
              {maneuver.road}
            </span>
          </span>
        </div>
      ) : null}
      {eta ? (
        <p
          data-slot="car-map-eta"
          className={cn(
            panel,
            "bottom-(--cd-in) flex items-baseline gap-[0.5em] px-[0.7em] py-[0.5em] leading-[1.2] text-(length:--cd-t2)",
          )}
        >
          <span dir="auto" className="font-semibold tabular-nums">
            {eta.arrival}
          </span>
          <span dir="auto" className="text-(color:--chatcn-fg-muted) text-(length:--cd-t3) tabular-nums">
            {eta.duration}
            {compact ? null : <span aria-hidden="true"> · </span>}
            {compact ? null : eta.distance}
          </span>
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarGrid and CarTile
 * -----------------------------------------------------------------------------------------------*/

/** Two tiles: side by side on the wide screen, stacked on the portrait one. */
export function CarGrid({ className, style, ...props }: React.ComponentProps<"div">) {
  const { screen } = React.useContext(CarContext)
  return (
    <div
      data-slot="car-grid"
      className={cn("grid min-h-0 min-w-0 gap-(--cd-pad) p-(--cd-pad) ps-0", className)}
      style={{
        gridTemplateAreas: screen === "wide" ? '"main side"' : '"main" "side"',
        ...(screen === "wide"
          ? {
              gridTemplateColumns: "minmax(0,1.38fr) minmax(0,1fr)",
              gridTemplateRows: "minmax(0,1fr)",
            }
          : {
              gridTemplateRows: "minmax(0,1.25fr) minmax(0,1fr)",
              gridTemplateColumns: "minmax(0,1fr)",
            }),
        ...style,
      }}
      {...props}
    />
  )
}

export interface CarDockItem {
  id: string
  label: string
  icon: React.ReactNode
}

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
}

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      draw,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    const drawMode = draw === true ? "parent" : draw || undefined
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m6.88 9.31 10.76-4.59a1.25 1.25 0 0 1 1.64 1.64l-4.59 10.76a1.25 1.25 0 0 1-2.36-.18l-.9-3.48a1.25 1.25 0 0 0-.89-.89l-3.48-.9a1.25 1.25 0 0 1-.18-2.36"}],
]

const NavigationIcon: Icon = /* @__PURE__ */ createIcon("navigation", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M15 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0"}],
  ["path", {"d":"M9 18V6.27a1.5 1.5 0 0 1 1.25-1.48l9-1.5A1.5 1.5 0 0 1 21 4.77V16"}],
]

const MusicIcon: Icon = /* @__PURE__ */ createIcon("music", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M19 21A16 16 0 0 1 3 5a2 2 0 0 1 2-2h2.33a1.5 1.5 0 0 1 1.45 1.14L9.5 7a1.5 1.5 0 0 1-.6 1.59L7.25 9.75a12.67 12.67 0 0 0 7 7l1.16-1.65a1.5 1.5 0 0 1 1.59-.6l2.86.72A1.5 1.5 0 0 1 21 16.67V19a2 2 0 0 1-2 2"}],
]

const PhoneIcon: Icon = /* @__PURE__ */ createIcon("phone", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"M4.21 16a9 9 0 1 1 3.29 3.29l-2.6.9a1 1 0 0 1-1.31-1.15z"}],
]

const MessageCircleIcon: Icon = /* @__PURE__ */ createIcon("message-circle", iconNode4)

const iconNode5: IconNode = [
  ["path", {"d":"M2.75 10.5v3"}],
  ["path", {"d":"M6.45 7v10"}],
  ["path", {"d":"M10.15 3.5v17"}],
  ["path", {"d":"M13.85 8.5v7"}],
  ["path", {"d":"M17.55 5.5v13"}],
  ["path", {"d":"M21.25 10.5v3"}],
]

const AudioLinesIcon: Icon = /* @__PURE__ */ createIcon("audio-lines", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * CarDock
 * -----------------------------------------------------------------------------------------------*/

const DOCK_ITEMS: CarDockItem[] = [
  { id: "navigation", label: "Navigation", icon: <NavigationIcon /> },
  { id: "music", label: "Music", icon: <MusicIcon /> },
  { id: "phone", label: "Phone", icon: <PhoneIcon /> },
  { id: "messages", label: "Messages", icon: <MessageCircleIcon /> },
  { id: "assistant", label: "Assistant", icon: <AudioLinesIcon /> },
]

export interface CarDockProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  /** Default: navigation, music, phone, messages and the assistant. */
  items?: CarDockItem[]
  /** Id or ids shown as on: the app in view, the assistant while it listens. */
  active?: string | string[]
  onSelect?: (id: string) => void
  /** Clock under the apps, such as `6:12`. */
  time?: string
  /** Outside temperature, such as `48 °F`. */
  temperature?: string
}

const hoverKey = "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--cd-key-on)]"

/** The rail of round app buttons on the driver's side, with the clock and the outside temperature. */
export function CarDock({
  items = DOCK_ITEMS,
  active,
  onSelect,
  time,
  temperature,
  className,
  ...props
}: CarDockProps) {
  const on = new Set(Array.isArray(active) ? active : active ? [active] : [])
  return (
    <nav
      aria-label="Apps"
      data-slot="car-dock"
      className={cn(
        "flex w-(--cd-dock) shrink-0 flex-col items-center gap-(--cd-gap) py-(--cd-pad)",
        className,
      )}
      {...props}
    >
      {items.map((item) => {
        const pressed = on.has(item.id)
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={pressed}
            data-slot="car-dock-item"
            data-active={pressed ? "" : undefined}
            onClick={() => onSelect?.(item.id)}
            className={cn(
              "grid size-(--cd-btn) shrink-0 place-items-center rounded-full [&_svg]:size-(--cd-icon) [&_svg]:[stroke-width:1.75]",
              pressed
                ? "text-(color:--chatcn-fg) bg-[var(--cd-key-on)]"
                : cn("text-(color:--chatcn-fg-muted) bg-[var(--cd-key)]", hoverKey),
              "forced-colors:border",
              press,
              carFocus,
            )}
          >
            {item.icon}
          </button>
        )
      })}
      {time || temperature ? (
        <p data-slot="car-dock-status" className="mt-auto flex flex-col items-center text-center">
          {time ? (
            <time
              dir="auto"
              className="leading-[1.15] font-medium tracking-[-0.01em] text-(length:--cd-t2) tabular-nums"
            >
              {time}
            </time>
          ) : null}
          {temperature ? (
            <span
              dir="auto"
              className="text-(color:--chatcn-fg-subtle) mt-0.5 leading-[1.2] text-(length:--cd-t3) tabular-nums"
            >
              {temperature}
            </span>
          ) : null}
        </p>
      ) : null}
    </nav>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** The true size children lay out at, in CSS px. */
interface FrameViewportSize {
  width: number
  height: number
}

type FrameBezel = "none" | "hairline" | "thin"

/** Insets from the screen edges, in viewport px, read by children as `--chatcn-safe-*`. */
interface FrameSafeArea {
  top?: number
  right?: number
  bottom?: number
  left?: number
}

interface FrameLiteProps {
  /** The true size children lay out at. */
  viewport?: FrameViewportSize
  /** Rendered width. A number is px and may scale above 1; anything else caps at the viewport. Default `"100%"`. */
  width?: number | string
  /** `hairline` (default): a 1 px border ring. `thin`: a 10 px dark bezel. `none`: the bare screen. */
  bezel?: FrameBezel
  /** Screen corner radius in viewport px. */
  radius?: number
  /** Class names for the screen, the box that holds the children at the viewport size. */
  screenClassName?: string
  safe?: FrameSafeArea
}

export interface CarDisplayProps
  extends Omit<FrameLiteProps, "bezel">,
    Omit<React.ComponentProps<"div">, "children"> {
  /** `wide` (default): 1920 by 720, the long dashboard screen. `portrait`: 1200 by 1600. */
  screen?: CarScreen
  /** Adds the top of a steering wheel rim in the foreground on the driver's side. */
  context?: boolean
  children?: React.ReactNode
}

/* -------------------------------------------------------------------------------------------------
 * Geometry and context
 * -----------------------------------------------------------------------------------------------*/

const VIEWPORTS: Record<CarScreen, { width: number; height: number }> = {
  wide: { width: 1920, height: 720 },
  portrait: { width: 1200, height: 1600 },
}

/** The thin bezel of `FrameLite`, in viewport px. */
const BEZEL = 10

/* -------------------------------------------------------------------------------------------------
 * The dash and the wheel
 * -----------------------------------------------------------------------------------------------*/

/** Scene layout in viewport px: the screen with its bezel, the dash margins and the band. */
function sceneOf(viewport: { width: number; height: number }) {
  const sw = viewport.width + BEZEL * 2
  const sh = viewport.height + BEZEL * 2
  const side = Math.round(Math.min(sw, sh) * 0.16)
  const below = Math.round(Math.min(sw, sh) * 0.11)
  return {
    sw,
    sh,
    side,
    below,
    w: sw + side * 2,
    h: sh + below,
    top: Math.round(sh * (sw > sh ? 0.56 : 0.74)),
  }
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/* -------------------------------------------------------------------------------------------------
 * useFitScale
 * -----------------------------------------------------------------------------------------------*/

/**
 * The factor that fits something drawn `viewportWidth` px wide into the box `ref` points at:
 * box width / `viewportWidth`. Measured before the first paint and kept in step by a
 * ResizeObserver whose update is flushed in the same frame, so a resize never shows one frame at
 * the old scale. Layout sizes are used, so transforms on ancestors never feed back. Returns 0
 * until the box has been measured.
 */
export function useFitScale(ref: React.RefObject<HTMLElement | null>, viewportWidth: number) {
  const [scale, setScale] = React.useState(0)
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || viewportWidth <= 0) return
    const apply = (w: number, sync: boolean) => {
      if (!w) return
      const next = Math.round((w / viewportWidth) * 10000) / 10000
      const update = () => setScale((prev) => (prev === next ? prev : next))
      if (sync) flushSync(update)
      else update()
    }
    // The observer's first report arrives after layout and before paint, with the fractional
    // width; offsetWidth (whole px) is only the fallback where there is no observer.
    if (typeof ResizeObserver === "undefined") {
      apply(el.offsetWidth, false)
      return
    }
    const ro = new ResizeObserver(([entry]) =>
      apply(entry?.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth, true),
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, viewportWidth])
  return scale
}

/* -------------------------------------------------------------------------------------------------
 * CarDisplay
 * -----------------------------------------------------------------------------------------------*/

const NIGHT_OPT_OUT = /(^|\s)(light|dark)(\s|$)/

const DEFAULT_VIEWPORT: FrameViewportSize = { width: 1280, height: 800 }

/* -------------------------------------------------------------------------------------------------
 * FrameLite
 * -----------------------------------------------------------------------------------------------*/

interface FrameLiteRootProps extends FrameLiteProps, Omit<React.ComponentProps<"div">, "children"> {
  /** `data-slot` of the root. Default `frame-lite`. */
  slot?: string
  /** Rendered over the screen at the viewport size, outside `screenClassName`: status bars, badges. */
  overlay?: React.ReactNode
  children?: React.ReactNode
}

/** The thin bezel, in viewport px. */
const BEZEL_THIN = 10

function bezelSize(bezel: FrameBezel) {
  return bezel === "thin" ? BEZEL_THIN : 0
}

/* -------------------------------------------------------------------------------------------------
 * FrameViewport
 * -----------------------------------------------------------------------------------------------*/

interface FrameViewportProps {
  viewport: FrameViewportSize
  /** From `useFitScale`. 0 hides the children until the first measure. */
  scale: number
  safe?: FrameSafeArea
  /** Corner radius in viewport px. The clip is drawn unscaled, so corners stay crisp. */
  radius?: number
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
}

/**
 * Children laid out in a box of exactly `viewport.width` by `viewport.height`, scaled from the
 * top left into an outer box `viewport.height * scale` tall, so the page flows around the real
 * rendered size. The outer box keeps its height from the aspect ratio before the first measure:
 * nothing below it moves when the scale arrives.
 */
function FrameViewport({
  viewport,
  scale,
  safe,
  radius = 0,
  className,
  style,
  children,
}: FrameViewportProps) {
  const { width, height } = viewport
  return React.createElement(
    "div",
    {
      "data-slot": "frame-viewport",
      style: {
        position: "relative",
        width: "100%",
        aspectRatio: `${width} / ${height}`,
        overflow: "hidden",
        borderRadius: radius * scale,
        isolation: "isolate",
      },
    },
    React.createElement(
      "div",
      {
        "data-slot": "frame-screen",
        className,
        style: {
          ...style,
          position: "absolute",
          left: 0,
          top: 0,
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          visibility: scale > 0 ? undefined : "hidden",
          // Only the given sides are set, so a frame nested in another reads the outer insets.
          ...(safe
            ? {
                "--chatcn-safe-top": `${safe.top ?? 0}px`,
                "--chatcn-safe-right": `${safe.right ?? 0}px`,
                "--chatcn-safe-bottom": `${safe.bottom ?? 0}px`,
                "--chatcn-safe-left": `${safe.left ?? 0}px`,
              }
            : null),
        } as React.CSSProperties,
      },
      children,
    ),
  )
}

/**
 * The free frame shell: a measured root, an optional bezel and the scaled screen. Hairlines and
 * the bezel ring are drawn on the unscaled root, so they stay one whole device pixel at any
 * scale. `--chatcn-frame-k` on the root holds the scale for children that need it.
 */
function FrameLite({
  viewport = DEFAULT_VIEWPORT,
  width = "100%",
  bezel = "hairline",
  radius = 0,
  screenClassName,
  safe,
  slot = "frame-lite",
  overlay,
  className,
  style,
  children,
  ref,
  ...props
}: FrameLiteRootProps) {
  const inner = React.useRef<HTMLDivElement | null>(null)
  const b = bezelSize(bezel)
  const total = { width: viewport.width + b * 2, height: viewport.height + b * 2 }
  const scale = useFitScale(inner, total.width)
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      inner.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const bezelStyle: React.CSSProperties =
    bezel === "thin"
      ? {
          padding: b * scale,
          borderRadius: (radius + b) * scale,
          // The 12% white ring and the dark bezel are hardware details, the same in both themes.
          // design-lint-ignore-next-line hardware edge ring from the frames spec, theme independent
          boxShadow: "inset 0 0 0 1px oklch(1 0 0 / 0.12)",
        }
      : bezel === "hairline"
        ? { borderRadius: radius * scale, boxShadow: "0 0 0 1px var(--chatcn-border)" }
        : { borderRadius: radius * scale }

  return React.createElement(
    "div",
    {
      ref: setRef,
      "data-slot": slot,
      "data-bezel": bezel,
      className: [
        "relative min-w-0 shrink-0",
        // Shadows and fills drop out in forced colors: an outline keeps the frame's edge.
        bezel === "none"
          ? ""
          : "forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]",
        bezel === "thin"
          ? // design-lint-ignore-next-line the dark bezel is hardware: near black in both themes
            "bg-[color-mix(in_oklab,var(--chatcn-fg)_92%,transparent)] dark:bg-[oklch(0_0_0/0.92)]"
          : "",
        className ?? "",
      ]
        .join(" ")
        .trim(),
      style: {
        width,
        maxWidth: typeof width === "number" ? "100%" : `min(100%, ${total.width}px)`,
        aspectRatio: `${total.width} / ${total.height}`,
        // The bezel padding sits inside the measured width, whatever the page's box sizing.
        boxSizing: "border-box",
        ...bezelStyle,
        "--chatcn-frame-k": scale,
        ...style,
      } as React.CSSProperties,
      ...props,
    },
    React.createElement(
      FrameViewport,
      { viewport, scale, safe, radius, className: screenClassName },
      children,
      overlay,
    ),
  )
}

/**
 * Screen colours. Night (the default) is the kit's dark canvas with tiles one step up; day is a
 * faint gray screen with white tiles. The route is the theme's blue: a route in progress is the
 * one coloured thing a car screen shows.
 */
const SCREEN_VARS = cn(
  "[--cd-screen:color-mix(in_oklab,var(--chatcn-fg)_4%,var(--chatcn-bg))] dark:[--cd-screen:var(--chatcn-bg)]",
  "[--cd-tile:var(--chatcn-bg)] dark:[--cd-tile:color-mix(in_oklab,var(--chatcn-bg),var(--chatcn-fg)_6%)]",
  "[--cd-edge:color-mix(in_oklab,var(--chatcn-fg)_9%,transparent)] dark:[--cd-edge:color-mix(in_oklab,var(--chatcn-fg)_7%,transparent)]",
  "[--cd-key:color-mix(in_oklab,var(--chatcn-fg)_6%,var(--cd-screen))] dark:[--cd-key:color-mix(in_oklab,var(--chatcn-fg)_9%,var(--cd-screen))]",
  "[--cd-key-on:color-mix(in_oklab,var(--chatcn-fg)_14%,var(--cd-screen))] dark:[--cd-key-on:color-mix(in_oklab,var(--chatcn-fg)_22%,var(--cd-screen))]",
  "[--cd-key-tile:color-mix(in_oklab,var(--chatcn-fg)_6%,var(--cd-tile))] dark:[--cd-key-tile:color-mix(in_oklab,var(--chatcn-fg)_10%,var(--cd-tile))]",
  "[--cd-key-tile-on:color-mix(in_oklab,var(--chatcn-fg)_11%,var(--cd-tile))] dark:[--cd-key-tile-on:color-mix(in_oklab,var(--chatcn-fg)_16%,var(--cd-tile))]",
  "[--cd-raise:var(--chatcn-bg)] dark:[--cd-raise:color-mix(in_oklab,var(--chatcn-bg),var(--chatcn-fg)_13%)]",
  "[--cd-map:color-mix(in_oklab,var(--chatcn-fg)_3%,var(--chatcn-bg))] dark:[--cd-map:color-mix(in_oklab,var(--chatcn-bg),var(--chatcn-fg)_5%)]",
  "[--cd-route:var(--chatcn-blue)]",
)

/**
 * Car sizes, in viewport px. Touch targets are 76 px or more on the full screen: a driver hits
 * them at arm's length, at a glance, on a moving road. The compact set is for small embeds, where
 * the same screen is drawn with fewer details at a larger relative size so it stays readable.
 */
const DENSITY = {
  full: cn(
    "[--cd-btn:76px] [--cd-dock:132px] [--cd-gap:12px] [--cd-icon:32px] [--cd-pad:16px]",
    "[--cd-in:16px] [--cd-ir:8px] [--cd-r:24px] [--cd-tp:28px]",
    "[--cd-t1:44px] [--cd-t2:28px] [--cd-t3:21px]",
    "[--cd-act:76px] [--cd-bar:96px] [--cd-orb-in:26px] [--cd-ring:4px] [--cd-stop:64px]",
  ),
  compact: cn(
    "[--cd-btn:44px] [--cd-dock:88px] [--cd-gap:6px] [--cd-icon:22px] [--cd-pad:12px]",
    "[--cd-in:10px] [--cd-ir:6px] [--cd-r:16px] [--cd-tp:18px]",
    "[--cd-t1:32px] [--cd-t2:24px] [--cd-t3:19px]",
    "[--cd-act:52px] [--cd-bar:68px] [--cd-orb-in:16px] [--cd-ring:3px] [--cd-stop:48px]",
  ),
}

/** The frames spec's reflection: 40 units of 8% light fading down, its sides faded too. */
const REFLECTION =
  // design-lint-ignore-next-line a functional fade, the screen's light on the dash, from the frames spec
  "pointer-events-none mx-auto bg-linear-to-b from-[color-mix(in_oklab,var(--chatcn-on-media)_8%,transparent)] to-transparent [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] forced-colors:hidden"

// design-lint-ignore-next-line the rim is hardware: 70% black in both themes, from the frames spec
const RIM = "oklch(0 0 0 / 0.7)"

/**
 * The top of a steering wheel rim, seen from the driver's seat: a thick ellipse rising from the
 * lower corner, out of focus (8 px), at 70% black. It never reaches the dock or the voice orb
 * and covers under 9% of the screen.
 */
function WheelArc({ scene }: { scene: ReturnType<typeof sceneOf> }) {
  const id = React.useId().replace(/:/g, "")
  const { sw, sh, side, w, h } = scene
  const rx = sw * (sw > sh ? 0.3 : 0.42)
  const ry = rx * 0.86
  const cx = side + sw * (sw > sh ? 0.27 : 0.36)
  const top = sh - (sw > sh ? 52 : 70)
  const cy = top + ry
  const t = Math.round(Math.min(sw, sh) * 0.096)
  return (
    <svg
      aria-hidden="true"
      data-slot="car-display-wheel"
      viewBox={`0 0 ${w} ${h}`}
      className="pointer-events-none absolute inset-0 size-full forced-colors:hidden"
    >
      <defs>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={RIM} strokeWidth={t} />
        {/* The light catching the top of the rim, so it reads as round. */}
        <ellipse
          cx={cx}
          cy={cy + t * 0.18}
          rx={rx - t * 0.18}
          ry={ry - t * 0.18}
          fill="none"
          stroke="var(--chatcn-on-media)"
          strokeOpacity={0.07}
          strokeWidth={t * 0.22}
        />
      </g>
    </svg>
  )
}

/**
 * A car's centre screen standing in a flat dash. Children lay out at the true viewport and scale
 * to fit: put a `CarDock` first, then tiles in a `CarGrid` and a `CarVoiceBar`, which floats over
 * the tiles. The screen wears the night look (the `dark` class) unless `screenClassName` names
 * `light` or `dark`. In right to left layouts the dock and the wheel move to the other side.
 */
export function CarDisplay({
  screen = "wide",
  viewport: viewportProp,
  width = "100%",
  radius: radiusProp,
  screenClassName,
  safe,
  context = false,
  className,
  style,
  children,
  ref,
  ...props
}: CarDisplayProps) {
  const viewport = viewportProp ?? VIEWPORTS[screen]
  const compact = screen === "wide" ? viewport.width < 1280 : viewport.width < 960
  const reduced = useChatcnPrefersReducedMotion()
  const root = React.useRef<HTMLDivElement | null>(null)
  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const scene = sceneOf(viewport)
  const k = useFitScale(root, scene.w)
  const radius = radiusProp ?? (compact ? 28 : 40)
  const night = !NIGHT_OPT_OUT.test(screenClassName ?? "")
  const ctx = React.useMemo(() => ({ screen, compact, reduced }), [screen, compact, reduced])
  const pct = (n: number, of: number) => `${(n / of) * 100}%`

  return (
    <div
      ref={setRoot}
      data-slot="car-display"
      data-screen={screen}
      data-density={compact ? "compact" : "full"}
      data-context={context ? "" : undefined}
      className={cn("relative isolate min-w-0 shrink-0 overflow-hidden", className)}
      style={{
        width,
        maxWidth: typeof width === "number" ? "100%" : `min(100%, ${scene.w}px)`,
        aspectRatio: `${scene.w} / ${scene.h}`,
        borderEndStartRadius: 24 * k,
        borderEndEndRadius: 24 * k,
        ...style,
      }}
      {...props}
    >
      <div
        aria-hidden="true"
        data-slot="car-display-dash"
        className={cn(
          "absolute inset-x-0 bottom-0 forced-colors:border",
          "bg-[color-mix(in_oklab,var(--chatcn-fg)_94%,var(--chatcn-bg))] dark:bg-[color-mix(in_oklab,var(--chatcn-bg)_92%,var(--chatcn-fg))]",
          "shadow-[inset_0_1px_0_color-mix(in_oklab,var(--chatcn-on-media)_10%,transparent)]",
        )}
        style={{ top: pct(scene.top, scene.h), borderRadius: 24 * k }}
      />
      <div
        className="absolute top-0"
        style={{ insetInlineStart: pct(scene.side, scene.w), width: pct(scene.sw, scene.w) }}
      >
        <CarContext.Provider value={ctx}>
          <FrameLite
            slot="car-display-screen"
            viewport={viewport}
            bezel="thin"
            radius={radius}
            safe={safe}
            screenClassName={cn(
              "text-(color:--chatcn-fg) grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] bg-[var(--cd-screen)]",
              "[&>*]:col-start-2 [&>*]:row-start-1 [&>[data-slot=car-dock]]:col-start-1",
              night && "dark",
              SCREEN_VARS,
              compact ? DENSITY.compact : DENSITY.full,
              screenClassName,
            )}
          >
            {children}
          </FrameLite>
        </CarContext.Provider>
        {/* The screen's lower edge, barely caught on the dash below it. */}
        <div
          aria-hidden="true"
          data-slot="car-display-reflection"
          className={REFLECTION}
          style={{ width: pct(scene.sw - radius * 2, scene.sw), height: 40 * k }}
        />
      </div>
      {context ? (
        <div className="pointer-events-none absolute inset-0 rtl:-scale-x-100">
          <WheelArc scene={scene} />
        </div>
      ) : null}
    </div>
  )
}

export interface CarActionProps extends React.ComponentProps<"button"> {
  variant?: "primary" | "secondary"
  icon?: React.ReactNode
}

/** A big touch button for tiles, 76 px tall on the full screen. */
export function CarAction({ variant = "secondary", icon, className, children, ...props }: CarActionProps) {
  return (
    <button
      type="button"
      data-slot="car-action"
      data-variant={variant}
      className={cn(
        "inline-flex h-(--cd-act) shrink-0 items-center justify-center gap-[0.4em] rounded-full px-[1.15em] leading-none font-medium whitespace-nowrap text-(length:--cd-t2)",
        "[&_svg]:size-[1.05em] [&_svg]:shrink-0 [&_svg]:[stroke-width:1.75]",
        icon ? "ps-[0.95em]" : null,
        variant === "primary"
          ? "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg)"
          : cn(
              "text-(color:--chatcn-fg) bg-[var(--cd-key-tile)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--cd-key-tile-on)]",
            ),
        "forced-colors:border",
        press,
        carFocus,
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}

export default CarDisplay
