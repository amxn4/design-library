"use client"

import { useState } from "react"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { HoverEdge } from "@/components/glow/hover-edge"
import { CascadeLines } from "@/components/texture/cascade-lines"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

// The copy: change text here, not in the markup.
const CHAPTERS = ["Notes", "References", "Working files"] as const
const COPY = {
  eyebrow: "The reading room",
  status: "selected for this preview.",
} as const

/** A sidebar with cool CascadeLines falling in from the left edge and a HoverEdge line on the right of each item, lit for the selected one. */
export default function CascadeLinesSidebar() {
  const [chapter, setChapter] = useState<(typeof CHAPTERS)[number]>(CHAPTERS[0])
  return (
    <Card className="dark relative w-full max-w-sm gap-2 rounded-lg border border-border bg-[oklch(0.12_0.025_250)] pr-7 pl-13 text-foreground shadow-none ring-0 [--card-spacing:--spacing(7)]">
      {/* The bands are translucent, so the cool near-black under them is part of their color. */}
      <CascadeLines variant="cool" edge="left" />
      <CardHeader className="px-0">
        <Eyebrow variant="mono" className="mb-3 text-current">
          {COPY.eyebrow}
        </Eyebrow>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 px-0">
        <ToggleGroup
          orientation="vertical"
          className="w-full"
          spacing={2}
          aria-label={COPY.eyebrow}
          value={[chapter]}
          onValueChange={(next) => {
            const item = CHAPTERS.find((name) => name === next[0])
            if (item) setChapter(item)
          }}
        >
          {CHAPTERS.map((item) => (
            <ToggleGroupItem
              key={item}
              value={item}
              className="relative h-10 justify-start rounded-sm px-4 text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              {item}
              <HoverEdge edge="right" active={chapter === item} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardContent>
      <CardFooter className="px-0">
        <p role="status" className="mt-6 text-xs/snug text-muted-foreground">
          {chapter} {COPY.status}
        </p>
      </CardFooter>
    </Card>
  )
}
