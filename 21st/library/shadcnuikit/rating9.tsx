"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";

const criteria = [
  { id: "cleanliness", label: "Cleanliness" },
  { id: "location", label: "Location" },
  { id: "service", label: "Service" },
  { id: "value", label: "Value for money" },
];

export default function RatingMultiCriteria() {
  const [scores, setScores] = React.useState<Record<string, number | null>>({
    cleanliness: 5,
    location: 4,
    service: 4.5,
    value: null,
  });

  const rated = Object.values(scores).filter(
    (score): score is number => score !== null,
  );
  const overall = rated.length
    ? rated.reduce((sum, score) => sum + score, 0) / rated.length
    : 0;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Rate your stay</CardTitle>
        <CardDescription>Harbor View Hotel, 3 nights</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {criteria.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4">
            <span id={`${item.id}-label`} className="text-sm">
              {item.label}
            </span>
            <Rating
              aria-labelledby={`${item.id}-label`}
              size="sm"
              value={scores[item.id]}
              onValueChange={(value) =>
                setScores((current) => ({ ...current, [item.id]: value }))
              }
            />
          </div>
        ))}
      </CardContent>
      <CardFooter className="justify-between border-t">
        <span className="text-sm font-medium">Overall</span>
        <div className="flex items-center gap-2">
          <Rating
            value={Math.round(overall * 2) / 2}
            readOnly
            size="sm"
            getValueLabel={(value, max) => `Overall ${value} out of ${max}`}
          />
          <span className="text-sm font-semibold tabular-nums">
            {overall ? overall.toFixed(1) : "-"}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
