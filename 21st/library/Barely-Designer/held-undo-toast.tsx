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

export interface HeldUndoToastProps {
  /** Show the toast. Going from false to true (or a new `label` while open) starts a fresh countdown. */
  open: boolean
  /** What was removed, e.g. `"Trip packing list" removed`. Also announced to screen readers. */
  label: string
  /** How long the delete is held before it is final, in ms. */
  duration?: number
  /** Called when Undo is pressed (or Ctrl/Cmd+Z while open). Restore the item and set `open` to false. */
  onUndo: () => void
  /** Called once when the countdown ends. Delete for real and set `open` to false. */
  onCommit?: () => void
  undoLabel?: string
  pausedLabel?: string
  className?: string
}

export function HeldUndoToast({
  open,
  label,
  duration = 5000,
  onUndo,
  onCommit,
  undoLabel = "Undo",
  pausedLabel = "Paused",
  className,
}: HeldUndoToastProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const toast = React.useRef<HTMLDivElement>(null)
  const bar = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<gsap.core.Tween | null>(null)
  const hover = React.useRef(false)
  const focus = React.useRef(false)
  const seconds = Math.ceil(duration / 1000)
  const [left, setLeft] = React.useState(seconds)
  const [paused, setPaused] = React.useState(false)
  const [shown, setShown] = React.useState(open)
  const cb = React.useRef({ onUndo, onCommit })
  cb.current = { onUndo, onCommit }

  const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const sync = () => {
    const hold = hover.current || focus.current
    setPaused(hold)
    if (hold) timer.current?.pause()
    else timer.current?.resume()
  }

  useGSAP(
    () => {
      const el = toast.current
      if (!el) return
      timer.current?.kill()
      if (!open) {
        if (reduced()) setShown(false)
        else gsap.to(el, { y: 8, autoAlpha: 0, duration: 0.16, ease: "power2.in", onComplete: () => setShown(false) })
        return
      }
      setShown(true)
      setLeft(seconds)
      focus.current = el.contains(document.activeElement)
      const still = reduced()
      if (still) gsap.set(el, { y: 0, scale: 1, autoAlpha: 1 })
      else gsap.fromTo(el, { y: 16, scale: 0.96, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.32, ease: "power3.out" })
      const p = { v: 1 }
      if (bar.current) gsap.set(bar.current, { scaleX: 1 })
      timer.current = gsap.to(p, {
        v: 0,
        duration: duration / 1000,
        ease: "none",
        onUpdate: () => {
          if (!still && bar.current) gsap.set(bar.current, { scaleX: p.v })
          setLeft(Math.max(1, Math.ceil((p.v * duration) / 1000)))
        },
        onComplete: () => cb.current.onCommit?.(),
      })
      sync()
    },
    { dependencies: [open, label, duration], scope: root },
  )

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault()
        cb.current.onUndo()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div ref={root} className={cn("pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4", className)}>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {open ? `${label}. ${undoLabel} is available for ${seconds} seconds.` : ""}
      </div>
      <div
        ref={toast}
        hidden={!shown}
        onPointerEnter={() => ((hover.current = true), sync())}
        onPointerLeave={() => ((hover.current = false), sync())}
        onFocus={() => ((focus.current = true), sync())}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
          focus.current = false
          sync()
        }}
        className="pointer-events-auto relative flex w-full max-w-[420px] items-center gap-3 overflow-hidden rounded-xl border border-transparent bg-[#17181B] py-2 pl-4 pr-2 text-[#F2F2EE] shadow-[0_12px_32px_-12px_rgba(20,21,24,0.45)] dark:border-[#4A4D54] dark:bg-[#1F2125]"
        style={{ visibility: "hidden" }}
      >
        <p className="min-w-0 flex-1 truncate text-[15px] leading-6">{label}</p>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5 font-mono text-[13px] tabular-nums text-[#B4B6BC]">
          {paused ? (
            <>
              <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                <rect x="1" y="1" width="3" height="10" fill="currentColor" />
                <rect x="6" y="1" width="3" height="10" fill="currentColor" />
              </svg>
              {pausedLabel}
            </>
          ) : (
            `${left}s`
          )}
        </span>
        <button
          type="button"
          onClick={() => cb.current.onUndo()}
          aria-keyshortcuts="Control+Z Meta+Z"
          className="h-10 shrink-0 rounded-lg bg-[#D7F25C] px-4 text-[15px] font-semibold text-[#17181B] transition-[transform,background-color] duration-150 ease-out hover:bg-[#E4F78C] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-[#D7F25C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17181B] dark:focus-visible:ring-offset-[#1F2125]"
        >
          {undoLabel}
        </button>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] motion-reduce:hidden">
          <div ref={bar} className="h-full w-full origin-left bg-[#D7F25C]" />
        </div>
      </div>
    </div>
  )
}

export default HeldUndoToast
