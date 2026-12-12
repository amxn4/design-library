"use client";

import * as React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const people = [
  { id: "sara", name: "Sara Kim", img: 44, count: 3, noun: "new" },
  { id: "jonas", name: "Jonas Weber", img: 51, count: 12, noun: "replies" },
];

function ExpandingAvatar({ person }: { person: (typeof people)[number] }) {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <Indicator
      shape="circle"
      tabIndex={0}
      aria-label={`${person.name}, ${person.count} ${person.noun}`}
      className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
    >
      <Avatar size="lg">
        <AvatarImage src={`https://i.pravatar.cc/150?img=${person.img}`} alt="" />
        <AvatarFallback>{person.name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <IndicatorBadge
        contentKey={expanded ? "expanded" : "collapsed"}
        badgeClassName={expanded ? "px-2" : undefined}
      >
        {expanded ? `${person.count} ${person.noun}` : person.count}
      </IndicatorBadge>
    </Indicator>
  );
}

export default function IndicatorExpandDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-14">
        {people.map((person) => (
          <ExpandingAvatar key={person.id} person={person} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Hover or focus an avatar</p>
    </div>
  );
}
