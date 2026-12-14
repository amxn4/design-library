import { ArrowUpRightIcon, ChevronRightIcon, FileTextIcon, GlobeIcon } from "lucide-react";

import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";

export default function TraceLinkDemo() {
  return (
    <Trace className="max-w-sm">
      <a href="#billing-config">
        <TraceLine>
          <TraceIcon>
            <FileTextIcon />
          </TraceIcon>
          <TraceTitle>Read config/billing.ts</TraceTitle>
          <TraceIcon className="ms-auto">
            <ChevronRightIcon className="rtl:rotate-180" />
          </TraceIcon>
        </TraceLine>
      </a>
      <a href="https://nextjs.org/docs/app/getting-started/caching" target="_blank" rel="noreferrer">
        <TraceLine>
          <TraceIcon>
            <GlobeIcon />
          </TraceIcon>
          <TraceTitle>
            Caching and revalidating | nextjs.org
            <span className="sr-only"> (opens in a new tab)</span>
          </TraceTitle>
          <TraceIcon className="ms-auto">
            <ArrowUpRightIcon />
          </TraceIcon>
        </TraceLine>
      </a>
    </Trace>
  );
}
