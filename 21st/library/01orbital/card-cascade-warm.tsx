import { HoverEdge } from "@/components/glow/hover-edge"
import { CascadeLines } from "@/components/texture/cascade-lines"
import { Grain } from "@/components/texture/grain"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Field notes, issue twelve",
  description:
    "Color thresholds, the pacing of sections, and the three rules we broke on purpose.",
} as const

// A dark Card. Bands of red to amber fall from the top edge, fading toward the middle under
// a fine grain. On hover it lifts 2px and a rose-amber rule appears on the
// bottom edge, also while something inside has keyboard focus. The card sets
// `dark`, so its text takes the dark theme's colors.
export default function CardCascadeWarm() {
  return (
    <Card className="dark relative w-full max-w-sm rounded bg-[oklch(0.13_0.03_30)] pt-14 text-foreground shadow-none ring-0 transition-all duration-400 ease-out hover:bg-[oklch(0.15_0.035_30)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      {/* The bands are translucent, so the warm near-black under them is part of their color. */}
      <CascadeLines variant="warm" edge="top" />
      <HoverEdge edge="bottom" />
      <Grain variant="single" opacity={0.12} />
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
    </Card>
  )
}
