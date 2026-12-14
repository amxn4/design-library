"use client";

import * as React from "react";
import { tv, cn } from "tailwind-variants";

/**
 * Ported from the SolidJS RockSolid UI library (rocksolidjs.com), MIT licensed,
 * by Darshan Sunil Rajadhyaksha.
 * Original: src/components/Breadcrumbs/Breadcrumbs.tsx + style.ts
 *
 * Default styling below mirrors the library's default theme
 * (typography.variants.body2 + typography.colors.textTertiary) since the
 * full ThemeProvider context system is not part of this standalone port.
 */

const breadcrumbsStyle = tv({
  slots: {
    base: [
      "text-sm font-normal leading-normal tracking-normal",
      "text-neutral-500 dark:text-neutral-400",
    ],
    ol: "flex items-center flex-wrap gap-2",
  },
});

type BreadcrumbsSlotProps = {
  ol?: React.ComponentProps<"ol">;
  li?: React.ComponentProps<"li">;
  seperator?: React.ComponentProps<"li">;
};

export type BreadcrumbsProps<T extends React.ElementType = "nav"> = {
  as?: T;
  className?: string;
  seperator?: React.ReactNode;
  slotProps?: BreadcrumbsSlotProps;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

const Breadcrumbs = <T extends React.ElementType = "nav">({
  as,
  className,
  seperator = "/",
  slotProps,
  children,
  ...rest
}: BreadcrumbsProps<T>) => {
  const Component = (as ?? "nav") as React.ElementType;
  const items = React.Children.toArray(children);
  const classes = breadcrumbsStyle();

  return (
    <Component {...rest} className={cn(classes.base(), className)}>
      <ol
        {...slotProps?.ol}
        className={cn(classes.ol(), slotProps?.ol?.className)}
      >
        {items.map((child, index) => (
          <React.Fragment key={index}>
            <li {...slotProps?.li}>{child}</li>
            {index !== items.length - 1 ? (
              <li aria-hidden={true} {...slotProps?.seperator}>
                {seperator}
              </li>
            ) : null}
          </React.Fragment>
        ))}
      </ol>
    </Component>
  );
};

export default Breadcrumbs;
