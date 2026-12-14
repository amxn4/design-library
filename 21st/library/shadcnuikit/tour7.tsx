"use client";

import { ArrowRightIcon, CheckIcon, ClockIcon, LightbulbIcon, PaperclipIcon, SendIcon, SmileIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tour,
  TourArrow,
  TourContent,
  TourDescription,
  TourNext,
  TourOverlay,
  TourProgress,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "attach",
    target: "[data-tour=attach]",
    side: "top",
    backdrop: false,
    description: "Attach files up to 25 MB",
  },
  {
    id: "schedule",
    target: "[data-tour=schedule]",
    side: "top",
    backdrop: false,
    description: "Pick a time to send it later",
  },
  {
    id: "send",
    target: "[data-tour=send]",
    side: "top",
    backdrop: false,
    description: "Press Ctrl Enter to send right away",
  },
];

export default function TourMinimalTooltip() {
  return (
    <Tour steps={steps} closeOnInteractOutside className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="bg-background flex w-full flex-col gap-2 rounded-xl border p-3 shadow-xs">
        <Input aria-label="To" placeholder="To" defaultValue="design-team@acme.co" className="border-0 shadow-none focus-visible:ring-0" />
        <Textarea aria-label="Message" placeholder="Write a message" className="min-h-24 resize-none border-0 shadow-none focus-visible:ring-0" />
        <div className="flex items-center gap-1 border-t pt-2">
          <Button data-tour="attach" variant="ghost" size="icon-sm" aria-label="Attach files">
            <PaperclipIcon aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Insert emoji">
            <SmileIcon aria-hidden="true" />
          </Button>
          <Button data-tour="schedule" variant="ghost" size="icon-sm" aria-label="Schedule send" className="ms-auto">
            <ClockIcon aria-hidden="true" />
          </Button>
          <Button data-tour="send" size="sm">
            <SendIcon aria-hidden="true" />
            Send
          </Button>
        </div>
      </div>
      <TourTrigger variant="ghost" size="sm">
        <LightbulbIcon aria-hidden="true" />
        Show tips
      </TourTrigger>
      <TourOverlay />
      <TourContent
        aria-label="Tip"
        className="bg-foreground text-background w-auto max-w-64 flex-row items-center gap-2 rounded-lg py-1.5 ps-3 pe-1.5 text-xs shadow-md ring-0"
      >
        <TourArrow className="bg-foreground shadow-none data-[side=bottom]:shadow-none data-[side=left]:shadow-none data-[side=right]:shadow-none data-[side=top]:shadow-none" />
        <TourDescription className="text-background" />
        <TourProgress className="text-background/60">{({ index, total }) => `${index + 1}/${total}`}</TourProgress>
        <TourNext
          variant="ghost"
          size="icon-xs"
          className="text-background hover:bg-background/15 hover:text-background"
          aria-label="Next tip"
        >
          {({ isLast }) =>
            isLast ? <CheckIcon aria-hidden="true" /> : <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
          }
        </TourNext>
      </TourContent>
    </Tour>
  );
}
