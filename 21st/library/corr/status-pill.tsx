import { CheckCircle2, CircleAlert, Clock3 } from "lucide-react";
import type { ComponentType } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusPillStatus = "ready" | "waiting" | "issue";

type StatusPillProps = {
  status: StatusPillStatus;
  label?: string;
  className?: string;
};

const statusConfig = {
  ready: {
    label: "Ready",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  waiting: {
    label: "Waiting",
    icon: Clock3,
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  },
  issue: {
    label: "Issue",
    icon: CircleAlert,
    className:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
  },
} satisfies Record<
  StatusPillStatus,
  {
    label: string;
    icon: ComponentType<{ className?: string }>;
    className: string;
  }
>;

export function StatusPill({ status, label, className }: StatusPillProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5" />
      {label ?? config.label}
    </Badge>
  );
}

export default StatusPill;
