import { FileTextIcon, SearchIcon, TerminalIcon } from "lucide-react";

import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";

const steps = [
  { id: "search", icon: SearchIcon, title: "Searched for sendInvoiceReminder" },
  { id: "read", icon: FileTextIcon, title: "Read jobs/invoice-reminders.ts" },
  { id: "run", icon: TerminalIcon, title: "Ran bun run jobs:dry-run" },
];

export default function TraceGroupDemo() {
  return (
    <Trace className="max-w-sm">
      {steps.map((step) => (
        <TraceLine key={step.id}>
          <TraceIcon>
            <step.icon />
          </TraceIcon>
          <TraceTitle>{step.title}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  );
}
