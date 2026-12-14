import * as React from "react"
import { type ComponentProps } from "react"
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

export type Kpi07Props = ComponentProps<typeof Card> & {
  title: string;
  value: number;
  target: number;
  unit: string;
  period?: string;
};

export function Kpi07({ title, value, target, unit, period = "this month's", ...props }: Kpi07Props) {
  const current = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  const goal = Number.isFinite(target) ? Math.max(0, Math.floor(target)) : 0;
  const progress = goal > 0 ? Math.min(1, current / goal) : 0;
  const percentage = Math.round(progress * 100);
  const segments = 42;
  const activeSegments = Math.round(progress * segments);
  const format = (number: number) => number.toLocaleString("en-US");

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="font-normal">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl leading-none tracking-tight tabular-nums">{format(current)}</span>
            <span className="text-base text-muted-foreground">{unit}</span>
          </div>
          <span className="text-sm text-muted-foreground tabular-nums">{format(goal)} target</span>
        </div>
        <div
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          aria-valuetext={`${format(current)} of ${format(goal)} target reached`}
          className="flex h-8 gap-0.5"
        >
          {Array.from({ length: segments }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cn("min-w-0 flex-1 rounded-full", index < activeSegments ? "bg-green-500" : "bg-green-500/15")}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {goal > 0 ? `${percentage}% of ${period} target reached.` : "Set a target to track your progress."}
        </p>
      </CardContent>
    </Card>
  );
}

export default Kpi07
