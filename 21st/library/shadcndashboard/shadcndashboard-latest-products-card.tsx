"use client"

import { Box } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"

// ---- inlined from src/components/ui/card.tsx ----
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

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };

// ---- inlined from src/components/ui/scroll-area.tsx ----
function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaPrimitive.Root.Props) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] transition-color-shadow outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "cn-scroll-area-scrollbar flex touch-none p-px transition-colors select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:border-t data-[orientation=horizontal]:border-t-transparent data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:border-l data-[orientation=vertical]:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="cn-scroll-area-thumb relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar };

export default function LatestProducts() {
  interface product {
    id: string;
    img: string;
    productName: string;
    value: string;
  }

  const latestProducts: product[] = [
    {
      id: "1",
      img: "https://cdn.21st.dev/assets/mirror/da/da5cb6c953477ab663b25c474027c986a6d0eabdf0fac2ba53c03af70640bcaf.webp",
      productName: "Wireless Charging Pad",
      value: "$75.00",
    },
    {
      id: "2",
      img: "https://cdn.21st.dev/assets/mirror/9a/9a6661e425d777878d5899350f038b7ac9dbea149daf142cffb80c5fdc0486c7.webp",
      productName: "Ergonomic Office Chair",
      value: "$350.00",
    },
    {
      id: "3",
      img: "https://cdn.21st.dev/assets/mirror/e1/e1323a7eabb8d39dff53c53284d0251bc68f6e9b7f66a962aafe5785aee1ba07.webp",
      productName: "Smart Home Camera",
      value: "$180.00",
    },
    {
      id: "4",
      img: "https://cdn.21st.dev/assets/mirror/b5/b59d5e900fbe8fb0f4b30a39cf895b73e2c9e2b66335b477c16391200e4be0fc.webp",
      productName: "Bluetooth Soundbar",
      value: "$200.00",
    },
    {
      id: "5",
      img: "https://cdn.21st.dev/assets/mirror/9a/9a6661e425d777878d5899350f038b7ac9dbea149daf142cffb80c5fdc0486c7.webp",
      productName: "Ergonomic Office Chair",
      value: "$350.00",
    },
    {
      id: "6",
      img: "https://cdn.21st.dev/assets/mirror/e1/e1323a7eabb8d39dff53c53284d0251bc68f6e9b7f66a962aafe5785aee1ba07.webp",
      productName: "Smart Home Camera",
      value: "$180.00",
    },
  ];

  return (
    <div className="w-full max-w-lg">
    <Card className="gap-0!">
      <CardHeader className="border-b border-border  flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Box size={16} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            Latest Products
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col px-0!">
        <ScrollArea className="h-84.75">
          {latestProducts.map((product) => (
            <div
              key={product.id}
              className="p-4 flex items-center justify-between border-b border-border  last:border-b-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <img
                  src={product.img}
                  alt="product_image"
                  className="w-10 h-10 rounded-sm"
                />
                <div className="flex flex-col">
                  <h6 className="text-base font-medium">{product.productName}</h6>
                  <p className="text-sm font-normal text-muted-foreground">8.49k users</p>
                </div>
              </div>
              <p className="text-sm font-medium text-foreground">
                {product.value}
              </p>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
    </div>
  );
}
