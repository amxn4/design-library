"use client";

import * as React from "react";
import { RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating";
import { FrownIcon, LaughIcon, MehIcon, SmileIcon } from "lucide-react";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/utils";

const faces = [
  { icon: FrownIcon, label: "Bad" },
  { icon: MehIcon, label: "Okay" },
  { icon: SmileIcon, label: "Good" },
  { icon: LaughIcon, label: "Great" },
];

export default function RatingEmojiCards() {
  const [value, setValue] = React.useState<number | null>(4);

  return (
    <div className="flex flex-col items-center gap-3">
      <p id="trip-rating-label" className="text-muted-foreground text-sm">
        How was your experience on your trip?
      </p>
      <Rating
        aria-labelledby="trip-rating-label"
        max={faces.length}
        step={1}
        value={value}
        onValueChange={setValue}
        getValueLabel={(score) => faces[score - 1]?.label ?? String(score)}
        className="gap-2"
      >
        <RatingItemPrimitive
          className={(state) =>
            cn(
              "text-muted-foreground relative flex size-11 items-center justify-center rounded-lg border transition-colors",
              "**:data-[slot=rating-radio]:absolute **:data-[slot=rating-radio]:inset-0 **:data-[slot=rating-radio]:cursor-pointer **:data-[slot=rating-radio]:rounded-lg **:data-[slot=rating-radio]:outline-none",
              "has-focus-visible:ring-ring/50 has-focus-visible:ring-[3px] hover:bg-accent hover:text-accent-foreground",
              state.checked &&
                "border-primary bg-accent text-foreground",
            )
          }
        >
          {(state) => {
            const Icon = faces[state.index - 1].icon;
            return (
              <Icon
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.5}
              />
            );
          }}
        </RatingItemPrimitive>
      </Rating>
      <p className="text-sm font-medium" aria-live="polite">
        {value ? faces[value - 1].label : "Pick a face"}
      </p>
    </div>
  );
}
