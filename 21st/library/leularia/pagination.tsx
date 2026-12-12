"use client";

import * as React from "react";
import MuiPagination, {
  type PaginationProps as MuiPaginationProps,
} from "@mui/material/Pagination";
import MuiPaginationItem from "@mui/material/PaginationItem";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type PaginationVariant =
  | "standard"        // prev/next text labels + page numbers
  | "first-last"      // adds first/last arrow buttons
  | "simple"          // "Page X of Y" label + Prev/Next buttons
  | "with-jump"       // page numbers + "To page" input
  | "compact"         // "Page X of Y" inline with arrow buttons
  | "filled"          // all pages in outlined rounded-rect boxes
  | "rows-per-page";  // table footer bar: nav arrows + page info + rows dropdown

export interface PaginationProps
  extends Omit<MuiPaginationProps, "variant" | "renderItem"> {
  /** Visual variant */
  paginationVariant?: PaginationVariant;
  /** Total number of pages */
  count: number;
  /** Controlled current page (1-based) */
  page?: number;
  /** Default page for uncontrolled usage */
  defaultPage?: number;
  /** Called when the page changes */
  onChange?: (event: React.ChangeEvent<unknown>, page: number) => void;
  /** Make pagination items fully rounded (circular) */
  rounded?: boolean;
  /** Controlled rows-per-page value (used with "rows-per-page" variant) */
  rowsPerPage?: number;
  /** Default rows-per-page for uncontrolled usage */
  defaultRowsPerPage?: number;
  /** Called when rows-per-page changes */
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  /** Options for the rows-per-page dropdown (defaults to [5,10,15,30,50,100,200,500]) */
  rowsPerPageOptions?: number[];
}

// ─── Shared item styles ─────────────────────────────────────────────────────────
// Applied to every MuiPagination so items have slight rect corners + outlined border

function paginationSx(rounded?: boolean) {
  const radius = rounded ? "50%" : "3px";
  return {
    "& .MuiPaginationItem-root": {
      borderRadius: radius,
      px: rounded ? 0 : 1.25,
      minWidth: 34,
      height: 34,
      border: "1px solid",
      borderColor: "divider",
      transition: "background-color 0.15s, border-color 0.15s",
      "&:hover": {
        bgcolor: "action.hover",
      },
      "&.Mui-selected": {
        borderColor: "transparent",
      },
      "&.MuiPaginationItem-ellipsis": {
        border: "none",
        minWidth: "unset",
      },
    },
  } as const;
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

function usePage(
  page: number | undefined,
  defaultPage: number | undefined,
  onChange: PaginationProps["onChange"]
): [number, (e: React.ChangeEvent<unknown>, p: number) => void] {
  const [internal, setInternal] = React.useState(defaultPage ?? 1);
  const controlled = page !== undefined;
  const current = controlled ? page : internal;

  const handleChange = (e: React.ChangeEvent<unknown>, p: number) => {
    if (!controlled) setInternal(p);
    onChange?.(e, p);
  };

  return [current, handleChange];
}

// ─── Variant renderers ──────────────────────────────────────────────────────────

function StandardPagination({
  count,
  page,
  onChange,
  size,
  color,
  disabled,
  siblingCount,
  boundaryCount,
  rounded,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  size?: MuiPaginationProps["size"];
  color?: MuiPaginationProps["color"];
  disabled?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  rounded?: boolean;
}) {
  return (
    <MuiPagination
      count={count}
      page={page}
      onChange={onChange}
      size={size}
      color={color}
      disabled={disabled}
      siblingCount={siblingCount}
      boundaryCount={boundaryCount}
      sx={paginationSx(rounded)}
      renderItem={(item) => (
        <MuiPaginationItem
          {...item}
          slots={{
            previous: () => <ChevronLeftIcon sx={{ fontSize: 18 }} />,
            next: () => <ChevronRightIcon sx={{ fontSize: 18 }} />,
          }}
        />
      )}
    />
  );
}

function FirstLastPagination({
  count,
  page,
  onChange,
  size,
  color,
  disabled,
  siblingCount,
  boundaryCount,
  rounded,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  size?: MuiPaginationProps["size"];
  color?: MuiPaginationProps["color"];
  disabled?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  rounded?: boolean;
}) {
  return (
    <MuiPagination
      count={count}
      page={page}
      onChange={onChange}
      size={size}
      color={color}
      disabled={disabled}
      siblingCount={siblingCount}
      boundaryCount={boundaryCount}
      showFirstButton
      showLastButton
      sx={paginationSx(rounded)}
    />
  );
}

function SimplePagination({
  count,
  page,
  onChange,
  size,
  disabled,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  size?: MuiPaginationProps["size"];
  disabled?: boolean;
}) {
  const isFirst = page <= 1;
  const isLast = page >= count;

  const handlePrev = (e: React.MouseEvent) =>
    !isFirst && onChange(e as unknown as React.ChangeEvent<unknown>, page - 1);
  const handleNext = (e: React.MouseEvent) =>
    !isLast && onChange(e as unknown as React.ChangeEvent<unknown>, page + 1);

  const btnSize = size === "large" ? "large" : size === "small" ? "small" : "medium";

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Typography variant="body2" color="text.secondary">
        Page{" "}
        <Box component="span" fontWeight="bold" color="text.primary">
          {page}
        </Box>{" "}
        of{" "}
        <Box component="span" fontWeight="bold" color="text.primary">
          {count}
        </Box>
      </Typography>
      <Button
        variant="outlined"
        size={btnSize}
        onClick={handlePrev}
        disabled={disabled || isFirst}
        startIcon={<ChevronLeftIcon />}
        sx={{ textTransform: "none", borderRadius: "3px", px: 1.75 }}
      >
        Previous
      </Button>
      <Button
        variant="outlined"
        size={btnSize}
        onClick={handleNext}
        disabled={disabled || isLast}
        endIcon={<ChevronRightIcon />}
        sx={{ textTransform: "none", borderRadius: "3px", px: 1.75 }}
      >
        Next
      </Button>
    </Box>
  );
}

function WithJumpPagination({
  count,
  page,
  onChange,
  size,
  color,
  disabled,
  siblingCount,
  boundaryCount,
  rounded,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  size?: MuiPaginationProps["size"];
  color?: MuiPaginationProps["color"];
  disabled?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  rounded?: boolean;
}) {
  const [inputValue, setInputValue] = React.useState(String(page));

  React.useEffect(() => {
    setInputValue(String(page));
  }, [page]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const p = parseInt(inputValue, 10);
      if (!isNaN(p) && p >= 1 && p <= count) {
        onChange(e as unknown as React.ChangeEvent<unknown>, p);
      }
    }
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <MuiPagination
        count={count}
        page={page}
        onChange={onChange}
        size={size}
        color={color}
        disabled={disabled}
        siblingCount={siblingCount}
        boundaryCount={boundaryCount}
        sx={paginationSx(rounded)}
      />
      <Typography variant="body2" color="text.secondary" sx={{ ml: 1, whiteSpace: "nowrap" }}>
        To page
      </Typography>
      <TextField
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        size="small"
        inputProps={{ style: { textAlign: "center", width: 40 } }}
        sx={{
          width: 64,
          "& .MuiOutlinedInput-root": {
            borderRadius: "3px",
          },
        }}
      />
    </Box>
  );
}

function CompactPagination({
  count,
  page,
  onChange,
  disabled,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  disabled?: boolean;
}) {
  const isFirst = page <= 1;
  const isLast = page >= count;

  const handlePrev = (e: React.MouseEvent) =>
    !isFirst && onChange(e as unknown as React.ChangeEvent<unknown>, page - 1);
  const handleNext = (e: React.MouseEvent) =>
    !isLast && onChange(e as unknown as React.ChangeEvent<unknown>, page + 1);

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <IconButton
        size="small"
        onClick={handlePrev}
        disabled={disabled || isFirst}
        sx={{
          borderRadius: "3px",
          border: "1px solid",
          borderColor: "divider",
          width: 32,
          height: 32,
        }}
      >
        <ChevronLeftIcon fontSize="small" />
      </IconButton>
      <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
        Page{" "}
        <Box component="span" fontWeight="bold" color="text.primary">
          {page}
        </Box>{" "}
        of{" "}
        <Box component="span" fontWeight="bold" color="text.primary">
          {count}
        </Box>
      </Typography>
      <IconButton
        size="small"
        onClick={handleNext}
        disabled={disabled || isLast}
        sx={{
          borderRadius: "3px",
          border: "1px solid",
          borderColor: "divider",
          width: 32,
          height: 32,
        }}
      >
        <ChevronRightIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

function FilledPagination({
  count,
  page,
  onChange,
  size,
  color,
  disabled,
  siblingCount,
  boundaryCount,
  rounded,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  size?: MuiPaginationProps["size"];
  color?: MuiPaginationProps["color"];
  disabled?: boolean;
  siblingCount?: number;
  boundaryCount?: number;
  rounded?: boolean;
}) {
  return (
    <MuiPagination
      count={count}
      page={page}
      onChange={onChange}
      size={size}
      color={color}
      disabled={disabled}
      siblingCount={siblingCount}
      boundaryCount={boundaryCount}
      variant="outlined"
      shape="rounded"
      sx={paginationSx(rounded)}
    />
  );
}

const DEFAULT_RPP_OPTIONS = [5, 10, 15, 30, 50, 100, 200, 500];

function RowsPerPagePagination({
  count,
  page,
  onChange,
  disabled,
  rowsPerPage,
  defaultRowsPerPage,
  onRowsPerPageChange,
  rowsPerPageOptions = DEFAULT_RPP_OPTIONS,
}: {
  count: number;
  page: number;
  onChange: (e: React.ChangeEvent<unknown>, p: number) => void;
  disabled?: boolean;
  rowsPerPage?: number;
  defaultRowsPerPage?: number;
  onRowsPerPageChange?: (rpp: number) => void;
  rowsPerPageOptions?: number[];
}) {
  const [internalRPP, setInternalRPP] = React.useState(
    defaultRowsPerPage ?? rowsPerPageOptions[0] ?? 10
  );
  const currentRPP = rowsPerPage !== undefined ? rowsPerPage : internalRPP;

  const handleRPPChange = (val: number) => {
    if (rowsPerPage === undefined) setInternalRPP(val);
    onRowsPerPageChange?.(val);
  };

  const isFirst = page <= 1;
  const isLast = page >= count;

  const navBtn = (onClick: () => void, icon: React.ReactNode, isDisabled: boolean) => (
    <IconButton
      size="small"
      onClick={onClick}
      disabled={disabled || isDisabled}
      sx={{ borderRadius: "4px", width: 28, height: 28, color: "text.secondary" }}
    >
      {icon}
    </IconButton>
  );

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "6px",
        overflow: "hidden",
        height: 36,
        px: 0.5,
        gap: 0.25,
        bgcolor: "background.paper",
      }}
    >
      {navBtn(
        () => onChange({} as React.ChangeEvent<unknown>, 1),
        <KeyboardDoubleArrowLeftIcon sx={{ fontSize: 14 }} />,
        isFirst
      )}
      {navBtn(
        () => onChange({} as React.ChangeEvent<unknown>, page - 1),
        <ChevronLeftIcon sx={{ fontSize: 14 }} />,
        isFirst
      )}
      {navBtn(
        () => onChange({} as React.ChangeEvent<unknown>, page + 1),
        <ChevronRightIcon sx={{ fontSize: 14 }} />,
        isLast
      )}
      {navBtn(
        () => onChange({} as React.ChangeEvent<unknown>, count),
        <KeyboardDoubleArrowRightIcon sx={{ fontSize: 14 }} />,
        isLast
      )}

      <Typography
        variant="body2"
        sx={{ px: 1.5, whiteSpace: "nowrap", fontSize: 13, color: "text.primary", fontWeight: 500 }}
      >
        {page} of {count}
      </Typography>

      <Box sx={{ width: "1px", height: 20, bgcolor: "divider", mx: 0.5 }} />

      <Select
        value={currentRPP}
        onChange={(e) => handleRPPChange(Number(e.target.value))}
        disabled={disabled}
        variant="standard"
        disableUnderline
        renderValue={(val) => `${val} Rows`}
        MenuProps={{
          anchorOrigin: { vertical: "top", horizontal: "left" },
          transformOrigin: { vertical: "bottom", horizontal: "left" },
          PaperProps: {
            sx: {
              borderRadius: "6px",
              border: "1px solid",
              borderColor: "divider",
              boxShadow: 3,
              mt: -0.5,
            },
          },
        }}
        sx={{
          fontSize: 13,
          fontWeight: 500,
          pr: 0.5,
          "& .MuiSelect-select": { pr: "24px !important", py: 0 },
        }}
      >
        {rowsPerPageOptions.map((opt) => (
          <MenuItem
            key={opt}
            value={opt}
            selected={opt === currentRPP}
            sx={{
              fontSize: 13,
              fontWeight: 500,
              py: 1,
              "&.Mui-selected": { bgcolor: "action.selected" },
            }}
          >
            {opt} Rows
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────────

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      paginationVariant = "standard",
      count,
      page: pageProp,
      defaultPage,
      onChange,
      size,
      color,
      disabled,
      siblingCount,
      boundaryCount,
      rounded,
      rowsPerPage,
      defaultRowsPerPage,
      onRowsPerPageChange,
      rowsPerPageOptions,
    },
    _ref
  ) {
    const [page, handleChange] = usePage(pageProp, defaultPage, onChange);

    const sharedProps = {
      count,
      page,
      onChange: handleChange,
      size,
      color,
      disabled,
      siblingCount,
      boundaryCount,
      rounded,
    };

    switch (paginationVariant) {
      case "first-last":
        return <FirstLastPagination {...sharedProps} />;
      case "simple":
        return (
          <SimplePagination
            count={count}
            page={page}
            onChange={handleChange}
            size={size}
            disabled={disabled}
          />
        );
      case "with-jump":
        return <WithJumpPagination {...sharedProps} />;
      case "compact":
        return (
          <CompactPagination
            count={count}
            page={page}
            onChange={handleChange}
            disabled={disabled}
          />
        );
      case "filled":
        return <FilledPagination {...sharedProps} />;
      case "rows-per-page":
        return (
          <RowsPerPagePagination
            count={count}
            page={page}
            onChange={handleChange}
            disabled={disabled}
            rowsPerPage={rowsPerPage}
            defaultRowsPerPage={defaultRowsPerPage}
            onRowsPerPageChange={onRowsPerPageChange}
            rowsPerPageOptions={rowsPerPageOptions}
          />
        );
      default:
        return <StandardPagination {...sharedProps} />;
    }
  }
);

Pagination.displayName = "Pagination";
