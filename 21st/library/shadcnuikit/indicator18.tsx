"use client";

import * as React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const delays = ["[animation-delay:0ms]", "[animation-delay:150ms]", "[animation-delay:300ms]"];

export default function IndicatorTypingDemo() {
  const [typing, setTyping] = React.useState(true);

  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <Indicator shape="circle">
          <Avatar size="lg">
            <AvatarImage src="https://i.pravatar.cc/150?img=29" alt="Maya Singh" />
            <AvatarFallback>MS</AvatarFallback>
          </Avatar>
          <IndicatorBadge
            show={typing}
            tone="secondary"
            label="Typing"
            badgeClassName="gap-0.5 px-1.5"
          >
            {delays.map((delay) => (
              <span
                key={delay}
                className={cn(
                  "size-1 rounded-full bg-current motion-safe:animate-bounce",
                  delay,
                )}
              />
            ))}
          </IndicatorBadge>
        </Indicator>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium">Maya Singh</span>
          <span className="truncate text-xs text-muted-foreground">
            {typing ? "Typing a message..." : "Sounds good, see you then!"}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="indicator-typing" checked={typing} onCheckedChange={setTyping} />
        <Label htmlFor="indicator-typing">Typing</Label>
      </div>
    </div>
  );
}
