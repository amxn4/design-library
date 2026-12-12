"use client";

import * as React from "react";
import MuiRating, {
  type RatingProps as MuiRatingProps,
} from "@mui/material/Rating";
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

type BaseRatingProps = Omit<MuiRatingProps, "name"> & {
  label?: string;
  helperText?: string;
};

type UncontrolledRatingProps = BaseRatingProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledRatingProps<T extends FieldValues> = BaseRatingProps & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type RatingProps<T extends FieldValues = FieldValues> =
  | UncontrolledRatingProps
  | ControlledRatingProps<T>;

function isControlled<T extends FieldValues>(
  props: RatingProps<T>
): props is ControlledRatingProps<T> {
  return props.control !== undefined;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function Rating<T extends FieldValues = FieldValues>(
  props: RatingProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, label, helperText, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { value, onChange },
          fieldState: { error },
        }) => (
          <FormControl error={!!error}>
            {label && (
              <MuiTypography variant="body2" fontWeight={500} mb={0.5}>
                {label}
              </MuiTypography>
            )}
            <MuiRating
              {...rest}
              name={name}
              value={value ?? null}
              onChange={(_e, newValue) => onChange(newValue)}
            />
            {(error?.message ?? helperText) && (
              <FormHelperText>{error?.message ?? helperText}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    );
  }

  const { control: _c, name, rules: _r, label, helperText, ...rest } =
    props as UncontrolledRatingProps;

  return (
    <Box>
      {label && (
        <MuiTypography variant="body2" fontWeight={500} mb={0.5}>
          {label}
        </MuiTypography>
      )}
      <MuiRating {...rest} name={name} />
      {helperText && (
        <FormHelperText sx={{ mx: 0 }}>{helperText}</FormHelperText>
      )}
    </Box>
  );
}

Rating.displayName = "Rating";
