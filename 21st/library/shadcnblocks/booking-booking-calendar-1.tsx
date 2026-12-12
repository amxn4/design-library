"use client";

import { CircleCheck } from "lucide-react";

import { AddToCalendar } from "@/components/shadcnblocks/add-to-calendar";

export const title = "Add to calendar menu";

const start = new Date("2027-03-04T14:30:00Z");

const Example = () => (
  <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border bg-background p-5">
    <div className="flex items-start gap-3">
      <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
      <div>
        <p className="font-medium text-foreground">You’re booked in</p>
        <p className="text-sm text-muted-foreground">
          Intro call with Hannah Berg · Thursday 4 March, 2:30pm · 30 min
        </p>
      </div>
    </div>
    <AddToCalendar
      title="Intro call with Hannah Berg"
      start={start}
      durationMinutes={30}
      location="Google Meet"
      description="A 30 minute call to talk through your project."
    />
  </div>
);

export default Example;
