"use client";

import * as React from "react";
import MuiSlider, {
  type SliderProps as MuiSliderProps,
} from "@mui/material/Slider";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import MuiTypography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Types ─────────────────────────────────────────────────────────────────────

type BaseSliderProps = MuiSliderProps & {
  label?: string;
  helperText?: string;
  /** When true the slider represents a range with two thumbs [start, end] */
  range?: boolean;
};

type UncontrolledSliderProps = BaseSliderProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledSliderProps<T extends FieldValues> = Omit<BaseSliderProps, "name"> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type SliderProps<T extends FieldValues = FieldValues> =
  | UncontrolledSliderProps
  | ControlledSliderProps<T>;

function isControlled<T extends FieldValues>(
  props: SliderProps<T>
): props is ControlledSliderProps<T> {
  return props.control !== undefined;
}

// ─── Wrapper ───────────────────────────────────────────────────────────────────

function SliderWrapper({
  label,
  helperText,
  error,
  range,
  children,
}: {
  label?: string;
  helperText?: string;
  error?: boolean;
  range?: boolean;
  children: React.ReactNode;
}) {
  return (
    <FormControl error={error} fullWidth>
      {label && (
        <MuiTypography variant="body2" fontWeight={500} mb={1}>
          {label}
        </MuiTypography>
      )}
      <Box sx={{ px: 1 }}>{children}</Box>
      {helperText && <FormHelperText sx={{ mx: 0 }}>{helperText}</FormHelperText>}
    </FormControl>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Slider<T extends FieldValues = FieldValues>(
  props: SliderProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, label, helperText, range, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { value, onChange },
          fieldState: { error },
        }) => {
          const defaultVal = range ? [rest.min ?? 0, rest.max ?? 100] : (rest.min ?? 0);
          return (
            <SliderWrapper
              label={label}
              helperText={error?.message ?? helperText}
              error={!!error}
              range={range}
            >
              <MuiSlider
                {...rest}
                value={value ?? defaultVal}
                onChange={(_e, newValue) => onChange(newValue)}
              />
            </SliderWrapper>
          );
        }}
      />
    );
  }

  const { control: _c, name: _n, rules: _r, label, helperText, range, ...rest } =
    props as UncontrolledSliderProps;

  return (
    <SliderWrapper label={label} helperText={helperText} range={range}>
      <MuiSlider {...rest} />
    </SliderWrapper>
  );
}

Slider.displayName = "Slider";
