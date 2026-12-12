import {
  ExampleGrid,
  ExampleGridItem,
} from "@/components/grid/example-grid"
import { Grid } from "@/components/grid/grid"
import { ColorWash } from "@/components/scene/color-wash"
import { DemoLabel } from "@/components/text/demo-label"
import CustomPalette from "@/components/examples/color-wash/color-wash-custom-palette"
import RoseTeal from "@/components/examples/color-wash/color-wash-rose-teal"

const COPY = {
  color: "color",
  default: "Default: color delft",
  customPalette: "Example: Custom Palette",
  roseTeal: "Example: Rose Teal",
} as const

// The named washes after the default, delft; each is a ground with a lit upper edge and its own grain.
const COLORS = [
  "mint",
  "gold",
  "rose",
  "sky",
  "lilac",
  "vesper",
  "gesso",
] as const

/** Color Wash in each of its eight colors. */
export default function ColorWashDemo() {
  return (
    <div className="grid">
      <Grid
        cols={1}
        gap="sm"
        className="items-start p-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="grid gap-2">
          <div className="relative isolate aspect-video overflow-hidden rounded-(--tile-radius)">
            <ColorWash className="absolute inset-0" />
          </div>
          <DemoLabel>{COPY.default}</DemoLabel>
        </div>
        {COLORS.map((color) => (
          <div key={color} className="grid gap-2">
            <div className="relative isolate aspect-video overflow-hidden rounded-(--tile-radius)">
              <ColorWash color={color} className="absolute inset-0" />
            </div>
            <DemoLabel>{`${COPY.color} ${color}`}</DemoLabel>
          </div>
        ))}
      </Grid>
      <ExampleGrid className="p-6">
        <ExampleGridItem
          name="color-wash-custom-palette"
          caption={COPY.customPalette}
        >
          <CustomPalette />
        </ExampleGridItem>
        <ExampleGridItem name="color-wash-rose-teal" caption={COPY.roseTeal}>
          <RoseTeal />
        </ExampleGridItem>
      </ExampleGrid>
    </div>
  )
}
