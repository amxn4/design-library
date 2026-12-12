"use client";

import { CheckIcon, ChevronRightIcon } from "lucide-react";

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Cart", body: "3 items, $148.00" },
  { step: 2, title: "Address", body: "Deliver to 21 Harbor Street, Portland" },
  { step: 3, title: "Shipping", body: "Standard delivery, 3 to 5 days" },
  { step: 4, title: "Payment", body: "Pay with a saved card or a new one" },
];

export default function StepperDemo() {
  return (
    <Stepper
      defaultValue={3}
      indicators={{ completed: <CheckIcon className="size-3" /> }}
      className="flex w-full max-w-lg flex-col gap-6"
    >
      <StepperNav
        aria-label="Checkout"
        className="w-fit gap-1 self-center rounded-full border p-1"
      >
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} className="not-last:flex-none">
            <StepperTrigger className="gap-1.5 px-2.5 py-1 aria-[current=step]:bg-muted">
              <StepperIndicator className="size-4 text-[10px]">{item.step}</StepperIndicator>
              <StepperTitle className="text-xs group-data-[state=inactive]/step:text-muted-foreground max-sm:not-group-data-[state=active]/step:hidden">
                {item.title}
              </StepperTitle>
            </StepperTrigger>
            {item.step < steps.length && (
              <StepperSeparator className="m-0 flex items-center bg-transparent text-muted-foreground group-data-[orientation=horizontal]/stepper-nav:h-auto group-data-[orientation=horizontal]/stepper-nav:flex-none">
                <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
              </StepperSeparator>
            )}
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel className="text-center text-sm text-muted-foreground">
        {steps.map((item) => (
          <StepperContent key={item.step} value={item.step}>
            {item.body}
          </StepperContent>
        ))}
      </StepperPanel>
    </Stepper>
  );
}
