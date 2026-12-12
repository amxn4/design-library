import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const messages = [
  { own: false, width: "w-48", height: "h-9" },
  { own: false, width: "w-36", height: "h-9" },
  { own: true, width: "w-56", height: "h-14" },
  { own: false, width: "w-44", height: "h-9" },
  { own: true, width: "w-32", height: "h-9" },
];

export default function SkeletonChat() {
  return (
    <Card
      aria-busy="true"
      className="w-full max-w-sm **:data-[slot=skeleton]:motion-reduce:animate-none"
    >
      <span className="sr-only">Loading conversation...</span>
      <CardHeader className="flex items-center gap-3 border-b">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn("flex items-end gap-2", message.own && "justify-end")}
          >
            {!message.own && (
              <Skeleton className="size-6 shrink-0 rounded-full" />
            )}
            <Skeleton
              className={cn(
                "max-w-[75%] rounded-2xl",
                message.width,
                message.height,
                message.own ? "rounded-br-sm" : "rounded-bl-sm"
              )}
            />
          </div>
        ))}
      </CardContent>
      <div className="flex gap-2 border-t px-(--card-spacing) pt-(--card-spacing)">
        <Skeleton className="h-8 flex-1 rounded-lg" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
    </Card>
  );
}
