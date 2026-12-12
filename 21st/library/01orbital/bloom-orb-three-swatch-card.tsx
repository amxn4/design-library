import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Saturday workshop",
  title: "Get to know color.",
  description:
    "Mix pigments by hand and build a palette that feels like yours.",
  details: "November 21 · All materials provided",
} as const

/** Three small pastel spheres arranged as material swatches on lilac stock. */
export default function BloomOrbThreeSwatchCard() {
  return (
    <div className="group relative isolate flex min-h-96 flex-col justify-center overflow-hidden bg-muted p-6 text-foreground">
      <Grain variant="square" opacity={0.22} />
      <div className="relative flex items-center justify-between gap-2 border-b border-current/20 pb-9">
        <BloomOrb
          size={62}
          body={{ l: 0.87, c: 0.07, h: 300 }}
          shade={{ l: 0.4, c: 0.08, h: 300 }}
          accent={{ l: 0.62, c: 0.18, h: 300 }}
        />
        <BloomOrb
          size={92}
          body={{ l: 0.9, c: 0.055, h: 25 }}
          shade={{ l: 0.42, c: 0.065, h: 20 }}
          accent={{ l: 0.67, c: 0.16, h: 25 }}
        />
        <BloomOrb
          size={62}
          body={{ l: 0.9, c: 0.07, h: 95 }}
          shade={{ l: 0.45, c: 0.06, h: 80 }}
          accent={{ l: 0.73, c: 0.15, h: 90 }}
        />
      </div>
      <div className="relative pt-7">
        <Eyebrow className="text-current">{COPY.eyebrow}</Eyebrow>
        <SectionTitle size="md" render={<h3 />} className="mt-3">
          {COPY.title}
        </SectionTitle>
        <Text size="sm" className="mt-4">
          {COPY.description}
        </Text>
        <p className="mt-6 text-xs">{COPY.details}</p>
      </div>
    </div>
  )
}
