import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonVideoGrid() {
  return (
    <div
      aria-busy="true"
      className="grid w-full max-w-md grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading videos...</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <div className="relative">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="absolute right-2 bottom-2 h-4 w-9 rounded-sm bg-background/70" />
          </div>
          <div className="flex gap-2.5">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
