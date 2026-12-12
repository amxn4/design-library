"use client"

// A rental listing's photos with a "3 / 7" counter on the picture and dots under it. Both read the index
// from Embla's API (selectedScrollSnap on "select"), and the dots are real buttons that scrollTo(i), each
// labelled with its room. A swipe, the arrow keys or a dot all move the same carousel.
import * as React from "react"
import { BedDouble, Bath, Ruler } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

// Sample photographs from dresscodeui.com; point src at your own.
const PHOTO = "https://dresscodeui.com/realestate"
const ROOMS = [
  { label: "Front of the house", src: `${PHOTO}/cedar.webp` },
  { label: "Living room", src: `${PHOTO}/cedar-living.webp` },
  { label: "Kitchen", src: `${PHOTO}/cedar-kitchen.webp` },
  { label: "Dining room", src: `${PHOTO}/cedar-dining.webp` },
  { label: "Main bedroom", src: `${PHOTO}/cedar-bedroom.webp` },
  { label: "Porch", src: `${PHOTO}/cedar-porch.webp` },
  { label: "Back yard", src: `${PHOTO}/cedar-yard.webp` },
]

export default function CarouselListingExample() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  return (
    <article className="grid w-full max-w-md grid-cols-1 gap-3">
      <Carousel setApi={setApi} aria-label="Photos of the apartment">
        <CarouselContent>
          {ROOMS.map((r, i) => (
            <CarouselItem key={r.label} aria-label={`${i + 1} of ${ROOMS.length}: ${r.label}`}>
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                <img src={r.src} alt={r.label} className="size-full object-cover" loading={i === 0 ? "eager" : "lazy"} draggable={false} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <span className="absolute top-3 right-3 rounded-full bg-background/85 px-2 py-0.5 text-xs font-medium tabular-nums" aria-hidden>
          {current + 1} / {ROOMS.length}
        </span>
        <CarouselPrevious className="left-3" />
        <CarouselNext className="right-3" />
      </Carousel>

      <div className="flex justify-center gap-1.5" role="group" aria-label="Photos">
        {ROOMS.map((r, i) => (
          <button
            key={r.label}
            type="button"
            onClick={() => api?.scrollTo(i)}
            aria-label={`Photo ${i + 1}: ${r.label}`}
            aria-current={current === i ? "true" : undefined}
            className={cn(
              "h-2 rounded-full outline-none transition-all focus-visible:ring-3 focus-visible:ring-ring/50",
              current === i ? "w-5 bg-primary" : "w-2 bg-foreground/20 hover:bg-foreground/40"
            )}
          />
        ))}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        Photo {current + 1} of {ROOMS.length}: {ROOMS[current].label}
      </p>

      <div className="grid gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">Three-bed house on Cedar Street</h2>
          <p className="shrink-0 font-medium tabular-nums">$2,850/mo</p>
        </div>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <BedDouble className="size-4" aria-hidden />3 bedrooms
          </span>
          <span className="flex items-center gap-1.5">
            <Bath className="size-4" aria-hidden />2 bathrooms
          </span>
          <span className="flex items-center gap-1.5">
            <Ruler className="size-4" aria-hidden />
            128 m²
          </span>
        </p>
      </div>
    </article>
  )
}
