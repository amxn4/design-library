"use client";

import * as React from "react";
import MuiSwitch, {
  type SwitchProps as MuiSwitchProps,
} from "@mui/material/Switch";
import { styled } from "@mui/material/styles";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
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

// ─── iOS-style switch ──────────────────────────────────────────────────────────

const IOSSwitch = styled(MuiSwitch)(({ theme }) => ({
  width: 36,
  height: 22,
  padding: 0,
  flexShrink: 0,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "300ms",
    "&.Mui-checked": {
      transform: "translateX(14px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: "#34C759",
        opacity: 1,
        border: 0,
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: "#34C759",
      border: "6px solid #fff",
    },
    "&.Mui-disabled .MuiSwitch-thumb": {
      color: theme.palette.grey[100],
    },
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: 0.7,
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 18,
    height: 18,
    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
  },
  "& .MuiSwitch-track": {
    borderRadius: 11,
    backgroundColor: "#E9E9EA",
    opacity: 1,
    transition: theme.transitions.create(["background-color"], {
      duration: 500,
    }),
  },
}));

// Shared sx to fix label spacing for the compact iOS switch
const IOS_LABEL_SX = {
  // FormControlLabel gives the switch a -11px margin to collapse its ripple
  // area. IOSSwitch has padding:0 so we reset to get a tight, even gap.
  gap: "10px",
  mx: 0,
  "& .MuiSwitch-root": { mx: 0 },
} as const;

// ─── Types ─────────────────────────────────────────────────────────────────────

type UncontrolledSwitchProps = MuiSwitchProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
  label?: React.ReactNode;
  labelPlacement?: "start" | "end" | "top" | "bottom";
  helperText?: string;
  /** Use iOS-style track. Defaults to true. */
  iosStyle?: boolean;
};

type ControlledSwitchProps<T extends FieldValues> = Omit<MuiSwitchProps, "name"> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  label?: React.ReactNode;
  labelPlacement?: "start" | "end" | "top" | "bottom";
  helperText?: string;
  iosStyle?: boolean;
};

export type SwitchProps<T extends FieldValues = FieldValues> =
  | UncontrolledSwitchProps
  | ControlledSwitchProps<T>;

function isControlled<T extends FieldValues>(
  props: SwitchProps<T>
): props is ControlledSwitchProps<T> {
  return props.control !== undefined;
}

// ─── Switch ────────────────────────────────────────────────────────────────────

export function Switch<T extends FieldValues = FieldValues>(
  props: SwitchProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, label, labelPlacement = "end", helperText, iosStyle = true, ...rest } = props;
    const SwitchComponent = iosStyle ? IOSSwitch : MuiSwitch;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { ref, value, onChange, onBlur }, fieldState: { error } }) => (
          <FormControl error={!!error}>
            <FormControlLabel
              label={label ?? ""}
              labelPlacement={labelPlacement}
              sx={iosStyle ? IOS_LABEL_SX : undefined}
              control={
                <SwitchComponent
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

  const { label, labelPlacement = "end", helperText, iosStyle = true, ...rest } = props as UncontrolledSwitchProps;
  const SwitchComponent = iosStyle ? IOSSwitch : MuiSwitch;

  if (label !== undefined) {
    return (
      <FormControl>
        <FormControlLabel
          label={label}
          labelPlacement={labelPlacement}
          sx={iosStyle ? IOS_LABEL_SX : undefined}
          control={<SwitchComponent {...(rest as MuiSwitchProps)} />}
        />
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    );
  }

  return <SwitchComponent {...(rest as MuiSwitchProps)} />;
}

Switch.displayName = "Switch";

// ─── SwitchCard ────────────────────────────────────────────────────────────────

export interface SwitchCardProps {
  /** Main title */
  title: React.ReactNode;
  /** Optional sub-label shown inline after the title in lighter weight */
  sublabel?: React.ReactNode;
  /** Description line below the title */
  description?: React.ReactNode;
  /** Icon displayed in a rounded square on the left */
  icon?: React.ReactNode;
  /** Background color of the icon container */
  iconBg?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Pass iosStyle=false to use the standard MUI switch inside the card */
  iosStyle?: boolean;
  switchProps?: MuiSwitchProps;
  width?: string | number;
}

export function SwitchCard({
  title,
  sublabel,
  description,
  icon,
  iconBg = "rgba(0,0,0,0.08)",
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  iosStyle = true,
  switchProps,
  width = "100%",
}: SwitchCardProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);
  const isChecked = checked !== undefined ? checked : internalChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (checked === undefined) setInternalChecked(next);
    onChange?.(next);
  };

  const SwitchComponent = iosStyle ? IOSSwitch : MuiSwitch;

  return (
    <Box
      onClick={toggle}
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 2,
        width,
        border: "1px solid",
        borderColor: isChecked ? "primary.main" : "divider",
        borderRadius: 1,
        bgcolor: "background.paper",
        transition: "border-color 0.15s",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        userSelect: "none",
        "&:hover": disabled ? {} : { borderColor: isChecked ? "primary.dark" : "text.secondary" },
      }}
    >
      {/* Icon */}
      {icon && (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1.5,
            bgcolor: iconBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      )}

      {/* Text */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5, flexWrap: "wrap" }}>
          <Typography variant="body2" fontWeight={600} lineHeight={1.4}>
            {title}
          </Typography>
          {sublabel && (
            <Typography variant="body2" color="text.secondary" fontWeight={400} lineHeight={1.4}>
              {sublabel}
            </Typography>
          )}
        </Box>
        {description && (
          <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.5} mt={0.25}>
            {description}
          </Typography>
        )}
      </Box>

      {/* Switch — stop propagation so clicking the switch itself doesn't double-fire */}
      <Box sx={{ flexShrink: 0, mt: 0.25 }} onClick={(e) => e.stopPropagation()}>
        <SwitchComponent
          {...switchProps}
          checked={isChecked}
          onChange={(e) => {
            const next = e.target.checked;
            if (checked === undefined) setInternalChecked(next);
            onChange?.(next);
          }}
          disabled={disabled}
          sx={switchProps?.sx}
        />
      </Box>
    </Box>
  );
}

SwitchCard.displayName = "SwitchCard";
