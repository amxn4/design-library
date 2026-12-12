import { FileTextIcon, SearchIcon, TerminalIcon } from "lucide-react";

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

const matches = [
  { file: "middleware.ts", line: 14, text: "const session = await getSession(request)" },
  { file: "app/dashboard/layout.tsx", line: 9, text: "const session = await getSession()" },
  { file: "lib/auth/session.ts", line: 31, text: "export async function getSession(" },
];

export default function TaskDetailsDemo() {
  return (
    <Trace className="max-w-md">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Traced why sessions expire early</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <TraceCollapsible defaultOpen>
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon>
                  <SearchIcon />
                </TraceIcon>
                <TraceTitle>Searched for getSession</TraceTitle>
                <TraceDescription className="ms-auto">{matches.length} matches</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <ul className="flex flex-col gap-1.5">
                {matches.map((match) => (
                  <li key={match.file} className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-foreground/80 truncate font-mono text-xs">
                      {match.file}:{match.line}
                    </span>
                    <span className="truncate font-mono text-xs">{match.text}</span>
                  </li>
                ))}
              </ul>
            </TraceCollapsibleContent>
          </TraceCollapsible>
          <TraceLine>
            <TraceIcon>
              <FileTextIcon />
            </TraceIcon>
            <TraceTitle>Read lib/auth/session.ts</TraceTitle>
          </TraceLine>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon>
                  <TerminalIcon />
                </TraceIcon>
                <TraceTitle>Ran bun test session</TraceTitle>
                <TraceDescription className="text-destructive ms-auto">1 failed</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <pre className="bg-muted text-foreground/80 overflow-x-auto rounded-md px-3 py-2 font-mono text-xs leading-5">
                {"✓ creates a session cookie\n✗ refreshes before maxAge\n  expected 604800 to be 2592000"}
              </pre>
            </TraceCollapsibleContent>
          </TraceCollapsible>
          <p className="text-foreground/90 py-1 leading-6">
            The cookie maxAge is set in seconds but the refresh check reads it as days, so sessions end after one
            week instead of thirty days.
          </p>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
