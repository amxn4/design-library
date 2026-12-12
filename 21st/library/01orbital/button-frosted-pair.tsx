import { LinkButton } from "@/components/link-button/link-button"
import { MoonSphere } from "@/components/orbs/moon-sphere"
import { SectionTitle } from "@/components/section/section"
import { Text } from "@/components/text/text"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Light that follows the room",
  body: "Set a scene once and every lamp in the house keeps to it.",
  primary: "Get started",
  secondary: "See the scenes",
} as const

export default function ButtonFrostedPair() {
  return (
    <section className="dark relative isolate flex min-h-96 w-full flex-1 flex-col items-center justify-center gap-6 overflow-hidden bg-background px-6 py-16 text-center text-foreground">
      <MoonSphere
        size={460}
        className="absolute top-1/2 left-1/2 -z-10 mt-10 -translate-x-1/2"
      />
      <SectionTitle size="md" className="max-w-lg text-balance">
        {COPY.title}
      </SectionTitle>
      <Text size="md" className="max-w-md text-foreground/80">
        {COPY.body}
      </Text>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <LinkButton href="#" size="lg" className="text-base" type="button">
          {COPY.primary}
        </LinkButton>
        <LinkButton
          href="#"
          size="lg"
          className="relative border-current/25 bg-background/15 text-base text-foreground shadow-md inset-ring-2 inset-ring-current/20 backdrop-blur-md hover:bg-background/25"
        >
          {COPY.secondary}
        </LinkButton>
      </div>
    </section>
  )
}
