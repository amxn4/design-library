import { ArrowDownRight, Wallet } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from packages/blocks-ui/src/components/card.tsx ----
function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}

const costs = [
  { time: "00:00", cost: 28.5 },
  { time: "03:00", cost: 62.4 },
  { time: "06:00", cost: 44.8 },
  { time: "09:00", cost: 88.2 },
  { time: "12:00", cost: 37.9 },
  { time: "15:00", cost: 76.6 },
  { time: "18:00", cost: 55.3 },
  { time: "21:00", cost: 58.4 },
];
const maximum = Math.max(...costs.map((point) => point.cost));

export function Kpi08() {
  return (
    <Card size="sm" className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5 font-normal text-muted-foreground">
          <Wallet aria-hidden="true" className="size-3.5" />
          API cost
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-6">
        <div className="flex items-baseline gap-1 text-3xl leading-none tracking-tight tabular-nums">
          <span className="relative -top-px text-xl leading-none text-muted-foreground">$</span>
          <span>452.10</span>
        </div>
        <div
          role="img"
          aria-label="$452.10 API cost across eight intervals"
          className="flex h-11 w-24 shrink-0 items-end gap-1"
        >
          {costs.map((point) => (
            <span
              key={point.time}
              title={`${point.time}: $${point.cost.toFixed(2)}`}
              className="flex-1 rounded-t-sm bg-orange-500 last:bg-orange-400"
              style={{ height: `${(point.cost / maximum) * 100}%` }}
            />
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-x-3 gap-y-1 py-2 text-xs">
        <span className="text-muted-foreground">Cost decreased</span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex items-center gap-0.5 font-medium text-green-600 tabular-nums">
            <ArrowDownRight aria-hidden="true" className="size-3" />
            $12.00
          </span>
          <span className="text-muted-foreground">vs yesterday</span>
        </span>
      </CardFooter>
    </Card>
  );
}

export default Kpi08
