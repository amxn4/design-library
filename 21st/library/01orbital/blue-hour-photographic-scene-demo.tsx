import {
  ExampleGrid,
  ExampleGridItem,
} from "@/components/grid/example-grid"
import { Grid } from "@/components/grid/grid"
import { BlueHourPhotographicScene } from "@/components/scene/blue-hour-photographic-scene"
import { DemoLabel } from "@/components/text/demo-label"
import BlueHourPhotographicSceneRoseDusk from "@/components/examples/blue-hour-photographic-scene/blue-hour-photographic-scene-rose-dusk"
import BlueHourPhotographicSceneSeaGlass from "@/components/examples/blue-hour-photographic-scene/blue-hour-photographic-scene-sea-glass"

const COPY = {
  default: "grain on, the default",
  exampleRoseDusk: "Example: Rose Dusk",
  exampleSeaGlass: "Example: Sea Glass",
} as const

/** Blue Hour Photographic Scene at its defaults, grain on, then its two shipped looks. */
export default function BlueHourPhotographicSceneDemo() {
  return (
    <div className="grid">
      <Grid cols={1} gap="sm" className="p-6">
        <div className="grid gap-2">
          <div className="dark relative isolate aspect-video overflow-hidden rounded-(--tile-radius) bg-background text-foreground">
            <BlueHourPhotographicScene className="absolute inset-0" />
          </div>
          <DemoLabel>{COPY.default}</DemoLabel>
        </div>
      </Grid>
      <ExampleGrid cols={2} className="p-6">
        <ExampleGridItem
          name="blue-hour-photographic-scene-rose-dusk"
          caption={COPY.exampleRoseDusk}
        >
          <BlueHourPhotographicSceneRoseDusk />
        </ExampleGridItem>
        <ExampleGridItem
          name="blue-hour-photographic-scene-sea-glass"
          caption={COPY.exampleSeaGlass}
        >
          <BlueHourPhotographicSceneSeaGlass />
        </ExampleGridItem>
      </ExampleGrid>
    </div>
  )
}
