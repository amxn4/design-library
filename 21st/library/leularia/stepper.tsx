"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CheckIcon from "@mui/icons-material/Check";
import { useTheme, alpha } from "@mui/material/styles";
import type { SxProps, Theme } from "@mui/material/styles";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface StepItem {
  /** Step label */
  label?: string;
  /** Secondary description shown below the label */
  description?: string;
  /** Custom icon for the step circle (used by "icon" variant) */
  icon?: React.ReactNode;
  /** Override the status text shown below the dot in the "progress" variant */
  status?: string;
}

export type StepperVariant =
  | "numbers"               // horizontal circles with numbers
  | "checkmarks"            // horizontal check (completed) + numbers
  | "labels"                // horizontal bar line + label text below
  | "vertical"              // vertical circles check/numbers
  | "vertical-labels"       // vertical circles + label inline
  | "vertical-descriptions" // vertical circles + label + description inline
  | "arrow"                 // connected arrow/chevron tabs
  | "dot"                   // small dots on progress bar, inline labels
  | "icon"                  // icons above progress bar
  | "progress";             // dots on line + step / title / status below

export type StepperColor = "default" | "primary" | "secondary" | "success";

export interface StepperProps {
  /**
   * Steps as an array of objects, or just a count.
   * When a count is passed, labels are auto-generated as "Step 1", "Step 2", …
   */
  steps: StepItem[] | number;
  /**
   * **1-based** active step index.
   * Pass `1` to highlight the first step, `2` for the second, etc.
   */
  activeStep: number;
  /** Visual layout variant */
  variant?: StepperVariant;
  /** Color scheme applied to completed / active indicators and connectors */
  color?: StepperColor;
  /** Render "Prev step" / "Next step" navigation buttons below the stepper */
  showNavigation?: boolean;
  /** Called when the user clicks "Next step" */
  onNext?: () => void;
  /** Called when the user clicks "Prev step" */
  onPrev?: () => void;
  /** sx passed to the outermost Box */
  sx?: SxProps<Theme>;
}

// ─── Utilities ─────────────────────────────────────────────────────────────────

function toSteps(steps: StepItem[] | number): StepItem[] {
  if (typeof steps === "number") {
    return Array.from({ length: steps }, (_, i) => ({ label: `Step ${i + 1}` }));
  }
  return steps;
}

type Status = "completed" | "active" | "upcoming";

function stepStatus(idx: number, active0: number): Status {
  if (idx < active0) return "completed";
  if (idx === active0) return "active";
  return "upcoming";
}

// Returns the "main" colour used for active/completed indicators
function mainColor(color: StepperColor, theme: Theme): string {
  switch (color) {
    case "primary":   return theme.palette.primary.main;
    case "secondary": return theme.palette.secondary.main;
    case "success":   return theme.palette.success.main;
    default:          return theme.palette.text.primary; // white on dark / dark on light
  }
}

// Returns the text colour used inside the active/completed circle
function contrastColor(color: StepperColor, theme: Theme): string {
  return color === "default" ? theme.palette.background.paper : "#fff";
}

function connColor(completed: boolean, main: string, theme: Theme): string {
  return completed ? main : alpha(theme.palette.text.primary, 0.15);
}

function circleSx(status: Status, main: string, contrast: string, theme: Theme) {
  if (status === "upcoming") {
    return {
      bgcolor: alpha(theme.palette.text.primary, 0.1),
      color: alpha(theme.palette.text.primary, 0.4),
    };
  }
  return { bgcolor: main, color: contrast };
}

// ─── StepCircle ────────────────────────────────────────────────────────────────

interface CircleProps {
  idx: number;
  active0: number;
  main: string;
  contrast: string;
  showCheck?: boolean;
  customIcon?: React.ReactNode;
  size?: number;
}

function StepCircle({
  idx,
  active0,
  main,
  contrast,
  showCheck = true,
  customIcon,
  size = 36,
}: CircleProps) {
  const theme = useTheme();
  const st = stepStatus(idx, active0);
  const sx = circleSx(st, main, contrast, theme);
  const iconSize = Math.floor(size * 0.44);
  const numSize = Math.floor(size * 0.39);

  let child: React.ReactNode;
  if (customIcon && st !== "completed") {
    child = customIcon;
  } else if (st === "completed" && showCheck) {
    child = <CheckIcon sx={{ fontSize: iconSize }} />;
  } else {
    child = (
      <Typography
        component="span"
        sx={{ fontWeight: 700, fontSize: numSize, lineHeight: 1 }}
      >
        {idx + 1}
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transition: "background-color 0.2s, color 0.2s",
        ...sx,
      }}
    >
      {child}
    </Box>
  );
}

// ─── NavButtons ────────────────────────────────────────────────────────────────

function NavButtons({
  active0,
  total,
  onNext,
  onPrev,
}: {
  active0: number;
  total: number;
  onNext?: () => void;
  onPrev?: () => void;
}) {
  return (
    <Box sx={{ display: "flex", gap: 2, justifyContent: "center", mt: 4 }}>
      <Button
        variant="outlined"
        size="medium"
        onClick={onPrev}
        disabled={active0 <= 0}
        sx={{
          borderRadius: "6px",
          textTransform: "none",
          fontWeight: 500,
          borderColor: "divider",
          color: "text.primary",
          "&:hover": { borderColor: "text.secondary" },
        }}
      >
        Prev step
      </Button>
      <Button
        variant="outlined"
        size="medium"
        onClick={onNext}
        disabled={active0 >= total - 1}
        sx={{
          borderRadius: "6px",
          textTransform: "none",
          fontWeight: 500,
          borderColor: "divider",
          color: "text.primary",
          "&:hover": { borderColor: "text.secondary" },
        }}
      >
        Next step
      </Button>
    </Box>
  );
}

// ─── Shared prop shape for internal variant components ─────────────────────────

interface VP {
  steps: StepItem[];
  active0: number;
  main: string;
  contrast: string;
  showNavigation?: boolean;
  onNext?: () => void;
  onPrev?: () => void;
}

// ─── Variant: numbers ──────────────────────────────────────────────────────────

function NumbersStepper({ steps, active0, main, contrast, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
        {steps.map((_, i) => (
          <React.Fragment key={i}>
            <StepCircle idx={i} active0={active0} main={main} contrast={contrast} showCheck={false} />
            {i < steps.length - 1 && (
              <Box
                sx={{
                  flex: 1,
                  height: "1px",
                  bgcolor: connColor(i < active0, main, theme),
                  mx: 0.5,
                  transition: "background-color 0.25s",
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: checkmarks ──────────────────────────────────────────────────────

function CheckmarksStepper({ steps, active0, main, contrast, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
        {steps.map((_, i) => (
          <React.Fragment key={i}>
            <StepCircle idx={i} active0={active0} main={main} contrast={contrast} showCheck />
            {i < steps.length - 1 && (
              <Box
                sx={{
                  flex: 1,
                  height: "1px",
                  bgcolor: connColor(i < active0, main, theme),
                  mx: 0.5,
                  transition: "background-color 0.25s",
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: labels ──────────────────────────────────────────────────────────
// Horizontal bold bar lines above label text — no circles

function LabelsStepper({ steps, active0, main, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", width: "100%", gap: 0.75 }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          const barColor =
            st === "upcoming" ? alpha(theme.palette.text.primary, 0.15) : main;
          return (
            <Box key={i} sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box
                sx={{
                  height: 3,
                  borderRadius: "2px",
                  bgcolor: barColor,
                  transition: "background-color 0.25s",
                }}
              />
              <Typography
                variant="body1"
                sx={{
                  fontWeight: st !== "upcoming" ? 700 : 400,
                  color: st !== "upcoming" ? "text.primary" : "text.disabled",
                  transition: "color 0.25s, font-weight 0.25s",
                }}
              >
                {step.label ?? `Step ${i + 1}`}
              </Typography>
            </Box>
          );
        })}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: vertical ────────────────────────────────────────────────────────

function VerticalStepper({ steps, active0, main, contrast, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {steps.map((_, i) => (
          <React.Fragment key={i}>
            <StepCircle idx={i} active0={active0} main={main} contrast={contrast} showCheck />
            {i < steps.length - 1 && (
              <Box
                sx={{
                  width: "1px",
                  height: 60,
                  bgcolor: connColor(i < active0, main, theme),
                  transition: "background-color 0.25s",
                }}
              />
            )}
          </React.Fragment>
        ))}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: vertical-labels ─────────────────────────────────────────────────

const CIRCLE_SIZE = 36;

function VerticalLabelsStepper({ steps, active0, main, contrast, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          return (
            <React.Fragment key={i}>
              {/* Row: circle + label */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <StepCircle idx={i} active0={active0} main={main} contrast={contrast} showCheck size={CIRCLE_SIZE} />
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: st !== "upcoming" ? 600 : 400,
                    color: st !== "upcoming" ? "text.primary" : "text.secondary",
                    transition: "color 0.2s",
                  }}
                >
                  {step.label ?? `Step ${i + 1}`}
                </Typography>
              </Box>
              {/* Connector aligned to circle center */}
              {i < steps.length - 1 && (
                <Box sx={{ display: "flex" }}>
                  <Box
                    sx={{
                      width: CIRCLE_SIZE,
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: "1px",
                        height: 44,
                        bgcolor: connColor(i < active0, main, theme),
                        transition: "background-color 0.25s",
                      }}
                    />
                  </Box>
                </Box>
              )}
            </React.Fragment>
          );
        })}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: vertical-descriptions ──────────────────────────────────────────

function VerticalDescriptionsStepper({ steps, active0, main, contrast, showNavigation, onNext, onPrev }: VP) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          return (
            <React.Fragment key={i}>
              {/* Row: circle + label + description */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <StepCircle idx={i} active0={active0} main={main} contrast={contrast} showCheck size={CIRCLE_SIZE} />
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    minHeight: CIRCLE_SIZE,
                    pt: 0.125,
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: st !== "upcoming" ? 600 : 500,
                      color: st !== "upcoming" ? "text.primary" : "text.secondary",
                      lineHeight: 1.3,
                    }}
                  >
                    {step.label ?? `Step ${i + 1}`}
                  </Typography>
                  {step.description && (
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary", mt: 0.375, lineHeight: 1.4 }}
                    >
                      {step.description}
                    </Typography>
                  )}
                </Box>
              </Box>
              {/* Connector */}
              {i < steps.length - 1 && (
                <Box sx={{ display: "flex" }}>
                  <Box sx={{ width: CIRCLE_SIZE, display: "flex", justifyContent: "center" }}>
                    <Box
                      sx={{
                        width: "1px",
                        height: 40,
                        bgcolor: connColor(i < active0, main, theme),
                        transition: "background-color 0.25s",
                      }}
                    />
                  </Box>
                </Box>
              )}
            </React.Fragment>
          );
        })}
      </Box>
      {showNavigation && (
        <NavButtons active0={active0} total={steps.length} onNext={onNext} onPrev={onPrev} />
      )}
    </Box>
  );
}

// ─── Variant: arrow ───────────────────────────────────────────────────────────
// Connected arrow/chevron tabs using clip-path

const ARROW_W = 18; // depth of each chevron

function arrowClip(idx: number, total: number): string {
  const isFirst = idx === 0;
  const isLast = idx === total - 1;
  const a = ARROW_W;
  if (isFirst) {
    return `polygon(0 0, calc(100% - ${a}px) 0, 100% 50%, calc(100% - ${a}px) 100%, 0 100%)`;
  }
  if (isLast) {
    return `polygon(${a}px 0, 100% 0, 100% 100%, ${a}px 100%, 0 50%)`;
  }
  return `polygon(${a}px 0, calc(100% - ${a}px) 0, 100% 50%, calc(100% - ${a}px) 100%, ${a}px 100%, 0 50%)`;
}

function ArrowStepper({ steps, active0, main }: Pick<VP, "steps" | "active0" | "main">) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {steps.map((step, i) => {
        const st = stepStatus(i, active0);
        const bg =
          st === "completed"
            ? alpha(main, 0.15)
            : st === "active"
            ? alpha(main, 0.25)
            : alpha(theme.palette.text.primary, 0.03);

        return (
          <Box
            key={i}
            sx={{
              flex: 1,
              clipPath: arrowClip(i, steps.length),
              bgcolor: bg,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              // extra left padding for middle/last segments to compensate clip notch
              pl: i === 0 ? 2.5 : `${ARROW_W + 12}px`,
              pr: i === steps.length - 1 ? 2.5 : `${ARROW_W + 4}px`,
              py: 1.5,
              ml: i === 0 ? 0 : `-${ARROW_W}px`,
              zIndex: i + 1,
              transition: "background-color 0.2s",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: st !== "upcoming" ? 700 : 400,
                color: st !== "upcoming" ? "text.primary" : "text.disabled",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {step.label ?? `Step ${i + 1}`}
            </Typography>
            {step.description && (
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                  mt: 0.25,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {step.description}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

// ─── Variant: dot ─────────────────────────────────────────────────────────────
// Small dots on a progress line, with inline labels

function DotStepper({ steps, active0, main, contrast }: Pick<VP, "steps" | "active0" | "main" | "contrast">) {
  const theme = useTheme();
  const dotSize = 20;
  const total = steps.length;
  const pct = total <= 1 ? 0 : (active0 / (total - 1)) * 100;

  return (
    <Box sx={{ width: "100%" }}>
      {/* Track row */}
      <Box sx={{ position: "relative", mb: 1.5 }}>
        {/* Background track */}
        <Box
          sx={{
            position: "absolute",
            top: dotSize / 2,
            left: dotSize / 2,
            right: dotSize / 2,
            height: 2,
            bgcolor: alpha(theme.palette.text.primary, 0.12),
            transform: "translateY(-50%)",
          }}
        />
        {/* Filled track */}
        <Box
          sx={{
            position: "absolute",
            top: dotSize / 2,
            left: dotSize / 2,
            right: dotSize / 2,
            height: 2,
            transform: "translateY(-50%)",
            // inner fill element handles the width animation
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: "100%",
              width: `${pct}%`,
              bgcolor: main,
              transition: "width 0.3s ease",
            }}
          />
        </Box>
        {/* Dots */}
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          {steps.map((_, i) => {
            const st = stepStatus(i, active0);
            return (
              <Box
                key={i}
                sx={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: "50%",
                  bgcolor:
                    st === "completed"
                      ? main
                      : theme.palette.background.paper,
                  border: `2px solid ${
                    st === "upcoming"
                      ? alpha(theme.palette.text.primary, 0.3)
                      : main
                  }`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                  transition: "all 0.2s",
                }}
              >
                {st === "completed" && (
                  <CheckIcon sx={{ fontSize: 11, color: contrast }} />
                )}
                {st === "active" && (
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: main,
                    }}
                  />
                )}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Labels */}
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          return (
            <Typography
              key={i}
              variant="caption"
              sx={{
                color: st !== "upcoming" ? "text.primary" : "text.disabled",
                fontWeight: st === "active" ? 600 : 400,
                flex: 1,
                textAlign:
                  i === 0 ? "left" : i === total - 1 ? "right" : "center",
                whiteSpace: "nowrap",
              }}
            >
              {step.label ?? `Step ${i + 1}`}
            </Typography>
          );
        })}
      </Box>
    </Box>
  );
}

// ─── Variant: icon ────────────────────────────────────────────────────────────
// Custom icons above a progress bar, labels + descriptions below

function IconStepper({ steps, active0, main, contrast }: Pick<VP, "steps" | "active0" | "main" | "contrast">) {
  const theme = useTheme();
  const iconSize = 44;
  const total = steps.length;

  return (
    <Box sx={{ width: "100%" }}>
      {/* Icon row */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          const sx = circleSx(st, main, contrast, theme);
          return (
            <Box
              key={i}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems:
                  i === 0 ? "flex-start" : i === total - 1 ? "flex-end" : "center",
                flex: 1,
              }}
            >
              <Box
                sx={{
                  width: iconSize,
                  height: iconSize,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background-color 0.2s, color 0.2s",
                  ...sx,
                }}
              >
                {step.icon ?? (
                  <Typography component="span" sx={{ fontWeight: 700, fontSize: 15 }}>
                    {i + 1}
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Progress bar */}
      <Box
        sx={{
          height: 4,
          borderRadius: "2px",
          bgcolor: alpha(theme.palette.text.primary, 0.1),
          overflow: "hidden",
          mb: 1.5,
        }}
      >
        <Box
          sx={{
            height: "100%",
            width:
              active0 >= total - 1
                ? "100%"
                : `${((active0 + 0.5) / total) * 100}%`,
            bgcolor: main,
            borderRadius: "2px",
            transition: "width 0.35s ease",
          }}
        />
      </Box>

      {/* Label row */}
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          return (
            <Box
              key={i}
              sx={{
                flex: 1,
                textAlign:
                  i === 0 ? "left" : i === total - 1 ? "right" : "center",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: st !== "upcoming" ? 600 : 400,
                  color: st !== "upcoming" ? "text.primary" : "text.disabled",
                }}
              >
                {step.label ?? `Step ${i + 1}`}
              </Typography>
              {step.description && (
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {step.description}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ─── Variant: progress ────────────────────────────────────────────────────────
// Dots on a track + step label / title / status text below

function ProgressStepper({ steps, active0, main, contrast }: Pick<VP, "steps" | "active0" | "main" | "contrast">) {
  const theme = useTheme();
  const dotSize = 22;
  const total = steps.length;
  const pct = total <= 1 ? 0 : (active0 / (total - 1)) * 100;

  return (
    <Box sx={{ width: "100%" }}>
      {/* Track + dots */}
      <Box sx={{ position: "relative", mb: 2, height: dotSize }}>
        {/* Background track */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: dotSize / 2,
            right: dotSize / 2,
            height: 3,
            bgcolor: alpha(theme.palette.text.primary, 0.1),
            transform: "translateY(-50%)",
          }}
        />
        {/* Progress fill */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: dotSize / 2,
            right: dotSize / 2,
            height: 3,
            transform: "translateY(-50%)",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: "100%",
              width: `${pct}%`,
              bgcolor: main,
              transition: "width 0.35s ease",
            }}
          />
        </Box>
        {/* Dots */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {steps.map((_, i) => {
            const st = stepStatus(i, active0);
            const sx = circleSx(st, main, contrast, theme);
            return (
              <Box
                key={i}
                sx={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                  transition: "background-color 0.2s, color 0.2s",
                  ...sx,
                }}
              >
                {st === "completed" && (
                  <CheckIcon sx={{ fontSize: Math.floor(dotSize * 0.55) }} />
                )}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Step metadata */}
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        {steps.map((step, i) => {
          const st = stepStatus(i, active0);
          const statusLabel =
            step.status ??
            (st === "completed"
              ? "Completed"
              : st === "active"
              ? "In Progress"
              : "Pending");
          const statusColor =
            st === "completed"
              ? "success.main"
              : st === "active"
              ? main
              : alpha(theme.palette.text.primary, 0.35);

          return (
            <Box
              key={i}
              sx={{
                flex: 1,
                px: 0.5,
                textAlign:
                  i === 0 ? "left" : i === total - 1 ? "right" : "center",
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: "text.disabled", display: "block" }}
              >
                Step {i + 1}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: st !== "upcoming" ? "text.primary" : "text.secondary",
                }}
              >
                {step.label ?? `Step ${i + 1}`}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: statusColor, fontWeight: 500, display: "block" }}
              >
                {statusLabel}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ─── Main export ───────────────────────────────────────────────────────────────

export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  function Stepper(
    {
      steps: stepsProp,
      activeStep,
      variant = "numbers",
      color = "default",
      showNavigation = false,
      onNext,
      onPrev,
      sx,
    },
    ref
  ) {
    const theme = useTheme();
    const steps = toSteps(stepsProp);
    // Clamp to valid 0-based range
    const active0 = Math.max(0, Math.min(activeStep - 1, steps.length - 1));
    const main = mainColor(color, theme);
    const contrast = contrastColor(color, theme);

    const vp: VP = { steps, active0, main, contrast, showNavigation, onNext, onPrev };

    let content: React.ReactNode;
    switch (variant) {
      case "checkmarks":
        content = <CheckmarksStepper {...vp} />;
        break;
      case "labels":
        content = <LabelsStepper {...vp} />;
        break;
      case "vertical":
        content = <VerticalStepper {...vp} />;
        break;
      case "vertical-labels":
        content = <VerticalLabelsStepper {...vp} />;
        break;
      case "vertical-descriptions":
        content = <VerticalDescriptionsStepper {...vp} />;
        break;
      case "arrow":
        content = <ArrowStepper steps={steps} active0={active0} main={main} />;
        break;
      case "dot":
        content = <DotStepper steps={steps} active0={active0} main={main} contrast={contrast} />;
        break;
      case "icon":
        content = <IconStepper steps={steps} active0={active0} main={main} contrast={contrast} />;
        break;
      case "progress":
        content = <ProgressStepper steps={steps} active0={active0} main={main} contrast={contrast} />;
        break;
      default:
        content = <NumbersStepper {...vp} />;
    }

    return (
      <Box ref={ref} sx={sx}>
        {content}
      </Box>
    );
  }
);

Stepper.displayName = "Stepper";
