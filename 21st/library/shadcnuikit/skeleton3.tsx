import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonProfileRow() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-sm items-center gap-3 rounded-xl border p-4 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading profile...</span>
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-8 w-20 rounded-lg" />
    </div>
  );
}
