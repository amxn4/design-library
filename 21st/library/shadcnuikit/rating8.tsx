"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

const labels = ["Poor", "Fair", "Good", "Great", "Excellent"];

export default function RatingReviewForm() {
  const [value, setValue] = React.useState<number | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  if (submitted) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Thanks for your review</CardTitle>
          <CardDescription>
            You rated this product {value} out of 5. Your review will appear
            after moderation.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            variant="outline"
            onClick={() => {
              setValue(null);
              setSubmitted(false);
            }}
          >
            Write another review
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
        className="flex flex-col gap-6"
      >
        <CardHeader>
          <CardTitle>Write a review</CardTitle>
          <CardDescription>
            Share your experience with the Aura Wireless Headphones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel id="overall-rating-label">Overall rating</FieldLabel>
              <div className="flex items-center gap-3">
                <Rating
                  aria-labelledby="overall-rating-label"
                  name="rating"
                  step={1}
                  value={value}
                  onValueChange={setValue}
                  required
                />
                <span className="text-muted-foreground text-sm">
                  {value ? labels[value - 1] : "Select a rating"}
                </span>
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="review-title">Title</FieldLabel>
              <Input
                id="review-title"
                name="title"
                placeholder="Sum it up in a few words"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="review-body">Review</FieldLabel>
              <Textarea
                id="review-body"
                name="body"
                placeholder="What did you like or dislike?"
                rows={4}
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={!value}>
            Submit review
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
