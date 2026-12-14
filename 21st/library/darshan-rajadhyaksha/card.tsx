import * as React from "react";
import { cn, tv, type VariantProps } from "tailwind-variants";

// Ported from RockSolid (SolidJS) by Darshan Rajadhyaksha — https://rocksolidjs.com (MIT License)
// Originals: src/components/Card/*, CardHeader/*, CardTitle/*, CardDescription/*, CardContent/*, CardFooter/*
// Sub-parts bundled into one file (same convention shadcn/ui uses for its own Card family).

const cardStyles = tv({
  base: ["rounded-sm"],
  variants: {
    variant: {
      filled: [
        "bg-neutral-100 dark:bg-neutral-900",
        "text-neutral-600 dark:text-neutral-300",
        "shadow-sm dark:shadow-[0_1px_2px_0_rgba(0,0,0,0.4)]",
      ],
      elevated: [
        "bg-white dark:bg-neutral-800",
        "dark:border dark:border-white/10",
        "shadow dark:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.5)]",
      ],
      outlined: [
        "bg-transparent border overflow-hidden",
        "border-neutral-300 dark:border-neutral-700",
      ],
      ghost: ["bg-transparent"],
    },
  },
  defaultVariants: {
    variant: "outlined",
  },
});

export type CardVariants = VariantProps<typeof cardStyles>;

export type CardProps = {
  variant?: CardVariants["variant"];
  className?: string;
} & React.ComponentPropsWithoutRef<"div">;

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant, className, children, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(cardStyles({ variant }), className)}
        {...rest}
      >
        {children}
      </div>
    );
  },
);
Card.displayName = "Card";

export type CardHeaderProps = React.ComponentPropsWithoutRef<"div">;

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={cn("px-4 pt-4 pb-2", className)} {...rest}>
      {children}
    </div>
  ),
);
CardHeader.displayName = "CardHeader";

export type CardTitleProps = React.ComponentPropsWithoutRef<"h2">;

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, ...rest }, ref) => (
    <h2
      ref={ref}
      className={cn(
        "text-lg font-semibold tracking-normal leading-normal",
        "text-neutral-900 dark:text-neutral-50",
        className,
      )}
      {...rest}
    >
      {children}
    </h2>
  ),
);
CardTitle.displayName = "CardTitle";

export type CardDescriptionProps = React.ComponentPropsWithoutRef<"p">;

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  CardDescriptionProps
>(({ className, children, ...rest }, ref) => (
  <p
    ref={ref}
    className={cn(
      "pt-1 text-sm font-normal leading-normal tracking-normal",
      "text-neutral-600 dark:text-neutral-300",
      className,
    )}
    {...rest}
  >
    {children}
  </p>
));
CardDescription.displayName = "CardDescription";

export type CardContentProps = React.ComponentPropsWithoutRef<"div">;

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        "px-4 py-2 text-sm font-normal leading-normal tracking-normal",
        "text-neutral-600 dark:text-neutral-300",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  ),
);
CardContent.displayName = "CardContent";

export type CardFooterProps = React.ComponentPropsWithoutRef<"div">;

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-2 px-4 pt-3 pb-4", className)}
      {...rest}
    >
      {children}
    </div>
  ),
);
CardFooter.displayName = "CardFooter";

export default Card;
