"use client"

// A profile card that loads. The skeleton has the same shape as what replaces it (photo, two lines, stats,
// a button), so nothing jumps when the data arrives. The card is aria-busy while it loads and a hidden
// status says "Loading profile", since the bones themselves are empty and screen readers skip them.
import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// bg-muted can match the card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

// Stands in for a fetch: each run "loads" for ms, and reload() starts a new run.
function useLoad(ms: number) {
  const [run, setRun] = React.useState(0)
  const [loaded, setLoaded] = React.useState(-1)
  React.useEffect(() => {
    const t = setTimeout(() => setLoaded(run), ms)
    return () => clearTimeout(t)
  }, [run, ms])
  return [loaded !== run, () => setRun((r) => r + 1)] as const
}

const STATS = [
  { label: "Listings", value: "24" },
  { label: "Sold", value: "61" },
  { label: "Rating", value: "4.9" },
]

export default function SkeletonProfileExample() {
  const [loading, reload] = useLoad(1600)

  return (
    <div className="grid w-full max-w-xs gap-3">
      <Card aria-busy={loading}>
        <CardContent className="grid gap-4">
          <div className="flex items-center gap-3">
            {loading ? (
              <Bone className="size-12 rounded-full" />
            ) : (
              <Avatar className="size-12">
                <AvatarImage src="https://dresscodeui.com/realestate/agent-elena.webp" alt="" className="object-top" />
                <AvatarFallback>EV</AvatarFallback>
              </Avatar>
            )}
            <div className="grid flex-1 gap-1.5">
              {loading ? (
                <>
                  <Bone className="h-4 w-28" />
                  <Bone className="h-3 w-36" />
                </>
              ) : (
                <>
                  <p className="leading-none font-medium">Elena Varga</p>
                  <p className="text-sm text-muted-foreground">Agent, Northside office</p>
                </>
              )}
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {STATS.map((s) => (
              <div key={s.label} className="grid justify-items-center gap-1 rounded-lg border py-2">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="text-base font-semibold tabular-nums">{loading ? <Bone className="my-1 h-4 w-8" /> : s.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
        <CardFooter>{loading ? <Bone className="h-8 w-full" /> : <Button className="w-full">Message Elena</Button>}</CardFooter>
      </Card>
      <p role="status" className="sr-only">
        {loading ? "Loading profile" : ""}
      </p>
      <Button variant="outline" size="sm" className="justify-self-center" onClick={reload} disabled={loading}>
        Load again
      </Button>
    </div>
  )
}
