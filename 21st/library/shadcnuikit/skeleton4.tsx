import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const comments = [
  { lines: ["w-full", "w-4/5"], reply: false },
  { lines: ["w-11/12"], reply: true },
  { lines: ["w-full", "w-full", "w-1/2"], reply: false },
];

export default function SkeletonCommentThread() {
  return (
    <div
      aria-busy="true"
      className="flex w-full max-w-md flex-col gap-6 **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading comments...</span>
      {comments.map((comment, index) => (
        <div
          key={index}
          className={cn("flex gap-3", comment.reply && "ml-11 border-l pl-4")}
        >
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-12" />
            </div>
            {comment.lines.map((width, line) => (
              <Skeleton key={line} className={cn("h-3", width)} />
            ))}
            <div className="flex gap-4">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="h-3 w-10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
