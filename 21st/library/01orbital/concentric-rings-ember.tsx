import { ConcentricRings } from "@/components/glow/concentric-rings"
import { SectionContent } from "@/components/section/section"

// The copy: change text here, not in the markup.
const COPY = {
  note: "Two heavy rings, a long amber sweep.",
} as const

/** Two thick ember-orange Concentric Rings with a long arc on a dark page, with a mono caption row above and a short note below. */
export default function ConcentricRingsEmber() {
  return (
    <SectionContent className="dark relative isolate min-h-96 w-full max-w-xl items-center justify-center overflow-hidden rounded-(--box-radius) bg-background p-(--box-padding) text-foreground">
      <ConcentricRings
        className="w-full max-w-xs"
        rings={2}
        arcSweep={240}
        ringWidth={2}
        arcWidth={4}
        ringColor="oklch(0.72 0.14 55 / 0.18)"
        arcColor="oklch(0.76 0.15 58)"
      />
      <p className="relative z-2 text-xs/5 text-muted-foreground">
        {COPY.note}
      </p>
    </SectionContent>
  )
}
