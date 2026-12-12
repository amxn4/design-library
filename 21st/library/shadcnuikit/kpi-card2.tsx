import { ChevronRight, Database, Globe, HardDrive, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const TICKS = 48;

const quotas = [
  {
    label: "Storage",
    icon: HardDrive,
    used: "212 GB",
    limit: "500 GB",
    percent: 42,
    note: "Resets on Dec 1, 2026",
  },
  {
    label: "Bandwidth",
    icon: Globe,
    used: "1.6 TB",
    limit: "2 TB",
    percent: 78,
    note: "Overage billed at $0.08 / GB",
  },
  {
    label: "Databases",
    icon: Database,
    used: "7",
    limit: "10 instances",
    percent: 70,
    note: "3 left on the Studio plan",
  },
  {
    label: "Collaborators",
    icon: Users,
    used: "23",
    limit: "25 seats",
    percent: 92,
    note: "Add seats before inviting more",
  },
];

function meterColor(percent: number) {
  if (percent >= 90) return "bg-destructive";
  if (percent >= 70) return "bg-warning";
  return "bg-primary";
}

export default function QuotaMeterCards() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {quotas.map((quota) => {
        const filled = Math.round((quota.percent / 100) * TICKS);
        return (
          <Card key={quota.label}>
            <CardContent className="space-y-3">
              <div className="text-muted-foreground flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2">
                  <quota.icon className="size-4" />
                  {quota.label}
                </span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="-my-1"
                  aria-label={`Open ${quota.label} usage`}
                >
                  <ChevronRight />
                </Button>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xl font-semibold tracking-tight tabular-nums">
                  {quota.used}
                  <span className="text-muted-foreground text-sm font-normal">
                    {" "}
                    of {quota.limit}
                  </span>
                </p>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {quota.percent}%
                </span>
              </div>
              <div className="space-y-2">
                <div
                  className="flex h-2.5 items-end gap-0.5"
                  role="meter"
                  aria-valuenow={quota.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${quota.label} usage`}
                >
                  {Array.from({ length: TICKS }, (_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "flex-1 rounded-full",
                        i < filled
                          ? cn("h-full", meterColor(quota.percent))
                          : "bg-border h-1",
                      )}
                    />
                  ))}
                </div>
                <p className="text-muted-foreground text-xs">{quota.note}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
