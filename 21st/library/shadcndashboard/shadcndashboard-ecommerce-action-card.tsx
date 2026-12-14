"use client"

// Shadcn Dashboard (shadcndashboard.dev), MIT License. Source: https://github.com/shadcndashboard/shadcndashboard
// shadcn/ui primitives used by this block (card) are inlined below (MIT, shadcn).

import * as React from "react"
import { cn } from "@/lib/utils"
import { Box, ChartNoAxesColumn, Star, Truck } from "lucide-react"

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
        "cn-card group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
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
        "cn-card-header group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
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
        "cn-card-title text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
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
      className={cn("cn-card-description text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end",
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
      className={cn("cn-card-content px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "cn-card-footer flex items-center rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/card:p-3",
        className
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
const EcommerceActions = [
  {
    id:1,
    title: "Total Orders",
    subtitle: "1920",
    cardIcon: Box,
    badgeColor: "bg-chart-2/10 ",
    badgetxtColor: "text-chart-2",
    statusValue: "+32.8%",
  },
  {
    id:2,
    title: "Orders Shipped",
    subtitle: "1785",
    cardIcon: Truck,
    badgeColor: "bg-rose-600/10 ",
    badgetxtColor: "text-rose-600",
    statusValue: "2.5%",
  },
  {
    id:3,
    title: "Revenue Generated",
    subtitle: "$88,900",
    cardIcon: ChartNoAxesColumn,
    badgeColor: "bg-chart-2/10 text-chart-2",
    badgetxtColor: "text-chart-2",
    statusValue: "+32.8%",
  },
  {
    id:4,
    title: "Customer Satisfaction",
    subtitle: "4.9 / 5.0",
    cardIcon: Star,
    badgeColor: "bg-chart-2/10 ",
    badgetxtColor: "text-chart-2",
    statusValue: "+32.8%",
  },
];

const EcommerceActionCode = () => {
  return (
    <div  className="w-full">
      <Card className="gap-0 py-0!">
        <CardContent className="flex items-center w-full xl:flex-nowrap flex-wrap px-0!">
          {EcommerceActions.map((item) => {
            return (
              <div
                className="xl:w-3/12 lg:w-6/12 w-full lg:border-e lg:max-xl:even:border-e-0 lg:border-b-0 lg:max-xl:nth-[-n+2]:border-b md:border-b md:border-r-0 max-md:border-b border-border last:border-0"
                key={item.id}
              >
                <div className="p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-start">
                      <h5 className="text-sm font-normal">{item.title}</h5>
                      <button className={`p-2.5 rounded-md outline`}>
                        <item.cardIcon size={16} />
                      </button>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h5 className="text-2xl font-semibold">
                        {item.subtitle}
                      </h5>
                      <div className="flex items-center gap-2">
                        <p
                          className={`text-sm font-medium ${item.badgetxtColor}`}
                        >
                          {item.statusValue}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          vs last month
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};

export default EcommerceActionCode;
