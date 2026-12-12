"use client";

import * as React from "react";
import MuiRadio, {
  type RadioProps as MuiRadioProps,
} from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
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

export interface RadioOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

type UncontrolledRadioGroupProps = {
  control?: undefined;
  name?: string;
  rules?: undefined;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  row?: boolean;
  disabled?: boolean;
  radioProps?: MuiRadioProps;
};

type ControlledRadioGroupProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  options: RadioOption[];
  label?: string;
  helperText?: string;
  row?: boolean;
  disabled?: boolean;
  radioProps?: MuiRadioProps;
};

export type RadioGroupProps<T extends FieldValues = FieldValues> =
  | UncontrolledRadioGroupProps
  | ControlledRadioGroupProps<T>;

// ─── Type guard ────────────────────────────────────────────────────────────────

function isControlled<T extends FieldValues>(
  props: RadioGroupProps<T>
): props is ControlledRadioGroupProps<T> {
  return props.control !== undefined;
}

// ─── RadioGroup ────────────────────────────────────────────────────────────────

export function RadioGroupField<T extends FieldValues = FieldValues>(
  props: RadioGroupProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, options, label, helperText, row, disabled, radioProps } = props;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
          <FormControl error={!!error} disabled={disabled}>
            {label && <FormLabel>{label}</FormLabel>}
            <RadioGroup row={row} value={value ?? ""} onChange={(e) => onChange(e.target.value)} onBlur={onBlur}>
              {options.map((opt) => (
                <FormControlLabel
                  key={opt.value}
                  value={opt.value}
                  label={opt.label}
                  disabled={opt.disabled}
                  control={<MuiRadio {...radioProps} />}
                />
              ))}
            </RadioGroup>
            {(error?.message ?? helperText) && (
              <FormHelperText>{error?.message ?? helperText}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    );
  }

  const { options, value, onChange, label, helperText, error, row, disabled, radioProps } =
    props as UncontrolledRadioGroupProps;

  return (
    <FormControl error={error} disabled={disabled}>
      {label && <FormLabel>{label}</FormLabel>}
      <RadioGroup
        row={row}
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
      >
        {options.map((opt) => (
          <FormControlLabel
            key={opt.value}
            value={opt.value}
            label={opt.label}
            disabled={opt.disabled}
            control={<MuiRadio {...radioProps} />}
          />
        ))}
      </RadioGroup>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

RadioGroupField.displayName = "RadioGroupField";

// ─── Standalone Radio (for custom layouts) ─────────────────────────────────────

export { MuiRadio as Radio };
export type { MuiRadioProps as RadioProps };

// ─── RadioCard ─────────────────────────────────────────────────────────────────

export interface RadioCardOption {
  value: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioCardGroupProps<T extends FieldValues = FieldValues> {
  options: RadioCardOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  /** Direction of card layout. Defaults to "column". */
  direction?: "column" | "row";
  // RHF
  control?: Control<T>;
  name?: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
}

function RadioCardGroupBase({
  options,
  value = "",
  onChange,
  label,
  helperText,
  error,
  disabled,
  direction = "column",
}: Omit<RadioCardGroupProps, "control" | "name" | "rules">) {
  return (
    <FormControl error={error} disabled={disabled} sx={{ width: "100%" }}>
      {label && <FormLabel sx={{ mb: 1 }}>{label}</FormLabel>}
      <Box sx={{ display: "flex", flexDirection: direction, gap: 1 }}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          const isDisabled = disabled || opt.disabled;
          return (
            <Box
              key={opt.value}
              component="label"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                p: 2,
                flex: direction === "row" ? 1 : undefined,
                border: "1px solid",
                borderColor: isSelected ? "primary.main" : "divider",
                borderRadius: 1,
                cursor: isDisabled ? "not-allowed" : "pointer",
                bgcolor: isSelected ? "primary.50" : "background.paper",
                transition: "border-color 0.15s, background-color 0.15s",
                opacity: isDisabled ? 0.5 : 1,
                "&:hover": isDisabled
                  ? {}
                  : { borderColor: isSelected ? "primary.dark" : "text.secondary" },
                userSelect: "none",
              }}
            >
              {opt.icon && (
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
                    color: isSelected ? "primary.main" : "text.secondary",
                  }}
                >
                  {opt.icon}
                </Box>
              )}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} lineHeight={1.4}>
                  {opt.title}
                </Typography>
                {opt.description && (
                  <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.4}>
                    {opt.description}
                  </Typography>
                )}
              </Box>
              <MuiRadio
                value={opt.value}
                checked={isSelected}
                onChange={() => onChange?.(opt.value)}
                disabled={isDisabled}
                sx={{ p: 0, ml: 1, flexShrink: 0 }}
              />
            </Box>
          );
        })}
      </Box>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}

export function RadioCardGroup<T extends FieldValues = FieldValues>(
  props: RadioCardGroupProps<T>
) {
  if (props.control !== undefined) {
    const { control, name, rules, options, label, helperText, error, disabled, direction } = props;
    return (
      <Controller
        control={control}
        name={name!}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error: fieldError } }) => (
          <RadioCardGroupBase
            options={options}
            value={value ?? ""}
            onChange={onChange}
            label={label}
            helperText={fieldError?.message ?? helperText}
            error={!!fieldError}
            disabled={disabled}
            direction={direction}
          />
        )}
      />
    );
  }

  const { options, value, onChange, label, helperText, error, disabled, direction } = props;
  return (
    <RadioCardGroupBase
      options={options}
      value={value}
      onChange={onChange}
      label={label}
      helperText={helperText}
      error={error}
      disabled={disabled}
      direction={direction}
    />
  );
}

RadioCardGroup.displayName = "RadioCardGroup";

// ─── RadioListGroup (pricing / settings list style) ────────────────────────────

export interface RadioListOption {
  value: string;
  label: React.ReactNode;
  /** Small badge shown next to the label (e.g. "Popular") */
  badge?: React.ReactNode;
  /** Right-aligned secondary text (e.g. price "$9/mo") */
  secondaryLabel?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioListGroupProps<T extends FieldValues = FieldValues> {
  options: RadioListOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  control?: Control<T>;
  name?: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
}

function RadioListGroupBase({
  options,
  value = "",
  onChange,
  label,
  helperText,
  error,
  disabled,
}: Omit<RadioListGroupProps, "control" | "name" | "rules">) {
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
          const isSelected = value === opt.value;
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
                bgcolor: isSelected ? "action.selected" : "background.paper",
                borderTop: i > 0 ? "1px solid" : "none",
                borderColor: "divider",
                transition: "background-color 0.15s",
                opacity: isDisabled ? 0.5 : 1,
                "&:hover": isDisabled || isSelected ? {} : { bgcolor: "action.hover" },
                userSelect: "none",
              }}
            >
              <MuiRadio
                value={opt.value}
                checked={isSelected}
                onChange={() => onChange?.(opt.value)}
                disabled={isDisabled}
                sx={{ p: 0, flexShrink: 0 }}
              />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={isSelected ? 600 : 400}>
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

export function RadioListGroup<T extends FieldValues = FieldValues>(
  props: RadioListGroupProps<T>
) {
  if (props.control !== undefined) {
    const { control, name, rules, options, label, helperText, error, disabled } = props;
    return (
      <Controller
        control={control}
        name={name!}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error: fieldError } }) => (
          <RadioListGroupBase
            options={options}
            value={value ?? ""}
            onChange={onChange}
            label={label}
            helperText={fieldError?.message ?? helperText}
            error={!!fieldError}
            disabled={disabled}
          />
        )}
      />
    );
  }

  const { options, value, onChange, label, helperText, error, disabled } = props;
  return (
    <RadioListGroupBase
      options={options}
      value={value}
      onChange={onChange}
      label={label}
      helperText={helperText}
      error={error}
      disabled={disabled}
    />
  );
}

RadioListGroup.displayName = "RadioListGroup";
