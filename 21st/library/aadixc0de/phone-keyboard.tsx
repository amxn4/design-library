"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-alpha-400:oklch(0 0 0 / 0.1);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-drawer:cubic-bezier(0.32, 0.72, 0, 1);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-500:oklch(0.860 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-on-media:oklch(1 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-2xl:24px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-radius-xl:16px;--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(0 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-alpha-400:oklch(1 0 0 / 0.11);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-500:oklch(0.340 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-on-media:oklch(1 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-border:0 0 0 1px oklch(1 0 0 / 0.08);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-shimmer{color: transparent; background-image: linear-gradient(90deg, var(--chatcn-fg-subtle) 0%, var(--chatcn-fg-subtle) 40%, var(--chatcn-fg) 50%, var(--chatcn-fg-subtle) 60%, var(--chatcn-fg-subtle) 100%); background-size: 250% 100%; background-clip: text; -webkit-background-clip: text; animation: chatcn-shimmer 1.6s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }@media (prefers-reduced-motion: reduce){.chatcn-shimmer{animation:none;color:var(--chatcn-fg-subtle);background-image:none}}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-phone-keyboard")) {
  const style = document.createElement("style")
  style.id = "chatcn-phone-keyboard"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type PhoneSuggestions = [string, string, string]

export type KeyboardScriptEvent =
  /** Types `text` at `wpm` words a minute (default 70), each key varied by 25%. */
  | { type: "type"; text: string; wpm?: number }
  | { type: "suggest"; words: PhoneSuggestions }
  /** Taps a suggestion: it replaces the word being typed and adds a space. */
  | { type: "pick"; index: 0 | 1 | 2 }
  /** Opens the rewrite row if needed, taps `tone`, and the preview of `result` rises. */
  | { type: "rewrite"; tone: string; result: string }
  /** Taps Replace: the text becomes the preview and the strip goes back to suggestions. */
  | { type: "replace" }
  | { type: "voice"; on: boolean }
  | { type: "wait"; ms: number }

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type PhoneKeyboardMode = "suggest" | "rewrite" | "voice"

/* -------------------------------------------------------------------------------------------------
 * useKeyboardScript
 * -----------------------------------------------------------------------------------------------*/

export interface KeyboardScriptState {
  value: string
  pressed: string | null
  mode: PhoneKeyboardMode
  preview: string | null
  tone: string | null
  suggestions: PhoneSuggestions | null
}

const START: KeyboardScriptState = {
  value: "",
  pressed: null,
  mode: "suggest",
  preview: null,
  tone: null,
  suggestions: null,
}

/** A small seeded generator, so a script types with the same rhythm every run. */
function seeded(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

/* -------------------------------------------------------------------------------------------------
 * Text helpers
 * -----------------------------------------------------------------------------------------------*/

/** Shift turns on by itself at the start and at the start of a sentence. */
export function autoShift(value: string) {
  return value === "" || /(^|[.!?]) $/.test(value) || value.endsWith("\n")
}

/** How long a key is held down, in ms. */
const HOLD = 90

/**
 * Turns events into timed steps. Text lands when a key comes up, as on a phone; shift follows
 * the text, so the first letter of a sentence comes out capitalised.
 */
function compile(events: readonly KeyboardScriptEvent[]) {
  const steps: { wait: number; set: Partial<KeyboardScriptState> }[] = []
  const s = { ...START }
  let wait = 0
  const push = (set: Partial<KeyboardScriptState>, after = 0) => {
    steps.push({ wait: wait + after, set })
    Object.assign(s, set)
    wait = 0
  }
  const rand = seeded(events.length * 7919 + 17)
  for (const e of events) {
    if (e.type === "wait") wait += e.ms
    else if (e.type === "suggest") push({ suggestions: e.words })
    else if (e.type === "voice") push({ mode: e.on ? "voice" : "suggest" })
    else if (e.type === "pick") {
      const word = (s.suggestions?.[e.index] ?? "").replace(/^“|”$/g, "")
      push({ pressed: `suggestion:${e.index}` })
      push({ pressed: null, value: s.value.replace(/\S*$/, `${word} `) }, 110)
    } else if (e.type === "rewrite") {
      if (s.mode !== "rewrite") push({ mode: "rewrite", preview: null }, 0)
      push({ pressed: `tone:${e.tone}` }, s.mode === "rewrite" && steps.length ? 400 : 0)
      push({ pressed: null, tone: e.tone }, 110)
      // Under the 300 ms a pending state waits before it shows anything.
      push({ preview: e.result }, 280)
    } else if (e.type === "replace") {
      push({ pressed: "replace" })
      push(
        { pressed: null, value: s.preview ?? s.value, preview: null, tone: null, mode: "suggest" },
        120,
      )
    } else {
      const base = 60000 / ((e.wpm ?? 70) * 5)
      for (const ch of e.text) {
        const gap = base * (0.75 + rand() * 0.5) * (ch === " " ? 1.2 : 1)
        const c = /[a-z]/i.test(ch) ? `Key${ch.toUpperCase()}` : ch === " " ? "Space" : null
        const out = /[a-z]/i.test(ch) && autoShift(s.value) ? ch.toUpperCase() : ch
        const hold = Math.min(HOLD, gap - 40)
        if (c) {
          push({ pressed: c })
          push({ pressed: null, value: s.value + out }, hold)
          wait = gap - hold
        } else {
          push({ value: s.value + out }, gap)
        }
      }
    }
  }
  // A closing wait holds the last frame before a loop starts again.
  if (wait > 0) steps.push({ wait, set: {} })
  return steps
}

/* -------------------------------------------------------------------------------------------------
 * useFrameScript
 * -----------------------------------------------------------------------------------------------*/

interface FrameScriptStep<S> {
  /** ms after the previous step (or the start). */
  wait: number
  set: Partial<S>
}

interface FrameScriptOptions {
  loop?: boolean
  paused?: boolean
  /** ms between the last step and the restart. Default 1200. */
  loopGap?: number
}

/** True while `node` is on screen. Without IntersectionObserver it always is. */
function useOnScreen(node: Element | null) {
  const [on, setOn] = React.useState(true)
  React.useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([entry]) => setOn(entry?.isIntersecting ?? true))
    io.observe(node)
    return () => io.disconnect()
  }, [node])
  return on
}

function usePageVisible() {
  return React.useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange)
      return () => document.removeEventListener("visibilitychange", onChange)
    },
    () => document.visibilityState !== "hidden",
    () => true,
  )
}

/**
 * A timed story for a demo. Each step's `set` merges into the state `wait` ms after the previous
 * step. With `loop`, the state goes back to `initial` `loopGap` ms after the last step and the
 * story plays again. It holds its place (the time already waited is kept) while `paused`, while
 * the element given to `ref` is off screen and while the tab is hidden. Under reduced motion it
 * still runs: components cut their transitions, the story still plays.
 */
function useFrameScript<S extends object>(
  steps: readonly FrameScriptStep<S>[],
  initial: S,
  options: FrameScriptOptions = {},
) {
  const { loop = false, paused = false, loopGap = 1200 } = options
  const [pos, setPos] = React.useState({ step: 0, run: 0 })
  const [node, setNode] = React.useState<Element | null>(null)
  const onScreen = useOnScreen(node)
  const visible = usePageVisible()
  const active = !paused && onScreen && visible
  const left = React.useRef<number | null>(null)
  const stepsRef = React.useRef(steps)
  stepsRef.current = steps

  React.useEffect(() => {
    if (!active) return
    const list = stepsRef.current
    const total =
      pos.step < list.length ? (list[pos.step]?.wait ?? 0) : loop && list.length ? loopGap : null
    if (total === null) return
    const ms = Math.max(0, left.current ?? total)
    const started = Date.now()
    let fired = false
    const id = window.setTimeout(() => {
      fired = true
      left.current = null
      setPos((p) =>
        p.step < list.length ? { ...p, step: p.step + 1 } : { step: 0, run: p.run + 1 },
      )
    }, ms)
    return () => {
      window.clearTimeout(id)
      if (!fired) left.current = Math.max(0, ms - (Date.now() - started))
    }
  }, [active, pos, loop, loopGap])

  const state = React.useMemo(() => {
    let next = initial
    for (const s of steps.slice(0, pos.step)) next = { ...next, ...s.set }
    return next
    // Steps and initial are usually module constants; the step index is what moves.
  }, [pos.step, pos.run])

  const restart = React.useCallback(() => {
    left.current = null
    setPos((p) => ({ step: 0, run: p.run + 1 }))
  }, [])

  return { state, step: pos.step, run: pos.run, restart, ref: setNode, active }
}

/**
 * Plays a keyboard story: typed text with keys that pop, suggestions, rewrites and dictation.
 * Pass `value`, `pressed`, `mode`, `preview`, `tone` and `suggestions` to `PhoneKeyboard` and
 * show `value` in your field. Pauses off screen (give `ref` to the element that holds it) and in
 * a hidden tab.
 */
export function useKeyboardScript(
  events: readonly KeyboardScriptEvent[],
  options: { loop?: boolean; paused?: boolean; loopGap?: number } = {},
) {
  const steps = React.useMemo(() => compile(events), [events])
  const script = useFrameScript<KeyboardScriptState>(steps, START, options)
  const s = script.state
  return {
    value: s.value,
    pressed: s.pressed,
    mode: s.mode,
    preview: s.preview,
    tone: s.tone,
    suggestions: s.suggestions,
    step: script.step,
    restart: script.restart,
    ref: script.ref,
  }
}

/* -------------------------------------------------------------------------------------------------
 * PhoneKeyboard
 * -----------------------------------------------------------------------------------------------*/

const TONES = ["Shorter", "Friendlier", "Fix grammar", "More formal"]

/* -------------------------------------------------------------------------------------------------
 * Level and band sources
 *
 * Voice components take audio levels as plain values or as getters. A number re-renders the
 * component on every change, which is fine at 20 updates a second. A getter is read once per
 * animation frame and never re-renders anything, which is what a 60 fps meter wants.
 * -----------------------------------------------------------------------------------------------*/

/** A level from 0 to 1, or a function that returns the current one. */
type ChatcnLevel = number | (() => number)

export interface PhoneKeyboardProps extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  /** The text being typed into. Drives auto shift, and is what keys and Replace change. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** What the strip above the keys shows. Default `suggest`. */
  mode?: PhoneKeyboardMode
  /** The three words in the strip; the middle one is the best guess. */
  suggestions?: PhoneSuggestions
  onSuggestion?: (word: string, index: number) => void
  /** The rewrite row. Default Shorter, Friendlier, Fix grammar, More formal. */
  tones?: string[]
  /** The tone picked in the rewrite row. */
  tone?: string | null
  onTone?: (tone: string) => void
  /**
   * A rewrite of `value`. Set, the keyboard grows to hold it above the strip, the changed words
   * underlined, and pushes the field above it up.
   */
  preview?: string | null
  /** Replace was tapped. `onValueChange` gets the preview first. */
  onReplace?: () => void
  /** Dismiss was tapped or Escape pressed on the preview: the rewrite is dropped. */
  onDismiss?: () => void
  /**
   * Undo was tapped in the strip, offered for `undoFor` ms after a replace. `onValueChange`
   * gets the original text first.
   */
  onUndo?: (original: string) => void
  /** How long the strip offers Undo after a replace, in ms. Default 4000. */
  undoFor?: number
  /** Input level from 0 to 1 for the dictation waveform, or a getter. */
  level?: ChatcnLevel
  /**
   * A scripted tap: a key code (`KeyA`, `Space`), `tone:<name>`, `suggestion:<index>` or
   * `replace`. From `useKeyboardScript`.
   */
  pressed?: string | null
  /** Keys take taps and arrow keys, and physical key presses light the matching key. */
  interactive?: boolean
  /** Leaves 34 px under the keys for the home indicator. Default true. */
  safe?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Phone
 * -----------------------------------------------------------------------------------------------*/

interface PhoneRowsOptions {
  /** Space at each side of the tray. Default 3. */
  pad?: number
  /** Space between keys in a row. Default 6. */
  gap?: number
  /** Default 42. */
  keyHeight?: number
  /** Space between rows. Default 11. */
  rowGap?: number
}

/*
 * Keyboard data and layout for chatcn's keyboards: the US ANSI layout of a compact laptop
 * keyboard, 14.5 key units wide, with a legend for every key and the glyphs its function and
 * modifier keys carry. Pure data and math, no React and no DOM, so a flat keyboard, a laptop deck
 * or a test can share one source of truth.
 *
 * Keys are named by their `KeyboardEvent.code`, so real key events map onto the board with no
 * table. Sizes are in key units (one pitch, a key plus its gap) until `keyboardKeys` lays them
 * out at a width.
 */

type KeyGlyph =
  | "brightness-down"
  | "brightness-up"
  | "overview"
  | "search"
  | "mic"
  | "moon"
  | "rewind"
  | "play-pause"
  | "forward"
  | "mute"
  | "volume-down"
  | "volume-up"
  | "globe"
  | "control"
  | "option"
  | "command"
  | "meta"

type KeyLegend =
  | { kind: "letter"; text: string }
  | { kind: "pair"; base: string; shift: string }
  | { kind: "word"; text: string; align: "start" | "end" }
  | { kind: "mod"; glyph: KeyGlyph; text: string; align: "start" | "end" }
  | { kind: "fn"; glyph: KeyGlyph; text: string }
  | { kind: "arrow"; dir: "left" | "right" | "up" | "down" }
  | { kind: "power" }
  | { kind: "none" }

interface KeyDef {
  /** The `KeyboardEvent.code` this key sends. */
  code: string
  /** Width in key units. */
  w: number
  legend: KeyLegend
  /**
   * Half height keys. A `top` half shares its slot with the `bottom` half that follows it;
   * `low` is a bottom half on its own (the left and right arrows).
   */
  half?: "top" | "bottom" | "low"
  /** A small dot (caps lock) or the homing bar (F and J). */
  mark?: "dot" | "bar"
}

interface KeyBox extends KeyDef {
  x: number
  y: number
  width: number
  height: number
}

/* -------------------------------------------------------------------------------------------------
 * Layout
 * -----------------------------------------------------------------------------------------------*/

const letter = (c: string): KeyDef => ({
  code: `Key${c}`,
  w: 1,
  legend: { kind: "letter", text: c },
})

const word = (code: string, w: number, text: string, align: "start" | "end"): KeyDef => ({
  code,
  w,
  legend: { kind: "word", text, align },
})

const mod = (
  code: string,
  w: number,
  glyph: KeyGlyph,
  text: string,
  align: "start" | "end",
): KeyDef => ({ code, w, legend: { kind: "mod", glyph, text, align } })

/**
 * The letter layer of an on screen phone keyboard, laid out `width` px wide (designed at 393):
 * QWERTY over three rows, the middle row inset half a key each side, shift and delete at the ends
 * of the third row with its letters centred, and a bottom row of 123, globe, space and return
 * stretched to fill. Every row ends `pad` from both edges. One unit `u` is one letter key:
 * `(width - 2 * pad - 9 * gap) / 10`.
 *
 * Codes are `KeyboardEvent.code` where one exists (`KeyA`, `ShiftLeft`, `Backspace`, `Space`,
 * `Enter`); the globe key is `Fn`, as on a laptop, and the 123 key is `Numbers`.
 */
function phoneRows(
  width = 393,
  options: PhoneRowsOptions = {},
): { rows: KeyBox[][]; unit: number; height: number } {
  const { pad = 3, gap = 6, keyHeight = 42, rowGap = 11 } = options
  const unit = (width - pad * 2 - gap * 9) / 10
  const inner = width - pad * 2
  const box = (key: KeyDef, x: number, row: number, w = key.w * unit): KeyBox => ({
    ...key,
    x,
    y: row * (keyHeight + rowGap),
    width: w,
    height: keyHeight,
  })
  /** Keys of `unit` width side by side from `x`. */
  const run = (keys: KeyDef[], x: number, row: number) =>
    keys.map((k, i) => box(k, x + i * (unit + gap), row))
  const letters = (s: string) => [...s].map(letter)
  const runWidth = (count: number) => count * unit + (count - 1) * gap

  const shift = word("ShiftLeft", 1.35, "shift", "start")
  const del = word("Backspace", 1.35, "delete", "end")
  const third = letters("ZXCVBNM")

  // The bottom row keeps its proportions and stretches so the four keys fill the tray.
  const bottom: KeyDef[] = [
    word("Numbers", 1.35, "123", "start"),
    mod("Fn", 1, "globe", "globe", "start"),
    word("Space", 5, "space", "start"),
    word("Enter", 2.2, "return", "end"),
  ]
  const stretch = (inner - gap * (bottom.length - 1)) / bottom.reduce((s, k) => s + k.w, 0)
  let x = pad
  const last = bottom.map((k) => {
    const b = box(k, x, 3, k.w * stretch)
    x += b.width + gap
    return b
  })

  const rows = [
    run(letters("QWERTYUIOP"), pad, 0),
    run(letters("ASDFGHJKL"), pad + (unit + gap) / 2, 1),
    [
      box(shift, pad, 2),
      ...run(third, pad + (inner - runWidth(third.length)) / 2, 2),
      box(del, width - pad - del.w * unit, 2),
    ],
    last,
  ]
  return { rows, unit, height: 4 * keyHeight + 3 * rowGap }
}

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

/** Physical codes that light a key with another name. */
const ALIAS: Record<string, string> = { ShiftRight: "ShiftLeft", NumpadEnter: "Enter" }

interface RewriteSession {
  preview: string
  tone: string | null
  original: string
}

const norm = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "")

/**
 * The words of `next` that are not in `prev`, by a longest common subsequence over words
 * (case and punctuation ignored), so a rewrite underlines what it changed and nothing else.
 */
export function changedWords(prev: string, next: string) {
  const a = prev.split(/\s+/).filter(Boolean).map(norm)
  const b = next.split(/\s+/).filter(Boolean)
  const bn = b.map(norm)
  const t = a.map(() => new Array<number>(b.length + 1).fill(0))
  t.push(new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const row = t[i] as number[]
      row[j] =
        a[i] === bn[j]
          ? (t[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(t[i + 1]?.[j] ?? 0, row[j + 1] ?? 0)
    }
  }
  const changed = b.map(() => true)
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === bn[j]) {
      changed[j] = false
      i++
      j++
    } else if ((t[i + 1]?.[j] ?? 0) >= (t[i]?.[j + 1] ?? 0)) i++
    else j++
  }
  return b.map((word, k) => ({ word, changed: changed[k] === true }))
}

const KEYS_TOP = 6

const KEYS_BOTTOM = 5

const HOME = 34

/** Colours of the tray, the two key faces and their shadows, from the theme in both modes. */
const PALETTE = cn(
  "[--pk-tray:color-mix(in_oklab,var(--chatcn-gray-500)_72%,var(--chatcn-gray-600))]",
  "[--pk-key:var(--chatcn-bg)]",
  "[--pk-card:var(--chatcn-bg)]",
  "[--pk-fn:color-mix(in_oklab,var(--chatcn-gray-600)_58%,var(--chatcn-gray-700))]",
  "[--pk-shadow:color-mix(in_oklab,var(--chatcn-fg)_28%,transparent)]",
  "[--pk-edge:color-mix(in_oklab,var(--chatcn-fg)_22%,transparent)]",
  "[--pk-drop:color-mix(in_oklab,var(--chatcn-fg)_14%,transparent)]",
  "[--pk-rule:color-mix(in_oklab,var(--chatcn-fg)_16%,transparent)]",
  "dark:[--pk-tray:color-mix(in_oklab,var(--chatcn-gray-200)_55%,var(--chatcn-gray-300))]",
  "dark:[--pk-key:color-mix(in_oklab,var(--chatcn-gray-600)_45%,var(--chatcn-gray-700))]",
  "dark:[--pk-card:color-mix(in_oklab,var(--chatcn-gray-400)_60%,var(--chatcn-gray-500))]",
  "dark:[--pk-fn:color-mix(in_oklab,var(--chatcn-gray-500)_70%,var(--chatcn-gray-600))]",
  "dark:[--pk-shadow:color-mix(in_oklab,var(--chatcn-bg)_75%,transparent)]",
  "dark:[--pk-edge:color-mix(in_oklab,var(--chatcn-bg)_50%,transparent)]",
  "dark:[--pk-drop:color-mix(in_oklab,var(--chatcn-bg)_45%,transparent)]",
  "dark:[--pk-rule:color-mix(in_oklab,var(--chatcn-fg)_14%,transparent)]",
)

/** A word with its trailing punctuation outside the underline. */
function Changed({ word }: { word: string }) {
  const [, core, tail] = /^(.*?[\p{L}\p{N}])([^\p{L}\p{N}]*)$/u.exec(word) ?? [word, word, ""]
  return (
    <>
      <span
        data-changed=""
        className="decoration-(color:--chatcn-primary) underline decoration-1 underline-offset-[4px]"
      >
        {core}
      </span>
      {tail}
    </>
  )
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

export function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const STRIP = 44

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

interface WaveformProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** `bars` for rounded level bars, `line` for one continuous stroke. Default `bars`. */
  variant?: "bars" | "line"
  /**
   * Live level from 0 to 1. The waveform keeps a scrolling history, newest at the end. Pass a
   * getter (`() => number`) to scroll at 60 fps without re-rendering.
   */
  level?: ChatcnLevel
  /** False rests on a flat baseline and stops the scroll. Default true. */
  active?: boolean
  /** A recorded waveform (any length, any scale) to show instead of live levels. */
  peaks?: number[]
  /** Played portion of `peaks`, from 0 to 1. Played bars are ink, the rest faint. */
  progress?: number
  /** Bar width in px, or the stroke width for `line`. Default 3 for bars, 1.5 for line. */
  barWidth?: number
  /** Gap between bars in px. Default 2. */
  gap?: number
  /** Force reduced motion on or off. Defaults to the user's setting. */
  reducedMotion?: boolean
  /** Accessible name. Defaults to "Input level", or "Waveform, 40 percent played" for peaks. */
  label?: string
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

/** Resamples peaks to `count` values by taking the loudest in each slice, normalized to 1. */
function resamplePeaks(peaks: number[], count: number): number[] {
  if (count <= 0 || peaks.length === 0) return []
  let max = 0
  for (const p of peaks) max = Math.max(max, Math.abs(p))
  const scale = max > 0 ? 1 / max : 0
  const out = new Array<number>(count)
  for (let i = 0; i < count; i++) {
    const from = Math.floor((i * peaks.length) / count)
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / count))
    let m = 0
    for (let j = from; j < to; j++) m = Math.max(m, Math.abs(peaks[j] ?? 0))
    out[i] = m * scale
  }
  return out
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Speech sits low on a linear scale; a gentle curve lets quiet syllables still read. */
const shape = (v: number) => clamp(v) ** 0.75

/** One stroke whose swing follows the levels: alternate samples go up and down, smoothed. */
function drawLine(
  ctx: CanvasRenderingContext2D,
  values: number[],
  x0: number,
  step: number,
  height: number,
  lineWidth: number,
) {
  const mid = height / 2
  const amp = (height - lineWidth * 2) / 2
  const pts: [number, number][] = values.map((v, i) => [
    x0 + i * step + step / 2,
    mid + (i % 2 === 0 ? -1 : 1) * shape(v) * amp,
  ])
  if (pts.length < 2) return
  ctx.beginPath()
  const first = pts[0] as [number, number]
  ctx.moveTo(first[0], first[1])
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i] as [number, number]
    const q = pts[i + 1] as [number, number]
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
  }
  const last = pts[pts.length - 1] as [number, number]
  ctx.lineTo(last[0], last[1])
  ctx.lineWidth = lineWidth
  ctx.lineJoin = "round"
  ctx.lineCap = "round"
  ctx.stroke()
}

/* -------------------------------------------------------------------------------------------------
 * Drawing
 * -----------------------------------------------------------------------------------------------*/

function drawBars(
  ctx: CanvasRenderingContext2D,
  values: number[],
  x0: number,
  step: number,
  bar: number,
  height: number,
) {
  const mid = height / 2
  const min = Math.min(bar, height)
  ctx.beginPath()
  for (let i = 0; i < values.length; i++) {
    const h = Math.max(min, shape(values[i] ?? 0) * height)
    const x = x0 + i * step
    if (typeof ctx.roundRect === "function") ctx.roundRect(x, mid - h / 2, bar, h, bar / 2)
    else ctx.rect(x, mid - h / 2, bar, h)
  }
  ctx.fill()
}

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0)

/** Reads a level source. Undefined reads as silence. */
function readLevel(level: ChatcnLevel | undefined): number {
  if (level === undefined) return 0
  return clamp01(typeof level === "function" ? level() : level)
}

/** New samples per second. With 3 px bars and 2 px gaps the history scrolls at 80 px a second. */
const RATE = 16

/** Width of the fade at the oldest end, as a fraction of the width. */
const FADE = 0.14

/** Fades the oldest end out, so history leaves instead of being cut off. Alpha only. */
function fadeEdge(ctx: CanvasRenderingContext2D, width: number, height: number, rtl: boolean) {
  const w = width * FADE
  const g = rtl
    ? ctx.createLinearGradient(width, 0, width - w, 0)
    : ctx.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, "black")
  g.addColorStop(1, "transparent")
  ctx.save()
  ctx.globalCompositeOperation = "destination-out"
  ctx.globalAlpha = 1
  ctx.fillStyle = g
  ctx.fillRect(rtl ? width - w : 0, 0, w, height)
  ctx.restore()
}

/* -------------------------------------------------------------------------------------------------
 * Waveform
 * -----------------------------------------------------------------------------------------------*/

/**
 * Live input or output levels as a scrolling history, the voice-memo way: each bar is a moment,
 * newest at the end, the oldest fading out at the start. Or a recorded waveform with a played
 * portion. Canvas, sized by CSS; colors follow the theme and `text-*` classes.
 */
function Waveform({
  variant = "bars",
  level,
  active = true,
  peaks,
  progress,
  barWidth,
  gap = 2,
  reducedMotion: reducedProp,
  label,
  className,
  ...props
}: WaveformProps) {
  const prefersReduced = useChatcnPrefersReducedMotion()
  const reducedMotion = reducedProp ?? prefersReduced
  const bar = barWidth ?? (variant === "line" ? 1.5 : 3)
  // The line swings once per sample, so it samples sparser than bars to read as a wave.
  const step = variant === "line" ? Math.max(10, bar + gap) : bar + gap
  const isStatic = peaks !== undefined

  const props$ = React.useRef({ variant, level, active, peaks, progress, bar, gap, step, isStatic })
  props$.current = { variant, level, active, peaks, progress, bar, gap, step, isStatic }

  const m = React.useRef({
    history: [] as number[],
    /** Seconds since the last sample, for the sub-sample scroll offset. */
    since: 0,
    /** Loudest reading since the last sample: bars show peaks, not whatever frame landed. */
    hold: 0,
    rtl: false,
    lastReduced: 0,
  })

  const canvas = useChatcnVoiceCanvas(
    ({ ctx, width, height, dt, t, colors, reducedMotion: reduced }) => {
      const p = props$.current
      const st = m.current
      const count = Math.max(1, Math.floor((width + p.gap) / p.step))
      ctx.fillStyle = colors.fg
      ctx.strokeStyle = colors.fg

      // Recorded: played portion in ink over the faint rest, split mid-bar where progress lands.
      if (p.isStatic) {
        const raw = resamplePeaks(p.peaks ?? [], count)
        const values = st.rtl ? raw.reverse() : raw
        const x0 = (width - (count * p.step - p.gap)) / 2
        const paint = (color: string) => {
          ctx.fillStyle = color
          ctx.strokeStyle = color
          if (p.variant === "line") drawLine(ctx, values, x0, p.step, height, p.bar)
          else drawBars(ctx, values, x0, p.step, p.bar, height)
        }
        paint(colors.faint)
        const split = clamp(p.progress ?? 0) * width
        if (split > 0) {
          ctx.save()
          ctx.beginPath()
          ctx.rect(st.rtl ? width - split : 0, 0, split, height)
          ctx.clip()
          paint(colors.fg)
          ctx.restore()
        }
        return false
      }

      // Resting: a flat run of dots in faint ink, and the history starts over.
      if (!p.active) {
        st.history = []
        st.hold = 0
        ctx.fillStyle = colors.faint
        ctx.strokeStyle = colors.faint
        const values = new Array<number>(count).fill(0)
        if (p.variant === "line") drawLine(ctx, values, 0, p.step, height, p.bar)
        else drawBars(ctx, values, 0, p.step, p.bar, height)
        return false
      }

      const now = readLevel(p.level)

      // Reduced motion: nothing travels. Bars hold their places and show the current level as a
      // centred hump, updated about eight times a second without easing.
      if (reduced) {
        if (t - st.lastReduced >= 0.12 || st.history.length !== count) {
          st.lastReduced = t
          st.history = Array.from({ length: count }, (_, i) => {
            const x = count === 1 ? 0 : (i / (count - 1)) * 2 - 1
            return now * (0.35 + 0.65 * Math.cos((x * Math.PI) / 2) ** 2)
          })
        }
        if (p.variant === "line") drawLine(ctx, st.history, 0, p.step, height, p.bar)
        else drawBars(ctx, st.history, 0, p.step, p.bar, height)
        return true
      }

      st.hold = Math.max(st.hold, now)
      st.since += dt
      const interval = 1 / RATE
      while (st.since >= interval) {
        st.since -= interval
        // The line swings per sample; uneven swings read as a voice, even swings as a tone.
        st.history.push(p.variant === "line" ? st.hold * (0.45 + 0.55 * Math.random()) : st.hold)
        st.hold = now
      }
      // One extra sample slides in from the end as the history scrolls.
      const keep = count + 1
      if (st.history.length > keep) st.history.splice(0, st.history.length - keep)
      const values =
        st.history.length < keep
          ? [...new Array<number>(keep - st.history.length).fill(0), ...st.history]
          : st.history
      const offset = (st.since / interval) * p.step
      // The newest bar lands flush at the end and the history slides toward the start.
      let x0 = width - p.bar - (keep - 1) * p.step - offset
      let drawn = values
      if (st.rtl) {
        drawn = [...values].reverse()
        x0 = offset
      }
      if (p.variant === "line") drawLine(ctx, drawn, x0, p.step, height, p.bar)
      else drawBars(ctx, drawn, x0, p.step, p.bar, height)
      fadeEdge(ctx, width, height, st.rtl)
      return true
    },
    { reducedMotion },
  )

  // Direction, read once the element exists. History grows toward the end in both directions.
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (ref.current) m.current.rtl = getComputedStyle(ref.current).direction === "rtl"
  })

  React.useEffect(() => {
    void [variant, active, peaks, progress, bar, gap, level]
    canvas.invalidate()
  }, [variant, active, peaks, progress, bar, gap, level, canvas.invalidate])

  const played = Math.round(clamp(progress ?? 0) * 100)
  return (
    <div
      ref={ref}
      role="img"
      aria-label={
        label ?? (isStatic ? `Waveform, ${played} percent played` : active ? "Input level" : "Idle")
      }
      data-slot="waveform"
      data-variant={variant}
      data-active={active ? "" : undefined}
      className={cn("text-(color:--chatcn-fg) relative h-8 w-full min-w-0", className)}
      {...props}
    >
      {/* Children of role="img" are presentational, so the canvas needs no aria-hidden. */}
      <canvas ref={canvas.ref} className="absolute inset-0 size-full" />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Glyphs (24 grid, 1.5 stroke, like the kit's icons)
 * -----------------------------------------------------------------------------------------------*/

/** The 16 grid glyphs from the keyboard library draw at 21 px, so 1.15 there is 1.5 here. */
function Glyph({ children, box = 24 }: { children: React.ReactNode; box?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${box} ${box}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={box === 24 ? 1.5 : 1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", box === 24 ? "size-6" : "size-[21px]")}
    >
      {children}
    </svg>
  )
}

const SHIFT = "M12 4.25 4.75 11.5H8.5v7.25h7V11.5h3.75z"

const DELETE = "M8.6 5.75H19a1.75 1.75 0 0 1 1.75 1.75v9A1.75 1.75 0 0 1 19 18.25H8.6L3.25 12z"

const n = (v: number) => String(Math.round(v * 100) / 100)

/** Eight rays around 8,8 from radius `r0` to `r1`. */
function rays(r0: number, r1: number) {
  let d = ""
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const c = Math.cos(a)
    const s = Math.sin(a)
    d += `M${n(8 + c * r0)} ${n(8 + s * r0)}L${n(8 + c * r1)} ${n(8 + s * r1)}`
  }
  return `<path d="${d}"/>`
}

/* -------------------------------------------------------------------------------------------------
 * Glyphs: one 16 by 16 grid, one 1.4 stroke with round caps and joins, set by the renderer on the
 * group. Filled shapes carry their own fill and no stroke.
 * -----------------------------------------------------------------------------------------------*/

const FILL = 'fill="currentColor" stroke="none"'

const SPEAKER = `<path ${FILL} d="M2 6.5h2.5L8 4v8L4.5 9.5H2z"/>`

const KEY_GLYPHS: Record<KeyGlyph, string> = {
  "brightness-down": `<circle cx="8" cy="8" r="2.2"/>${rays(4.2, 5.4)}`,
  "brightness-up": `<circle cx="8" cy="8" r="2.8"/>${rays(4.8, 7)}`,
  overview:
    '<rect x="1" y="5" width="9" height="6" rx="1"/><rect x="11" y="5" width="4" height="2.6" rx="0.6"/><rect x="11" y="8.4" width="4" height="2.6" rx="0.6"/>',
  search: '<circle cx="7" cy="7" r="3.6"/><path d="M9.8 9.8L13 13"/>',
  mic: '<rect x="6" y="2" width="4" height="7" rx="2"/><path d="M4 8a4 4 0 0 0 8 0M8 12v2"/>',
  moon: `<path ${FILL} d="M11.5 10.5A5 5 0 1 1 6 4.2a4 4 0 0 0 5.5 6.3z"/>`,
  rewind: `<path ${FILL} d="M8 4v8L3 8zM13 4v8L8 8z"/>`,
  "play-pause": `<path ${FILL} d="M2.5 4v8L8 8zM9.5 4h1.6v8H9.5zM12.4 4H14v8h-1.6z"/>`,
  forward: `<path ${FILL} d="M8 4v8l5-4zM3 4v8l5-4z"/>`,
  mute: `${SPEAKER}<path d="M10.5 6L14 10M14 6l-3.5 4"/>`,
  "volume-down": `${SPEAKER}<path d="M10.5 6a2.6 2.6 0 0 1 0 4"/>`,
  "volume-up": `${SPEAKER}<path d="M10.5 6a2.6 2.6 0 0 1 0 4M12.2 4.2a5 5 0 0 1 0 7.6"/>`,
  globe:
    '<circle cx="8" cy="8" r="5.5"/><ellipse cx="8" cy="8" rx="2.4" ry="5.5"/><path d="M2.5 8h11"/>',
  control: '<path d="M4 9l4-4 4 4"/>',
  option: '<path d="M2 5h4l5 7h3M10 5h4"/>',
  command:
    '<path d="M6 6h4v4H6zM6 6H4.5A1.5 1.5 0 1 1 6 4.5zM10 6V4.5A1.5 1.5 0 1 1 11.5 6zM10 10h1.5A1.5 1.5 0 1 1 10 11.5zM6 10v1.5A1.5 1.5 0 1 1 4.5 10z"/>',
  meta: '<path d="M8 3l5 5-5 5-5-5z"/>',
}

function KeyFace({ k, upper }: { k: KeyBox; upper: boolean }) {
  const l = k.legend
  if (l.kind === "letter") return <>{upper ? l.text : l.text.toLowerCase()}</>
  if (k.code === "ShiftLeft") {
    return (
      <Glyph>
        <path d={SHIFT} fill={upper ? "currentColor" : "none"} />
      </Glyph>
    )
  }
  if (k.code === "Backspace") {
    return (
      <Glyph>
        <path d={DELETE} />
        <path d="M11.5 9.5l5 5M16.5 9.5l-5 5" />
      </Glyph>
    )
  }
  if (l.kind === "mod") {
    return (
      <Glyph box={16}>
        <g dangerouslySetInnerHTML={{ __html: KEY_GLYPHS[l.glyph] }} />
      </Glyph>
    )
  }
  return l.kind === "word" ? l.text : null
}

/* -------------------------------------------------------------------------------------------------
 * Callout: the balloon a letter pops into, one path from the bulb down over the key
 * -----------------------------------------------------------------------------------------------*/

/** How far the bulb's top sits above the key's top, and its corner. */
const RISE = 56

const BULB_R = 8

const KEY_R = 6

/**
 * The balloon over key `k`: a bulb 1.5 keys wide whose sides narrow through an S curve into a stem
 * that is exactly the key, so bulb, neck and key are one shape with one fill and one shadow. At
 * the tray's edge the bulb grows inward only, as on a phone.
 */
function calloutGeometry(k: KeyBox, width: number) {
  const o = k.width / 4
  let left = o
  let right = o
  if (k.x - o < 2) {
    left = 0
    right = o * 2
  } else if (k.x + k.width + o > width - 2) {
    left = o * 2
    right = 0
  }
  const bw = k.width + left + right
  const H = RISE + k.height
  const yb = RISE - 14
  const yn = RISE + 6
  const c = 10
  const sr = left + k.width
  const f = (v: number) => Math.round(v * 100) / 100
  const d = [
    `M0 ${BULB_R}A${BULB_R} ${BULB_R} 0 0 1 ${BULB_R} 0`,
    `H${f(bw - BULB_R)}A${BULB_R} ${BULB_R} 0 0 1 ${f(bw)} ${BULB_R}`,
    `V${yb}C${f(bw)} ${yb + c} ${f(sr)} ${yn - c} ${f(sr)} ${yn}`,
    `V${f(H - KEY_R)}A${KEY_R} ${KEY_R} 0 0 1 ${f(sr - KEY_R)} ${f(H)}`,
    `H${f(left + KEY_R)}A${KEY_R} ${KEY_R} 0 0 1 ${f(left)} ${f(H - KEY_R)}`,
    `V${yn}C${f(left)} ${yn - c} 0 ${yb + c} 0 ${yb}Z`,
  ].join("")
  return { d, x: k.x - left, y: k.y - RISE, w: bw, h: H, mid: yb / 2 + 1 }
}

function Callout({ k, width, upper }: { k: KeyBox; width: number; upper: boolean }) {
  const g = calloutGeometry(k, width)
  const text = k.legend.kind === "letter" ? k.legend.text : ""
  return (
    <span
      data-slot="phone-keyboard-callout"
      aria-hidden="true"
      className="pointer-events-none absolute z-20 forced-colors:hidden"
      style={{ left: g.x, top: g.y, width: g.w, height: g.h }}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${g.w} ${g.h}`}
        width={g.w}
        height={g.h}
        className="absolute inset-0 overflow-visible [filter:drop-shadow(0_1px_0_var(--pk-shadow))_drop-shadow(0_0_0.5px_var(--pk-edge))_drop-shadow(0_3px_6px_var(--pk-drop))]"
      >
        <path d={g.d} fill="var(--pk-key)" />
      </svg>
      <span
        className="absolute inset-x-0 grid place-items-center text-[32px] leading-none font-normal"
        style={{ top: g.mid - 16, height: 32 }}
      >
        {upper ? text : text.toLowerCase()}
      </span>
    </span>
  )
}

/**
 * The on screen phone keyboard with a strip above the keys for word suggestions, rewrite tones
 * with a preview, and dictation. Letter keys pop into a balloon while pressed; shift turns on at
 * the start of a sentence. Script it with `useKeyboardScript`, or set `interactive` to type.
 */
export function PhoneKeyboard({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  mode = "suggest",
  suggestions,
  onSuggestion,
  tones = TONES,
  tone,
  onTone,
  preview = null,
  onReplace,
  onDismiss,
  onUndo,
  undoFor = 4000,
  level,
  pressed: pressedProp = null,
  interactive = false,
  safe = true,
  className,
  style,
  ref,
  ...props
}: PhoneKeyboardProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp ?? valueState
  const setValue = (next: string) => {
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  // Lays out at the real width; 393 until measured (the width it is designed at).
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const [width, setWidth] = React.useState(393)
  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(([e]) => {
      const w = e?.contentRect.width
      if (w) setWidth((p) => (Math.abs(p - w) < 0.01 ? p : w))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const layout = React.useMemo(() => phoneRows(width), [width])
  const keys = React.useMemo(() => layout.rows.flat(), [layout])

  // Presses from a person (pointer, arrow keys, the physical keyboard) and from a script.
  const [held, setHeld] = React.useState<string | null>(null)
  const [lit, setLit] = React.useState<string[]>([])
  const pressed = held ?? pressedProp ?? lit.at(-1) ?? null
  const [shiftLock, setShiftLock] = React.useState(false)
  const upper = autoShift(value) || shiftLock || pressed === "ShiftLeft"
  const reduced = useChatcnPrefersReducedMotion()

  React.useEffect(() => {
    if (!interactive) return
    const down = (e: KeyboardEvent) => {
      const code = ALIAS[e.code] ?? e.code
      setLit((l) => (l.includes(code) ? l : [...l, code]))
    }
    const up = (e: KeyboardEvent) => {
      const code = ALIAS[e.code] ?? e.code
      setLit((l) => l.filter((c) => c !== code))
    }
    const clear = () => setLit([])
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", clear)
    document.addEventListener("visibilitychange", clear)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", clear)
      document.removeEventListener("visibilitychange", clear)
    }
  }, [interactive])

  const type = (k: KeyBox) => {
    const l = k.legend
    if (l.kind === "letter") {
      setValue(value + (upper ? l.text : l.text.toLowerCase()))
      setShiftLock(false)
    } else if (k.code === "ShiftLeft") setShiftLock((s) => !s)
    else if (k.code === "Backspace") setValue(value.slice(0, -1))
    else if (k.code === "Space") setValue(`${value} `)
    else if (k.code === "Enter") setValue(`${value}\n`)
  }

  // One tab stop for the keys; arrows move between them, Enter and Space tap.
  const [focus, setFocus] = React.useState(0)
  const keyRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKeysKeyDown = (e: React.KeyboardEvent) => {
    const k = keys[focus]
    if (!k) return
    let next = -1
    if (e.key === "ArrowRight") next = Math.min(keys.length - 1, focus + 1)
    else if (e.key === "ArrowLeft") next = Math.max(0, focus - 1)
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const row = layout.rows.findIndex((r) => r.includes(k))
      const target = layout.rows[row + (e.key === "ArrowUp" ? -1 : 1)]
      if (target) {
        const cx = k.x + k.width / 2
        const near = target.reduce((a, b) =>
          Math.abs(b.x + b.width / 2 - cx) < Math.abs(a.x + a.width / 2 - cx) ? b : a,
        )
        next = keys.indexOf(near)
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      e.stopPropagation()
      if (e.repeat) return
      setHeld(k.code)
      type(k)
      window.setTimeout(() => setHeld((h) => (h === k.code ? null : h)), 90)
      return
    } else return
    e.preventDefault()
    setFocus(next)
    keyRefs.current[next]?.focus()
  }

  const calloutKey =
    !reduced && pressed ? keys.find((k) => k.code === pressed && k.legend.kind === "letter") : null

  // The text before the rewrite, and the rewrite itself, kept while the card leaves.
  const original = React.useRef(value)
  const session = React.useRef<RewriteSession | null>(null)
  if (preview) session.current = { preview, tone: tone ?? null, original: original.current }
  else original.current = value
  const shown = session.current
  const words = React.useMemo(
    () => (shown ? changedWords(shown.original, shown.preview) : []),
    [shown?.original, shown?.preview],
  )

  // A replace (the preview closing on its own text) offers Undo in the strip for a while.
  const [undo, setUndo] = React.useState<RewriteSession | null>(null)
  const lastUndo = React.useRef<RewriteSession | null>(null)
  if (undo) lastUndo.current = undo
  const open = React.useRef<RewriteSession | null>(null)
  React.useEffect(() => {
    if (preview) {
      open.current = session.current
      return
    }
    const s = open.current
    open.current = null
    if (s && value === s.preview) setUndo(s)
  }, [preview, value])
  React.useEffect(() => {
    if (!undo) return
    if (value !== undo.preview || preview) {
      setUndo(null)
      return
    }
    const id = window.setTimeout(() => setUndo(null), undoFor)
    return () => window.clearTimeout(id)
  }, [undo, value, preview, undoFor])
  const undoRow = mode === "suggest" && undo !== null

  const replace = () => {
    if (!preview) return
    setValue(preview)
    onReplace?.()
  }

  const layer = (on: boolean) =>
    cn(
      "absolute inset-0 flex items-center",
      // The old row clears before the new one lands, so two rows never read on top of each other.
      on
        ? "opacity-100 [transition:opacity_160ms_var(--chatcn-ease-out)_70ms,filter_160ms_var(--chatcn-ease-out)_70ms]"
        : "pointer-events-none opacity-0 blur-[2px] [transition:opacity_90ms_var(--chatcn-ease-out),filter_90ms_var(--chatcn-ease-out)] motion-reduce:blur-none",
    )
  const tapped = (id: string) => pressedProp === id
  const opened = Boolean(preview)

  const keysHeight = KEYS_TOP + layout.height + KEYS_BOTTOM + (safe ? HOME : 0)

  return (
    // biome-ignore lint/a11y/useSemanticElements: a group of keys and controls, not a form fieldset
    <div
      ref={setRoot}
      data-slot="phone-keyboard"
      data-mode={mode}
      data-shift={upper ? "on" : "off"}
      role="group"
      aria-label="Keyboard"
      className={cn(
        PALETTE,
        "text-(color:--chatcn-fg) relative w-full bg-(--pk-tray) font-sans select-none [-webkit-tap-highlight-color:transparent]",
        className,
      )}
      style={style}
      {...props}
    >
      {/*
        Rewrite preview. It is part of the keyboard: its row grows from 0fr to 1fr, so the tray
        rises and pushes the field above it up in the same movement; nothing ever sits behind it.
      */}
      <div
        data-slot="phone-keyboard-preview"
        data-state={opened ? "open" : "closed"}
        inert={!opened}
        className={cn(
          opened
            ? "[transition:grid-template-rows_280ms_var(--chatcn-ease-drawer)]"
            : "[transition:grid-template-rows_210ms_var(--chatcn-ease-drawer)]",
          "motion-reduce:transition-none",
        )}
        style={{ display: "grid", gridTemplateRows: opened ? "1fr" : "0fr" }}
      >
        <div className="flex flex-col" style={{ minHeight: 0, overflow: "hidden" }}>
          <section
            aria-label="Rewrite preview"
            onKeyDown={(e) => {
              if (e.key === "Escape" && preview) {
                e.stopPropagation()
                onDismiss?.()
              }
            }}
            className={cn(
              "rounded-(--chatcn-radius-xl) mx-2 mt-2 mb-1 bg-(--pk-card) p-3 ps-4 shadow-[0_1px_0_var(--pk-shadow)] forced-colors:border forced-colors:border-[CanvasText]",
              opened
                ? "opacity-100 [transition:opacity_200ms_var(--chatcn-ease-out)]"
                : "opacity-0 [transition:opacity_120ms_var(--chatcn-ease-out)]",
            )}
          >
            <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) dark:text-(color:--chatcn-fg-muted) font-medium">
              {shown?.tone ?? "Rewrite"}
            </p>
            <p dir="auto" className="text-(color:--chatcn-fg) mt-1 text-[16px] leading-6 text-pretty">
              {words.map((w, i) => (
                <React.Fragment key={`${i}-${w.word}`}>
                  {i ? " " : null}
                  {w.changed ? <Changed word={w.word} /> : w.word}
                </React.Fragment>
              ))}
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <Button size="md" onClick={() => onDismiss?.()}>
                Dismiss
              </Button>
              <Button
                size="md"
                variant="solid"
                data-pressed={tapped("replace") || undefined}
                onClick={replace}
                className="data-pressed:scale-(--chatcn-press-scale)"
              >
                Replace
              </Button>
            </div>
          </section>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {preview ? `Rewrite ready: ${preview}` : undo ? "Text replaced. Undo is in the strip." : ""}
      </p>

      {/* The strip: one 44 px box; modes crossfade inside it, so nothing below moves. */}
      <div data-slot="phone-keyboard-strip" className="relative" style={{ height: STRIP }}>
        <div
          data-slot="phone-keyboard-suggestions"
          inert={mode !== "suggest" || undoRow}
          className={layer(mode === "suggest" && !undoRow)}
        >
          {(suggestions ?? ["", "", ""]).map((word, i) => (
            <React.Fragment key={i}>
              {i ? <span aria-hidden="true" className="h-6 w-px shrink-0 bg-(--pk-rule)" /> : null}
              <button
                type="button"
                tabIndex={word ? undefined : -1}
                disabled={!word}
                data-pressed={tapped(`suggestion:${i}`) || undefined}
                onClick={() => {
                  onSuggestion?.(word, i)
                  if (valueProp === undefined || onValueChange) {
                    setValue(value.replace(/\S*$/, `${word.replace(/^“|”$/g, "")} `))
                  }
                }}
                className={cn(
                  "chatcn-focus rounded-(--chatcn-radius-md) relative mx-1 flex h-9 min-w-0 flex-1 items-center justify-center px-2 text-[16px] focus-visible:outline-offset-0",
                  // The full 44 px strip height takes the tap.
                  "after:absolute after:inset-x-0 after:-inset-y-1",
                  "active:bg-(--pk-fn) data-pressed:bg-(--pk-fn)",
                  i === 1 ? "font-semibold" : "font-normal",
                )}
              >
                <span className="truncate">{word}</span>
              </button>
            </React.Fragment>
          ))}
        </div>

        <div
          data-slot="phone-keyboard-undo"
          inert={!undoRow}
          className={cn(layer(undoRow), "justify-between gap-3 ps-4 pe-2")}
        >
          <span className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg-muted) truncate">
            {lastUndo.current?.tone
              ? `${lastUndo.current.tone} rewrite applied`
              : "Rewrite applied"}
          </span>
          <button
            type="button"
            onClick={() => {
              const u = undo
              if (!u) return
              setUndo(null)
              setValue(u.original)
              onUndo?.(u.original)
            }}
            className={cn(
              "chatcn-focus text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) relative flex h-8 shrink-0 items-center rounded-full bg-(--pk-key) px-3.5 font-medium shadow-[0_1px_0_var(--pk-shadow)] after:absolute after:inset-x-0 after:-inset-y-1.5 forced-colors:border forced-colors:border-[ButtonText]",
              "ease-(--chatcn-ease-standard) transition-[scale] duration-150 active:scale-(--chatcn-press-scale)",
            )}
          >
            Undo
          </button>
        </div>

        <div
          data-slot="phone-keyboard-tones"
          inert={mode !== "rewrite"}
          className={cn(layer(mode === "rewrite"), "overflow-hidden")}
        >
          <div className="flex size-full [scrollbar-width:none] items-center gap-1.5 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_4px,black_calc(100%-24px),transparent)] ps-2 pe-7 rtl:[mask-image:linear-gradient(to_left,transparent,black_4px,black_calc(100%-24px),transparent)]">
            {tones.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tone === t}
                data-pressed={tapped(`tone:${t}`) || undefined}
                onClick={() => onTone?.(t)}
                className={cn(
                  "chatcn-focus text-[0.875rem]/[1.25rem] tracking-[-0.003em] relative flex h-8 shrink-0 items-center rounded-full px-3.5 font-medium whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1.5",
                  "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150",
                  "active:scale-(--chatcn-press-scale) data-pressed:scale-(--chatcn-press-scale)",
                  "forced-colors:border forced-colors:border-[ButtonText] forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:[forced-color-adjust:none]",
                  tone === t
                    ? "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg)"
                    : "text-(color:--chatcn-fg) bg-(--pk-key) shadow-[0_1px_0_var(--pk-shadow)]",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div
          data-slot="phone-keyboard-voice"
          inert={mode !== "voice"}
          aria-hidden={mode !== "voice"}
          className={cn(layer(mode === "voice"), "justify-center gap-3")}
        >
          <Waveform
            level={level}
            active={mode === "voice"}
            className="h-6 w-[132px]"
            label="Dictation level"
          />
          <span
            className="text-[0.9375rem]/[1.5rem] tracking-[-0.006em] text-(color:--chatcn-fg-muted)"
            role={mode === "voice" ? "status" : undefined}
          >
            Listening
          </span>
        </div>
      </div>

      {/* Keys. A physical object: never mirrored. Arrow keys move the one tab stop. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the group role is set with the handler when interactive */}
      <div
        data-slot="phone-keyboard-keys"
        dir="ltr"
        aria-hidden={interactive ? undefined : true}
        {...(interactive ? { role: "group", "aria-label": "Keys" } : null)}
        onKeyDown={interactive ? onKeysKeyDown : undefined}
        className="relative"
        style={{ height: keysHeight }}
      >
        <div className="absolute inset-x-0" style={{ top: KEYS_TOP, height: layout.height }}>
          {keys.map((k, i) => {
            const letter = k.legend.kind === "letter"
            const fn = !letter && k.code !== "Space"
            const shiftOn = k.code === "ShiftLeft" && upper
            const down = pressed === k.code
            const popped = calloutKey === k
            const label =
              k.legend.kind === "letter"
                ? upper
                  ? k.legend.text
                  : k.legend.text.toLowerCase()
                : k.code === "Space" && mode === "voice"
                  ? "Tap to stop"
                  : k.legend.kind === "word" || k.legend.kind === "mod"
                    ? k.legend.text
                    : k.code
            const Tag = interactive ? "button" : "span"
            return (
              <Tag
                key={k.code}
                ref={
                  interactive
                    ? (el: HTMLButtonElement | null) => {
                        keyRefs.current[i] = el
                      }
                    : undefined
                }
                {...(interactive
                  ? {
                      type: "button" as const,
                      tabIndex: i === focus ? 0 : -1,
                      "aria-label": k.code === "ShiftLeft" ? "shift" : label,
                      "aria-pressed": k.code === "ShiftLeft" ? upper : undefined,
                      onFocus: () => setFocus(i),
                      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
                        e.currentTarget.setPointerCapture?.(e.pointerId)
                        setHeld(k.code)
                      },
                      onPointerUp: () => {
                        if (held === k.code) type(k)
                        setHeld(null)
                      },
                      onPointerCancel: () => setHeld(null),
                      onLostPointerCapture: () => setHeld((h) => (h === k.code ? null : h)),
                    }
                  : null)}
                data-key={k.code}
                data-pressed={down || undefined}
                data-callout={popped || undefined}
                className={cn(
                  "chatcn-focus absolute grid touch-manipulation place-items-center rounded-[6px] leading-none shadow-[0_1px_0_var(--pk-shadow)] focus-visible:z-10 forced-colors:border forced-colors:border-[CanvasText]",
                  letter ? "text-[22px] font-normal" : "text-[16px] font-normal",
                  (fn && !shiftOn) !== down ? "bg-(--pk-fn)" : "bg-(--pk-key)",
                  popped && "bg-transparent text-transparent shadow-none",
                )}
                style={{ left: k.x, top: k.y, width: k.width, height: k.height }}
              >
                {k.code === "Space" && mode === "voice" ? (
                  "Tap to stop"
                ) : (
                  <span className={cn(letter && "-translate-y-px")}>
                    <KeyFace k={k} upper={upper} />
                  </span>
                )}
              </Tag>
            )
          })}
          {calloutKey ? <Callout k={calloutKey} width={width} upper={upper} /> : null}
        </div>
      </div>
    </div>
  )
}

export default PhoneKeyboard
