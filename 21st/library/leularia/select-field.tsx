"use client";

import * as React from "react";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MuiSelect, { type SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormHelperText from "@mui/material/FormHelperText";
import Divider from "@mui/material/Divider";
import MuiChip from "@mui/material/Chip";
import MuiCheckbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import MuiButton from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import type { SelectProps as MuiSelectProps } from "@mui/material/Select";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface SelectOption {
  value: string | number;
  label: React.ReactNode;
  disabled?: boolean;
}

/**
 * `"default"` — standard text display
 * `"chips"`   — selected values rendered as deletable chips (multiple only)
 * `"checkbox"` — dropdown items have checkboxes (multiple only)
 */
export type MultipleVariant = "default" | "chips" | "checkbox";

type BaseSelectProps = {
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "small" | "medium";
  variant?: "outlined" | "filled" | "standard";
  multiple?: boolean;
  /** Controls how multiple selections are displayed / selected */
  multipleVariant?: MultipleVariant;
  /** Label for the "Add new" button at the top of the dropdown */
  addNewLabel?: string;
  /** Called when the "Add new" button is clicked */
  onAddNewClick?: () => void;
  selectProps?: Omit<MuiSelectProps, "value" | "onChange" | "multiple">;
};

type UncontrolledSelectFieldProps = BaseSelectProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
  value?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  defaultValue?: string | number | (string | number)[];
};

type ControlledSelectFieldProps<T extends FieldValues> = BaseSelectProps & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
};

export type SelectFieldProps<T extends FieldValues = FieldValues> =
  | UncontrolledSelectFieldProps
  | ControlledSelectFieldProps<T>;

function isControlled<T extends FieldValues>(
  props: SelectFieldProps<T>
): props is ControlledSelectFieldProps<T> {
  return props.control !== undefined;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const uid = (name?: string) => `select-label-${name ?? "field"}`;

function isEmpty(v: string | number | (string | number)[]): boolean {
  return Array.isArray(v) ? v.length === 0 : v === "";
}

function labelFor(options: SelectOption[], val: string | number): React.ReactNode {
  return options.find((o) => o.value === val)?.label ?? String(val);
}

// ─── SelectCore ────────────────────────────────────────────────────────────────

function SelectCore({
  options,
  label,
  placeholder,
  helperText,
  error,
  required,
  disabled,
  fullWidth = false,
  size = "medium",
  variant = "outlined",
  multiple = false,
  multipleVariant = "default",
  addNewLabel,
  onAddNewClick,
  selectProps,
  value,
  onChange,
  defaultValue,
  name,
  inputRef,
  onBlur,
}: BaseSelectProps & {
  value?: string | number | (string | number)[];
  defaultValue?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  name?: string;
  inputRef?: React.Ref<unknown>;
  onBlur?: () => void;
}) {
  const id = uid(name);
  const emptyVal = multiple ? [] : "";

  const [internal, setInternal] = React.useState<string | number | (string | number)[]>(
    defaultValue ?? emptyVal
  );

  const externallyControlled = value !== undefined;
  const displayValue = externallyControlled ? value! : internal;

  const handleChange = (e: SelectChangeEvent<unknown>) => {
    const next = e.target.value as string | number | (string | number)[];
    if (!externallyControlled) setInternal(next);
    onChange?.(next);
  };

  // Remove a single chip from multi-select
  const removeChip = (val: string | number) => {
    const next = (displayValue as (string | number)[]).filter((v) => v !== val);
    if (!externallyControlled) setInternal(next);
    onChange?.(next);
  };

  // ── Derive "is empty" to decide label shrink ──
  const hasValue = !isEmpty(displayValue);
  // Label must always be shrunk when placeholder is shown so they don't overlap
  const labelShrink = !!placeholder || hasValue;

  // ── renderValue ──
  const renderValue = React.useMemo(() => {
    // Empty + placeholder
    if (!hasValue && placeholder) {
      return () => <span style={{ color: "rgba(0,0,0,0.38)" }}>{placeholder}</span>;
    }

    // Multiple chips — used for both "chips" and "checkbox" variants
    if (multiple && (multipleVariant === "chips" || multipleVariant === "checkbox") && hasValue) {
      return (selected: unknown) => (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, my: -0.25 }}>
          {(selected as (string | number)[]).map((val) => (
            <MuiChip
              key={val}
              label={labelFor(options, val)}
              size="small"
              onDelete={disabled ? undefined : (e) => { e.stopPropagation(); removeChip(val); }}
              onMouseDown={(e) => e.stopPropagation()}
            />
          ))}
        </Box>
      );
    }

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasValue, placeholder, multiple, multipleVariant, displayValue, disabled]);

  return (
    <FormControl
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      error={error}
      required={required}
      disabled={disabled}
    >
      {label && (
        <InputLabel
          id={id}
          shrink={labelShrink}
        >
          {label}
        </InputLabel>
      )}

      <MuiSelect
        {...selectProps}
        labelId={label ? id : undefined}
        label={label}
        // When shrunk via placeholder we must tell the outlined notch to open
        notched={variant === "outlined" ? labelShrink : undefined}
        value={displayValue}
        onChange={handleChange}
        onBlur={onBlur}
        inputRef={inputRef}
        multiple={multiple}
        displayEmpty={!!placeholder}
        renderValue={renderValue}
      >
        {/* Add-new button */}
        {addNewLabel && [
          <MenuItem
            key="__add_new__"
            disableRipple
            sx={{ p: 0 }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <MuiButton
              fullWidth
              variant="text"
              size="small"
              sx={{ justifyContent: "flex-start", px: 2, py: 0.75, fontWeight: 600 }}
              onClick={(e) => {
                e.stopPropagation();
                onAddNewClick?.();
              }}
            >
              + {addNewLabel}
            </MuiButton>
          </MenuItem>,
          <Divider key="__divider__" />,
        ]}

        {/* Options */}
        {options.map((opt) => {
          const selected =
            multiple
              ? (displayValue as (string | number)[]).includes(opt.value)
              : displayValue === opt.value;

          return (
            <MenuItem key={opt.value} value={opt.value} disabled={opt.disabled}>
              {multiple && multipleVariant === "checkbox" && (
                <MuiCheckbox
                  checked={selected}
                  size="small"
                  sx={{ py: 0, pl: 0, pr: 1 }}
                  tabIndex={-1}
                  disableRipple
                />
              )}
              {multiple && multipleVariant === "checkbox" ? (
                <ListItemText primary={opt.label} />
              ) : (
                opt.label
              )}
            </MenuItem>
          );
        })}
      </MuiSelect>

      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

// ─── Public component ──────────────────────────────────────────────────────────

export function SelectField<T extends FieldValues = FieldValues>(
  props: SelectFieldProps<T>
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
          <SelectCore
            {...rest}
            name={name}
            inputRef={ref}
            value={value ?? (rest.multiple ? [] : "")}
            onChange={onChange}
            onBlur={onBlur}
            error={!!error}
            helperText={error?.message ?? helperText}
          />
        )}
      />
    );
  }

  const { control: _c, name, rules: _r, value, onChange, defaultValue, ...rest } =
    props as UncontrolledSelectFieldProps;

  return (
    <SelectCore
      {...rest}
      name={name}
      value={value}
      onChange={onChange}
      defaultValue={defaultValue}
    />
  );
}

SelectField.displayName = "SelectField";
