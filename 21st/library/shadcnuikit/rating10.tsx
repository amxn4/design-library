"use client";

import { ShoppingCartIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";

export default function RatingProductCard() {
  return (
    <Card className="w-full max-w-xs gap-0 overflow-hidden pt-0">
      <div className="bg-muted relative aspect-square">
        <img
          src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
          alt="Aura Wireless Headphones"
          className="size-full object-cover"
        />
        <Badge className="absolute top-3 left-3">Best seller</Badge>
      </div>
      <CardContent className="space-y-2 pt-4">
        <h3 className="font-medium">Aura Wireless Headphones</h3>
        <div className="flex items-center gap-2">
          <Rating
            value={4.8}
            readOnly
            size="sm"
            getValueLabel={(value, max) => `Rated ${value} out of ${max}`}
          />
          <span className="text-sm font-medium tabular-nums">4.8</span>
          <span className="text-muted-foreground text-sm">(312)</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold">$149</span>
          <span className="text-muted-foreground text-sm line-through">
            $199
          </span>
        </div>
      </CardContent>
      <CardFooter className="pt-4">
        <Button className="w-full">
          <ShoppingCartIcon />
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  );
}
