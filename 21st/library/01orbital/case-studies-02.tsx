import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { LinkButton } from "@/components/link-button/link-button"
import { PostCategory, PostMeta } from "@/components/post/post"
import {
  Section,
  SectionContent,
} from "@/components/section/section"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const ITEMS = [
  {
    title: "A new home for a growing studio",
    body: "A small creative team brought its projects and services together in a site that is easy to keep up to date.",
    client: "Eusapia Studio",
    kind: "Agency",
  },
  {
    title: "A consistent experience across every page",
    body: "Shared components and design tokens gave the team a consistent foundation for new pages and everyday updates.",
    client: "Eutropia",
    kind: "SaaS",
  },
] as const

export default function CaseStudies02() {
  return (
    <Section>
      {/* The cards share rows (meta, title, description, footer), so the two
          descriptions start level however the titles wrap. */}
      <SectionContent className="grid auto-rows-[auto_auto_auto_1fr] gap-6 *:data-[slot=card]:row-span-4 *:data-[slot=card]:grid *:data-[slot=card]:grid-rows-subgrid *:data-[slot=card]:*:data-[slot=card-header]:row-span-3 *:data-[slot=card]:*:data-[slot=card-header]:grid-rows-subgrid lg:grid-cols-2">
        {ITEMS.map((c) => (
          <Card
            key={c.title}
            className="surface-studio relative isolate min-h-96 gap-8 [--card-spacing:--spacing(8)] min-[42rem]:[--card-spacing:--spacing(10)]"
          >
            <CardHeader className="relative z-2 grid-cols-[minmax(0,var(--container-md))] justify-between gap-5 has-data-[slot=card-action]:grid-cols-[minmax(0,var(--container-md))_auto]">
              <div>
                <PostMeta>
                  <PostCategory className="text-foreground/70">
                    {c.kind}
                  </PostCategory>
                </PostMeta>
              </div>
              <CardTitle
                role="heading"
                aria-level={3}
                className="text-2xl/8 font-[450] tracking-[-0.04em] text-pretty @sm/card-header:text-3xl/9"
              >
                {c.title}
              </CardTitle>
              {/* The description muted and capped at 28rem, the link a size
                  smaller. */}
              <CardDescription className="col-span-full w-full min-w-0 text-base/7 text-balance text-current/75">
                <span className="block max-w-md text-muted-foreground">
                  {c.body}
                </span>
              </CardDescription>
              <CardAction>
                <LinkButton
                  href="#"
                  aria-label={`Read case study: ${c.title}`}
                  variant="secondary"
                  size="icon-lg"
                  className="size-9"
                >
                  <ArrowRightIcon aria-hidden="true" />
                </LinkButton>
              </CardAction>
            </CardHeader>
            <CardFooter className="relative z-2 mt-auto flex-wrap justify-between gap-x-6 gap-y-2 text-xs/5">
              <p className="text-base/7 font-medium">{c.client}</p>
            </CardFooter>
          </Card>
        ))}
      </SectionContent>
    </Section>
  )
}
