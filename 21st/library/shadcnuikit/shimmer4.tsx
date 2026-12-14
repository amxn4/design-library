import { CheckIcon, CircleIcon, LoaderIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const steps = [
  { label: "Searched 24 sources", state: "done" },
  { label: "Read pricing pages", state: "done" },
  { label: "Comparing plans and limits", state: "active" },
  { label: "Writing the summary", state: "todo" },
] as const;

export default function ShimmerAgentSteps() {
  return (
    <ol className="w-full max-w-xs space-y-3 text-sm">
      {steps.map((step) => (
        <li key={step.label} className="flex items-center gap-2.5">
          {step.state === "done" && (
            <CheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
          )}
          {step.state === "active" && (
            <LoaderIcon className="text-muted-foreground size-4 animate-spin motion-reduce:animate-none" />
          )}
          {step.state === "todo" && (
            <CircleIcon className="text-muted-foreground/50 size-4" />
          )}
          <span
            className={cn(
              step.state === "done" && "text-muted-foreground",
              step.state === "active" &&
                "shimmer dark:shimmer-color-muted-foreground font-medium",
              step.state === "todo" && "text-muted-foreground/60",
            )}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}
