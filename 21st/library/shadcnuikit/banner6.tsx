"use client";

import * as React from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerTitle,
} from "@/components/ui/banner";

const second = 1000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

const units = [
  { label: "days", short: "d", size: day, wrap: Infinity },
  { label: "hours", short: "h", size: hour, wrap: 24 },
  { label: "minutes", short: "m", size: minute, wrap: 60 },
  { label: "seconds", short: "s", size: second, wrap: 60 },
];

function useCountdown(duration: number) {
  const [remaining, setRemaining] = React.useState<number | null>(null);

  React.useEffect(() => {
    const end = Date.now() + duration;
    const tick = () => setRemaining(Math.max(0, end - Date.now()));
    tick();
    const timer = window.setInterval(tick, second);
    return () => window.clearInterval(timer);
  }, [duration]);

  return remaining;
}

export default function BannerCountdown() {
  const remaining = useCountdown(2 * day + 7 * hour + 42 * minute);

  return (
    <div className="w-full max-w-2xl">
      <Banner variant="inverted" className="rounded-lg">
        <BannerContent className="justify-center gap-x-4 gap-y-2 text-center">
          <BannerTitle>Winter pricing ends soon</BannerTitle>
          <div
            role="timer"
            aria-label="Time left"
            className="flex items-center gap-1 font-mono text-xs tabular-nums"
          >
            {units.map((unit) => {
              const value =
                remaining === null
                  ? "--"
                  : String(
                      Math.floor(remaining / unit.size) % unit.wrap,
                    ).padStart(2, "0");
              return (
                <span
                  key={unit.label}
                  className="bg-primary-foreground/10 rounded-md px-1.5 py-0.5"
                >
                  {value}
                  <span className="sr-only"> {unit.label}</span>
                  <span aria-hidden className="text-primary-foreground/60">
                    {unit.short}
                  </span>
                </span>
              );
            })}
          </div>
          <Button
            asChild
            size="xs"
            variant="secondary"
            className="rounded-full"
          >
            <Link href="#">Save 30%</Link>
          </Button>
        </BannerContent>
        <BannerClose />
      </Banner>
    </div>
  );
}
