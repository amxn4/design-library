import { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/ui/card.tsx ----
// third-party

function Card({
  className,
  size = "default",
  ...props
}: ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card relative mb-6 rounded-lg border border-border bg-card",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "border-b border-border p-[25px] group-data-[size=sm]/card:p-4",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("h5 font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: ComponentProps<"div">) {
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

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("p-[25px] group-data-[size=sm]/card:p-4", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "border-t border-border px-6.25 py-4 group-data-[size=sm]/card:px-4",
        className
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };

// shadcn

//  ------------------------------ | WIDGETS 11 | ------------------------------  //

export default function Widgets11() {
  return (
    <section>
      <Card className="group relative mb-0 h-64 w-full max-w-sm overflow-hidden rounded-2xl border-none">
        <img
          src="https://cdn.21st.dev/assets/mirror/f3/f318ecd9a32f2c90be17484e63677b4be8e8fae36b28a45ccdaa36bc2416d645.png"
          alt="Widget presentation"
          className="h-full w-full object-cover"
        />
      </Card>
    </section>
  )
}
