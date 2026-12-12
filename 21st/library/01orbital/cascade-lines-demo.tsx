import type { ComponentProps } from "react"

import { Grid } from "@/components/grid/grid"
import { DemoLabel } from "@/components/text/demo-label"
import { CascadeLines } from "@/components/texture/cascade-lines"

const COPY = {
  variant: "variant",
  edge: "edge",
} as const

type Props = ComponentProps<typeof CascadeLines>

// Variant is red-to-amber warm or blue cool, each with its own default edge;
// edge moves the bands to any side.
const ITEMS: { label: string; props: Props }[] = [
  { label: `${COPY.variant} warm, the default`, props: { variant: "warm" } },
  { label: `${COPY.variant} cool`, props: { variant: "cool" } },
  { label: `${COPY.edge} top`, props: { variant: "warm", edge: "top" } },
  { label: `${COPY.edge} bottom`, props: { variant: "warm", edge: "bottom" } },
  { label: `${COPY.edge} left`, props: { variant: "warm", edge: "left" } },
  { label: `${COPY.edge} right`, props: { variant: "warm", edge: "right" } },
]

/** Cascade Lines in both variants, then the warm bands from each edge. */
export default function CascadeLinesDemo() {
  return (
    <Grid cols={1} gap="sm" className="p-6 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map(({ label, props }) => (
        <div key={label} className="grid gap-2">
          {/* The bands are the only color in the tile. */}
          <div
            className={`relative isolate aspect-video overflow-hidden rounded-(--tile-radius) ${props.variant === "cool" ? "bg-[oklch(0.12_0.025_250)]" : "bg-[oklch(0.13_0.03_30)]"}`}
          >
            <CascadeLines {...props} />
          </div>
          <DemoLabel>{label}</DemoLabel>
        </div>
      ))}
    </Grid>
  )
}
