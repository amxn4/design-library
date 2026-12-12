"use client"

// A product grid where each photo has its own skeleton. The text arrives with the data, but every image
// keeps a bone in its square until that image has loaded, so slow photos don't leave holes or push the
// grid around. The alt text is set from the start; the bone is only a picture of "not yet".
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// bg-muted can match a card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

const PHOTO = "https://dresscodeui.com/ecommerce"
const PRODUCTS = [
  { name: "Merino crew neck", price: "$118", src: `${PHOTO}/sweater-moss.webp` },
  { name: "Lounge trousers", price: "$76", src: `${PHOTO}/pant-grey.webp` },
  { name: "Cotton tee", price: "$32", src: `${PHOTO}/tee-white.webp` },
  { name: "Knit crew, oat", price: "$118", src: `${PHOTO}/sweater-oat.webp` },
]

function Photo({ src, alt }: { src: string; alt: string }) {
  const [ready, setReady] = React.useState(false)
  return (
    <div className="relative aspect-square overflow-hidden rounded-lg">
      {ready ? null : <Bone className="absolute inset-0 size-full rounded-none" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- plain img so the example runs outside Next.js too */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setReady(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth) setReady(true)
        }}
        className={cn("size-full object-cover transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")}
      />
    </div>
  )
}

export default function SkeletonProductsExample() {
  const [round, setRound] = React.useState(0)

  return (
    <div className="grid w-full max-w-sm gap-4 sm:max-w-lg">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">Knitwear and basics</p>
        <Button variant="outline" size="sm" onClick={() => setRound((r) => r + 1)}>
          Reload photos
        </Button>
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {PRODUCTS.map((p) => (
          <li key={`${round}-${p.name}`} className="grid gap-2">
            <Photo src={`${p.src}?v=${round}`} alt={p.name} />
            <div className="grid gap-0.5 text-sm">
              <span className="font-medium">{p.name}</span>
              <span className="text-muted-foreground">{p.price}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
