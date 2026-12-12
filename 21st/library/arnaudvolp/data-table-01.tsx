import { DataTableClient } from "./components/client";
import { getData } from "./data-table-actions";
import { DEMO_DATA } from "./data/demo";
import type { ColumnDef, CellType } from "./lib/utils";

const SEARCHABLE_TYPES = new Set<CellType>(["text", "badge", "status"]);

// ─────────────────────────────────────────────────────────────────────────────
// Row type — adapt fields to your own data model
// ─────────────────────────────────────────────────────────────────────────────

export type Row = {
  id: string;
  name: string;
  email: string;
  status: "active" | "inactive" | "pending";
  category: string;
  tags?: string[];
  created_at: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// Column definitions — customize to your data model
// ─────────────────────────────────────────────────────────────────────────────

export const COLUMNS: ColumnDef<Row>[] = [
  { key: "name", header: "Name", type: "text", sortable: true },
  { key: "email", header: "Email", type: "text" },
  {
    key: "status",
    header: "Status",
    type: "status",
    statusConfig: {
      active: { label: "Active", dot: "bg-green-500" },
      inactive: { label: "Inactive", dot: "bg-muted-foreground" },
      pending: { label: "Pending", dot: "bg-amber-500" },
    },
  },
  { key: "category", header: "Category", type: "badge" },
  { key: "tags", header: "Tags", type: "tags" },
  {
    key: "created_at",
    header: "Date",
    type: "date",
    align: "right",
    sortable: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────

export const PAGE_SIZE = 8;

// ─────────────────────────────────────────────────────────────────────────────
// Server Component
//
// Option 1 — static data (client-side pagination/sort/search):
//   <DataTable01 data={rows} columns={COLUMNS} />
//
// Option 2 — Supabase table (server-side pagination/sort/search):
//   <DataTable01 tableName="my_table" columns={COLUMNS} />
// ─────────────────────────────────────────────────────────────────────────────

interface DataTable01Props {
  data?: Row[];
  tableName?: string;
  columns?: ColumnDef<Row>[];
  searchColumns?: string[];
}

export default async function DataTable01({
  data,
  tableName,
  columns = COLUMNS,
  searchColumns,
}: DataTable01Props) {
  // Option 2: Supabase mode — fetch first page server-side
  if (tableName) {
    const resolvedSearchColumns =
      searchColumns ?? columns.filter((c) => SEARCHABLE_TYPES.has(c.type)).map((c) => c.key);

    const { data: initialData, total } = await getData({
      page: 1,
      pageSize: PAGE_SIZE,
      tableName,
      searchColumns: resolvedSearchColumns,
    });

    return (
      <DataTableClient
        initialData={initialData}
        initialTotal={total}
        tableName={tableName}
        fetchAction={getData}
        columns={columns}
        searchColumns={resolvedSearchColumns}
      />
    );
  }

  // Option 1: static data mode (defaults to DEMO_DATA for preview)
  return <DataTableClient data={data ?? DEMO_DATA} columns={columns} />;
}
