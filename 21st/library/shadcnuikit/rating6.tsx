"use client";

import { Rating } from "@/components/ui/rating";

const emojis: Record<number, string> = {
  0.5: "😡",
  1: "😠",
  1.5: "😞",
  2: "🙁",
  2.5: "😕",
  3: "😐",
  3.5: "🙂",
  4: "😊",
  4.5: "😄",
  5: "😍",
};

export default function RatingWithEmoji() {
  return (
    <Rating
      aria-label="Rating"
      size="lg"
      defaultValue={3}
      render={(props, state) => {
        const score = state.highlighted ?? state.value;
        return (
          <div className="flex items-center gap-3">
            <div {...props} />
            <span aria-hidden="true" className="flex size-8 items-center justify-center">
              {score ? (
                <span
                  key={score}
                  className="animate-in zoom-in-50 fade-in text-2xl leading-none duration-200"
                >
                  {emojis[score]}
                </span>
              ) : null}
            </span>
          </div>
        );
      }}
    />
  );
}
