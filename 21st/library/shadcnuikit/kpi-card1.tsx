import {
  ArrowDown,
  ArrowUp,
  Coins,
  Repeat,
  UserPlus,
  Wallet,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

const metrics = [
  { label: "Recurring revenue", value: "$48,920", change: 8.4, icon: Wallet },
  { label: "New subscribers", value: "312", change: 5.1, icon: UserPlus },
  { label: "Renewals", value: "1,086", change: 2.7, icon: Repeat },
  { label: "Revenue per user", value: "$36.40", change: -1.6, icon: Coins },
];

export default function KpiStrip() {
  return (
    <Card className="mx-auto grid w-full max-w-5xl gap-0 py-0 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => {
        const up = metric.change >= 0;
        return (
          <div
            key={metric.label}
            className="flex flex-col gap-2 border-b p-4 last:border-b-0 sm:odd:border-r sm:nth-last-[-n+2]:border-b-0 lg:border-r lg:border-b-0 lg:last:border-r-0"
          >
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <metric.icon className="size-4" />
              {metric.label}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-xl font-semibold tracking-tight tabular-nums">
                {metric.value}
              </span>
              <span
                className={cn(
                  "flex items-center gap-0.5 text-xs font-medium tabular-nums",
                  up ? "text-success" : "text-destructive",
                )}
              >
                {up ? (
                  <ArrowUp className="size-3" />
                ) : (
                  <ArrowDown className="size-3" />
                )}
                {Math.abs(metric.change)}%
              </span>
              <span className="text-muted-foreground text-xs">
                vs last month
              </span>
            </div>
          </div>
        );
      })}
    </Card>
  );
}
