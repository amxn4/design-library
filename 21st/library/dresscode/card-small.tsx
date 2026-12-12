// Plan usage in small cards. size="sm" on Card drops its padding and gaps from 16px to 12px and the title to
// text-sm, so three meters fit in a sidebar or a dense dashboard row. Each meter is a Progress with its own
// label and value, and the one near its limit gets a footer with what happens next.
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

const USAGE = [
  { id: "invoices", title: "Invoices sent", used: 182, limit: 250, unit: "", note: "" },
  { id: "storage", title: "File storage", used: 4.6, limit: 5, unit: " GB", note: "Uploads stop at 5 GB. Add 50 GB for $4 a month." },
  { id: "clients", title: "Client portals", used: 9, limit: 25, unit: "", note: "" },
]

export default function CardSmallExample() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-3 sm:grid-cols-3">
      {USAGE.map((u) => {
        const pct = Math.round((u.used / u.limit) * 100)
        return (
          <Card key={u.id} size="sm">
            <CardHeader>
              <CardTitle>{u.title}</CardTitle>
              <CardDescription>Resets on January 1</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={pct}>
                <ProgressLabel className="sr-only">{u.title}</ProgressLabel>
                <span className="text-sm tabular-nums">
                  {u.used}
                  {u.unit} of {u.limit}
                  {u.unit}
                </span>
                <ProgressValue />
              </Progress>
            </CardContent>
            {u.note && pct >= 90 ? <CardFooter className="text-xs text-muted-foreground">{u.note}</CardFooter> : null}
          </Card>
        )
      })}
    </div>
  )
}
