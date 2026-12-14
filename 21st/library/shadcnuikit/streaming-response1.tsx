"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StreamingResponse } from "@/components/ui/streaming-response";

const reply =
  "A good onboarding email has one job: get the new user to their first small win. Lead with the single action that matters, link straight to it and keep everything else for later messages.\n\nShort subject lines that name the outcome, such as \"Your workspace is ready\", tend to be opened more than generic welcomes.";

const tokens = reply.match(/\S+\s*/g) ?? [];

export default function StreamingResponseDemo() {
  const [count, setCount] = useState(0);
  const streaming = count < tokens.length;

  useEffect(() => {
    if (!streaming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(
      () => setCount(reduce ? tokens.length : count + 1),
      reduce ? 0 : 45,
    );
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <StreamingResponse status={streaming ? "streaming" : "complete"}>
        {tokens
          .slice(0, count)
          .join("")
          .split("\n\n")
          .map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
      </StreamingResponse>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setCount(0)}
      >
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}
