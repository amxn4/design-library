"use client";

import { FileTextIcon, InboxIcon, SendIcon, StarIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrev,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";
import { cn } from "@/lib/utils";

const steps: TourStep[] = [
  {
    id: "folders",
    target: "[data-tour=folders]",
    side: "start",
    title: "Folders on the right",
    description: "In right to left layouts the sidebar, arrows and placement all mirror.",
  },
  {
    id: "compose",
    target: "[data-tour=compose]",
    side: "bottom",
    align: "start",
    title: "Compose a message",
    description: "Start aligns to the right edge here. Arrow Left moves forward.",
  },
  {
    id: "starred",
    target: "[data-tour=starred]",
    side: "end",
    title: "Starred threads",
    description: "Keep important conversations one click away.",
  },
];

const folders = [
  { icon: InboxIcon, label: "Inbox", count: 12 },
  { icon: StarIcon, label: "Starred", count: 3 },
  { icon: SendIcon, label: "Sent" },
  { icon: FileTextIcon, label: "Drafts", count: 1 },
];

export default function TourRightToLeft() {
  return (
    <Tour dir="rtl" steps={steps} className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="bg-background flex h-64 w-full overflow-hidden rounded-xl border shadow-xs">
        <nav data-tour="folders" aria-label="Folders" className="bg-muted/40 flex w-40 flex-col gap-0.5 border-e p-2">
          {folders.map(({ icon: Icon, label, count }) => (
            <Button
              key={label}
              data-tour={label === "Starred" ? "starred" : undefined}
              variant={label === "Inbox" ? "secondary" : "ghost"}
              size="sm"
              className="justify-start"
            >
              <Icon aria-hidden="true" />
              {label}
              {count ? (
                <Badge variant="outline" className="ms-auto h-5 px-1.5 tabular-nums">
                  {count}
                </Badge>
              ) : null}
            </Button>
          ))}
        </nav>
        <div className="flex flex-1 flex-col gap-3 p-3">
          <Button data-tour="compose" size="sm" className="self-start">
            Compose
          </Button>
          <div className="flex flex-col gap-2" aria-hidden="true">
            {["w-full", "w-5/6", "w-2/3"].map((width) => (
              <div key={width} className="flex flex-col gap-1.5 rounded-md border p-2">
                <div className="bg-foreground/70 h-2 w-1/3 rounded-full" />
                <div className={cn("bg-muted h-1.5 rounded-full", width)} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <TourTrigger>Start tour</TourTrigger>
      <TourOverlay />
      <TourContent dir="rtl">
        <TourArrow />
        <TourHeader>
          <TourTitle />
          <TourClose />
        </TourHeader>
        <TourDescription />
        <TourFooter>
          <TourDots />
          <div className="ms-auto flex gap-1">
            <TourPrev />
            <TourNext />
          </div>
        </TourFooter>
      </TourContent>
    </Tour>
  );
}
