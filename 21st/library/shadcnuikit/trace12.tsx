import { ArrowUpRightIcon, GlobeIcon, LibraryIcon } from "lucide-react";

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

const sources = [
  {
    title: "Installation",
    host: "tailwindcss.com",
    url: "https://tailwindcss.com/docs/installation/using-vite",
  },
  {
    title: "Theme variables",
    host: "tailwindcss.com",
    url: "https://tailwindcss.com/docs/theme",
  },
  {
    title: "Upgrade guide",
    host: "tailwindcss.com",
    url: "https://tailwindcss.com/docs/upgrade-guide",
  },
];

export default function TraceSourcesDemo() {
  return (
    <Trace className="max-w-sm">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <LibraryIcon />
            </TraceIcon>
            <TraceTitle>Used {sources.length} sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                <TraceLine>
                  <TraceIcon>
                    <GlobeIcon />
                  </TraceIcon>
                  <TraceTitle>
                    {source.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceDescription className="ms-auto">{source.host}</TraceDescription>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
