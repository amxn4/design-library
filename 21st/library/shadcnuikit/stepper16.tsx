"use client";

import { useEffect, useState } from "react";
import { CheckIcon, RotateCwIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const stages = [
  { step: 1, title: "Build", detail: "Compiled in 42s" },
  { step: 2, title: "Test", detail: "128 checks" },
  { step: 3, title: "Deploy", detail: "Production" },
];

type Status = "failed" | "running" | "done";

export default function StepperDemo() {
  const [current, setCurrent] = useState(2);
  const [status, setStatus] = useState<Status>("failed");

  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => {
      if (current < stages.length) {
        setCurrent((value) => value + 1);
      } else {
        setStatus("done");
      }
    }, 1400);
    return () => clearTimeout(timer);
  }, [status, current]);

  const finished = status === "done";

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Stepper
        value={finished ? stages.length + 1 : current}
        indicators={{
          completed: <CheckIcon className="size-4" />,
          loading: <Spinner className="size-4" />,
          invalid: <XIcon className="size-4" />,
        }}
      >
        <StepperNav aria-label="Deployment pipeline">
          {stages.map((stage) => {
            const failed = status === "failed" && stage.step === current;
            return (
              <StepperItem
                key={stage.step}
                step={stage.step}
                invalid={failed}
                loading={status === "running"}
                className="relative flex-1 items-start"
              >
                <StepperTrigger className="flex grow flex-col gap-2 rounded-md">
                  <StepperIndicator className="size-8">
                    {stage.step}
                  </StepperIndicator>
                  <span className="flex flex-col items-center gap-1 text-center">
                    <StepperTitle className="group-data-[state=inactive]/step:text-muted-foreground group-data-invalid/step:text-destructive">
                      {stage.title}
                    </StepperTitle>
                    <StepperDescription className="text-xs">
                      {failed
                        ? "3 checks failed"
                        : stage.step === current && status === "running"
                          ? "Running"
                          : stage.detail}
                    </StepperDescription>
                  </span>
                </StepperTrigger>
                {stage.step < stages.length && (
                  <StepperSeparator className="absolute top-4 left-[calc(50%+1.5rem)] m-0 group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-3rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none group-data-[state=completed]/step:bg-primary" />
                )}
              </StepperItem>
            );
          })}
        </StepperNav>
      </Stepper>

      <div className="flex items-center justify-between gap-4 rounded-lg border p-3 text-sm">
        <p className="text-muted-foreground">
          {status === "failed" && "The test stage failed. Fix the checks or try again."}
          {status === "running" && "Pipeline is running."}
          {finished && "Deployed to production."}
        </p>
        <Button
          size="sm"
          variant="outline"
          disabled={status === "running"}
          onClick={() => {
            if (finished) {
              setCurrent(2);
              setStatus("failed");
            } else {
              setStatus("running");
            }
          }}
        >
          <RotateCwIcon />
          {finished ? "Reset" : "Retry"}
        </Button>
      </div>
    </div>
  );
}
