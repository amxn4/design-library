"use client"

// Horizontal stepper: numbered circles on one connector line, the title and a short description under each. Done steps are
// buttons that go back; the current step is ringed (aria-current="step"); a step can carry an error. Under ~560px of
// container width it becomes a compact header: "Step 2 of 5 · Delivery", a thin progress bar and a back button.
import { useState } from "react"
import { ArrowLeft, Check, CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type StepperHorizontalStep = {
  id: string
  title: string
  description?: string
  /** Set "error" to flag the step; every other state comes from `current`. */
  state?: "error"
  optional?: boolean
}

export type StepperHorizontalProps = {
  steps: StepperHorizontalStep[]
  /** Zero-based current step. A number equal to the step count means every step is complete. */
  current?: number
  defaultCurrent?: number
  onCurrentChange?: (index: number) => void
  /** Turns the done steps and the compact back button off. */
  disabled?: boolean
  /** Show the back button in the compact header. */
  showBack?: boolean
  /** Accessible name of the list. */
  label: string
  stepLabel: string
  ofLabel: string
  backLabel: string
  completeLabel: string
  optionalLabel: string
}

export const stepperHorizontalDefaults: StepperHorizontalProps = {
  label: "Checkout progress",
  stepLabel: "Step",
  ofLabel: "of",
  backLabel: "Back",
  completeLabel: "All steps complete",
  optionalLabel: "Optional",
  showBack: true,
  defaultCurrent: 1,
  steps: [
    { id: "cart", title: "Cart", description: "Review items" },
    { id: "delivery", title: "Delivery", description: "Address and speed" },
    { id: "payment", title: "Payment", description: "Card or invoice" },
    { id: "review", title: "Review", description: "Check the order" },
    { id: "done", title: "Confirmation", description: "Receipt by email" },
  ],
}

const STATE_TEXT = { done: "completed", current: "current", upcoming: "not started", error: "has an error" } as const

export function StepperHorizontal(props: Partial<StepperHorizontalProps>) {
  const c = { ...stepperHorizontalDefaults, ...props }
  const [inner, setInner] = useState(c.defaultCurrent ?? 0)
  const raw = c.current ?? inner
  const n = c.steps.length
  const current = Math.min(Math.max(raw, 0), n)
  const complete = current >= n
  const go = (i: number) => {
    if (c.disabled) return
    if (c.current === undefined) setInner(i)
    c.onCurrentChange?.(i)
  }
  const stateOf = (i: number, s: StepperHorizontalStep) =>
    s.state === "error" ? "error" : i < current ? "done" : i === current ? "current" : "upcoming"
  const pct = complete ? 100 : Math.round((current / n) * 100)
  const cur = c.steps[Math.min(current, n - 1)]

  return (
    <div data-stepper="horizontal" className="@container w-full text-foreground">
      {/* wide */}
      <ol aria-label={c.label} role="list" className="hidden @[560px]:flex">
        {c.steps.map((s, i) => {
          const st = stateOf(i, s)
          const reached = i < current
          const last = i === n - 1
          const canGo = i < current && !c.disabled
          const circle = (
            <span
              aria-hidden="true"
              className={cn(
                "relative z-[1] flex size-8 items-center justify-center rounded-full border text-sm font-semibold tabular-nums",
                st === "done" && "border-foreground bg-foreground text-background",
                st === "current" && "border-foreground bg-background ring-4 ring-muted",
                st === "upcoming" && "border-muted-foreground/80 bg-background text-muted-foreground",
                st === "error" && "border-destructive bg-background text-destructive",
                st === "error" && i === current && "ring-4 ring-destructive/15",
              )}
            >
              {st === "done" ? <Check className="size-4" /> : st === "error" ? <CircleAlert className="size-4" /> : i + 1}
            </span>
          )
          const text = (
            <span className="mt-3 flex max-w-full flex-col items-center gap-0.5 text-center">
              <span className={cn("text-sm leading-snug font-semibold text-balance", st === "upcoming" && "text-muted-foreground", st === "error" && "text-destructive")}>
                <span className="sr-only">
                  {c.stepLabel} {i + 1}, {STATE_TEXT[st]}:{" "}
                </span>
                {s.title}
              </span>
              {s.description && <span className="text-xs leading-snug text-pretty text-muted-foreground">{s.description}</span>}
              {s.optional && <span className="text-xs leading-snug text-muted-foreground italic">{c.optionalLabel}</span>}
            </span>
          )
          return (
            <li key={s.id} data-state={st} aria-current={i === current ? "step" : undefined} className="relative flex min-w-0 flex-1 flex-col items-center px-1">
              {!last && (
                <span
                  aria-hidden="true"
                  className={cn("absolute top-[15px] left-[calc(50%+1.5rem)] h-0.5 w-[calc(100%-3rem)] rounded-full", reached ? "bg-foreground" : "bg-muted-foreground/40")}
                />
              )}
              {canGo ? (
                <button
                  type="button"
                  onClick={() => go(i)}
                  className="-m-1 flex min-w-0 max-w-full cursor-pointer flex-col items-center rounded-lg p-1 focus-visible:ring-3 focus-visible:ring-ring/50 hover:[&_span:first-child]:bg-muted"
                >
                  {circle}
                  {text}
                </button>
              ) : (
                <div className="flex min-w-0 max-w-full flex-col items-center">
                  {circle}
                  {text}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {/* compact */}
      <div className="@[560px]:hidden">
        <div className="flex items-center gap-3">
          {c.showBack && (
            <button
              type="button"
              onClick={() => go(current - 1)}
              disabled={c.disabled || current === 0}
              aria-label={c.backLabel}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-muted-foreground/80 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
          )}
          <p className="min-w-0 text-sm font-semibold" aria-live="polite">
            {complete ? (
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4" aria-hidden="true" />
                {c.completeLabel}
              </span>
            ) : (
              <>
                <span className="tabular-nums">
                  {c.stepLabel} {current + 1} {c.ofLabel} {n}
                </span>
                <span aria-hidden="true" className="px-1.5 text-muted-foreground">·</span>
                <span className={cn(cur.state === "error" && "text-destructive")}>
                  {cur.state === "error" && <CircleAlert className="mr-1 inline size-4 align-[-3px]" aria-hidden="true" />}
                  {cur.title}
                  {cur.state === "error" && <span className="sr-only">, {STATE_TEXT.error}</span>}
                </span>
              </>
            )}
          </p>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted-foreground/25">
          <div className="h-full rounded-full bg-foreground transition-[width] motion-reduce:transition-none" style={{ width: `${pct}%` }} />
        </div>
        {!complete && cur.description && <p className="mt-2 text-xs text-muted-foreground">{cur.description}</p>}
      </div>
    </div>
  )
}
