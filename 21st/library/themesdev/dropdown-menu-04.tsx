"use client"
// Sort menu: an outlined trigger that shows the current order, and a popover of single-choice rows under a bold heading,
// each with a round radio on the right (the chosen one filled). Roving focus, typeahead, Escape and outside click close it.
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type DropdownMenuSortProps = {
  /** The orders you offer: a value and its label. */
  options?: { value: string; label: string }[]
  /** Chosen value when uncontrolled. */
  defaultValue?: string
  /** Chosen value when controlled. */
  value?: string
  /** Called with the new value when a row is chosen. */
  onValueChange?: (value: string) => void
  /** Small label before the current choice on the trigger, and the menu heading. */
  label?: string
  /** Opens the menu on mount (previews). */
  defaultOpen?: boolean
  className?: string
}

export const dropdownMenuSortDefaults = {
  options: [
    { value: "relevance", label: "Most relevant" },
    { value: "newest", label: "Newest first" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
    { value: "rating", label: "Best rated" },
    { value: "popular", label: "Most popular" },
    { value: "name-asc", label: "Name: A to Z" },
    { value: "name-desc", label: "Name: Z to A" },
  ],
  defaultValue: "relevance",
  label: "Sort by",
}

/** A sort-by dropdown with one radio row per order. */
export function DropdownMenuSort(props: DropdownMenuSortProps) {
  const { options = dropdownMenuSortDefaults.options, label = dropdownMenuSortDefaults.label, onValueChange, className } = props
  const [inner, setInner] = useState(props.defaultValue ?? dropdownMenuSortDefaults.defaultValue)
  const value = props.value ?? inner
  const [open, setOpen] = useState(!!props.defaultOpen)
  const [place, setPlace] = useState({ end: false, up: false })
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: "", t: 0 })
  const id = useId().replace(/[^\w-]/g, "")
  const current = options.find((o) => o.value === value) ?? options[0]

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])
  const close = (back = true) => { setOpen(false); if (back) trigger.current?.focus() }

  // Keep the menu inside the viewport: right-align when it would run off the right edge, open upwards when there is no room below.
  useLayoutEffect(() => {
    if (!open || !menu.current || !trigger.current) return
    const m = menu.current.getBoundingClientRect()
    const t = trigger.current.getBoundingClientRect()
    setPlace({ end: m.right > window.innerWidth - 8, up: m.bottom > window.innerHeight - 8 && t.top > m.height + 16 })
  }, [open])

  useEffect(() => {
    if (!open) return
    const list = items()
    ;(list.find((i) => i.getAttribute("aria-checked") === "true") ?? list[0])?.focus()
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) close(false) }
    document.addEventListener("mousedown", away)
    return () => document.removeEventListener("mousedown", away)
  }, [open])

  const move = (e: KeyboardEvent) => {
    const list = items()
    const at = list.indexOf(document.activeElement as HTMLElement)
    let to = -1
    if (e.key === "ArrowDown") to = (at + 1) % list.length
    else if (e.key === "ArrowUp") to = (at - 1 + list.length) % list.length
    else if (e.key === "Home") to = 0
    else if (e.key === "End") to = list.length - 1
    else if (e.key === "Escape") { e.preventDefault(); close(); return }
    else if (e.key === "Tab") { close(false); return }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
      const ty = typed.current
      window.clearTimeout(ty.t)
      ty.text += e.key.toLowerCase()
      ty.t = window.setTimeout(() => (ty.text = ""), 600)
      const hit = [...list.slice(at + 1), ...list.slice(0, at + 1)].find((i) => i.textContent?.toLowerCase().startsWith(ty.text))
      if (hit) hit.focus()
      return
    } else return
    e.preventDefault()
    list[to]?.focus()
  }

  const choose = (v: string) => {
    setInner(v)
    onValueChange?.(v)
    close()
  }

  return (
    <div ref={root} className={cn("relative inline-block", className)}>
      <Button
        ref={trigger}
        type="button"
        variant="outline"
        size="lg"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => (open ? close(false) : (setPlace({ end: false, up: false }), setOpen(true)))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setPlace({ end: false, up: false }); setOpen(true) }
        }}
      >
        <span className="text-muted-foreground">{label}</span>
        <span>{current?.label}</span>
        <ChevronDown aria-hidden className={cn("size-4 text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180")} />
      </Button>
      {open && (
        <div
          ref={menu}
          id={`${id}-menu`}
          role="menu"
          aria-label={label}
          onKeyDown={move}
          className={cn(
            "absolute z-50 w-64 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-md",
            place.end ? "right-0" : "left-0",
            place.up ? "bottom-full mb-1.5" : "top-full mt-1.5",
          )}
        >
          <div role="presentation" className="flex h-10 items-center justify-between px-3 text-sm font-semibold">
            {label}
            <ChevronUp aria-hidden className="size-4 text-muted-foreground" />
          </div>
          {options.map((o) => {
            const on = o.value === value
            return (
              <button
                key={o.value}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                tabIndex={-1}
                onClick={() => choose(o.value)}
                className="flex h-10 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm outline-none transition-colors hover:bg-accent focus-visible:bg-accent motion-reduce:transition-none"
              >
                {o.label}
                <span
                  aria-hidden
                  className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border", on ? "border-foreground bg-foreground" : "border-muted-foreground/80")}
                >
                  {on && <span className="size-1.5 rounded-full bg-background" />}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
