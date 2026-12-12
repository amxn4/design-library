"use client";
import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useContext,
  createContext,
} from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getExpandedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  type ColumnOrderState,
  type ColumnPinningState,
  type Row,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Checkbox,
  Typography,
  IconButton,
  Tooltip,
  Skeleton,
  useTheme,
} from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import DragHandleIcon from "@mui/icons-material/DragHandle";

import { ColumnMenu } from "./ColumnMenu";
import { ColumnVisibilityPanel } from "./ColumnVisibilityPanel";
import { BulkActionBar } from "./BulkActionBar";
import type { TableProps, TableFeatureConfig } from "./types";

const ROW_DRAG_PREFIX = "row::";
const COL_DRAG_PREFIX = "col::";

const DEFAULT_FEATURES: Required<TableFeatureConfig> = {
  selectable: true,
  sortable: true,
  resizable: true,
  reorderable: true,
  stickyColumns: true,
  rowHover: true,
  virtualized: true,
  rowHeight: 36,
  editable: true,
  expandable: false,
  columnVisibility: true,
  addColumn: true,
  pagination: true,
  loading: false,
  infiniteScroll: false,
  rowReorderable: false,
};

// ─── Row drag context (passes useSortable listeners to the handle) ────────────
const RowDragContext = createContext<{
  enabled: boolean;
  listeners: ReturnType<typeof useSortable>["listeners"];
  attributes: ReturnType<typeof useSortable>["attributes"] | undefined;
  isDragging: boolean;
}>({ enabled: false, listeners: undefined, attributes: undefined, isDragging: false });

// ─── Draggable column label ────────────────────────────────────────────────────
function DraggableColLabel({
  columnId,
  isActive,
  onClick,
  children,
}: {
  columnId: string;
  isActive: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `${COL_DRAG_PREFIX}${columnId}` });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        flex: 1,
        overflow: "hidden",
        cursor: "grab",
        transform: CSS.Transform.toString(transform),
        transition: transition ?? "transform 220ms cubic-bezier(0.25, 1, 0.5, 1)",
        opacity: isDragging || isActive ? 0 : 1,
      }}
    >
      {children}
    </div>
  );
}

// ─── Draggable row handle ─────────────────────────────────────────────────────
// Uses RowDragContext when inside SortableTableRow (non-virtualized).
// Falls back to its own useSortable for virtualized mode.
function DraggableRowHandle({ rowId }: { rowId: string }) {
  const ctx = useContext(RowDragContext);
  const own = useSortable({
    id: `${ROW_DRAG_PREFIX}${rowId}`,
    disabled: ctx.enabled, // disabled when SortableTableRow owns the sortable
  });
  const listeners  = ctx.enabled ? ctx.listeners  : own.listeners;
  const attributes = ctx.enabled ? ctx.attributes : own.attributes;
  const isDragging = ctx.enabled ? ctx.isDragging : own.isDragging;
  const ref        = ctx.enabled ? undefined      : own.setNodeRef;
  return (
    <div
      ref={ref}
      {...attributes}
      {...listeners}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: isDragging ? "grabbing" : "grab",
        opacity: 0.45,
        width: "100%",
        height: "100%",
        touchAction: "none",
      }}
    >
      <DragHandleIcon style={{ fontSize: 18 }} />
    </div>
  );
}

// ─── Sortable table row (non-virtualized row reorder) ─────────────────────────
// Wraps <tr> with useSortable so the whole row gets the dnd-kit transform,
// causing sibling rows to animate (slide) out of the way during drag.
function SortableTableRow({
  rowId,
  style,
  "data-row-id": dataRowId,
  isSelected,
  onMouseEnter,
  onMouseLeave,
  children,
}: {
  rowId: string;
  style: React.CSSProperties;
  "data-row-id": string;
  isSelected?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `${ROW_DRAG_PREFIX}${rowId}` });
  return (
    <RowDragContext.Provider value={{ enabled: true, listeners, attributes, isDragging }}>
      <tr
        ref={setNodeRef}
        className="tbl-row"
        data-row-id={dataRowId}
        {...(isSelected ? { "data-selected": "" } : {})}
        style={{
          ...style,
          transform: CSS.Transform.toString(transform),
          transition: transition ?? "transform 220ms cubic-bezier(0.25, 1, 0.5, 1)",
          opacity: isDragging ? 0 : (style.opacity as number ?? 1),
          // Lift any row that has an active dnd-kit transform above the default
          // DOM stacking order. Without this, rows that shift downward (positive-Y
          // transform, i.e. when dragging UP) are painted behind later DOM rows
          // and their animation is invisible.
          zIndex: transform ? 1 : undefined,
        }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </tr>
    </RowDragContext.Provider>
  );
}

// ─── Inline cell editor ───────────────────────────────────────────────────────
function CellEditor({
  value,
  onSave,
  onCancel,
  isDark,
}: {
  value: string;
  onSave: (v: string) => void;
  onCancel: () => void;
  isDark: boolean;
}) {
  const [val, setVal] = useState(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, width: "100%" }}>
      <input
        autoFocus
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSave(val);
          if (e.key === "Escape") onCancel();
        }}
        style={{
          flex: 1, border: "2px solid #0052cc", borderRadius: 3,
          padding: "1px 6px", fontSize: 13, outline: "none", minWidth: 0,
          background: isDark ? "#1a1a1a" : "#fff",
          color: isDark ? "#e0e0e0" : "#1a1a1a",
        }}
      />
      <button onClick={() => onSave(val)} style={{ border: "none", background: "none", cursor: "pointer", color: "#36b37e", padding: 2, display: "flex" }}>
        <CheckIcon sx={{ fontSize: 15 }} />
      </button>
      <button onClick={onCancel} style={{ border: "none", background: "none", cursor: "pointer", color: "#de350b", padding: 2, display: "flex" }}>
        <CloseIcon sx={{ fontSize: 15 }} />
      </button>
    </div>
  );
}

// ─── Main Table ───────────────────────────────────────────────────────────────
export function Table<TData extends object>({
  data,
  columns: userColumns,
  features: featureOverrides,
  height = 600,
  totalCount,
  sorting: controlledSorting,
  onSortingChange,
  columnVisibility: controlledVisibility,
  onColumnVisibilityChange,
  columnOrder: controlledOrder,
  onColumnOrderChange,
  onRowOrderChange,
  onColumnReorder,
  onSelectionChange,
  bulkActions,
  renderExpandedRow,
  onScrollEnd,
  onCellEdit,
  onAddColumn,
  onRefresh,
  sx,
  availableColumns = [],
  pinnedLeft = [],
  pinnedRight = [],
  loadingRowCount = 8,
}: TableProps<TData>) {
  const features = useMemo(
    () => ({ ...DEFAULT_FEATURES, ...featureOverrides }),
    [featureOverrides]
  );

  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const bg = theme.palette.background.paper;
  const divColor = theme.palette.divider;
  const primaryMain = theme.palette.primary.main;
  const textPrimary = theme.palette.text.primary;
  const hoverBg = isDark ? "rgba(255,255,255,0.10)" : "rgba(9,30,66,0.08)";
  const cellHoverBg = isDark ? "rgba(255,255,255,0.14)" : "rgba(9,30,66,0.13)";
  const selectedBg = isDark ? "rgba(0,82,204,0.20)" : "rgba(0,82,204,0.07)";
  // Opaque equivalents for sticky cells (transparent colors bleed through scrolled content)
  const hoverBgSolid = isDark ? "#2f2f2f" : "#eceef2";
  const cellHoverBgSolid = isDark ? "#353535" : "#e5e8ee";
  const selectedBgSolid = isDark ? "#0d2a52" : "#e8eef8";

  // ── State ──────────────────────────────────────────────────────────────────
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalVisibility, setInternalVisibility] = useState<VisibilityState>({});
  const [internalOrder, setInternalOrder] = useState<ColumnOrderState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    left: [
      ...((featureOverrides as TableFeatureConfig & { rowReorderable?: boolean })?.rowReorderable ? ["rowDrag"] : []),
      ...(features.selectable ? ["select"] : []),
      ...pinnedLeft,
    ],
    right: pinnedRight,
  });
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [editingCell, setEditingCell] = useState<{ rowIndex: number; columnId: string } | null>(null);
  const [colMenuAnchor, setColMenuAnchor] = useState<HTMLElement | null>(null);
  const [colMenuTarget, setColMenuTarget] = useState<string>("");
  const [visibilityAnchor, setVisibilityAnchor] = useState<HTMLElement | null>(null);
  // hoveredRow state removed — hover is now driven by DOM attribute (see hoveredRef below)
  const [hoveredCell, setHoveredCell] = useState<{ rowId: string; colId: string } | null>(null);
  const [isScrolledV, setIsScrolledV] = useState(false);
  const [isScrolledH, setIsScrolledH] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [overDragId, setOverDragId] = useState<string | null>(null);
  const [rowOrder, setRowOrder] = useState<string[]>([]);
  const [resizingColId, setResizingColId] = useState<string | null>(null);

  const sorting = controlledSorting ?? internalSorting;
  const setSorting = onSortingChange ?? setInternalSorting;
  const visibility = controlledVisibility ?? internalVisibility;
  const setVisibility = onColumnVisibilityChange ?? setInternalVisibility;
  const columnOrder = controlledOrder ?? internalOrder;

  const scrollRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);

  // ── DOM-driven hover — zero React re-renders ─────────────────────────────
  // Native mousemove fires sub-millisecond compared to React synthetic events.
  // Scroll uses a flag-based rAF that is NEVER cancelled between events, so
  // elementFromPoint runs on every frame during fast scrolling.
  const hoveredRef = useRef<HTMLElement | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number } | null>(null);

  // DOM helper — sets/clears data-hovered and directly mutates <td> backgrounds.
  // No React state involved → zero re-renders on mouse move.
  const setHovered = useCallback((el: HTMLElement | null) => {
    if (el === hoveredRef.current) return;

    // ── Restore previous row's <td> backgrounds ──────────────────────────
    if (hoveredRef.current) {
      hoveredRef.current.removeAttribute("data-hovered");
      hoveredRef.current.querySelectorAll<HTMLElement>("td").forEach((td) => {
        td.style.backgroundColor = td.getAttribute("data-orig-bg") ?? "";
        td.removeAttribute("data-orig-bg");
      });
    }

    hoveredRef.current = el;

    // ── Apply hover backgrounds to new row's <td> elements ───────────────
    if (el) {
      el.setAttribute("data-hovered", "");
      // Don't override selected rows — their bg is already correct
      if (!el.hasAttribute("data-selected")) {
        el.querySelectorAll<HTMLElement>("td").forEach((td) => {
          td.setAttribute("data-orig-bg", td.style.backgroundColor);
          // Pinned cells need opaque bg so scrolled content doesn't bleed through
          td.style.backgroundColor = td.hasAttribute("data-pinned")
            ? hoverBgSolid
            : hoverBg;
        });
      }
    }
  }, [hoverBg, hoverBgSolid]);

  // Re-apply hover bg after React re-renders that reset inline <td> styles.
  // useLayoutEffect fires synchronously before paint — no visible flicker.
  useLayoutEffect(() => {
    const el = hoveredRef.current;
    if (!el || !el.hasAttribute("data-hovered") || el.hasAttribute("data-selected")) return;
    el.querySelectorAll<HTMLElement>("td").forEach((td) => {
      td.style.backgroundColor = td.hasAttribute("data-pinned") ? hoverBgSolid : hoverBg;
    });
  });

  // Hit-test: fire once per scroll frame to keep hover correct while rows move
  const hoverHitTest = useCallback(() => {
    const pos = pointerPosRef.current;
    if (!pos) return;
    const hit = document.elementFromPoint(pos.x, pos.y);
    let target: Element | null = hit;
    while (target && target.tagName !== "TR") target = target.parentElement;
    setHovered(target as HTMLElement | null);
  }, [setHovered]);

  // ── Native mouse + scroll listeners ──────────────────────────────────────
  // Attached once (re-attached only when theme changes setHovered/hoverHitTest).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // mousemove: instantly find the <tr> under the cursor and apply hover
    const onMouseMove = (e: MouseEvent) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
      let target: EventTarget | null = e.target;
      while (target instanceof Element && target.tagName !== "TR") {
        target = target.parentElement;
      }
      setHovered(target instanceof HTMLElement ? target : null);
    };

    const onMouseLeave = () => {
      pointerPosRef.current = null;
      setHovered(null);
      setHoveredCell(null);
    };

    // scroll: flag-based rAF — NOT cancelled between events so the callback
    // fires every frame during fast scrolling (previous approach cancelled the
    // rAF on each new scroll event, meaning it never fired while scrolling).
    let hitTestPending = false;
    const onScroll = () => {
      setIsScrolledV(el.scrollTop > 2);
      setIsScrolledH(el.scrollLeft > 2);
      if (!hitTestPending) {
        hitTestPending = true;
        requestAnimationFrame(() => {
          hitTestPending = false;
          hoverHitTest();
        });
      }
    };

    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("mouseleave", onMouseLeave);
    el.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseleave", onMouseLeave);
      el.removeEventListener("scroll", onScroll);
    };
  // Re-attach whenever setHovered or hoverHitTest changes (i.e. on theme change)
  }, [setHovered, hoverHitTest]);

  // ── Build columns ─────────────────────────────────────────────────────────
  const columns = useMemo<ColumnDef<TData, unknown>[]>(() => {
    const cols: ColumnDef<TData, unknown>[] = [];

    if ((featureOverrides as TableFeatureConfig & { rowReorderable?: boolean })?.rowReorderable) {
      cols.push({
        id: "rowDrag",
        size: 36, minSize: 36, maxSize: 36,
        enableResizing: false, enableSorting: false, enableHiding: false,
        header: () => null,
        cell: ({ row }) => <DraggableRowHandle rowId={row.id} />,
      });
    }

    if (features.selectable) {
      cols.push({
        id: "select",
        size: 44, minSize: 44, maxSize: 44,
        enableResizing: false, enableSorting: false, enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            size="small"
            sx={{ p: 0 }}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            indeterminate={row.getIsSomeSelected()}
            onChange={row.getToggleSelectedHandler()}
            size="small"
            sx={{ p: 0 }}
            onClick={(e) => e.stopPropagation()}
          />
        ),
      });
    }

    if (features.expandable) {
      cols.push({
        id: "expander",
        size: 32, minSize: 32, maxSize: 32,
        enableResizing: false, enableSorting: false, enableHiding: false,
        header: () => null,
        cell: ({ row }) => row.getCanExpand() ? (
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); setExpanded(p => ({ ...p, [row.id]: !p[row.id] })); }}
            sx={{ p: 0, transform: expanded[row.id] ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
            <KeyboardArrowRightIcon sx={{ fontSize: 16 }} />
          </IconButton>
        ) : null,
      });
    }

    return [...cols, ...userColumns];
  }, [features.selectable, features.expandable, userColumns, expanded, featureOverrides]);

  // ── Table instance ────────────────────────────────────────────────────────
  const table = useReactTable({
    data: features.loading ? ([] as TData[]) : data,
    columns,
    state: { sorting, columnVisibility: visibility, columnOrder, rowSelection, columnPinning },
    enableRowSelection: features.selectable,
    enableMultiRowSelection: features.selectable,
    enableColumnResizing: features.resizable,
    columnResizeMode: "onChange",
    onSortingChange: setSorting as Parameters<typeof useReactTable>[0]["onSortingChange"],
    onColumnVisibilityChange: setVisibility as Parameters<typeof useReactTable>[0]["onColumnVisibilityChange"],
    onColumnOrderChange: (updater) => {
      const next = typeof updater === "function" ? updater(internalOrder) : updater;
      setInternalOrder(next);
      onColumnOrderChange?.(next);
    },
    onRowSelectionChange: setRowSelection,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: features.sortable ? getSortedRowModel() : undefined,
    getExpandedRowModel: features.expandable ? getExpandedRowModel() : undefined,
  });

  // ── Init column/row order ─────────────────────────────────────────────────
  useEffect(() => {
    if (internalOrder.length === 0) {
      setInternalOrder(table.getAllLeafColumns().map((c) => c.id));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (rowOrder.length === 0 && data.length > 0) {
      setRowOrder(data.map((_, i) => String(i)));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.length]);

  // ── Selection change notify ───────────────────────────────────────────────
  const selectedRows = table.getSelectedRowModel().rows;
  useEffect(() => {
    onSelectionChange?.(selectedRows as Row<TData>[]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRows.length]);

  // ── Virtualization ────────────────────────────────────────────────────────
  const rows = table.getRowModel().rows;
  const virtualizer = useVirtualizer({
    count: features.loading ? loadingRowCount : rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => features.rowHeight,
    // Pre-render ~3× the visible viewport (≈50 rows, 1800 px buffer per side
    // at 36 px/row) — enough to absorb fast scrolling without heavy DOM cost.
    overscan: 30,
  });
  const virtualItems = virtualizer.getVirtualItems();

  // handleScroll removed — scroll shadow + hover hit-test are now handled by
  // the native "scroll" listener in the useEffect above.

  // ── Infinite scroll ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!features.infiniteScroll || !onScrollEnd) return;
    const el = scrollRef.current;
    if (!el) return;
    const h = () => { if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) onScrollEnd(); };
    el.addEventListener("scroll", h, { passive: true });
    return () => el.removeEventListener("scroll", h);
  }, [features.infiniteScroll, onScrollEnd]);

  // ── DnD sensors ──────────────────────────────────────────────────────────
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = useCallback((e: DragStartEvent) => {
    setActiveDragId(e.active.id as string);
  }, []);

  const handleDragOver = useCallback((e: DragOverEvent) => {
    setOverDragId(e.over?.id as string ?? null);
  }, []);

  const handleDragEnd = useCallback((e: DragEndEvent) => {
    setActiveDragId(null);
    setOverDragId(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Row drag
    if (activeId.startsWith(ROW_DRAG_PREFIX) && overId.startsWith(ROW_DRAG_PREFIX)) {
      const aRow = activeId.replace(ROW_DRAG_PREFIX, "");
      const oRow = overId.replace(ROW_DRAG_PREFIX, "");
      setRowOrder((prev) => {
        const ai = prev.indexOf(aRow);
        const oi = prev.indexOf(oRow);
        if (ai === -1 || oi === -1) return prev;
        const next = arrayMove(prev, ai, oi);
        onRowOrderChange?.(next);
        return next;
      });
      return;
    }

    // Column drag
    if (activeId.startsWith(COL_DRAG_PREFIX) && overId.startsWith(COL_DRAG_PREFIX)) {
      const aCol = activeId.replace(COL_DRAG_PREFIX, "");
      const oCol = overId.replace(COL_DRAG_PREFIX, "");
      setInternalOrder((prev) => {
        const ai = prev.indexOf(aCol);
        const oi = prev.indexOf(oCol);
        if (ai === -1 || oi === -1) return prev;
        const next = arrayMove(prev, ai, oi);
        onColumnOrderChange?.(next);
        onColumnReorder?.(next);
        return next;
      });
    }
  }, [onColumnOrderChange, onColumnReorder, onRowOrderChange]);

  // ── Body resize handler ───────────────────────────────────────────────────
  const createBodyResizeHandler = useCallback(
    (columnId: string) => (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const col = table.getColumn(columnId);
      if (!col) return;
      const startX = e.clientX;
      const startSize = col.getSize();
      setResizingColId(columnId);

      const onMove = (mv: MouseEvent) => {
        const delta = mv.clientX - startX;
        table.setColumnSizing((prev) => ({
          ...prev,
          [columnId]: Math.max(col.columnDef.minSize ?? 40, startSize + delta),
        }));
      };
      const onUp = () => {
        setResizingColId(null);
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [table]
  );

  // ── Helpers ───────────────────────────────────────────────────────────────
  const openColMenu = (e: React.MouseEvent<HTMLElement>, colId: string) => {
    e.stopPropagation();
    const el = e.currentTarget;
    setColMenuTarget(colId);
    setColMenuAnchor(el);
  };

  const getColForMenu = () =>
    table.getAllLeafColumns().find((c) => c.id === colMenuTarget) ?? null;

  const visibleHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const colDragIds = visibleHeaders
    .filter((h) => h.column.id !== "select" && h.column.id !== "expander" && h.column.id !== "rowDrag")
    .map((h) => `${COL_DRAG_PREFIX}${h.column.id}`);

  // Pinned boundary columns for separator shadow
  const leftPinnedCols = table.getLeftLeafColumns();
  const rightPinnedCols = table.getRightLeafColumns();
  const lastLeftPinnedId = leftPinnedCols[leftPinnedCols.length - 1]?.id;
  const firstRightPinnedId = rightPinnedCols[0]?.id;

  // Active/over column IDs (strip prefix)
  const activeColId = activeDragId?.startsWith(COL_DRAG_PREFIX)
    ? activeDragId.replace(COL_DRAG_PREFIX, "")
    : null;
  const overColId = overDragId?.startsWith(COL_DRAG_PREFIX)
    ? overDragId.replace(COL_DRAG_PREFIX, "")
    : null;

  // Active/over row IDs (strip prefix)
  const activeRowId = activeDragId?.startsWith(ROW_DRAG_PREFIX)
    ? activeDragId.replace(ROW_DRAG_PREFIX, "")
    : null;
  const overRowId = overDragId?.startsWith(ROW_DRAG_PREFIX)
    ? overDragId.replace(ROW_DRAG_PREFIX, "")
    : null;

  // Stable row order — no live-preview during drag (avoids layout gaps)
  const orderedRows = useMemo(() => {
    if (rowOrder.length === 0) return rows;
    return rowOrder
      .map(id => rows.find(r => r.id === id))
      .filter((r): r is NonNullable<typeof rows[0]> => r != null);
  }, [rowOrder, rows]);

  // Must be after orderedRows — matches render order so verticalListSortingStrategy
  // calculates transforms against the correct visual positions
  const rowDragIds = orderedRows.map((r) => `${ROW_DRAG_PREFIX}${r.id}`);

  // ── th renderer ───────────────────────────────────────────────────────────
  const renderTh = (
    header: (typeof visibleHeaders)[number],
    isLastData: boolean
  ) => {
    const col = header.column;
    const isPinned = col.getIsPinned();
    const isSorted = col.getIsSorted();
    const isSpecial = ["select", "expander", "rowDrag"].includes(col.id);
    const isColResizing = col.getIsResizing() || resizingColId === col.id;
    const isActiveDrag = activeColId === col.id;

    // Sticky separator — always visible on pinned column boundaries
    const isBoundaryLeft = col.id === lastLeftPinnedId;
    const isBoundaryRight = col.id === firstRightPinnedId;

    const stickyStyle: React.CSSProperties = isPinned
      ? {
          position: "sticky",
          left: isPinned === "left" ? col.getStart("left") : undefined,
          right: isPinned === "right" ? col.getAfter("right") : undefined,
          zIndex: 12,
        }
      : {};

    const thBg = bg;
    // Use inset box-shadow for sticky borders — immune to borderCollapse scroll-away bug
    const thBoxShadow = [
      isBoundaryLeft ? `inset -1px 0 0 ${divColor}` : null,
      isBoundaryRight ? `inset 1px 0 0 ${divColor}` : null,
    ]
      .filter(Boolean)
      .join(", ") || undefined;

    const thStyle: React.CSSProperties = {
      ...stickyStyle,
      width: header.getSize(),
      minWidth: col.columnDef.minSize,
      maxWidth: col.columnDef.maxSize,
      height: 36,
      padding: "0 10px",
      textAlign: "left",
      verticalAlign: "middle",
      borderBottom: `1px solid ${divColor}`,
      borderRight: isColResizing ? "2px solid #0052cc" : (!isBoundaryLeft ? `1px solid ${divColor}` : undefined),
      backgroundColor: thBg,
      userSelect: "none",
      whiteSpace: "nowrap",
      transition: "background-color 120ms ease, border-color 120ms ease",
      position: isPinned ? "sticky" : "relative",
      boxShadow: thBoxShadow,
    };

    const thContent = (
      <>
        {header.isPlaceholder ? null : (
          <div
            style={{ display: "flex", alignItems: "center", gap: 4, height: "100%", overflow: "hidden" }}
            onMouseEnter={() => !isSpecial && setHoveredCell({ rowId: "", colId: col.id })}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {features.reorderable && !isSpecial ? (
              <DraggableColLabel
                columnId={col.id}
                isActive={isActiveDrag}
                onClick={
                  features.sortable && col.getCanSort() && !isActiveDrag
                    ? (col.getToggleSortingHandler() as React.MouseEventHandler<HTMLDivElement>)
                    : undefined
                }
              >
                {!isActiveDrag && (
                  <>
                    <span style={{ fontSize: 13, fontWeight: 600, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: textPrimary, transition: "color 120ms ease" }}>
                      {flexRender(col.columnDef.header, header.getContext())}
                    </span>
                    {/* Sort indicator — always shown when sorted; shown dimmed on hover when unsorted */}
                    {features.sortable && col.getCanSort() && (isSorted || hoveredCell?.colId === col.id) && (() => {
                      const colLabel = String(col.columnDef.header ?? col.id);
                      const tooltipTitle = isSorted === "asc"
                        ? `${colLabel} • Sort Z to A`
                        : isSorted === "desc"
                        ? `${colLabel} • Clear sort`
                        : `${colLabel} • Sort A to Z`;
                      return (
                        <Tooltip title={tooltipTitle} placement="bottom" arrow>
                          <span style={{
                            color: isSorted ? primaryMain : textPrimary,
                            opacity: isSorted ? 1 : 0.35,
                            display: "flex",
                            flexShrink: 0,
                            transition: "opacity 120ms ease, color 120ms ease",
                          }}>
                            {isSorted === "desc"
                              ? <ArrowDownwardIcon sx={{ fontSize: 13 }} />
                              : <ArrowUpwardIcon sx={{ fontSize: 13 }} />}
                          </span>
                        </Tooltip>
                      );
                    })()}
                  </>
                )}
              </DraggableColLabel>
            ) : (
              <div style={{ display: "flex", alignItems: "center", flex: 1, overflow: "hidden", ...(!isSpecial && { fontSize: 13, fontWeight: 600, color: textPrimary }) }}>
                {flexRender(col.columnDef.header, header.getContext())}
              </div>
            )}

            {!isSpecial && (hoveredCell?.colId === col.id || colMenuTarget === col.id) && (
              <IconButton size="small" onClick={(e) => openColMenu(e, col.id)} sx={{ p: 0.25, flexShrink: 0, opacity: 0.7 }}>
                <MoreHorizIcon sx={{ fontSize: 15 }} />
              </IconButton>
            )}

            {features.addColumn && hoveredCell?.colId === col.id && !isSpecial && !isLastData && (
              <Tooltip title="Add column" placement="top">
                <IconButton
                  size="small"
                  sx={{ position: "absolute", right: -9, top: "50%", transform: "translateY(-50%)", zIndex: 20, p: 0, bgcolor: primaryMain, color: "#fff", "&:hover": { bgcolor: "#0043a6" }, width: 18, height: 18 }}
                  onClick={(e) => { e.stopPropagation(); onAddColumn?.(col.id); }}
                >
                  <AddIcon sx={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            )}
          </div>
        )}
        {features.resizable && col.getCanResize() && !isSpecial && (
          <div
            onMouseDown={header.getResizeHandler()}
            onTouchStart={header.getResizeHandler()}
            style={{ position: "absolute", right: 0, top: 0, height: "100%", width: 6, cursor: "col-resize", userSelect: "none", touchAction: "none", zIndex: 15, background: "transparent" }}
          />
        )}
      </>
    );

    return (
      <th key={header.id} style={thStyle}>
        {thContent}
      </th>
    );
  };

  // ── td renderer ───────────────────────────────────────────────────────────
  // isRowHovered is now always false for virtualized rows — row bg is handled
  // by the CSS rule targeting tr.tbl-row[data-hovered] defined below.
  const renderTd = (
    cell: ReturnType<ReturnType<typeof table.getRowModel>["rows"][number]["getVisibleCells"]>[number],
    rowIndex: number,
    rowId: string,
    isSelected: boolean,
    isRowHovered: boolean
  ) => {
    const colId = cell.column.id;
    const isEditing = editingCell?.rowIndex === rowIndex && editingCell?.columnId === colId;
    const isPinned = cell.column.getIsPinned();
    const isSpecial = ["select", "expander", "rowDrag"].includes(colId);
    const isColResizing = cell.column.getIsResizing() || resizingColId === colId;
    const isCellHovered = hoveredCell?.rowId === rowId && hoveredCell?.colId === colId;
    const isColDragActive = activeColId === colId;

    // Boundary — always visible on pinned column edges
    const isBoundaryLeft = colId === lastLeftPinnedId;
    const isBoundaryRight = colId === firstRightPinnedId;

    // Background: cell hover > row hover > selected > default
    // Sticky cells need opaque colors so scrolled content doesn't bleed through
    const cellBg = isSelected
      ? (isPinned ? selectedBgSolid : selectedBg)
      : isCellHovered && isRowHovered && !isSpecial
      ? (isPinned ? cellHoverBgSolid : cellHoverBg)
      : isRowHovered
      ? (isPinned ? hoverBgSolid : hoverBg)
      : bg;

    // Use inset box-shadow for sticky borders — immune to borderCollapse scroll-away bug
    const tdBoxShadow = [
      isBoundaryLeft ? `inset -1px 0 0 ${divColor}` : null,
      isBoundaryRight ? `inset 1px 0 0 ${divColor}` : null,
    ]
      .filter(Boolean)
      .join(", ") || undefined;

    return (
      <td
        key={cell.id}
        {...(isPinned ? { "data-pinned": "" } : {})}
        style={{
          padding: "0 10px",
          height: features.rowHeight,
          borderBottom: `1px solid ${divColor}`,
          borderRight: isColResizing ? "2px solid #0052cc" : (!isBoundaryLeft ? `1px solid ${divColor}` : undefined),
          overflow: "hidden",
          verticalAlign: "middle",
          width: cell.column.getSize(),
          maxWidth: cell.column.getSize(),
          fontSize: 13,
          color: textPrimary,
          backgroundColor: isPinned ? cellBg : (isColDragActive ? "rgba(0,82,204,0.04)" : cellBg),
          opacity: isColDragActive ? 0.5 : 1,
          transition: "background-color 100ms ease, opacity 150ms ease, border-color 120ms ease",
          position: isPinned ? "sticky" : "relative",
          left: isPinned === "left" ? cell.column.getStart("left") : undefined,
          right: isPinned === "right" ? cell.column.getAfter("right") : undefined,
          zIndex: isPinned ? 3 : undefined,
          boxShadow: tdBoxShadow,
        }}
        onMouseEnter={() => setHoveredCell({ rowId, colId })}
        onMouseLeave={() => setHoveredCell(null)}
        onDoubleClick={() => {
          if (features.editable && !isSpecial) {
            setEditingCell({ rowIndex, columnId: colId });
          }
        }}
      >
        {isEditing ? (
          <CellEditor
            isDark={isDark}
            value={String(cell.getValue() ?? "")}
            onSave={(v) => { onCellEdit?.(rowIndex, colId, v); setEditingCell(null); }}
            onCancel={() => setEditingCell(null)}
          />
        ) : (
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </div>
        )}

        {/* Body resize handle */}
        {features.resizable && cell.column.getCanResize() && !isSpecial && (
          <div
            onMouseDown={createBodyResizeHandler(colId)}
            style={{
              position: "absolute", right: 0, top: 0,
              height: "100%", width: 6,
              cursor: "col-resize", userSelect: "none", touchAction: "none",
              zIndex: 5, background: "transparent",
            }}
          />
        )}
      </td>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ position: "relative", ...(sx as React.CSSProperties) }}>
      {/* Hover bg is applied directly to <td> via JS (setHovered / useLayoutEffect).
          Only need CSS for the selected-row <td> tint so it survives re-renders
          without requiring React state for every selection toggle. */}
      <style>{`
        .tbl-row[data-selected] > td:not([data-pinned]) {
          background-color: ${selectedBg} !important;
        }
        .tbl-row[data-selected] > td[data-pinned] {
          background-color: ${selectedBgSolid} !important;
        }
      `}</style>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => { setActiveDragId(null); setOverDragId(null); }}
      >
        {/* Scrollable container */}
        <div
          ref={scrollRef}
          style={{
            height: typeof height === "number" ? `${height}px` : height,
            overflowY: "auto",
            overflowX: "auto",
            borderRadius: 4,
            border: `1px solid ${divColor}`,
            position: "relative",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
              minWidth: table.getTotalSize(),
            }}
          >
            <colgroup>
              {visibleHeaders.map((h) => (
                <col key={h.id} style={{ width: h.getSize(), minWidth: h.getSize() }} />
              ))}
            </colgroup>

            {/* THEAD */}
            <thead
              ref={theadRef}
              style={{
                position: "sticky", top: 0, zIndex: 10,
                boxShadow: isScrolledV
                  ? isDark ? "0 2px 6px rgba(0,0,0,0.35)" : "0 2px 6px rgba(9,30,66,0.09)"
                  : undefined,
                transition: "box-shadow 180ms ease",
              }}
            >
              {table.getHeaderGroups().map((hg) => (
                <SortableContext
                  key={hg.id}
                  items={colDragIds}
                  strategy={horizontalListSortingStrategy}
                >
                  <tr>
                    {hg.headers.map((h, i) =>
                      renderTh(h, i === hg.headers.length - 1)
                    )}
                    {features.columnVisibility && (
                      <th
                        style={{
                          width: 40, minWidth: 40, padding: "0 4px",
                          textAlign: "center",
                          borderBottom: `1px solid ${divColor}`,
                          backgroundColor: bg,
                          position: "sticky", right: 0, zIndex: 12,
                        }}
                      >
                        <IconButton size="small" onClick={(e) => setVisibilityAnchor(e.currentTarget)} sx={{ p: 0.4 }}>
                          <ViewColumnIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                      </th>
                    )}
                  </tr>
                </SortableContext>
              ))}
            </thead>

            {/* TBODY */}
            <SortableContext
              items={rowDragIds}
              strategy={verticalListSortingStrategy}
            >
              <tbody
                style={
                  features.virtualized
                    ? { height: virtualizer.getTotalSize(), position: "relative", display: "block" }
                    : undefined
                }
              >
                {features.loading
                  ? Array.from({ length: loadingRowCount }).map((_, i) => (
                      <tr key={`sk-${i}`}
                        style={features.virtualized ? { display: "table", tableLayout: "fixed", width: "100%" } : undefined}>
                        {visibleHeaders.map((h) => (
                          <td key={h.id}
                            style={{
                              padding: "0 10px", height: features.rowHeight,
                              borderBottom: `1px solid ${divColor}`,
                              width: h.column.getSize(), verticalAlign: "middle",
                            }}>
                            <Skeleton variant="text" width={h.column.id === "select" ? 18 : "70%"} height={16} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : features.virtualized
                  ? virtualItems.map((vItem) => {
                      const row = orderedRows[vItem.index];
                      if (!row) return null;
                      const isSelected = row.getIsSelected();
                      // row bg is now purely CSS-driven (no isHovered state)
                      const rowBg = isSelected ? selectedBg : bg;

                      const isActiveRow = activeRowId === row.id;

                      return (
                        <React.Fragment key={row.id}>
                          <tr
                            className="tbl-row"
                            data-index={vItem.index}
                            data-row-id={row.id}
                            ref={virtualizer.measureElement}
                            {...(isSelected ? { "data-selected": "" } : {})}
                            style={{
                              position: "absolute", top: 0, left: 0,
                              width: "100%",
                              transform: `translateY(${vItem.start}px)`,
                              display: "table", tableLayout: "fixed",
                              backgroundColor: rowBg,
                              transition: "background-color 60ms ease, opacity 120ms ease",
                              opacity: isActiveRow ? 0.35 : 1,
                            }}
                          >
                            {row.getVisibleCells().map((cell) =>
                              renderTd(cell, vItem.index, row.id, isSelected, false)
                            )}
                          </tr>
                          {expanded[row.id] && renderExpandedRow && (
                            <tr style={{
                              position: "absolute", top: 0, left: 0, width: "100%",
                              transform: `translateY(${vItem.start + features.rowHeight}px)`,
                              display: "table", tableLayout: "fixed",
                            }}>
                              <td colSpan={visibleHeaders.length + 1}>
                                <div style={{ padding: "8px 12px", background: hoverBg }}>
                                  {renderExpandedRow(row)}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  : orderedRows.map((row, rowIndex) => {
                      const isSelected = row.getIsSelected();
                      // row bg is now purely CSS-driven (no isHovered state)
                      const rowBg = isSelected ? selectedBg : bg;

                      const isActiveRow = activeRowId === row.id;
                      const rowStyle: React.CSSProperties = {
                        backgroundColor: rowBg,
                        opacity: isActiveRow ? 0.35 : 1,
                        position: "relative",
                      };
                      const rowCells = (
                        <>
                          {row.getVisibleCells().map((cell) =>
                            renderTd(cell, rowIndex, row.id, isSelected, false)
                          )}
                        </>
                      );

                      return (
                        <React.Fragment key={row.id}>
                          {features.rowReorderable ? (
                            <SortableTableRow
                              rowId={row.id}
                              data-row-id={row.id}
                              isSelected={isSelected}
                              style={rowStyle}
                            >
                              {rowCells}
                            </SortableTableRow>
                          ) : (
                            <tr
                              className="tbl-row"
                              data-row-id={row.id}
                              {...(isSelected ? { "data-selected": "" } : {})}
                              style={{ ...rowStyle, transition: "background-color 60ms ease, opacity 120ms ease" }}
                            >
                              {rowCells}
                            </tr>
                          )}
                          {expanded[row.id] && renderExpandedRow && (
                            <tr>
                              <td colSpan={visibleHeaders.length + 1}>
                                <div style={{ padding: "8px 12px", background: hoverBg }}>
                                  {renderExpandedRow(row)}
                                </div>
                              </td>

                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
              </tbody>
            </SortableContext>
          </table>

          {/* Row drop indicator — only for virtualized (non-virt uses useSortable transforms) */}
          {activeRowId && overRowId && features.virtualized && (() => {
            const activeRowIndex = orderedRows.findIndex(r => r.id === activeRowId);
            const overRowIndex = orderedRows.findIndex(r => r.id === overRowId);
            if (activeRowIndex === -1 || overRowIndex === -1) return null;
            const theadH = theadRef.current?.offsetHeight ?? features.rowHeight;
            // Place line below the over-row when moving down, above when moving up
            const insertAfter = activeRowIndex < overRowIndex;
            let lineY: number;
            if (features.virtualized) {
              const vItem = virtualItems.find(vi => orderedRows[vi.index]?.id === overRowId);
              lineY = theadH + (vItem ? vItem.start + (insertAfter ? features.rowHeight : 0) : 0);
            } else {
              lineY = theadH + overRowIndex * features.rowHeight + (insertAfter ? features.rowHeight : 0);
            }
            return (
              <div
                style={{
                  position: "absolute",
                  left: 0, right: 0,
                  top: lineY - 1,
                  height: 2,
                  background: "#0052cc",
                  pointerEvents: "none",
                  zIndex: 20,
                  borderRadius: 1,
                }}
              />
            );
          })()}

          {/* Column drop indicator — thin vertical line at insertion point */}
          {overColId && activeColId && (() => {
            const overCol = table.getColumn(overColId);
            const activeCol = table.getColumn(activeColId);
            if (!overCol || !activeCol) return null;
            // Insert before or after based on whether active is moving left/right
            const activeStart = activeCol.getStart();
            const overStart = overCol.getStart();
            const lineX = activeStart < overStart
              ? overStart + overCol.getSize() - 1  // inserting after → right edge
              : overStart - 1;                      // inserting before → left edge
            return (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: lineX,
                  width: 2,
                  background: "#0052cc",
                  pointerEvents: "none",
                  zIndex: 20,
                  borderRadius: 1,
                }}
              />
            );
          })()}
        </div>

        {/* Drag overlay — ghost for column or row drag */}
        <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
          {activeColId ? (
            <div
              style={{
                width: table.getColumn(activeColId)?.getSize() ?? 100,
                height: scrollRef.current?.clientHeight ?? (typeof height === "number" ? height : 400),
                background: isDark ? "rgba(0,82,204,0.10)" : "rgba(0,82,204,0.06)",
                border: "2px solid #0052cc",
                borderRadius: 2,
                cursor: "grabbing",
                userSelect: "none",
              }}
            />
          ) : activeRowId ? (
            <div
              style={{
                width: scrollRef.current?.clientWidth ?? 600,
                height: features.rowHeight,
                background: isDark ? "rgba(0,82,204,0.10)" : "rgba(0,82,204,0.06)",
                border: "2px solid #0052cc",
                borderRadius: 2,
                cursor: "grabbing",
                userSelect: "none",
              }}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Footer */}
      {features.pagination && (
        <div
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            padding: "8px 12px", borderTop: `1px solid ${divColor}`, backgroundColor: bg,
          }}
        >
          <Typography variant="body2" sx={{ fontSize: 13, color: "text.secondary" }}>
            {rows.length} of {totalCount ?? rows.length}
          </Typography>
          <IconButton size="small" onClick={onRefresh} sx={{ p: 0.4 }}>
            <RefreshIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </div>
      )}

      {/* Column context menu */}
      {colMenuTarget && getColForMenu() && (
        <ColumnMenu
          column={getColForMenu()!}
          anchorEl={colMenuAnchor}
          onClose={() => { setColMenuAnchor(null); setColMenuTarget(""); }}
          features={{
            sortable: features.sortable,
            stickyColumns: features.stickyColumns,
            resizable: features.resizable,
          }}
        />
      )}

      {/* Column visibility panel */}
      {features.columnVisibility && (
        <ColumnVisibilityPanel
          table={table}
          anchorEl={visibilityAnchor}
          onClose={() => setVisibilityAnchor(null)}
          availableColumns={availableColumns}
        />
      )}

      {/* Bulk action bar */}
      {features.selectable && (
        <BulkActionBar
          selectedRows={selectedRows as Row<unknown>[]}
          totalCount={totalCount ?? rows.length}
          actions={bulkActions}
          onClear={() => table.resetRowSelection()}
          onSelectAll={() => table.toggleAllPageRowsSelected(true)}
        />
      )}
    </div>
  );
}
