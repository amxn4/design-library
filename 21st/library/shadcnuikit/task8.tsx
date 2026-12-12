"use client";

import * as React from "react";
import { DatabaseIcon, DownloadIcon, RotateCcwIcon, ScissorsIcon, SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const steps = [
  { id: "fetch", icon: DownloadIcon, running: "Fetching 128 help articles", done: "Fetched 128 help articles", ms: 1800 },
  { id: "split", icon: ScissorsIcon, running: "Splitting articles into chunks", done: "Split into 1,204 chunks", ms: 1200 },
  { id: "embed", icon: SparklesIcon, running: "Embedding 1,204 chunks", done: "Embedded 1,204 chunks", ms: 3600 },
  { id: "upload", icon: DatabaseIcon, running: "Writing to the search index", done: "Wrote to the search index", ms: 1500 },
];

const ends = steps.reduce<number[]>((list, step) => [...list, (list.at(-1) ?? 0) + step.ms], []);
const total = ends[ends.length - 1];
const TICK_MS = 100;
const COLLAPSE_MS = 700;

function seconds(ms: number) {
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function TaskElapsedDemo() {
  const [elapsed, setElapsed] = React.useState(0);
  const [open, setOpen] = React.useState(true);
  const finished = elapsed >= total;
  const current = finished ? steps.length : ends.findIndex((end) => elapsed < end);

  React.useEffect(() => {
    if (finished) {
      const timer = window.setTimeout(() => setOpen(false), COLLAPSE_MS);
      return () => window.clearTimeout(timer);
    }
    const started = performance.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.min(performance.now() - started, total));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [finished]);

  const replay = () => {
    setElapsed(0);
    setOpen(true);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Trace aria-busy={!finished}>
        <TraceCollapsible open={open} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger>
            <TraceLine status={finished ? undefined : "running"}>
              <TraceTitle>{finished ? "Reindexed the help center" : "Reindexing the help center"}</TraceTitle>
              <TraceDescription className="ms-auto">{seconds(elapsed)}</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent keepMounted>
            {steps.slice(0, current + 1).map((step, index) => {
              const running = index === current;
              const start = index === 0 ? 0 : ends[index - 1];
              return (
                <TraceLine
                  key={step.id}
                  status={running ? "running" : undefined}
                  className="animate-in fade-in-0 motion-reduce:animate-none"
                >
                  <TraceIcon>{running ? <Spinner className="motion-reduce:animate-none" /> : <step.icon />}</TraceIcon>
                  <TraceTitle>{running ? step.running : step.done}</TraceTitle>
                  <TraceDescription className="ms-auto">
                    {seconds(running ? elapsed - start : step.ms)}
                  </TraceDescription>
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
