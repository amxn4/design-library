"use client";

import { AnalogClock, LocalTime } from "@/components/shadcnblocks/local-time";

export const title = "Single analog clock";

const Example = () => (
  <div className="flex flex-col items-center gap-4">
    <AnalogClock
      timeZone="Europe/Copenhagen"
      label="Time in Copenhagen"
      className="size-44"
    />
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-medium text-foreground">Copenhagen</span>
      <LocalTime
        timeZone="Europe/Copenhagen"
        format={{ weekday: "long", day: "numeric", month: "long" }}
        locale="en-GB"
        placeholder=" "
        timeClassName="text-sm text-muted-foreground"
      />
    </div>
  </div>
);

export default Example;
