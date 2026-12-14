"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Shimmer } from "@/components/ui/shimmer";
import { StreamingResponse } from "@/components/ui/streaming-response";

const reply =
  "Based on the last 30 days, Tuesday mornings bring the most sign ups, about 22 percent of the week. Mobile visitors convert at half the desktop rate, so the pricing page on small screens is the first place I would look.";

const tokens = reply.match(/\S+\s*/g) ?? [];

export default function StreamingResponseDemo() {
  const [thinking, setThinking] = useState(true);
  const [count, setCount] = useState(0);
  const streaming = thinking || count < tokens.length;

  useEffect(() => {
    if (!thinking) return;
    const id = window.setTimeout(() => setThinking(false), 1800);
    return () => window.clearTimeout(id);
  }, [thinking]);

  useEffect(() => {
    if (thinking || count >= tokens.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(
      () => setCount(reduce ? tokens.length : count + 1),
      reduce ? 0 : 45,
    );
    return () => window.clearTimeout(id);
  }, [count, thinking]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <StreamingResponse
        status={streaming ? "streaming" : "complete"}
        copyText={reply}
      >
        {thinking ? (
          <Shimmer as="p">Thinking...</Shimmer>
        ) : (
          <p>{tokens.slice(0, count).join("")}</p>
        )}
      </StreamingResponse>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          setCount(0);
          setThinking(true);
        }}
      >
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}
