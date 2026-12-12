"use client"

// Skeletons added below a list instead of replacing it. "Show more" keeps the loaded items where they are
// and appends three bones shaped like rows; when the next page arrives they become rows, and focus moves to
// the first new one so keyboard users carry on from there. A hidden status says how many were added.
import * as React from "react"
import { FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// bg-muted can match a card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

const DOCS = [
  "Q4 planning notes",
  "Hiring plan 2027",
  "Pricing test results",
  "Launch checklist",
  "Support handbook",
  "Brand guidelines",
  "Board update, November",
  "Onboarding survey",
  "Security review",
]
const PAGE = 3

export default function SkeletonLoadMoreExample() {
  const [count, setCount] = React.useState(PAGE)
  const [loading, setLoading] = React.useState(false)
  const [news, setNews] = React.useState("")
  const firstNew = React.useRef<HTMLAnchorElement>(null)

  function more() {
    setLoading(true)
    setNews("")
    setTimeout(() => {
      setCount((c) => Math.min(DOCS.length, c + PAGE))
      setLoading(false)
      setNews(`${PAGE} more documents loaded`)
      requestAnimationFrame(() => firstNew.current?.focus())
    }, 1200)
  }

  const shown = DOCS.slice(0, count)

  return (
    <div className="grid w-full max-w-sm gap-3">
      <p className="font-medium">Recent documents</p>
      <ul className="divide-y rounded-lg border" aria-busy={loading}>
        {shown.map((d, i) => (
          <li key={d}>
            <a
              ref={i === count - PAGE && count > PAGE ? firstNew : undefined}
              href={`#doc-${i}`}
              className="flex items-center gap-3 px-3 py-2.5 text-sm outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <FileText className="size-4 text-muted-foreground" />
              {d}
            </a>
          </li>
        ))}
        {loading
          ? Array.from({ length: PAGE }, (_, i) => (
              <li key={`bone-${i}`} className="flex items-center gap-3 px-3 py-2.5">
                <Bone className="size-4 rounded-sm" />
                <Bone className={cn("h-3.5", ["w-40", "w-32", "w-48"][i])} />
              </li>
            ))
          : null}
      </ul>
      {count < DOCS.length ? (
        <Button variant="outline" onClick={more} disabled={loading}>
          {loading ? "Loading" : "Show more"}
        </Button>
      ) : (
        <p className="text-center text-sm text-muted-foreground">That&apos;s everything.</p>
      )}
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  )
}
