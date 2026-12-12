"use client";

import * as React from "react";
import { CheckIcon, CircleAlertIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";
import { Switch } from "@/components/ui/switch";

const products: Record<string, { name: string; price: string; image: string }> = {
  lamp: { name: "Arc floor lamp", price: "$189", image: "photo-1507473885765-e6ed057f782c" },
  chair: { name: "Oak lounge chair", price: "$420", image: "photo-1567538096630-e0c55bd6374c" },
  vase: { name: "Stoneware vase", price: "$64", image: "photo-1578500494198-246f612d3b3d" },
  rug: { name: "Wool area rug", price: "$310", image: "photo-1600166898405-da9535204843" },
  clock: { name: "Wall clock", price: "$78", image: "photo-1563861826100-9cb868fdbe1c" },
};

type Status = "saved" | "saving" | "failed";

function saveOrder(shouldFail: boolean) {
  return new Promise<void>((resolve, reject) =>
    setTimeout(() => (shouldFail ? reject(new Error("Network error")) : resolve()), 900),
  );
}

export default function SortableOptimisticSave() {
  const [order, setOrder] = React.useState(Object.keys(products));
  const [status, setStatus] = React.useState<Status>("saved");
  const [failSaves, setFailSaves] = React.useState(false);
  const request = React.useRef(0);

  const handleChange = async (next: string[]) => {
    const previous = order;
    const id = ++request.current;
    setOrder(next);
    setStatus("saving");
    try {
      await saveOrder(failSaves);
      if (id === request.current) setStatus("saved");
    } catch {
      if (id !== request.current) return;
      setOrder(previous);
      setStatus("failed");
      toast.error("Could not save the new order", {
        description: "The list was restored to its last saved order.",
      });
    }
  };

  return (
    <Card className="w-full max-w-md gap-4">
      <CardHeader>
        <CardTitle>Featured products</CardTitle>
        <CardDescription>Shown on the storefront in this order.</CardDescription>
        <CardAction>
          {status === "saving" && (
            <Badge variant="secondary">
              <Loader2Icon className="animate-spin" aria-hidden="true" />
              Saving
            </Badge>
          )}
          {status === "saved" && (
            <Badge variant="secondary">
              <CheckIcon aria-hidden="true" />
              Saved
            </Badge>
          )}
          {status === "failed" && (
            <Badge variant="destructive">
              <CircleAlertIcon aria-hidden="true" />
              Not saved
            </Badge>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <Sortable
          handle
          value={order}
          onValueChange={handleChange}
          getItemLabel={(id) => products[id]?.name}
        >
          <SortableContent aria-label="Featured products" className="gap-1.5">
            {({ order }) =>
              order.map((id) => {
                const product = products[id];
                return (
                  <SortableItem key={id} value={id} className="bg-card flex items-center gap-3 border p-1.5 pe-3">
                    <SortableItemHandle />
                    <img
                      src={`https://images.unsplash.com/${product.image}?w=80&h=80&fit=crop`}
                      alt=""
                      draggable={false}
                      className="bg-muted size-9 rounded-md object-cover"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{product.name}</span>
                    <span className="text-muted-foreground text-sm tabular-nums">{product.price}</span>
                  </SortableItem>
                );
              })
            }
          </SortableContent>
        </Sortable>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed px-3 py-2.5">
          <Label htmlFor="sortable-fail-saves" className="text-muted-foreground text-xs font-normal">
            Simulate a failed save
          </Label>
          <Switch id="sortable-fail-saves" size="sm" checked={failSaves} onCheckedChange={setFailSaves} />
        </div>
      </CardContent>
    </Card>
  );
}
