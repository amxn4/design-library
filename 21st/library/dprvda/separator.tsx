"use client";

import type { ComponentProps } from "react";
import * as RadixSeparator from "@radix-ui/react-separator";
import { cn } from "../../lib/utils";

/** A hairline between groups. Decorative by default (hidden from assistive tech); decorative={false} when the line
 *  separates meaningful groups. */
export function Separator({
  orientation = "horizontal",
  decorative = true,
  className,
  ...props
}: ComponentProps<typeof RadixSeparator.Root>) {
  return (
    <RadixSeparator.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      {...props}
      className={cn(
        "shrink-0 bg-line",
        orientation === "vertical" ? "h-full w-px self-stretch" : "h-px w-full",
        className,
      )}
    />
  );
}

export default Separator;
