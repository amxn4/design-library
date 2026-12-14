import * as React from "react";
import { cn, type VariantProps } from "tailwind-variants";
import progressDefaultStyles from "./progress-utils/style";

type ProgressVariants = VariantProps<typeof progressDefaultStyles>;

type ProgressFillSlotProps = Omit<React.ComponentProps<"span">, "style"> & {
  style?: React.CSSProperties;
};

export type ProgressProps = {
  color?: "default" | "success" | "warning" | "info" | "error";
  max?: number;
  min?: number;
  value?: number;
  size?: ProgressVariants["size"];
  slotProps?: {
    fill?: ProgressFillSlotProps;
  };
} & Omit<React.ComponentProps<"div">, "children">;

const Progress = ({
  color = "default",
  className,
  max = 100,
  min = 0,
  value = 0,
  size = "medium",
  slotProps,
  ...rest
}: ProgressProps) => {
  const percent = React.useMemo(() => {
    return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  }, [value, min, max]);

  const classes = React.useMemo(
    () => progressDefaultStyles({ color, size }),
    [color, size],
  );

  return (
    <div
      aria-valuemax={max}
      aria-valuemin={min}
      aria-valuenow={value}
      role="progressbar"
      {...rest}
      className={cn(classes.base(), className)}
    >
      <span
        {...slotProps?.fill}
        className={cn(classes.fill(), slotProps?.fill?.className)}
        style={{
          ...slotProps?.fill?.style,
          width: `${percent}%`,
        }}
      />
    </div>
  );
};

export default Progress;
