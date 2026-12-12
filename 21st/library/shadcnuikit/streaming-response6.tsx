"use client";

import { useEffect, useState } from "react";

import { StreamingResponse } from "@/components/ui/streaming-response";

const reply =
  "Your refund for order 48213 was approved on Monday. Card refunds usually reach your account within five business days, and you will get an email from us as soon as the bank confirms the transfer.";

const tokens = reply.match(/\S+\s*/g) ?? [];

/* The first attempt drops the connection after this many words. */
const failAt = 9;

export default function StreamingResponseDemo() {
  const [attempt, setAttempt] = useState(1);
  const [count, setCount] = useState(0);
  const failed = attempt === 1 && count >= failAt;
  const streaming = !failed && count < tokens.length;

  useEffect(() => {
    if (!streaming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = attempt === 1 ? failAt : tokens.length;
    const id = window.setTimeout(
      () => setCount(reduce ? end : count + 1),
      reduce ? 0 : 60,
    );
    return () => window.clearTimeout(id);
  }, [attempt, count, streaming]);

  return (
    <StreamingResponse
      status={failed ? "error" : streaming ? "streaming" : "complete"}
      copyText={tokens.slice(0, count).join("").trim()}
      labels={{ error: "Connection lost. Retry to finish the answer." }}
      onRetry={() => {
        setAttempt((value) => value + 1);
        setCount(0);
      }}
      className="max-w-xl"
    >
      <p className={failed ? "text-muted-foreground" : undefined}>
        {tokens.slice(0, count).join("")}
      </p>
    </StreamingResponse>
  );
}
