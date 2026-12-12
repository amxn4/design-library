"use client"

// A shop's announcement bar that turns on its own, with no plugin: an effect runs setInterval and calls
// api.scrollNext() every 5 seconds. It holds still while the pointer is over it or focus is inside it,
// it has a Pause button (WCAG asks for one), and it starts paused when the system asks for reduced motion.
// While it plays the slides are aria-live="off"; paused, they turn "polite", so screen readers aren't
// interrupted by slides that move by themselves.
import * as React from "react"
import { Pause, Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

const NEWS = [
  { title: "Free shipping over $75", body: "Standard delivery is on us, all of December." },
  { title: "Holiday hours", body: "The shop closes at 3 pm on December 24 and 31." },
  { title: "Gift cards are here", body: "Any amount from $10, sent by email on the day you pick." },
  { title: "Returns until January 31", body: "Anything bought from November 15 can come back." },
]
const DELAY = 5000

// prefers-reduced-motion as a tiny store; the server render assumes motion is fine.
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function CarouselAutoplayExample() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [choice, setChoice] = React.useState<"auto" | "play" | "pause">("auto")
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const reduced = React.useSyncExternalStore(subscribeMotion, reducedMotion, () => false)

  const playing = choice === "play" || (choice === "auto" && !reduced)
  const moving = playing && !hovered && !focused

  React.useEffect(() => {
    if (!api || !moving) return
    const id = window.setInterval(() => api.scrollNext(), DELAY)
    return () => window.clearInterval(id)
  }, [api, moving])

  return (
    <div
      className="w-full max-w-xl"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <Carousel setApi={setApi} opts={{ loop: true }} aria-label="Announcements" className="rounded-xl border bg-muted/40">
        <CarouselContent aria-live={playing ? "off" : "polite"}>
          {NEWS.map((n, i) => (
            <CarouselItem key={n.title} aria-label={`${i + 1} of ${NEWS.length}`}>
              <div className="grid min-h-20 content-center gap-0.5 px-4 pt-4 pb-12 sm:pr-28 sm:pb-4 sm:pl-14">
                <p className="font-medium">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute bottom-3 left-3 rounded-full sm:inset-y-0 sm:my-auto"
          aria-label={playing ? "Pause announcements" : "Play announcements"}
          onClick={() => setChoice(playing ? "pause" : "play")}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <div className="absolute right-3 bottom-3 flex gap-1.5 sm:inset-y-0 sm:my-auto sm:h-fit">
          <CarouselPrevious className="static" />
          <CarouselNext className="static" />
        </div>
      </Carousel>
      <p className="mt-2 text-xs text-muted-foreground">
        {!playing ? "Paused." : moving ? "Changes every 5 seconds." : "Holding while you look."}
      </p>
    </div>
  )
}
