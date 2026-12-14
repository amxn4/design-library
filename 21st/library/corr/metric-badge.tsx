import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type MetricBadgeTone = "neutral" | "success" | "warning" | "danger";

export function MetricBadge({
  label,
  value,
  tone = "neutral",
  className,
}: {
  label: string;
  value?: string | number;
  tone?: MetricBadgeTone;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        tone === "success" &&
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        tone === "warning" &&
          "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        tone === "danger" &&
          "border-destructive/25 bg-destructive/10 text-destructive",
        className,
      )}
    >
      {value !== undefined ? <span className="font-mono">{value}</span> : null}
      <span>{label}</span>
    </Badge>
  );
}

export default MetricBadge;
