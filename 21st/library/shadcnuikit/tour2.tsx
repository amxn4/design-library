"use client";

import { CalendarRangeIcon, LayoutGridIcon, MegaphoneIcon, SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Tour,
  TourClose,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "timeline",
    title: "Meet Timeline view",
    description: "Plan launches across weeks, drag tasks to reschedule and see what overlaps before it slips.",
  },
];

const highlights = [
  { icon: CalendarRangeIcon, label: "Drag to reschedule" },
  { icon: LayoutGridIcon, label: "Group by team or owner" },
];

export default function TourFeatureAnnouncement() {
  return (
    <Tour steps={steps} className="flex flex-col items-center gap-3">
      <Badge variant="secondary">
        <MegaphoneIcon aria-hidden="true" />
        Version 3.2
      </Badge>
      <TourTrigger>
        <SparklesIcon aria-hidden="true" />
        What&apos;s new
      </TourTrigger>
      <TourOverlay />
      <TourContent className="w-96 gap-0 overflow-hidden p-0">
        <div aria-hidden="true" className="bg-muted relative flex h-40 items-end gap-2 overflow-hidden px-6 pt-6">
          {["h-3/5", "h-5/6", "h-2/5", "h-3/4"].map((height) => (
            <div key={height} className={cn("bg-background flex flex-1 flex-col gap-1.5 rounded-t-lg border border-b-0 p-2", height)}>
              <div className="bg-primary/70 h-1.5 w-3/4 rounded-full" />
              <div className="bg-muted-foreground/20 h-1.5 w-1/2 rounded-full" />
            </div>
          ))}
          <Badge className="absolute top-3 start-3">New</Badge>
        </div>
        <div className="flex flex-col gap-3 p-5">
          <TourHeader>
            <TourTitle className="text-lg" />
            <TourClose />
          </TourHeader>
          <TourDescription />
          <ul className="flex flex-col gap-2">
            {highlights.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <span className="bg-muted flex size-7 items-center justify-center rounded-md">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>
          <TourFooter className="mt-2 justify-end">
            <TourNext size="default" className="w-full">
              Got it
            </TourNext>
          </TourFooter>
        </div>
      </TourContent>
    </Tour>
  );
}
