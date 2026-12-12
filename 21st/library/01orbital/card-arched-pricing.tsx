import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { StatValue } from "@/components/stats/stats"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Clarice · Open studio",
  title: "Your own shelf.",
  description: "For potters who can throw independently.",
  price: "$145",
  period: "/ month",
  summary: "Is open studio right for me?",
  body: "You should be comfortable centering clay, trimming, and cleaning a wheel without an instructor. New to clay? Start with the six-week Wheel Foundations course.",
} as const

const FEATURES = [
  "24 hours of wheel time each month",
  "One personal shelf, tools, and glazes",
  "Firing billed at $0.06 per cubic inch",
] as const

/** A pricing Card with an arched top and sandpaper grain, with an expandable answer in the footer. */
export default function CardArchedPricing() {
  return (
    <div className="flex w-full items-center justify-center rounded-xl border bg-background px-3 py-8 text-foreground sm:px-6">
      <Card className="relative isolate w-full max-w-sm rounded-t-full rounded-b-xl pt-12 shadow-none">
        <Grain variant="sandpaper" intensity="fine" />
        <CardHeader className="relative text-center">
          <Eyebrow>{COPY.eyebrow}</Eyebrow>
          <CardTitle className="mt-2 text-3xl tracking-tight">
            {COPY.title}
          </CardTitle>
          <CardDescription className="mt-2">{COPY.description}</CardDescription>
        </CardHeader>
        <CardContent className="relative space-y-5">
          <div className="text-center">
            <StatValue className="inline text-5xl font-medium tracking-tighter">
              {COPY.price}
            </StatValue>
            <span className="ml-2 text-sm text-muted-foreground">
              {COPY.period}
            </span>
          </div>
          <ul className="space-y-2 border-y py-5 text-sm">
            {FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </CardContent>
        <CardFooter className="relative block">
          <Collapsible className="text-sm">
            <CollapsibleTrigger className="cursor-pointer rounded-sm py-2 text-left font-medium underline underline-offset-4 focus-visible:outline-2">
              {COPY.summary}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Text variant="muted" className="pt-3">
                {COPY.body}
              </Text>
            </CollapsibleContent>
          </Collapsible>
        </CardFooter>
      </Card>
    </div>
  )
}
