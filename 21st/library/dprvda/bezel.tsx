"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { BezelDefaults } from "./defaults";
export type { BezelDefaults } from "./defaults";

import { type ComponentProps, type ComponentPropsWithoutRef, type ElementType, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/utils";
import styles from "./bezel.module.css";

export interface BezelClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the inner part; no override by default. */
  inner?: string;
  /** Classes for the footer part; no override by default. */
  footer?: string;
}

export interface BezelProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Sits in the shell under the panel: an icon tile with a title and a line, or actions. */
  footer?: ReactNode;
  /** `sm` for tiles and small previews (6 px gap), `md` for cards (10 px). */
  size?: "sm" | "md";
  /** Extra classes for the inner panel. */
  innerClassName?: string;
  /** HTML element used for the text or container. Defaults to "div". */
  as?: "div" | "section" | "article" | "li";
  /** The bezel is something to open (a template, a file, a preview): the picture set into it leans toward the pointer
   *  (or focus inside) and the frame is a pointer target. Put the link or button inside. */
  interactive?: boolean;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: BezelClassNames;
}

/**
 * A double-bezel frame: an outer shell with a hairline, a small gap, and an inset panel with its own edge, radii nested
 * so the two curves run parallel. It makes a preview, chart or media read as an object set into the surface. Static
 * CSS paint with scoped presentation defaults. Card, MetricCard and the gallery use it; wrap other content directly.
 */
export function Bezel({
  footer,
  size: sizeProp,
  innerClassName,
  as = "div",
  interactive = false,
  className,
  classNames,
  children,
  ...props
}: BezelProps) {
  const scopeDefaults = useComponentDefaults<BezelDefaults>("bezel", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const Tag = as as ElementType;
  return (
    <Tag
      data-slot="bezel"
      data-size={size}
      data-interactive={interactive ? "" : undefined}
      className={cn(styles.shell, interactive && "reveal-host", classNames?.root, className)}
      {...props}
    >
      <div data-slot="bezel-inner" className={cn(styles.inner, classNames?.inner, innerClassName)}>
        {children}
      </div>
      {footer && (
        <div data-slot="bezel-footer" className={cn(styles.footer, classNames?.footer)}>
          {footer}
        </div>
      )}
    </Tag>
  );
}

/** An icon tile for a Bezel footer: a small bezel of its own. */
export function BezelIcon({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="bezel-icon" aria-hidden className={cn(styles.icon, className)} {...props} />;
}

export default Bezel;
