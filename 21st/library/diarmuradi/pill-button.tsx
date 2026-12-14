"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const pillButtonVariants = cva(
  "group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-medium whitespace-nowrap text-primary-foreground shadow-[inset_0_1px_2px_-0.5px_rgb(255_255_255_/_0.12),inset_0_0.5px_0.5px_rgb(255_255_255_/_0.16),inset_0_8px_24px_-4px_rgb(255_255_255_/_0.16),0_8px_8px_-3px_rgb(9_1_20_/_0.03),0_5px_5px_-2.5px_rgb(9_1_20_/_0.03),0_3px_3px_-1.5px_rgb(8_1_20_/_0.03),0_2px_2px_-1px_rgb(8_1_20_/_0.03),0_1px_1px_-0.5px_rgb(8_1_20_/_0.03),0_0.5px_0.5px_rgb(8_1_20_/_0.03)] ring-offset-background transition-[background-color,color,box-shadow,opacity,transform] duration-200 ease-out outline-none select-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-linear-to-b before:from-white before:to-white/50 before:opacity-12 before:transition-opacity before:duration-450 before:ease-[cubic-bezier(0.6,0.6,0,1)] before:content-[''] hover:before:opacity-24 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 active:shadow-[inset_0_1px_2px_-0.5px_color-mix(in_oklch,var(--primary),black_16%),inset_0_0.5px_0.5px_color-mix(in_oklch,var(--primary),black_16%),inset_0_8px_24px_-4px_color-mix(in_oklch,var(--primary),black_16%),0_8px_8px_-3px_rgb(9_1_20_/_0.03),0_5px_5px_-2.5px_rgb(9_1_20_/_0.03),0_3px_3px_-1.5px_rgb(8_1_20_/_0.03),0_2px_2px_-1px_rgb(8_1_20_/_0.03),0_1px_1px_-0.5px_rgb(8_1_20_/_0.03),0_0.5px_0.5px_rgb(8_1_20_/_0.03)] active:not-aria-[haspopup]:scale-[0.985] active:before:opacity-6 disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground disabled:opacity-50 disabled:shadow-none disabled:before:hidden aria-invalid:bg-destructive aria-invalid:text-white aria-invalid:focus-visible:ring-destructive motion-reduce:scale-100! motion-reduce:transition-none motion-reduce:before:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      size: {
        default:
          "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-3 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        lg: "h-10 gap-1.5 px-4 has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

function PillButton({
  className,
  size = "default",
  render,
  nativeButton,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof pillButtonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="pill-button"
      data-size={size}
      className={cn(pillButtonVariants({ size, className }))}
      nativeButton={render ? false : nativeButton}
      render={render}
      {...props}
    />
  );
}

export { PillButton, pillButtonVariants };
export default PillButton;
