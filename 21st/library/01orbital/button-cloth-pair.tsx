"use client"

import { useState } from "react"
import { CheckIcon } from "@phosphor-icons/react"

import { ColorWash } from "@/components/scene/color-wash"
import { Button } from "@/components/ui/button"

// The copy: change text here, not in the markup.
const COPY = {
  primary: "Accept",
  secondary: "Only needed",
} as const

/** A white button and a ghost button with a hairline edge, for a deep painted ground. */
export default function ButtonClothPair() {
  // The choice made: the picked button shows a check and is announced as
  // pressed.
  const [picked, setPicked] = useState<"primary" | "secondary" | null>(null)
  return (
    <div className="relative isolate flex flex-wrap items-center justify-center gap-3 overflow-hidden rounded-xl bg-background px-10 py-12">
      <ColorWash color="warmth" className="absolute inset-0 -z-10" />
      <Button
        type="button"
        aria-pressed={picked === "primary"}
        onClick={() => setPicked("primary")}
        className="h-11 bg-white px-5 text-graphite-950 transition-all duration-150 ease-out hover:bg-gray-2 hover:shadow-(--box-shadow) active:duration-0 motion-safe:active:scale-95"
      >
        {picked === "primary" ? (
          <CheckIcon aria-hidden="true" data-icon="inline-start" />
        ) : null}
        {COPY.primary}
      </Button>
      <Button
        type="button"
        aria-pressed={picked === "secondary"}
        onClick={() => setPicked("secondary")}
        variant="outline"
        className="h-11 border-white/30 bg-transparent px-5 text-white transition-all duration-150 ease-out hover:border-white/50 hover:bg-white/10 hover:text-white active:duration-0 motion-safe:active:scale-95 dark:border-white/30 dark:bg-transparent dark:hover:bg-white/10"
      >
        {picked === "secondary" ? (
          <CheckIcon aria-hidden="true" data-icon="inline-start" />
        ) : null}
        {COPY.secondary}
      </Button>
    </div>
  )
}
