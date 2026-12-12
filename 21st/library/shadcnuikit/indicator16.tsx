"use client";

import * as React from "react";
import { motion } from "motion/react";
import { InboxIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

const sparks = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  x: Math.round(Math.cos((i / 8) * Math.PI * 2) * 22),
  y: Math.round(Math.sin((i / 8) * Math.PI * 2) * 22),
}));

export default function IndicatorDismissDemo() {
  const [count, setCount] = React.useState(14);
  const [armed, setArmed] = React.useState(false);
  const [burst, setBurst] = React.useState(0);

  function clear() {
    setCount(0);
    setArmed(false);
    setBurst((b) => b + 1);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <Indicator>
        <Button variant="outline" size="lg" aria-label={`Inbox, ${count} unread`}>
          <InboxIcon />
          Inbox
        </Button>
        {burst > 0 ? (
          <span
            key={burst}
            aria-hidden
            className="pointer-events-none absolute top-0 right-0 size-0"
          >
            {sparks.map((spark) => (
              <motion.span
                key={spark.id}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ x: spark.x, y: spark.y, scale: 0, opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute -top-0.5 -left-0.5 size-1.5 rounded-full bg-destructive"
              />
            ))}
          </span>
        ) : null}
        <IndicatorBadge
          count={count}
          className="pointer-events-auto"
          badgeClassName="p-0"
        >
          {count > 0 ? (
            <Button
              variant="ghost"
              aria-label={`Mark ${count} messages as read`}
              className="h-full min-w-5 rounded-full px-1 text-xs font-semibold text-inherit hover:bg-transparent hover:text-inherit focus-visible:ring-0 dark:hover:bg-transparent"
              onPointerEnter={() => setArmed(true)}
              onPointerLeave={() => setArmed(false)}
              onFocus={() => setArmed(true)}
              onBlur={() => setArmed(false)}
              onKeyDown={(event) => {
                if (event.key === "Delete" || event.key === "Backspace") clear();
              }}
              onClick={clear}
            >
              {armed ? <XIcon strokeWidth={3} /> : count}
            </Button>
          ) : null}
        </IndicatorBadge>
      </Indicator>
      <div className="flex flex-col items-center gap-2">
        <p className="text-xs text-muted-foreground">
          Hover the badge and click to mark all as read
        </p>
        <Button size="sm" variant="ghost" disabled={count > 0} onClick={() => setCount(14)}>
          Restore
        </Button>
      </div>
    </div>
  );
}
