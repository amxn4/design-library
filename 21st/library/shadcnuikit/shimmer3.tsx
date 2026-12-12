import { SparklesIcon } from "lucide-react";

import { Bubble, BubbleContent } from "@/components/ui/bubble";

export default function ShimmerChatReply() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Bubble align="end">
        <BubbleContent>Compare our Q3 churn with last year</BubbleContent>
      </Bubble>
      <div className="flex items-center gap-2 text-sm">
        <span className="bg-muted flex size-7 items-center justify-center rounded-full">
          <SparklesIcon className="size-3.5" />
        </span>
        <span role="status" className="shimmer text-muted-foreground">
          Reading the churn report…
        </span>
      </div>
    </div>
  );
}
