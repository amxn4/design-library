"use client";

import * as React from "react";
import MuiTextField, {
  type TextFieldProps as MuiTextFieldProps,
} from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Popover from "@mui/material/Popover";
import Box from "@mui/material/Box";
import MuiIconButton from "@mui/material/IconButton";
import MuiTypography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import { useTheme } from "@mui/material/styles";
import { keyframes } from "@emotion/react";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import DateRangeIcon from "@mui/icons-material/DateRange";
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

// ─── Constants ────────────────────────────────────────────────────────────────

const DAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"];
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

function formatMDY(d: Date | null): string {
  if (!d) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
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

// ─── MonthNav ─────────────────────────────────────────────────────────────────

interface MonthNavProps {
  year: number;
  month: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  showPrev?: boolean;
  showNext?: boolean;
}

function MonthNav({
  year,
  month,
  canPrev,
  canNext,
  onPrev,
  onNext,
  showPrev = true,
  showNext = true,
}: MonthNavProps) {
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
  const [animKey, setAnimKey] = React.useState(0);
  const [enterAnim, setEnterAnim] = React.useState<
    "slideInFromRight" | "slideInFromLeft" | null
  >(null);
  const [outGrid, setOutGrid] = React.useState<(Date | null)[][] | null>(null);
  const [outAnim, setOutAnim] = React.useState<"slideOutLeft" | "slideOutRight">(
    "slideOutLeft"
  );
  const prevRef = React.useRef<(Date | null)[][] | null>(null);

  React.useEffect(() => {
    const prev = prevRef.current;
    if (prev !== null && prev !== grid) {
      const dir = navDirRef.current;
      setOutGrid(prev);
      setOutAnim(dir === "forward" ? "slideOutLeft" : "slideOutRight");
      setEnterAnim(dir === "forward" ? "slideInFromRight" : "slideInFromLeft");
      setAnimKey((k) => k + 1);
      const t = setTimeout(() => setOutGrid(null), 280);
      prevRef.current = grid;
      return () => clearTimeout(t);
    }
    prevRef.current = grid;
  }, [grid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box sx={{ position: "relative", overflow: "hidden" }} onMouseLeave={onMouseLeave}>
      {outGrid && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            pointerEvents: "none",
            animation: `${SLIDE_ANIM[outAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`,
          }}
        >
          {children(outGrid)}
        </Box>
      )}
      <Box
        key={animKey}
        sx={{
          animation: enterAnim
            ? `${SLIDE_ANIM[enterAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`
            : "none",
        }}
      >
        {children(grid)}
      </Box>
    </Box>
  );
}

// ─── SingleDayCell ────────────────────────────────────────────────────────────

interface SingleDayCellProps {
  date: Date;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

function SingleDayCell({ date, isSelected, isToday, isDisabled, onClick }: SingleDayCellProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 44,
      }}
    >
      <MuiIconButton
        size="small"
        disabled={isDisabled}
        onClick={onClick}
        sx={{
          width: 40,
          height: 40,
          p: 0,
          fontSize: "0.9375rem",
          fontWeight: isSelected ? 600 : 400,
          border: isToday && !isSelected ? "1px solid" : "none",
          borderColor: "text.secondary",
          bgcolor: isSelected ? "primary.main" : "transparent",
          color: isSelected ? "#fff" : "text.primary",
          "&:hover:not(.Mui-disabled)": {
            bgcolor: isSelected ? "primary.dark" : "rgba(120,120,120,0.35)",
          },
          "&.Mui-disabled": { color: "text.disabled", bgcolor: "transparent" },
          transition: "background-color 120ms ease",
        }}
      >
        {date.getDate()}
      </MuiIconButton>
    </Box>
  );
}

// ─── RangeDayCell ─────────────────────────────────────────────────────────────

interface RangeDayCellProps {
  date: Date;
  isStartCircle: boolean;
  isEndCircle: boolean;
  isHoverCircle: boolean;
  inRange: boolean;
  isBarLo: boolean;
  isBarHi: boolean;
  isBarRowStart: boolean;
  isBarRowEnd: boolean;
  isPillPreview: boolean;
  isToday: boolean;
  isDisabled: boolean;
  pillBg: string;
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
              : "rgba(120,120,120,0.35)",
          },
          "&.Mui-disabled": { color: "text.disabled", bgcolor: "transparent" },
          transition: "background-color 120ms ease",
        }}
      >
        {date.getDate()}
      </MuiIconButton>
    </Box>
  );
});

// ─── SingleCalendarPanel ─────────────────────────────────────────────────────

interface SingleCalendarPanelProps {
  value: Date | null;
  onChange: (d: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

function SingleCalendarPanel({
  value,
  onChange,
  minDate,
  maxDate,
  disabled,
}: SingleCalendarPanelProps) {
  const today = React.useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = React.useState<number>(
    () => value?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = React.useState<number>(
    () => value?.getMonth() ?? today.getMonth()
  );
  const navDirRef = React.useRef<"forward" | "backward">("forward");

  React.useEffect(() => {
    if (value) {
      setViewYear(value.getFullYear());
      setViewMonth(value.getMonth());
    }
  }, [value]);

  const grid = React.useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const canPrev =
    !disabled &&
    (!minDate ||
      new Date(viewYear, viewMonth - 1, 1) >=
        new Date(minDate.getFullYear(), minDate.getMonth(), 1));

  const canNext =
    !disabled &&
    (!maxDate ||
      new Date(viewYear, viewMonth + 1, 1) <=
        new Date(maxDate.getFullYear(), maxDate.getMonth(), 1));

  const navigate = (delta: number) => {
    navDirRef.current = delta > 0 ? "forward" : "backward";
    const raw = viewMonth + delta;
    if (raw < 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else if (raw > 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth(raw);
    }
  };

  const isDayDisabled = (d: Date) => {
    if (disabled) return true;
    if (minDate && d < minDate) return true;
    if (maxDate && d > maxDate) return true;
    return false;
  };

  const renderRows = (rows: (Date | null)[][]) =>
    rows.map((week, wi) => (
      <Box key={wi} sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
        {week.map((day, di) =>
          day ? (
            <SingleDayCell
              key={di}
              date={day}
              isSelected={!!(value && isSameDay(value, day))}
              isToday={isSameDay(day, today)}
              isDisabled={isDayDisabled(day)}
              onClick={() => {
                if (!isDayDisabled(day)) onChange(day);
              }}
            />
          ) : (
            <Box key={di} sx={{ height: 44 }} />
          )
        )}
      </Box>
    ));

  return (
    <Box sx={{ p: 2, minWidth: 300 }}>
      <MonthNav
        year={viewYear}
        month={viewMonth}
        canPrev={canPrev}
        canNext={canNext}
        onPrev={() => navigate(-1)}
        onNext={() => navigate(1)}
      />
      <DayHeaders />
      <AnimatedGrid grid={grid} navDirRef={navDirRef}>
        {(rows) => renderRows(rows)}
      </AnimatedGrid>
    </Box>
  );
}

// ─── DualCalendarPanel ────────────────────────────────────────────────────────

interface DateRangeValue {
  start: Date | null;
  end: Date | null;
}

interface DualCalendarPanelProps {
  value: DateRangeValue;
  onChange: (range: DateRangeValue) => void;
  /** Called when end date is confirmed — use to close the popover. */
  onComplete?: () => void;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  readOnly?: boolean;
}

function DualCalendarPanel({
  value,
  onChange,
  onComplete,
  minDate,
  maxDate,
  disabled,
  readOnly,
}: DualCalendarPanelProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const today = React.useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = React.useState<number>(
    () => value.start?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = React.useState<number>(
    () => value.start?.getMonth() ?? today.getMonth()
  );
  const rightViewYear = viewMonth === 11 ? viewYear + 1 : viewYear;
  const rightViewMonth = (viewMonth + 1) % 12;

  const [startDate, setStartDate] = React.useState<Date | null>(value.start);
  const [endDate, setEndDate] = React.useState<Date | null>(value.end);
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setStartDate(value.start);
    setEndDate(value.end);
  }, [value.start, value.end]);

  const leftGrid = React.useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );
  const rightGrid = React.useMemo(
    () => buildMonthGrid(rightViewYear, rightViewMonth),
    [rightViewYear, rightViewMonth]
  );

  const navDirRef = React.useRef<"forward" | "backward">("forward");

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
    [viewMonth]
  );

  const canPrev =
    !disabled &&
    (!minDate ||
      new Date(viewYear, viewMonth - 1, 1) >=
        new Date(minDate.getFullYear(), minDate.getMonth(), 1));

  const canNext =
    !disabled &&
    (!maxDate ||
      new Date(rightViewYear, rightViewMonth + 1, 1) <=
        new Date(maxDate.getFullYear(), maxDate.getMonth(), 1));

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
      onComplete?.();
    },
    [disabled, readOnly, startDate, endDate, onChange, onComplete]
  );

  const handleMouseEnter = React.useCallback(
    (day: Date) => {
      if (!readOnly && startDate && !endDate) setHoverDate(day);
    },
    [readOnly, startDate, endDate]
  );

  const handleMouseLeave = React.useCallback(() => setHoverDate(null), []);

  const isDayDisabled = React.useCallback(
    (d: Date) => {
      if (disabled) return true;
      if (minDate && d < minDate) return true;
      if (maxDate && d > maxDate) return true;
      return false;
    },
    [disabled, minDate, maxDate]
  );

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

  const pillBg = isDark ? "rgba(255,255,255,0.11)" : "rgba(0,0,0,0.07)";
  const pillPreviewBg = "rgba(120,120,120,0.1)";
  const dashColor = isDark ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.28)";
  const hoverCircleBg = isDark ? theme.palette.grey[600] : theme.palette.grey[400];

  const renderRows = React.useCallback(
    (rows: (Date | null)[][]) =>
      rows.map((week, wi) => (
        <Box key={wi} sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
          {week.map((day, di) => {
            if (!day) return <Box key={di} sx={{ height: 44 }} />;
            const inRange = isInRange(day);
            const isStartCircle = !!(startDate && isSameDay(day, startDate));
            const isEndCircle = !!(endDate && isSameDay(day, endDate));
            const isHoverCircle = !endDate && !!(hoverDate && isSameDay(day, hoverDate));
            const isBarLo = !!(lo && isSameDay(day, lo));
            const isBarHi = !!(hi && isSameDay(day, hi));
            const isBarRowStart =
              inRange && (isBarLo || day.getDay() === 0 || day.getDate() === 1);
            const isBarRowEnd =
              inRange && (isBarHi || day.getDay() === 6 || isLastDayOfMonth(day));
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
      isInRange, startDate, endDate, hoverDate, lo, hi, isPillPreview, today,
      pillBg, pillPreviewBg, dashColor, hoverCircleBg, isDayDisabled,
      handleDayClick, handleMouseEnter,
    ]
  );

  return (
    <Box sx={{ p: 2.5 }} onMouseLeave={handleMouseLeave}>
      <Box sx={{ display: "flex", alignItems: "flex-start" }}>
        {/* Left calendar */}
        <Box sx={{ flex: 1, minWidth: 280 }}>
          <MonthNav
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

        {/* Right calendar */}
        <Box sx={{ flex: 1, minWidth: 280 }}>
          <MonthNav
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
    </Box>
  );
}

// ─── DatePicker Types ─────────────────────────────────────────────────────────

type BaseDatePickerProps = Omit<
  MuiTextFieldProps,
  "onChange" | "value" | "defaultValue" | "select" | "SelectProps"
> & {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** Replace calendar icon with a spinner. */
  loading?: boolean;
  /** Input placeholder. Defaults to "MM/DD/YYYY". */
  placeholder?: string;
};

type UncontrolledDatePickerProps = BaseDatePickerProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledDatePickerProps<T extends FieldValues> = Omit<
  BaseDatePickerProps,
  "onChange"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  onChange?: (date: Date | null) => void;
};

export type DatePickerProps<T extends FieldValues = FieldValues> =
  | UncontrolledDatePickerProps
  | ControlledDatePickerProps<T>;

function isDatePickerControlled<T extends FieldValues>(
  props: DatePickerProps<T>
): props is ControlledDatePickerProps<T> {
  return (props as ControlledDatePickerProps<T>).control !== undefined;
}

// ─── DatePickerInner ──────────────────────────────────────────────────────────

interface DatePickerInnerProps extends BaseDatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
}

function DatePickerInner({
  value,
  onChange,
  minDate,
  maxDate,
  loading,
  disabled,
  placeholder = "MM/DD/YYYY",
  error,
  helperText,
  ...textFieldProps
}: DatePickerInnerProps) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);

  const handleSelect = (d: Date) => {
    onChange(d);
    setOpen(false);
  };

  const endAdornment = (
    <InputAdornment position="end">
      {loading ? (
        <CircularProgress size={18} color="inherit" sx={{ color: "text.secondary" }} />
      ) : (
        <MuiIconButton
          size="small"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          edge="end"
          sx={{ color: "text.secondary" }}
        >
          <CalendarTodayIcon sx={{ fontSize: 18 }} />
        </MuiIconButton>
      )}
    </InputAdornment>
  );

  return (
    <Box ref={anchorRef} sx={{ display: "inline-flex", width: "100%" }}>
      <MuiTextField
        {...textFieldProps}
        value={formatMDY(value)}
        placeholder={placeholder}
        disabled={disabled}
        error={error}
        helperText={helperText}
        onClick={() => {
          if (!disabled && !loading) setOpen((o) => !o);
        }}
        onChange={() => {
          /* read-only — selection via calendar only */
        }}
        InputProps={{
          ...textFieldProps.InputProps,
          endAdornment,
        }}
        inputProps={{
          ...textFieldProps.inputProps,
          readOnly: true,
          style: { cursor: "pointer", ...textFieldProps.inputProps?.style },
        }}
        sx={{ width: "100%", cursor: "pointer", ...textFieldProps.sx }}
      />

      <Popover
        open={open && !disabled}
        anchorEl={anchorRef.current}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        disableAutoFocus
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              bgcolor: "background.paper",
              backgroundImage: "none",
              borderRadius: 2,
              boxShadow: 8,
              overflow: "hidden",
            },
          },
        }}
      >
        <SingleCalendarPanel
          value={value}
          onChange={handleSelect}
          minDate={minDate}
          maxDate={maxDate}
          disabled={disabled}
        />
      </Popover>
    </Box>
  );
}

// ─── DatePicker (public API) ──────────────────────────────────────────────────

export function DatePicker<T extends FieldValues = FieldValues>(
  props: DatePickerProps<T>
) {
  if (isDatePickerControlled(props)) {
    const { control, name, rules, onChange: extraOnChange, ...rest } = props;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <DatePickerInner
            {...rest}
            value={(value as Date | null | undefined) ?? null}
            onChange={(d) => {
              onChange(d);
              extraOnChange?.(d);
            }}
            error={rest.error || !!error}
            helperText={error?.message ?? rest.helperText}
          />
        )}
      />
    );
  }

  const {
    defaultValue,
    value: valueProp,
    onChange,
    ...rest
  } = props as UncontrolledDatePickerProps;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [internalValue, setInternalValue] = React.useState<Date | null>(
    valueProp ?? defaultValue ?? null
  );

  return (
    <DatePickerInner
      {...rest}
      value={internalValue}
      onChange={(d) => {
        setInternalValue(d);
        onChange?.(d);
      }}
    />
  );
}

DatePicker.displayName = "DatePicker";

// ─── DateRangePickerField Types ───────────────────────────────────────────────

export type { DateRangeValue };

type BaseDateRangePickerFieldProps = Omit<
  MuiTextFieldProps,
  "onChange" | "value" | "defaultValue" | "select" | "SelectProps"
> & {
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (range: DateRangeValue) => void;
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** Replace calendar icon with a spinner. */
  loading?: boolean;
  /** Input placeholder. Defaults to "MM/DD/YYYY – MM/DD/YYYY". */
  placeholder?: string;
  /** Range is visible but not interactable. */
  readOnly?: boolean;
};

type UncontrolledDateRangePickerFieldProps = BaseDateRangePickerFieldProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledDateRangePickerFieldProps<T extends FieldValues> = Omit<
  BaseDateRangePickerFieldProps,
  "onChange"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  onChange?: (range: DateRangeValue) => void;
};

export type DateRangePickerFieldProps<T extends FieldValues = FieldValues> =
  | UncontrolledDateRangePickerFieldProps
  | ControlledDateRangePickerFieldProps<T>;

function isRangeControlled<T extends FieldValues>(
  props: DateRangePickerFieldProps<T>
): props is ControlledDateRangePickerFieldProps<T> {
  return (props as ControlledDateRangePickerFieldProps<T>).control !== undefined;
}

// ─── DateRangePickerFieldInner ────────────────────────────────────────────────

interface DateRangePickerFieldInnerProps extends BaseDateRangePickerFieldProps {
  value: DateRangeValue;
  onChange: (range: DateRangeValue) => void;
}

function formatRangeDisplay(range: DateRangeValue): string {
  if (!range.start) return "";
  const s = formatMDY(range.start);
  if (!range.end) return s;
  return `${s} – ${formatMDY(range.end)}`;
}

function DateRangePickerFieldInner({
  value,
  onChange,
  minDate,
  maxDate,
  loading,
  disabled,
  readOnly,
  placeholder = "MM/DD/YYYY – MM/DD/YYYY",
  error,
  helperText,
  ...textFieldProps
}: DateRangePickerFieldInnerProps) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);

  const endAdornment = (
    <InputAdornment position="end">
      {loading ? (
        <CircularProgress size={18} color="inherit" sx={{ color: "text.secondary" }} />
      ) : (
        <MuiIconButton
          size="small"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          edge="end"
          sx={{ color: "text.secondary" }}
        >
          <DateRangeIcon sx={{ fontSize: 18 }} />
        </MuiIconButton>
      )}
    </InputAdornment>
  );

  return (
    <Box ref={anchorRef} sx={{ display: "inline-flex", width: "100%" }}>
      <MuiTextField
        {...textFieldProps}
        value={formatRangeDisplay(value)}
        placeholder={placeholder}
        disabled={disabled}
        error={error}
        helperText={helperText}
        onClick={() => {
          if (!disabled && !loading && !readOnly) setOpen((o) => !o);
        }}
        onChange={() => {
          /* read-only — selection via calendar only */
        }}
        InputProps={{
          ...textFieldProps.InputProps,
          endAdornment,
        }}
        inputProps={{
          ...textFieldProps.inputProps,
          readOnly: true,
          style: { cursor: readOnly ? "default" : "pointer", ...textFieldProps.inputProps?.style },
        }}
        sx={{ width: "100%", ...textFieldProps.sx }}
      />

      <Popover
        open={open && !disabled}
        anchorEl={anchorRef.current}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        disableAutoFocus
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              bgcolor: "background.paper",
              backgroundImage: "none",
              borderRadius: 2,
              boxShadow: 8,
              overflow: "hidden",
            },
          },
        }}
      >
        <DualCalendarPanel
          value={value}
          onChange={onChange}
          onComplete={() => setOpen(false)}
          minDate={minDate}
          maxDate={maxDate}
          disabled={disabled}
          readOnly={readOnly}
        />
      </Popover>
    </Box>
  );
}

// ─── DateRangePickerField (public API) ────────────────────────────────────────

export function DateRangePickerField<T extends FieldValues = FieldValues>(
  props: DateRangePickerFieldProps<T>
) {
  if (isRangeControlled(props)) {
    const { control, name, rules, onChange: extraOnChange, ...rest } = props;
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <DateRangePickerFieldInner
            {...rest}
            value={
              (value as DateRangeValue | undefined) ?? { start: null, end: null }
            }
            onChange={(r) => {
              onChange(r);
              extraOnChange?.(r);
            }}
            error={rest.error || !!error}
            helperText={error?.message ?? rest.helperText}
          />
        )}
      />
    );
  }

  const {
    defaultValue,
    value: valueProp,
    onChange,
    ...rest
  } = props as UncontrolledDateRangePickerFieldProps;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [internalValue, setInternalValue] = React.useState<DateRangeValue>(
    valueProp ?? defaultValue ?? { start: null, end: null }
  );

  return (
    <DateRangePickerFieldInner
      {...rest}
      value={internalValue}
      onChange={(r) => {
        setInternalValue(r);
        onChange?.(r);
      }}
    />
  );
}

DateRangePickerField.displayName = "DateRangePickerField";
