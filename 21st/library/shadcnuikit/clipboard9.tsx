"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";

import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

const swatches = [
  { token: "primary", label: "Primary", className: "bg-primary hover:bg-primary dark:hover:bg-primary" },
  { token: "chart-1", label: "Chart 1", className: "bg-chart-1 hover:bg-chart-1 dark:hover:bg-chart-1" },
  { token: "chart-2", label: "Chart 2", className: "bg-chart-2 hover:bg-chart-2 dark:hover:bg-chart-2" },
  { token: "chart-3", label: "Chart 3", className: "bg-chart-3 hover:bg-chart-3 dark:hover:bg-chart-3" },
  { token: "chart-4", label: "Chart 4", className: "bg-chart-4 hover:bg-chart-4 dark:hover:bg-chart-4" },
  { token: "chart-5", label: "Chart 5", className: "bg-chart-5 hover:bg-chart-5 dark:hover:bg-chart-5" },
  { token: "destructive", label: "Destructive", className: "bg-destructive hover:bg-destructive dark:hover:bg-destructive" },
  { token: "muted", label: "Muted", className: "bg-muted hover:bg-muted dark:hover:bg-muted" },
];

const formats = {
  css: (token: string) => `var(--${token})`,
  tailwind: (token: string) => `bg-${token}`,
};

type Format = keyof typeof formats;

export default function ClipboardColorSwatches() {
  const [format, setFormat] = React.useState<Format>("css");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">Theme colors</p>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={format}
          onValueChange={(next) => next && setFormat(next as Format)}
          aria-label="Copy format"
        >
          <ToggleGroupItem value="css" className="px-2.5 text-xs">
            CSS variable
          </ToggleGroupItem>
          <ToggleGroupItem value="tailwind" className="px-2.5 text-xs">
            Tailwind
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {swatches.map((swatch) => (
          <Clipboard key={swatch.token} value={formats[format](swatch.token)} aria-label={swatch.label} className="gap-1.5">
            <ClipboardTrigger
              variant="ghost"
              aria-label={`Copy ${swatch.label}`}
              className={cn(
                "ring-border h-14 w-full rounded-lg p-0 ring-1 ring-inset hover:opacity-90",
                swatch.className,
              )}
            >
              <ClipboardIndicator
                copied={<CheckIcon aria-hidden="true" />}
                className="bg-background text-foreground hidden size-6 items-center justify-center rounded-full shadow-sm data-copied:flex"
              />
            </ClipboardTrigger>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-medium">{swatch.label}</span>
              <span className="text-muted-foreground truncate font-mono text-[0.65rem]">
                {formats[format](swatch.token)}
              </span>
            </div>
          </Clipboard>
        ))}
      </div>
    </div>
  );
}
