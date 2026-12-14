"use client";

import * as React from "react";
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  CopyPlus,
  MoreHorizontal,
  Search,
  Trash2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  archived: boolean;
};

const initialProducts: Product[] = [
  {
    id: "p1",
    name: 'Studio Monitor 27"',
    sku: "DSK-2701",
    category: "Displays",
    price: 389,
    stock: 42,
    archived: false,
  },
  {
    id: "p2",
    name: "Low Profile Keyboard",
    sku: "INP-0412",
    category: "Input",
    price: 119.5,
    stock: 8,
    archived: false,
  },
  {
    id: "p3",
    name: "Noise Cancelling Headset",
    sku: "AUD-1180",
    category: "Audio",
    price: 214,
    stock: 0,
    archived: false,
  },
  {
    id: "p4",
    name: "4K Streaming Webcam",
    sku: "CAM-0907",
    category: "Video",
    price: 159.99,
    stock: 23,
    archived: false,
  },
  {
    id: "p5",
    name: "Dimmable Desk Lamp",
    sku: "LGT-0330",
    category: "Lighting",
    price: 64.25,
    stock: 117,
    archived: true,
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function stockState(stock: number) {
  if (stock === 0) return { label: "Sold out", className: "text-destructive" };
  if (stock < 10) return { label: `${stock} left`, className: "" };
  return { label: `${stock} in stock`, className: "text-muted-foreground" };
}

function SortHeader({
  label,
  sorted,
  onClick,
  className,
}: {
  label: string;
  sorted: false | "asc" | "desc";
  onClick: () => void;
  className?: string;
}) {
  const Icon =
    sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      aria-label={`Sort by ${label}`}
      className={cn("-ml-2.5", className)}
    >
      {label}
      <Icon className={cn(!sorted && "text-muted-foreground")} />
    </Button>
  );
}

export default function ProductCatalogTable() {
  const [products, setProducts] = React.useState<Product[]>(initialProducts);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [query, setQuery] = React.useState("");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const duplicate = React.useCallback((product: Product) => {
    setProducts((prev) => {
      const index = prev.findIndex((p) => p.id === product.id);
      const copyCount = prev.filter((p) =>
        p.sku.startsWith(product.sku),
      ).length;
      const clone: Product = {
        ...product,
        id: `${product.id}-copy-${copyCount}`,
        name: `${product.name} (copy)`,
        sku: `${product.sku}-C${copyCount}`,
        stock: 0,
      };
      const next = [...prev];
      next.splice(index + 1, 0, clone);
      return next;
    });
  }, []);

  const toggleArchive = React.useCallback((id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, archived: !p.archived } : p)),
    );
  }, []);

  const remove = React.useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const copySku = React.useCallback((product: Product) => {
    navigator.clipboard?.writeText(product.sku).catch(() => undefined);
    setCopiedId(product.id);
    window.setTimeout(
      () => setCopiedId((current) => (current === product.id ? null : current)),
      1500,
    );
  }, []);

  const columns = React.useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortHeader
            label="Product"
            sorted={column.getIsSorted()}
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          />
        ),
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{product.name}</span>
                {product.archived && <Badge variant="outline">Archived</Badge>}
              </div>
              <span className="text-muted-foreground text-xs">
                {product.sku}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.category}</span>
        ),
      },
      {
        accessorKey: "stock",
        header: ({ column }) => (
          <SortHeader
            label="Inventory"
            sorted={column.getIsSorted()}
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          />
        ),
        cell: ({ row }) => {
          const state = stockState(row.original.stock);
          return (
            <span className={cn("tabular-nums", state.className)}>
              {state.label}
            </span>
          );
        },
      },
      {
        accessorKey: "price",
        header: ({ column }) => (
          <div className="flex justify-end">
            <SortHeader
              label="Price"
              sorted={column.getIsSorted()}
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="-mr-2.5 ml-0"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            {currency.format(row.original.price)}
          </div>
        ),
      },
      {
        id: "actions",
        enableHiding: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Actions for ${product.name}`}
                  >
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onSelect={() => copySku(product)}>
                    {copiedId === product.id ? <Check /> : <Copy />}
                    {copiedId === product.id ? "SKU copied" : "Copy SKU"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => duplicate(product)}>
                    <CopyPlus />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => toggleArchive(product.id)}>
                    {product.archived ? <ArchiveRestore /> : <Archive />}
                    {product.archived ? "Restore" : "Archive"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => remove(product.id)}
                  >
                    <Trash2 />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [copiedId, copySku, duplicate, remove, toggleArchive],
  );

  const table = useReactTable({
    data: products,
    columns,
    state: { sorting, globalFilter: query },
    onSortingChange: setSorting,
    onGlobalFilterChange: setQuery,
    globalFilterFn: (row, _columnId, value: string) => {
      const needle = value.trim().toLowerCase();
      if (!needle) return true;
      const { name, sku, category } = row.original;
      return [name, sku, category].some((field) =>
        field.toLowerCase().includes(needle),
      );
    },
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const activeProducts = products.filter((p) => !p.archived);
  const inventoryValue = activeProducts.reduce(
    (sum, p) => sum + p.price * p.stock,
    0,
  );
  const rows = table.getRowModel().rows;

  const cellClass = (id: string) =>
    cn(
      id === "category" && "hidden md:table-cell",
      id === "stock" && "hidden sm:table-cell",
      id === "price" && "text-right",
      id === "actions" && "w-10",
    );

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <CardTitle>Storefront products</CardTitle>
          <CardDescription>
            {activeProducts.length} live listings,{" "}
            {currency.format(inventoryValue)} on hand
          </CardDescription>
        </div>
        <InputGroup className="sm:w-64">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, SKU, category"
            aria-label="Search products"
          />
        </InputGroup>
      </CardHeader>
      <CardContent className="px-0">
        <Table className="[&_td:first-child]:ps-4 [&_td:last-child]:pe-4 [&_th:first-child]:ps-4 [&_th:last-child]:pe-4">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-muted/50 hover:bg-muted/50 [&_th]:text-muted-foreground border-t"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : undefined
                    }
                    className={cellClass(header.column.id)}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    row.original.archived &&
                      "[&_td:not(:last-child)]:opacity-60",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cellClass(cell.column.id)}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="text-muted-foreground h-24 text-center"
                >
                  {products.length
                    ? "No products match your search."
                    : "The catalog is empty."}
                  {query && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => setQuery("")}
                    >
                      Clear search
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
