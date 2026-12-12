"use client";

import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import { useComponentDefaults } from "../../runtime/appearance";
import type { ToggleGroupDefaults } from "./defaults";
export type { ToggleGroupDefaults } from "./defaults";

import type { ComponentProps, ReactNode } from "react";
import * as RadixToggleGroup from "@radix-ui/react-toggle-group";
import { Tooltip } from "../tooltip/tooltip";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useContour } from "../../hooks/use-contour";
import { useIndicator } from "../../hooks/use-indicator";
import { cn } from "../../lib/utils";
import styles from "./toggle-group.module.css";

type Variant = "ghost" | "outline";
type Size = "sm" | "md" | "lg";

export type ToggleGroupProps = ComponentProps<typeof RadixToggleGroup.Root> & {
  /** Visual weight; defaults to ghost. @deprecated The value "default" aliases "ghost"; use "ghost" instead. */
  variant?: Variant | "default";
  /** Control size; defaults to md. @deprecated The value "default" aliases "md"; use "md" instead. */
  size?: Size | "default";
};

/**
 * Pressable toggles where one (type="single") or several (type="multiple") can be on: alignment, bold / italic,
 * view options. ← → move between them; Space or Enter presses. A toggle that is on sits pressed in: with one choice the
 * pressed well travels to the new one as matter; with several, neighbours that are both on merge into one run.
 */
export function ToggleGroup({
  variant: variantProp,
  size: sizeProp,
  className,
  children,
  ref,
  ...props
}: ToggleGroupProps) {
  const scopeDefaults = useComponentDefaults<ToggleGroupDefaults>("toggle-group", ["variant", "size"]);
  const variant = variantProp ?? scopeDefaults.variant ?? "ghost";
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  useDeprecatedProp("ToggleGroup", 'variant="default"', 'variant="ghost"', variant === "default");
  useDeprecatedProp("ToggleGroup", 'size="default"', 'size="md"', size === "default");
  const look = variant === "default" ? "ghost" : variant;
  const scale = size === "default" ? "md" : size;
  const single = props.type === "single";
  // one choice: a single pressed well follows it (the segmented thumb's contour), so a change travels instead of
  // fading out here and in there
  const [root, well] = useIndicator<HTMLDivElement>("[data-slot=toggle-group-item][aria-checked=true]", single);
  const wellRef = useContour<HTMLSpanElement>(single ? well : null);
  const attach = useComposedRef(root, ref);
  return (
    <RadixToggleGroup.Root
      ref={attach}
      data-slot="toggle-group"
      data-variant={look}
      data-size={scale}
      data-type={props.type}
      className={cn(styles.root, look === "outline" && styles.outline, scale !== "md" && styles[scale], className)}
      {...props}
    >
      {single && well && <span ref={wellRef} aria-hidden data-slot="toggle-group-well" className={styles.well} />}
      {children}
    </RadixToggleGroup.Root>
  );
}

export type ToggleGroupItemProps = ComponentProps<typeof RadixToggleGroup.Item> & {
  /** What the toggle does, in a few words, shown on hover and focus; it also names an icon-only toggle. */
  tooltip?: ReactNode;
  /** A shortcut shown in the tooltip, e.g. "⌘B". */
  shortcut?: string;
};

export function ToggleGroupItem({ className, tooltip, shortcut, ...props }: ToggleGroupItemProps) {
  const item = (
    <RadixToggleGroup.Item
      data-slot="toggle-group-item"
      aria-label={props["aria-label"] ?? (typeof tooltip === "string" ? tooltip : undefined)}
      className={cn(styles.item, className)}
      {...props}
    />
  );
  if (tooltip == null) return item;
  return (
    <Tooltip content={tooltip} shortcut={shortcut}>
      {item}
    </Tooltip>
  );
}

export default ToggleGroup;
