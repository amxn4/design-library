import * as React from "react";
import { tv, cn, type VariantProps } from "tailwind-variants";

/**
 * Ported from RockSolid UI (SolidJS) to React.
 * Original source: https://github.com/darshan-rajadhyaksha/rocksolid
 * (src/components/CardTitle, src/components/Typography, src/components/styles/theme)
 * Author: Darshan Rajadhyaksha
 *
 * MIT License
 *
 * Copyright (c) 2026 Darshan Rajadhyaksha
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// Typography variants, ported verbatim from RockSolid's default theme
// (src/components/styles/theme/typography.ts + Typography/style.ts).
const typographyStyles = tv({
  variants: {
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
      justify: "text-justify",
      inherit: "[text-align:inherit]",
    },
    color: {
      default: "text-neutral-800 dark:text-neutral-200",
      success: "text-emerald-800 dark:text-emerald-300",
      warning: "text-amber-900 dark:text-amber-300",
      info: "text-blue-800 dark:text-blue-300",
      error: "text-red-800 dark:text-red-300",
      textPrimary: "text-neutral-900 dark:text-neutral-50",
      textSecondary: "text-neutral-600 dark:text-neutral-300",
      textTertiary: "text-neutral-500 dark:text-neutral-400",
      disabled: "text-neutral-400 dark:text-neutral-600",
      inherit: "text-inherit dark:text-inherit",
    },
    variant: {
      h1: "text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight",
      h2: "text-3xl sm:text-4xl font-bold tracking-tight leading-snug",
      h3: "text-2xl sm:text-3xl font-bold tracking-tight leading-snug",
      h4: "text-xl sm:text-2xl font-semibold tracking-tight leading-normal",
      h5: "text-lg font-semibold tracking-normal leading-normal",
      h6: "text-base font-semibold tracking-normal leading-normal",
      body1: "text-base font-normal leading-relaxed tracking-normal",
      body2: "text-sm font-normal leading-normal tracking-normal",
      code: "font-mono text-sm font-normal leading-relaxed",
      inherit: "font-[inherit] leading-[inherit] tracking-[inherit]",
    },
    truncate: {
      true: "truncate",
      false: "",
    },
  },
});

type TypographyVariants = VariantProps<typeof typographyStyles>;

// CardTitle's own base styles, ported verbatim from CardTitle/style.ts
// (theme.typography.variants.h5 + theme.typography.colors.textPrimary).
const cardTitleBaseStyles = tv({
  base: [
    "text-lg font-semibold tracking-normal leading-normal",
    "text-neutral-900 dark:text-neutral-50",
  ],
});

export type CardTitleProps<T extends React.ElementType = "h2"> = {
  /** HTML element / component rendered for the title. Defaults to "h2". */
  as?: T;
  className?: string;
  children?: React.ReactNode;
  align?: TypographyVariants["align"];
  color?: TypographyVariants["color"];
  variant?: TypographyVariants["variant"];
  truncate?: boolean;
} & Omit<
  React.ComponentPropsWithoutRef<T>,
  "as" | "color" | "className" | "children"
>;

/**
 * CardTitle displays the primary heading for a card. Renders as an <h2> by
 * default (overridable via `as`), styled like the theme's h5 typography
 * variant in the primary text color.
 */
const CardTitle = <T extends React.ElementType = "h2">({
  as,
  className,
  children,
  align = "inherit",
  color = "textPrimary",
  variant = "body2",
  truncate = false,
  ...rest
}: CardTitleProps<T>) => {
  const Component = (as ?? "h2") as React.ElementType;

  // Mirrors Typography's own internal class computation.
  const typographyClasses = typographyStyles({
    align,
    color,
    variant,
    truncate,
  });

  // CardTitle's base classes are merged last, so they win over Typography's
  // own defaults for conflicting utilities (matches the original's class
  // merge order via tailwind-merge).
  const classes = cn(typographyClasses, cardTitleBaseStyles(), className);

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
};

export default CardTitle;
