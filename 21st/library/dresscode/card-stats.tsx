// A row of KPI cards for an invoicing dashboard. Each card is CardHeader with the label as CardDescription,
// the number as CardTitle and the change as a Badge in CardAction (the header's top-right slot), then a
// CardFooter with what the number is compared against. The grid is one column on phones, three from sm.
import { TrendingDown, TrendingUp } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

const STATS = [
  { label: "Revenue", value: "$48,210", change: "+12.4%", up: true, good: true, note: "$42,890 in October" },
  { label: "Unpaid invoices", value: "$6,380", change: "-8.1%", up: false, good: true, note: "14 invoices, 3 overdue" },
  { label: "Days to get paid", value: "11.2", change: "+1.6", up: true, good: false, note: "Up from 9.6 last month" },
]

export default function CardStatsExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {STATS.map((s) => {
        const Icon = s.up ? TrendingUp : TrendingDown
        return (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{s.value}</CardTitle>
              <CardAction>
                <Badge variant={s.good ? "secondary" : "destructive"}>
                  <Icon data-icon="inline-start" aria-hidden />
                  {s.change}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="text-muted-foreground">{s.note}</CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
