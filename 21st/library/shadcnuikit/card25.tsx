import { ArrowRightIcon, RocketIcon, TagIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";

type ActivityEvent = {
  id: number;
  actor: string;
  action: string;
  target: string;
  time: string;
  dateTime: string;
  avatar?: string;
  icon?: typeof RocketIcon;
};

const events: ActivityEvent[] = [
  {
    id: 1,
    actor: "Priya Raman",
    action: "commented on",
    target: "Q1 roadmap",
    time: "4m ago",
    dateTime: "2026-11-26T09:56",
    avatar: "https://i.pravatar.cc/150?img=45",
  },
  {
    id: 2,
    actor: "Release bot",
    action: "deployed",
    target: "v2.14.0 to production",
    time: "38m ago",
    dateTime: "2026-11-26T09:22",
    icon: RocketIcon,
  },
  {
    id: 3,
    actor: "Marcus Bell",
    action: "moved",
    target: "Billing export to Done",
    time: "2h ago",
    dateTime: "2026-11-26T08:00",
    avatar: "https://i.pravatar.cc/150?img=53",
  },
  {
    id: 4,
    actor: "Elena Duarte",
    action: "added the label",
    target: "needs design",
    time: "5h ago",
    dateTime: "2026-11-26T05:00",
    icon: TagIcon,
  },
  {
    id: 5,
    actor: "Tomás Rivera",
    action: "joined",
    target: "the workspace",
    time: "Yesterday",
    dateTime: "2026-11-25",
    avatar: "https://i.pravatar.cc/150?img=68",
  },
];

export default function CardActivityFeed() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>What your team did today</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <a href="#">
              View all
              <ArrowRightIcon data-icon="inline-end" />
            </a>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Timeline aria-label="Recent activity">
          {events.map((event) => {
            const Icon = event.icon;
            return (
              <TimelineItem key={event.id} className="pb-5">
                {Icon ? (
                  <TimelineMarker className="bg-muted border-0">
                    <Icon />
                  </TimelineMarker>
                ) : (
                  <TimelineMarker className="border-0">
                    <Avatar size="sm">
                      <AvatarImage src={event.avatar} alt={event.actor} />
                      <AvatarFallback className="text-[10px]">
                        {event.actor.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </TimelineMarker>
                )}
                <TimelineConnector />
                <TimelineTitle className="leading-snug font-normal">
                  <span className="font-medium">{event.actor}</span>{" "}
                  <span className="text-muted-foreground">{event.action}</span>{" "}
                  <span className="font-medium">{event.target}</span>
                </TimelineTitle>
                <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
              </TimelineItem>
            );
          })}
        </Timeline>
      </CardContent>
    </Card>
  );
}
