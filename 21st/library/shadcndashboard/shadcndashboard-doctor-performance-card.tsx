// Shadcn Dashboard (shadcndashboard.dev), MIT License. Source: https://github.com/shadcndashboard/shadcndashboard
// shadcn/ui primitives used by this block (card, badge) are inlined below (MIT, shadcn).
import * as React from "react"
import { cn } from "@/lib/utils"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { Stethoscope } from "lucide-react"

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
const badgeVariants = cva(
  "cn-badge group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "cn-badge-variant-default bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "cn-badge-variant-secondary bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "cn-badge-variant-destructive bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "cn-badge-variant-outline border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "cn-badge-variant-ghost hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "cn-badge-variant-link text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
const doctors = [
  { name: "Dr. Sarah Mitchell", avatar: "https://cdn.21st.dev/assets/mirror/5b/5b715998b6b01a28d5fd3f6d6626eede4c303a171bea1a303b4a7dbd046962fb.webp", specialty: "Cardiology",  patients: 148, rating: 4.9, status: "Available" },
  { name: "Dr. James Carter",   avatar: "https://cdn.21st.dev/assets/mirror/7b/7bbb88b1531ece961089bdf0ea3b77f6c8d4c8dc8557e57e7f8ac8a494051eb1.webp", specialty: "Neurology",   patients: 132, rating: 4.8, status: "On Duty"   },
  { name: "Dr. Priya Sharma",   avatar: "https://cdn.21st.dev/assets/mirror/58/580475d5b9d5997b617902683d892f5c0416f0db8a27856d2ef87b0b02926723.webp", specialty: "Pediatrics",  patients: 121, rating: 4.9, status: "Available" },
  { name: "Dr. Robert Chen",    avatar: "https://cdn.21st.dev/assets/mirror/18/1869f5e7474f541924919d01af5bd3bdad85e6fddb30a463711cf79b63644eeb.webp", specialty: "Orthopedics", patients: 115, rating: 4.7, status: "On Leave"  },
  { name: "Dr. Emily Walsh",    avatar: "https://cdn.21st.dev/assets/mirror/5c/5c0bb39060b08e1a1d8fbbe99cabad71a836b139b07e2af63434888b0054150a.webp", specialty: "Oncology",    patients: 98,  rating: 4.8, status: "On Duty"   },
];

const statusClass: Record<string, string> = {
  Available: "bg-chart-2/10! text-chart-2!",
  "On Duty":  "bg-primary/10! text-primary!",
  "On Leave": "bg-orange-600/10! text-orange-600!",
};

export default function DoctorPerformance() {
  return (
    <div className="w-full max-w-md">
    <Card className="gap-0!">
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center gap-2">
          <Stethoscope size={16} className="text-muted-foreground" />
          Doctor Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0! pb-0!">
        <div className="flex flex-col">
          {doctors.map((doc) => (
            <div key={doc.name} className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0">
              <img
                src={doc.avatar}
                alt={doc.name}
                width={32}
                height={32}
                className="rounded-full shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                <p className="text-xs text-muted-foreground">{doc.specialty} · {doc.patients} patients</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge className={statusClass[doc.status]}>{doc.status}</Badge>
                <span className="text-xs text-muted-foreground">★ {doc.rating}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
