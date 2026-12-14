"use client";

import { CheckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperNext,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  {
    step: 1,
    title: "Install the CLI",
    description: "One command, any platform",
    body: "Run the installer from your terminal. It adds the CLI to your path.",
    command: "npm i -g acme-cli",
  },
  {
    step: 2,
    title: "Link your project",
    description: "Connect a local folder",
    body: "Run the link command inside your project folder and choose a team.",
    command: "acme link",
  },
  {
    step: 3,
    title: "Ship it",
    description: "Deploy to a preview URL",
    body: "Every deploy gets its own URL. Promote it when you are happy.",
    command: "acme deploy",
  },
];

export default function StepperDemo() {
  return (
    <Stepper
      defaultValue={1}
      orientation="vertical"
      indicators={{ completed: <CheckIcon className="size-3.5" /> }}
      className="w-full max-w-sm"
    >
      <StepperNav aria-label="Getting started">
        {steps.map((item) => (
          <StepperItem
            key={item.step}
            step={item.step}
            className="relative items-stretch gap-3 not-last:pb-6 group-data-[orientation=vertical]/stepper-nav:flex-row"
          >
            {item.step < steps.length && (
              <StepperSeparator className="absolute top-8 bottom-1 left-3 m-0 -translate-x-1/2 group-data-[orientation=vertical]/stepper-nav:h-auto group-data-[state=completed]/step:bg-primary" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <StepperTrigger className="items-start gap-3 rounded-md text-start">
                <StepperIndicator>{item.step}</StepperIndicator>
                <span className="flex flex-col gap-1 pt-1">
                  <StepperTitle>{item.title}</StepperTitle>
                  <StepperDescription className="text-xs">
                    {item.description}
                  </StepperDescription>
                </span>
              </StepperTrigger>
              <StepperContent
                value={item.step}
                className="ms-9 flex flex-col gap-3 text-sm text-muted-foreground"
              >
                <p>{item.body}</p>
                <Badge variant="secondary" className="w-fit font-mono">
                  {item.command}
                </Badge>
                <div className="flex gap-2">
                  {item.step < steps.length && <StepperNext size="sm" />}
                  {item.step > 1 && (
                    <StepperPrevious size="sm" variant="ghost" />
                  )}
                </div>
              </StepperContent>
            </div>
          </StepperItem>
        ))}
      </StepperNav>
    </Stepper>
  );
}
