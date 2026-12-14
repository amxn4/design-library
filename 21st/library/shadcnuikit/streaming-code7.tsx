"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon, SparklesIcon } from "lucide-react";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  CodeBlockCopyButton,
  CodeBlockLanguage,
} from "@/components/ui/code-block";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
} from "@/components/ui/message";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const lines = [
  'import { useEffect, useState } from "react";',
  "",
  "export function useDebounce<T>(value: T, delay = 300) {",
  "  const [debounced, setDebounced] = useState(value);",
  "",
  "  useEffect(() => {",
  "    const id = setTimeout(() => setDebounced(value), delay);",
  "    return () => clearTimeout(id);",
  "  }, [value, delay]);",
  "",
  "  return debounced;",
  "}",
];

export default function StreamingCodeDemo() {
  const [count, setCount] = useState(1);
  const streaming = count < lines.length;

  useEffect(() => {
    if (!streaming) return;
    const id = window.setTimeout(() => setCount((value) => value + 1), 260);
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  return (
    <MessageGroup className="w-full max-w-xl gap-4">
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>
              The search box fires a request on every key press. Can you
              debounce it?
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar className="bg-primary text-primary-foreground size-8 self-start">
          <SparklesIcon className="size-4" />
        </MessageAvatar>
        <MessageContent>
          <Bubble variant="ghost">
            <BubbleContent>
              Here is a small hook that waits until typing pauses:
            </BubbleContent>
          </Bubble>
          <StreamingCode
            code={lines.slice(0, count).join("\n")}
            language="typescript"
            streaming={streaming}
            visibleLines={8}
          >
            <StreamingCodeHeader>
              <StreamingCodeTitle>hooks/use-debounce.ts</StreamingCodeTitle>
              <CodeBlockLanguage className="hidden sm:inline-flex" />
              <StreamingCodeStatus />
              <CodeBlockCopyButton className="rounded-full" />
            </StreamingCodeHeader>
          </StreamingCode>
          {streaming ? null : (
            <div className="animate-in fade-in-0 flex items-center gap-2 motion-reduce:animate-none">
              <Bubble variant="ghost" className="flex-1">
                <BubbleContent>
                  Pass the query through it and fetch with the debounced value.
                </BubbleContent>
              </Bubble>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Replay"
                onClick={() => setCount(1)}
              >
                <RotateCcwIcon />
              </Button>
            </div>
          )}
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}
