"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-attach-bloom")) {
  const style = document.createElement("style")
  style.id = "chatcn-attach-bloom"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface AttachBloomItem {
  id: string
  label: string
  icon?: React.ReactNode
  /** A short hint on the right, such as a shortcut or a limit. */
  hint?: string
  onSelect?: () => void
  disabled?: boolean
}

export interface AttachBloomProps extends Omit<React.ComponentProps<"div">, "children"> {
  items: AttachBloomItem[]
  /** Accessible name of the trigger. Default "Add files and more". */
  label?: string
  /** Which side the menu opens toward. Default `top`, for a composer at the bottom. */
  side?: "top" | "bottom"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

const ROW = 40

/**
 * The composer's plus, opening like a flower. The plus turns a quarter into a cross, and the
 * menu blooms out of the button itself: its surface grows as a circle centred on the plus until it
 * covers the menu, and the options rise into it one after another. Closing runs the bloom back
 * into the button, faster. Arrow keys move, Enter picks, Escape and Tab close and give focus back.
 */
export function AttachBloom({
  items,
  label = "Add files and more",
  side = "top",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: AttachBloomProps) {
  const reduced = useReducedMotion()
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const [shown, setShown] = React.useState(open)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const id = React.useId()

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )

  // Mount on open, play the bloom; on close play it back, then unmount.
  React.useEffect(() => {
    if (open) setShown(true)
  }, [open])

  React.useLayoutEffect(() => {
    const panel = panelRef.current
    const trigger = triggerRef.current
    if (!panel || !trigger || !shown) return
    const p = panel.getBoundingClientRect()
    const t = trigger.getBoundingClientRect()
    const cx = t.left + t.width / 2 - p.left
    const cy = t.top + t.height / 2 - p.top
    const far = Math.hypot(Math.max(cx, p.width - cx), Math.max(cy, p.height - cy))
    const closed = `circle(${t.width / 2}px at ${cx}px ${cy}px)`
    const opened = `circle(${far + 2}px at ${cx}px ${cy}px)`
    if (open) {
      if (reduced) {
        panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
      } else {
        // The start goes inline too, so the panel never paints once fully open before the bloom.
        panel.style.clipPath = closed
        panel
          .animate([{ clipPath: closed }, { clipPath: opened }], {
            duration: 300,
            easing: MICRO_EASE.out,
          })
          .finished.then(() => {
            panel.style.clipPath = ""
          })
          .catch(() => {})
        itemRefs.current.forEach((el, i) => {
          el?.animate(
            [
              {
                opacity: 0,
                transform: `translateY(${side === "top" ? 8 : -8}px)`,
                filter: "blur(2px)",
              },
              { opacity: 1, transform: "none", filter: "blur(0)" },
            ],
            {
              duration: 260,
              delay: 40 + (side === "top" ? items.length - 1 - i : i) * 35,
              easing: MICRO_EASE.out,
              fill: "backwards",
            },
          )
        })
      }
      return
    }
    const anim = panel.animate(
      reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ clipPath: opened }, { clipPath: closed }],
      { duration: reduced ? 100 : 200, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    )
    anim.finished.then(() => setShown(false)).catch(() => {})
    return () => anim.cancel()
  }, [open, shown, reduced, side, items.length])

  // Focus moves into the menu only when the person opened it here (opening from code, a tour or
  // a demo never steals focus). Pressing outside closes it.
  const userOpened = React.useRef(false)
  React.useEffect(() => {
    if (!open) return
    if (userOpened.current) {
      userOpened.current = false
      const first = itemRefs.current.findIndex((el) => el && !el.disabled)
      requestAnimationFrame(() => itemRefs.current[side === "top" ? lastEnabled() : first]?.focus())
    }
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  function lastEnabled() {
    for (let i = itemRefs.current.length - 1; i >= 0; i--) {
      if (itemRefs.current[i] && !itemRefs.current[i]?.disabled) return i
    }
    return 0
  }

  const move = (from: number, dir: number) => {
    const n = items.length
    for (let k = 1; k <= n; k++) {
      const i = (from + dir * k + n) % n
      const el = itemRefs.current[i]
      if (el && !el.disabled) {
        el.focus()
        return
      }
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="attach-bloom"
      data-open={open ? "" : undefined}
      className={cn("relative inline-flex", className)}
      {...props}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={shown ? id : undefined}
        onClick={() => {
          userOpened.current = !open
          setOpen(!open)
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault()
            userOpened.current = true
            setOpen(true)
          }
        }}
        className={cn(
          "chatcn-focus border-(color:--chatcn-border) text-(color:--chatcn-fg-muted) relative z-10 grid size-8 place-items-center rounded-full border",
          "ease-(--chatcn-ease-out) hover:bg-(color:--chatcn-fill) hover:text-(color:--chatcn-fg) transition-[background-color,color,border-color] duration-150",
          open && "text-(color:--chatcn-fg) border-transparent",
          "after:absolute after:-inset-1.5 after:content-[''] pointer-fine:after:hidden",
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn(
            "ease-(--chatcn-ease-out) size-4 transition-[rotate] duration-300 motion-reduce:transition-none",
            open ? "rotate-45" : "rotate-0",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
        >
          <path d="M12 5V19M5 12H19" />
        </svg>
      </button>
      {shown ? (
        <div
          ref={panelRef}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={(e) => {
            const i = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement)
            if (e.key === "ArrowDown") {
              e.preventDefault()
              move(i, 1)
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              move(i, -1)
            } else if (e.key === "Home") {
              e.preventDefault()
              move(-1, 1)
            } else if (e.key === "End") {
              e.preventDefault()
              move(items.length, -1)
            } else if (e.key === "Escape") {
              e.preventDefault()
              setOpen(false)
              triggerRef.current?.focus()
            } else if (e.key === "Tab") {
              setOpen(false)
            }
          }}
          className={cn(
            "bg-(color:--chatcn-card) border-(color:--chatcn-border) shadow-(--chatcn-shadow-lg) rounded-(--chatcn-radius-xl) absolute start-0 z-0 flex w-60 flex-col border p-1",
            side === "top" ? "bottom-0 pb-10" : "top-0 pt-10",
          )}
          style={{ marginInlineStart: -5, marginBlock: -5 }}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              onClick={() => {
                item.onSelect?.()
                setOpen(false)
                triggerRef.current?.focus()
              }}
              className={cn(
                "rounded-(--chatcn-radius-md) text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) flex items-center gap-2.5 px-2.5 text-start",
                "hover:bg-(color:--chatcn-fill) focus-visible:bg-(color:--chatcn-fill) transition-colors duration-150 outline-none disabled:opacity-45 forced-colors:focus-visible:outline-2",
              )}
              style={{ minHeight: ROW }}
            >
              {item.icon ? (
                <span className="text-(color:--chatcn-fg-muted) grid size-4 shrink-0 place-items-center [&_svg]:size-4">
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.hint ? (
                <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem] shrink-0 tabular-nums">
                  {item.hint}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default AttachBloom
