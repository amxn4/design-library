"use client";

import * as React from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Rating } from "@/components/ui/rating";

const labels: Record<number, string> = {
  0.5: "Terrible",
  1: "Very poor",
  1.5: "Poor",
  2: "Below average",
  2.5: "Average",
  3: "Okay",
  3.5: "Good",
  4: "Very good",
  4.5: "Great",
  5: "Excellent",
};

export default function RatingWithValue() {
  const [value, setValue] = React.useState<number | null>(4);

  return (
    <Field className="w-auto items-center">
      <FieldLabel id="experience-label">How was your experience?</FieldLabel>
      <div className="flex items-center gap-3">
        <Rating
          aria-labelledby="experience-label"
          value={value}
          onValueChange={setValue}
          deselectable
        />
        <span className="text-sm font-medium tabular-nums">
          {value ? `${value.toFixed(1)} / 5` : "No rating"}
        </span>
      </div>
      <FieldDescription>
        {value ? labels[value] : "Click a star to rate."}
      </FieldDescription>
    </Field>
  );
}
