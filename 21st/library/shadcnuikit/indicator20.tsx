"use client";

import * as React from "react";
import { PlusIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";
import { cn } from "@/lib/utils";

const initialStories = [
  { id: "you", name: "Your story", img: 64, total: 1, seen: 1, own: true },
  { id: "ines", name: "Ines", img: 41, total: 4, seen: 1, own: false },
  { id: "marco", name: "Marco", img: 59, total: 3, seen: 0, own: false },
  { id: "hana", name: "Hana", img: 45, total: 2, seen: 2, own: false },
];

const size = 64;
const stroke = 3;
const radius = (size - stroke) / 2;
const circumference = 2 * Math.PI * radius;

function StoryRing({ total, seen }: { total: number; seen: number }) {
  const gap = total > 1 ? 6 : 0;
  const segment = circumference / total - gap;
  const allSeen = seen >= total;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${size} ${size}`}
      className="absolute inset-0 size-full -rotate-90"
    >
      {Array.from({ length: total }, (_, i) => (
        <circle
          key={i}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeLinecap="round"
          strokeWidth={allSeen ? 1.5 : stroke}
          strokeDasharray={`${segment} ${circumference - segment}`}
          strokeDashoffset={-(i * (segment + gap)) - gap / 2}
          className={cn(
            "transition-[stroke,stroke-width] duration-500",
            i < seen ? "stroke-border" : "stroke-primary",
          )}
        />
      ))}
    </svg>
  );
}

export default function IndicatorStoryDemo() {
  const [stories, setStories] = React.useState(initialStories);

  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      {stories.map((story) => (
        <div key={story.id} className="flex w-16 flex-col items-center gap-2">
          <Indicator shape="circle">
            <Button
              variant="ghost"
              aria-label={`Open ${story.name}, ${story.seen} of ${story.total} seen`}
              className="relative size-16 rounded-full p-0 hover:bg-transparent dark:hover:bg-transparent"
              onClick={() =>
                setStories((list) =>
                  list.map((s) =>
                    s.id === story.id ? { ...s, seen: Math.min(s.total, s.seen + 1) } : s,
                  ),
                )
              }
            >
              <StoryRing total={story.total} seen={story.seen} />
              <Avatar className="size-13">
                <AvatarImage src={`https://i.pravatar.cc/150?img=${story.img}`} alt="" />
                <AvatarFallback>{story.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
            {story.own ? (
              <IndicatorBadge position="bottom-right" tone="info" label="Add to story">
                <PlusIcon strokeWidth={3} />
              </IndicatorBadge>
            ) : null}
          </Indicator>
          <span className="w-full truncate text-center text-xs text-muted-foreground">
            {story.name}
          </span>
        </div>
      ))}
    </div>
  );
}
