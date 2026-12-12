import {
  Byline,
  BylineDescription,
  BylineName,
} from "@/components/byline/byline"
import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { LinkButton } from "@/components/link-button/link-button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Introducing Quillmere 2.0",
  title: "One place for your next chapter.",
  description:
    "Projects, notes, and a shared picture of the week. Quillmere’s new workspace is ready to try.",
  brand: "Quillmere",
  byline: "Product update · November 2026",
  cta: "See the workspace",
} as const

/** A card with a jade limned edge and a sans headline, for a product announcement with a link to the release. */
export default function BezelGlassCard() {
  return (
    <Card className="theme-blue surface-limned relative isolate mx-auto min-h-80 w-full max-w-md min-w-0 gap-8 [--card-spacing:--spacing(8)] min-[42rem]:[--card-spacing:--spacing(10)]">
      <CardHeader className="relative z-2 grid-cols-[minmax(0,var(--container-md))] justify-between gap-4">
        <div>
          <Eyebrow variant="mono" className="text-current">
            {COPY.eyebrow}
          </Eyebrow>
        </div>
        <CardTitle
          role="heading"
          aria-level={3}
          className="text-2xl/8 font-[450] tracking-[-0.04em] text-pretty @sm/card-header:text-3xl/9"
        >
          <span className="font-normal tracking-[-0.025em]">{COPY.title}</span>
        </CardTitle>
        <CardDescription className="col-span-full w-full min-w-0 text-base/7 text-balance text-current/75">
          {COPY.description}
        </CardDescription>
      </CardHeader>
      <CardFooter className="relative z-2 mt-auto flex-wrap justify-between gap-x-6 gap-y-2 text-xs/5">
        <Byline size="sm">
          <BylineName>{COPY.brand}</BylineName>
          <BylineDescription>{COPY.byline}</BylineDescription>
        </Byline>
        <LinkButton
          href="#"
          className="h-auto min-h-[38px] max-w-full py-[9px] text-center whitespace-normal"
        >
          {COPY.cta}
        </LinkButton>
      </CardFooter>
    </Card>
  )
}
