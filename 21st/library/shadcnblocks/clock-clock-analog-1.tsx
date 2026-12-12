"use client";

import { AnalogClock, LocalTime } from "@/components/shadcnblocks/local-time";

export const title = "Analog clocks";

const cities = [
  { city: "New York", timeZone: "America/New_York" },
  { city: "Paris", timeZone: "Europe/Paris" },
  { city: "Tokyo", timeZone: "Asia/Tokyo" },
];

const Example = () => (
  <div className="flex w-full max-w-md flex-wrap justify-center gap-8">
    {cities.map((c) => (
      <div key={c.city} className="flex flex-col items-center gap-3">
        <AnalogClock timeZone={c.timeZone} label={`Time in ${c.city}`} />
        <div className="flex flex-col items-center">
          <span className="text-sm font-medium">{c.city}</span>
          <LocalTime
            timeZone={c.timeZone}
            timeClassName="text-xs text-muted-foreground"
          />
        </div>
      </div>
    ))}
  </div>
);

export default Example;
