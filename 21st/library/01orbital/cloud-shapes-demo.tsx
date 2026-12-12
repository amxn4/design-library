import {
  CloudShape,
  type CloudShapeName,
} from "@/components/graphics/cloud-shapes"
import {
  ExampleGrid,
  ExampleGridItem,
} from "@/components/grid/example-grid"
import { DemoLabel } from "@/components/text/demo-label"
import CloudShapesPaperObjects from "@/components/examples/cloud-shapes/cloud-shapes-paper-objects"
import CloudShapesTeamAvatars from "@/components/examples/cloud-shapes/cloud-shapes-team-avatars"

// The captions: change text here, not in the markup.
const COPY = {
  shape: "Shape",
  palette: "Palette",
  scale: "Scale",
  example: "Example",
} as const

// Every shape the component draws, each at its designed size.
const SHAPES: CloudShapeName[] = [
  "circle",
  "pill",
  "vpill",
  "square",
  "squircle",
  "chip",
  "rect",
  "blob",
  "egg",
  "pebble",
  "semicircle",
  "arch",
  "lozenge",
  "shield",
]

// The crescent's tint: any two CSS colors. The first is the default.
const PALETTES = {
  rose: {
    main: "oklch(0.638 0.107 20.5)",
    accent: "oklch(0.616 0.057 195.8)",
  },
  coral: {
    main: "oklch(0.582 0.122 31.3)",
    accent: "oklch(0.638 0.107 20.5)",
  },
  teal: {
    main: "oklch(0.616 0.057 195.8)",
    accent: "oklch(0.582 0.122 31.3)",
  },
  purple: {
    main: "oklch(0.581 0.057 319.9)",
    accent: "oklch(0.638 0.107 20.5)",
  },
  gold: {
    main: "oklch(0.69 0.097 88.5)",
    accent: "oklch(0.616 0.057 195.8)",
  },
} as const

// Multiples of a shape's designed size.
const SCALES = [0.6, 1, 1.5] as const

// One example per value. Palette and scale rows use the squircle.
const ITEMS = [
  ...SHAPES.map((shape) => ({
    label: `${COPY.shape} ${shape}`,
    props: { shape },
  })),
  ...(Object.keys(PALETTES) as (keyof typeof PALETTES)[]).map((name) => ({
    label: `${COPY.palette} ${name}`,
    props: { shape: "squircle", palette: PALETTES[name] } as const,
  })),
  ...SCALES.map((scale) => ({
    label: `${COPY.scale} ${scale}`,
    props: { shape: "squircle", scale } as const,
  })),
]

// Each look's caption: the example or block that makes it.
const CAPTIONS = {
  cloudShapesPaperObjects: "Paper objects",
  cloudShapesTeamAvatars: "Team avatars",
} as const

/** Cloud Shape in every shape, then five palettes and three scales, then the
 * looks already built from it. */
export default function CloudShapesDemo() {
  return (
    <div className="grid w-full gap-8">
      <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-12 p-6">
        {ITEMS.map(({ label, props }) => (
          <div key={label} className="grid justify-items-center gap-4">
            <CloudShape {...props} />
            <DemoLabel className="text-center">{label}</DemoLabel>
          </div>
        ))}
      </div>
      <ExampleGrid className="p-6">
        <ExampleGridItem
          name="cloud-shapes-paper-objects"
          caption={`${COPY.example}: ${CAPTIONS.cloudShapesPaperObjects}`}
        >
          <CloudShapesPaperObjects />
        </ExampleGridItem>
        <ExampleGridItem
          name="cloud-shapes-team-avatars"
          caption={`${COPY.example}: ${CAPTIONS.cloudShapesTeamAvatars}`}
        >
          <CloudShapesTeamAvatars />
        </ExampleGridItem>
      </ExampleGrid>
    </div>
  )
}
