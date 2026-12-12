"use client";

import * as React from "react";
import { CoffeeIcon, PackageIcon, ShirtIcon, Trash2Icon, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";
import { Separator } from "@/components/ui/separator";

type Item = { id: string; name: string; variant: string; price: number; quantity: number; icon: LucideIcon };

const initialItems: Item[] = [
  { id: "tee", name: "Everyday Tee", variant: "Sand, M", price: 28, quantity: 2, icon: ShirtIcon },
  { id: "mug", name: "Stoneware Mug", variant: "Matte black", price: 18, quantity: 1, icon: CoffeeIcon },
  { id: "tote", name: "Canvas Tote", variant: "Natural", price: 24, quantity: 1, icon: PackageIcon },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function NumberInputCart() {
  const [items, setItems] = React.useState(initialItems);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const update = (id: string, quantity: number) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)));

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <item.icon aria-hidden="true" className="size-5" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{item.name}</span>
              <span className="text-xs text-muted-foreground">{item.variant}</span>
            </div>
            <NumberInput
              value={item.quantity}
              onValueChange={(value) => update(item.id, value ?? 1)}
              min={1}
              max={9}
              className="w-24"
            >
              <NumberInputGroup className="h-7">
                <NumberInputDecrement className="w-7" />
                <NumberInputControl aria-label={`${item.name} quantity`} className="px-0 text-center" />
                <NumberInputIncrement className="w-7" />
              </NumberInputGroup>
            </NumberInput>
            <span className="w-16 text-end text-sm font-medium tabular-nums">
              {usd.format(item.price * item.quantity)}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${item.name}`}
              className="text-muted-foreground"
              onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
      ) : null}
      <Separator />
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium tabular-nums">{usd.format(subtotal)}</span>
      </div>
    </div>
  );
}
