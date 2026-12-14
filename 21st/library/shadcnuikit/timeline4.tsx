"use client";

import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";

const releases = [
  {
    version: "2.4",
    dateTime: "2026-10-28",
    time: "October 28",
    description: "Faster search and resumable uploads.",
    changes: [
      "Search now matches file contents, not only names.",
      "Uploads resume after the connection drops.",
    ],
  },
  {
    version: "2.3",
    dateTime: "2026-09-30",
    time: "September 30",
    description: "Shared links and a new sidebar.",
    changes: [
      "Shared links remember the folder they were opened from.",
      "The sidebar collapses to icons on narrow screens.",
    ],
  },
  {
    version: "2.2",
    dateTime: "2026-08-26",
    time: "August 26",
    description: "Dark mode follows your system.",
    changes: ["Dark mode follows the system setting.", "Avatars are sharper."],
  },
];

export default function TimelineChangelog() {
  return (
    <Timeline aria-label="Changelog" className="max-w-sm">
      {releases.map((release, index) => (
        <TimelineItem key={release.version}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle className="flex items-center gap-2">
            Version {release.version}
            {index === 0 && <Badge variant="secondary">Latest</Badge>}
          </TimelineTitle>
          <TimelineTime dateTime={release.dateTime}>{release.time}</TimelineTime>
          <TimelineDescription>{release.description}</TimelineDescription>
          <Collapsible className="mt-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="group -ms-2 h-7 px-2 text-xs">
                What changed
                <ChevronDownIcon
                  aria-hidden="true"
                  className="transition-transform group-data-[state=open]:rotate-180"
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="text-muted-foreground mt-2 list-disc space-y-1 ps-4 text-sm">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
