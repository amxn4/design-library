"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Circle, Play, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Status = "pending" | "running" | "success" | "failed";

const pipeline = [
  { name: "Install dependencies", duration: 1400, log: "added 412 packages in 1.4s" },
  { name: "Build", duration: 2200, log: "Compiled 38 routes in 2.2s" },
  { name: "Run tests", duration: 1800, log: "126 passed, 0 failed", failLog: "2 failed: checkout.spec.ts" },
  { name: "Deploy to production", duration: 1600, log: "Live at acme.app in 1.6s" },
];

const FAILING_STEP = 2;

export default function StepperDemo() {
  const [statuses, setStatuses] = useState<Status[]>(() => pipeline.map(() => "pending"));
  const [failTests, setFailTests] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const running = statuses.includes("running");
  const failedAt = statuses.indexOf("failed");
  const allDone = statuses.every((status) => status === "success");

  // A retry passes, like re-running a flaky test.
  const runFrom = (start: number, isRetry = false) => {
    const runStep = (index: number) => {
      if (index >= pipeline.length) return;
      setStatuses((current) => current.map((status, i) => (i === index ? "running" : status)));
      timer.current = setTimeout(() => {
        const fails = failTests && !isRetry && index === FAILING_STEP;
        setStatuses((current) => current.map((status, i) => (i === index ? (fails ? "failed" : "success") : status)));
        if (!fails) runStep(index + 1);
      }, pipeline[index].duration);
    };
    setStatuses((current) => current.map((status, i) => (i >= start ? "pending" : status)));
    runStep(start);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-background p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">Deploy main</p>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {running
              ? "Pipeline running"
              : failedAt !== -1
                ? `Failed at ${pipeline[failedAt].name.toLowerCase()}`
                : allDone
                  ? "Deployed successfully"
                  : "Ready to run"}
          </p>
        </div>
        {failedAt !== -1 ? (
          <Button size="sm" variant="outline" onClick={() => runFrom(failedAt, true)}>
            <RotateCcw />
            Retry step
          </Button>
        ) : (
          <Button size="sm" disabled={running} onClick={() => runFrom(0)}>
            <Play />
            {allDone ? "Run again" : "Run pipeline"}
          </Button>
        )}
      </div>

      <ol className="flex flex-col">
        {pipeline.map((step, index) => {
          const status = statuses[index];
          const isLast = index === pipeline.length - 1;
          return (
            <li key={step.name} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border",
                    status === "success" && "border-teal-400 bg-teal-400 text-gray-950",
                    status === "failed" && "border-orange-400 bg-orange-400 text-gray-950",
                    status === "running" && "border-blue-500 text-blue-500",
                    status === "pending" && "border-border text-muted-foreground",
                  )}
                >
                  {status === "success" && <Check className="size-3.5" />}
                  {status === "failed" && <X className="size-3.5" />}
                  {status === "running" && <Spinner className="size-3.5" aria-label={`${step.name} running`} />}
                  {status === "pending" && <Circle className="size-2 fill-current" />}
                </span>
                {!isLast && (
                  <span className={cn("my-1 w-px flex-1", status === "success" ? "bg-teal-400" : "bg-border")} />
                )}
              </div>
              <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", !isLast && "pb-4")}>
                <p className={cn("text-sm", status === "pending" ? "text-muted-foreground" : "font-medium text-foreground")}>
                  {step.name}
                </p>
                {(status === "success" || status === "failed") && (
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {status === "failed" ? step.failLog : step.log}
                  </p>
                )}
                {status === "running" && <p className="text-xs text-blue-500">Running...</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <Label className="justify-between border-t border-border pt-4 font-normal text-muted-foreground">
        Simulate failing tests
        <Switch checked={failTests} onCheckedChange={setFailTests} disabled={running} />
      </Label>
    </div>
  );
}
