"use client";

import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

export default function CardProduct() {
  const [saved, setSaved] = useState(false);

  return (
    <Card className="relative w-full max-w-xs">
      <img
        src="/images/products/03.jpeg"
        alt="Fleece Relaxed Jogger"
        width={1080}
        height={1080}
        className="aspect-square w-full object-cover"
      />
      <Badge className="absolute top-3 left-3">-20%</Badge>
      <Toggle
        pressed={saved}
        onPressedChange={setSaved}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        size="sm"
        className="absolute top-3 right-3 size-8 rounded-full bg-background/90 shadow-sm backdrop-blur hover:bg-background data-[state=on]:bg-background"
      >
        <Heart
          className={cn(
            "transition-colors",
            saved && "fill-destructive text-destructive",
          )}
        />
      </Toggle>
      <CardHeader>
        <span className="text-xs text-muted-foreground">Northbound Goods</span>
        <CardTitle>Fleece Relaxed Jogger</CardTitle>
        <div className="flex items-center gap-1.5">
          <StarRating value={4} readOnly size="sm" className="gap-0.5" />
          <span className="text-xs text-muted-foreground">(128)</span>
        </div>
      </CardHeader>
      <CardContent className="flex items-baseline gap-2">
        <span className="text-lg font-semibold">$71.20</span>
        <span className="text-sm text-muted-foreground line-through">$89.00</span>
      </CardContent>
      <CardFooter>
        <Button className="w-full">
          <ShoppingBag data-icon="inline-start" />
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  );
}
