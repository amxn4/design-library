"use client";

import { FlagIcon, PaletteIcon, RocketIcon, SparklesIcon } from "lucide-react";
import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  type TimelineStatus,
} from "@/components/ui/timeline";

const milestones: {
  title: string;
  dateTime: string;
  time: string;
  icon: React.ElementType;
  status: TimelineStatus;
}[] = [
  { title: "Kickoff", dateTime: "2026-01", time: "January", icon: FlagIcon, status: "complete" },
  { title: "Design review", dateTime: "2026-03", time: "March", icon: PaletteIcon, status: "complete" },
  { title: "Beta", dateTime: "2026-06", time: "June", icon: SparklesIcon, status: "current" },
  { title: "Launch", dateTime: "2026-09", time: "September", icon: RocketIcon, status: "upcoming" },
];

export default function TimelineRoadmap() {
  return (
    <Timeline orientation="horizontal" loop={false} aria-label="Roadmap" className="max-w-xl">
      {milestones.map((milestone) => (
        <TimelineItem key={milestone.title} status={milestone.status}>
          <TimelineMarker>
            <milestone.icon aria-hidden="true" />
          </TimelineMarker>
          <TimelineConnector />
          <TimelineTitle>{milestone.title}</TimelineTitle>
          <TimelineTime dateTime={milestone.dateTime}>{milestone.time}</TimelineTime>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
