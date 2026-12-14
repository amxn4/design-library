import { FilePenIcon, SearchIcon, TerminalIcon } from "lucide-react";

import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

export default function TraceDescriptionDemo() {
  return (
    <Trace className="max-w-sm">
      <TraceLine>
        <TraceIcon>
          <FilePenIcon />
        </TraceIcon>
        <TraceTitle>Edited components/billing/invoice-summary-card.tsx</TraceTitle>
        <TraceDescription className="font-mono">
          <span className="text-success">+36</span> <span className="text-destructive">-9</span>
        </TraceDescription>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Ran bun test billing</TraceTitle>
        <TraceDescription>11s</TraceDescription>
      </TraceLine>
      <TraceLine>
        <TraceIcon>
          <SearchIcon />
        </TraceIcon>
        <TraceTitle>Searched for formatCurrency</TraceTitle>
        <TraceDescription>12 results</TraceDescription>
      </TraceLine>
    </Trace>
  );
}
