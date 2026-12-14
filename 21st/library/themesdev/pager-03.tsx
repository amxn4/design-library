"use client"
// Load more: "Showing 24 of 312" over a thin line that fills as you go, and one button that loads the next batch in
// place. While it loads the button keeps its place and focus and says so; once everything is shown the button gives
// way to a done line, which takes the focus. The count is said in a live region after every batch. A button, not a
// link: it loads in place and changes no page.
import { useRef, useState } from "react"
import { Check, LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type PagerLoadMoreProps = {
  /** How many are on screen now. */
  shown: number
  total: number
  /** How many one press adds; used by the default loader and the loading text. */
  step: number
  /** Formats the counts (BCP 47, "nl-NL" gives 1.240). */
  locale: string
  /** {shown} and {total} are filled in. */
  countText: string
  buttonLabel: string
  /** On the button while loading. {step} is filled in. */
  loadingText: string
  /** Shown when everything is on screen. {total} is filled in. */
  doneText: string
  /** A batch is loading: when you drive the loading yourself. */
  loading?: boolean
  /** Loads the next batch and resolves to the new number shown. Left out: a local example that waits a moment and adds `step`. */
  onLoadMore?: (shown: number) => Promise<number> | number
  className?: string
}

export const pagerLoadMoreDefaults: PagerLoadMoreProps = {
  shown: 24,
  total: 312,
  step: 24,
  locale: "en-GB",
  countText: "Showing {shown} of {total} products",
  buttonLabel: "Load more",
  loadingText: "Loading {step} more…",
  doneText: "That’s all {total} products",
}

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "")

/** A count, a progress line and a Load more button that loads in place. */
export function PagerLoadMore(props: Partial<PagerLoadMoreProps>) {
  const c = { ...pagerLoadMoreDefaults, ...props }
  const [shown, setShown] = useState(Math.min(c.shown, c.total))
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState("")
  const doneRef = useRef<HTMLParagraphElement>(null)
  const nf = new Intl.NumberFormat(c.locale)
  const loading = busy || !!c.loading
  const done = shown >= c.total
  const v = { shown: nf.format(shown), total: nf.format(c.total), step: nf.format(Math.min(c.step, c.total - shown)) }
  const [before, after] = c.countText.split("{shown}")
  const pct = c.total > 0 ? Math.round((shown / c.total) * 100) : 100

  const load = async () => {
    if (loading || done) return
    setBusy(true)
    try {
      const next = c.onLoadMore
        ? await c.onLoadMore(shown)
        : await new Promise<number>((r) => setTimeout(() => r(shown + c.step), 900))
      const n = Math.min(next, c.total)
      setShown(n)
      const nv = { shown: nf.format(n), total: nf.format(c.total) }
      setSaid(fill(n >= c.total ? c.doneText : c.countText, nv))
      if (n >= c.total) requestAnimationFrame(() => doneRef.current?.focus())
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cn("flex flex-col items-center gap-3 text-center text-sm text-foreground", c.className)}>
      <div className="flex w-56 max-w-full flex-col gap-2">
        <p className="text-muted-foreground tabular-nums">
          {fill(before, v)}
          {after !== undefined ? (
            <>
              <span className="font-medium text-foreground">{v.shown}</span>
              {fill(after, v)}
            </>
          ) : null}
        </p>
        <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none", done ? "bg-success" : "bg-primary")}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {done ? (
        <p ref={doneRef} tabIndex={-1} className="flex h-9 items-center gap-2 rounded-md px-2 text-muted-foreground outline-none">
          <Check aria-hidden="true" className="size-4 text-success" />
          {fill(c.doneText, v)}
        </p>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-disabled={loading || undefined}
          onClick={load}
          className={cn("min-w-36 px-4", loading && "cursor-progress")}
        >
          {loading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
              {fill(c.loadingText, v)}
            </>
          ) : (
            c.buttonLabel
          )}
        </Button>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  )
}
