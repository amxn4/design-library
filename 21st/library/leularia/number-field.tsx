"use client";

import * as React from "react";
import MuiTextField, {
  type TextFieldProps as MuiTextFieldProps,
} from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MuiIconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Icons ─────────────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

// ─── Types ─────────────────────────────────────────────────────────────────────

type BaseNumberProps = Omit<MuiTextFieldProps, "type"> & {
  min?: number;
  max?: number;
  step?: number;
  /** Hide the increment / decrement stepper buttons */
  hideStepper?: boolean;
};

type UncontrolledNumberFieldProps = BaseNumberProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledNumberFieldProps<T extends FieldValues> = Omit<
  BaseNumberProps,
  "name"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type NumberFieldProps<T extends FieldValues = FieldValues> =
  | UncontrolledNumberFieldProps
  | ControlledNumberFieldProps<T>;

function isControlled<T extends FieldValues>(
  props: NumberFieldProps<T>
): props is ControlledNumberFieldProps<T> {
  return props.control !== undefined;
}

// ─── Stepper adornment ─────────────────────────────────────────────────────────

function Stepper({
  onDecrement,
  onIncrement,
  disabled,
}: {
  onDecrement: () => void;
  onIncrement: () => void;
  disabled?: boolean;
}) {
  return (
    <InputAdornment position="end">
      <Box sx={{ display: "flex", flexDirection: "column", mr: -0.5 }}>
        <MuiIconButton
          size="small"
          onClick={onIncrement}
          disabled={disabled}
          tabIndex={-1}
          aria-label="increment"
          sx={{ p: 0.25 }}
        >
          <PlusIcon />
        </MuiIconButton>
        <MuiIconButton
          size="small"
          onClick={onDecrement}
          disabled={disabled}
          tabIndex={-1}
          aria-label="decrement"
          sx={{ p: 0.25 }}
        >
          <MinusIcon />
        </MuiIconButton>
      </Box>
    </InputAdornment>
  );
}

// ─── Core (uncontrolled) ───────────────────────────────────────────────────────

function NumberCore({
  min,
  max,
  step = 1,
  hideStepper = false,
  InputProps,
  value: valueProp,
  defaultValue,
  onChange,
  disabled,
  ...rest
}: BaseNumberProps & {
  value?: number | string;
  defaultValue?: number | string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const [internalValue, setInternalValue] = React.useState<string>(
    String(valueProp ?? defaultValue ?? "")
  );

  const controlled = valueProp !== undefined;
  const displayValue = controlled ? String(valueProp) : internalValue;

  const clamp = (n: number) => {
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setInternalValue(e.target.value);
    onChange?.(e);
  };

  const adjust = (delta: number) => {
    const current = parseFloat(displayValue) || 0;
    const next = clamp(current + delta);
    const syntheticEvent = {
      target: { value: String(next) },
    } as React.ChangeEvent<HTMLInputElement>;
    if (!controlled) setInternalValue(String(next));
    onChange?.(syntheticEvent);
  };

  return (
    <MuiTextField
      {...rest}
      type="number"
      value={displayValue}
      onChange={handleChange}
      disabled={disabled}
      inputProps={{ min, max, step, ...rest.inputProps }}
      InputProps={{
        ...InputProps,
        ...((!hideStepper) && {
          endAdornment: (
            <Stepper
              onIncrement={() => adjust(step)}
              onDecrement={() => adjust(-step)}
              disabled={disabled}
            />
          ),
        }),
        sx: {
          "& input[type=number]": {
            MozAppearance: "textfield",
          },
          "& input[type=number]::-webkit-outer-spin-button": {
            WebkitAppearance: "none",
            margin: 0,
          },
          "& input[type=number]::-webkit-inner-spin-button": {
            WebkitAppearance: "none",
            margin: 0,
          },
          ...InputProps?.sx,
        },
      }}
    />
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function NumberField<T extends FieldValues = FieldValues>(
  props: NumberFieldProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, helperText, min, max, step, hideStepper, InputProps, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { ref, value, onChange, onBlur },
          fieldState: { error },
        }) => {
          const clamp = (n: number) => {
            if (min !== undefined && n < min) return min;
            if (max !== undefined && n > max) return max;
            return n;
          };

          const adjust = (delta: number) => {
            const current = parseFloat(String(value ?? 0)) || 0;
            onChange(clamp(current + (step ?? 1)));
          };

          return (
            <MuiTextField
              {...rest}
              type="number"
              inputRef={ref}
              value={value ?? ""}
              onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
              onBlur={onBlur}
              error={!!error}
              helperText={error?.message ?? helperText}
              inputProps={{ min, max, step, ...rest.inputProps }}
              InputProps={{
                ...InputProps,
                ...((!hideStepper) && {
                  endAdornment: (
                    <Stepper
                      onIncrement={() => adjust(step ?? 1)}
                      onDecrement={() => adjust(-(step ?? 1))}
                      disabled={rest.disabled}
                    />
                  ),
                }),
                sx: {
                  "& input[type=number]": { MozAppearance: "textfield" },
                  "& input[type=number]::-webkit-outer-spin-button": { WebkitAppearance: "none", margin: 0 },
                  "& input[type=number]::-webkit-inner-spin-button": { WebkitAppearance: "none", margin: 0 },
                  ...InputProps?.sx,
                },
              }}
            />
          );
        }}
      />
    );
  }

  const { control: _c, name: _n, rules: _r, ...rest } =
    props as UncontrolledNumberFieldProps;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <NumberCore {...(rest as any)} />;
}

NumberField.displayName = "NumberField";
