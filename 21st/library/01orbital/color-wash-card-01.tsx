"use client"

import { useState } from "react"

import {
  Byline,
  BylineDescription,
  BylineName,
} from "@/components/byline/byline"
import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { ColorWash } from "@/components/scene/color-wash"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Material studies",
  title: "Color is a material, too.",
  description:
    "Painted fields, soft edges, and what happens when you stop treating the background as an afterthought.",
  author: "Lenka Sorrel",
  byline: "On making · 7 min read",
  cta: "Save for later",
  saved: "Saved",
} as const

/** A card with a ColorWash band across the top and a paper body: a label, a headline, a byline and a save button. */
export default function ColorWashCard() {
  const [saved, setSaved] = useState(false)
  return (
    <Card className="relative isolate min-h-80 w-full max-w-md min-w-0 gap-8 pt-0 [--card-spacing:--spacing(8)] min-[42rem]:[--card-spacing:--spacing(10)]">
      {/* The gold band sits behind the top of the card; the spacer in the
          header keeps the eyebrow 192px down, clear of it. */}
      <div
        className="dark absolute inset-x-0 top-0 h-44 overflow-hidden bg-background"
        aria-hidden="true"
      >
        <ColorWash
          color="gold"
          grain={0.2}
          className="absolute inset-0 size-full min-h-0"
        />
      </div>
      <CardHeader className="relative z-2 grid-cols-[minmax(0,var(--container-md))] justify-between gap-4">
        <div>
          <div aria-hidden="true" className="h-48" />
          <Eyebrow variant="mono" className="text-current">
            {COPY.eyebrow}
          </Eyebrow>
        </div>
        <CardTitle
          role="heading"
          aria-level={3}
          className="text-2xl/8 font-[450] tracking-[-0.04em] text-pretty @sm/card-header:text-3xl/9"
        >
          <span className="font-serif font-normal tracking-tight">
            {COPY.title}
          </span>
        </CardTitle>
        <CardDescription className="col-span-full w-full min-w-0 text-base/7 text-balance text-current/75">
          {COPY.description}
        </CardDescription>
      </CardHeader>
      <CardFooter className="relative z-2 mt-auto flex-wrap justify-between gap-x-6 gap-y-2 text-xs/5">
        <Byline size="sm">
          <BylineName>{COPY.author}</BylineName>
          <BylineDescription>{COPY.byline}</BylineDescription>
        </Byline>
        <Button
          variant="outline"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
          className="h-auto min-h-10 max-w-full py-2.5 text-center whitespace-normal"
        >
          {saved ? COPY.saved : COPY.cta}
        </Button>
      </CardFooter>
    </Card>
  )
}
