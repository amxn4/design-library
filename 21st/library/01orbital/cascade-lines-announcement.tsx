import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { HoverEdge } from "@/components/glow/hover-edge"
import { CascadeLines } from "@/components/texture/cascade-lines"
import {
  Card,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "The next edition",
  title: "A new collection is taking shape.",
  link: { label: "Take a look", href: "#" },
} as const

/** An announcement panel with warm CascadeLines falling from the top and a HoverEdge line that lights when the panel is hovered. */
export default function CascadeLinesAnnouncement() {
  return (
    <Card className="dark relative w-full max-w-lg items-start gap-4 rounded-lg border border-border bg-[oklch(0.13_0.03_30)] pt-14 text-foreground shadow-none ring-0 [--card-spacing:--spacing(8)]">
      {/* The bands are translucent, so the warm near-black under them is part of their color. */}
      <CascadeLines />
      <HoverEdge />
      <CardHeader className="gap-4">
        <Eyebrow variant="mono" className="text-current">
          {COPY.eyebrow}
        </Eyebrow>
        <CardTitle className="font-display text-3xl/9 font-medium tracking-tight">
          {COPY.title}
        </CardTitle>
      </CardHeader>
      <CardFooter>
        <a
          href={COPY.link.href}
          className="text-sm/6 underline underline-offset-4"
        >
          {COPY.link.label}
        </a>
      </CardFooter>
    </Card>
  )
}
