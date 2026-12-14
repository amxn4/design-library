"use client";

import * as React from "react";
import {
  CoffeeIcon,
  LampDeskIcon,
  PlusIcon,
  ShoppingCartIcon,
  SproutIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const products = [
  { id: "mug", name: "Ceramic Mug", price: "$18", icon: CoffeeIcon },
  { id: "lamp", name: "Desk Lamp", price: "$64", icon: LampDeskIcon },
  { id: "plant", name: "Snake Plant", price: "$32", icon: SproutIcon },
];

export default function IndicatorCartDemo() {
  const [cart, setCart] = React.useState(2);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm font-semibold">Home Goods</span>
          <span className="text-xs text-muted-foreground">Free shipping over $50</span>
        </div>
        <Indicator>
          <Button variant="outline" size="icon-lg" aria-label={`Cart, ${cart} items`}>
            <ShoppingCartIcon />
          </Button>
          <IndicatorBadge count={cart} tone="default" countAnimation="roll" />
        </Indicator>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {products.map((product) => (
          <div key={product.id} className="flex flex-col gap-2 rounded-lg border bg-card p-2">
            <div className="flex aspect-square w-full items-center justify-center rounded-md bg-muted text-muted-foreground">
              <product.icon className="size-7" />
            </div>
            <div className="flex flex-col">
              <span className="truncate text-xs font-medium">{product.name}</span>
              <span className="text-xs text-muted-foreground">{product.price}</span>
            </div>
            <Button size="xs" variant="secondary" onClick={() => setCart((c) => c + 1)}>
              <PlusIcon />
              Add
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
