"use client";

import * as React from "react";
import { cn } from "tailwind-variants";
import IconButton, {
  type IconButtonProps,
} from "@/components/ui/checkbox-utils/icon-button";
import checkboxDefaultStyles from "./checkbox-utils/style";

const CheckboxChecked = (props: React.ComponentProps<"svg">) => (
  <svg
    aria-hidden={true}
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
  >
    <path
      d="M5 3.75h14A1.25 1.25 0 0 1 20.25 5v14A1.25 1.25 0 0 1 19 20.25H5A1.25 1.25 0 0 1 3.75 19V5A1.25 1.25 0 0 1 5 3.75ZM7.5 10.9l2.8 2.8 5.9-5.9 1.4 1.4-7.3 7.3-4.2-4.2 1.4-1.4Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
);

const CheckboxUnchecked = (props: React.ComponentProps<"svg">) => (
  <svg
    aria-hidden={true}
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
  >
    <path
      d="M5 3.75h14A1.25 1.25 0 0 1 20.25 5v14A1.25 1.25 0 0 1 19 20.25H5A1.25 1.25 0 0 1 3.75 19V5A1.25 1.25 0 0 1 5 3.75ZM5.25 5.25v13.5h13.5V5.25H5.25Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
);

type WithExtendedComponentProps = {
  "data-testId"?: string;
  "data-testid"?: string;
};

type CheckboxSlotProps = {
  base?: React.ComponentProps<"span"> & WithExtendedComponentProps;
};

export type CheckboxProps = {
  checked?: boolean;
  checkedIcon?: React.ReactNode;
  className?: string;
  color?: IconButtonProps["color"];
  defaultChecked?: boolean;
  disabled?: boolean;
  id?: string;
  onChange?: (
    event: React.ChangeEvent<HTMLInputElement>,
    checked: boolean,
  ) => void;
  size?: IconButtonProps["size"];
  slotProps?: CheckboxSlotProps;
  uncheckedIcon?: React.ReactNode;
} & Omit<
  React.ComponentPropsWithoutRef<"input">,
  | "checked"
  | "className"
  | "defaultChecked"
  | "disabled"
  | "id"
  | "onChange"
  | "size"
  | "color"
>;

const Checkbox = (props: CheckboxProps) => {
  const {
    checked,
    checkedIcon = <CheckboxChecked />,
    className,
    color,
    defaultChecked,
    disabled,
    id,
    onChange,
    size,
    slotProps,
    uncheckedIcon = <CheckboxUnchecked />,
    ...rest
  } = props;

  const isControlled = typeof checked === "boolean";

  const [localChecked, setLocalChecked] = React.useState(!!defaultChecked);

  const isChecked = isControlled ? (checked as boolean) : localChecked;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextChecked = event.currentTarget.checked;
    if (!isControlled) {
      setLocalChecked(nextChecked);
    }
    onChange?.(event, nextChecked);
  };

  const classes = checkboxDefaultStyles({
    checked: isChecked,
    disabled,
  });

  return (
    <IconButton
      {...slotProps?.base}
      as="span"
      className={cn(classes.base(), slotProps?.base?.className)}
      color={color}
      size={size}
      disabled={disabled}
    >
      {isChecked ? checkedIcon : uncheckedIcon}
      <input
        {...rest}
        id={id}
        type="checkbox"
        checked={isChecked}
        onChange={handleChange}
        disabled={disabled}
        className={cn(classes.input(), className)}
      />
    </IconButton>
  );
};

export default Checkbox;
