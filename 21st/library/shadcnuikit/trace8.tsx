import { ArrowUpRightIcon, GlobeIcon, SearchIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const results = [
  {
    title: "Rate limiting at the edge",
    url: "https://vercel.com/docs/security/vercel-waf/rate-limiting",
    host: "vercel.com",
  },
  {
    title: "Middleware reference",
    url: "https://nextjs.org/docs/app/api-reference/file-conventions/middleware",
    host: "nextjs.org",
  },
  {
    title: "Sliding window counters",
    url: "https://redis.io/glossary/rate-limiting/",
    host: "redis.io",
  },
];

export default function TraceDialogDemo() {
  return (
    <Trace className="max-w-sm">
      <Dialog>
        <DialogTrigger>
          <TraceLine>
            <TraceIcon>
              <SearchIcon />
            </TraceIcon>
            <TraceTitle>Searched the web for API rate limits</TraceTitle>
            <TraceDescription className="ms-auto">3 results</TraceDescription>
          </TraceLine>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Searched the web for API rate limits</DialogTitle>
            <DialogDescription>Three results were used in the answer.</DialogDescription>
          </DialogHeader>
          <Trace>
            {results.map((result) => (
              <a key={result.url} href={result.url} target="_blank" rel="noreferrer">
                <TraceLine>
                  <TraceIcon>
                    <GlobeIcon />
                  </TraceIcon>
                  <TraceTitle>
                    {result.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceDescription className="ms-auto">{result.host}</TraceDescription>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </DialogContent>
      </Dialog>
    </Trace>
  );
}
