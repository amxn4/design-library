"use client";

import * as React from "react";
import { ThumbsUpIcon } from "lucide-react";
import { Rating } from "@/components/ui/rating";

const labels = ["Not helpful", "Slightly helpful", "Helpful", "Very helpful", "Extremely helpful"];

export default function RatingThumbsUp() {
  const [value, setValue] = React.useState<number | null>(4);

  return (
    <div className="flex flex-col items-center gap-2">
      <p id="article-rating-label" className="text-muted-foreground text-sm">
        Was this article helpful?
      </p>
      <Rating
        aria-labelledby="article-rating-label"
        icon={ThumbsUpIcon}
        itemClassName="text-primary"
        step={1}
        value={value}
        onValueChange={setValue}
        getValueLabel={(score) => labels[score - 1]}
      />
      <p className="text-sm font-medium">
        {value ? labels[value - 1] : "Tap to rate"}
      </p>
    </div>
  );
}
