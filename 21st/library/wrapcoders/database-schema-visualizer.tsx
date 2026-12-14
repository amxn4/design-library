"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Grid,
  KeyRound,
  Link2,
  Maximize2,
  Minus,
  MoreVertical,
  Plus,
  Share2,
  Table2,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported SQL data types for schema columns.
 */
export type SchemaColumnType = "int" | "varchar" | "boolean" | "timestamp";

/**
 * Individual column inside a database schema table.
 */
export interface SchemaColumn {
  /** Column identifier. */
  name: string;
  /** SQL data type label. */
  type: SchemaColumnType;
  /** Marks the column as a primary key. */
  isPrimaryKey?: boolean;
  /** Marks the column as a foreign key. */
  isForeignKey?: boolean;
  /** Target table.column reference when foreign key. */
  references?: {
    tableId: string;
    columnName: string;
  };
}

/**
 * Database table card positioned on the ER schema canvas.
 */
export interface SchemaTable {
  /** Unique table ID. */
  id: string;
  /** Table display name. */
  name: string;
  /** Horizontal canvas coordinate in pixels. */
  x: number;
  /** Vertical canvas coordinate in pixels. */
  y: number;
  /** Ordered list of table columns. */
  columns: SchemaColumn[];
}

/**
 * Foreign-key relationship connecting two table columns.
 */
export interface SchemaRelation {
  /** Unique relation ID. */
  id: string;
  /** Source table ID. */
  fromTableId: string;
  /** Source column name. */
  fromColumn: string;
  /** Target table ID. */
  toTableId: string;
  /** Target column name. */
  toColumn: string;
  /** Orthogonal routing side override. */
  routeSide?: "between" | "right-loop";
}

/**
 * Collaborator displayed in the header avatar stack.
 */
export interface SchemaCollaborator {
  /** Unique collaborator ID. */
  id: string;
  /** Display name. */
  name: string;
  /** Two-letter avatar initials. */
  initials: string;
}

/**
 * Supported canvas zoom percentages.
 */
export type SchemaZoomLevel = 75 | 100 | 125;

/**
 * Props for DatabaseSchemaVisualizer.
 */
export interface DatabaseSchemaVisualizerProps {
  /** Top breadcrumb parent label. */
  breadcrumbSection?: string;
  /** Active schema title in the breadcrumb. */
  schemaTitle?: string;
  /** Team collaborators shown in the header stack. */
  collaborators?: SchemaCollaborator[];
  /** Initial database tables rendered on the canvas. */
  initialTables?: SchemaTable[];
  /** Initial foreign-key relations rendered as orthogonal connectors. */
  initialRelations?: SchemaRelation[];
  /** Initial zoom level percentage. */
  defaultZoom?: SchemaZoomLevel;
  /** Initial dotted background grid visibility. */
  defaultShowGrid?: boolean;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when a table or column is selected. */
  onSelectTable?: (tableId: string | null) => void;
  /** Callback fired when a column is added to a table. */
  onAddColumn?: (tableId: string, column: SchemaColumn) => void;
  /** Callback fired when Share is clicked. */
  onShare?: (tables: SchemaTable[]) => void;
}

const DEFAULT_COLLABORATORS: SchemaCollaborator[] = [
  { id: "al", name: "Alice", initials: "AL" },
  { id: "mk", name: "Marcus", initials: "MK" },
  { id: "sr", name: "Sara", initials: "SR" },
  { id: "jd", name: "Jordan", initials: "JD" },
];

const DEFAULT_TABLES: SchemaTable[] = [
  {
    id: "orders",
    name: "orders",
    x: 48,
    y: 40,
    columns: [
      { name: "id", type: "int", isPrimaryKey: true },
      {
        name: "user_id",
        type: "int",
        isForeignKey: true,
        references: { tableId: "users", columnName: "id" },
      },
      {
        name: "merchant_id",
        type: "int",
        isForeignKey: true,
        references: { tableId: "merchants", columnName: "id" },
      },
      { name: "status", type: "varchar" },
    ],
  },
  {
    id: "users",
    name: "users",
    x: 416,
    y: 48,
    columns: [
      { name: "id", type: "int", isPrimaryKey: true },
      { name: "full_name", type: "varchar" },
      { name: "email", type: "varchar" },
      { name: "gender", type: "varchar" },
      { name: "date_of_birth", type: "varchar" },
      {
        name: "country_code",
        type: "varchar",
        isForeignKey: true,
        references: { tableId: "countries", columnName: "code" },
      },
    ],
  },
  {
    id: "merchants",
    name: "merchants",
    x: 48,
    y: 288,
    columns: [
      { name: "id", type: "int", isPrimaryKey: true },
      { name: "merchant_name", type: "varchar" },
      {
        name: "admin_id",
        type: "int",
        isForeignKey: true,
        references: { tableId: "users", columnName: "id" },
      },
      {
        name: "country_code",
        type: "int",
        isForeignKey: true,
        references: { tableId: "countries", columnName: "code" },
      },
      { name: "created_at", type: "varchar" },
    ],
  },
  {
    id: "countries",
    name: "countries",
    x: 416,
    y: 388,
    columns: [
      { name: "code", type: "int", isPrimaryKey: true },
      { name: "name", type: "varchar" },
      { name: "continent_name", type: "varchar" },
    ],
  },
];

const DEFAULT_RELATIONS: SchemaRelation[] = [
  {
    id: "rel-orders-users",
    fromTableId: "orders",
    fromColumn: "user_id",
    toTableId: "users",
    toColumn: "id",
    routeSide: "between",
  },
  {
    id: "rel-orders-merchants",
    fromTableId: "orders",
    fromColumn: "merchant_id",
    toTableId: "merchants",
    toColumn: "id",
    routeSide: "right-loop",
  },
  {
    id: "rel-merchants-users",
    fromTableId: "merchants",
    fromColumn: "admin_id",
    toTableId: "users",
    toColumn: "id",
    routeSide: "between",
  },
  {
    id: "rel-merchants-countries",
    fromTableId: "merchants",
    fromColumn: "country_code",
    toTableId: "countries",
    toColumn: "code",
    routeSide: "between",
  },
  {
    id: "rel-users-countries",
    fromTableId: "users",
    fromColumn: "country_code",
    toTableId: "countries",
    toColumn: "code",
    routeSide: "right-loop",
  },
];

const ZOOM_STEPS: SchemaZoomLevel[] = [75, 100, 125];
const TABLE_WIDTH = 248;
const HEADER_HEIGHT = 48;
const ROW_HEIGHT = 44;

function buildOrthogonalPath(
  relation: SchemaRelation,
  fromTable: SchemaTable,
  toTable: SchemaTable,
  channelIndex: number
): { d: string; sx: number; sy: number; tx: number; ty: number } {
  const fromRowIdx = Math.max(
    0,
    fromTable.columns.findIndex((c) => c.name === relation.fromColumn)
  );
  const toRowIdx = Math.max(
    0,
    toTable.columns.findIndex((c) => c.name === relation.toColumn)
  );

  const sy = fromTable.y + HEADER_HEIGHT + fromRowIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
  const ty = toTable.y + HEADER_HEIGHT + toRowIdx * ROW_HEIGHT + ROW_HEIGHT / 2;

  const sameColumn = Math.abs(fromTable.x - toTable.x) < TABLE_WIDTH / 2;

  if (relation.routeSide === "right-loop" || sameColumn) {
    const sx = fromTable.x + TABLE_WIDTH;
    const tx = toTable.x + TABLE_WIDTH;
    const loopX = Math.max(sx, tx) + 28 + (channelIndex % 3) * 14;
    const d = `M ${sx} ${sy} L ${loopX} ${sy} L ${loopX} ${ty} L ${tx} ${ty}`;
    return { d, sx, sy, tx, ty };
  }

  const leftToRight = fromTable.x < toTable.x;
  const sx = leftToRight ? fromTable.x + TABLE_WIDTH : fromTable.x;
  const tx = leftToRight ? toTable.x : toTable.x + TABLE_WIDTH;
  const midX = (sx + tx) / 2 + ((channelIndex % 3) - 1) * 16;

  const d = `M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ty} L ${tx} ${ty}`;
  return { d, sx, sy, tx, ty };
}

/**
 * Interactive database ER schema visualizer displaying interconnected tables,
 * primary and foreign key badges, orthogonal SVG connector paths, zoom
 * toggles, and an inline column inspector with live field addition.
 */
export function DatabaseSchemaVisualizer({
  breadcrumbSection = "Templates",
  schemaTitle = "Schema-Visualizer",
  collaborators = DEFAULT_COLLABORATORS,
  initialTables = DEFAULT_TABLES,
  initialRelations = DEFAULT_RELATIONS,
  defaultZoom = 100,
  defaultShowGrid = true,
  className,
  onSelectTable,
  onAddColumn,
  onShare,
}: DatabaseSchemaVisualizerProps) {
  const uid = useId();
  const patternId = `schema-dots-${uid}`;

  const [tables, setTables] = useState<SchemaTable[]>(initialTables);
  const [relations] = useState<SchemaRelation[]>(initialRelations);
  const [zoom, setZoom] = useState<SchemaZoomLevel>(defaultZoom);
  const [showGrid, setShowGrid] = useState(defaultShowGrid);

  useEffect(() => {
    setZoom(defaultZoom);
  }, [defaultZoom]);

  useEffect(() => {
    setShowGrid(defaultShowGrid);
  }, [defaultShowGrid]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [selectedColumnKey, setSelectedColumnKey] = useState<string | null>(null);

  const [newColName, setNewColName] = useState("");
  const [newColType, setNewColType] = useState<SchemaColumnType>("varchar");
  const [newColPrimary, setNewColPrimary] = useState(false);

  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [verifiedMessage, setVerifiedMessage] = useState<string | null>(null);
  const [showSchemaMenu, setShowSchemaMenu] = useState(false);

  useEffect(() => {
    if (!sharedFeedback) return;
    const timer = setTimeout(() => setSharedFeedback(false), 1800);
    return () => clearTimeout(timer);
  }, [sharedFeedback]);

  useEffect(() => {
    if (!verifiedMessage) return;
    const timer = setTimeout(() => setVerifiedMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [verifiedMessage]);

  const tableMap = useMemo(() => {
    const map = new Map<string, SchemaTable>();
    tables.forEach((t) => map.set(t.id, t));
    return map;
  }, [tables]);

  const stageSize = useMemo(() => {
    const maxRight = tables.reduce(
      (acc, t) => Math.max(acc, t.x + TABLE_WIDTH + 92),
      740
    );
    const maxBottom = tables.reduce((acc, t) => {
      const h = HEADER_HEIGHT + t.columns.length * ROW_HEIGHT;
      return Math.max(acc, t.y + h + 76);
    }, 580);
    return { width: maxRight, height: maxBottom };
  }, [tables]);

  const connectedInfo = useMemo(() => {
    const connectedTables = new Set<string>();
    const activeRelations = new Set<string>();

    if (!selectedTableId) {
      return { connectedTables, activeRelations };
    }

    connectedTables.add(selectedTableId);

    relations.forEach((rel) => {
      const matchesColumn =
        selectedColumnKey !== null &&
        ((`${rel.fromTableId}.${rel.fromColumn}` === selectedColumnKey) ||
          (`${rel.toTableId}.${rel.toColumn}` === selectedColumnKey));

      const matchesTable =
        selectedColumnKey === null &&
        (rel.fromTableId === selectedTableId || rel.toTableId === selectedTableId);

      if (matchesColumn || matchesTable) {
        activeRelations.add(rel.id);
        connectedTables.add(rel.fromTableId);
        connectedTables.add(rel.toTableId);
      }
    });

    return { connectedTables, activeRelations };
  }, [relations, selectedColumnKey, selectedTableId]);

  const selectedTable = useMemo(
    () => (selectedTableId ? tableMap.get(selectedTableId) ?? null : null),
    [selectedTableId, tableMap]
  );

  const selectedTableRelations = useMemo(() => {
    if (!selectedTableId) return [];
    return relations.filter(
      (rel) => rel.fromTableId === selectedTableId || rel.toTableId === selectedTableId
    );
  }, [relations, selectedTableId]);

  const handleSelectTable = (tableId: string | null) => {
    const next = selectedTableId === tableId && selectedColumnKey === null ? null : tableId;
    setSelectedTableId(next);
    setSelectedColumnKey(null);
    onSelectTable?.(next);
  };

  const handleSelectColumn = (tableId: string, column: SchemaColumn) => {
    const key = `${tableId}.${column.name}`;
    if (selectedColumnKey === key) {
      setSelectedColumnKey(null);
      setSelectedTableId(tableId);
    } else {
      setSelectedTableId(tableId);
      setSelectedColumnKey(key);
    }
    onSelectTable?.(tableId);
  };

  const handleZoomStep = (delta: 1 | -1) => {
    const currentIndex = ZOOM_STEPS.indexOf(zoom);
    const nextIndex = Math.min(
      ZOOM_STEPS.length - 1,
      Math.max(0, currentIndex + delta)
    );
    setZoom(ZOOM_STEPS[nextIndex]);
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTableId) return;
    const trimmed = newColName.trim().replace(/\s+/g, "_").toLowerCase();
    if (!trimmed) return;

    const newCol: SchemaColumn = {
      name: trimmed,
      type: newColType,
      isPrimaryKey: newColPrimary,
    };

    setTables((prev) =>
      prev.map((table) => {
        if (table.id !== selectedTableId) return table;
        if (table.columns.some((c) => c.name === trimmed)) return table;
        return { ...table, columns: [...table.columns, newCol] };
      })
    );
    onAddColumn?.(selectedTableId, newCol);
    setNewColName("");
    setNewColPrimary(false);
  };

  const handleVerifySchema = () => {
    const missingTargets = relations.filter((rel) => {
      const from = tableMap.get(rel.fromTableId);
      const to = tableMap.get(rel.toTableId);
      if (!from || !to) return true;
      return (
        !from.columns.some((c) => c.name === rel.fromColumn) ||
        !to.columns.some((c) => c.name === rel.toColumn)
      );
    });

    if (missingTargets.length === 0) {
      setVerifiedMessage(
        `${tables.length} tables · ${relations.length} relations verified`
      );
    } else {
      setVerifiedMessage(`${missingTargets.length} broken relation(s) detected`);
    }
  };

  const scaleFactor = zoom / 100;
  const scaledWidth = Math.round(stageSize.width * scaleFactor);
  const scaledHeight = Math.round(stageSize.height * scaleFactor);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top Schema Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="relative flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium leading-normal text-muted-foreground">
              {breadcrumbSection}
            </span>
            <span className="text-sm leading-normal text-muted-foreground" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => setShowSchemaMenu((prev) => !prev)}
              aria-expanded={showSchemaMenu}
              className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-2 text-base font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span>{schemaTitle}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
            </button>

            <AnimatePresence>
              {showSchemaMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute left-0 top-12 z-30 w-60 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setTables(initialTables);
                      setSelectedTableId(null);
                      setSelectedColumnKey(null);
                      setZoom(100);
                      setShowSchemaMenu(false);
                    }}
                    className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Table2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Reset default schema</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center -space-x-2" aria-label="Schema collaborators">
              {collaborators.map((person) => (
                <span
                  key={person.id}
                  title={person.name}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold text-secondary-foreground"
                >
                  {person.initials}
                </span>
              ))}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSharedFeedback(true);
                onShare?.(tables);
              }}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {sharedFeedback ? (
                <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              )}
              <span>{sharedFeedback ? "Copied link" : "Share"}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setShowGrid((prev) => !prev)}
              aria-label={showGrid ? "Hide canvas dot grid" : "Show canvas dot grid"}
              aria-pressed={showGrid}
              className={cn(
                "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                showGrid
                  ? "border-border bg-muted text-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              <Grid className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Dotted ER Canvas Area */}
        <div className="relative w-full bg-background">
          {showGrid && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <pattern
                  id={patternId}
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1.3" className="fill-border" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>
          )}

          {/* Verification Feedback Pill */}
          <AnimatePresence>
            {verifiedMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="status"
                className="absolute left-4 top-4 z-30 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground shadow-md"
              >
                <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                <span>{verifiedMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Responsive Horizontally Scrollable Schema Frame */}
          <div
            className="relative z-10 w-full overflow-x-auto p-4 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedTableId(null);
                setSelectedColumnKey(null);
                onSelectTable?.(null);
              }
            }}
          >
            <div
              className="relative mx-auto"
              style={{
                width: scaledWidth,
                height: scaledHeight,
              }}
            >
              <div
                className="relative origin-top-left transition-transform"
                style={{
                  width: stageSize.width,
                  height: stageSize.height,
                  transform: `scale(${scaleFactor})`,
                }}
              >
                {/* Orthogonal SVG Relation Connectors */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
                >
                  {relations.map((rel, index) => {
                    const fromTable = tableMap.get(rel.fromTableId);
                    const toTable = tableMap.get(rel.toTableId);
                    if (!fromTable || !toTable) return null;

                    const { d, sx, sy, tx, ty } = buildOrthogonalPath(
                      rel,
                      fromTable,
                      toTable,
                      index
                    );

                    const hasSelection = selectedTableId !== null;
                    const isActive = connectedInfo.activeRelations.has(rel.id);

                    return (
                      <g
                        key={rel.id}
                        className={cn(
                          "transition-opacity",
                          hasSelection && !isActive ? "opacity-25" : "opacity-100"
                        )}
                      >
                        <path
                          d={d}
                          fill="none"
                          strokeWidth={isActive ? 2.5 : 1.5}
                          className={isActive ? "stroke-primary" : "stroke-border"}
                        />
                        <circle
                          cx={sx}
                          cy={sy}
                          r={4}
                          className={isActive ? "fill-primary" : "fill-foreground"}
                        />
                        <circle
                          cx={tx}
                          cy={ty}
                          r={4}
                          className={isActive ? "fill-primary" : "fill-foreground"}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Database Table Cards */}
                {tables.map((table) => {
                  const hasSelection = selectedTableId !== null;
                  const isSelected = selectedTableId === table.id;
                  const isConnected = connectedInfo.connectedTables.has(table.id);
                  const isDimmed = hasSelection && !isConnected;

                  return (
                    <motion.article
                      key={table.id}
                      layout
                      style={{
                        left: table.x,
                        top: table.y,
                        width: TABLE_WIDTH,
                      }}
                      className={cn(
                        "absolute z-10 overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-opacity",
                        isSelected
                          ? "border-primary ring-2 ring-primary/30 shadow-md"
                          : isConnected && hasSelection
                          ? "border-primary/60 shadow-md"
                          : "border-border",
                        isDimmed ? "opacity-60" : "opacity-100"
                      )}
                    >
                      {/* Table Header */}
                      <div className="flex h-12 items-center justify-between border-b border-border px-4">
                        <button
                          type="button"
                          onClick={() => handleSelectTable(table.id)}
                          className="flex min-h-10 flex-1 items-center gap-2 text-left text-sm font-semibold leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          <span className="text-muted-foreground" aria-hidden="true">
                            /
                          </span>
                          <span>{table.name}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectTable(table.id)}
                          aria-label={`Inspect ${table.name} table`}
                          className="inline-flex h-10 min-h-10 min-w-10 -mr-2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      {/* Table Columns */}
                      <ul className="divide-y divide-border/60">
                        {table.columns.map((column) => {
                          const colKey = `${table.id}.${column.name}`;
                          const isColSelected = selectedColumnKey === colKey;
                          return (
                            <li key={column.name}>
                              <button
                                type="button"
                                onClick={() => handleSelectColumn(table.id, column)}
                                className={cn(
                                  "flex h-10 w-full items-center justify-between gap-2 px-4 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                                  isColSelected
                                    ? "bg-primary/10 text-foreground"
                                    : "hover:bg-muted/60 text-foreground"
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2 font-medium">
                                  {column.isPrimaryKey && (
                                    <KeyRound
                                      className="h-4 w-4 shrink-0 text-primary"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                  )}
                                  {column.isForeignKey && (
                                    <Link2
                                      className="h-4 w-4 shrink-0 text-muted-foreground"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="truncate">{column.name}</span>
                                </span>
                                <span className="shrink-0 font-mono text-sm text-muted-foreground">
                                  {column.type}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Floating Bottom-Right Zoom & Verification Bar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-background/85 px-4 py-3 backdrop-blur-sm sm:px-6">
            <p className="text-sm leading-normal text-muted-foreground">
              {selectedTable
                ? `Selected / ${selectedTable.name} (${selectedTable.columns.length} columns · ${selectedTableRelations.length} relations)`
                : "Click any table or foreign-key row to highlight relations"}
            </p>

            <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-card p-1 shadow-sm">
              <button
                type="button"
                onClick={() => handleZoomStep(1)}
                disabled={zoom === 125}
                aria-label="Zoom in"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleZoomStep(-1)}
                disabled={zoom === 75}
                aria-label="Zoom out"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1 px-1" role="group" aria-label="Zoom level">
                {ZOOM_STEPS.map((level) => {
                  const isActive = zoom === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setZoom(level)}
                      aria-pressed={isActive}
                      className={cn(
                        "relative inline-flex h-10 min-h-10 items-center rounded-full px-2.5 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`schema-zoom-pill-${uid}`}
                          className="absolute inset-0 rounded-xl bg-muted"
                          transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10">{level}%</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setZoom(100);
                  setSelectedTableId(null);
                  setSelectedColumnKey(null);
                  onSelectTable?.(null);
                }}
                aria-label="Fit schema to view"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleVerifySchema}
                aria-label="Verify schema relations"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Compact Field Inspector & Add-Field Drawer */}
        <AnimatePresence>
          {selectedTable && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              aria-label={`Field inspector for ${selectedTable.name}`}
              className="overflow-hidden border-t border-border bg-card"
            >
              <div className="flex flex-col gap-4 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Table2 className="h-5 w-5 text-primary" strokeWidth={2} aria-hidden="true" />
                    <h2 className="text-base font-semibold leading-normal text-foreground">
                      / {selectedTable.name}
                    </h2>
                    <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium leading-normal text-muted-foreground">
                      {selectedTable.columns.length} columns
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTableId(null);
                      setSelectedColumnKey(null);
                      onSelectTable?.(null);
                    }}
                    aria-label="Close field inspector"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                {/* Relations Summary Pills */}
                {selectedTableRelations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedTableRelations.map((rel) => (
                      <span
                        key={rel.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-sm leading-normal text-foreground"
                      >
                        <Link2 className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        <span>
                          {rel.fromTableId}.{rel.fromColumn} -&gt; {rel.toTableId}.{rel.toColumn}
                        </span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Add Field Form */}
                <form
                  onSubmit={handleAddField}
                  className="flex flex-wrap items-center gap-3"
                >
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="New column name (e.g. updated_at)"
                    aria-label="New column name"
                    className="min-h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />

                  <select
                    value={newColType}
                    onChange={(e) => setNewColType(e.target.value as SchemaColumnType)}
                    aria-label="New column SQL type"
                    className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="varchar">varchar</option>
                    <option value="int">int</option>
                    <option value="boolean">boolean</option>
                    <option value="timestamp">timestamp</option>
                  </select>

                  <label className="inline-flex h-10 min-h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground">
                    <input
                      type="checkbox"
                      checked={newColPrimary}
                      onChange={(e) => setNewColPrimary(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>Primary key</span>
                  </label>

                  <button
                    type="submit"
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Add field</span>
                  </button>
                </form>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
