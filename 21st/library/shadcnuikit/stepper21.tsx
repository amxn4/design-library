"use client";

import { CheckIcon, LockIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Basics", description: "Name and language", locked: false },
  { step: 2, title: "Branding", description: "Logo and colors", locked: false },
  { step: 3, title: "Custom domain", description: "Available on Pro", locked: true },
  { step: 4, title: "Analytics", description: "Available on Pro", locked: true },
];

export default function StepperDemo() {
  return (
    <Stepper
      defaultValue={2}
      orientation="vertical"
      indicators={{ completed: <CheckIcon className="size-3.5" /> }}
      className="flex w-full max-w-lg flex-col gap-6 sm:flex-row"
    >
      <StepperNav aria-label="Site settings" className="gap-1 sm:w-52 sm:shrink-0">
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} disabled={item.locked}>
            <StepperTrigger className="w-full items-start gap-3 rounded-lg p-2 text-start not-aria-disabled:hover:bg-muted aria-[current=step]:bg-muted">
              <StepperIndicator>
                {item.locked ? <LockIcon className="size-3" /> : item.step}
              </StepperIndicator>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center justify-between gap-2">
                  <StepperTitle>{item.title}</StepperTitle>
                  {item.locked && (
                    <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                      Pro
                    </Badge>
                  )}
                </span>
                <StepperDescription className="text-xs">
                  {item.description}
                </StepperDescription>
              </span>
            </StepperTrigger>
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel className="rounded-lg border p-4 text-sm">
        <StepperContent value={1} className="flex flex-col gap-1">
          <span className="font-medium">Basics</span>
          <span className="text-muted-foreground">Set your site name and default language.</span>
        </StepperContent>
        <StepperContent value={2} className="flex flex-col gap-1">
          <span className="font-medium">Branding</span>
          <span className="text-muted-foreground">Upload a logo and pick an accent color.</span>
        </StepperContent>
      </StepperPanel>
    </Stepper>
  );
}
