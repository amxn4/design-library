"use client";

import * as React from "react";
import MuiCheckbox, {
  type CheckboxProps as MuiCheckboxProps,
} from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Types ─────────────────────────────────────────────────────────────────────

type UncontrolledCheckboxProps = MuiCheckboxProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
  label?: React.ReactNode;
  helperText?: string;
};

type ControlledCheckboxProps<T extends FieldValues> = Omit<
  MuiCheckboxProps,
  "name"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  label?: React.ReactNode;
  helperText?: string;
};

export type CheckboxProps<T extends FieldValues = FieldValues> =
  | UncontrolledCheckboxProps
  | ControlledCheckboxProps<T>;

// ─── CheckboxGroup types ────────────────────────────────────────────────────────

export interface CheckboxGroupOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  options: CheckboxGroupOption[];
  value?: string[];
  onChange?: (value: string[]) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  row?: boolean;
  disabled?: boolean;
}

// ─── Type guard ────────────────────────────────────────────────────────────────

function isControlled<T extends FieldValues>(
  props: CheckboxProps<T>
): props is ControlledCheckboxProps<T> {
  return props.control !== undefined;
}

// ─── Checkbox ──────────────────────────────────────────────────────────────────

export function Checkbox<T extends FieldValues = FieldValues>(
  props: CheckboxProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, label, helperText, ...rest } = props;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { ref, value, onChange, onBlur }, fieldState: { error } }) => (
          <FormControl error={!!error}>
            <FormControlLabel
              label={label ?? ""}
              control={
                <MuiCheckbox
                  {...rest}
                  inputRef={ref}
                  checked={!!value}
                  onChange={(e) => onChange(e.target.checked)}
                  onBlur={onBlur}
                />
              }
            />
            {(error?.message ?? helperText) && (
              <FormHelperText>{error?.message ?? helperText}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    );
  }

  const { label, helperText, ...rest } = props as UncontrolledCheckboxProps;

  if (label !== undefined) {
    return (
      <FormControl>
        <FormControlLabel label={label} control={<MuiCheckbox {...rest} />} />
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    );
  }

  return <MuiCheckbox {...(rest as MuiCheckboxProps)} />;
}

Checkbox.displayName = "Checkbox";

// ─── CheckboxGroup ─────────────────────────────────────────────────────────────

export function CheckboxGroup({
  options,
  value = [],
  onChange,
  label,
  helperText,
  error,
  row,
  disabled,
}: CheckboxGroupProps) {
  const handleChange = (optValue: string, checked: boolean) => {
    if (!onChange) return;
    onChange(
      checked ? [...value, optValue] : value.filter((v) => v !== optValue)
    );
  };

  return (
    <FormControl error={error} disabled={disabled}>
      {label && <FormLabel>{label}</FormLabel>}
      <FormGroup row={row}>
        {options.map((opt) => (
          <FormControlLabel
            key={opt.value}
            label={opt.label}
            disabled={opt.disabled}
            control={
              <MuiCheckbox
                checked={value.includes(opt.value)}
                onChange={(e) => handleChange(opt.value, e.target.checked)}
              />
            }
          />
        ))}
      </FormGroup>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

CheckboxGroup.displayName = "CheckboxGroup";

// ─── CheckboxCard ──────────────────────────────────────────────────────────────

export interface CheckboxCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Width of the card. Defaults to "100%". */
  width?: string | number;
}

export function CheckboxCard({
  title,
  description,
  icon,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  width = "100%",
}: CheckboxCardProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);
  const isChecked = checked !== undefined ? checked : internalChecked;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    if (checked === undefined) setInternalChecked(next);
    onChange?.(next);
  };

  return (
    <Box
      component="label"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        p: 2,
        width,
        border: "1px solid",
        borderColor: isChecked ? "primary.main" : "divider",
        borderRadius: 1,
        cursor: disabled ? "not-allowed" : "pointer",
        bgcolor: isChecked ? "primary.50" : "background.paper",
        transition: "border-color 0.15s, background-color 0.15s",
        opacity: disabled ? 0.5 : 1,
        "&:hover": disabled
          ? {}
          : { borderColor: isChecked ? "primary.dark" : "text.secondary" },
        userSelect: "none",
      }}
    >
      {icon && (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            bgcolor: "action.hover",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: isChecked ? "primary.main" : "text.secondary",
          }}
        >
          {icon}
        </Box>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" fontWeight={600} lineHeight={1.4}>
          {title}
        </Typography>
        {description && (
          <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.4}>
            {description}
          </Typography>
        )}
      </Box>
      <MuiCheckbox
        checked={isChecked}
        onChange={handleChange}
        disabled={disabled}
        sx={{ p: 0, ml: 1, flexShrink: 0 }}
      />
    </Box>
  );
}

CheckboxCard.displayName = "CheckboxCard";

// ─── CheckboxCardGroup ─────────────────────────────────────────────────────────

export interface CheckboxCardOption {
  value: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface CheckboxCardGroupProps {
  options: CheckboxCardOption[];
  value?: string[];
  onChange?: (value: string[]) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  /** Direction of card layout. Defaults to "column". */
  direction?: "column" | "row";
}

export function CheckboxCardGroup({
  options,
  value = [],
  onChange,
  label,
  helperText,
  error,
  disabled,
  direction = "column",
}: CheckboxCardGroupProps) {
  const handleChange = (optValue: string, checked: boolean) => {
    if (!onChange) return;
    onChange(
      checked ? [...value, optValue] : value.filter((v) => v !== optValue)
    );
  };

  return (
    <FormControl error={error} disabled={disabled} sx={{ width: "100%" }}>
      {label && <FormLabel sx={{ mb: 1 }}>{label}</FormLabel>}
      <Box sx={{ display: "flex", flexDirection: direction, gap: 1 }}>
        {options.map((opt) => (
          <CheckboxCard
            key={opt.value}
            title={opt.title}
            description={opt.description}
            icon={opt.icon}
            checked={value.includes(opt.value)}
            onChange={(checked) => handleChange(opt.value, checked)}
            disabled={disabled || opt.disabled}
            width={direction === "row" ? "auto" : "100%"}
          />
        ))}
      </Box>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

CheckboxCardGroup.displayName = "CheckboxCardGroup";

// ─── CheckboxListGroup (row list style with dividers) ──────────────────────────

export interface CheckboxListOption {
  value: string;
  label: React.ReactNode;
  /** Small badge shown next to the label */
  badge?: React.ReactNode;
  /** Right-aligned secondary text */
  secondaryLabel?: React.ReactNode;
  disabled?: boolean;
}

export interface CheckboxListGroupProps {
  options: CheckboxListOption[];
  value?: string[];
  onChange?: (value: string[]) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
}

export function CheckboxListGroup({
  options,
  value = [],
  onChange,
  label,
  helperText,
  error,
  disabled,
}: CheckboxListGroupProps) {
  const toggle = (optValue: string, checked: boolean) => {
    if (!onChange) return;
    onChange(checked ? [...value, optValue] : value.filter((v) => v !== optValue));
  };

  return (
    <FormControl error={error} disabled={disabled} sx={{ width: "100%" }}>
      {label && <FormLabel sx={{ mb: 1 }}>{label}</FormLabel>}
      <Box
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        {options.map((opt, i) => {
          const isChecked = value.includes(opt.value);
          const isDisabled = disabled || opt.disabled;
          return (
            <Box
              key={opt.value}
              component="label"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.5,
                cursor: isDisabled ? "not-allowed" : "pointer",
                bgcolor: isChecked ? "action.selected" : "background.paper",
                borderTop: i > 0 ? "1px solid" : "none",
                borderColor: "divider",
                transition: "background-color 0.15s",
                opacity: isDisabled ? 0.5 : 1,
                "&:hover": isDisabled || isChecked ? {} : { bgcolor: "action.hover" },
                userSelect: "none",
              }}
            >
              <MuiCheckbox
                checked={isChecked}
                onChange={(e) => toggle(opt.value, e.target.checked)}
                disabled={isDisabled}
                sx={{ p: 0, flexShrink: 0 }}
              />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={isChecked ? 600 : 400}>
                  {opt.label}
                </Typography>
                {opt.badge && (
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      px: 1,
                      py: 0.25,
                      borderRadius: "999px",
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "background.paper",
                    }}
                  >
                    <Typography variant="caption" fontWeight={600} lineHeight={1.4}>
                      {opt.badge}
                    </Typography>
                  </Box>
                )}
              </Box>
              {opt.secondaryLabel && (
                <Typography
                  variant="body2"
                  color={opt.disabled ? "text.disabled" : "text.secondary"}
                  sx={{ flexShrink: 0, ml: "auto" }}
                >
                  {opt.secondaryLabel}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

CheckboxListGroup.displayName = "CheckboxListGroup";
