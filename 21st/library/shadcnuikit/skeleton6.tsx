import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonMediaCard() {
  return (
    <Card
      aria-busy="true"
      className="w-full max-w-sm pt-0 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading post...</span>
      <Skeleton className="aspect-video w-full rounded-none" />
      <CardHeader className="gap-3">
        <Skeleton className="h-5 w-16 rounded-4xl" />
        <Skeleton className="h-4 w-4/5" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </CardContent>
      <CardFooter className="gap-3 bg-transparent">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </CardFooter>
    </Card>
  );
}
