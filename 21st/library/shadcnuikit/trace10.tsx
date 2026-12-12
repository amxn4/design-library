import { KeyRoundIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const variables = [
  { name: "DATABASE_URL", state: "Set" },
  { name: "STRIPE_SECRET_KEY", state: "Set" },
  { name: "RESEND_API_KEY", state: "Missing" },
];

export default function TracePopoverDemo() {
  return (
    <Trace className="max-w-sm">
      <Popover>
        <PopoverTrigger>
          <TraceLine>
            <TraceIcon>
              <KeyRoundIcon />
            </TraceIcon>
            <TraceTitle>Checked {variables.length} environment variables</TraceTitle>
            <TraceDescription className="ms-auto">1 missing</TraceDescription>
          </TraceLine>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72">
          <PopoverHeader>
            <PopoverTitle>Environment variables</PopoverTitle>
            <PopoverDescription>Read from .env.local in the project root.</PopoverDescription>
          </PopoverHeader>
          <ul className="mt-3 flex flex-col gap-2">
            {variables.map((variable) => (
              <li key={variable.name} className="flex items-center justify-between gap-2 text-sm">
                <code className="font-mono text-xs">{variable.name}</code>
                <Badge variant={variable.state === "Missing" ? "destructive" : "secondary"}>
                  {variable.state}
                </Badge>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </Trace>
  );
}
