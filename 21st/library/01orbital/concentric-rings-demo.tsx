import type { ComponentProps } from "react"

import { ConcentricRings } from "@/components/glow/concentric-rings"
import { Grid } from "@/components/grid/grid"
import { DemoLabel } from "@/components/text/demo-label"

// The captions: change text here, not in the markup.
const COPY = {
  small: "size 50%",
  medium: "size 82%",
  full: "size 100%",
  oneRing: "rings 1",
  threeRings: "rings 3, the default",
  fiveRings: "rings 5",
  thin: "ringWidth 1, arcWidth 1.5",
  thick: "ringWidth 3, arcWidth 6",
  arcShort: "arcSweep 40",
  arcLong: "arcSweep 220",
  warm: "ringColor and arcColor warm",
  rose: "ringColor and arcColor rose",
  still: "animate off",
  turning: "animate on",
} as const

type Tile = ComponentProps<typeof ConcentricRings> & { caption: string }

// One row per prop. Any CSS color works for `ringColor` and `arcColor`.
const GROUPS: Tile[][] = [
  [
    { caption: COPY.small, size: "50%" },
    { caption: COPY.medium, size: "82%" },
    { caption: COPY.full, size: "100%" },
  ],
  [
    { caption: COPY.oneRing, rings: 1 },
    { caption: COPY.threeRings, rings: 3 },
    { caption: COPY.fiveRings, rings: 5 },
  ],
  [
    { caption: COPY.thin, ringWidth: 1, arcWidth: 1.5 },
    { caption: COPY.thick, ringWidth: 3, arcWidth: 6 },
  ],
  [
    { caption: COPY.arcShort, arcSweep: 40 },
    { caption: COPY.arcLong, arcSweep: 220 },
  ],
  [
    {
      caption: COPY.warm,
      ringColor: "oklch(0.8 0.12 70 / 0.18)",
      arcColor: "oklch(0.82 0.14 70)",
    },
    {
      caption: COPY.rose,
      ringColor: "oklch(0.74 0.17 350 / 0.18)",
      arcColor: "oklch(0.76 0.17 350)",
    },
  ],
  [
    { caption: COPY.still, animate: false },
    { caption: COPY.turning, animate: true },
  ],
]

/** Concentric Rings with three sizes, one, three and five rings, thin and thick strokes,
 * short and long arcs, two more colorways, then still and turning. */
export default function ConcentricRingsDemo() {
  return (
    <div className="grid w-full gap-8 p-6">
      {GROUPS.map((group) => (
        <Grid
          key={group[0].caption}
          cols={1}
          gap="sm"
          className="sm:grid-cols-2 lg:grid-cols-3"
        >
          {group.map(({ caption, ...props }) => (
            <div key={caption} className="grid gap-2">
              <div className="relative isolate aspect-square overflow-hidden rounded-(--tile-radius)">
                <ConcentricRings
                  className="absolute inset-0"
                  size="82%"
                  {...props}
                />
              </div>
              <DemoLabel>{caption}</DemoLabel>
            </div>
          ))}
        </Grid>
      ))}
    </div>
  )
}
