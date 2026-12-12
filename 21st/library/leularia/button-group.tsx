"use client";

import * as React from "react";
import MuiButtonGroup, {
  type ButtonGroupProps as MuiButtonGroupProps,
} from "@mui/material/ButtonGroup";
import MuiButton from "@mui/material/Button";
import MuiToggleButtonGroup, {
  type ToggleButtonGroupProps as MuiToggleButtonGroupProps,
} from "@mui/material/ToggleButtonGroup";
import MuiToggleButton from "@mui/material/ToggleButton";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── ButtonGroup ───────────────────────────────────────────────────────────────

export interface ButtonGroupItem {
  label: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export interface ButtonGroupProps extends Omit<MuiButtonGroupProps, "children"> {
  items: ButtonGroupItem[];
}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroup({ items, ...props }, ref) {
    return (
      <MuiButtonGroup ref={ref} {...props}>
        {items.map((item, i) => (
          <MuiButton
            key={i}
            onClick={item.onClick}
            disabled={item.disabled}
            startIcon={item.startIcon}
            endIcon={item.endIcon}
          >
            {item.label}
          </MuiButton>
        ))}
      </MuiButtonGroup>
    );
  }
);

ButtonGroup.displayName = "ButtonGroup";

// ─── ToggleButtonGroup ────────────────────────────────────────────────────────

export interface ToggleOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
}

type BaseToggleGroupProps = {
  options: ToggleOption[];
  /** When false, multiple values can be selected simultaneously */
  exclusive?: boolean;
  label?: string;
  size?: "small" | "medium" | "large";
  orientation?: "horizontal" | "vertical";
  color?: MuiToggleButtonGroupProps["color"];
  fullWidth?: boolean;
  disabled?: boolean;
};

type UncontrolledToggleGroupProps = BaseToggleGroupProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  defaultValue?: string | string[];
};

type ControlledToggleGroupProps<T extends FieldValues> = BaseToggleGroupProps & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type ToggleGroupProps<T extends FieldValues = FieldValues> =
  | UncontrolledToggleGroupProps
  | ControlledToggleGroupProps<T>;

function isControlled<T extends FieldValues>(
  props: ToggleGroupProps<T>
): props is ControlledToggleGroupProps<T> {
  return props.control !== undefined;
}

function ToggleCore({
  options,
  exclusive = true,
  size = "medium",
  orientation = "horizontal",
  color = "primary",
  fullWidth = false,
  disabled = false,
  value,
  onChange,
}: BaseToggleGroupProps & {
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
}) {
  const handleChange = (
    _: React.MouseEvent<HTMLElement>,
    newValue: string | string[]
  ) => {
    onChange?.(newValue);
  };

  return (
    <MuiToggleButtonGroup
      exclusive={exclusive}
      value={value}
      onChange={handleChange}
      size={size}
      orientation={orientation}
      color={color}
      fullWidth={fullWidth}
      disabled={disabled}
    >
      {options.map((opt) => (
        <MuiToggleButton key={opt.value} value={opt.value} disabled={opt.disabled}>
          {opt.icon && (
            <span style={{ display: "flex", marginRight: opt.label ? 6 : 0 }}>
              {opt.icon}
            </span>
          )}
          {opt.label}
        </MuiToggleButton>
      ))}
    </MuiToggleButtonGroup>
  );
}

export function ToggleGroup<T extends FieldValues = FieldValues>(
  props: ToggleGroupProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange } }) => (
          <ToggleCore
            {...rest}
            value={value ?? (rest.exclusive === false ? [] : "")}
            onChange={onChange}
          />
        )}
      />
    );
  }

  const { control: _c, name: _n, rules: _r, value, onChange, defaultValue, ...rest } =
    props as UncontrolledToggleGroupProps;

  const [internal, setInternal] = React.useState<string | string[]>(
    defaultValue ?? (rest.exclusive === false ? [] : "")
  );

  const controlled = value !== undefined;
  const handleChange = (v: string | string[]) => {
    if (!controlled) setInternal(v);
    onChange?.(v);
  };

  return (
    <ToggleCore
      {...rest}
      value={controlled ? value : internal}
      onChange={handleChange}
    />
  );
}

ToggleGroup.displayName = "ToggleGroup";
