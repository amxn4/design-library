"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Sunrise } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// The glass pill the tabs sit in, the card material, and the way a newly chosen panel rises in.
const css = `
.mn-uc-glass{position:relative;background:color-mix(in oklab,var(--color-card) 72%,transparent);-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5);box-shadow:inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 5%,transparent),0 2px 6px -2px rgb(0 0 0 / .45),0 16px 36px -14px rgb(0 0 0 / .75)}
.mn-uc-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;background:linear-gradient(180deg,color-mix(in oklab,var(--color-foreground) 16%,transparent),color-mix(in oklab,var(--color-foreground) 4%,transparent) 55%,color-mix(in oklab,var(--color-primary) 22%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.mn-uc-tile{border-radius:32px;background:linear-gradient(180deg,color-mix(in oklab,var(--color-card) 80%,var(--color-background)),color-mix(in oklab,var(--color-card) 62%,var(--color-background)));box-shadow:inset 0 1px 0 0 color-mix(in oklab,var(--color-foreground) 9%,transparent),inset 0 0 0 1px color-mix(in oklab,var(--color-foreground) 4.5%,transparent),0 1px 1px rgb(0 0 0 / .25),0 14px 28px -18px rgb(0 0 0 / .55)}
.mn-uc-serif{font-family:var(--font-display,var(--font-serif,ui-serif,Georgia,serif))}
@media (prefers-reduced-motion:no-preference){.mn-uc-in{animation:mn-uc-in .5s cubic-bezier(.2,.7,.2,1) both}}
@keyframes mn-uc-in{from{opacity:0;transform:translateY(8px)}}
`

export type UseCase = {
  key: string
  /** The tab. */
  label: string
  /** The task, set large in quotes. */
  task: string
  /** The one line waiting in the morning. */
  brief: string
  /** Up to three numbers beside the task. */
  results: { value: string; label: string }[]
}

export interface UseCaseTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: UseCase[]
  defaultValue?: string
  onValueChange?: (key: string) => void
  labels?: { task?: string; brief?: string; previous?: string; next?: string }
  /** The icon beside the brief's label. */
  briefIcon?: React.ReactNode
}

/**
 * One card per team behind a pill of tabs: the task in quotes, the line waiting in the morning and three numbers.
 * Arrow keys move between tabs; on phones a sideways swipe on the card, or the arrows under it, moves to the next team.
 */
export function UseCaseTabs({ items, defaultValue, onValueChange, labels, briefIcon, className, ...props }: UseCaseTabsProps) {
  const l = { task: "Tonight you write", brief: "In the morning", previous: "Previous", next: "Next", ...labels }
  const uid = React.useId()
  const [value, setValue] = React.useState(defaultValue ?? items[0]?.key)
  const [moved, setMoved] = React.useState(false)
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = Math.max(0, items.findIndex((it) => it.key === value))
  const item = items[index]

  const show = (i: number, focus = false) => {
    const n = (i + items.length) % items.length
    setValue(items[n].key)
    setMoved(true)
    onValueChange?.(items[n].key)
    if (focus) tabs.current[n]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: items.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    show(to, true)
  }

  // phones: a sideways swipe on the card moves to the next or previous team
  const touch = React.useRef<{ x: number; y: number } | null>(null)
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const start = touch.current
      touch.current = null
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.x
      const dy = e.changedTouches[0].clientY - start.y
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1))
    },
  }

  if (!item) return null
  const label = "font-mono text-[11px] leading-4 tracking-[0.14em] text-muted-foreground/80 uppercase"

  return (
    <div className={cn("flex w-full flex-col items-center gap-8 max-md:gap-5", className)} {...props}>
      <style>{css}</style>
      <div role="tablist" aria-orientation="horizontal" onKeyDown={onKeyDown} className="mn-uc-glass flex rounded-full p-1 max-md:grid max-md:w-full" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => (
          <button
            key={it.key}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${it.key}`}
            aria-selected={i === index}
            aria-controls={`${uid}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => show(i)}
            className={cn(
              "h-9 rounded-full px-4 text-[14px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:h-11 max-md:px-0 max-md:text-[13.5px] sm:px-5",
              i === index ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {it.label}
          </button>
        ))}
      </div>

      <div key={item.key} id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${item.key}`} {...swipe} className={cn("w-full", moved && "mn-uc-in")}>
        <div className="mn-uc-tile grid gap-10 p-8 max-md:gap-6 max-md:p-6 md:grid-cols-12 md:p-12">
          <div className="md:col-span-7">
            <p className={label}>{l.task}</p>
            <p className="mn-uc-serif mt-4 text-[26px] leading-[34px] font-[350] tracking-[-0.01em] text-balance text-foreground max-md:mt-3 max-md:text-[22px] max-md:leading-[29px] md:text-[32px] md:leading-[42px]">
              <span className="text-primary">“</span>
              {item.task}
              <span className="text-primary">”</span>
            </p>
            <div className="mt-8 rounded-2xl bg-background/60 p-5 max-md:mt-5 max-md:p-4">
              <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground/80">
                <span className="text-primary [&_svg]:size-4">{briefIcon ?? <Sunrise strokeWidth={1.75} aria-hidden="true" />}</span> {l.brief}
              </p>
              <p className="mt-2 text-[16px] leading-[26px] text-foreground max-md:text-[15px] max-md:leading-6">{item.brief}</p>
            </div>
          </div>
          <dl className="grid content-center gap-8 max-md:grid-cols-3 max-md:gap-3 md:col-span-4 md:col-start-9">
            {item.results.map((r) => (
              <div key={r.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-[14px] text-muted-foreground max-md:text-[12px] max-md:leading-4">{r.label}</dt>
                <dd className="font-mono text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-foreground tabular-nums max-md:text-[26px] max-md:leading-8">{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* phones: the controls sit under the card, at the thumb */}
      <div className="-mt-1 flex w-full items-center justify-between md:hidden">
        <p aria-live="polite" className="text-[13px] text-muted-foreground/80">
          <span className="font-mono text-foreground tabular-nums">{index + 1}</span>
          <span className="font-mono tabular-nums"> / {items.length}</span>
          <span className="ml-2">{item.label}</span>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => show(index - 1)} aria-label={l.previous} className="grid size-11 place-items-center rounded-full bg-foreground/[0.06] text-muted-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:bg-foreground/[0.12]">
            <ArrowLeft className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => show(index + 1)} aria-label={l.next} className="grid size-11 place-items-center rounded-full bg-foreground/[0.1] text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:bg-foreground/[0.16]">
            <ArrowRight className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default UseCaseTabs
