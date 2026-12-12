import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const groups = [
  ["w-20", "w-24", "w-16", "w-28"],
  ["w-24", "w-20", "w-16"],
];

export default function SkeletonSidebar() {
  return (
    <aside
      aria-busy="true"
      className="flex w-full max-w-60 flex-col gap-4 rounded-xl border p-3 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading navigation...</span>
      <div className="flex items-center gap-2.5 px-1">
        <Skeleton className="size-8 shrink-0 rounded-lg" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
      <Skeleton className="h-8 w-full rounded-lg" />
      {groups.map((items, group) => (
        <div key={group} className="flex flex-col gap-1">
          <Skeleton className="mx-2 mb-2 h-2.5 w-14" />
          {items.map((width, index) => (
            <div key={index} className="flex h-8 items-center gap-2.5 px-2">
              <Skeleton className="size-4 shrink-0 rounded-sm" />
              <Skeleton className={cn("h-3", width)} />
            </div>
          ))}
        </div>
      ))}
      <Separator />
      <div className="flex items-center gap-2.5 px-1">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    </aside>
  );
}
