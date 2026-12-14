"use client";

import * as React from "react";
import {
  BrainIcon,
  CircleXIcon,
  FilePenIcon,
  FileTextIcon,
  RotateCcwIcon,
  SearchIcon,
  SquareIcon,
  TerminalIcon,
} from "lucide-react";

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
} from "@/components/ui/trace";

type Step = {
  id: string;
  icon: typeof SearchIcon;
  running: string;
  done: string;
  description?: React.ReactNode;
  failed?: boolean;
  duration: number;
  detail?: { kind: "text" | "code"; value: string };
};

const steps: Step[] = [
  {
    id: "think",
    icon: BrainIcon,
    running: "Thinking",
    done: "Thought for 4s",
    duration: 1600,
    detail: {
      kind: "text",
      value:
        "The annual plan total looks wrong only for teams with seats added mid cycle. I should find where totals are computed and run the billing tests.",
    },
  },
  {
    id: "search",
    icon: SearchIcon,
    running: "Searching for calculateInvoiceTotal",
    done: "Searched for calculateInvoiceTotal",
    description: "6 results",
    duration: 900,
  },
  {
    id: "read",
    icon: FileTextIcon,
    running: "Reading lib/billing/totals.ts",
    done: "Read lib/billing/totals.ts",
    duration: 700,
  },
  {
    id: "test-1",
    icon: TerminalIcon,
    running: "Running bun test billing",
    done: "Failed to run bun test billing",
    failed: true,
    duration: 1400,
    detail: {
      kind: "code",
      value: "$ bun test billing\n✗ prorates seats added mid cycle\n  expected 1180 to be 1240\n11 pass, 1 fail",
    },
  },
  {
    id: "edit",
    icon: FilePenIcon,
    running: "Editing lib/billing/totals.ts",
    done: "Edited lib/billing/totals.ts",
    description: (
      <span className="font-mono">
        <span className="text-success">+4</span> <span className="text-destructive">-1</span>
      </span>
    ),
    duration: 1000,
  },
  {
    id: "test-2",
    icon: TerminalIcon,
    running: "Running bun test billing",
    done: "Ran bun test billing",
    description: "12 pass",
    duration: 1300,
    detail: { kind: "code", value: "$ bun test billing\n12 pass, 0 fail" },
  },
];

export default function TraceAgentRunDemo() {
  const [step, setStep] = React.useState(0);
  const [stopped, setStopped] = React.useState(false);
  const [openSteps, setOpenSteps] = React.useState<Record<string, boolean>>({});

  const finished = step >= steps.length;
  const running = !finished && !stopped;

  React.useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep((value) => value + 1), steps[step].duration);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  const restart = () => {
    setOpenSteps({});
    setStopped(false);
    setStep(0);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="bg-muted ms-auto max-w-[80%] rounded-2xl px-4 py-2 text-sm">
        Why is the annual invoice total off for some teams?
      </div>
      <Trace aria-busy={running}>
        {steps.slice(0, step + 1).map((item, index) => {
          const isRunning = running && index === step;
          const isStopped = stopped && index === step;
          const status = isRunning ? "running" : item.failed || isStopped ? "error" : undefined;
          const title = isRunning
            ? item.running
            : isStopped
              ? `Stopped ${item.running.charAt(0).toLowerCase()}${item.running.slice(1)}`
              : item.done;
          const line = (
            <TraceLine status={status}>
              <TraceIcon>
                {isRunning ? <Spinner /> : isStopped ? <SquareIcon /> : item.failed ? <CircleXIcon /> : <item.icon />}
              </TraceIcon>
              <TraceTitle>{title}</TraceTitle>
              {!isRunning && !isStopped && item.description && <TraceDescription>{item.description}</TraceDescription>}
            </TraceLine>
          );

          if (!item.detail) return <React.Fragment key={item.id}>{line}</React.Fragment>;

          return (
            <TraceCollapsible
              key={item.id}
              open={openSteps[item.id] ?? isRunning}
              onOpenChange={(open) => setOpenSteps((current) => ({ ...current, [item.id]: open }))}
            >
              <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                {item.detail.kind === "code" ? (
                  <CodeBlock code={item.detail.value} language="bash" className="text-foreground" />
                ) : (
                  <p>{item.detail.value}</p>
                )}
              </TraceCollapsibleContent>
            </TraceCollapsible>
          );
        })}
      </Trace>
      {finished && (
        <p className="text-sm leading-6">
          Seats added mid cycle were billed for the full year. The total now prorates them by the days left in
          the cycle, and all 12 billing tests pass.
        </p>
      )}
      {stopped && <p className="text-muted-foreground text-sm">Stopped by you.</p>}
      <div className="flex gap-2">
        {running ? (
          <Button variant="outline" size="sm" onClick={() => setStopped(true)}>
            <SquareIcon />
            Stop
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={restart}>
            <RotateCcwIcon />
            Run again
          </Button>
        )}
      </div>
    </div>
  );
}
