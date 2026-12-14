"use client"

import * as React from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

gsap.registerPlugin(useGSAP)

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type SaveState = "idle" | "saving" | "saved" | "failed"

export interface HonestSaveButtonProps extends Omit<React.ComponentProps<"button">, "onClick" | "children"> {
  /** Resolve when the save worked, reject (throw) when it did not. */
  onSave: () => Promise<void>
  idleLabel?: string
  savingLabel?: string
  savedLabel?: string
  /** Shown on the pill while it shakes, before it turns into the retry action. */
  failedLabel?: string
  retryLabel?: string
  /** Quiet line under the pill after a failed save. */
  errorMessage?: string
  /** Return from "Saved" to idle after this many ms. `null` keeps "Saved" on screen. */
  savedResetMs?: number | null
  /** Keep the saving ring on screen at least this long, so a fast save doesn't flicker. */
  minSavingMs?: number
  onStateChange?: (state: SaveState) => void
}

// Where the timeline rests for each state (used to resync after a reduced-motion change).
const REST: Record<SaveState, string> = { idle: "press", saving: "saving", saved: "savedEnd", failed: "failedEnd" }
// How far the face sinks into its solid lip, in px (must match the lip depth below).
const DEPTH = 6

const slot = "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 whitespace-nowrap"

export function HonestSaveButton({
  onSave,
  idleLabel = "Save changes",
  savingLabel = "Saving",
  savedLabel = "Saved",
  failedLabel = "Not saved",
  retryLabel = "Retry",
  errorMessage = "Couldn't save. Your edits are kept.",
  savedResetMs = 2400,
  minSavingMs = 500,
  onStateChange,
  className,
  disabled,
  onPointerDown,
  onPointerLeave,
  ref,
  ...props
}: HonestSaveButtonProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const tl = React.useRef<gsap.core.Timeline | null>(null)
  const scrub = React.useRef<gsap.core.Tween | null>(null)
  const pressed = React.useRef(false)
  const stateRef = React.useRef<SaveState>("idle")
  const resetTimer = React.useRef<number | undefined>(undefined)
  const [state, setStateRaw] = React.useState<SaveState>("idle")
  const [failedBefore, setFailedBefore] = React.useState(false)

  const setState = (s: SaveState) => {
    stateRef.current = s
    setStateRaw(s)
    onStateChange?.(s)
  }

  // One timeline, five labelled segments: press → pressed → saving | saved → savedEnd | reset → idle | failed → failedEnd.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
        const reduce = Boolean(ctx.conditions?.reduce)
        const q = gsap.utils.selector(root)
        const [btn] = q("button")
        const [face] = q("[data-part=face]")
        const [rest, saving, saved, failed] = ["rest", "saving", "saved", "failed"].map((p) => q(`[data-part=${p}]`)[0])
        const [ring] = q("[data-part=ring]")
        const [check] = q("[data-part=check]")
        const lift = reduce ? 0 : 5
        const t = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
        const hide = (el: Element, at: string) =>
          t.fromTo(el, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -lift, duration: reduce ? 0.12 : 0.16, ease: "power2.in", immediateRender: false }, at)
        const show = (el: Element, at: string) =>
          t.fromTo(el, { autoAlpha: 0, y: lift }, { autoAlpha: 1, y: 0, duration: reduce ? 0.15 : 0.3, immediateRender: false }, at)

        // The face sinks straight down into the solid lip, then springs back up.
        t.addLabel("press")
        if (!reduce) t.fromTo(face, { y: 0 }, { y: DEPTH, duration: 0.09, ease: "power2.out", immediateRender: false })
        t.addLabel("pressed", reduce ? 0 : 0.09)
        if (!reduce) t.to(face, { y: 0, duration: 0.26 }, "pressed")
        hide(rest, "pressed")
        show(saving, "pressed+=0.08")
        if (!reduce) t.fromTo(ring, { scale: 0.6 }, { scale: 1, duration: 0.4, immediateRender: false }, "pressed+=0.08")
        t.addLabel("saving")

        t.addLabel("saved", "+=0.05")
        t.set([rest, failed], { autoAlpha: 0 }, "saved")
        hide(saving, "saved")
        show(saved, "saved+=0.1")
        t.fromTo(check, { strokeDashoffset: reduce ? 0 : 1.1 }, { strokeDashoffset: 0, duration: reduce ? 0.01 : 0.36, ease: "power2.out", immediateRender: false }, "saved+=0.16")
        t.addLabel("savedEnd")

        t.addLabel("reset", "+=0.05")
        t.set([saving, failed], { autoAlpha: 0 }, "reset")
        hide(saved, "reset")
        show(rest, "reset+=0.1")
        t.addLabel("idle")

        t.addLabel("failed", "+=0.05")
        t.set([rest, saved], { autoAlpha: 0 }, "failed")
        hide(saving, "failed")
        show(failed, "failed+=0.08")
        // One short, damped shake of the whole pill (face + lip): a nudge, not an alarm.
        if (!reduce) t.to(btn, { keyframes: { x: [0, -6, 5, -3, 1.5, 0], easeEach: "sine.inOut" }, duration: 0.42, ease: "none" }, "failed+=0.12")
        hide(failed, "failed+=0.72")
        show(rest, "failed+=0.8")
        t.addLabel("failedEnd")

        t.seek(REST[stateRef.current])
        tl.current = t
        return () => {
          tl.current = null
        }
      })
    },
    { scope: root },
  )

  React.useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  const play = (from: string, to: string) => {
    scrub.current?.kill()
    scrub.current = tl.current?.tweenFromTo(from, to) ?? null
  }

  const busy = state === "saving"

  const run = async () => {
    if (busy || disabled) return
    window.clearTimeout(resetTimer.current)
    play(pressed.current ? "pressed" : "press", "saving")
    pressed.current = false
    setState("saving")
    const started = performance.now()
    const wait = () => new Promise((r) => setTimeout(r, Math.max(0, minSavingMs - (performance.now() - started))))
    try {
      await onSave()
      await wait()
      setFailedBefore(false)
      setState("saved")
      play("saved", "savedEnd")
      if (savedResetMs != null) {
        resetTimer.current = window.setTimeout(() => {
          setState("idle")
          play("reset", "idle")
        }, savedResetMs)
      }
    } catch {
      await wait()
      setFailedBefore(true)
      setState("failed")
      play("failed", "failedEnd")
    }
  }

  const announce = state === "saving" ? savingLabel : state === "saved" ? savedLabel : state === "failed" ? `${failedLabel}. ${errorMessage}` : ""

  return (
    <div ref={root} data-state={state} className="inline-flex flex-col items-center gap-3">
      <button
        ref={ref}
        type="button"
        data-state={state}
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        onPointerDown={(e) => {
          onPointerDown?.(e)
          if (busy || disabled || e.button !== 0) return
          pressed.current = true
          play("press", "pressed")
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          if (!pressed.current) return
          pressed.current = false
          play("pressed", "press")
        }}
        onClick={run}
        className={cn(
          // The button is the whole object: a solid ink lip with the face sitting DEPTH px above it.
          "group relative inline-grid cursor-pointer rounded-full pb-[6px] select-none outline-none focus-visible:ring-2 focus-visible:ring-[#141413] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F4F2EE]",
          "dark:focus-visible:ring-[#F4F2EE] dark:focus-visible:ring-offset-[#141413]",
          "aria-busy:cursor-progress disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="absolute inset-x-0 top-[6px] bottom-0 rounded-full bg-[#141413] dark:bg-[#F4F2EE]" />
        <span
          data-part="face"
          className={cn(
            "relative grid h-14 min-w-48 place-items-center rounded-full border-[1.5px] px-9 font-mono text-base leading-none font-normal",
            "border-[#141413] bg-[#F4F2EE] text-[#141413]",
            "dark:border-[#F4F2EE] dark:bg-[#1C1B19] dark:text-[#F4F2EE]",
          )}
        >
          <span data-part="rest" className={slot}>
            {failedBefore ? retryLabel : idleLabel}
          </span>
          <span data-part="saving" aria-hidden="true" className={cn(slot, "invisible opacity-0")}>
            {/* GSAP scales the wrapper; CSS spins the svg, so the two transforms never fight. */}
            <span data-part="ring" className="inline-flex">
              <svg viewBox="0 0 16 16" className="size-4 motion-safe:animate-spin motion-safe:[animation-duration:900ms]">
                <circle cx="8" cy="8" r="6" fill="none" strokeWidth="1.75" className="stroke-current opacity-20" />
                <circle cx="8" cy="8" r="6" fill="none" strokeWidth="1.75" strokeLinecap="round" pathLength={1} strokeDasharray="0.28 1" className="stroke-current" />
              </svg>
            </span>
            {savingLabel}
          </span>
          <span data-part="saved" aria-hidden="true" className={cn(slot, "invisible opacity-0")}>
            <svg viewBox="0 0 16 16" className="size-4">
              <path data-part="check" d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1.1} className="stroke-current" />
            </svg>
            {savedLabel}
          </span>
          <span data-part="failed" aria-hidden="true" className={cn(slot, "invisible opacity-0")}>
            <AlertMark />
            {failedLabel}
          </span>
        </span>
      </button>
      <p className="min-h-5 text-center font-mono text-[13px] leading-5 text-[#595650] dark:text-[#A8A39A]">
        <span role="status" aria-live="polite" className="sr-only">
          {announce}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "inline-block transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
            failedBefore ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
          )}
        >
          {errorMessage}
        </span>
      </p>
    </div>
  )
}

function AlertMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[#B42318] dark:text-[#F87171]">
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.75v4M8 11.1v.15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export default HonestSaveButton
