"use client";

import * as React from "react";

import { Counter } from "@/components/ui/counter";

const pages = [
  { path: "/pricing", share: 0.34 },
  { path: "/docs/getting-started", share: 0.27 },
  { path: "/blog/release-notes", share: 0.18 },
];

export default function CounterLiveVisitors() {
  const [visitors, setVisitors] = React.useState(1284);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setVisitors((value) => Math.max(900, value + Math.round((Math.random() - 0.45) * 40)));
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-card flex w-full max-w-sm flex-col gap-5 rounded-xl border p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Visitors right now</span>
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <span className="relative flex size-2">
            <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" />
            <span className="bg-success relative inline-flex size-2 rounded-full" />
          </span>
          Live
        </span>
      </div>
      <Counter
        mode="slide"
        from={0}
        value={visitors}
        duration={900}
        className="text-5xl font-semibold tracking-tight"
      />
      <ul className="flex flex-col gap-3 border-t pt-4 text-sm">
        {pages.map((page) => (
          <li key={page.path} className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground truncate">{page.path}</span>
            <Counter value={Math.round(visitors * page.share)} duration={900} className="font-medium" />
          </li>
        ))}
      </ul>
    </div>
  );
}
