"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  {
    title: "Install the CLI",
    description: "Add the package to your project.",
    code: "npm install -g acme-cli",
  },
  {
    title: "Authenticate",
    description: "Log in with your Acme account to link this machine.",
    code: "acme login",
  },
  {
    title: "Configure your project",
    description: "Create an acme.config.ts file with your project settings.",
    code: "acme init",
  },
  {
    title: "Deploy",
    description: "Push your first build to production.",
    code: "acme deploy --prod",
  },
];

export default function StepperDemo() {
  const [current, setCurrent] = useState(1);
  const done = current >= steps.length;

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-background p-5">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">Getting started</p>
          <p className="text-xs text-muted-foreground">
            {done ? "All steps complete" : `Step ${current + 1} of ${steps.length}`}
          </p>
        </div>
        {done && (
          <Button variant="outline" size="sm" onClick={() => setCurrent(0)}>
            Start over
          </Button>
        )}
      </div>

      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const isComplete = index < current;
          const isActive = index === current;
          const isLast = index === steps.length - 1;

          return (
            <li key={step.title} className="flex gap-3" aria-current={isActive ? "step" : undefined}>
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => isComplete && setCurrent(index)}
                  disabled={!isComplete}
                  aria-label={isComplete ? `Go back to ${step.title}` : undefined}
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isComplete && "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                    isActive && "border-primary bg-background text-foreground",
                    !isComplete && !isActive && "border-border bg-background text-muted-foreground",
                  )}
                >
                  {isComplete ? <Check className="size-3.5" /> : index + 1}
                </button>
                {!isLast && (
                  <span
                    className={cn("my-1 w-px flex-1 transition-colors", isComplete ? "bg-primary" : "bg-border")}
                  />
                )}
              </div>

              <div className={cn("flex min-w-0 flex-1 flex-col gap-1", !isLast && "pb-6")}>
                <p
                  className={cn(
                    "pt-1 text-sm font-medium",
                    isActive || isComplete ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.title}
                </p>
                {isActive && (
                  <div className="flex flex-col gap-3 animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none">
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                    <code className="rounded-md border border-border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
                      {step.code}
                    </code>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setCurrent(index + 1)}>
                        {isLast ? "Finish" : "Continue"}
                      </Button>
                      {index > 0 && (
                        <Button size="sm" variant="ghost" onClick={() => setCurrent(index - 1)}>
                          Back
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
