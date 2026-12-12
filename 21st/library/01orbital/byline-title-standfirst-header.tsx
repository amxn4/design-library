import {
  Byline,
  BylineAvatar,
  BylineDescription,
  BylineName,
} from "@/components/byline/byline"
import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { Heading } from "@/components/heading/heading"
import { Text } from "@/components/text/text"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

// The copy: change text here, not in the markup.
const COPY = {
  kicker: "Feature · Interiors",
  title: "The Slow House on Harrow Lane",
  standfirst:
    "Eleven years, one plasterer and a garden that was allowed to decide where the walls went.",
  initials: "ID",
  name: "Ines Duarte",
  description: "Words · 14 March 2026 · 12 min read",
} as const

/** A byline under the headline of a magazine feature. */
export default function BylineTitleStandfirstHeader() {
  return (
    <div className="flex w-full items-center justify-center rounded-xl border bg-background px-3 py-10 text-foreground sm:px-6">
      <header className="flex w-full max-w-xl flex-col gap-5">
        <Eyebrow>{COPY.kicker}</Eyebrow>
        <Heading variant="serif">{COPY.title}</Heading>
        <Text size="lg" variant="muted">
          {COPY.standfirst}
        </Text>
        <Byline className="mt-2 border-t pt-5">
          <BylineAvatar>
            <Avatar size="lg">
              <AvatarFallback>{COPY.initials}</AvatarFallback>
            </Avatar>
          </BylineAvatar>
          <BylineName>{COPY.name}</BylineName>
          <BylineDescription>{COPY.description}</BylineDescription>
        </Byline>
      </header>
    </div>
  )
}
