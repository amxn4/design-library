"use client";

import { MapPin } from "lucide-react";

import { AddToCalendar } from "@/components/shadcnblocks/add-to-calendar";

export const title = "Event ticket with calendar links";

const start = new Date("2027-03-18T18:30:00Z");

const Example = () => (
  <div className="w-full max-w-md overflow-hidden rounded-2xl border bg-background">
    <div className="flex gap-4 p-5">
      <div className="flex w-14 shrink-0 flex-col items-center rounded-lg border py-2">
        <span className="text-[11px] font-medium text-rose-600 uppercase">
          Mar
        </span>
        <span className="text-2xl font-semibold text-foreground tabular-nums">
          18
        </span>
      </div>
      <div className="min-w-0">
        <p className="font-medium text-foreground">Design Systems Meetup</p>
        <p className="text-sm text-muted-foreground">
          Thursday, 6:30pm to 9:00pm
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          The Old Library, Shoreditch
        </p>
      </div>
    </div>
    <div className="relative border-t border-dashed px-5 py-4">
      <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full border bg-background" />
      <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full border bg-background" />
      <p className="mb-3 text-xs text-muted-foreground">
        Ticket 2 of 2 · General admission
      </p>
      <AddToCalendar
        variant="inline"
        title="Design Systems Meetup"
        start={start}
        durationMinutes={150}
        location="The Old Library, Shoreditch"
        description="Talks and drinks for people who build design systems."
      />
    </div>
  </div>
);

export default Example;
