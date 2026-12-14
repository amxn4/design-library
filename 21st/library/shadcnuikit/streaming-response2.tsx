"use client";

import { useEffect, useState } from "react";

import {
  StreamingResponse,
  type StreamingResponseFeedback,
} from "@/components/ui/streaming-response";

const reply =
  "Yes, you can pause the subscription instead of cancelling it. Open Billing, choose Pause plan and pick one, two or three months. Your projects and data stay in place, and billing resumes automatically on the date you choose.";

const tokens = reply.match(/\S+\s*/g) ?? [];

export default function StreamingResponseDemo() {
  const [count, setCount] = useState(tokens.length);
  const [feedback, setFeedback] = useState<StreamingResponseFeedback>(null);
  const streaming = count < tokens.length;

  useEffect(() => {
    if (!streaming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(
      () => setCount(reduce ? tokens.length : count + 1),
      reduce ? 0 : 40,
    );
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <StreamingResponse
        status={streaming ? "streaming" : "complete"}
        copyText={reply}
        feedback={feedback}
        onFeedbackChange={setFeedback}
        onRetry={() => {
          setFeedback(null);
          setCount(0);
        }}
      >
        <p>{tokens.slice(0, count).join("")}</p>
      </StreamingResponse>
      <p className="text-muted-foreground text-xs" aria-live="polite">
        {feedback === "helpful"
          ? "Thanks, glad it helped."
          : feedback === "not-helpful"
            ? "Thanks, we will use this to improve answers."
            : "Rate the answer or retry for a new one."}
      </p>
    </div>
  );
}
