import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const bars = ["h-16", "h-24", "h-20", "h-32", "h-28", "h-36", "h-24", "h-40", "h-32", "h-28"];

export default function SkeletonDashboard() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-lg flex-col gap-4 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading dashboard...</span>
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} size="sm">
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-6 w-4/5" />
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-7 w-24 rounded-lg" />
        </CardHeader>
        <CardContent className="flex h-40 items-end gap-2">
          {bars.map((height, index) => (
            <Skeleton key={index} className={cn("flex-1 rounded-sm", height)} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
