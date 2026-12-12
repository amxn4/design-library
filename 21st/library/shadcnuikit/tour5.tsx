"use client";

import * as React from "react";
import { ImageIcon, PlayIcon, RocketIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Tour,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourNext,
  TourOverlay,
  TourPrev,
  TourSkip,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";
import { cn } from "@/lib/utils";

type Media = "image" | "video" | "checklist";

const steps: TourStep[] = [
  {
    id: "canvas",
    title: "A canvas that grows with you",
    description: "Drop in images, notes and links. Everything snaps into a tidy grid.",
    meta: { media: "image" },
  },
  {
    id: "video",
    title: "Watch the 90 second intro",
    description: "See how teams plan a full campaign on one board.",
    meta: { media: "video" },
  },
  {
    id: "setup",
    title: "Pick what you want to try first",
    description: "We will tailor your first board to the things you choose.",
    meta: { media: "checklist" },
  },
];

const goals = [
  { id: "moodboard", label: "Build a moodboard" },
  { id: "roadmap", label: "Plan a roadmap" },
  { id: "retro", label: "Run a team retro" },
];

function StepMedia({ media }: { media: Media }) {
  const [picked, setPicked] = React.useState<string[]>(["moodboard"]);

  if (media === "image") {
    return (
      <div aria-hidden="true" className="bg-muted grid h-36 grid-cols-3 grid-rows-2 gap-2 rounded-lg p-3">
        <div className="bg-background col-span-2 row-span-2 flex items-center justify-center rounded-md border">
          <ImageIcon className="text-muted-foreground size-8" />
        </div>
        <div className="bg-primary/20 rounded-md" />
        <div className="bg-background rounded-md border" />
      </div>
    );
  }

  if (media === "video") {
    return (
      <div className="bg-muted relative flex h-36 items-center justify-center rounded-lg">
        <Button size="icon-lg" className="rounded-full" aria-label="Play intro video">
          <PlayIcon aria-hidden="true" className="fill-current" />
        </Button>
        <Badge variant="secondary" className="absolute end-2 bottom-2 tabular-nums">
          1:30
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {goals.map((goal) => {
        const checked = picked.includes(goal.id);
        return (
          <Label
            key={goal.id}
            className={cn(
              "hover:bg-muted/50 flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal",
              checked && "border-primary bg-primary/5",
            )}
          >
            <Checkbox
              checked={checked}
              onCheckedChange={(value) =>
                setPicked((list) => (value ? [...list, goal.id] : list.filter((id) => id !== goal.id)))
              }
            />
            {goal.label}
          </Label>
        );
      })}
    </div>
  );
}

export default function TourWithMedia() {
  return (
    <Tour steps={steps} className="flex flex-col items-center gap-3">
      <div className="bg-muted flex size-12 items-center justify-center rounded-xl">
        <RocketIcon className="size-5" aria-hidden="true" />
      </div>
      <p className="text-muted-foreground max-w-xs text-center text-sm">
        A short welcome tour with images, a video and a quick setup checklist.
      </p>
      <TourTrigger>Open welcome tour</TourTrigger>
      <TourOverlay />
      <TourContent className="w-96 gap-4 p-5">
        {({ step }) => (
          <>
            <StepMedia media={step?.meta?.media as Media} />
            <div className="flex flex-col gap-1.5">
              <TourTitle className="text-lg" />
              <TourDescription />
            </div>
            <TourFooter>
              <TourDots />
              <div className="ms-auto flex gap-1">
                <TourSkip />
                <TourPrev />
                <TourNext>{({ isLast }) => (isLast ? "Get started" : "Next")}</TourNext>
              </div>
            </TourFooter>
          </>
        )}
      </TourContent>
    </Tour>
  );
}
