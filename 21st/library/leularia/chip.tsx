"use client";

import * as React from "react";
import MuiChip, { type ChipProps as MuiChipProps } from "@mui/material/Chip";
import Box from "@mui/material/Box";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Re-export single Chip ─────────────────────────────────────────────────────

export type ChipProps = MuiChipProps;
export { MuiChip as Chip };

// ─── ChipInput (tag input) ─────────────────────────────────────────────────────

type BaseChipInputProps = {
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  /** Maximum number of chips allowed */
  max?: number;
  chipProps?: Omit<MuiChipProps, "label" | "onDelete">;
};

type UncontrolledChipInputProps = BaseChipInputProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
};

type ControlledChipInputProps<T extends FieldValues> = BaseChipInputProps & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type ChipInputProps<T extends FieldValues = FieldValues> =
  | UncontrolledChipInputProps
  | ControlledChipInputProps<T>;

function isControlled<T extends FieldValues>(
  props: ChipInputProps<T>
): props is ControlledChipInputProps<T> {
  return props.control !== undefined;
}

function ChipInputCore({
  label,
  placeholder = "Add tag…",
  helperText,
  error,
  disabled,
  max,
  chipProps,
  value,
  onChange,
}: BaseChipInputProps & {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = React.useState("");

  const add = () => {
    const trimmed = input.trim();
    if (!trimmed || value.includes(trimmed)) return;
    if (max !== undefined && value.length >= max) return;
    onChange([...value, trimmed]);
    setInput("");
  };

  const remove = (chip: string) => onChange(value.filter((v) => v !== chip));

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    }
    if (e.key === "Backspace" && input === "" && value.length > 0) {
      remove(value[value.length - 1]!);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 0.75,
        alignItems: "center",
        minHeight: 44,
        px: 1.5,
        py: 0.75,
        border: "1px solid",
        borderColor: error ? "error.main" : "rgba(0,0,0,0.23)",
        borderRadius: 1,
        "&:focus-within": { borderColor: error ? "error.main" : "primary.main", borderWidth: 2 },
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {value.map((chip) => (
        <MuiChip
          key={chip}
          label={chip}
          size="small"
          onDelete={disabled ? undefined : () => remove(chip)}
          {...chipProps}
        />
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={value.length === 0 ? placeholder : ""}
        disabled={disabled || (max !== undefined && value.length >= max)}
        style={{
          border: "none",
          outline: "none",
          flex: 1,
          minWidth: 80,
          fontSize: "inherit",
          fontFamily: "inherit",
          background: "transparent",
          padding: "2px 4px",
        }}
      />
      {helperText && (
        <Box
          component="span"
          sx={{
            width: "100%",
            fontSize: "0.75rem",
            color: error ? "error.main" : "text.secondary",
            mt: 0.25,
          }}
        >
          {helperText}
        </Box>
      )}
    </Box>
  );
}

export function ChipInput<T extends FieldValues = FieldValues>(
  props: ChipInputProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, ...rest } = props;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <ChipInputCore
            {...rest}
            value={value ?? []}
            onChange={onChange}
            error={!!error}
            helperText={error?.message ?? rest.helperText}
          />
        )}
      />
    );
  }

  const {
    control: _c,
    name: _n,
    rules: _r,
    value: valueProp,
    defaultValue,
    onChange,
    ...rest
  } = props as UncontrolledChipInputProps;

  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? []);
  const controlled = valueProp !== undefined;

  const handleChange = (v: string[]) => {
    if (!controlled) setInternal(v);
    onChange?.(v);
  };

  return (
    <ChipInputCore
      {...rest}
      value={controlled ? (valueProp ?? []) : internal}
      onChange={handleChange}
    />
  );
}

ChipInput.displayName = "ChipInput";
