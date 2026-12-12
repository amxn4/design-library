"use client";

import * as React from "react";
import MuiTextField, {
  type TextFieldProps as MuiTextFieldProps,
} from "@mui/material/TextField";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

type UncontrolledTextFieldProps = MuiTextFieldProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledTextFieldProps<T extends FieldValues> = Omit<
  MuiTextFieldProps,
  "name"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type TextFieldProps<T extends FieldValues = FieldValues> =
  | UncontrolledTextFieldProps
  | ControlledTextFieldProps<T>;

function isControlled<T extends FieldValues>(
  props: TextFieldProps<T>
): props is ControlledTextFieldProps<T> {
  return props.control !== undefined;
}

export function TextField<T extends FieldValues = FieldValues>(
  props: TextFieldProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, helperText, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { ref, value, onChange, onBlur },
          fieldState: { error },
        }) => (
          <MuiTextField
            {...rest}
            inputRef={ref}
            value={value ?? ""}
            onChange={onChange}
            onBlur={onBlur}
            error={!!error}
            helperText={error?.message ?? helperText}
          />
        )}
      />
    );
  }

  return <MuiTextField {...props} />;
}

TextField.displayName = "TextField";
