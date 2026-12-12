import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Plate IV",
  description: "Tipped in by hand",
} as const

// A plate tipped in by hand: a Card of cream paper with a hairline edge and a
// soft cast shadow, on a cream page. In dark mode, black paper on a black page.
export default function CardPaper() {
  return (
    <div className="w-full max-w-sm rounded-md bg-muted p-10">
      <Card className="relative overflow-visible rounded-none border border-border bg-muted text-foreground text-inherit shadow-(--box-shadow) ring-0 *:[img:first-child]:rounded-t-none *:[img:last-child]:rounded-b-none">
        <CardHeader>
          <CardTitle>{COPY.title}</CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
