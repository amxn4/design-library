import { ShoppingBagIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/ui/tilt";

export default function TiltProductCard() {
  return (
    <Tilt
      glare
      maxTilt={12}
      className="bg-card text-card-foreground w-64 overflow-hidden rounded-2xl border shadow-sm"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"
          alt="Red running sneaker"
          className="aspect-square w-full object-cover"
        />
        <Badge className="absolute top-3 left-3">Best seller</Badge>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <p className="font-medium">Runner Pro</p>
          <p className="font-semibold tabular-nums">$149</p>
        </div>
        <Button className="w-full">
          <ShoppingBagIcon />
          Add to cart
        </Button>
      </div>
    </Tilt>
  );
}
