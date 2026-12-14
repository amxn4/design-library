import { FileTextIcon, SearchIcon } from "lucide-react";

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

const steps = [
  { id: "search", icon: SearchIcon, title: "Searched for billingInterval", description: "4 results" },
  { id: "read-page", icon: FileTextIcon, title: "Read app/settings/billing/page.tsx" },
  { id: "read-plans", icon: FileTextIcon, title: "Read lib/billing/plans.ts" },
];

export default function TaskBasicDemo() {
  return (
    <Trace className="max-w-sm">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Found the billing settings</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          {steps.map((step) => (
            <TraceLine key={step.id}>
              <TraceIcon>
                <step.icon />
              </TraceIcon>
              <TraceTitle>{step.title}</TraceTitle>
              {step.description && <TraceDescription className="ms-auto">{step.description}</TraceDescription>}
            </TraceLine>
          ))}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
