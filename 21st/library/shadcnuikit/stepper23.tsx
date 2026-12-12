"use client";

import { useState } from "react";
import {
  CheckIcon,
  DatabaseBackupIcon,
  GitBranchIcon,
  RocketIcon,
  ServerCogIcon,
} from "lucide-react";

import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Snapshot", description: "Back up data", icon: DatabaseBackupIcon, body: "Take a snapshot of the primary database before anything changes." },
  { step: 2, title: "Branch", description: "Pick a release", icon: GitBranchIcon, body: "Choose the release you want to roll back to." },
  { step: 3, title: "Configure", description: "Review settings", icon: ServerCogIcon, body: "Check environment variables and feature flags for that release." },
  { step: 4, title: "Roll back", description: "Go live", icon: RocketIcon, body: "Switch traffic to the selected release and watch the metrics." },
];

export default function StepperDemo() {
  const [step, setStep] = useState(2);

  return (
    <Stepper
      linear
      value={step}
      onValueChange={setStep}
      className="flex w-full max-w-xl flex-col gap-4"
    >
      <StepperNav aria-label="Rollback" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} className="items-stretch">
            <StepperTrigger className="relative w-full flex-col items-start gap-3 rounded-lg border p-3 text-start transition-colors not-aria-disabled:hover:bg-muted/50 aria-[current=step]:border-primary aria-[current=step]:ring-1 aria-[current=step]:ring-primary">
              <StepperIndicator className="size-8 rounded-md bg-muted text-foreground data-[state=active]:bg-primary data-[state=completed]:bg-muted data-[state=completed]:text-foreground">
                <item.icon className="size-4" />
              </StepperIndicator>
              <span className="flex flex-col gap-1">
                <StepperTitle>{item.title}</StepperTitle>
                <StepperDescription className="text-xs">
                  {item.description}
                </StepperDescription>
              </span>
              <span className="absolute top-2 right-2 hidden size-4 items-center justify-center rounded-full bg-primary text-primary-foreground group-data-[state=completed]/step:flex">
                <CheckIcon className="size-2.5" />
              </span>
            </StepperTrigger>
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
        {steps.map((item) => (
          <StepperContent key={item.step} value={item.step}>
            {item.body}
          </StepperContent>
        ))}
      </StepperPanel>

      <div className="flex justify-between gap-2">
        <StepperPrevious size="sm" />
        <StepperNext size="sm" />
      </div>
    </Stepper>
  );
}
