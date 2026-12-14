"use client"

/**
 * Toggle lever, from Bevel: skeuomorphic React components for shadcn.
 * An everyday on/off switch, as a bat-handle toggle on a small plate. The lever swings through its bushing toward the side that's on and settles with a little spring; a lamp at the end of the plate lights. For settings rows. (For banks of config bits use DIP switches; for dangerous actions, the guarded switch.)
 *
 * This is a single-file build for 21st.dev. The source, docs and the shadcn
 * install (npx shadcn@latest add @bevel/toggle-lever) are at
 * https://bevel-ui.vercel.app/components/toggle-lever
 */

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

/* Bevel's design tokens and this component's styles, added to the page once. */
const BEVEL_STYLE_ID = "bevel-toggle-lever"
const BEVEL_CSS = String.raw`
/* styles/bevel.css */
:root {
  --bevel-highlight: oklch(1 0 0 / 0.22);
  --bevel-highlight-strong: oklch(1 0 0 / 0.35);
  --bevel-shade: oklch(0 0 0 / 0.32);
  --bevel-shade-strong: oklch(0 0 0 / 0.5);
  --bevel-cast: oklch(0.25 0.03 50 / 0.22);
  --bevel-deboss: 0 -1px 0 oklch(0 0 0 / 0.45), 0 1px 0 oklch(1 0 0 / 0.12);
  --bevel-material: oklch(0.47 0.085 52);
  --bevel-material-edge: oklch(0.3 0.06 44);
  --bevel-material-recess: oklch(0.2 0.008 260);
  --bevel-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .7 0 0 0 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
  --bevel-grain-size: 180px;
  --bevel-depth-recessed:
    inset 0 1px 2px var(--bevel-shade-strong),
    0 1px 0 var(--bevel-highlight);
  --bevel-depth-flush:
    inset 0 1px 0 var(--bevel-highlight),
    inset 0 -1px 0 var(--bevel-shade);
  --bevel-depth-raised:
    inset 0 1px 0 var(--bevel-highlight),
    0 1px 0 var(--bevel-material-edge),
    0 2px 0 var(--bevel-material-edge),
    0 3px 5px var(--bevel-shade);
  --bevel-depth-pressed:
    inset 0 1px 2px var(--bevel-shade),
    0 1px 0 var(--bevel-highlight);
  --bevel-depth-object:
    inset 0 1px 0 var(--bevel-highlight),
    inset 0 -1px 0 var(--bevel-shade),
    0 0 0 1px var(--bevel-material-edge),
    0 1px 1px var(--bevel-cast),
    0 6px 12px -2px var(--bevel-cast),
    0 18px 32px -8px var(--bevel-cast);
  --bevel-depth-cast-sm: 0 4px 6px var(--bevel-cast);
  --bevel-depth-sheet:
    inset 0 1px 0 var(--bevel-highlight-strong),
    inset 0 0 0 1px oklch(0 0 0 / 0.12),
    0 -1px 2px oklch(0 0 0 / 0.18);
  --bevel-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --bevel-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --bevel-ease-spring: linear(0, 0.06, 0.202, 0.38, 0.561, 0.723, 0.856, 0.955, 1.023, 1.062, 1.081, 1.083, 1.075, 1.062, 1.047, 1.032, 1.019, 1.009, 1.002, 0.997, 0.994, 0.993, 0.993, 0.994, 1);
  --bevel-duration-press: 100ms;
  --bevel-duration-small: 200ms;
  --bevel-duration-move: 300ms;
  --bevel-duration-ambient: 520ms;
  --bevel-stagger: 30ms;
  --bevel-lift: 3px;
  --bevel-perspective: 30rem;
  --bevel-dim: 0.82;
  --bevel-radius-xs: 0.25rem;
  --bevel-radius-sm: 0.5rem;
  --bevel-radius-md: 0.625rem;
  --bevel-radius-lg: 1rem;
  --bevel-radius-xl: 1.5rem;
  --bevel-stitch-width: 1.5px;
  --bevel-stitch-inset: 0.375rem;
  --bevel-amount: 2.25rem;
  --bevel-amount-minor: 1.25rem;
  --bevel-label: 0.75rem;
  --bevel-fine: 0.6875rem;
  --bevel-tracking-label: 0.08em;
  --bevel-tracking-print: 0.06em;
  --bevel-paper: oklch(0.975 0.008 85);
  --bevel-paper-foreground: oklch(0.28 0.02 260);
  --bevel-paper-muted: oklch(0.48 0.015 260);
  --bevel-paper-rule: oklch(0.78 0.04 240 / 0.45);
  --bevel-paper-margin: oklch(0.68 0.14 25 / 0.45);
  --bevel-fibre: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9 .35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .18 0 0 0 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
  --bevel-ink-texture: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='i'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 0 0 0 2.1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23i)'/%3E%3C/svg%3E");
  --bevel-ink-red: oklch(0.52 0.19 27);
  --bevel-ink-blue: oklch(0.44 0.14 262);
  --bevel-ink-green: oklch(0.5 0.12 155);
  --bevel-ink-black: oklch(0.3 0.01 260);
  --bevel-ink-amber: oklch(0.55 0.13 65);
  --bevel-brass: oklch(0.76 0.11 82);
  --bevel-brass-edge: oklch(0.52 0.08 70);
  --bevel-ivory: oklch(0.95 0.025 90);
  --bevel-ivory-foreground: oklch(0.25 0.015 60);
  --bevel-needle: oklch(0.55 0.2 27);
  --bevel-pad: oklch(0.95 0.075 98);
  --bevel-pad-foreground: oklch(0.27 0.03 255);
  --bevel-pad-rule: oklch(0.72 0.06 235 / 0.45);
  --bevel-pad-margin: oklch(0.62 0.16 25 / 0.55);
  --bevel-pen-red: oklch(0.52 0.2 27);
  --bevel-pen-blue: oklch(0.42 0.15 262);
  --bevel-pencil: oklch(0.55 0.01 260);
  --bevel-sticker: oklch(0.9 0.12 95);
  --bevel-sticker-foreground: oklch(0.26 0.03 70);
  --bevel-font-marker: "Permanent Marker", "Marker Felt", "Chalkboard SE", ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif;
}

.dark {
  --bevel-highlight: oklch(1 0 0 / 0.14);
  --bevel-paper: oklch(0.88 0.008 85);
  --bevel-ivory: oklch(0.86 0.022 90);
  --bevel-pad: oklch(0.86 0.07 98);
  --bevel-cast: oklch(0 0 0 / 0.55);
}
.bevel-recessed { background-color: var(--bevel-material-recess);
box-shadow: var(--bevel-depth-recessed) }
.bevel-flush { box-shadow: var(--bevel-depth-flush) }
.bevel-raised { background-color: color-mix(in oklch, var(--bevel-material), white 7%);
background-image: linear-gradient(to bottom, var(--bevel-highlight), transparent 60%);
box-shadow: var(--bevel-depth-raised) }
.bevel-pressed { background-color: color-mix(in oklch, var(--bevel-material), black 4%);
background-image: none;
box-shadow: var(--bevel-depth-pressed) }
.bevel-object { box-shadow: var(--bevel-depth-object) }
.bevel-leather { background-color: var(--bevel-material);
background-image:
    var(--bevel-grain),
    linear-gradient(to bottom, var(--bevel-highlight), transparent 28%, transparent 72%, var(--bevel-shade));
background-size: var(--bevel-grain-size) var(--bevel-grain-size), 100% 100%;
background-blend-mode: soft-light, normal }
.bevel-plastic { background-color: var(--bevel-material);
background-image:
    linear-gradient(115deg, var(--bevel-highlight-strong), transparent 40%),
    linear-gradient(to bottom, transparent 25%, oklch(0 0 0 / 0.45));
box-shadow: var(--bevel-depth-sheet) }
.bevel-metal { background-color: var(--bevel-material);
background-image:
    linear-gradient(to bottom, var(--bevel-highlight-strong), transparent 45%, var(--bevel-shade) 100%),
    repeating-linear-gradient(90deg, oklch(1 0 0 / 0.06) 0 1px, transparent 1px 3px);
box-shadow:
    inset 0 0 0 1px oklch(0 0 0 / 0.25),
    inset 0 1px 0 var(--bevel-highlight-strong) }
.bevel-deboss { text-shadow: var(--bevel-deboss) }
.bevel-stitch { border-color: var(--bevel-stitch, oklch(0.88 0.05 82 / 0.8));
border-style: dashed;
border-width: var(--bevel-stitch-width);
filter: drop-shadow(0 1px 0 var(--bevel-shade)) }
.bevel-fill { background-color: var(--bevel-fill);
background-image: linear-gradient(to bottom, oklch(1 0 0 / 0.55), transparent 55%, oklch(0 0 0 / 0.18));
box-shadow: 0 0 6px -1px var(--bevel-fill) }
.bevel-led { background-color: var(--bevel-led);
background-image: radial-gradient(circle at 35% 30%, oklch(1 0 0 / 0.85), transparent 45%);
box-shadow:
    0 0 6px var(--bevel-led),
    inset 0 -1px 1px oklch(0 0 0 / 0.35),
    0 1px 0 var(--bevel-highlight) }
.bevel-paper { background-color: var(--bevel-paper);
background-image: var(--bevel-fibre);
background-size: 240px 240px;
color: var(--bevel-paper-foreground);
box-shadow:
    0 1px 1px var(--bevel-cast),
    0 6px 14px -4px var(--bevel-cast) }
.bevel-ink { color: var(--bevel-ink, var(--bevel-ink-red));
border-color: currentColor;
mix-blend-mode: multiply;
mask-image: var(--bevel-ink-texture);
mask-size: 160px 160px }
.bevel-glass { pointer-events: none;
background-image: linear-gradient(165deg, var(--bevel-highlight-strong) 0%, transparent 38%, transparent 70%, var(--bevel-shade) 100%) }
[data-bevel-family="leather"] {
  --bevel-cast: oklch(0.25 0.03 50 / 0.22);
}
[data-bevel-family="paper"] {
  --bevel-cast: oklch(0.3 0.01 250 / 0.16);
}
.dark :is([data-bevel-family="leather"], [data-bevel-family="paper"]) {
  --bevel-cast: oklch(0 0 0 / 0.55);
}
.bevel-ruled { background-color: var(--bevel-sheet, var(--bevel-paper));
background-image:
    linear-gradient(
      to right,
      transparent calc(var(--bevel-rule-margin) - 1px),
      var(--bevel-sheet-margin, var(--bevel-paper-margin)) calc(var(--bevel-rule-margin) - 1px) calc(var(--bevel-rule-margin) + 1px),
      transparent calc(var(--bevel-rule-margin) + 1px)
    ),
    repeating-linear-gradient(
      to bottom,
      transparent 0 calc(var(--bevel-rule-height) - 1px),
      var(--bevel-sheet-rule, var(--bevel-paper-rule)) calc(var(--bevel-rule-height) - 1px) var(--bevel-rule-height)
    ),
    var(--bevel-fibre);
background-size: 100% 100%, 100% 100%, 240px 240px;
background-attachment: local;
color: var(--bevel-paper-foreground);
box-shadow:
    0 1px 1px var(--bevel-cast),
    0 6px 14px -4px var(--bevel-cast) }

/* styles/toggle-lever.css */
:root {
  --toggle-lever-plate: oklch(0.88 0.004 260);
  --toggle-lever-plate-edge: oklch(0.68 0.006 260);
  --toggle-lever-print: oklch(0.42 0.01 260);
  --toggle-lever-print-lit: oklch(0.2 0.01 260);
  --toggle-lever-print-size: 0.5625rem;
  --toggle-lever-chrome: oklch(0.97 0.003 260);
  --toggle-lever-chrome-shaft: oklch(0.8 0.004 260);
  --toggle-lever-chrome-edge: oklch(0.55 0.006 260);
  --toggle-lever-bushing: oklch(0.6 0.006 260);
  --toggle-lever-lamp-off: oklch(0.55 0.01 260);
  --toggle-lever-lamp-on: oklch(0.8 0.17 145);
  --toggle-lever-focus: oklch(0.76 0.15 68);
  --toggle-lever-cast: 0 1px 0.5px oklch(0 0 0 / 0.45);
  --toggle-lever-glint: oklch(1 0 0);
  --toggle-lever-lamp-shade: oklch(0 0 0 / 0.35);
  --toggle-lever-throw: 1.5rem;
  --toggle-lever-reach: 0.6875rem;
}

.dark {
  --toggle-lever-plate: oklch(0.34 0.006 260);
  --toggle-lever-plate-edge: oklch(0.22 0.006 260);
  --toggle-lever-print: oklch(0.66 0.01 260);
  --toggle-lever-print-lit: oklch(0.95 0.005 260);
  --toggle-lever-bushing: oklch(0.24 0.006 260);
  --toggle-lever-lamp-off: oklch(0.3 0.01 260);
}

[data-slot="toggle-lever"] {
  --bevel-material: var(--toggle-lever-plate);
  --bevel-material-edge: var(--toggle-lever-plate-edge);
  --bevel-led: var(--toggle-lever-lamp-off);
}
[data-slot="toggle-lever"][data-checked] {
  --bevel-led: var(--toggle-lever-lamp-on);
}
[data-slot="toggle-lever"]:not([data-checked]) [data-slot="toggle-lever-lamp"] {
  box-shadow:
    inset 0 -1px 1px var(--toggle-lever-lamp-shade),
    0 1px 0 var(--bevel-highlight);
}
.toggle-lever-print { font-size: var(--toggle-lever-print-size);
font-weight: 700;
line-height: 1;
letter-spacing: var(--bevel-tracking-label);
text-transform: uppercase;
color: var(--toggle-lever-print);
text-shadow: var(--bevel-deboss) }
[data-slot="toggle-lever"][data-checked] [data-side="on"],
[data-slot="toggle-lever"][data-unchecked] [data-side="off"] {
  color: var(--toggle-lever-print-lit);
}
.toggle-lever-bat { filter: drop-shadow(var(--toggle-lever-cast)) }
.toggle-lever-ball { background-color: var(--toggle-lever-chrome);
background-image: radial-gradient(circle at 35% 30%, var(--toggle-lever-glint), transparent 55%);
box-shadow: inset 0 0 0 0.5px var(--toggle-lever-chrome-edge) }
.toggle-lever-bushing { background-color: var(--toggle-lever-bushing);
background-image: radial-gradient(circle at 50% 35%, var(--bevel-highlight-strong), transparent 60%);
box-shadow:
    inset 0 0 0 1px var(--toggle-lever-chrome-edge),
    0 1px 0 var(--bevel-highlight) }

@media (forced-colors: active) {
  [data-slot="toggle-lever"] {
    border: 1px solid CanvasText;
  }
  [data-slot="toggle-lever-bat"] > * {
    background: CanvasText;
  }
  [data-slot="toggle-lever"][data-checked] [data-slot="toggle-lever-lamp"] {
    background: Highlight;
  }
}
`
if (typeof document !== "undefined" && !document.getElementById(BEVEL_STYLE_ID)) {
  const style = document.createElement("style")
  style.id = BEVEL_STYLE_ID
  style.textContent = BEVEL_CSS
  document.head.appendChild(style)
}

/* ---- lib/feedback.ts ---- */
/*
 * Opt-in sound and haptics for Bevel controls.
 *
 *   <BevelFeedback sound haptics>…</BevelFeedback>
 *   const { click, detent, thunk, toggle } = useBevelFeedback()
 *
 * Off by default, and a no-op outside the provider: components call the hook
 * unconditionally and stay silent unless an app turns feedback on. Sounds are
 * synthesised with the Web Audio API (short filtered noise bursts and a low
 * thump), no audio files. The AudioContext is created on the first sound,
 * which always comes from a user gesture, so browsers allow it to start.
 * Haptics use navigator.vibrate where it exists (Android); elsewhere they do
 * nothing.
 */

type FeedbackSound = "click" | "detent" | "thunk" | "toggle"

type BevelFeedbackValue = {
  /** A button or key going down. */
  click: () => void
  /** A rotary detent or a small step: the lightest tick. */
  detent: () => void
  /** Something heavy landing: a breaker, a plug seating, a punch clock. */
  thunk: () => void
  /** A switch snapping over. */
  toggle: () => void
}

type BevelFeedbackProps = {
  /** Play sounds. Default off. */
  sound?: boolean
  /** Vibrate on devices that can. Default off. */
  haptics?: boolean
  /** 0 to 1. */
  volume?: number
  children?: React.ReactNode
}

const noop = () => {}
const silent: BevelFeedbackValue = { click: noop, detent: noop, thunk: noop, toggle: noop }

const BevelFeedbackContext = React.createContext<BevelFeedbackValue>(silent)

/* One AudioContext for the page, made on first use. */
let audio: AudioContext | null = null
let noise: AudioBuffer | null = null

function context() {
  if (typeof window === "undefined") return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!audio) {
    audio = new Ctor()
    // Half a second of white noise, reused by every burst.
    noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.5), audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (audio.state === "suspended") void audio.resume()
  return audio
}

/** A burst of band-passed noise that dies away: the body of every click. */
function burst(ctx: AudioContext, at: number, { freq, q, length, gain }: { freq: number; q: number; length: number; gain: number }) {
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = "bandpass"
  filter.frequency.value = freq
  filter.Q.value = q
  const env = ctx.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(env).connect(ctx.destination)
  source.start(at, Math.random() * 0.4, length + 0.01)
}

/** A falling sine: weight behind a click. */
function thump(ctx: AudioContext, at: number, { from, to, length, gain }: { from: number; to: number; length: number; gain: number }) {
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  const env = ctx.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(env).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + length + 0.01)
}

const recipes: Record<FeedbackSound, (ctx: AudioContext, volume: number) => void> = {
  click: (ctx, v) => {
    const t = ctx.currentTime
    burst(ctx, t, { freq: 3200, q: 1.2, length: 0.012, gain: 0.5 * v })
  },
  detent: (ctx, v) => {
    const t = ctx.currentTime
    burst(ctx, t, { freq: 5200, q: 2, length: 0.006, gain: 0.35 * v })
  },
  toggle: (ctx, v) => {
    // The lever leaves one contact and snaps onto the other.
    const t = ctx.currentTime
    burst(ctx, t, { freq: 2600, q: 1.4, length: 0.008, gain: 0.3 * v })
    burst(ctx, t + 0.022, { freq: 3800, q: 1.4, length: 0.014, gain: 0.55 * v })
  },
  thunk: (ctx, v) => {
    const t = ctx.currentTime
    thump(ctx, t, { from: 140, to: 50, length: 0.09, gain: 0.7 * v })
    burst(ctx, t, { freq: 900, q: 0.8, length: 0.03, gain: 0.45 * v })
  },
}

const vibrations: Record<FeedbackSound, number | number[]> = {
  click: 8,
  detent: 4,
  toggle: [6, 24, 8],
  thunk: 22,
}

/**
 * Turns on sound and haptics for every Bevel control inside it. Both are off
 * unless you pass them, so a settings toggle can drive this directly.
 */
function BevelFeedback({ sound = false, haptics = false, volume = 0.6, children }: BevelFeedbackProps) {
  const value = React.useMemo<BevelFeedbackValue>(() => {
    if (!sound && !haptics) return silent
    const play = (kind: FeedbackSound) => () => {
      if (sound) {
        const ctx = context()
        if (ctx) recipes[kind](ctx, Math.min(1, Math.max(0, volume)))
      }
      if (haptics && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(vibrations[kind])
    }
    return { click: play("click"), detent: play("detent"), thunk: play("thunk"), toggle: play("toggle") }
  }, [sound, haptics, volume])
  return React.createElement(BevelFeedbackContext.Provider, { value }, children)
}

/** click, detent, thunk and toggle. Silent outside <BevelFeedback> or when it's off. */
function useBevelFeedback() {
  return React.useContext(BevelFeedbackContext)
}

/* ---- components/toggle-lever.tsx ---- */
type ToggleLeverProps = Omit<SwitchPrimitive.Root.Props, "children"> & {
  /** md prints OFF and ON on the plate; sm is the lever and lamp alone, for dense rows. */
  size?: "sm" | "md"
}

/**
 * An everyday on/off switch, as a bat-handle toggle on a small plate. The
 * lever swings through the bushing toward the side that's on, settling with
 * a little spring, and a lamp beside it lights. A Base UI Switch: Space
 * flips it.
 */
function ToggleLever({ className, size = "md", onCheckedChange, ...props }: ToggleLeverProps) {
  const feedback = useBevelFeedback()
  return (
    <SwitchPrimitive.Root
      data-slot="toggle-lever"
      data-size={size}
      onCheckedChange={(checked, details) => {
        feedback.toggle()
        onCheckedChange?.(checked, details)
      }}
      className={cn(
        "bevel-metal inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-(--bevel-radius-xs) px-1.5 select-none",
        "outline-none focus-visible:ring-2 focus-visible:ring-(--toggle-lever-focus) focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        "in-data-[slot=toggle-lever-field]:col-start-2 in-data-[slot=toggle-lever-field]:row-span-2 in-data-[slot=toggle-lever-field]:row-start-1 in-data-[slot=toggle-lever-field]:self-center",
        className
      )}
      {...props}
    >
      {size === "md" && (
        <span aria-hidden data-slot="toggle-lever-legend" data-side="off" className="toggle-lever-print">
          Off
        </span>
      )}
      <span aria-hidden data-slot="toggle-lever-throw" className="relative h-full w-(--toggle-lever-throw)">
        <SwitchPrimitive.Thumb
          data-slot="toggle-lever-bat"
          className={cn(
            "toggle-lever-bat absolute top-1/2 left-1/2 flex h-2 w-(--toggle-lever-reach) origin-left -translate-y-1/2 items-center",
            // Off points left, on points right: the bat swings out toward you and over, foreshortening on the way.
            "-scale-x-100 data-checked:scale-x-100",
            "transition-[scale] duration-(--bevel-duration-move) ease-(--bevel-ease-spring) motion-reduce:transition-none"
          )}
        >
          <span className="h-1 flex-1 rounded-full bg-(--toggle-lever-chrome-shaft)" />
          <span className="toggle-lever-ball size-2 shrink-0 rounded-full" />
        </SwitchPrimitive.Thumb>
        <span data-slot="toggle-lever-bushing" className="toggle-lever-bushing absolute top-1/2 left-1/2 size-2.5 -translate-1/2 rounded-full" />
      </span>
      {size === "md" && (
        <span aria-hidden data-slot="toggle-lever-legend" data-side="on" className="toggle-lever-print">
          On
        </span>
      )}
      <span aria-hidden data-slot="toggle-lever-lamp" className="bevel-led size-1.5 shrink-0 rounded-full" />
    </SwitchPrimitive.Root>
  )
}

/**
 * A settings row: label and description on the left, the lever on the right.
 * Base UI Field, so the label names the switch and the description describes it.
 */
function ToggleLeverField({ className, ...props }: Field.Root.Props) {
  return (
    <Field.Root
      data-slot="toggle-lever-field"
      className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5", className)}
      {...props}
    />
  )
}

function ToggleLeverLabel({ className, ...props }: Field.Label.Props) {
  return (
    <Field.Label
      data-slot="toggle-lever-label"
      className={cn("col-start-1 text-sm font-medium text-foreground", className)}
      {...props}
    />
  )
}

function ToggleLeverDescription({ className, ...props }: Field.Description.Props) {
  return (
    <Field.Description
      data-slot="toggle-lever-description"
      className={cn("col-start-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

export { ToggleLever, ToggleLeverField, ToggleLeverLabel, ToggleLeverDescription }
export type { ToggleLeverProps }
