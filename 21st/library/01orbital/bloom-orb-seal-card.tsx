import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Paper } from "@/components/texture/paper"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Daily bread / No. 03",
  title: "A slow morning.",
  description: "Sourdough, cultured butter, and a pot of breakfast tea.",
  details: "Baked at 06:30 · served until 11",
} as const

/** A golden sphere in a circular seal on pale peach, with a narrow receipt below. */
export default function BloomOrbSealCard() {
  return (
    <div className="group relative isolate flex min-h-112 flex-col items-center justify-center gap-7 overflow-hidden bg-muted p-8 text-foreground">
      <Paper intensity="default" />
      <div className="relative grid size-44 place-items-center rounded-full border border-current/25">
        <BloomOrb
          size={108}
          body={{ l: 0.88, c: 0.12, h: 85 }}
          shade={{ l: 0.43, c: 0.09, h: 55 }}
          accent={{ l: 0.66, c: 0.18, h: 60 }}
        />
      </div>
      <div className="relative w-full max-w-64 border-y border-current/30 py-5">
        <Eyebrow className="text-current">{COPY.eyebrow}</Eyebrow>
        <SectionTitle size="md" render={<h3 />} className="mt-3">
          {COPY.title}
        </SectionTitle>
        <Text size="sm" className="mt-3">
          {COPY.description}
        </Text>
        <p className="mt-5 font-mono text-xs">{COPY.details}</p>
      </div>
    </div>
  )
}
