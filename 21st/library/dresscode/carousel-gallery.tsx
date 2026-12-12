"use client"

// A product page's image gallery: a carousel with thumbnails under it. setApi hands over Embla's API; a
// "select" listener keeps the current index in state (selectedScrollSnap), the thumbnails call
// scrollTo(i), and the current thumbnail carries aria-current. The arrows sit inside the picture, so
// nothing hangs outside the frame on a phone. The photos are samples from dresscodeui.com.
import * as React from "react"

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
const PHOTO = "https://dresscodeui.com/ecommerce"
const VIEWS = [
  { id: "front", label: "On model, front", src: `${PHOTO}/model-front.webp` },
  { id: "back", label: "On model, back", src: `${PHOTO}/model-back.webp` },
  { id: "knit", label: "Knit detail", src: `${PHOTO}/knit-detail.webp` },
  { id: "oat", label: "Oat", src: `${PHOTO}/sweater-oat.webp` },
  { id: "moss", label: "Moss", src: `${PHOTO}/sweater-moss.webp` },
]

export default function CarouselGalleryExample() {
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
    <div className="grid w-full max-w-sm grid-cols-1 gap-3">
      <Carousel setApi={setApi} aria-label="Merino crew neck, photos">
        <CarouselContent>
          {VIEWS.map((v, i) => (
            <CarouselItem key={v.id} aria-label={`${i + 1} of ${VIEWS.length}: ${v.label}`}>
              <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                <img src={v.src} alt={v.label} className="size-full object-cover" loading={i === 0 ? "eager" : "lazy"} draggable={false} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-3" />
        <CarouselNext className="right-3" />
      </Carousel>

      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Choose an image">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => api?.scrollTo(i)}
            aria-label={`Show ${v.label}`}
            aria-current={current === i ? "true" : undefined}
            className={cn(
              "aspect-square rounded-lg outline-none ring-offset-2 ring-offset-background transition-[box-shadow,opacity] focus-visible:ring-3 focus-visible:ring-ring/50",
              "overflow-hidden bg-muted",
              current === i ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
            <img src={v.src} alt="" className="size-full object-cover" loading="lazy" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  )
}
