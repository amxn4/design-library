import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { StatLabel, StatValue } from "@/components/stats/stats"
import { Text } from "@/components/text/text"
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
import { Progress } from "@/components/ui/progress"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Phyllis Studio · Client portal",
  title: "Moriana identity",
  description: "Round 02 · Packaging and wordmark",
  count: "03",
  status: "of 4 milestones approved",
  next: "Next: final artwork · November 12",
  progressLabel: "Identity project completion",
  summary: "What needs my review?",
  body: "Confirm the uncoated stock for the 250 g coffee bag and check the legal address on the back panel. Send both notes to your project lead, Christina, by November 9.",
} as const

/** A square Card tracking client milestones with a thin Progress bar and an expandable review note. */
export default function CardClientApproval() {
  return (
    <div className="flex w-full items-center justify-center rounded-xl border bg-background px-3 py-8 text-foreground sm:px-6">
      <Card className="w-full max-w-md shadow-none ring-0">
        <CardHeader>
          <Eyebrow>{COPY.eyebrow}</Eyebrow>
          <CardTitle className="mt-2 text-3xl font-medium tracking-tighter">
            {COPY.title}
          </CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 border-y py-5">
            <StatValue className="text-6xl font-light tracking-tighter">
              {COPY.count}
            </StatValue>
            <div>
              <StatLabel className="font-medium text-current">
                {COPY.status}
              </StatLabel>
              <p className="mt-1 text-xs text-muted-foreground">{COPY.next}</p>
            </div>
          </div>
          <Progress
            value={75}
            aria-label={COPY.progressLabel}
            className="mt-6 [&_[data-slot=progress-track]]:h-1.5 [&_[data-slot=progress-track]]:rounded-none"
          />
        </CardContent>
        <CardFooter className="block">
          <Collapsible>
            <CollapsibleTrigger className="cursor-pointer rounded-sm py-2 text-left text-sm font-medium underline underline-offset-4 focus-visible:outline-2">
              {COPY.summary}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Text size="sm" variant="muted" className="mt-3">
                {COPY.body}
              </Text>
            </CollapsibleContent>
          </Collapsible>
        </CardFooter>
      </Card>
    </div>
  )
}
