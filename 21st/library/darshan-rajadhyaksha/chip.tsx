import {
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type ReactNode,
  useMemo,
} from "react";
import { cn } from "tailwind-variants";
import Typography from "./chip-utils/typography";
import CrossIcon from "./chip-utils/cross-icon";
import chipDefaultStyles from "./chip-utils/chip-style";
import type { ThemeColors } from "./chip-utils/theme";

export type ChipSlotProps = {
  deleteIcon?: ComponentPropsWithoutRef<"span">;
  label?: ComponentPropsWithoutRef<"span">;
};

export type ChipProps = {
  avatar?: ReactNode;
  color?: keyof ThemeColors;
  deleteIcon?: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
  label: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onDelete?: (event: MouseEvent<HTMLElement>) => void;
  size?: "small" | "medium" | "large";
  slotProps?: ChipSlotProps;
  variant?: "solid" | "filled" | "outlined";
} & Omit<ComponentPropsWithoutRef<"div">, "onClick" | "color">;

/**
 * Chip
 *
 * React port of the Chip component from the SolidJS "RockSolid" component
 * library by Darshan Rajadhyaksha (https://rocksolidjs.com, MIT licensed).
 * Same public API, class names and visual behaviour as the original.
 */
const Chip = ({
  avatar,
  className,
  color = "default",
  deleteIcon,
  disabled = false,
  icon,
  label,
  onClick,
  onDelete,
  slotProps,
  variant = "filled",
  size = "medium",
  children,
  ...rest
}: ChipProps) => {
  const startElement = avatar ?? icon ?? null;
  const hasAvatarElement = !!avatar;
  const hasDeleteElement = typeof onDelete === "function";
  const isClickable = typeof onClick === "function";

  const handleDeleteIconClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    event.stopPropagation();
    onDelete?.(event);
  };

  const classes = useMemo(
    () =>
      chipDefaultStyles({
        color,
        disabled,
        variant,
        size,
        hasAvatarElement,
        hasDeleteIcon: hasDeleteElement,
        clickable: isClickable,
      }),
    [
      color,
      disabled,
      variant,
      size,
      hasAvatarElement,
      hasDeleteElement,
      isClickable,
    ],
  );

  const deleteElement = hasDeleteElement ? (deleteIcon ?? <CrossIcon />) : null;

  const Component = (isClickable ? "button" : "div") as "div" | "button";

  return (
    <Component
      {...rest}
      aria-disabled={disabled}
      onClick={!disabled ? onClick : undefined}
      tabIndex={isClickable && !disabled ? 0 : -1}
      className={cn(classes.base(), className)}
    >
      {startElement}
      <Typography
        {...slotProps?.label}
        as="span"
        variant="inherit"
        truncate
        className={cn(classes.label(), slotProps?.label?.className)}
      >
        {label}
      </Typography>
      <span
        {...slotProps?.deleteIcon}
        className={cn(classes.deleteIcon(), slotProps?.deleteIcon?.className)}
        onClick={handleDeleteIconClick}
      >
        {deleteElement}
      </span>
    </Component>
  );
};

export default Chip;
