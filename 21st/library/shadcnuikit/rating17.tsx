"use client";

import * as React from "react";
import { RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating";
import { Rating } from "@/components/ui/rating";
import { cn } from "@/lib/utils";

// 0 to 10 scale on a 270 degree gauge. The rating stores 1 to 11, so the score is value - 1.
const SIZE = 320;
const CENTER = SIZE / 2;
const OUTER = 156;
const INNER = 106;
const TRACK = 96;
const STEPS = 11;
const SWEEP = 270;
const GAP = 1.2;
const SEGMENT = SWEEP / STEPS;

const emojis = ["😡", "😠", "😞", "🙁", "😕", "😐", "🙂", "😊", "😄", "😁", "🤩"];

function point(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  // Rounded so the server and the browser print the same path (no hydration mismatch).
  const round = (n: number) => Math.round(n * 100) / 100;
  return [round(CENTER + radius * Math.sin(rad)), round(CENTER - radius * Math.cos(rad))];
}

// Without an inset this is the clickable wedge. With one it is shrunk so a round stroke of
// twice that width ends exactly on the wedge edge and gives it soft corners.
function wedge(start: number, end: number, inset = 0) {
  const outer = OUTER - inset;
  const inner = INNER + inset;
  const outerShift = (inset / outer) * (180 / Math.PI);
  const innerShift = (inset / inner) * (180 / Math.PI);
  const [x1, y1] = point(start + outerShift, outer);
  const [x2, y2] = point(end - outerShift, outer);
  const [x3, y3] = point(end - innerShift, inner);
  const [x4, y4] = point(start + innerShift, inner);
  return `M${x1} ${y1}A${outer} ${outer} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${inner} ${inner} 0 0 0 ${x4} ${y4}Z`;
}

function arc(start: number, end: number, radius: number) {
  const [x1, y1] = point(start, radius);
  const [x2, y2] = point(end, radius);
  return `M${x1} ${y1}A${radius} ${radius} 0 0 1 ${x2} ${y2}`;
}

const segments = Array.from({ length: STEPS }, (_, score) => {
  const start = -SWEEP / 2 + score * SEGMENT + GAP / 2;
  const end = start + SEGMENT - GAP;
  const [labelX, labelY] = point((start + end) / 2, (OUTER + INNER) / 2);
  // Red to yellow for the first half, yellow to green for the second.
  const t = score / (STEPS - 1);
  const color =
    t <= 0.5
      ? `color-mix(in oklch, var(--warning) ${t * 200}%, var(--destructive))`
      : `color-mix(in oklch, var(--success) ${(t - 0.5) * 200}%, var(--warning))`;
  return {
    score,
    path: wedge(start, end),
    shape: wedge(start, end, 5),
    track: arc(start, end, TRACK),
    labelX,
    labelY,
    color,
  };
});

export default function RatingNpsGauge() {
  const [value, setValue] = React.useState<number | null>(11);
  const score = value === null ? null : value - 1;

  return (
    <div className="flex flex-col items-center">
      <p id="nps-label" className="mb-4 text-center font-medium">
        How likely are you to recommend us to a friend?
      </p>
      <div className="relative" style={{ width: SIZE, height: 290 }}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="pointer-events-none absolute inset-x-0 top-0"
          width={SIZE}
          height={SIZE}
        >
          {segments.map((segment) => (
            <path
              key={segment.score}
              d={segment.track}
              fill="none"
              stroke={segment.color}
              strokeWidth={6}
              strokeLinecap="round"
              className={cn(
                "transition-opacity",
                score !== null && segment.score > score && "opacity-25",
              )}
            />
          ))}
        </svg>
        <div
          className="bg-muted absolute flex size-24 items-center justify-center rounded-full text-5xl"
          style={{ left: CENTER - 48, top: CENTER - 48 }}
          aria-hidden="true"
        >
          {score !== null && (
            <span key={score} className="animate-in zoom-in-50 fade-in duration-200">
              {emojis[score]}
            </span>
          )}
        </div>
        <Rating
          aria-labelledby="nps-label"
          max={STEPS}
          step={1}
          value={value}
          onValueChange={setValue}
          getValueLabel={(rated) => `${rated - 1} out of 10`}
          className="absolute inset-x-0 top-0 block"
          style={{ width: SIZE, height: SIZE }}
        >
          <RatingItemPrimitive
            // Each segment fills the gauge box and is clipped to its own wedge, so the radio
            // inside it only takes clicks on that wedge.
            style={(state) => ({
              clipPath: `path("${segments[state.index - 1].path}")`,
            })}
            className="group/segment absolute! inset-0 **:data-[slot=rating-radio]:absolute **:data-[slot=rating-radio]:inset-0 **:data-[slot=rating-radio]:cursor-pointer **:data-[slot=rating-radio]:outline-none"
          >
            {(state) => {
              const segment = segments[state.index - 1];
              return (
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${SIZE} ${SIZE}`}
                  width={SIZE}
                  height={SIZE}
                  className="pointer-events-none absolute inset-0"
                >
                  <path
                    d={segment.shape}
                    strokeWidth={10}
                    strokeLinejoin="round"
                    style={
                      state.checked
                        ? { fill: segment.color, stroke: segment.color }
                        : undefined
                    }
                    className={cn(
                      "fill-muted stroke-muted transition-colors",
                      !state.checked &&
                        "group-hover/segment:fill-accent group-hover/segment:stroke-accent",
                      "group-has-focus-visible/segment:stroke-ring",
                    )}
                  />
                  <text
                    x={segment.labelX}
                    y={segment.labelY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={cn(
                      "fill-muted-foreground text-lg font-medium",
                      state.checked && "fill-background",
                    )}
                  >
                    {segment.score}
                  </text>
                </svg>
              );
            }}
          </RatingItemPrimitive>
        </Rating>
      </div>
      <div className="text-muted-foreground flex w-full justify-between px-6 text-sm">
        <span>Unlikely</span>
        <span>Likely</span>
      </div>
    </div>
  );
}
