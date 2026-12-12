"use client";

import * as React from "react";
import MuiTextField, {
  type TextFieldProps as MuiTextFieldProps,
} from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MuiIconButton from "@mui/material/IconButton";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Default eye icons ──────────────────────────────────────────────────────────

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// ─── Types ─────────────────────────────────────────────────────────────────────

type BasePasswordProps = Omit<MuiTextFieldProps, "type"> & {
  /** Custom icon shown when password is visible (eye-off) */
  eyeIcon?: React.ReactNode;
  /** Custom icon shown when password is hidden (eye) */
  eyeOffIcon?: React.ReactNode;
};

type UncontrolledPasswordFieldProps = BasePasswordProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledPasswordFieldProps<T extends FieldValues> = Omit<
  BasePasswordProps,
  "name"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type PasswordFieldProps<T extends FieldValues = FieldValues> =
  | UncontrolledPasswordFieldProps
  | ControlledPasswordFieldProps<T>;

function isControlled<T extends FieldValues>(
  props: PasswordFieldProps<T>
): props is ControlledPasswordFieldProps<T> {
  return props.control !== undefined;
}

// ─── Internal field ────────────────────────────────────────────────────────────

function PasswordCore({
  eyeIcon,
  eyeOffIcon,
  InputProps,
  ...rest
}: BasePasswordProps) {
  const [show, setShow] = React.useState(false);

  const toggle = () => setShow((v) => !v);

  return (
    <MuiTextField
      {...rest}
      type={show ? "text" : "password"}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment position="end">
            <MuiIconButton
              onClick={toggle}
              edge="end"
              size="small"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show
                ? (eyeOffIcon ?? <EyeOffIcon />)
                : (eyeIcon ?? <EyeIcon />)}
            </MuiIconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function PasswordField<T extends FieldValues = FieldValues>(
  props: PasswordFieldProps<T>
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
          <PasswordCore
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

  const { control: _c, name: _n, rules: _r, ...rest } =
    props as UncontrolledPasswordFieldProps;
  return <PasswordCore {...rest} />;
}

PasswordField.displayName = "PasswordField";
