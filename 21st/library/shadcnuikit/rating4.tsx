"use client";

import * as React from "react";
import { HeartIcon } from "lucide-react";
import { Rating } from "@/components/ui/rating";

export default function RatingHeart() {
  const [value, setValue] = React.useState<number | null>(3.5);

  return (
    <div className="flex flex-col items-center gap-2">
      <p id="recipe-rating-label" className="text-muted-foreground text-sm">
        How much did you love this recipe?
      </p>
      <Rating
        aria-labelledby="recipe-rating-label"
        icon={HeartIcon}
        itemClassName="text-destructive"
        value={value}
        onValueChange={setValue}
      />
      <p className="text-sm font-medium tabular-nums">
        {value ? `${value} of 5 hearts` : "Not rated yet"}
      </p>
    </div>
  );
}
