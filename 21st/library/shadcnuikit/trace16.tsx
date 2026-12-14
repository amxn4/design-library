"use client";

import * as React from "react";
import { CircleCheckIcon, CircleDashedIcon, CircleXIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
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
  type TraceStatus,
} from "@/components/ui/trace";

type JobState = "passed" | "failed" | "running" | "queued";

type Job = { id: string; name: string; duration: string; log: string; failedLog?: string };

const jobs: Job[] = [
  { id: "lint", name: "lint", duration: "18s", log: "$ eslint .\n0 problems" },
  { id: "typecheck", name: "typecheck", duration: "41s", log: "$ tsc --noEmit\nDone in 39.6s" },
  {
    id: "test",
    name: "test",
    duration: "1m 12s",
    log: "$ vitest run\nTests: 64 passed",
    failedLog: "$ vitest run\nFAIL totals.test.ts\n  annual discount: expected 1080 to be 1200\nTests: 1 failed, 63 passed",
  },
  { id: "build", name: "build", duration: "2m 03s", log: "$ next build\nCompiled successfully" },
  { id: "deploy", name: "deploy", duration: "34s", log: "$ vercel deploy --prebuilt\nReady in 31s" },
];

const firstRun: Record<string, JobState> = {
  lint: "passed",
  typecheck: "passed",
  test: "failed",
  build: "queued",
  deploy: "queued",
};

const lineStatus: Record<JobState, TraceStatus | undefined> = {
  passed: undefined,
  failed: "error",
  running: "running",
  queued: "pending",
};

function jobTitle(job: Job, state: JobState) {
  if (state === "failed") return `Failed ${job.name}`;
  if (state === "running") return `Running ${job.name}`;
  if (state === "queued") return `Waiting to run ${job.name}`;
  return `Passed ${job.name}`;
}

function JobIcon({ state }: { state: JobState }) {
  if (state === "passed") return <CircleCheckIcon className="text-success" />;
  if (state === "failed") return <CircleXIcon />;
  if (state === "running") return <Spinner />;
  return <CircleDashedIcon />;
}

export default function TraceCiPipelineDemo() {
  const [states, setStates] = React.useState(firstRun);
  const [rerun, setRerun] = React.useState(false);

  React.useEffect(() => {
    if (!rerun) return;
    const running = jobs.find((job) => states[job.id] === "running");
    const next = jobs.find((job) => states[job.id] === "queued");
    const timer = window.setTimeout(() => {
      setStates((current) => {
        const updated = { ...current };
        if (running) updated[running.id] = "passed";
        else if (next) updated[next.id] = "running";
        return updated;
      });
      if (!running && !next) setRerun(false);
    }, running ? 1400 : 200);
    return () => window.clearTimeout(timer);
  }, [rerun, states]);

  const failed = jobs.filter((job) => states[job.id] === "failed").length;
  const passed = jobs.filter((job) => states[job.id] === "passed").length;

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <p className="text-sm font-medium">CI on main</p>
          <p className="text-muted-foreground text-xs">
            {passed} of {jobs.length} jobs passed{failed ? `, ${failed} failed` : ""}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={rerun || failed === 0}
          onClick={() => {
            setStates({ ...firstRun, test: "queued" });
            setRerun(true);
          }}
        >
          <RotateCwIcon />
          Re-run failed
        </Button>
      </div>
      <Trace>
        {jobs.map((job) => {
          const state = states[job.id];
          return (
            <TraceCollapsible key={job.id} defaultOpen={state === "failed"} disabled={state === "queued"}>
              <TraceCollapsibleTrigger>
                <TraceLine status={lineStatus[state]}>
                  <TraceIcon>
                    <JobIcon state={state} />
                  </TraceIcon>
                  <TraceTitle>{jobTitle(job, state)}</TraceTitle>
                  {state !== "queued" && state !== "running" && (
                    <TraceDescription className="ms-auto">{job.duration}</TraceDescription>
                  )}
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock code={state === "failed" && job.failedLog ? job.failedLog : job.log} language="text" className="text-foreground" />
              </TraceCollapsibleContent>
            </TraceCollapsible>
          );
        })}
      </Trace>
    </div>
  );
}
