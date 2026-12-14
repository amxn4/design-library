"use client";

import { Fragment, useEffect, useState } from "react";

import { StreamingResponse } from "@/components/ui/streaming-response";

const sources = [
  {
    title: "Core Web Vitals",
    url: "https://web.dev/articles/vitals",
  },
  {
    title: "Interaction to Next Paint (INP)",
    url: "https://web.dev/articles/inp",
  },
  {
    title: "useTransition",
    url: "https://react.dev/reference/react/useTransition",
  },
  {
    title: "Long animation frames API",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing",
  },
];

/* [n] marks a citation to sources[n - 1]. */
const reply =
  "Interaction to Next Paint replaced First Input Delay as a Core Web Vital, and a good score is 200 milliseconds or less [1]. It measures the slowest response to clicks, taps and key presses across the whole visit [2]. To improve it, move heavy rendering out of the urgent path with transitions [3] and look for long frames that block input [4].";

const tokens = reply.match(/\S+\s*/g) ?? [];

function renderWithCitations(text: string) {
  return text.split(/(\[\d\])/).map((part, index) => {
    const source = sources[Number(part.slice(1, -1)) - 1];
    if (!/^\[\d\]$/.test(part) || !source) {
      return <Fragment key={index}>{part}</Fragment>;
    }
    return (
      <a
        key={index}
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source ${part.slice(1, -1)}: ${source.title}`}
        className="text-muted-foreground hover:text-foreground text-xs"
      >
        {part}
      </a>
    );
  });
}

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
    <StreamingResponse
      status={streaming ? "streaming" : "complete"}
      copyText={reply}
      sources={sources}
      onRetry={() => setCount(0)}
      className="max-w-xl"
    >
      <p>{renderWithCitations(tokens.slice(0, count).join(""))}</p>
    </StreamingResponse>
  );
}
