import type { ComponentProps } from "react"

import { Grid } from "@/components/grid/grid"
import { BlueHourScene } from "@/components/scene/blue-hour-scene"
import { DemoLabel } from "@/components/text/demo-label"

const COPY = {
  default: "town off, venus on, grain on, the defaults",
  town: "town",
  venus: "venus",
} as const

const ITEMS: { label: string; props: ComponentProps<typeof BlueHourScene> }[] =
  [
    { label: `${COPY.town} on`, props: { town: true } },
    { label: `${COPY.venus} off`, props: { venus: false } },
  ]

/** Blue Hour Scene with its town and Venus each switched. */
export default function BlueHourSceneDemo() {
  return (
    <Grid cols={1} gap="sm" className="p-6 sm:grid-cols-2 lg:grid-cols-3">
      <div className="grid gap-2">
        <div className="dark relative isolate aspect-video overflow-hidden rounded-(--tile-radius) bg-background text-foreground">
          <BlueHourScene />
        </div>
        <DemoLabel>{COPY.default}</DemoLabel>
      </div>
      {ITEMS.map(({ label, props }) => (
        <div key={label} className="grid gap-2">
          <div className="dark relative isolate aspect-video overflow-hidden rounded-(--tile-radius) bg-background text-foreground">
            <BlueHourScene {...props} />
          </div>
          <DemoLabel>{label}</DemoLabel>
        </div>
      ))}
    </Grid>
  )
}
