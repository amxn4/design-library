"use client";

import * as React from "react";
import { CheckIcon, LocateFixedIcon, TruckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
  type TimelineStatus,
} from "@/components/ui/timeline";

const steps: {
  value: string;
  title: string;
  dateTime: string;
  time: string;
  description: string;
  status: TimelineStatus;
}[] = [
  {
    value: "placed",
    title: "Order placed",
    dateTime: "2026-11-01",
    time: "Nov 1",
    description: "We received your order.",
    status: "complete",
  },
  {
    value: "packed",
    title: "Packed",
    dateTime: "2026-11-02",
    time: "Nov 2",
    description: "Your items left the shelf.",
    status: "complete",
  },
  {
    value: "shipped",
    title: "Shipped, in progress",
    dateTime: "2026-11-03",
    time: "Nov 3",
    description: "On its way with the carrier.",
    status: "current",
  },
  {
    value: "delivered",
    title: "Delivered",
    dateTime: "2026-11-05",
    time: "Nov 5",
    description: "Expected by Thursday.",
    status: "upcoming",
  },
];

export default function TimelineOrderStatus() {
  const [controller] = React.useState(() => createTimelineController());

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex items-center justify-between gap-4 border-b pb-4">
        <div>
          <p className="text-sm font-medium">Order #48210</p>
          <p className="text-muted-foreground text-xs">3 items, standard shipping</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => controller.focus("shipped")}>
          <LocateFixedIcon aria-hidden="true" />
          Current step
        </Button>
      </div>
      <Timeline aria-label="Order status" controller={controller}>
        {steps.map((step) => (
          <TimelineItem key={step.value} value={step.value} status={step.status}>
            <TimelineMarker>
              {step.status === "complete" && <CheckIcon aria-hidden="true" />}
              {step.status === "current" && <TruckIcon aria-hidden="true" />}
            </TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{step.title}</TimelineTitle>
            <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime>
            <TimelineDescription>{step.description}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
