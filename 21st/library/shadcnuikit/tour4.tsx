"use client";

import * as React from "react";
import {
  BoldIcon,
  CircleHelpIcon,
  CompassIcon,
  ItalicIcon,
  KeyboardIcon,
  ListIcon,
  MessageSquareIcon,
  Share2Icon,
  UnderlineIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrev,
  TourProgress,
  TourTitle,
  createTourController,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "format",
    target: "[data-tour=format]",
    title: "Format as you write",
    description: "Bold, italic and lists live here. Select text first, or use the shortcuts.",
  },
  {
    id: "shortcuts",
    target: "[data-tour=format]",
    title: "Keyboard shortcuts",
    description: (
      <span className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between">
          Bold <Kbd>Ctrl B</Kbd>
        </span>
        <span className="flex items-center justify-between">
          Italic <Kbd>Ctrl I</Kbd>
        </span>
        <span className="flex items-center justify-between">
          Comment <Kbd>Ctrl Alt M</Kbd>
        </span>
      </span>
    ),
  },
  {
    id: "comments",
    target: "[data-tour=comments]",
    side: "left",
    title: "Leave comments",
    description: "Discuss changes right next to the text. Mention a teammate to notify them.",
  },
  {
    id: "share",
    target: "[data-tour=share]",
    align: "end",
    title: "Share when ready",
    description: "Invite people to view or edit. You can restart this tour from the Help menu.",
  },
];

export default function TourHelpMenu() {
  const [tour] = React.useState(createTourController);
  const helpRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Tour
      steps={steps}
      controller={tour}
      onOpenChange={(open) => {
        if (!open) requestAnimationFrame(() => helpRef.current?.focus());
      }}
      className="bg-background w-full max-w-xl overflow-hidden rounded-xl border shadow-xs">
      <div className="flex items-center gap-1 border-b p-2">
        <ToggleGroup data-tour="format" type="multiple" size="sm" aria-label="Formatting">
          <ToggleGroupItem value="bold" aria-label="Bold">
            <BoldIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <ItalicIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <UnderlineIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List">
            <ListIcon aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>
        <div className="ms-auto flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button ref={helpRef} variant="ghost" size="sm">
                <CircleHelpIcon aria-hidden="true" />
                Help
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52" onCloseAutoFocus={(event) => event.preventDefault()}>
              <DropdownMenuLabel>Help</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => tour.start("format")}>
                <CompassIcon aria-hidden="true" />
                Take the tour
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => tour.start("shortcuts")}>
                <KeyboardIcon aria-hidden="true" />
                Keyboard shortcuts
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => tour.start("comments")}>
                <MessageSquareIcon aria-hidden="true" />
                How comments work
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button data-tour="share" size="sm">
            <Share2Icon aria-hidden="true" />
            Share
          </Button>
        </div>
      </div>
      <div className="flex">
        <div className="flex flex-1 flex-col gap-2.5 p-5" aria-hidden="true">
          <div className="bg-foreground/80 h-3 w-2/3 rounded-full" />
          <div className="bg-muted h-2 w-full rounded-full" />
          <div className="bg-muted h-2 w-11/12 rounded-full" />
          <div className="bg-primary/20 h-2 w-3/4 rounded-full" />
          <div className="bg-muted h-2 w-full rounded-full" />
          <div className="bg-muted h-2 w-1/2 rounded-full" />
        </div>
        <Separator orientation="vertical" className="h-auto" />
        <aside data-tour="comments" aria-label="Comments" className="flex w-40 flex-col gap-2 p-3">
          <p className="text-muted-foreground text-xs font-medium">Comments</p>
          {["Can we shorten this?", "Looks good to me"].map((text) => (
            <div key={text} className="bg-muted/60 rounded-md p-2 text-xs">
              {text}
            </div>
          ))}
        </aside>
      </div>
      <TourOverlay />
      <TourContent>
        <TourArrow />
        <TourHeader>
          <TourTitle />
          <TourClose />
        </TourHeader>
        <TourDescription />
        <TourFooter>
          <TourProgress />
          <div className="ms-auto flex gap-1">
            <TourPrev />
            <TourNext />
          </div>
        </TourFooter>
      </TourContent>
    </Tour>
  );
}
