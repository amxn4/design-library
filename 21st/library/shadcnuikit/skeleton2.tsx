import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonParagraph() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-sm flex-col gap-5 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading article...</span>
      <Skeleton className="h-6 w-3/5" />
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-3/5" />
      </div>
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="h-3.5 w-2/5" />
      </div>
    </div>
  );
}
