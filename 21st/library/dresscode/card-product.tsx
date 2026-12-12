"use client"

// Product cards for a shop's grid, two to a row on phones and three from sm. The photo sits in a block with a
// fixed aspect ratio as the card's first child (the card gets pt-0, and overflow-hidden keeps its rounded
// corners), and the save button sits on it with aria-pressed. Add to bag turns into
// "Added" and a live region says so.
import * as React from "react"
import { Check, Heart, ShoppingBag } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// Sample photographs from dresscodeui.com; point src at your own.
const PHOTO = "https://dresscodeui.com/ecommerce"
const PRODUCTS = [
  { id: "p1", name: "Merino crew neck", colour: "Moss, 4 colours", price: 118, was: 0, tag: "New", src: `${PHOTO}/sweater-moss.webp` },
  { id: "p2", name: "Lounge trousers", colour: "Grey marl, 3 colours", price: 76, was: 95, tag: "-20%", src: `${PHOTO}/pant-grey.webp` },
  { id: "p3", name: "Cotton tee", colour: "White, 6 colours", price: 32, was: 0, tag: "", src: `${PHOTO}/tee-white.webp` },
]

export default function CardProductExample() {
  const [saved, setSaved] = React.useState<string[]>(["p3"])
  const [added, setAdded] = React.useState<string[]>([])
  const [news, setNews] = React.useState("")

  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {PRODUCTS.map((p, i) => {
        const isSaved = saved.includes(p.id)
        const isAdded = added.includes(p.id)
        return (
          <Card key={p.id} className={cn("overflow-hidden pt-0", i === 2 && "max-sm:hidden")}>
            <div className="relative aspect-[4/5] w-full bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
              <img src={p.src} alt={p.name} className="size-full object-cover" loading="lazy" />
              {p.tag ? (
                <Badge variant={p.was ? "destructive" : "secondary"} className="absolute top-3 left-3">
                  {p.tag}
                </Badge>
              ) : null}
              <Button
                variant="secondary"
                size="icon-sm"
                className="absolute top-2 right-2 rounded-full"
                aria-label={`Save ${p.name}`}
                aria-pressed={isSaved}
                onClick={() => setSaved((v) => (isSaved ? v.filter((x) => x !== p.id) : [...v, p.id]))}
              >
                <Heart className={cn(isSaved && "fill-current")} />
              </Button>
            </div>
            <CardHeader>
              <CardTitle>{p.name}</CardTitle>
              <CardDescription>{p.colour}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-baseline gap-2">
              <span className="font-heading text-lg font-medium tabular-nums">${p.price}</span>
              {p.was ? (
                <span className="text-muted-foreground tabular-nums line-through">
                  <span className="sr-only">was </span>${p.was}
                </span>
              ) : null}
            </CardContent>
            <CardFooter className="mt-auto">
              <Button
                className="w-full"
                variant={isAdded ? "outline" : "default"}
                onClick={() => {
                  setAdded((v) => (isAdded ? v : [...v, p.id]))
                  setNews(`${p.name} added to your bag.`)
                }}
              >
                {isAdded ? <Check data-icon="inline-start" /> : <ShoppingBag data-icon="inline-start" />}
                {isAdded ? "Added" : "Add to bag"}
              </Button>
            </CardFooter>
          </Card>
        )
      })}
      <p role="status" aria-live="polite" className="sr-only">
        {news}
      </p>
    </div>
  )
}
