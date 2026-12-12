import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"

// The copy: change text here, not in the markup.
const COPY = {
  name: "Common Ground",
  description:
    "Borrow a book, find a desk, stay for the conversation. Membership starts at $12 a month.",
  hours: "Reading room open daily · 8 am–8 pm",
  title: "A library.",
  aside: "A little company.",
} as const

/** A small sage sphere beside an airy library-membership description. */
export default function BloomOrbCornerAccentCard() {
  return (
    <div className="group relative isolate flex min-h-96 flex-col justify-between overflow-hidden bg-muted p-8 text-foreground">
      <Grain variant="sandpaper" opacity={0.2} />
      <div className="relative flex items-center justify-between gap-5">
        <Eyebrow className="text-current">{COPY.name}</Eyebrow>
        <BloomOrb
          size={68}
          body={{ l: 0.86, c: 0.055, h: 145 }}
          shade={{ l: 0.32, c: 0.055, h: 155 }}
          accent={{ l: 0.49, c: 0.13, h: 155 }}
        />
      </div>
      <div className="relative mt-10">
        <SectionTitle size="md" render={<h3 />} className="max-w-64">
          {COPY.title}
          <br />
          {COPY.aside}
        </SectionTitle>
        <Text size="sm" className="mt-5 max-w-72">
          {COPY.description}
        </Text>
        <p className="mt-6 border-t border-current/20 pt-4 text-xs">
          {COPY.hours}
        </p>
      </div>
    </div>
  )
}
