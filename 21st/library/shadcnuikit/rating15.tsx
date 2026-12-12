"use client";

import * as React from "react";
import { RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/utils";

export default function RatingNumbers() {
  const [value, setValue] = React.useState<number | null>(4);

  return (
    <div className="flex flex-col items-center gap-3">
      <p id="number-rating-label" className="text-muted-foreground text-sm">
        How likely are you to recommend us?
      </p>
      <Rating
        aria-labelledby="number-rating-label"
        step={1}
        value={value}
        onValueChange={setValue}
        className="gap-1.5"
      >
        <RatingItemPrimitive
          className={(state) =>
            cn(
              "text-muted-foreground relative flex size-9 items-center justify-center rounded-full border text-sm font-medium tabular-nums transition-colors",
              "**:data-[slot=rating-radio]:absolute **:data-[slot=rating-radio]:inset-0 **:data-[slot=rating-radio]:cursor-pointer **:data-[slot=rating-radio]:rounded-full **:data-[slot=rating-radio]:outline-none",
              "has-focus-visible:ring-ring/50 has-focus-visible:ring-[3px] hover:bg-accent hover:text-accent-foreground",
              state.checked &&
                "bg-primary text-primary-foreground border-primary hover:bg-primary hover:text-primary-foreground",
            )
          }
        >
          {(state) => <span aria-hidden="true">{state.index}</span>}
        </RatingItemPrimitive>
      </Rating>
    </div>
  );
}
