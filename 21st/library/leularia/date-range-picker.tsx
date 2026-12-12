"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import MuiTypography from "@mui/material/Typography";
import MuiIconButton from "@mui/material/IconButton";
import MuiButton from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormHelperText from "@mui/material/FormHelperText";
import { useTheme } from "@mui/material/styles";
import { keyframes } from "@emotion/react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Keyframes ────────────────────────────────────────────────────────────────

const slideOutLeft = keyframes`
  from { transform: translateX(0); }
  to   { transform: translateX(-110%); }
`;
const slideOutRight = keyframes`
  from { transform: translateX(0); }
  to   { transform: translateX(110%); }
`;
const slideInFromLeft = keyframes`
  from { transform: translateX(-110%); }
  to   { transform: translateX(0); }
`;
const slideInFromRight = keyframes`
  from { transform: translateX(110%); }
  to   { transform: translateX(0); }
`;

const SLIDE_ANIM = { slideOutLeft, slideOutRight, slideInFromLeft, slideInFromRight };
const SLIDE_DUR = "260ms";
const SLIDE_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface ShortcutItem {
  label: string;
  getValue: () => DateRange;
}

type BaseDateRangePickerProps = {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  defaultValue?: DateRange;
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  bordered?: boolean;
  disabled?: boolean;
  /** Range is visible but not interactable; navigation arrows still work. */
  readOnly?: boolean;
  /** Show 1 or 2 calendar months side-by-side (default: 1). */
  calendars?: 1 | 2;
  /** Preset range shortcuts shown in a left sidebar. */
  shortcuts?: ShortcutItem[];
  /**
   * Accent color for the header panel (portrait) or left panel (landscape).
   * Accepts any CSS color string. Renders white text on top.
   */
  color?: string;
  /** Portrait (default) stacks header + calendar; landscape puts the header panel on the left. */
  layout?: "portrait" | "landscape";
  error?: boolean;
  helperText?: React.ReactNode;
  required?: boolean;
  sx?: object;
};

type UncontrolledDateRangePickerProps = BaseDateRangePickerProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledDateRangePickerProps<T extends FieldValues> = Omit<
  BaseDateRangePickerProps,
  "onChange"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  onChange?: (range: DateRange) => void;
};

export type DateRangePickerProps<T extends FieldValues = FieldValues> =
  | UncontrolledDateRangePickerProps
  | ControlledDateRangePickerProps<T>;

function isControlled<T extends FieldValues>(
  props: DateRangePickerProps<T>
): props is ControlledDateRangePickerProps<T> {
  return (props as ControlledDateRangePickerProps<T>).control !== undefined;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"];

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MONTH_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// ─── Utilities ────────────────────────────────────────────────────────────────

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isLastDayOfMonth(d: Date): boolean {
  return (
    new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getMonth() !==
    d.getMonth()
  );
}

/** Builds a grid of Date | null per week row. null = padding cell. */
function buildMonthGrid(year: number, month: number): (Date | null)[][] {
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalRows = Math.ceil((firstDow + daysInMonth) / 7);
  const totalCells = totalRows * 7;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < totalCells; i++) {
    cells.push(
      i < firstDow || i >= firstDow + daysInMonth
        ? null
        : new Date(year, month, i - firstDow + 1)
    );
  }

  const grid: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) grid.push(cells.slice(i, i + 7));
  return grid;
}

function fmtDate(d: Date): string {
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

// ─── RangeNav ─────────────────────────────────────────────────────────────────

interface RangeNavProps {
  year: number;
  month: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** Whether to render the left (prev) arrow. Pass false to show spacer. */
  showPrev?: boolean;
  /** Whether to render the right (next) arrow. Pass false to show spacer. */
  showNext?: boolean;
}

function RangeNav({
  year,
  month,
  canPrev,
  canNext,
  onPrev,
  onNext,
  showPrev = true,
  showNext = true,
}: RangeNavProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mb: 2,
        px: 0.5,
      }}
    >
      {showPrev ? (
        <MuiIconButton
          size="small"
          disabled={!canPrev}
          onClick={onPrev}
          sx={{ p: 0.5, color: canPrev ? "text.primary" : "action.disabled" }}
        >
          <ChevronLeftIcon fontSize="small" />
        </MuiIconButton>
      ) : (
        // Invisible spacer keeps title centred in dual-calendar layout
        <Box sx={{ width: 28, height: 28, flexShrink: 0 }} />
      )}

      <MuiTypography variant="subtitle1" sx={{ fontWeight: 700, fontSize: "1.05rem" }}>
        {MONTH_FULL[month]} {year}
      </MuiTypography>

      {showNext ? (
        <MuiIconButton
          size="small"
          disabled={!canNext}
          onClick={onNext}
          sx={{ p: 0.5, color: canNext ? "text.primary" : "action.disabled" }}
        >
          <ChevronRightIcon fontSize="small" />
        </MuiIconButton>
      ) : (
        <Box sx={{ width: 28, height: 28, flexShrink: 0 }} />
      )}
    </Box>
  );
}

// ─── AnimatedGrid ─────────────────────────────────────────────────────────────

interface AnimatedGridProps {
  grid: (Date | null)[][];
  navDirRef: React.MutableRefObject<"forward" | "backward">;
  onMouseLeave?: () => void;
  children: (rows: (Date | null)[][]) => React.ReactNode;
}

function AnimatedGrid({ grid, navDirRef, onMouseLeave, children }: AnimatedGridProps) {
  const [gridAnimKey, setGridAnimKey] = React.useState(0);
  const [gridEnterAnim, setGridEnterAnim] = React.useState<
    "slideInFromRight" | "slideInFromLeft" | null
  >(null);
  const [outgoingGrid, setOutgoingGrid] = React.useState<(Date | null)[][] | null>(null);
  const [outgoingExitAnim, setOutgoingExitAnim] = React.useState<
    "slideOutLeft" | "slideOutRight"
  >("slideOutLeft");
  const prevGridRef = React.useRef<(Date | null)[][] | null>(null);

  React.useEffect(() => {
    const prev = prevGridRef.current;
    if (prev !== null && prev !== grid) {
      const dir = navDirRef.current;
      setOutgoingGrid(prev);
      setOutgoingExitAnim(dir === "forward" ? "slideOutLeft" : "slideOutRight");
      setGridEnterAnim(dir === "forward" ? "slideInFromRight" : "slideInFromLeft");
      setGridAnimKey((k) => k + 1);
      const t = setTimeout(() => setOutgoingGrid(null), 280);
      prevGridRef.current = grid;
      return () => clearTimeout(t);
    }
    prevGridRef.current = grid;
  }, [grid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box sx={{ position: "relative", overflow: "hidden" }} onMouseLeave={onMouseLeave}>
      {outgoingGrid && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            pointerEvents: "none",
            animation: `${SLIDE_ANIM[outgoingExitAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`,
          }}
        >
          {children(outgoingGrid)}
        </Box>
      )}
      <Box
        key={gridAnimKey}
        sx={{
          animation: gridEnterAnim
            ? `${SLIDE_ANIM[gridEnterAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`
            : "none",
        }}
      >
        {children(grid)}
      </Box>
    </Box>
  );
}

// ─── ShortcutsPanel ───────────────────────────────────────────────────────────

interface ShortcutsPanelProps {
  shortcuts: ShortcutItem[];
  onSelect: (range: DateRange) => void;
  disabled?: boolean;
}

function ShortcutsPanel({ shortcuts, onSelect, disabled }: ShortcutsPanelProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        p: 1.5,
        minWidth: 152,
        gap: 0.25,
        alignSelf: "stretch",
      }}
    >
      {shortcuts.map((s) => (
        <MuiButton
          key={s.label}
          variant="text"
          size="small"
          disabled={disabled}
          onClick={() => onSelect(s.getValue())}
          sx={{
            justifyContent: "flex-start",
            fontSize: "0.8125rem",
            fontWeight: 400,
            color: "text.primary",
            px: 1.5,
            py: 0.75,
            borderRadius: 1,
            textTransform: "none",
            "&:hover": { bgcolor: "action.hover" },
            "&.Mui-disabled": { color: "text.disabled" },
          }}
        >
          {s.label}
        </MuiButton>
      ))}
    </Box>
  );
}

// ─── DayHeaders ───────────────────────────────────────────────────────────────

function DayHeaders() {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", mb: 0.5 }}>
      {DAY_HEADERS.map((h, i) => (
        <MuiTypography
          key={i}
          variant="caption"
          align="center"
          sx={{ display: "block", color: "text.secondary", fontWeight: 500, py: 0.5 }}
        >
          {h}
        </MuiTypography>
      ))}
    </Box>
  );
}

// ─── RangeDayCell ─────────────────────────────────────────────────────────────

interface RangeDayCellProps {
  date: Date;
  /** First-click date, always shows blue circle. */
  isStartCircle: boolean;
  /** Confirmed end date, shows blue circle. */
  isEndCircle: boolean;
  /** Hover-preview end, shows gray circle (only while awaiting end). */
  isHoverCircle: boolean;
  /** True when this date is inside the effective range [lo, hi]. */
  inRange: boolean;
  /** This cell is the normalised lo (min) → bar starts at its centre. */
  isBarLo: boolean;
  /** This cell is the normalised hi (max) → bar ends at its centre. */
  isBarHi: boolean;
  /** Left pill-cap: this cell is the range lo-date OR a Sunday OR first of month. */
  isBarRowStart: boolean;
  /** Right pill-cap: this cell is the range hi-date OR a Saturday OR last of month. */
  isBarRowEnd: boolean;
  /** true = hover preview (dashed outline + 40% fill); false = confirmed (solid fill). */
  isPillPreview: boolean;
  isToday: boolean;
  isDisabled: boolean;
  pillBg: string;
  /** Background fill used during hover-preview phase (40% transparent). */
  pillPreviewBg: string;
  dashColor: string;
  hoverCircleBg: string;
  onClick: () => void;
  onMouseEnter: () => void;
}

const RangeDayCell = React.memo(function RangeDayCell({
  date,
  isStartCircle,
  isEndCircle,
  isHoverCircle,
  inRange,
  isBarLo,
  isBarHi,
  isBarRowStart,
  isBarRowEnd,
  isPillPreview,
  isToday,
  isDisabled,
  pillBg,
  pillPreviewBg,
  dashColor,
  hoverCircleBg,
  onClick,
  onMouseEnter,
}: RangeDayCellProps) {
  const isCircle = isStartCircle || isEndCircle || isHoverCircle;
  const isBlueCircle = isStartCircle || isEndCircle;

  // Bar starts at the circle's right edge (lo) and ends at the circle's left
  // edge (hi), so the pill is adjacent to — not overlapping — the endpoint circles.
  const barLeft = isBarLo ? "calc(50% - 20px)" : "0%";
  const barRight = isBarHi ? "calc(50% - 20px)" : "0%";
  const dashedBorder = `1px dashed ${dashColor}`;

  return (
    <Box
      sx={{
        position: "relative",
        height: 44,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={!isDisabled ? onMouseEnter : undefined}
    >
      {/* ── Range bar ─────────────────────────────────────────────────── */}
      {inRange && (
        <Box
          sx={{
            position: "absolute",
            top: "2px",
            bottom: "2px",
            left: barLeft,
            right: barRight,
            zIndex: 0,
            borderTopLeftRadius: isBarRowStart ? "999px" : 0,
            borderBottomLeftRadius: isBarRowStart ? "999px" : 0,
            borderTopRightRadius: isBarRowEnd ? "999px" : 0,
            borderBottomRightRadius: isBarRowEnd ? "999px" : 0,
            ...(isPillPreview
              ? {
                  bgcolor: pillPreviewBg,
                  borderTop: dashedBorder,
                  borderBottom: dashedBorder,
                  borderLeft: isBarRowStart ? dashedBorder : "none",
                  borderRight: isBarRowEnd ? dashedBorder : "none",
                }
              : { bgcolor: pillBg }),
          }}
        />
      )}

      {/* ── Day button ────────────────────────────────────────────────── */}
      <MuiIconButton
        size="small"
        disabled={isDisabled}
        onClick={onClick}
        sx={{
          position: "relative",
          zIndex: 1,
          width: 40,
          height: 40,
          p: 0,
          fontSize: "0.9375rem",
          fontWeight: isBlueCircle ? 600 : 400,
          lineHeight: 1,
          border: isToday && !isCircle ? "1px solid" : "none",
          borderColor: "text.secondary",
          bgcolor: isBlueCircle
            ? "primary.main"
            : isHoverCircle
            ? hoverCircleBg
            : "transparent",
          color: isCircle ? "#fff" : "text.primary",
          "&:hover:not(.Mui-disabled)": {
            bgcolor: isBlueCircle
              ? "primary.dark"
              : isHoverCircle
              ? hoverCircleBg
              : "rgba(120, 120, 120, 0.35)",
          },
          "&.Mui-disabled": {
            color: "text.disabled",
            bgcolor: "transparent",
          },
          transition: "background-color 120ms ease",
        }}
      >
        {date.getDate()}
      </MuiIconButton>
    </Box>
  );
});

// ─── DateRangePickerInner ─────────────────────────────────────────────────────

interface DateRangePickerInnerProps extends BaseDateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  error?: boolean;
}

function DateRangePickerInner({
  value,
  onChange,
  minDate,
  maxDate,
  bordered = false,
  disabled = false,
  readOnly = false,
  calendars = 1,
  shortcuts,
  color,
  layout = "portrait",
  error,
  helperText,
  sx,
}: DateRangePickerInnerProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const today = React.useMemo(() => new Date(), []);
  const isDual = calendars === 2;

  // ── View state ────────────────────────────────────────────────────────────
  const [viewYear, setViewYear] = React.useState<number>(
    () => value.start?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = React.useState<number>(
    () => value.start?.getMonth() ?? today.getMonth()
  );

  // Right calendar is always viewMonth + 1 (derived)
  const rightViewYear = viewMonth === 11 ? viewYear + 1 : viewYear;
  const rightViewMonth = (viewMonth + 1) % 12;

  // ── Selection state ───────────────────────────────────────────────────────
  const [startDate, setStartDate] = React.useState<Date | null>(value.start);
  const [endDate, setEndDate] = React.useState<Date | null>(value.end);
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setStartDate(value.start);
    setEndDate(value.end);
  }, [value.start, value.end]);

  // ── Grids ─────────────────────────────────────────────────────────────────
  const leftGrid = React.useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );
  const rightGrid = React.useMemo(
    () => buildMonthGrid(rightViewYear, rightViewMonth),
    [rightViewYear, rightViewMonth]
  );

  // ── Navigation direction ref (synchronous, read by AnimatedGrid) ──────────
  const navDirRef = React.useRef<"forward" | "backward">("forward");

  // ── Navigation ────────────────────────────────────────────────────────────
  const navigate = React.useCallback(
    (delta: number) => {
      navDirRef.current = delta > 0 ? "forward" : "backward";
      setViewYear((y) => {
        const rawM = viewMonth + delta;
        if (rawM < 0) return y - 1;
        if (rawM > 11) return y + 1;
        return y;
      });
      setViewMonth((m) => {
        const nm = m + delta;
        if (nm < 0) return 11;
        if (nm > 11) return 0;
        return nm;
      });
    },
    // viewMonth captured in closure — stable for the lifetime of the render
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viewMonth]
  );

  // Navigation constraints — also disabled when component is disabled
  const canPrev =
    !disabled &&
    (!minDate ||
      new Date(viewYear, viewMonth - 1, 1) >=
        new Date(minDate.getFullYear(), minDate.getMonth(), 1));

  const canNext =
    !disabled &&
    (!maxDate ||
      (isDual
        ? new Date(rightViewYear, rightViewMonth + 1, 1) <=
          new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)
        : new Date(viewYear, viewMonth + 1, 1) <=
          new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)));

  // ── Click / hover handlers ────────────────────────────────────────────────
  const handleDayClick = React.useCallback(
    (day: Date) => {
      if (disabled || readOnly) return;
      setHoverDate(null);

      if (!startDate || endDate) {
        setStartDate(day);
        setEndDate(null);
        onChange({ start: day, end: null });
        return;
      }

      let newStart = startDate;
      let newEnd = day;
      if (day < startDate) {
        newStart = day;
        newEnd = startDate;
      }
      setStartDate(newStart);
      setEndDate(newEnd);
      onChange({ start: newStart, end: newEnd });
    },
    [disabled, readOnly, startDate, endDate, onChange]
  );

  const handleMouseEnter = React.useCallback(
    (day: Date) => {
      if (readOnly) return;
      if (startDate && !endDate) setHoverDate(day);
    },
    [readOnly, startDate, endDate]
  );

  const handleMouseLeave = React.useCallback(() => {
    setHoverDate(null);
  }, []);

  const isDayDisabled = React.useCallback(
    (d: Date) => {
      if (disabled) return true;
      if (minDate && d < minDate) return true;
      if (maxDate && d > maxDate) return true;
      return false;
    },
    [disabled, minDate, maxDate]
  );

  // ── Shortcut handler ──────────────────────────────────────────────────────
  const handleShortcutSelect = React.useCallback(
    (range: DateRange) => {
      if (disabled || readOnly) return;
      setStartDate(range.start);
      setEndDate(range.end);
      setHoverDate(null);
      onChange(range);
      // Navigate to show the start of the selected range
      if (range.start) {
        navDirRef.current =
          range.start.getFullYear() > viewYear ||
          (range.start.getFullYear() === viewYear && range.start.getMonth() > viewMonth)
            ? "forward"
            : "backward";
        setViewYear(range.start.getFullYear());
        setViewMonth(range.start.getMonth());
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled, readOnly, onChange, viewYear, viewMonth]
  );

  // ── Range helpers ─────────────────────────────────────────────────────────
  const effectiveEnd = endDate ?? hoverDate;
  const isPillPreview = startDate !== null && endDate === null && hoverDate !== null;

  const { lo, hi } = React.useMemo<{ lo: Date | null; hi: Date | null }>(() => {
    if (!startDate || !effectiveEnd) return { lo: null, hi: null };
    return startDate <= effectiveEnd
      ? { lo: startDate, hi: effectiveEnd }
      : { lo: effectiveEnd, hi: startDate };
  }, [startDate, effectiveEnd]); // eslint-disable-line react-hooks/exhaustive-deps

  const isInRange = React.useCallback(
    (d: Date) => {
      if (!lo || !hi) return false;
      return d >= lo && d <= hi;
    },
    [lo, hi]
  );

  // ── Theme-derived colors ──────────────────────────────────────────────────
  const pillBg = isDark ? "rgba(255,255,255,0.11)" : "rgba(0,0,0,0.07)";
  // Preview fill — 40% transparent gray, same as day-cell hover
  const pillPreviewBg = "rgba(120, 120, 120, 0.1)";
  const dashColor = isDark ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.28)";
  const hoverCircleBg = isDark
    ? theme.palette.grey[600]
    : theme.palette.grey[400];

  // ── Accent / header text colors ───────────────────────────────────────────
  const accentColor = color ?? undefined;
  const headerTextPrimary = accentColor ? "#fff" : "text.primary";
  const headerTextSecondary = accentColor ? "rgba(255,255,255,0.7)" : "text.secondary";
  const headerTextDisabled = accentColor ? "rgba(255,255,255,0.5)" : "text.disabled";

  // ── Header display ────────────────────────────────────────────────────────
  // Uses effectiveEnd (hover or confirmed) so the header stays in sync with
  // the live calendar preview while awaiting the second click.
  const headerText = React.useMemo(() => {
    if (!startDate) return null;
    const s = fmtDate(startDate);
    const e = effectiveEnd ? fmtDate(effectiveEnd) : s;
    return {
      start: s,
      end: e,
      isRange: !!effectiveEnd && !isSameDay(startDate, effectiveEnd),
    };
  }, [startDate, effectiveEnd]);

  // ── Row renderer ─────────────────────────────────────────────────────────
  const renderRows = React.useCallback(
    (rows: (Date | null)[][]) =>
      rows.map((week, wi) => (
        <Box
          key={wi}
          sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}
        >
          {week.map((day, di) => {
            if (!day) {
              return <Box key={di} sx={{ height: 44 }} />;
            }

            const inRange = isInRange(day);
            const isStartCircle = !!(startDate && isSameDay(day, startDate));
            const isEndCircle = !!(endDate && isSameDay(day, endDate));
            const isHoverCircle = !endDate && !!(hoverDate && isSameDay(day, hoverDate));

            const isBarLo = !!(lo && isSameDay(day, lo));
            const isBarHi = !!(hi && isSameDay(day, hi));
            // Pill cap: lo/hi endpoints, Sunday (row start), Saturday (row end),
            // or first/last day of month (cross-month / cross-calendar boundaries).
            const isBarRowStart =
              inRange && (isBarLo || day.getDay() === 0 || day.getDate() === 1);
            const isBarRowEnd =
              inRange &&
              (isBarHi || day.getDay() === 6 || isLastDayOfMonth(day));

            return (
              <RangeDayCell
                key={di}
                date={day}
                isStartCircle={isStartCircle}
                isEndCircle={isEndCircle}
                isHoverCircle={isHoverCircle}
                inRange={inRange}
                isBarLo={isBarLo}
                isBarHi={isBarHi}
                isBarRowStart={isBarRowStart}
                isBarRowEnd={isBarRowEnd}
                isPillPreview={isPillPreview}
                isToday={isSameDay(day, today)}
                isDisabled={isDayDisabled(day)}
                pillBg={pillBg}
                pillPreviewBg={pillPreviewBg}
                dashColor={dashColor}
                hoverCircleBg={hoverCircleBg}
                onClick={() => handleDayClick(day)}
                onMouseEnter={() => handleMouseEnter(day)}
              />
            );
          })}
        </Box>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      isInRange,
      startDate,
      endDate,
      hoverDate,
      lo,
      hi,
      isPillPreview,
      today,
      pillBg,
      pillPreviewBg,
      dashColor,
      hoverCircleBg,
      isDayDisabled,
      handleDayClick,
      handleMouseEnter,
    ]
  );

  // ── Border styles ─────────────────────────────────────────────────────────
  const borderStyles = bordered
    ? {
        border: "1px solid",
        borderColor: error ? "error.main" : "divider",
        borderRadius: "4px",
        overflow: "hidden",
      }
    : {};

  // ── Header section ────────────────────────────────────────────────────────
  const headerSection = (
    <>
      <MuiTypography
        variant="caption"
        sx={{
          display: "block",
          letterSpacing: 2,
          textTransform: "uppercase",
          color: headerTextSecondary,
          mb: 0.75,
        }}
      >
        Select Date Range
      </MuiTypography>

      <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5, mb: layout === "landscape" ? 0 : 3, minHeight: 52 }}>
        {headerText ? (
          <>
            <MuiTypography
              variant="h4"
              sx={{ fontWeight: 300, color: headerTextPrimary, whiteSpace: "nowrap" }}
            >
              {headerText.start}
            </MuiTypography>
            <MuiTypography
              variant="h4"
              sx={{ fontWeight: 300, color: headerTextSecondary, mx: 0.25 }}
            >
              –
            </MuiTypography>
            <MuiTypography
              variant="h4"
              sx={{
                fontWeight: 300,
                color: headerText.isRange ? headerTextSecondary : headerTextPrimary,
                whiteSpace: "nowrap",
              }}
            >
              {headerText.end}
            </MuiTypography>
          </>
        ) : (
          <MuiTypography
            variant="h4"
            sx={{ fontWeight: 300, color: headerTextDisabled }}
          >
            Enter range
          </MuiTypography>
        )}
      </Box>
    </>
  );

  // ── Calendar grid (no header) ─────────────────────────────────────────────
  const singleGrid = (
    <>
      <RangeNav
        year={viewYear}
        month={viewMonth}
        canPrev={canPrev}
        canNext={canNext}
        onPrev={() => navigate(-1)}
        onNext={() => navigate(1)}
      />
      <DayHeaders />
      <AnimatedGrid
        grid={leftGrid}
        navDirRef={navDirRef}
        onMouseLeave={handleMouseLeave}
      >
        {(rows) => renderRows(rows)}
      </AnimatedGrid>
    </>
  );

  const dualGrid = (
    <Box
      sx={{ display: "flex", gap: 0, alignItems: "flex-start" }}
      onMouseLeave={handleMouseLeave}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <RangeNav
          year={viewYear}
          month={viewMonth}
          canPrev={canPrev}
          canNext={canNext}
          onPrev={() => navigate(-1)}
          onNext={() => navigate(1)}
          showNext={false}
        />
        <DayHeaders />
        <AnimatedGrid grid={leftGrid} navDirRef={navDirRef}>
          {(rows) => renderRows(rows)}
        </AnimatedGrid>
      </Box>

      <Divider orientation="vertical" flexItem sx={{ mx: 1.5 }} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <RangeNav
          year={rightViewYear}
          month={rightViewMonth}
          canPrev={canPrev}
          canNext={canNext}
          onPrev={() => navigate(-1)}
          onNext={() => navigate(1)}
          showPrev={false}
        />
        <DayHeaders />
        <AnimatedGrid grid={rightGrid} navDirRef={navDirRef}>
          {(rows) => renderRows(rows)}
        </AnimatedGrid>
      </Box>
    </Box>
  );

  const gridContent = isDual ? dualGrid : singleGrid;
  const hasShortcuts = shortcuts && shortcuts.length > 0;

  const helperTextNode = (helperText || error) && (
    <FormHelperText error={error} sx={{ mx: 1.75, mt: 0.5 }}>
      {helperText}
    </FormHelperText>
  );

  // ── Landscape layout ──────────────────────────────────────────────────────
  if (layout === "landscape") {
    const rightArea = hasShortcuts ? (
      <Box sx={{ display: "flex", flex: 1, minWidth: 0 }}>
        <ShortcutsPanel
          shortcuts={shortcuts!}
          onSelect={handleShortcutSelect}
          disabled={disabled}
        />
        <Divider orientation="vertical" flexItem />
        <Box sx={{ flex: 1, p: 2.5 }}>{gridContent}</Box>
      </Box>
    ) : (
      <Box sx={{ flex: 1, p: 2.5 }}>{gridContent}</Box>
    );

    return (
      <Box sx={sx}>
        <Box sx={{ display: "flex", ...borderStyles }}>
          {/* Left panel */}
          <Box
            sx={{
              width: 220,
              flexShrink: 0,
              bgcolor: accentColor ?? "background.paper",
              p: 3,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            {headerSection}
          </Box>
          {/* Right panel */}
          {rightArea}
        </Box>
        {helperTextNode}
      </Box>
    );
  }

  // ── Portrait layout ───────────────────────────────────────────────────────
  const calendarArea = hasShortcuts ? (
    <Box sx={{ display: "flex" }}>
      <ShortcutsPanel
        shortcuts={shortcuts!}
        onSelect={handleShortcutSelect}
        disabled={disabled}
      />
      <Divider orientation="vertical" flexItem />
      <Box sx={{ flex: 1, minWidth: 0, p: 2.5 }}>{gridContent}</Box>
    </Box>
  ) : (
    <Box sx={{ p: 2.5 }}>{gridContent}</Box>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Box sx={sx}>
      <Box sx={borderStyles}>
        {accentColor ? (
          // Colored header panel above calendar
          <>
            <Box sx={{ bgcolor: accentColor, p: 2.5 }}>
              {headerSection}
            </Box>
            {calendarArea}
          </>
        ) : (
          // Default: header inline at top of calendar area
          hasShortcuts ? (
            <Box sx={{ display: "flex" }}>
              <ShortcutsPanel
                shortcuts={shortcuts!}
                onSelect={handleShortcutSelect}
                disabled={disabled}
              />
              <Divider orientation="vertical" flexItem />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ p: 2.5 }}>
                  {headerSection}
                  {gridContent}
                </Box>
              </Box>
            </Box>
          ) : (
            <Box sx={{ p: 2.5 }}>
              {headerSection}
              {gridContent}
            </Box>
          )
        )}
      </Box>
      {helperTextNode}
    </Box>
  );
}

// ─── DateRangePicker (public API) ─────────────────────────────────────────────

export function DateRangePicker<T extends FieldValues = FieldValues>(
  props: DateRangePickerProps<T>
) {
  if (isControlled(props)) {
    const { control, name, rules, onChange: extraOnChange, ...rest } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <DateRangePickerInner
            {...rest}
            value={(value as DateRange | undefined) ?? { start: null, end: null }}
            onChange={(range) => {
              onChange(range);
              extraOnChange?.(range);
            }}
            error={rest.error || !!error}
            helperText={error?.message ?? rest.helperText}
          />
        )}
      />
    );
  }

  // Uncontrolled
  const { defaultValue, value: valueProp, onChange, ...rest } =
    props as UncontrolledDateRangePickerProps;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [internalValue, setInternalValue] = React.useState<DateRange>(
    valueProp ?? defaultValue ?? { start: null, end: null }
  );

  const handleChange = (range: DateRange) => {
    setInternalValue(range);
    onChange?.(range);
  };

  return (
    <DateRangePickerInner
      {...rest}
      value={internalValue}
      onChange={handleChange}
    />
  );
}

DateRangePicker.displayName = "DateRangePicker";
