"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Rating } from "@/components/ui/rating";

const options = [
  { stars: 4, count: 1103 },
  { stars: 3, count: 1207 },
  { stars: 2, count: 1253 },
  { stars: 1, count: 1284 },
];

export default function RatingFilter() {
  const [minimum, setMinimum] = React.useState("4");

  return (
    <div className="w-full max-w-56 space-y-3">
      <div className="flex items-center justify-between">
        <h3 id="rating-filter-label" className="text-sm font-medium">
          Customer rating
        </h3>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0"
          onClick={() => setMinimum("")}
        >
          Clear
        </Button>
      </div>
      <RadioGroup
        aria-labelledby="rating-filter-label"
        value={minimum}
        onValueChange={setMinimum}
      >
        {options.map((option) => (
          <div key={option.stars} className="flex items-center gap-3">
            <RadioGroupItem
              value={String(option.stars)}
              id={`min-rating-${option.stars}`}
            />
            <Label
              htmlFor={`min-rating-${option.stars}`}
              className="flex flex-1 items-center gap-2 font-normal"
            >
              <Rating
                value={option.stars}
                readOnly
                size="sm"
                aria-hidden="true"
              />
              <span>& up</span>
              <span className="text-muted-foreground ms-auto text-xs tabular-nums">
                {option.count.toLocaleString("en-US")}
              </span>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
