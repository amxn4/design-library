"use client";

import {
  GitCommitHorizontalIcon,
  GitMergeIcon,
  GitPullRequestArrowIcon,
  MessageSquareIcon,
  TagIcon,
} from "lucide-react";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";

const events = [
  {
    icon: TagIcon,
    title: "Released v3.0.0",
    dateTime: "2026-11-12T09:15",
    time: "2 hours ago",
    description: "Tagged by the release bot from main.",
  },
  {
    icon: GitMergeIcon,
    title: "Merged #482 Redesign settings",
    dateTime: "2026-11-11T18:40",
    time: "Yesterday",
    description: "Squashed 14 commits into main.",
  },
  {
    icon: MessageSquareIcon,
    title: "Commented on #482",
    dateTime: "2026-11-11T16:02",
    time: "Yesterday",
    description: "Looks great, ship it after the copy review.",
  },
  {
    icon: GitCommitHorizontalIcon,
    title: "Pushed 3 commits",
    dateTime: "2026-11-11T11:27",
    time: "Yesterday",
    description: "Polish form spacing and empty states.",
  },
  {
    icon: GitPullRequestArrowIcon,
    title: "Opened #482 Redesign settings",
    dateTime: "2026-11-10T10:05",
    time: "2 days ago",
    description: "Ready for review with screenshots attached.",
  },
];

export default function TimelineRepositoryActivity() {
  return (
    <Timeline aria-label="Repository activity" className="max-w-sm">
      {events.map((event) => (
        <TimelineItem key={event.dateTime}>
          <TimelineMarker className="bg-muted border-muted text-foreground rounded-md">
            <event.icon aria-hidden="true" />
          </TimelineMarker>
          <TimelineConnector />
          <TimelineTitle render={<h3 />}>{event.title}</TimelineTitle>
          <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
          <TimelineDescription>{event.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
