"use client"

import { Check } from "lucide-react"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "@/lib/utils"

// ---- inlined from src/registry/bases/base/ui/separator.tsx ----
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

export { Separator };

interface OrderItem {
  id: string;
  imageSrc: string;
  imageAlt: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
}

const orderItems: OrderItem[] = [
  {
    id: "070",
    imageSrc: "https://cdn.21st.dev/assets/mirror/20/20938c528196eb3cd7f3603d1c09be5e16ce31f789b8f4d72335bdfe2e2e3ff7.jpg",
    imageAlt: "iPhone 15 Pro",
    name: "iPhone 15 Pro",
    description: "6.1-inch Super Retina XDR display with ProMotion.",
    price: 999,
    quantity: 2,
  },
  {
    id: "010",
    imageSrc: "https://cdn.21st.dev/assets/mirror/83/836e526efe789a5e73404190dca8d6793abd0421bd96ddd6109829ac48f3e9e3.jpg",
    imageAlt: "AirPods Pro",
    name: "AirPods Pro",
    description: "Active Noise Cancellation with Adaptive Transparency.",
    price: 249,
    quantity: 1,
  },
  {
    id: "012",
    imageSrc: "https://cdn.21st.dev/assets/mirror/a3/a3d8e4c5d84eb834d9469cdd019f8bf5a82bc9378eae4d0ea7d087e0cd439993.jpg",
    imageAlt: "MacBook Air M2",
    name: "MacBook Air M2",
    description: "13-inch laptop with M2 chip and 8GB unified memory.",
    price: 1199,
    quantity: 1,
  },
];

function formatCurrency(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export default function OrderConfirmation() {
  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="mx-auto flex w-full max-w-lg flex-col items-center bg-background px-6 pt-8 pb-10 text-center shadow-lg/5 sm:rounded-xl sm:border md:px-8">
        <div className="flex size-12 items-center justify-center rounded-full border border-green-500/12 bg-green-500/10">
          <Check className="size-6 text-green-500" />
        </div>
        <p className="mt-7 font-medium text-[1.6rem] tracking-tight">
          Thank you for your purchase!
        </p>
        <p className="mt-4 text-muted-foreground text-sm sm:text-base">
          We've sent you an email with your order details to{" "}
          <span className="font-medium text-foreground">order@example.com</span>
          .
        </p>

        <div className="mt-12 flex w-full flex-col gap-8">
          {orderItems.map((item) => (
            <div className="flex items-center gap-4" key={item.id}>
              <div className="flex aspect-square w-14 shrink-0 items-center justify-center rounded-xl border-border/30 bg-secondary shadow-[0_0_15px_2px_rgba(0,0,0,0.1)] sm:w-18">
                <img
                  alt={item.imageAlt}
                  className="size-full select-none rounded-xl object-cover"
                  src={item.imageSrc}
                />
              </div>
              <div className="text-start">
                <p className="font-medium">{item.name}</p>
                <p className="line-clamp-2 text-muted-foreground text-sm">
                  {item.description}
                </p>
              </div>
              <div className="ms-auto flex flex-col items-end">
                <p className="font-medium text-foreground">
                  {formatCurrency(item.price)}
                </p>
                <p className="text-muted-foreground text-sm">
                  &times;{item.quantity}
                </p>
              </div>
            </div>
          ))}
          <Separator />
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">Total</p>
            <p className="font-medium text-foreground">
              {formatCurrency(total)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
