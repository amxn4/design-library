"use client"

// Keyboard tips in a help card that go round and round: opts={{ loop: true }} joins the last slide to the
// first, so Previous and Next never disable. The arrows sit under the slides (className="static") next to
// a "Tip 2 of 6" count read from the API, and each slide is a short tip with its shortcut in Kbd.
import * as React from "react"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

const TIPS = [
  { keys: ["Ctrl", "K"], text: "Search clients, invoices and settings from anywhere." },
  { keys: ["N"], text: "Start a new invoice from any list." },
  { keys: ["D"], text: "Duplicate the open invoice with today's date." },
  { keys: ["Shift", "S"], text: "Send the open invoice to the client's billing email." },
  { keys: ["G", "P"], text: "Go to Payments. G then C goes to Clients." },
  { keys: ["?"], text: "Show every shortcut on the page you're on." },
]

export default function CarouselLoopExample() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Shortcuts worth knowing</CardTitle>
      </CardHeader>
      <CardContent>
        <Carousel setApi={setApi} opts={{ loop: true }} aria-label="Keyboard tips">
          <CarouselContent>
            {TIPS.map((t, i) => (
              <CarouselItem key={t.text} aria-label={`Tip ${i + 1} of ${TIPS.length}`}>
                <div className="grid min-h-28 content-center gap-3 rounded-lg bg-muted/60 p-4">
                  <KbdGroup>
                    {t.keys.map((k) => (
                      <Kbd key={k}>{k}</Kbd>
                    ))}
                  </KbdGroup>
                  <p className="text-sm">{t.text}</p>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
              Tip {current + 1} of {TIPS.length}
            </p>
            <div className="flex gap-2">
              <CarouselPrevious className="static" />
              <CarouselNext className="static" />
            </div>
          </div>
        </Carousel>
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        Press <Kbd className="mx-1">?</Kbd> any time for the full list.
      </CardFooter>
    </Card>
  )
}
