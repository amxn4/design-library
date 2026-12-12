import { cn } from "@/lib/utils";

const speeds = [
  { label: "Slow", className: "shimmer-duration-3500" },
  { label: "Default", className: "" },
  { label: "Fast", className: "shimmer-duration-1000" },
];

export default function ShimmerSpeed() {
  return (
    <div className="grid gap-3 text-sm">
      {speeds.map((speed) => (
        <div key={speed.label} className="flex items-center gap-4">
          <span className="text-muted-foreground w-16 text-xs">
            {speed.label}
          </span>
          <span className={cn("shimmer", speed.className)}>
            Loading workspace…
          </span>
        </div>
      ))}
    </div>
  );
}
