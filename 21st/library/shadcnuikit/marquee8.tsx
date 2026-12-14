"use client";

import * as React from "react";
import { PauseIcon, PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const headlines = [
  "Version 4.2 is out with a faster build pipeline",
  "New dashboard templates for analytics teams",
  "Live office hours every Thursday at 5 PM UTC",
  "Dark mode now follows your system setting",
];

export default function MarqueeControlled() {
  const [paused, setPaused] = React.useState(false);

  return (
    <div className="bg-muted/50 flex w-full items-center gap-2 rounded-lg border p-1.5">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={paused ? "Play announcements" : "Pause announcements"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
      </Button>
      <Marquee
        aria-label="Announcements"
        paused={paused}
        onPausedChange={setPaused}
        pauseOnKeyboard
        gap="2.5rem"
        speed={45}
        className="min-w-0 flex-1"
      >
        <MarqueeContent>
          {headlines.map((headline) => (
            <MarqueeItem key={headline} className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className="bg-primary size-1.5 rounded-full" />
              {headline}
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueeEdge side="left" size="sm" />
        <MarqueeEdge side="right" size="sm" />
      </Marquee>
    </div>
  );
}
