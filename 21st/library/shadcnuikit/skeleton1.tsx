import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonShapes() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-sm flex-col gap-4 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="size-12 rounded-lg" />
        <Skeleton className="h-12 flex-1 rounded-lg" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
