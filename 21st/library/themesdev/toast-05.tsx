"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { CircleCheck, Info, Upload, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type ToastStackTone = "success" | "info" | "neutral"

export type ToastStackItem = {
  id: string
  title: string
  message: string
  tone: ToastStackTone
  /** a short time or source line, e.g. "Just now" */
  meta?: string
}

export type ToastStackProps = {
  /** unique on the page; each toast's ids hang off it */
  id: string
  /** what the stack is called for screen readers */
  label: string
  /** controlled list, newest first; leave it out to let the stack manage itself */
  toasts?: ToastStackItem[]
  defaultToasts: ToastStackItem[]
  onToastsChange?: (toasts: ToastStackItem[]) => void
  onDismiss?: (id: string) => void
  /** how many toasts show behind the front one while collapsed */
  visible: number
  /** draws the stack in place instead of in the fixed bottom-right viewport */
  inline: boolean
  className?: string
}

const exampleToasts: ToastStackItem[] = [
  { id: "t3", title: "Invoice INV-2041 sent", message: "Harbour Studio will get it by email in a minute.", tone: "success", meta: "Just now" },
  { id: "t2", title: "12 photos uploaded", message: "They are in Spring shoot, ready to tag.", tone: "neutral", meta: "2 min ago" },
  { id: "t1", title: "New sign-in from Firefox", message: "On Windows, near Utrecht. Not you? Change your password.", tone: "info", meta: "6 min ago" },
]

export const toastStackDefaults: ToastStackProps = {
  id: "toast-stack",
  label: "Notifications",
  defaultToasts: exampleToasts,
  visible: 3,
  inline: false,
}

const GAP = 8
const PEEK = 10
const TONE = {
  success: { icon: CircleCheck, className: "text-success" },
  info: { icon: Info, className: "text-info" },
  neutral: { icon: Upload, className: "text-foreground" },
} as const

/** Toasts that pile up behind each other, offset and scaled, and fan out into a list on hover or focus. */
export function ToastStack(props: Partial<ToastStackProps>) {
  const c = { ...toastStackDefaults, ...props }
  const [inner, setInner] = useState(c.defaultToasts)
  const toasts = c.toasts ?? inner
  const [heights, setHeights] = useState<Record<string, number>>({})
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [announce, setAnnounce] = useState("")
  const listRef = useRef<HTMLOListElement>(null)
  const nodes = useRef(new Map<string, HTMLDivElement>())
  const known = useRef<Set<string> | null>(null)
  const expanded = hovered || focused

  // Announce a toast when it lands on top. The region is mounted first and filled after.
  const front = toasts[0]
  useEffect(() => {
    const before = known.current
    known.current = new Set(toasts.map((t) => t.id))
    if (front && (before === null || !before.has(front.id))) setAnnounce(`${front.title}. ${front.message}`)
  }, [front, toasts])

  // Measure each toast's natural height so the collapsed and fanned layouts can be computed.
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      const next: Record<string, number> = {}
      nodes.current.forEach((el, key) => (next[key] = el.offsetHeight))
      setHeights(next)
    })
    nodes.current.forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [toasts])

  const dismiss = (key: string) => {
    const index = toasts.findIndex((t) => t.id === key)
    const hadFocus = !!nodes.current.get(key)?.parentElement?.contains(document.activeElement)
    const next = toasts.filter((t) => t.id !== key)
    if (c.toasts === undefined) setInner(next)
    c.onToastsChange?.(next)
    c.onDismiss?.(key)
    if (!next.length) {
      setFocused(false)
      setHovered(false)
    }
    if (hadFocus && next.length) {
      const target = next[Math.min(index, next.length - 1)].id
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLButtonElement>(`[data-dismiss="${target}"]`)?.focus())
    }
  }

  const h = (key: string) => heights[key] ?? 76
  const shown = Math.min(toasts.length, c.visible)
  const frontH = front ? h(front.id) : 0
  const height = !toasts.length
    ? 0
    : expanded
      ? toasts.reduce((sum, t) => sum + h(t.id), 0) + GAP * (toasts.length - 1)
      : frontH + PEEK * (shown - 1)

  let offset = 0
  return (
    <div className={cn(c.inline ? "w-full" : "fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:w-96", c.className)}>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </div>
      <section aria-label={`${c.label}, ${toasts.length}`} className={toasts.length ? undefined : "hidden"}>
        <ol
          ref={listRef}
          data-toast-stack=""
          data-expanded={expanded || undefined}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false)
          }}
          className="relative motion-safe:transition-[height] motion-safe:duration-200"
          style={{ height }}
        >
          {toasts.map((t, i) => {
            const y = expanded ? offset : i * PEEK
            offset += h(t.id) + GAP
            const behind = !expanded && i > 0
            const hiddenBehind = !expanded && i >= c.visible
            const tone = TONE[t.tone]
            const Icon = tone.icon
            return (
              <li
                key={t.id}
                inert={behind || undefined}
                className={cn(
                  "absolute inset-x-0 bottom-0 origin-top overflow-hidden rounded-lg motion-safe:transition-[transform,opacity,height] motion-safe:duration-200",
                  hiddenBehind && "pointer-events-none opacity-0",
                )}
                style={{
                  zIndex: toasts.length - i,
                  height: behind ? frontH : undefined,
                  transform: `translateY(-${y}px)`,
                }}
              >
                <div
                  ref={(el) => {
                    if (el) nodes.current.set(t.id, el)
                    else nodes.current.delete(t.id)
                  }}
                  role="group"
                  aria-labelledby={`${c.id}-${t.id}-title`}
                  aria-describedby={`${c.id}-${t.id}-message`}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.stopPropagation()
                      dismiss(t.id)
                    }
                  }}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border border-border bg-popover p-4 text-sm text-popover-foreground",
                    i === 0 || expanded ? "shadow-md" : "shadow-sm",
                  )}
                >
                  <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", tone.className)} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p id={`${c.id}-${t.id}-title`} className="font-medium text-foreground">
                        {t.title}
                      </p>
                      {t.meta ? <span className="shrink-0 text-xs text-foreground/80 tabular-nums">{t.meta}</span> : null}
                    </div>
                    <p id={`${c.id}-${t.id}-message`} className="text-foreground/80">
                      {t.message}
                    </p>
                  </div>
                  <Button
                    data-dismiss={t.id}
                    variant="ghost"
                    size="icon-lg"
                    aria-label={`Dismiss: ${t.title}`}
                    onClick={() => dismiss(t.id)}
                    className="-my-2 -mr-2 hover:bg-foreground/5"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
