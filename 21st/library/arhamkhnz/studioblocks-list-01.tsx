"use client"

import * as React from "react"
import { useId, useState, type ComponentProps, type ComponentType, type SVGProps } from "react"
import { cn } from "@/lib/utils"
import { format, parseISO } from "date-fns"
import { CalendarDays } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"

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

// ---- inlined from packages/blocks-ui/src/components/empty.tsx ----
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn(
        "font-heading text-sm font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}

// ---- inlined from packages/blocks-ui/src/components/separator.tsx ----
function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }

// ---- inlined from packages/blocks-ui/src/components/toggle.tsx ----
const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-muted",
      },
      size: {
        default:
          "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }

// ---- inlined from packages/blocks-ui/src/components/toggle-group.tsx ----
const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-lg group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-lg group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-lg group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        className
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }

export type Renewal = {
  name: string;
  plan?: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Amount in currency units, not cents. */
  amount: number;
};

export type RenewalDay = {
  /** Date in YYYY-MM-DD format. */
  date: string;
  total: number;
  items: readonly Renewal[];
};

export type RenewalWeek = {
  rangeLabel: string;
  total: number;
  count: number;
  days: readonly RenewalDay[];
};

export type List01Props = ComponentProps<typeof Card> & {
  /** Totals are supplied by the caller. */
  data: RenewalWeek;
  currency?: string;
};

function formatDate(date: string, pattern: string) {
  return format(parseISO(date), pattern);
}

export function List01({ data, currency = "USD", className, ...props }: List01Props) {
  const detailsId = useId();
  const [selectedDay, setSelectedDay] = useState(0);
  const activeDay = data.days[selectedDay] ?? data.days[0];
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 0 });

  return (
    <Card className={cn("mx-auto w-full max-w-md", className)} {...props}>
      <CardHeader className="items-center">
        <CardTitle className="text-sm font-normal text-muted-foreground">Upcoming renewals</CardTitle>
        <CardAction className="row-span-1 flex items-center gap-1.5 self-center text-xs text-muted-foreground">
          <CalendarDays aria-hidden="true" className="size-3.5" />
          {data.rangeLabel}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="col-span-full text-3xl leading-none font-normal tracking-tight tabular-nums">
            {money.format(data.total)}
          </div>
          <p className="text-xs text-muted-foreground">
            {data.count} {data.count === 1 ? "subscription" : "subscriptions"} due this week
          </p>
        </div>
        <ToggleGroup
          aria-label="Renewal dates"
          multiple={false}
          value={activeDay ? [activeDay.date] : []}
          onValueChange={(values) => {
            const index = data.days.findIndex((day) => day.date === values[0]);
            if (index !== -1) setSelectedDay(index);
          }}
          className="grid w-full grid-cols-7 gap-1"
        >
          {data.days.map((day) => (
            <ToggleGroupItem
              key={day.date}
              value={day.date}
              aria-controls={detailsId}
              aria-label={`${formatDate(day.date, "EEEE, MMM d, yyyy")}, ${day.items.length} ${day.items.length === 1 ? "renewal" : "renewals"}`}
              className="h-auto min-w-0 flex-col gap-1 px-0 py-2"
            >
              <span className="text-xs text-muted-foreground">{formatDate(day.date, "EEE")}</span>
              <span className="tabular-nums">{formatDate(day.date, "d")}</span>
              <span
                aria-hidden="true"
                className={cn("size-1 rounded-full bg-muted-foreground", !day.items.length && "invisible")}
              />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div id={detailsId} aria-live="polite" aria-atomic="true" className="flex flex-col gap-2">
          {activeDay && (
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span>{formatDate(activeDay.date, "EEEE, MMM d")}</span>
              <span className="text-muted-foreground tabular-nums">{money.format(activeDay.total)}</span>
            </div>
          )}
          <Separator />
          {activeDay?.items.length ? (
            <ul aria-label="Subscriptions renewing on the selected date" className="flex flex-col gap-2">
              {activeDay.items.map((item, index) => (
                <li key={`${item.name}-${index}`} className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    {item.icon ? (
                      <item.icon aria-hidden="true" className="size-5 shrink-0" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="grid size-4 shrink-0 place-items-center text-xs text-muted-foreground"
                      >
                        {item.name.trim().slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm wrap-break-word">{item.name}</p>
                      {item.plan && <p className="text-xs wrap-break-word text-muted-foreground">{item.plan}</p>}
                    </div>
                    <span className="shrink-0 text-xs tabular-nums">{money.format(item.amount)}</span>
                  </div>
                  {index < activeDay.items.length - 1 && <Separator />}
                </li>
              ))}
            </ul>
          ) : (
            <Empty className="py-4">
              <EmptyDescription className="text-xs">No renewals for this date.</EmptyDescription>
            </Empty>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Amounts before applicable taxes.</p>
      </CardContent>
    </Card>
  );
}

export default List01
