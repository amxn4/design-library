"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import MuiTypography from "@mui/material/Typography";
import MuiIconButton from "@mui/material/IconButton";
import MuiSelect from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormHelperText from "@mui/material/FormHelperText";
import { keyframes } from "@emotion/react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

// ─── Keyframes ──────────────────────────────────────────────────────────────────

const exitUp = keyframes`
  from { transform: translateY(0)    scale(1);    opacity: 1; }
  to   { transform: translateY(-80%) scale(0.85); opacity: 0; }
`;
const exitDown = keyframes`
  from { transform: translateY(0)   scale(1);    opacity: 1; }
  to   { transform: translateY(80%) scale(0.85); opacity: 0; }
`;
const enterFromBelow = keyframes`
  from { transform: translateY(80%) scale(0.85); opacity: 0; }
  to   { transform: translateY(0)   scale(1);    opacity: 1; }
`;
const enterFromAbove = keyframes`
  from { transform: translateY(-80%) scale(0.85); opacity: 0; }
  to   { transform: translateY(0)    scale(1);    opacity: 1; }
`;

// Grid slide keyframes — used when navigating between months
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

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface CalendarEvent {
  date: Date;
  /** Any CSS color value, e.g. "red", "#4caf50", "rgb(0,0,255)" */
  color?: string;
}

/** `"portrait"` stacks header + grid vertically; `"landscape"` puts the header panel on the left. */
export type CalendarLayout = "portrait" | "landscape";

/** How the selected date is formatted in the display header. */
export type CalendarDateFormat = "short" | "full";

type BaseCalendarProps = {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  defaultValue?: Date | null;

  /** Portrait (default) or landscape split layout. */
  layout?: CalendarLayout;

  /**
   * Accent color for the header (portrait "colored") or left panel (landscape).
   * Accepts any CSS color string. When omitted the header renders on the same dark bg.
   */
  color?: string;

  /** Small label rendered above the date (e.g. "SELECT DATE"). */
  label?: string;

  /** Render the component inside a rounded card/border. */
  bordered?: boolean;

  /** Show days from the previous/next month in the calendar grid. */
  showAdjacentMonths?: boolean;

  /**
   * When provided, only the supplied dates are selectable.
   * All other dates appear muted/disabled.
   */
  allowedDates?: Date[];

  /** Coloured dots rendered below day numbers. */
  events?: CalendarEvent[];

  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;

  /** How the selected date is shown in the header. Default `"short"` → "Sat, Nov 1". */
  dateFormat?: CalendarDateFormat;

  error?: boolean;
  helperText?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;

  sx?: object;
};

type UncontrolledCalendarProps = BaseCalendarProps & {
  control?: undefined;
  name?: string;
  rules?: undefined;
};

type ControlledCalendarProps<T extends FieldValues> = Omit<
  BaseCalendarProps,
  "onChange"
> & {
  control: Control<T>;
  name: Path<T>;
  rules?: RegisterOptions<T, Path<T>>;
  onChange?: (date: Date | null) => void;
};

export type CalendarProps<T extends FieldValues = FieldValues> =
  | UncontrolledCalendarProps
  | ControlledCalendarProps<T>;

function isControlled<T extends FieldValues>(
  props: CalendarProps<T>
): props is ControlledCalendarProps<T> {
  return (props as ControlledCalendarProps<T>).control !== undefined;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const DAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_SHORT = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];
const MONTH_FULL = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAY_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ─── Utilities ─────────────────────────────────────────────────────────────────

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatShort(d: Date) {
  return `${DAY_SHORT[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

function formatFull(d: Date) {
  return `${MONTH_FULL[d.getMonth()]} ${d.getDate()}`;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

function buildGrid(year: number, month: number, showAdjacent: boolean): CalendarDay[][] {
  const firstDow = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalRows = showAdjacent ? 6 : Math.ceil((firstDow + daysInMonth) / 7);
  const totalCells = totalRows * 7;

  const prevM = month === 0 ? 11 : month - 1;
  const prevY = month === 0 ? year - 1 : year;
  const daysInPrev = new Date(prevY, prevM + 1, 0).getDate();
  const nextM = month === 11 ? 0 : month + 1;
  const nextY = month === 11 ? year + 1 : year;

  const cells: CalendarDay[] = [];

  for (let i = 0; i < totalCells; i++) {
    if (i < firstDow) {
      cells.push({
        date: new Date(prevY, prevM, daysInPrev - firstDow + i + 1),
        isCurrentMonth: false,
      });
    } else if (i >= firstDow + daysInMonth) {
      cells.push({
        date: new Date(nextY, nextM, i - firstDow - daysInMonth + 1),
        isCurrentMonth: false,
      });
    } else {
      cells.push({ date: new Date(year, month, i - firstDow + 1), isCurrentMonth: true });
    }
  }

  const grid: CalendarDay[][] = [];
  for (let i = 0; i < cells.length; i += 7) grid.push(cells.slice(i, i + 7));
  return grid;
}

// ─── AnimatedDateDisplay ────────────────────────────────────────────────────────

interface AnimatedDateDisplayProps {
  date: Date | null;
  dateFormat: CalendarDateFormat;
  label?: string;
  accentColor?: string;
  /** Show portrait compact size (h4) vs landscape larger size (h3). */
  large?: boolean;
  /** Force text/label colour — used for white-on-colour headers. */
  textColor?: string;
}

function AnimatedDateDisplay({
  date,
  dateFormat,
  label,
  large = false,
  textColor,
}: AnimatedDateDisplayProps) {
  const prevRef = React.useRef<Date | null>(date);
  const keyRef = React.useRef(0);

  const [incoming, setIncoming] = React.useState<{
    date: Date | null;
    key: number;
    anim: "enterFromBelow" | "enterFromAbove" | "none";
  }>({ date, key: 0, anim: "none" });

  const [out, setOut] = React.useState<{
    date: Date | null;
    anim: "exitUp" | "exitDown";
  } | null>(null);

  React.useEffect(() => {
    const prev = prevRef.current;
    const curr = date;

    const unchanged =
      prev === curr ||
      (prev !== null && curr !== null && isSameDay(prev, curr));
    if (unchanged) return;

    const forward =
      curr === null || prev === null
        ? true
        : curr.getTime() > prev.getTime();

    if (prev !== undefined) {
      setOut({ date: prev, anim: forward ? "exitUp" : "exitDown" });
    }

    keyRef.current += 1;
    setIncoming({
      date: curr,
      key: keyRef.current,
      anim: forward ? "enterFromBelow" : "enterFromAbove",
    });
    prevRef.current = curr;

    const t = setTimeout(() => setOut(null), 360);
    return () => clearTimeout(t);
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const animMap = {
    exitUp,
    exitDown,
    enterFromBelow,
    enterFromAbove,
  } as const;

  const variant = large ? "h3" : "h4";
  const weight = 300;
  const dur = "280ms";
  const easing = "cubic-bezier(0.32, 0.72, 0, 1)";

  const renderText = (d: Date | null) =>
    d
      ? dateFormat === "full"
        ? formatFull(d)
        : formatShort(d)
      : "Enter date";

  // Landscape allows the date text to wrap (e.g. "Tue,\nNov 4"); portrait keeps it on one line.
  const wrapText = large ? "normal" : "nowrap";
  // Container height must accommodate wrapped text in landscape.
  const containerHeight = large ? "8rem" : "3rem";

  const textSx = {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    fontWeight: weight,
    whiteSpace: wrapText,
    ...(textColor ? { color: textColor } : {}),
  };

  return (
    <Box sx={{ overflow: "hidden" }}>
      {label && (
        <MuiTypography
          variant="caption"
          sx={{
            display: "block",
            letterSpacing: 2,
            textTransform: "uppercase",
            opacity: 0.75,
            mb: 0.75,
            ...(textColor ? { color: textColor } : {}),
          }}
        >
          {label}
        </MuiTypography>
      )}
      {/* Fixed-height clipping box — both children are absolute so they overlap during animation */}
      <Box sx={{ position: "relative", overflow: "hidden", height: containerHeight }}>
        {/* Outgoing — exits in the chosen direction */}
        {out && (
          <MuiTypography
            variant={variant}
            sx={{
              ...textSx,
              pointerEvents: "none",
              animation: `${animMap[out.anim]} ${dur} ${easing} forwards`,
            }}
          >
            {renderText(out.date)}
          </MuiTypography>
        )}
        {/* Incoming — enters from the opposite direction */}
        <MuiTypography
          key={incoming.key}
          variant={variant}
          sx={{
            ...textSx,
            animation:
              incoming.anim !== "none"
                ? `${animMap[incoming.anim]} ${dur} ${easing} forwards`
                : "none",
          }}
        >
          {renderText(incoming.date)}
        </MuiTypography>
      </Box>
    </Box>
  );
}

// ─── Calendar Navigation ────────────────────────────────────────────────────────

interface NavProps {
  year: number;
  month: number;
  onMonthChange: (m: number) => void;
  onYearChange: (y: number) => void;
  onNavDir?: (dir: "forward" | "backward") => void;
  minDate?: Date;
  maxDate?: Date;
}

function CalendarNav({
  year,
  month,
  onMonthChange,
  onYearChange,
  onNavDir,
  minDate,
  maxDate,
}: NavProps) {
  const canPrev =
    !minDate ||
    new Date(year, month - 1, 1) >=
      new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const canNext =
    !maxDate ||
    new Date(year, month + 1, 1) <=
      new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  const nav = (delta: number) => {
    onNavDir?.(delta > 0 ? "forward" : "backward");
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    onMonthChange(m);
    onYearChange(y);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 200 }, (_, i) => currentYear - 100 + i);

  const iconBtnSx = (disabled: boolean) => ({
    size: "small" as const,
    disabled,
    sx: {
      p: 0.5,
      color: disabled ? "action.disabled" : "text.primary",
    },
  });

  const selectSx = {
    fontSize: "0.875rem",
    fontWeight: 500,
    "& .MuiSelect-select": { py: 0, pr: "20px !important", pl: 0 },
    "& .MuiSvgIcon-root": {
      width: 16,
      height: 16,
      right: 0,
      top: "calc(50% - 8px)",
    },
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mb: 1.5,
        px: 0.5,
      }}
    >
      {/* Month nav */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
        <MuiIconButton {...iconBtnSx(!canPrev)} onClick={() => nav(-1)}>
          <ChevronLeftIcon fontSize="small" />
        </MuiIconButton>
        <MuiSelect
          value={month}
          onChange={(e) => {
            const newM = Number(e.target.value);
            onNavDir?.(newM > month ? "forward" : "backward");
            onMonthChange(newM);
          }}
          variant="standard"
          disableUnderline
          IconComponent={ArrowDropDownIcon}
          sx={selectSx}
          MenuProps={{
            PaperProps: { sx: { maxHeight: 220, bgcolor: "background.paper" } },
          }}
        >
          {MONTH_SHORT.map((m, i) => (
            <MenuItem key={m} value={i} sx={{ typography: "body2" }}>
              {m}
            </MenuItem>
          ))}
        </MuiSelect>
        <MuiIconButton {...iconBtnSx(!canNext)} onClick={() => nav(1)}>
          <ChevronRightIcon fontSize="small" />
        </MuiIconButton>
      </Box>

      {/* Year nav */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
        <MuiIconButton
          size="small"
          sx={{ p: 0.5 }}
          onClick={() => {
            onNavDir?.("backward");
            onYearChange(year - 1);
          }}
        >
          <ChevronLeftIcon fontSize="small" />
        </MuiIconButton>
        <MuiSelect
          value={year}
          onChange={(e) => {
            const newY = Number(e.target.value);
            onNavDir?.(newY > year ? "forward" : "backward");
            onYearChange(newY);
          }}
          variant="standard"
          disableUnderline
          IconComponent={ArrowDropDownIcon}
          sx={selectSx}
          MenuProps={{
            PaperProps: { sx: { maxHeight: 220, bgcolor: "background.paper" } },
          }}
        >
          {years.map((y) => (
            <MenuItem key={y} value={y} sx={{ typography: "body2" }}>
              {y}
            </MenuItem>
          ))}
        </MuiSelect>
        <MuiIconButton
          size="small"
          sx={{ p: 0.5 }}
          onClick={() => {
            onNavDir?.("forward");
            onYearChange(year + 1);
          }}
        >
          <ChevronRightIcon fontSize="small" />
        </MuiIconButton>
      </Box>
    </Box>
  );
}

// ─── Day Cell ───────────────────────────────────────────────────────────────────

interface DayCellProps {
  day: CalendarDay;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
  accentColor?: string;
  cellEvents: CalendarEvent[];
  onClick: () => void;
}

function DayCell({
  day,
  isSelected,
  isToday,
  isDisabled,
  accentColor,
  cellEvents,
  onClick,
}: DayCellProps) {
  // Selected fill: accent color if provided, otherwise theme primary
  const selectedBg = accentColor ?? "primary.main";
  const todayBorderColor = accentColor ?? "currentColor";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0,
        pb: "10px",
        position: "relative",
      }}
    >
      {/* Day button — MUI IconButton gives native ripple on click */}
      <MuiIconButton
        onClick={onClick}
        disabled={isDisabled}
        size="small"
        sx={{
          width: 40,
          height: 40,
          p: 0,
          border: isToday && !isSelected ? `1px solid ${todayBorderColor}` : "none",
          bgcolor: isSelected ? selectedBg : "transparent",
          color: isSelected
            ? "#fff"
            : !day.isCurrentMonth
            ? "text.disabled"
            : "text.primary",
          fontSize: "1rem",
          fontWeight: isSelected ? 600 : 400,
          lineHeight: 1,
          "&:hover": {
            bgcolor: isSelected ? selectedBg : "rgba(120, 120, 120, 0.4)",
          },
          "&.Mui-disabled": {
            color: "text.disabled",
            bgcolor: "transparent",
          },
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: accentColor ?? "primary.main",
            outlineOffset: 2,
          },
        }}
      >
        {day.date.getDate()}
      </MuiIconButton>

      {/* Event dots */}
      {cellEvents.length > 0 && (
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            display: "flex",
            gap: "3px",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {cellEvents.slice(0, 3).map((evt, i) => (
            <Box
              key={i}
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: evt.color ?? "success.main",
                flexShrink: 0,
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

// ─── CalendarInner (pure calendar without RHF wrapper) ─────────────────────────

interface CalendarInnerProps extends BaseCalendarProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  error?: boolean;
}

function CalendarInner({
  value,
  onChange,
  layout = "portrait",
  color,
  label,
  bordered = false,
  showAdjacentMonths = false,
  allowedDates,
  events = [],
  minDate,
  maxDate,
  dateFormat = "short",
  error,
  helperText,
  disabled = false,
  sx,
}: CalendarInnerProps) {
  const today = React.useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = React.useState<number>(
    () => value?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = React.useState<number>(
    () => value?.getMonth() ?? today.getMonth()
  );

  // Keep view in sync when an external value is applied
  React.useEffect(() => {
    if (value) {
      setViewYear(value.getFullYear());
      setViewMonth(value.getMonth());
    }
  }, [value]);

  const grid = React.useMemo(
    () => buildGrid(viewYear, viewMonth, showAdjacentMonths),
    [viewYear, viewMonth, showAdjacentMonths]
  );

  // ── Grid slide animation ────────────────────────────────────────────────────

  /** Set by CalendarNav (or adjacent-month click) BEFORE the view state updates. */
  const navDirRef = React.useRef<"forward" | "backward">("forward");

  const [gridAnimKey, setGridAnimKey] = React.useState(0);
  const [gridEnterAnim, setGridEnterAnim] = React.useState<
    "slideInFromRight" | "slideInFromLeft" | null
  >(null);
  const [outgoingSnapshot, setOutgoingSnapshot] = React.useState<{
    rows: CalendarDay[][];
    exitAnim: "slideOutLeft" | "slideOutRight";
  } | null>(null);

  // Stores the grid from the previous render so we can snapshot it on change.
  const prevGridRef = React.useRef<CalendarDay[][] | null>(null);

  React.useEffect(() => {
    const prev = prevGridRef.current;
    if (prev !== null && prev !== grid) {
      const dir = navDirRef.current;
      setOutgoingSnapshot({
        rows: prev,
        exitAnim: dir === "forward" ? "slideOutLeft" : "slideOutRight",
      });
      setGridEnterAnim(dir === "forward" ? "slideInFromRight" : "slideInFromLeft");
      setGridAnimKey((k) => k + 1);
      const t = setTimeout(() => setOutgoingSnapshot(null), 280);
      prevGridRef.current = grid;
      return () => clearTimeout(t);
    }
    prevGridRef.current = grid;
  }, [grid]); // eslint-disable-line react-hooks/exhaustive-deps

  // ───────────────────────────────────────────────────────────────────────────

  const handleDayClick = (day: CalendarDay) => {
    if (disabled) return;
    if (allowedDates && !allowedDates.some((d) => isSameDay(d, day.date)))
      return;
    if (minDate && day.date < minDate) return;
    if (maxDate && day.date > maxDate) return;

    // Navigate view when clicking an adjacent-month day
    if (!day.isCurrentMonth) {
      navDirRef.current =
        day.date > new Date(viewYear, viewMonth, 15) ? "forward" : "backward";
      setViewYear(day.date.getFullYear());
      setViewMonth(day.date.getMonth());
    }
    onChange(day.date);
  };

  const isDayDisabled = (day: CalendarDay) => {
    if (disabled) return true;
    if (!day.isCurrentMonth && !showAdjacentMonths) return true;
    if (allowedDates && !allowedDates.some((d) => isSameDay(d, day.date)))
      return true;
    if (minDate && day.date < minDate) return true;
    if (maxDate && day.date > maxDate) return true;
    return false;
  };

  const accentColor = color ?? undefined;

  // ── Sections ─────────────────────────────────────────────────────────────────

  // Text is white when displayed on a coloured background (header or landscape panel)
  const headerTextColor = accentColor ? "#fff" : undefined;

  const headerSection = (
    <AnimatedDateDisplay
      date={value}
      dateFormat={dateFormat}
      label={label}
      accentColor={accentColor}
      large={layout === "landscape"}
      textColor={headerTextColor}
    />
  );

  const slideAnimMap = { slideOutLeft, slideOutRight, slideInFromRight, slideInFromLeft };
  const SLIDE_DUR = "260ms";
  const SLIDE_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

  const renderWeekRows = (rows: CalendarDay[][]) =>
    rows.map((week, wi) => (
      <Box key={wi} sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
        {week.map((day, di) => {
          const cellEvents = events.filter((e) => isSameDay(e.date, day.date));
          return (
            <DayCell
              key={di}
              day={day}
              isSelected={!!(value && isSameDay(value, day.date))}
              isToday={isSameDay(day.date, today)}
              isDisabled={isDayDisabled(day)}
              accentColor={accentColor}
              cellEvents={cellEvents}
              onClick={() => handleDayClick(day)}
            />
          );
        })}
      </Box>
    ));

  const calendarSection = (
    <Box>
      <CalendarNav
        year={viewYear}
        month={viewMonth}
        onMonthChange={(m) => setViewMonth(m)}
        onYearChange={(y) => setViewYear(y)}
        onNavDir={(dir) => { navDirRef.current = dir; }}
        minDate={minDate}
        maxDate={maxDate}
      />

      {/* Day-of-week headers — static, never animates */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          mb: 0.5,
        }}
      >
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

      {/* Animated day rows */}
      <Box sx={{ position: "relative", overflow: "hidden" }}>
        {/* Outgoing month — absolute so it doesn't affect container height */}
        {outgoingSnapshot && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              pointerEvents: "none",
              animation: `${slideAnimMap[outgoingSnapshot.exitAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`,
            }}
          >
            {renderWeekRows(outgoingSnapshot.rows)}
          </Box>
        )}
        {/* Incoming month — in normal flow so container height tracks it */}
        <Box
          key={gridAnimKey}
          sx={{
            animation: gridEnterAnim
              ? `${slideAnimMap[gridEnterAnim]} ${SLIDE_DUR} ${SLIDE_EASE} forwards`
              : "none",
          }}
        >
          {renderWeekRows(grid)}
        </Box>
      </Box>
    </Box>
  );

  // ── Layout ───────────────────────────────────────────────────────────────────

  const showHeaderPanel = !!(label || color || layout === "landscape");

  const borderStyles = bordered
    ? {
        border: "1px solid",
        borderColor: error ? "error.main" : "divider",
        borderRadius: 2,
        overflow: "hidden",
      }
    : {};

  if (layout === "landscape") {
    return (
      <Box>
        <Box
          sx={{
            display: "flex",
            ...borderStyles,
            ...sx,
          }}
        >
          {/* Left panel — fixed width, text wraps naturally, bottom-aligned */}
          <Box
            sx={{
              width: 260,
              flexShrink: 0,
              bgcolor: accentColor ?? "background.paper",
              p: 3,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              minHeight: 320,
            }}
          >
            {headerSection}
          </Box>

          {/* Right panel */}
          <Box sx={{ flex: 1, p: 2.5 }}>{calendarSection}</Box>
        </Box>
        {(helperText ?? error) && (
          <FormHelperText error={error} sx={{ mx: 1.75, mt: 0.5 }}>
            {helperText}
          </FormHelperText>
        )}
      </Box>
    );
  }

  // Portrait
  return (
    <Box sx={sx}>
      <Box sx={borderStyles}>
        {showHeaderPanel && (
          <Box
            sx={{
              bgcolor: accentColor ?? "transparent",
              p: 2.5,
            }}
          >
            {headerSection}
          </Box>
        )}
        <Box sx={{ p: 2 }}>
          {!showHeaderPanel && (
            <Box sx={{ mb: 2 }}>{headerSection}</Box>
          )}
          {calendarSection}
        </Box>
      </Box>
      {(helperText ?? error) && (
        <FormHelperText error={error} sx={{ mx: 1.75, mt: 0.5 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
}

// ─── Calendar (public API) ──────────────────────────────────────────────────────

export function Calendar<T extends FieldValues = FieldValues>(
  props: CalendarProps<T>
) {
  if (isControlled(props)) {
    const {
      control,
      name,
      rules,
      onChange: extraOnChange,
      ...rest
    } = props;

    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <CalendarInner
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

  // Uncontrolled
  const {
    defaultValue,
    value: valueProp,
    onChange,
    ...rest
  } = props as UncontrolledCalendarProps;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [internalValue, setInternalValue] = React.useState<Date | null>(
    valueProp ?? defaultValue ?? null
  );

  const handleChange = (d: Date | null) => {
    setInternalValue(d);
    onChange?.(d);
  };

  return (
    <CalendarInner
      {...rest}
      value={internalValue}
      onChange={handleChange}
    />
  );
}

Calendar.displayName = "Calendar";
