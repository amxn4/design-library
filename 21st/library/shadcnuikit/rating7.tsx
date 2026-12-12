"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/utils";

const distribution = [
  { stars: 5, count: 812 },
  { stars: 4, count: 291 },
  { stars: 3, count: 104 },
  { stars: 2, count: 46 },
  { stars: 1, count: 31 },
];

const total = distribution.reduce((sum, row) => sum + row.count, 0);
const average =
  distribution.reduce((sum, row) => sum + row.stars * row.count, 0) / total;

export default function RatingReviewSummary() {
  const [filter, setFilter] = React.useState<number | null>(null);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Customer reviews</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-4">
          <span className="text-5xl font-semibold tabular-nums">
            {average.toFixed(1)}
          </span>
          <div className="space-y-1">
            <Rating
              value={Math.round(average * 2) / 2}
              readOnly
              size="sm"
              getValueLabel={(value, max) => `Rated ${value} out of ${max}`}
            />
            <p className="text-muted-foreground text-sm">
              Based on {total.toLocaleString("en-US")} reviews
            </p>
          </div>
        </div>
        <ul className="space-y-1">
          {distribution.map((row) => {
            const percent = Math.round((row.count / total) * 100);
            const active = filter === row.stars;
            return (
              <li key={row.stars}>
                <Button
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => setFilter(active ? null : row.stars)}
                  className={cn(
                    "h-8 w-full justify-start gap-3 px-2 font-normal",
                    active && "bg-muted",
                    filter !== null && !active && "opacity-50",
                  )}
                >
                  <span className="w-12 text-start text-sm">
                    {row.stars} star
                  </span>
                  <Progress
                    value={percent}
                    aria-label={`${row.stars} star reviews`}
                    className="h-2 flex-1"
                  />
                  <span className="text-muted-foreground w-9 text-end text-sm tabular-nums">
                    {percent}%
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {filter
            ? `Showing ${distribution.find((row) => row.stars === filter)?.count} reviews with ${filter} stars.`
            : "Select a row to filter reviews by rating."}
        </p>
      </CardContent>
    </Card>
  );
}
