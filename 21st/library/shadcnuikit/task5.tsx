"use client";

import * as React from "react";
import { FilePenIcon, FileTextIcon, RotateCcwIcon, SearchIcon, TerminalIcon } from "lucide-react";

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

type Step = { id: string; icon: typeof SearchIcon; running: string; done: string };
type Task = { id: string; running: string; done: string; steps: Step[] };

const tasks: Task[] = [
  {
    id: "explore",
    running: "Finding the signup flow",
    done: "Found the signup flow",
    steps: [
      { id: "search", icon: SearchIcon, running: "Searching for createAccount", done: "Searched for createAccount" },
      { id: "read", icon: FileTextIcon, running: "Reading app/(auth)/signup/actions.ts", done: "Read app/(auth)/signup/actions.ts" },
    ],
  },
  {
    id: "edit",
    running: "Adding the email check",
    done: "Added the email check",
    steps: [
      { id: "edit-actions", icon: FilePenIcon, running: "Editing app/(auth)/signup/actions.ts", done: "Edited app/(auth)/signup/actions.ts" },
      { id: "edit-form", icon: FilePenIcon, running: "Editing components/signup-form.tsx", done: "Edited components/signup-form.tsx" },
    ],
  },
  {
    id: "verify",
    running: "Testing the signup flow",
    done: "Tested the signup flow",
    steps: [
      { id: "test", icon: TerminalIcon, running: "Running bun test signup", done: "Ran bun test signup" },
      { id: "lint", icon: TerminalIcon, running: "Running bun run lint", done: "Ran bun run lint" },
    ],
  },
];

const timeline = tasks.flatMap((task, taskIndex) => task.steps.map((_, stepIndex) => ({ taskIndex, stepIndex })));
const STEP_MS = 1000;

export default function TaskMultipleDemo() {
  const [tick, setTick] = React.useState(0);
  const [openTasks, setOpenTasks] = React.useState<Record<string, boolean>>({});
  const finished = tick >= timeline.length;
  const current = timeline[Math.min(tick, timeline.length - 1)];

  React.useEffect(() => {
    if (finished) return;
    const timer = window.setTimeout(() => setTick((value) => value + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [tick, finished]);

  const replay = () => {
    setOpenTasks({});
    setTick(0);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Trace aria-busy={!finished}>
        {tasks.slice(0, current.taskIndex + 1).map((task, taskIndex) => {
          const active = !finished && taskIndex === current.taskIndex;
          const visibleSteps = active ? task.steps.slice(0, current.stepIndex + 1) : task.steps;
          return (
            <TraceCollapsible
              key={task.id}
              open={openTasks[task.id] ?? active}
              onOpenChange={(open) => setOpenTasks((value) => ({ ...value, [task.id]: open }))}
            >
              <TraceCollapsibleTrigger>
                <TraceLine status={active ? "running" : undefined}>
                  <TraceTitle>{active ? task.running : task.done}</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                {visibleSteps.map((step, stepIndex) => {
                  const running = active && stepIndex === current.stepIndex;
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
          );
        })}
      </Trace>
      <Button variant="outline" size="sm" onClick={replay} disabled={!finished}>
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}
