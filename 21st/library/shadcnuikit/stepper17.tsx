"use client";

import { useState } from "react";

import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperNext,
  StepperPrevious,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Name your workspace", hint: "Pick something your team will recognize." },
  { step: 2, title: "Choose a region", hint: "Data stays in the region you select." },
  { step: 3, title: "Invite teammates", hint: "Add people now or skip and do it later." },
  { step: 4, title: "Connect a source", hint: "Sync issues from your existing tracker." },
  { step: 5, title: "Pick a theme", hint: "Light, dark or match your system." },
];

export default function StepperDemo() {
  const [step, setStep] = useState(1);
  const current = steps[step - 1];

  return (
    <Stepper
      value={step}
      onValueChange={setStep}
      className="flex w-full max-w-sm flex-col items-center gap-6"
    >
      <StepperNav aria-label="Workspace setup" className="w-auto gap-2">
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} className="not-last:flex-none">
            <StepperTrigger aria-label={item.title} className="p-1">
              <StepperIndicator className="size-2 bg-muted-foreground/30 transition-all data-[state=active]:w-6 data-[state=completed]:bg-primary/60">
                <span className="sr-only">{item.step}</span>
              </StepperIndicator>
            </StepperTrigger>
          </StepperItem>
        ))}
      </StepperNav>

      <div className="flex flex-col items-center gap-1.5 text-center">
        <span className="text-xs text-muted-foreground">
          Step {step} of {steps.length}
        </span>
        <h3 className="font-medium">{current.title}</h3>
        <p className="text-sm text-muted-foreground">{current.hint}</p>
      </div>

      <div className="flex w-full items-center justify-between gap-2">
        <StepperPrevious variant="ghost" size="sm" />
        <StepperNext variant="outline" size="sm" />
      </div>
    </Stepper>
  );
}
