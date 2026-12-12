"use client";

import { useEffect, useState } from "react";
import { SparklesIcon } from "lucide-react";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";
import { StreamingResponse } from "@/components/ui/streaming-response";

const sources = [
  {
    title: "Packing list for a Lisbon weekend",
    url: "https://www.visitlisboa.com/en",
  },
  {
    title: "Lisbon weather in April",
    url: "https://weather.com",
  },
];

const paragraphs = [
  "April in Lisbon is mild, around 19°C during the day and 12°C at night, with a few short showers.",
  "Pack light layers, a thin rain jacket and shoes with grip, since the hills and stone pavements get slippery when wet. A small day bag is enough for trips to Belém or Sintra.",
];

const tokens = paragraphs.join("\n\n").match(/\S+\s*/g) ?? [];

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
    <MessageGroup className="w-full max-w-xl gap-5">
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>
              I am going to Lisbon for a long weekend in April. What should I
              pack?
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar className="bg-primary text-primary-foreground size-8 self-start">
          <SparklesIcon className="size-4" />
        </MessageAvatar>
        <MessageContent className="gap-1.5">
          <MessageHeader className="px-0">Travel assistant</MessageHeader>
          <StreamingResponse
            status={streaming ? "streaming" : "complete"}
            copyText={paragraphs.join("\n\n")}
            sources={sources}
            onRetry={() => setCount(0)}
          >
            {tokens
              .slice(0, count)
              .join("")
              .split("\n\n")
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </StreamingResponse>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}
