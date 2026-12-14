"use client";

import { useState } from "react";

import { Progress } from "@/components/ui/progress";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperNav,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Plan", body: "Choose the plan that fits your team size." },
  { step: 2, title: "Seats", body: "Add the number of seats you need today." },
  { step: 3, title: "Billing", body: "Enter the billing contact for invoices." },
  { step: 4, title: "Confirm", body: "Review the total and start your subscription." },
];

export default function StepperDemo() {
  const [step, setStep] = useState(2);

  return (
    <Stepper
      value={step}
      onValueChange={setStep}
      className="flex w-full max-w-md flex-col gap-4"
    >
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{steps[step - 1].title}</span>
        <span className="text-muted-foreground tabular-nums">
          {Math.round((step / steps.length) * 100)}% complete
        </span>
      </div>
      <Progress value={(step / steps.length) * 100} aria-label="Subscription progress" />

      <StepperNav aria-label="Subscription steps" className="justify-between">
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} className="not-last:flex-none">
            <StepperTrigger className="rounded-md px-1 py-0.5">
              <StepperTitle className="text-xs font-normal text-muted-foreground group-data-[state=active]/step:font-medium group-data-[state=active]/step:text-foreground">
                {item.title}
              </StepperTitle>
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
