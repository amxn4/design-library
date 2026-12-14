import * as React from "react";
import { tv, cn, type VariantProps } from "tailwind-variants";

const dividerStyles = tv({
  slots: {
    base: [
      "flex items-center gap-1.5",
      "text-neutral-900 dark:text-neutral-50",
      "text-sm font-normal leading-normal tracking-normal",
    ],
    divider: ["border-neutral-300 dark:border-neutral-700"],
    beforeDivider: "",
    afterDivider: "",
  },
  variants: {
    align: {
      start: {},
      center: {},
      end: {},
    },
    hasChildren: {
      true: {},
      false: {},
    },
    orientation: {
      horizontal: {
        base: "w-full",
        divider: "border-t",
      },
      vertical: {
        base: "flex-col h-auto self-stretch",
        divider: "border-l",
      },
    },
  },
  compoundVariants: [
    {
      hasChildren: true,
      orientation: "horizontal",
      align: "start",
      class: {
        beforeDivider: "w-[10%]",
        afterDivider: "w-[90%]",
      },
    },
    {
      hasChildren: true,
      orientation: "horizontal",
      align: "center",
      class: {
        beforeDivider: "w-[50%]",
        afterDivider: "w-[50%]",
      },
    },
    {
      hasChildren: true,
      orientation: "horizontal",
      align: "end",
      class: {
        beforeDivider: "w-[90%]",
        afterDivider: "w-[10%]",
      },
    },
    {
      hasChildren: true,
      orientation: "vertical",
      align: "start",
      class: {
        beforeDivider: "h-[10%]",
        afterDivider: "h-[90%]",
      },
    },
    {
      hasChildren: true,
      orientation: "vertical",
      align: "center",
      class: {
        beforeDivider: "h-[50%]",
        afterDivider: "h-[50%]",
      },
    },
    {
      hasChildren: true,
      orientation: "vertical",
      align: "end",
      class: {
        beforeDivider: "h-[90%]",
        afterDivider: "h-[10%]",
      },
    },
    {
      hasChildren: false,
      orientation: "horizontal",
      class: {
        beforeDivider: "w-full",
      },
    },
    {
      hasChildren: false,
      orientation: "vertical",
      class: {
        beforeDivider: "h-full",
      },
    },
  ],
});

type DividerVariants = VariantProps<typeof dividerStyles>;

type DividerSlotProps = {
  divider?: React.ComponentProps<"span">;
};

export type DividerProps<T extends React.ElementType = "div"> = {
  align?: DividerVariants["align"];
  as?: T;
  className?: string;
  orientation?: DividerVariants["orientation"];
  slotProps?: DividerSlotProps;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

const Divider = <T extends React.ElementType = "div">({
  align = "center",
  as,
  className,
  orientation = "horizontal",
  slotProps,
  children,
  ...rest
}: DividerProps<T>) => {
  const Component = (as || "div") as React.ElementType;
  const hasChildren = !!children;

  const classes = dividerStyles({
    align,
    hasChildren,
    orientation,
  });

  return (
    <Component
      role="separator"
      aria-orientation={
        orientation === "horizontal" ? "horizontal" : "vertical"
      }
      {...rest}
      className={cn(classes.base(), className)}
    >
      <span
        {...slotProps?.divider}
        className={cn(
          classes.divider(),
          classes.beforeDivider(),
          slotProps?.divider?.className,
        )}
      />
      {hasChildren && (
        <>
          {children}
          <span
            {...slotProps?.divider}
            className={cn(
              classes.divider(),
              classes.afterDivider(),
              slotProps?.divider?.className,
            )}
          />
        </>
      )}
    </Component>
  );
};

export default Divider;
