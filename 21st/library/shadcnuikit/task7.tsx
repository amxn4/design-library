"use client";

import * as React from "react";
import { FilePlusIcon, FileTextIcon, RotateCcwIcon, SearchIcon, SparklesIcon } from "lucide-react";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageAvatar, MessageContent, MessageGroup } from "@/components/ui/message";
import { Spinner } from "@/components/ui/spinner";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const steps = [
  { id: "search", icon: SearchIcon, running: "Searching for generateStaticParams", done: "Searched for generateStaticParams" },
  { id: "read", icon: FileTextIcon, running: "Reading app/docs/[slug]/page.tsx", done: "Read app/docs/[slug]/page.tsx" },
  { id: "create", icon: FilePlusIcon, running: "Creating app/sitemap.ts", done: "Created app/sitemap.ts" },
];

const STEP_MS = 1100;
const COLLAPSE_MS = 600;

export default function TaskChatDemo() {
  const [count, setCount] = React.useState(1);
  const [open, setOpen] = React.useState(true);
  const finished = count > steps.length;

  React.useEffect(() => {
    if (finished) {
      const timer = window.setTimeout(() => setOpen(false), COLLAPSE_MS);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setCount((value) => value + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [count, finished]);

  const replay = () => {
    setCount(1);
    setOpen(true);
  };

  return (
    <MessageGroup className="w-full max-w-xl gap-4">
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent>Can you add a sitemap so search engines find every docs page?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar className="bg-primary text-primary-foreground size-8 self-start">
          <SparklesIcon className="size-4" />
        </MessageAvatar>
        <MessageContent>
          <Trace aria-busy={!finished}>
            <TraceCollapsible open={open} onOpenChange={setOpen}>
              <TraceCollapsibleTrigger>
                <TraceLine status={finished ? undefined : "running"}>
                  <TraceTitle>{finished ? "Added a sitemap for the docs" : "Adding a sitemap for the docs"}</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                {steps.slice(0, count).map((step, index) => {
                  const running = !finished && index === count - 1;
                  return (
                    <TraceLine
                      key={step.id}
                      status={running ? "running" : undefined}
                      className="animate-in fade-in-0 motion-reduce:animate-none"
                    >
                      <TraceIcon>{running ? <Spinner className="motion-reduce:animate-none" /> : <step.icon />}</TraceIcon>
                      <TraceTitle>{running ? step.running : step.done}</TraceTitle>
                    </TraceLine>
                  );
                })}
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          {finished && (
            <div className="animate-in fade-in-0 flex items-start gap-2 motion-reduce:animate-none">
              <Bubble variant="ghost" className="flex-1">
                <BubbleContent>
                  app/sitemap.ts now lists every docs page with its last edit date, and Next.js serves it at
                  /sitemap.xml.
                </BubbleContent>
              </Bubble>
              <Button variant="ghost" size="icon-sm" aria-label="Replay" onClick={replay}>
                <RotateCcwIcon />
              </Button>
            </div>
          )}
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}
