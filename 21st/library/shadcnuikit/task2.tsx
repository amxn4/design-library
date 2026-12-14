"use client";

import * as React from "react";
import { FilePenIcon, FileTextIcon, RotateCcwIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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
  { id: "search", icon: SearchIcon, running: "Searching for ThemeProvider", done: "Searched for ThemeProvider" },
  { id: "read-layout", icon: FileTextIcon, running: "Reading app/layout.tsx", done: "Read app/layout.tsx" },
  { id: "read-css", icon: FileTextIcon, running: "Reading app/globals.css", done: "Read app/globals.css" },
  { id: "edit", icon: FilePenIcon, running: "Editing components/site-header.tsx", done: "Edited components/site-header.tsx" },
];

const STEP_MS = 1100;
const COLLAPSE_MS = 700;

export default function TaskStreamingDemo() {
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
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Trace aria-busy={!finished}>
        <TraceCollapsible open={open} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger>
            <TraceLine status={finished ? undefined : "running"}>
              <TraceTitle>{finished ? "Added a dark mode toggle" : "Adding a dark mode toggle"}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent keepMounted>
            {steps.slice(0, count).map((step, index) => {
              const running = index === count - 1 && !finished;
              return (
                <TraceLine
                  key={step.id}
                  status={running ? "running" : undefined}
                  className="animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none"
                >
                  <TraceIcon>{running ? <Spinner className="motion-reduce:animate-none" /> : <step.icon />}</TraceIcon>
                  <TraceTitle>{running ? step.running : step.done}</TraceTitle>
                </TraceLine>
              );
            })}
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
      <Button variant="outline" size="sm" onClick={replay} disabled={!finished}>
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}
