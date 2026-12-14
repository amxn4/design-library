import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function ShimmerButtons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" disabled className="disabled:opacity-100">
        <Spinner />
        <span className="shimmer dark:shimmer-color-muted-foreground">
          Generating…
        </span>
      </Button>
      <Button>
        <SparklesIcon />
        <span className="shimmer shimmer-duration-2500">Upgrade to Pro</span>
      </Button>
    </div>
  );
}
