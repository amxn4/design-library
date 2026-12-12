import * as React from "react";

import { cn } from "@/lib/utils";

export function Chip({
  icon,
  label,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  icon: React.ReactElement;
  label: string;
}) {
  return (
    <div className={cn("flex items-center gap-1", className)} {...props}>
      {icon && (
        <div
          data-slot="chip-icon"
          aria-hidden="true"
          className="[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"
        >
          {icon}
        </div>
      )}
      <span data-slot="chip-label" className="text-sm font-medium">
        {label}
      </span>
    </div>
  );
}
