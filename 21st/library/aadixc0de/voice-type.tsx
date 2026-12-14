"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-voice-type")) {
  const style = document.createElement("style")
  style.id = "chatcn-voice-type"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Weight
 *
 * Loudness prints as weight: `min + (max - min) * loudness`. The word being said follows the live
 * level, and when it ends it keeps the mean of the loudest half of what was heard, so a stressed
 * syllable carries the word and a quiet tail does not wash it out.
 * -----------------------------------------------------------------------------------------------*/

const RANGE: readonly [number, number] = [300, 800]

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0)

/** The weight a loudness prints at. */
export function voiceTypeWeight(loudness: number, range: readonly [number, number] = RANGE) {
  return Math.round(range[0] + (range[1] - range[0]) * clamp01(loudness))
}

const STEPS = [400, 500, 600, 700] as const

/** The fallback step for a loudness, for fonts without a weight axis. */
export function voiceTypeStep(loudness: number): number {
  return STEPS[Math.min(STEPS.length - 1, Math.floor(clamp01(loudness) * STEPS.length))] as number
}

/** A finished word's loudness: the mean of the loudest half of its samples. */
export function voiceTypeFreeze(samples: readonly number[]) {
  if (samples.length === 0) return 0
  const sorted = [...samples].sort((a, b) => b - a)
  const top = sorted.slice(0, Math.ceil(sorted.length / 2))
  return clamp01(top.reduce((sum, n) => sum + n, 0) / top.length)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface VoiceTypeWord {
  text: string
  /** How loudly the word was said, 0 to 1. Left out, the word keeps what was heard while live. */
  loudness?: number
  /** Recognizer confidence, 0 to 1. Below 0.6 the word is marked as uncertain. */
  confidence?: number
}

/* -------------------------------------------------------------------------------------------------
 * Level and band sources
 *
 * Voice components take audio levels as plain values or as getters. A number re-renders the
 * component on every change, which is fine at 20 updates a second. A getter is read once per
 * animation frame and never re-renders anything, which is what a 60 fps meter wants.
 * -----------------------------------------------------------------------------------------------*/

/** A level from 0 to 1, or a function that returns the current one. */
export type ChatcnLevel = number | (() => number)

export interface VoiceTypeProps extends Omit<React.ComponentProps<"p">, "children"> {
  /** Finished words, each with the loudness it was said at (0 to 1). */
  words: readonly VoiceTypeWord[]
  /** The word being spoken now, if any. Its weight follows `level`. */
  current?: string
  /** The speaker's level, 0 to 1, or a getter read every frame without re-rendering. */
  level?: ChatcnLevel
  /** Weight range. Default [300, 800]. */
  range?: readonly [number, number]
  /** Drive the current word with a built-in speech rhythm when no `level` is passed. */
  simulate?: boolean
  /**
   * The turn or session has ended: every word is final. A word still in `current` prints, and
   * uncertain marks clear, as the recognizer's final pass has settled them.
   */
  done?: boolean
  /**
   * `auto` uses the font's weight axis when it has one and falls back to the steps 400, 500, 600
   * and 700 when it has none. `variable` and `steps` skip the check. Default `auto`.
   */
  axis?: "auto" | "variable" | "steps"
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Reduced motion
 * -----------------------------------------------------------------------------------------------*/

const REDUCED = "(prefers-reduced-motion: reduce)"

/** True when the user asked for reduced motion. Updates live when the setting changes. */
export function useChatcnPrefersReducedMotion() {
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

const unquote = (family: string) => family.trim().replace(/^["']|["']$/g, "")

/**
 * The weight axis of the element's font, read from the faces the page declared. Undefined when the
 * first family has no variable face (a static font, or a system font the page cannot see).
 */
function weightAxis(el: Element): readonly [number, number] | undefined {
  if (typeof document === "undefined" || !document.fonts) return undefined
  const family = unquote(getComputedStyle(el).fontFamily.split(",")[0] ?? "")
  let axis: [number, number] | undefined
  document.fonts.forEach((face) => {
    if (unquote(face.family) !== family) return
    const [lo, hi] = face.weight.split(/\s+/).map(Number)
    if (lo === undefined || hi === undefined || !(hi > lo)) return
    axis = axis ? [Math.min(axis[0], lo), Math.max(axis[1], hi)] : [lo, hi]
  })
  return axis
}

/** Weight for words that were never heard and carry no loudness, and for the live word when it holds still. */
const REGULAR = 400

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

export interface ChatcnSpeechLevel {
  /** Current smoothed level from 0 to 1. Call it every frame. */
  getLevel: () => number
  /** `count` band levels from 0 to 1, lowest first, with two moving formant humps. */
  getBands: (count: number) => Float32Array
  setSpeaking: (speaking: boolean) => void
  isSpeaking: () => boolean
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

const clamp012 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0)

/** Reads a level source. Undefined reads as silence. */
export function readLevel(level: ChatcnLevel | undefined): number {
  if (level === undefined) return 0
  return clamp012(typeof level === "function" ? level() : level)
}

/** Moves `current` toward `target` with an exponential approach: critically damped, no bounce. */
export function approach(current: number, target: number, rate: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

const UNCERTAIN = 0.6

/* -------------------------------------------------------------------------------------------------
 * Word
 *
 * Each word is an inline grid with two stacked cells: generated content sets the width, and the
 * visible text sits on top at the start edge. While a word is live the width copy is at the heaviest weight,
 * so it can swell freely. Once it is printed its weight never changes again, so the copy drops to
 * that weight: printed words keep their natural spacing. The only word that moves is the next one,
 * and it is just arriving. Lines break once and never move. The width copy is CSS content, so it
 * is never read, selected or found.
 * -----------------------------------------------------------------------------------------------*/

const wordClass = cn(
  "inline-grid max-w-full align-baseline",
  "after:invisible after:content-[attr(data-text)] after:select-none after:[grid-area:1/1]",
  "after:[font-weight:var(--r)]",
)

const variableClass = cn(
  "after:[font-variation-settings:'wght'_var(--r)]",
  "*:[font-variation-settings:'wght'_var(--w)] contrast-more:*:[font-variation-settings:'wght'_max(400,var(--w))]",
)

function Word({
  word,
  state,
  final,
  variable,
  settle,
  weight,
  reserve,
  ref,
}: {
  word: VoiceTypeWord
  state: "live" | "said"
  final?: boolean
  variable: boolean
  settle: boolean
  weight: number
  reserve: number
  ref?: React.Ref<HTMLSpanElement>
}) {
  const uncertain = !final && word.confidence !== undefined && word.confidence < UNCERTAIN
  return (
    <span
      ref={ref}
      // Each word sets its own direction, so a word's punctuation stays with it in any paragraph.
      dir="auto"
      data-slot="voice-type-word"
      data-state={state}
      data-uncertain={uncertain ? "" : undefined}
      data-text={word.text}
      style={{ "--w": weight, "--r": reserve } as React.CSSProperties}
      className={cn(wordClass, variable && variableClass)}
    >
      <span
        className={cn(
          "justify-self-start [font-weight:var(--w)] [grid-area:1/1]",
          "contrast-more:[font-weight:max(400,var(--w))]",
          settle &&
            "ease-(--chatcn-ease-out) transition-[font-weight,font-variation-settings] duration-200 motion-reduce:transition-none",
          uncertain && "opacity-70 contrast-more:opacity-100",
        )}
      >
        {uncertain ? (
          // A 1 px dotted rule with 3 px gaps, at half the text colour. Not blur, not colour.
          <span
            data-slot="voice-type-uncertain"
            className={cn(
              "voice-type-uncertain bg-[length:4px_1px] bg-bottom bg-repeat-x",
              // design-lint-ignore-next-line gradient: a dotted underline pattern, not a surface
              "bg-[linear-gradient(to_right,color-mix(in_oklab,currentColor_50%,transparent)_1px,transparent_1px)]",
              "forced-colors:underline forced-colors:decoration-dotted",
            )}
          >
            {word.text}
          </span>
        ) : (
          word.text
        )}
      </span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * VoiceType
 * -----------------------------------------------------------------------------------------------*/

/**
 * A live transcript whose letter weight follows how loudly each word was said. The word being
 * spoken swells and thins with the level; finished words keep their weight, so the paragraph
 * carries the speaker's emphasis. Width is reserved at the heaviest weight, so nothing reflows.
 */
export function VoiceType({
  words: given,
  current,
  done = false,
  level,
  range = RANGE,
  simulate = false,
  axis = "auto",
  reducedMotion,
  className,
  style,
  ref,
  ...props
}: VoiceTypeProps) {
  // Once done, a word still being said is printed with the rest.
  const ending = done && current !== undefined && current !== ""
  const words = React.useMemo(
    () => (ending ? [...given, { text: current }] : given),
    [ending, given, current],
  )
  const rootRef = React.useRef<HTMLParagraphElement>(null)
  const liveRef = React.useRef<HTMLSpanElement>(null)
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reduced = reducedMotion ?? prefersReduced

  // The font's axis, checked once on mount. Until then the axis is assumed, as most fonts are.
  const [face, setFace] = React.useState<readonly [number, number] | "none" | undefined>()
  React.useLayoutEffect(() => {
    if (axis !== "auto" || !rootRef.current) return
    setFace(weightAxis(rootRef.current) ?? "none")
  }, [axis])
  const variable = axis === "variable" || (axis === "auto" && face !== "none")
  const lo = Math.max(range[0], Array.isArray(face) ? face[0] : 0)
  const hi = Math.max(lo, Math.min(range[1], Array.isArray(face) ? face[1] : 1000))
  const span: [number, number] = [lo, hi]
  const max = variable ? hi : (STEPS[STEPS.length - 1] as number)
  const print = (loudness: number) =>
    variable ? voiceTypeWeight(loudness, span) : voiceTypeStep(loudness)
  const regular = variable ? Math.min(hi, Math.max(lo, REGULAR)) : REGULAR

  const [sim] = React.useState(() => (simulate ? createChatcnSpeechLevel({ seed: 5 }) : null))
  const live = !done && current !== undefined && current !== ""
  const moving = variable && !reduced
  const animate = live && moving

  const source: ChatcnLevel | undefined = level ?? (sim ? sim.getLevel : undefined)
  /** The live word's shown loudness, eased toward its target every frame. */
  const smooth = React.useRef(0)

  // What was heard while each word was live: its frozen loudness (the mean of the loudest half of
  // its samples) and the weight it showed as it ended, which it settles from.
  const liveIndex = words.length
  const samples = React.useRef<{ index: number; values: number[] }>({ index: -1, values: [] })
  const heard = React.useRef(new Map<number, { loudness?: number; end: number }>())
  const pinned = React.useRef(new Set<number>())
  const justSaid = React.useRef(-1)
  for (const key of heard.current.keys()) if (key >= words.length) heard.current.delete(key)
  for (const key of pinned.current) if (key >= words.length) pinned.current.delete(key)
  const last = samples.current
  if (last.index >= 0 && last.index < words.length && !heard.current.has(last.index)) {
    heard.current.set(last.index, {
      loudness: last.values.length > 0 ? voiceTypeFreeze(last.values) : undefined,
      end: moving ? voiceTypeWeight(smooth.current, span) : regular,
    })
    justSaid.current = last.index
  }

  // A new live word arrives at the level it is said at; after that only the frame loop writes it.
  const start = React.useRef({ index: -1, weight: 0 })
  if (live && start.current.index !== liveIndex) {
    smooth.current = readLevel(source)
    start.current = { index: liveIndex, weight: voiceTypeWeight(smooth.current, span) }
  }

  const weightOf = (i: number) => {
    const loudness = words[i]?.loudness ?? heard.current.get(i)?.loudness
    return loudness === undefined ? regular : print(loudness)
  }
  const reserveOf = (i: number) =>
    pinned.current.has(i) ? max : Math.max(weightOf(i), heard.current.get(i)?.end ?? 0)

  // A printed word's width copy drops from the heaviest weight to its own. If that would let it
  // fit at the end of the line above, it keeps the heavy copy: nothing ever changes line. Runs
  // before paint, so the narrower trial is never seen.
  const [, rerender] = React.useReducer((n: number) => n + 1, 0)
  React.useLayoutEffect(() => {
    const n = justSaid.current
    justSaid.current = -1
    const el = rootRef.current?.querySelectorAll<HTMLElement>("[data-slot=voice-type-word]")[n]
    if (n < 0 || !el) return
    const own = el.style.getPropertyValue("--r")
    const top = el.offsetTop
    el.style.setProperty("--r", String(max))
    const wide = el.offsetTop
    el.style.setProperty("--r", own)
    if (wide !== top) {
      pinned.current.add(n)
      rerender()
    }
  })

  // The live word: sample every frame, and follow the level when it is allowed to move.
  React.useEffect(() => {
    if (!live) {
      // A live word dropped without being printed forgets what was heard.
      if (samples.current.index >= liveIndex) samples.current = { index: -1, values: [] }
      return
    }
    sim?.setSpeaking(true)
    if (samples.current.index !== liveIndex) samples.current = { index: liveIndex, values: [] }
    let raf = 0
    let last = 0
    let visible = true
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < 1000 / 30 - 2) return
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 30
      last = now
      const value = readLevel(source)
      const heardSoFar = samples.current.values
      heardSoFar.push(value)
      if (!animate) return
      // The word swells with each syllable but never thins below what it has already earned (the
      // weight it will print at so far), so a stressed word holds through its quiet tail and
      // prints without a rebound. Fast attack, slower release: no flicker.
      const target = Math.max(value, voiceTypeFreeze(heardSoFar))
      const s = approach(smooth.current, target, target > smooth.current ? 22 : 9, dt)
      smooth.current = s
      liveRef.current?.style.setProperty("--w", String(voiceTypeWeight(s, [lo, hi])))
    }
    const run = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (visible && document.visibilityState === "visible") raf = requestAnimationFrame(tick)
    }
    const observer =
      typeof IntersectionObserver === "undefined" || !rootRef.current
        ? undefined
        : new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true
            run()
          })
    if (observer && rootRef.current) observer.observe(rootRef.current)
    document.addEventListener("visibilitychange", run)
    run()
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      document.removeEventListener("visibilitychange", run)
      sim?.setSpeaking(false)
    }
  }, [live, liveIndex, source, sim, animate, lo, hi])

  const setRef = React.useCallback(
    (node: HTMLParagraphElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  return (
    <p
      ref={setRef}
      // Speech is content: the paragraph takes the direction of what was said. Pass `dir` to fix it.
      dir="auto"
      data-slot="voice-type"
      data-axis={variable ? "variable" : "steps"}
      data-state={live ? "live" : done ? "done" : "idle"}
      // Plain greedy wrapping, set inline so a global `p { text-wrap: pretty }` cannot win: pretty
      // and balance rewrap earlier lines as words arrive, greedy never does.
      style={{ textWrapStyle: "auto", ...style } as React.CSSProperties}
      className={cn(
        "text-(color:--chatcn-fg) font-normal [overflow-wrap:anywhere] [hyphens:none]",
        className,
      )}
      {...props}
    >
      {words.map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 ? " " : null}
          <Word
            word={word}
            state="said"
            final={done}
            variable={variable}
            settle={!reduced}
            weight={weightOf(i)}
            reserve={reserveOf(i)}
          />
        </React.Fragment>
      ))}
      {live ? (
        <React.Fragment key={words.length}>
          {words.length > 0 ? " " : null}
          <Word
            ref={liveRef}
            word={{ text: current }}
            state="live"
            variable={variable}
            settle={false}
            weight={animate ? start.current.weight : regular}
            reserve={max}
          />
        </React.Fragment>
      ) : null}
    </p>
  )
}

export default VoiceType
