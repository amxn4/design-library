import { Badge } from "@/components/ui/badge";
import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { cn } from "@/lib/utils";

type Level = "info" | "warn" | "error";

const logs: { id: number; time: string; level: Level; message: string }[] = [
  { id: 1, time: "14:02:11", level: "info", message: "Cloning repository acme/storefront at commit 8f3c2a1 (main)" },
  { id: 2, time: "14:02:13", level: "info", message: "Restoring build cache from previous deployment dpl_7Hq2k9xLmN" },
  { id: 3, time: "14:02:15", level: "info", message: "Installing dependencies with pnpm install --frozen-lockfile" },
  { id: 4, time: "14:02:41", level: "warn", message: "Peer dependency react@18 expected by legacy-carousel@2.1.0, found react@19.2.0" },
  { id: 5, time: "14:02:42", level: "info", message: "Dependencies installed in 27.3s (1,284 packages)" },
  { id: 6, time: "14:02:43", level: "info", message: "Running build command: next build" },
  { id: 7, time: "14:03:05", level: "info", message: "Compiled successfully in 21.8s" },
  { id: 8, time: "14:03:06", level: "info", message: "Collecting page data for 48 routes" },
  { id: 9, time: "14:03:12", level: "warn", message: "Image /images/hero.png is 2.4MB, consider serving a smaller size for mobile" },
  { id: 10, time: "14:03:18", level: "info", message: "Generating static pages (48/48)" },
  { id: 11, time: "14:03:21", level: "error", message: "Failed to fetch https://api.acme.dev/v2/featured: request timed out after 10000ms, retrying" },
  { id: 12, time: "14:03:24", level: "info", message: "Retry succeeded for /api/featured in 812ms" },
  { id: 13, time: "14:03:25", level: "info", message: "Finalizing page optimization and writing build traces" },
  { id: 14, time: "14:03:31", level: "info", message: "Uploading build output (14.2MB) to edge network in 6 regions" },
  { id: 15, time: "14:03:39", level: "info", message: "Deployment ready at https://storefront-8f3c2a1.acme.app" },
];

const levelClass: Record<Level, string> = {
  info: "text-muted-foreground",
  warn: "text-chart-4",
  error: "text-destructive",
};

export default function ScrollShadowLogViewer() {
  return (
    <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Build logs</span>
          <span className="text-xs text-muted-foreground">storefront, production</span>
        </div>
        <Badge variant="secondary">Ready in 1m 28s</Badge>
      </div>
      <ScrollShadow
        orientation="both"
        size={32}
        aria-label="Build logs"
        className="h-64 bg-muted/40"
      >
        <pre className="p-4 font-mono text-xs leading-6">
          {logs.map((line) => (
            <div key={line.id} className="flex gap-3 whitespace-pre">
              <span className="text-muted-foreground/70 select-none">{line.time}</span>
              <span className={cn("w-10 uppercase", levelClass[line.level])}>{line.level}</span>
              <span className={cn(line.level === "error" && "text-destructive")}>
                {line.message}
              </span>
            </div>
          ))}
        </pre>
      </ScrollShadow>
    </div>
  );
}
