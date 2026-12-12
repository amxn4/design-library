"use client";

import React, { useRef, useCallback, useState } from "react";
import { Box, FormHelperText, Typography, alpha } from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";
import type { SxProps, Theme } from "@mui/material";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OtpInputBaseProps {
  /** Number of OTP cells. @default 6 */
  length?: number;
  /** Controlled value — string of up to `length` chars */
  value?: string;
  onChange?: (value: string) => void;
  /** Fired once all `length` cells are filled */
  onComplete?: (value: string) => void;
  /** Input mode per cell. @default "numeric" */
  inputType?: "numeric" | "alphanumeric" | "password";
  /** Visual size of each cell. @default "medium" */
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  label?: string;
  autoFocus?: boolean;
  /** Node rendered between cells (e.g. a dash) */
  separator?: React.ReactNode;
  /** Gap between cells (MUI spacing). @default 1 */
  gap?: number;
  sx?: SxProps<Theme>;
}

type UncontrolledOtpInputProps = OtpInputBaseProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledOtpInputProps<T extends FieldValues> = OtpInputBaseProps & {
  /** `react-hook-form` control instance */
  control: Control<T>;
  /** RHF field name */
  name: Path<T>;
  /** RHF validation rules */
  rules?: RegisterOptions<T, Path<T>>;
};

export type OtpInputProps<T extends FieldValues = FieldValues> =
  | UncontrolledOtpInputProps
  | ControlledOtpInputProps<T>;

function isControlled<T extends FieldValues>(
  props: OtpInputProps<T>,
): props is ControlledOtpInputProps<T> {
  return (props as ControlledOtpInputProps<T>).control !== undefined;
}

// ─── Styled cell ──────────────────────────────────────────────────────────────

const OtpCell = styled("input", {
  shouldForwardProp: (p) => !["hasValue", "hasError", "cellPx"].includes(p as string),
})<{ hasValue: boolean; hasError: boolean; cellPx: number }>(
  ({ theme, hasValue, hasError, cellPx }) => ({
    width: cellPx,
    height: cellPx,
    textAlign: "center",
    fontSize: cellPx >= 52 ? "1.5rem" : cellPx >= 44 ? "1.25rem" : "1rem",
    fontWeight: 700,
    fontFamily: "inherit",
    letterSpacing: 0,
    border: `1.5px solid ${
      hasError
        ? theme.palette.error.main
        : hasValue
        ? theme.palette.primary.main
        : theme.palette.divider
    }`,
    borderRadius: theme.shape.borderRadius,
    outline: "none",
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    caretColor: theme.palette.primary.main,
    cursor: "text",
    transition: "border-color 0.15s, box-shadow 0.15s",
    "&:focus": {
      borderColor: hasError ? theme.palette.error.main : theme.palette.primary.main,
      boxShadow: `0 0 0 2.5px ${alpha(
        hasError ? theme.palette.error.main : theme.palette.primary.main,
        0.18,
      )}`,
    },
    "&:disabled": {
      backgroundColor: theme.palette.action.disabledBackground,
      borderColor: theme.palette.action.disabled,
      color: theme.palette.action.disabled,
      cursor: "not-allowed",
    },
  }),
);

// ─── Core renderer (shared by controlled + uncontrolled paths) ────────────────

function OtpInputCore({
  length = 6,
  value,
  onChange,
  onComplete,
  inputType = "numeric",
  size = "medium",
  disabled = false,
  error = false,
  helperText,
  label,
  autoFocus = false,
  separator,
  gap = 1,
  sx,
}: OtpInputBaseProps) {
  const [internalVal, setInternalVal] = useState(value ?? "");
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const controlled = value !== undefined;
  const otp = controlled ? (value ?? "") : internalVal;

  const cellPx = size === "small" ? 36 : size === "large" ? 56 : 48;

  const update = useCallback(
    (next: string) => {
      if (!controlled) setInternalVal(next);
      onChange?.(next);
      if (next.length === length) onComplete?.(next);
    },
    [controlled, length, onChange, onComplete],
  );

  const focus = (i: number) => refs.current[i]?.focus();

  const handleChange = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const char = e.target.value.slice(-1);
    if (inputType === "numeric" && char && !/^\d$/.test(char)) {
      e.target.value = otp[i] ?? "";
      return;
    }
    const cells = Array.from({ length }, (_, j) => otp[j] ?? "");
    cells[i] = char;
    update(cells.join(""));
    if (char && i < length - 1) focus(i + 1);
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const cells = Array.from({ length }, (_, j) => otp[j] ?? "");
      if (cells[i]) {
        cells[i] = "";
        update(cells.join("").trimEnd());
      } else if (i > 0) {
        cells[i - 1] = "";
        update(cells.join("").trimEnd());
        focus(i - 1);
      }
    } else if (e.key === "Delete") {
      e.preventDefault();
      const cells = Array.from({ length }, (_, j) => otp[j] ?? "");
      cells[i] = "";
      update(cells.join("").trimEnd());
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight" && i < length - 1) {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    let text = e.clipboardData.getData("text");
    if (inputType === "numeric") text = text.replace(/\D/g, "");
    const next = text.slice(0, length);
    update(next);
    focus(Math.min(next.length, length - 1));
  };

  return (
    <Box sx={sx}>
      {label && (
        <Typography variant="body2" fontWeight={600} mb={1}>
          {label}
        </Typography>
      )}
      <Box sx={{ display: "flex", alignItems: "center", gap }}>
        {Array.from({ length }, (_, i) => (
          <React.Fragment key={i}>
            {separator != null && i > 0 && (
              <Box component="span" sx={{ userSelect: "none", color: "text.secondary" }}>
                {separator}
              </Box>
            )}
            <OtpCell
              type={inputType === "password" ? "password" : "text"}
              inputMode={inputType === "numeric" ? "numeric" : "text"}
              maxLength={2}
              value={otp[i] ?? ""}
              disabled={disabled}
              autoFocus={autoFocus && i === 0}
              hasValue={Boolean(otp[i])}
              hasError={error}
              cellPx={cellPx}
              ref={(el) => {
                refs.current[i] = el;
              }}
              onChange={(e) => handleChange(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.target.select()}
              aria-label={`OTP digit ${i + 1}`}
            />
          </React.Fragment>
        ))}
      </Box>
      {helperText && (
        <FormHelperText error={error} sx={{ mt: 0.75, mx: 0 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────

export function OtpInput<T extends FieldValues = FieldValues>(
  props: OtpInputProps<T>,
) {
  if (isControlled(props)) {
    const { control, name, rules, helperText, error: errorProp, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <OtpInputCore
            {...rest}
            value={value ?? ""}
            onChange={onChange}
            error={!!error || errorProp}
            helperText={error?.message ?? helperText}
          />
        )}
      />
    );
  }

  const { control: _c, name: _n, rules: _r, ...rest } =
    props as UncontrolledOtpInputProps;
  return <OtpInputCore {...rest} />;
}

OtpInput.displayName = "OtpInput";
