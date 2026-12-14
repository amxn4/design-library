"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon, SquareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StreamingResponse } from "@/components/ui/streaming-response";

const reply =
  "Here is a three day plan to learn the basics of SQL. On day one, practice SELECT, WHERE and ORDER BY on a single table until filtering feels natural. On day two, join two tables with INNER JOIN and LEFT JOIN and count rows with GROUP BY. On day three, write subqueries, add indexes to a slow query and compare the timings.";

const tokens = reply.match(/\S+\s*/g) ?? [];

export default function StreamingResponseDemo() {
  const [count, setCount] = useState(0);
  const [stopped, setStopped] = useState(false);
  const streaming = !stopped && count < tokens.length;
  const text = tokens.slice(0, count).join("").trim();

  useEffect(() => {
    if (!streaming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(
      () => setCount(reduce ? tokens.length : count + 1),
      reduce ? 0 : 90,
    );
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  const restart = () => {
    setStopped(false);
    setCount(0);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <StreamingResponse
        status={streaming ? "streaming" : "complete"}
        copyText={text}
      >
        <p>{text}</p>
        {stopped ? (
          <p className="text-muted-foreground text-xs">Response stopped</p>
        ) : null}
      </StreamingResponse>
      {streaming ? (
        <Button
          variant="outline"
          size="sm"
          className="self-start rounded-full"
          onClick={() => setStopped(true)}
        >
          <SquareIcon className="fill-current" />
          Stop
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="self-start rounded-full"
          onClick={restart}
        >
          <RotateCcwIcon />
          Regenerate
        </Button>
      )}
    </div>
  );
}
