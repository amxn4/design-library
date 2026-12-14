"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, KeyRound, Link2, Search, Table2 } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type SchemaColumn = {
  name: string;
  type: string;
  primaryKey?: boolean;
  unique?: boolean;
  nullable?: boolean;
  /** Referenced table and column, e.g. "accounts.id". */
  references?: string;
  /** Short note shown next to the type. */
  note?: string;
};

export type SchemaTable = {
  id: string;
  name: string;
  description: string;
  /** Approximate row count for display. */
  rows: number;
  columns: SchemaColumn[];
};

export type DbSchemaExplorerProps = React.ComponentProps<"div"> & {
  /** Tables in the schema. */
  tables: SchemaTable[];
  /** Table opened on first render. @default the first table */
  defaultTableId?: string;
  /** Heading. @default "Database schema" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called when a table is opened. */
  onInspect?: (tableId: string) => void;
};

/**
 * A database schema explorer with a searchable table list, column details and
 * notes, key markers, navigation across relations, per-column query selection
 * and a SQL preview. The schema is supplied through props.
 *
 * @requires react, lucide-react
 */
export function DbSchemaExplorer({
  tables,
  defaultTableId,
  title = "Database schema",
  description,
  onInspect,
  className,
  ...props
}: DbSchemaExplorerProps) {
  const [activeId, setActiveId] = React.useState(defaultTableId ?? tables[0]?.id ?? "");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<Record<string, string[]>>(() =>
    Object.fromEntries(tables.map((table) => [table.id, table.columns.map((column) => column.name)])),
  );

  React.useEffect(() => {
    setSelected(
      Object.fromEntries(tables.map((table) => [table.id, table.columns.map((column) => column.name)])),
    );
    setActiveId((current) =>
      tables.some((table) => table.id === current) ? current : defaultTableId ?? tables[0]?.id ?? "",
    );
  }, [tables, defaultTableId]);

  const active = tables.find((table) => table.id === activeId) ?? tables[0] ?? null;
  const chosen = active ? selected[active.id] ?? [] : [];
  const columns = active?.columns ?? [];
  const visibleTables = tables.filter((table) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return `${table.name} ${table.description}`.toLowerCase().includes(needle);
  });
  const totalRows = tables.reduce((sum, table) => sum + table.rows, 0);

  const openTable = (tableId: string) => {
    setActiveId(tableId);
    onInspect?.(tableId);
  };

  const navigate = (name: string) => {
    const table = tables.find((entry) => entry.name === name || entry.id === name);
    if (table) openTable(table.id);
  };

  const toggleColumn = (name: string) => {
    if (!active) return;
    setSelected((current) => {
      const list = current[active.id] ?? [];
      return {
        ...current,
        [active.id]: list.includes(name)
          ? list.filter((entry) => entry !== name)
          : [...list, name],
      };
    });
  };

  const primaryKey = columns.find((column) => column.primaryKey)?.name;
  const sql = active
    ? `SELECT\n${chosen.length > 0 ? chosen.map((column) => `  ${column}`).join(",\n") : "  *"}\nFROM ${active.name}${primaryKey ? `\nORDER BY ${primaryKey}` : ""}\nLIMIT 50;`
    : "";

  return (
    <div
      data-slot="db-schema-explorer"
      data-table={active?.name ?? ""}
      data-columns={columns.length}
      data-selected={chosen.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="min-w-0">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {tables.length} tables · {totalRows.toLocaleString("en-US")} rows
        </p>
        {description ? (
          <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
        ) : null}
      </header>

      <div className="grid gap-3 md:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col gap-1.5" aria-label="Tables">
          <label className="relative">
            <span className="sr-only">Search tables</span>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a table"
              className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <div className="flex flex-col gap-1">
            {visibleTables.map((table) => {
              const isActive = active?.id === table.id;
              return (
                <button
                  key={table.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => openTable(table.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "border-primary/40 bg-primary/5"
                      : "border-transparent hover:bg-muted/50",
                  )}
                >
                  <Table2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-mono text-sm">{table.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {table.rows.toLocaleString("en-US")} rows
                    </span>
                  </span>
                </button>
              );
            })}
            {visibleTables.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-muted-foreground">No tables found.</p>
            ) : null}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-3">
          {active ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-mono text-sm font-semibold">{active.name}</h3>
                  <p className="text-sm text-muted-foreground">{active.description}</p>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {active.rows.toLocaleString("en-US")} rows
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border">
                <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Columns
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {chosen.length}/{columns.length} selected
                  </span>
                </div>
                <ul className="flex flex-col">
                  {columns.map((column) => {
                    const isOn = chosen.includes(column.name);
                    return (
                      <li
                        key={column.name}
                        className="flex items-start gap-2 border-b px-3 py-2 last:border-b-0"
                      >
                        <input
                          type="checkbox"
                          checked={isOn}
                          onChange={() => toggleColumn(column.name)}
                          aria-label={`Include ${column.name} in the ${active.name} query`}
                          className="mt-1 size-4 shrink-0 accent-primary"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-mono text-sm">{column.name}</span>
                            {column.nullable ? (
                              <span className="rounded bg-muted px-1 text-xs text-muted-foreground">
                                null
                              </span>
                            ) : null}
                            {column.references ? (
                              <button
                                type="button"
                                onClick={() => navigate(column.references!.split(".")[0])}
                                aria-label={`Open the ${column.references} reference`}
                                className="inline-flex items-center gap-0.5 rounded bg-chart-1/10 px-1 text-xs font-medium text-chart-1 transition-colors hover:bg-chart-1/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <Link2 className="size-2.5" aria-hidden="true" />
                                {column.references}
                              </button>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            <span className="font-mono">{column.type}</span>
                            {column.note ? ` · ${column.note}` : ""}
                          </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 pt-0.5">
                          {column.primaryKey ? (
                            <KeyRound
                              className="size-3.5 text-primary"
                              role="img"
                              aria-label="Primary key"
                            />
                          ) : null}
                          {column.unique ? (
                            <Check
                              className="size-3.5 text-muted-foreground"
                              role="img"
                              aria-label="Unique"
                            />
                          ) : null}
                          {column.references ? (
                            <Link2
                              className="size-3.5 text-chart-1"
                              role="img"
                              aria-label="Foreign key"
                            />
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Query preview
                </p>
                <pre
                  role="region"
                  aria-label="Generated SQL query"
                  tabIndex={0}
                  className="overflow-x-auto rounded-xl border bg-muted/20 px-3 py-2 font-mono text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {sql}
                </pre>
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              Select a table to inspect its columns.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DbSchemaExplorer;
