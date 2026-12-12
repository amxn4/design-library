"use client";

import { type ComponentProps } from "react";
import * as RadixDirection from "@radix-ui/react-direction";
import { cn } from "../../lib/utils";
const DirectionProvider = RadixDirection.DirectionProvider;

export interface DirectionProps extends ComponentProps<"div"> {
  /** Reading direction for everything inside. */
  dir: "ltr" | "rtl";
}

/**
 * Sets the reading direction for a subtree: the `dir` attribute (so CSS logical properties and text flip) and the
 * direction Radix parts read for keyboard and placement (menus open to the start side, ←/→ swap in sliders, tabs and
 * radio groups). Wrap the app root once, or just the region that is in another language.
 */
export function Direction({ dir, className, children, ...props }: DirectionProps) {
  return (
    <DirectionProvider dir={dir}>
      <div dir={dir} data-slot="direction" className={cn("contents", className)} {...props}>
        {children}
      </div>
    </DirectionProvider>
  );
}

export default Direction;
