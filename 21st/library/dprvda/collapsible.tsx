"use client";

import type { ComponentProps } from "react";
import * as RadixCollapsible from "@radix-ui/react-collapsible";
import { cn } from "../../lib/utils";
import styles from "./collapsible.module.css";

/** One region that opens and closes in place. Controlled (open, onOpenChange) or uncontrolled (defaultOpen). */
export function Collapsible(props: ComponentProps<typeof RadixCollapsible.Root>) {
  return <RadixCollapsible.Root data-slot="collapsible" {...props} />;
}

/** The control that toggles it; pass asChild to use a Button. */
export function CollapsibleTrigger(props: ComponentProps<typeof RadixCollapsible.Trigger>) {
  return <RadixCollapsible.Trigger data-slot="collapsible-trigger" {...props} />;
}

/** The region. Its height follows the content opening and closing and the content fades with it; with reduced motion
 *  it switches at once. */
export function CollapsibleContent({ className, ...props }: ComponentProps<typeof RadixCollapsible.Content>) {
  return (
    <RadixCollapsible.Content data-slot="collapsible-content" {...props} className={cn(styles.content, className)} />
  );
}

export default Collapsible;
