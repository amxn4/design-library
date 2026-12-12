"use client";

import { CheckIcon } from "lucide-react";

import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Request", description: "Submitted by Maya", body: "Maya asked for a new laptop on Monday." },
  { step: 2, title: "Approval", description: "Waiting on finance", body: "Finance reviews requests within two business days." },
  { step: 3, title: "Purchase", description: "Order with vendor", body: "IT places the order once the budget is approved." },
  { step: 4, title: "Handover", description: "Ready to collect", body: "Pick up the device from the IT desk." },
];

export default function StepperDemo() {
  return (
    <div className="@container w-full max-w-xl">
      <Stepper
        defaultValue={2}
        indicators={{ completed: <CheckIcon className="size-3.5" /> }}
        className="flex flex-col gap-6"
      >
        <StepperNav aria-label="Equipment request" className="flex-col @lg:flex-row">
          {steps.map((item) => (
            <StepperItem
              key={item.step}
              step={item.step}
              className="relative flex-col items-start not-last:pb-6 @lg:items-center @lg:not-last:pb-0"
            >
              <StepperTrigger className="items-start gap-3 rounded-md text-start @lg:flex-col @lg:items-center @lg:gap-2 @lg:text-center">
                <StepperIndicator>{item.step}</StepperIndicator>
                <span className="flex flex-col gap-1 @lg:items-center">
                  <StepperTitle>{item.title}</StepperTitle>
                  <StepperDescription className="text-xs">
                    {item.description}
                  </StepperDescription>
                </span>
              </StepperTrigger>
              {item.step < steps.length && (
                <StepperSeparator className="absolute top-7 bottom-0.5 left-3 m-0 w-0.5 -translate-x-1/2 group-data-[orientation=horizontal]/stepper-nav:h-auto group-data-[state=completed]/step:bg-primary @lg:top-3 @lg:bottom-auto @lg:left-[calc(50%+1.25rem)] @lg:h-0.5 @lg:w-[calc(100%-2.5rem)] @lg:translate-x-0 @lg:group-data-[orientation=horizontal]/stepper-nav:h-0.5" />
              )}
            </StepperItem>
          ))}
        </StepperNav>

        <StepperPanel className="rounded-lg border p-4 text-sm text-muted-foreground">
          {steps.map((item) => (
            <StepperContent key={item.step} value={item.step}>
              {item.body}
            </StepperContent>
          ))}
        </StepperPanel>
      </Stepper>
    </div>
  );
}
