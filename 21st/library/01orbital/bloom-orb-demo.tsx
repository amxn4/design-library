import type { ComponentProps } from "react"

import {
  ExampleGrid,
  ExampleGridItem,
} from "@/components/grid/example-grid"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { DemoLabel } from "@/components/text/demo-label"
import BloomOrbCeramicStudy from "@/components/examples/bloom-orb/bloom-orb-ceramic-study"
import BloomOrbCornerAccentCard from "@/components/examples/bloom-orb/bloom-orb-corner-accent-card"
import BloomOrbDarkInsetCard from "@/components/examples/bloom-orb/bloom-orb-dark-inset-card"
import BloomOrbSealCard from "@/components/examples/bloom-orb/bloom-orb-seal-card"
import BloomOrbThreeSwatchCard from "@/components/examples/bloom-orb/bloom-orb-three-swatch-card"

// The captions: change text here, not in the markup.
const COPY = {
  hover: "Hover an orb to bloom it: each one blooms to its own accent color.",
  size: "Size",
  body: "Body",
  shade: "Shade",
  accent: "Accent",
  example: "Example",
} as const

// Each color is an OKLCH role. `body` is the lit face, `shade` the graphite
// that models the sphere, `accent` the color it blooms to on hover. The
// default orb is a bone body, graphite shade and teal accent.
const BLOOMS = {
  teal: { l: 0.458, c: 0.052, h: 203 },
  moss: { l: 0.52, c: 0.11, h: 140 },
  gold: { l: 0.66, c: 0.13, h: 85 },
  orange: { l: 0.58, c: 0.16, h: 35 },
  rose: { l: 0.56, c: 0.15, h: 5 },
  violet: { l: 0.5, c: 0.15, h: 300 },
  blue: { l: 0.5, c: 0.14, h: 255 },
} as const

type Item = { label: string } & ComponentProps<typeof BloomOrb>

// Every orb blooms to a different accent, so hovering down the grid shows the
// whole wheel; the caption names each setting that differs from the default.
const ITEMS: Item[] = [
  { label: `${COPY.size} 48`, size: 48 },
  {
    label: `${COPY.size} 76 · ${COPY.accent} moss`,
    size: 76,
    accent: BLOOMS.moss,
  },
  {
    label: `${COPY.size} 120 · ${COPY.accent} gold`,
    size: 120,
    accent: BLOOMS.gold,
  },
  {
    label: `${COPY.body} bone · ${COPY.accent} orange`,
    accent: BLOOMS.orange,
  },
  {
    label: `${COPY.body} peach · ${COPY.accent} rose`,
    body: { l: 0.93, c: 0.03, h: 60 },
    accent: BLOOMS.rose,
  },
  {
    label: `${COPY.body} sky · ${COPY.accent} blue`,
    body: { l: 0.93, c: 0.025, h: 235 },
    accent: BLOOMS.blue,
  },
  {
    label: `${COPY.shade} graphite · ${COPY.accent} violet`,
    accent: BLOOMS.violet,
  },
  {
    label: `${COPY.shade} ember · ${COPY.accent} orange`,
    shade: { l: 0.3, c: 0.05, h: 30 },
    accent: BLOOMS.orange,
  },
  {
    label: `${COPY.shade} indigo · ${COPY.accent} blue`,
    shade: { l: 0.32, c: 0.05, h: 260 },
    accent: BLOOMS.blue,
  },
  { label: `${COPY.accent} teal (default)` },
  { label: `${COPY.accent} moss`, accent: BLOOMS.moss },
  { label: `${COPY.accent} rose`, accent: BLOOMS.rose },
]

// Each look's caption: the example or block that makes it.
const CAPTIONS = {
  bloomOrbCeramicStudy: "Ceramic study",
  bloomOrbThreeSwatchCard: "Color workshop",
  bloomOrbCornerAccentCard: "Common ground",
  bloomOrbSealCard: "Morning ritual",
  bloomOrbDarkInsetCard: "Quiet companion",
} as const

// The orbs sit on their own pale ground: a pale sphere blooming onto a pale
// surface is the whole effect. On a dark ground it flattens into a white disc.
export default function BloomOrbDemo() {
  return (
    <div className="grid w-full gap-8">
      <div className="grid justify-items-center gap-8 bg-background p-6 text-foreground [background:oklch(0.97_0.004_90)]">
        <DemoLabel className="text-center">{COPY.hover}</DemoLabel>
        <div className="grid grid-cols-[repeat(3,auto)] place-items-center items-end gap-x-6 gap-y-12 sm:gap-x-20">
          {ITEMS.map(({ label, ...props }) => (
            <div key={label} className="grid justify-items-center gap-4">
              <BloomOrb {...props} />
              <DemoLabel className="text-center">{label}</DemoLabel>
            </div>
          ))}
        </div>
      </div>
      <ExampleGrid className="p-6">
        <ExampleGridItem
          name="bloom-orb-ceramic-study"
          caption={`${COPY.example}: ${CAPTIONS.bloomOrbCeramicStudy}`}
        >
          <BloomOrbCeramicStudy />
        </ExampleGridItem>
        <ExampleGridItem
          name="bloom-orb-three-swatch-card"
          caption={`${COPY.example}: ${CAPTIONS.bloomOrbThreeSwatchCard}`}
        >
          <BloomOrbThreeSwatchCard />
        </ExampleGridItem>
        <ExampleGridItem
          name="bloom-orb-corner-accent-card"
          caption={`${COPY.example}: ${CAPTIONS.bloomOrbCornerAccentCard}`}
        >
          <BloomOrbCornerAccentCard />
        </ExampleGridItem>
        <ExampleGridItem
          name="bloom-orb-seal-card"
          caption={`${COPY.example}: ${CAPTIONS.bloomOrbSealCard}`}
        >
          <BloomOrbSealCard />
        </ExampleGridItem>
        <ExampleGridItem
          name="bloom-orb-dark-inset-card"
          caption={`${COPY.example}: ${CAPTIONS.bloomOrbDarkInsetCard}`}
        >
          <BloomOrbDarkInsetCard />
        </ExampleGridItem>
      </ExampleGrid>
    </div>
  )
}
