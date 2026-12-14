"use client";

import * as React from "react";
import { EyeIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const streamers = [
  { id: "kai", name: "Kai Morgan", img: 15, viewers: "1.2K", topic: "Design review" },
  { id: "elle", name: "Elle Novak", img: 20, viewers: "48K", topic: "Speedrun night" },
];

export default function IndicatorLiveDemo() {
  const [showViewers, setShowViewers] = React.useState(false);

  React.useEffect(() => {
    const id = window.setInterval(() => setShowViewers((v) => !v), 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-start gap-12">
      {streamers.map((streamer) => (
        <div key={streamer.id} className="flex flex-col items-center gap-4">
          <Indicator shape="circle">
            <span
              aria-hidden
              className="absolute -inset-1 rounded-full border-2 border-destructive motion-safe:animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"
            />
            <Avatar className="size-14 ring-2 ring-destructive ring-offset-2 ring-offset-background">
              <AvatarImage src={`https://i.pravatar.cc/150?img=${streamer.img}`} alt={streamer.name} />
              <AvatarFallback>{streamer.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <IndicatorBadge
              position="bottom"
              size="sm"
              contentKey={showViewers ? "viewers" : "live"}
              label={`Live now, ${streamer.viewers} watching`}
              badgeClassName="px-1.5 tracking-wide"
            >
              {showViewers ? (
                <>
                  <EyeIcon />
                  {streamer.viewers}
                </>
              ) : (
                <>
                  <span className="size-1 rounded-full bg-current motion-safe:animate-pulse" />
                  LIVE
                </>
              )}
            </IndicatorBadge>
          </Indicator>
          <div className="flex flex-col items-center">
            <span className="text-sm font-medium">{streamer.name}</span>
            <span className="text-xs text-muted-foreground">{streamer.topic}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
