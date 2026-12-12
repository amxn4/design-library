import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Paper } from "@/components/texture/paper"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Material study / 01",
  title: "Clay, before the kiln.",
  description: "An exploration of earth, water, and touch.",
  hint: "Hover the study to warm the glaze.",
} as const

/** A large chalk sphere on oatmeal paper, blooming to terracotta on hover. */
export default function BloomOrbCeramicStudy() {
  return (
    <div className="group relative isolate grid min-h-110 place-items-center gap-7 overflow-hidden bg-muted p-9 text-foreground">
      <Paper intensity="rich" />
      <BloomOrb
        size={184}
        body={{ l: 0.9, c: 0.035, h: 75 }}
        shade={{ l: 0.38, c: 0.055, h: 45 }}
        accent={{ l: 0.63, c: 0.15, h: 40 }}
        className="relative"
      />
      <div className="relative text-center">
        <Eyebrow className="text-current">{COPY.eyebrow}</Eyebrow>
        <SectionTitle size="md" render={<h3 />} className="mt-3">
          {COPY.title}
        </SectionTitle>
        <Text size="sm" className="mt-3">
          {COPY.description}
        </Text>
        <p className="mt-5 text-xs">{COPY.hint}</p>
      </div>
    </div>
  )
}
