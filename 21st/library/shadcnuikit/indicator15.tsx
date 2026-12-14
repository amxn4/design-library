"use client";

import * as React from "react";
import { MinusIcon, MoonIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Indicator,
  IndicatorBadge,
  type IndicatorTone,
} from "@/components/ui/indicator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Status = "online" | "away" | "busy" | "offline";

const statuses: Record<
  Status,
  { label: string; tone: IndicatorTone; icon?: React.ReactNode; hollow?: boolean }
> = {
  online: { label: "Online", tone: "success" },
  away: { label: "Away", tone: "warning", icon: <MoonIcon className="fill-current" /> },
  busy: { label: "Do not disturb", tone: "destructive", icon: <MinusIcon strokeWidth={4} /> },
  offline: { label: "Offline", tone: "secondary", hollow: true },
};

export default function IndicatorPresenceDemo() {
  const [status, setStatus] = React.useState<Status>("online");
  const current = statuses[status];

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <Indicator shape="circle">
          <Avatar className="size-12">
            <AvatarImage src="https://i.pravatar.cc/150?img=26" alt="Nora Ellis" />
            <AvatarFallback>NE</AvatarFallback>
          </Avatar>
          <IndicatorBadge
            position="bottom-right"
            size="sm"
            tone={current.tone}
            dot={!current.icon}
            contentKey={status}
            effect={status === "online" ? "pulse" : "none"}
            label={current.label}
            badgeClassName={cn(
              "size-3.5 min-w-0 px-0",
              current.hollow && "border-3 border-muted-foreground bg-background",
            )}
          >
            {current.icon}
          </IndicatorBadge>
        </Indicator>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Nora Ellis</span>
          <span className="text-xs text-muted-foreground">{current.label}</span>
        </div>
      </div>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={status}
        onValueChange={(value) => value && setStatus(value as Status)}
        aria-label="Status"
      >
        {(Object.keys(statuses) as Status[]).map((key) => (
          <ToggleGroupItem key={key} value={key} className="capitalize">
            {key}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
