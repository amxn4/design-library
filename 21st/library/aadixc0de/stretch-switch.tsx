"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-alpha-300:oklch(0 0 0 / 0.08);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-on-media:oklch(1 0 0);--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-900), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08)}.dark{--chatcn-alpha-300:oklch(1 0 0 / 0.09);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-on-media:oklch(1 0 0);--chatcn-shadow-input-focus:0 0 0 1px var(--chatcn-gray-800), 0 0 0 4px var(--chatcn-alpha-300);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5)}@keyframes chatcn-rise { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-stretch-switch")) {
  const style = document.createElement("style")
  style.id = "chatcn-stretch-switch"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface StretchSwitchProps
  extends Omit<React.ComponentProps<"button">, "children" | "onChange" | "defaultChecked"> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** The flood colour. Default the theme's blue. */
  color?: string
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

const readReduced = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED).matches

/** True when the person asked for less motion. Movement goes; short fades stay. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

interface FrameLoop {
  /** Runs frames again, for a new target, a press or a prop. */
  wake: () => void
  stop: () => void
}

/** A component's frame loop, woken on every render: a new prop may need new frames. */
function useFrameLoop() {
  const ref = React.useRef<FrameLoop | null>(null)
  React.useEffect(() => {
    ref.current?.wake()
  })
  return ref
}

const TW = 64

const TH = 38

const P = 3

const D = 32

const C1 = TW - P - D / 2

const C0 = P + D / 2

/** A token as the canvas paints it: custom properties compute to their resolved colour. */
const tokenOf = (el: Element, name: string, fallback: string) =>
  getComputedStyle(el).getPropertyValue(name).trim() || fallback

const BAND = 26

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

/** What a person (or a demo) does to a component that may set it moving. */
const WAKERS = [
  "pointerover",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointercancel",
  "pointerout",
  "click",
  "keydown",
  "input",
  "focusin",
  "focusout",
  "dragover",
  "drop",
] as const

/**
 * A frame loop that sleeps. `tick` runs every frame and returns whether anything is still moving.
 * Once it says no, the loop drops to one frame a second (so a theme or layout change still lands),
 * and it stops while the component is off screen. `wake()` and any event inside the component
 * bring it back at once.
 */
function createFrameLoop(el: Element, tick: (now: number) => boolean): FrameLoop {
  const root = el.closest("[data-slot]") ?? el
  let frame = 0
  let timer = 0
  let awakeUntil = 0
  let visible = true
  let stopped = false
  const run = (now: number) => {
    frame = 0
    if (stopped) return
    const moving = tick(now)
    if (stopped || !visible) return
    if (moving || now < awakeUntil) frame = requestAnimationFrame(run)
    else
      timer = window.setTimeout(() => {
        timer = 0
        if (!frame && visible && !stopped) frame = requestAnimationFrame(run)
      }, 1000)
  }
  const wake = () => {
    if (stopped) return
    // Long enough for a new target to turn into speed before the first "still moving?" counts.
    awakeUntil = performance.now() + 200
    if (frame || !visible) return
    window.clearTimeout(timer)
    timer = 0
    frame = requestAnimationFrame(run)
  }
  const seen =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          (entries) => {
            const on = entries[entries.length - 1]?.isIntersecting ?? true
            if (on === visible) return
            visible = on
            if (on) wake()
            else {
              cancelAnimationFrame(frame)
              window.clearTimeout(timer)
              frame = 0
              timer = 0
            }
          },
          { rootMargin: "64px" },
        )
  seen?.observe(root)
  for (const type of WAKERS) root.addEventListener(type, wake, { passive: true })
  wake()
  return {
    wake,
    stop() {
      stopped = true
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      seen?.disconnect()
      for (const type of WAKERS) root.removeEventListener(type, wake)
    },
  }
}

/**
 * A switch whose knob is a drop of something thick. Flip it and the knob's leading edge runs
 * ahead while the trailing edge catches up, so it stretches as it travels, hits the far wall
 * hard and wobbles back to round. The colour floods in behind it through an ordered dither with
 * a wavering front, rather than fading. Press it and the knob squashes toward where it is going;
 * drag it and it follows your finger.
 */
export function StretchSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  color = "var(--chatcn-blue)",
  className,
  disabled,
  onClick,
  ...props
}: StretchSwitchProps) {
  const reduced = useReducedMotion()
  const loopRef = useFrameLoop()
  const [inner, setInner] = React.useState(defaultChecked)
  const checked = checkedProp ?? inner
  const btnRef = React.useRef<HTMLButtonElement>(null)
  const knobRef = React.useRef<HTMLSpanElement>(null)
  const cvRef = React.useRef<HTMLCanvasElement>(null)
  // The click that ends a drag has already been answered by the drag.
  const dragged = React.useRef(false)
  const onRef = React.useRef(checked)
  onRef.current = checked
  const set = React.useRef<(v: boolean) => void>(() => {})
  set.current = (v: boolean) => {
    if (checkedProp === undefined) setInner(v)
    onCheckedChange?.(v)
  }

  React.useEffect(() => {
    const btn = btnRef.current
    const knob = knobRef.current
    const cv = cvRef.current
    const g = cv?.getContext("2d")
    if (!btn || !knob || !cv || !g) return
    const k = Math.min(3, window.devicePixelRatio || 1)
    cv.width = Math.round(TW * k)
    cv.height = Math.round(TH * k)
    const cols = 21
    const rows = 13
    const cw = TW / cols
    const ch = TH / rows
    // Cells snap to device pixels, so the dither never shows seams.
    const xs = Array.from({ length: cols + 1 }, (_, i) => Math.round(i * cw * k))
    const ys = Array.from({ length: rows + 1 }, (_, j) => Math.round(j * ch * k))
    const start = onRef.current ? C1 : C0
    const s = {
      lead: { x: start, v: 0 },
      trail: { x: start, v: 0 },
      q: { x: 0, v: 0 },
      cov: { x: onRef.current ? 1 : 0, v: 0 },
      press: { x: 0, v: 0 },
      pressed: false,
      drag: null as null | { x0: number; x: number; moved: boolean; far: number },
      phase: 0,
      drawn: -1,
    }
    let accent = tokenOf(btn, "--switch-color", "blue")
    let off = tokenOf(btn, "--chatcn-fill-active", "silver")
    let colorsAt = performance.now()
    const draw = (F: number, act: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.fillStyle = off
      g.fillRect(0, 0, cv.width, cv.height)
      if (F >= TW + BAND - 0.5 && act < 0.01) {
        g.fillStyle = accent
        g.fillRect(0, 0, cv.width, cv.height)
        return
      }
      if (F <= -BAND + 0.5 && act < 0.01) return
      g.fillStyle = accent
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * ch
        const wob =
          Math.sin(y * 0.2 + s.phase) * 3.5 * act + Math.sin(y * 0.47 - s.phase * 1.3) * 1.5 * act
        for (let i = 0; i < cols; i++) {
          const t = (F + wob - (i + 0.5) * cw) / BAND
          if (t <= 0) continue
          if (t >= 1 || t > ((BAYER[j & 3]?.[i & 3] ?? 0) + 0.5) / 16)
            g.fillRect(
              xs[i] ?? 0,
              ys[j] ?? 0,
              (xs[i + 1] ?? 0) - (xs[i] ?? 0),
              (ys[j + 1] ?? 0) - (ys[j] ?? 0),
            )
        }
      }
    }
    const step = (
      o: { x: number; v: number },
      target: number,
      kk: number,
      c: number,
      dt: number,
    ) => {
      o.v += (-kk * (o.x - target) - c * o.v) * dt
      o.x += o.v * dt
    }
    let last = performance.now()
    const tick = (now: number): boolean => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      if (now - colorsAt > 1000) {
        colorsAt = now
        accent = tokenOf(btn, "--switch-color", "blue")
        off = tokenOf(btn, "--chatcn-fill-active", "silver")
        s.drawn = -1
      }
      const isOn = onRef.current
      const target = s.drag?.moved ? clamp(s.drag.x, C0, C1) : isOn ? C1 : C0
      const dir = isOn ? 1 : -1
      if (reduced) {
        s.lead.x = s.trail.x = target
        s.lead.v = s.trail.v = s.q.x = s.q.v = 0
      } else {
        // The leading edge: stiff and stopped hard by the wall, which sets off the wobble.
        const prev = s.lead.x
        step(s.lead, target, 430, 27, dt)
        if (
          !s.drag?.moved &&
          (prev - target) * (s.lead.x - target) < 0 &&
          Math.abs(s.lead.v) > 15
        ) {
          s.q.v += Math.abs(s.lead.v) * 0.42
          s.lead.x = target
          s.lead.v = 0
        }
        step(s.trail, target, 125, 17, dt)
        step(s.q, 0, 950, 11, dt)
        s.q.x = clamp(s.q.x, -6, 8)
      }
      step(s.press, s.pressed ? 1 : 0, 700, 40, dt)
      let left = Math.min(s.lead.x, s.trail.x) - D / 2
      let right = Math.max(s.lead.x, s.trail.x) + D / 2
      const pw = s.press.x * 6
      if (dir > 0) left -= pw - s.q.x
      else right += pw - s.q.x
      left = Math.max(P - 0.5, left)
      right = Math.min(TW - P + 0.5, right)
      const sep = Math.abs(s.lead.x - s.trail.x) / (C1 - C0)
      const w = Math.max(D * 0.72, right - left)
      const h = clamp(D * (1 - 0.3 * sep) + s.q.x * 0.55 - s.press.x * 1.2, D * 0.7, D + 4)
      knob.style.width = `${w.toFixed(2)}px`
      knob.style.height = `${h.toFixed(2)}px`
      knob.style.transform = `translate(${left.toFixed(2)}px, ${((TH - h) / 2).toFixed(2)}px)`
      // The colour floods in behind the knob.
      const centre = (s.lead.x + s.trail.x) / 2
      const p = clamp((centre - C0) / (C1 - C0), 0, 1)
      if (reduced) s.cov.x = p
      else step(s.cov, p, 42, 11.5, dt)
      const act = reduced ? 0 : Math.min(1, Math.abs(s.cov.v) * 1.4)
      s.phase += dt * 9
      const F = -BAND + s.cov.x * (TW + 2 * BAND)
      const key = Math.round(F * 20) + Math.round(act * 100) * 100000
      if (key !== s.drawn || act > 0.01) {
        s.drawn = key
        draw(F, act)
      }
      const still = (o: { x: number; v: number }, to: number, x: number, v: number) =>
        Math.abs(o.x - to) < x && Math.abs(o.v) < v
      return (
        s.pressed ||
        act > 0.01 ||
        !still(s.lead, target, 0.02, 0.1) ||
        !still(s.trail, target, 0.02, 0.1) ||
        !still(s.q, 0, 0.02, 0.2) ||
        !still(s.cov, p, 0.001, 0.01) ||
        !still(s.press, s.pressed ? 1 : 0, 0.005, 0.02)
      )
    }
    const loop = createFrameLoop(btn, tick)
    loopRef.current = loop

    const localX = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect()
      return ((e.clientX - r.left) / r.width) * TW
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || btn.disabled) return
      try {
        btn.setPointerCapture(e.pointerId)
      } catch {
        // A scripted pointer has nothing to capture.
      }
      s.pressed = true
      dragged.current = false
      s.drag = { x0: localX(e), x: localX(e), moved: false, far: 0 }
    }
    const onMove = (e: PointerEvent) => {
      if (!s.drag) return
      const x = localX(e)
      s.drag.far = Math.max(s.drag.far, Math.abs(x - s.drag.x0))
      if (s.drag.far > 3) s.drag.moved = true
      s.drag.x = x - s.drag.x0 + (onRef.current ? C1 : C0)
    }
    const onUp = () => {
      const d = s.drag
      if (!d) return
      s.drag = null
      s.pressed = false
      // A press that barely moved (a finger always does) is a click, and the click answers it.
      if (d.far < 10) return
      dragged.current = true
      // Only the click of this same gesture: a touch drag sends none, and the next one is its own.
      window.setTimeout(() => {
        dragged.current = false
      }, 80)
      const next = clamp(d.x, C0, C1) > (C0 + C1) / 2
      if (next !== onRef.current) set.current(next)
    }
    const onCancel = () => {
      s.drag = null
      s.pressed = false
    }
    btn.addEventListener("pointerdown", onDown)
    btn.addEventListener("pointermove", onMove)
    btn.addEventListener("pointerup", onUp)
    btn.addEventListener("pointercancel", onCancel)
    return () => {
      loop.stop()
      btn.removeEventListener("pointerdown", onDown)
      btn.removeEventListener("pointermove", onMove)
      btn.removeEventListener("pointerup", onUp)
      btn.removeEventListener("pointercancel", onCancel)
    }
  }, [reduced])

  return (
    <button
      ref={btnRef}
      type="button"
      role="switch"
      aria-checked={checked}
      data-slot="stretch-switch"
      data-state={checked ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        // Clicks come from a mouse, a key, a label, a screen reader or a script alike.
        if (dragged.current) dragged.current = false
        else set.current(!onRef.current)
      }}
      className={cn(
        "focus-visible:shadow-(--chatcn-shadow-input-focus) relative h-[38px] w-16 shrink-0 cursor-pointer touch-none rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      style={{ ["--switch-color" as string]: color }}
      {...props}
    >
      <canvas
        ref={cvRef}
        aria-hidden
        className="absolute inset-0 h-[38px] w-16 rounded-full shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.06)]"
      />
      <span
        ref={knobRef}
        aria-hidden="true"
        className="bg-(color:--chatcn-on-media) pointer-events-none absolute top-0 left-0 size-8 rounded-full shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_1px_1px_rgba(0,0,0,0.08),0_3px_8px_rgba(0,0,0,0.12),0_6px_14px_-6px_rgba(0,0,0,0.16)] will-change-transform"
      />
    </button>
  )
}

export default StretchSwitch
