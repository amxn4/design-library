"use client";

import * as React from "react";
import {
  CheckIcon,
  CloudOffIcon,
  FileTextIcon,
  PauseIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Indicator,
  IndicatorBadge,
  type IndicatorEffect,
  type IndicatorTone,
} from "@/components/ui/indicator";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type SyncStatus = "syncing" | "synced" | "paused" | "error" | "offline";

const states: Record<
  SyncStatus,
  {
    label: string;
    description: string;
    tone: IndicatorTone;
    effect: IndicatorEffect;
    icon: React.ReactNode;
    action?: string;
  }
> = {
  syncing: {
    label: "Syncing",
    description: "Uploading 2.4 MB of 6.1 MB",
    tone: "info",
    effect: "spin",
    icon: <RefreshCwIcon className="motion-safe:animate-spin" />,
  },
  synced: {
    label: "Synced",
    description: "Up to date, edited 2 min ago",
    tone: "success",
    effect: "none",
    icon: <CheckIcon strokeWidth={3} />,
  },
  paused: {
    label: "Paused",
    description: "Sync paused by you",
    tone: "secondary",
    effect: "none",
    icon: <PauseIcon className="fill-current" />,
    action: "Resume",
  },
  error: {
    label: "Sync failed",
    description: "Connection lost while uploading",
    tone: "destructive",
    effect: "shake",
    icon: <TriangleAlertIcon strokeWidth={2.5} />,
    action: "Retry",
  },
  offline: {
    label: "Offline",
    description: "Changes will sync when online",
    tone: "secondary",
    effect: "none",
    icon: <CloudOffIcon />,
  },
};

export default function IndicatorSyncDemo() {
  const [status, setStatus] = React.useState<SyncStatus>("syncing");
  const current = states[status];

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <Item variant="outline" className="w-full">
        <ItemMedia>
          <Indicator className="mr-1.5">
            <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FileTextIcon className="size-5" />
            </span>
            <IndicatorBadge
              position="bottom-right"
              size="sm"
              tone={current.tone}
              effect={current.effect}
              contentKey={status}
              label={current.label}
            >
              {current.icon}
            </IndicatorBadge>
          </Indicator>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Q4 roadmap.docx</ItemTitle>
          <ItemDescription>{current.description}</ItemDescription>
        </ItemContent>
        {current.action ? (
          <ItemActions>
            <Button size="sm" variant="outline" onClick={() => setStatus("syncing")}>
              {current.action}
            </Button>
          </ItemActions>
        ) : null}
      </Item>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={status}
        onValueChange={(value) => value && setStatus(value as SyncStatus)}
        aria-label="Sync status"
        className="flex-wrap"
      >
        {(Object.keys(states) as SyncStatus[]).map((key) => (
          <ToggleGroupItem key={key} value={key} className="capitalize">
            {key}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
