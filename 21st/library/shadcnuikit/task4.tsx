"use client";

import * as React from "react";
import { CircleXIcon, FileTextIcon, RotateCcwIcon, TerminalIcon } from "lucide-react";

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

type Attempt = "failed" | "retrying" | "passed";

const RETRY_MS = 1600;

export default function TaskErrorDemo() {
  const [attempt, setAttempt] = React.useState<Attempt>("failed");

  React.useEffect(() => {
    if (attempt !== "retrying") return;
    const timer = window.setTimeout(() => setAttempt("passed"), RETRY_MS);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  const failed = attempt === "failed";
  const retrying = attempt === "retrying";
  const title = failed
    ? "Could not install the dependencies"
    : retrying
      ? "Installing the dependencies"
      : "Installed the dependencies";

  return (
    <Trace className="max-w-sm" aria-busy={retrying}>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status={failed ? "error" : retrying ? "running" : undefined}>
            <TraceTitle>{title}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <TraceLine>
            <TraceIcon>
              <FileTextIcon />
            </TraceIcon>
            <TraceTitle>Read package.json</TraceTitle>
          </TraceLine>
          <TraceLine>
            <TraceIcon>
              <FileTextIcon />
            </TraceIcon>
            <TraceTitle>Read bun.lock</TraceTitle>
          </TraceLine>
          <TraceLine status={failed ? "error" : retrying ? "running" : undefined}>
            <TraceIcon>
              {failed ? (
                <CircleXIcon />
              ) : retrying ? (
                <Spinner className="motion-reduce:animate-none" />
              ) : (
                <TerminalIcon />
              )}
            </TraceIcon>
            <TraceTitle>
              {failed ? "Failed to run bun install" : retrying ? "Running bun install" : "Ran bun install"}
            </TraceTitle>
            {attempt === "passed" && <TraceDescription className="ms-auto">3.2s</TraceDescription>}
          </TraceLine>
          <div className="flex flex-col items-start gap-2 ps-6">
            {failed && (
              <p className="text-muted-foreground font-mono text-xs leading-5">
                error: GET registry.npmjs.org/zod failed with ETIMEDOUT
              </p>
            )}
            <Button
              variant="outline"
              size="sm"
              aria-disabled={retrying}
              onClick={() => {
                if (retrying) return;
                setAttempt(failed ? "retrying" : "failed");
              }}
              className="aria-disabled:opacity-60"
            >
              {retrying ? <Spinner className="motion-reduce:animate-none" /> : <RotateCcwIcon />}
              {failed ? "Retry" : retrying ? "Retrying" : "Replay"}
            </Button>
          </div>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
