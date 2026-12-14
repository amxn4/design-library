"use client";

import * as React from "react";
import { BadgeCheckIcon, ThumbsUpIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { Separator } from "@/components/ui/separator";

const reviews = [
  {
    id: 1,
    name: "Olivia Martin",
    avatar: "https://i.pravatar.cc/150?img=47",
    date: "Nov 12, 2026",
    rating: 5,
    verified: true,
    title: "Best headphones I have owned",
    body: "The noise cancelling is excellent and the battery easily lasts a full week of commuting.",
    helpful: 24,
  },
  {
    id: 2,
    name: "James Carter",
    avatar: "https://i.pravatar.cc/150?img=12",
    date: "Nov 3, 2026",
    rating: 3.5,
    verified: false,
    title: "Great sound, tight fit",
    body: "Audio quality is superb, but the headband feels a bit tight after a couple of hours.",
    helpful: 9,
  },
];

export default function RatingReviewList() {
  const [voted, setVoted] = React.useState<number[]>([]);

  return (
    <div className="w-full max-w-lg">
      {reviews.map((review, index) => {
        const hasVoted = voted.includes(review.id);
        return (
          <React.Fragment key={review.id}>
            {index > 0 && <Separator className="my-5" />}
            <article className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={review.avatar} alt={review.name} />
                  <AvatarFallback>{review.name.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{review.name}</p>
                  <p className="text-muted-foreground flex items-center gap-2 text-xs">
                    {review.date}
                    {review.verified && (
                      <Badge variant="secondary" className="h-5 px-1.5">
                        <BadgeCheckIcon />
                        Verified
                      </Badge>
                    )}
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <Rating
                  value={review.rating}
                  readOnly
                  size="sm"
                  getValueLabel={(value, max) => `Rated ${value} out of ${max}`}
                />
                <h3 className="text-sm font-medium">{review.title}</h3>
              </div>
              <p className="text-muted-foreground text-sm">{review.body}</p>
              <Button
                variant="outline"
                size="sm"
                aria-pressed={hasVoted}
                onClick={() =>
                  setVoted((current) =>
                    hasVoted
                      ? current.filter((id) => id !== review.id)
                      : [...current, review.id],
                  )
                }
              >
                <ThumbsUpIcon />
                Helpful ({review.helpful + (hasVoted ? 1 : 0)})
              </Button>
            </article>
          </React.Fragment>
        );
      })}
    </div>
  );
}
