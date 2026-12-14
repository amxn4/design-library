"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";

const updates = [
  { id: 1, author: "Maya Chen", date: "2026-11-10", time: "Nov 10", text: "Shipped the new onboarding flow." },
  { id: 2, author: "Noah Park", date: "2026-11-10", time: "Nov 10", text: "Fixed the flaky upload test." },
  { id: 3, author: "Ella Ruiz", date: "2026-11-09", time: "Nov 9", text: "Moved the docs to the new theme." },
  { id: 4, author: "Liam Ortiz", date: "2026-11-09", time: "Nov 9", text: "Wrote the launch checklist." },
  { id: 5, author: "Maya Chen", date: "2026-11-08", time: "Nov 8", text: "Cut search latency in half." },
  { id: 6, author: "Noah Park", date: "2026-11-07", time: "Nov 7", text: "Added keyboard shortcuts to the editor." },
  { id: 7, author: "Ella Ruiz", date: "2026-11-06", time: "Nov 6", text: "Cleaned up the old billing code." },
  { id: 8, author: "Liam Ortiz", date: "2026-11-05", time: "Nov 5", text: "Ran the accessibility review." },
  { id: 9, author: "Maya Chen", date: "2026-11-04", time: "Nov 4", text: "Started the mobile layout." },
];

const pageSize = 3;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export default function TimelineFeed() {
  const [count, setCount] = React.useState(pageSize);
  const [busy, setBusy] = React.useState(false);

  function loadMore() {
    setBusy(true);
    setTimeout(() => {
      setCount((current) => current + pageSize);
      setBusy(false);
    }, 600);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Timeline feed busy={busy} aria-label="Team updates">
        {updates.slice(0, count).map((update) => (
          <TimelineItem key={update.id} className="ps-11">
            <TimelineMarker className="size-8 border-0 bg-transparent">
              <Avatar className="size-8">
                <AvatarFallback className="text-xs">{initials(update.author)}</AvatarFallback>
              </Avatar>
            </TimelineMarker>
            <TimelineConnector className="start-[calc(1rem-1px)] top-10" />
            <div className="flex items-baseline justify-between gap-2">
              <TimelineTitle>{update.author}</TimelineTitle>
              <TimelineTime dateTime={update.date}>{update.time}</TimelineTime>
            </div>
            <TimelineDescription className="mt-0">{update.text}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
      <Button
        variant="outline"
        size="sm"
        disabled={busy || count >= updates.length}
        onClick={loadMore}
        className="self-start"
      >
        {busy && <Spinner />}
        {count >= updates.length ? "No more updates" : busy ? "Loading" : "Load more"}
      </Button>
    </div>
  );
}
