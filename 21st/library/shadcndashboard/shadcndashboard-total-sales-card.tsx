"use client"

// Shadcn Dashboard (shadcndashboard.dev), MIT License. Source: https://github.com/shadcndashboard/shadcndashboard
// shadcn/ui primitives used by this block (card) are inlined below (MIT, shadcn).

import * as React from "react"
import { cn } from "@/lib/utils"
import { Icon } from "@iconify/react"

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
const TotalSalesCode = () => {
  return (
    <div className="w-full max-w-xl">
      <Card className="relative pb-0">
        <CardHeader className="flex flex-col gap-0.5">
          <CardDescription className="text-sm font-normal text-muted-foreground">
            Total Sales
          </CardDescription>
          <CardTitle className="text-base font-medium">Shadcn Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="relative flex flex-col justify-between gap-2 h-full pb-4">
          <div className="flex items-center gap-10">
            <div className="flex flex-col gap-2 self-end shrink-0">
              <h5 className="text-2xl leading-tight font-semibold">
                $98,452.76
              </h5>
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-chart-2/15 text-chart-2 flex items-center justify-center">
                  <Icon
                    icon="solar:arrow-up-line-duotone"
                    width={14}
                    height={14}
                  />
                </span>
                <p className="text-sm font-medium text-chart-2!">+32.8%</p>
              </div>
            </div>
            <img
              src="https://cdn.21st.dev/assets/mirror/54/543c8925c634e76a03635d8bb01dc814b1443ff2e78dee6db79fd69afb0b8161.webp"
              alt="chasing_grades_bg"
              className="absolute bottom-0 right-0 w-48 h-auto object-contain pointer-events-none lg:block hidden"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TotalSalesCode;
