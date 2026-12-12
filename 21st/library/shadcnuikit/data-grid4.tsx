"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { DataGrid, DataGridTable, type DataGridColumn } from "@/components/ui/data-grid";
import { Kbd } from "@/components/ui/kbd";

type Product = {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  restock: string;
  active: boolean;
};

const initialProducts: Product[] = [
  { sku: "TEA-001", name: "Sencha green tea", category: "Tea", price: 14.5, stock: 120, restock: "2026-12-04", active: true },
  { sku: "TEA-014", name: "Earl grey loose leaf", category: "Tea", price: 12, stock: 8, restock: "2026-11-29", active: true },
  { sku: "COF-102", name: "Ethiopia single origin", category: "Coffee", price: 19.9, stock: 64, restock: "2026-12-11", active: true },
  { sku: "COF-118", name: "Decaf house blend", category: "Coffee", price: 16, stock: 0, restock: "2026-12-01", active: false },
  { sku: "ACC-210", name: "Ceramic pour-over", category: "Accessories", price: 32, stock: 23, restock: "2027-01-08", active: true },
  { sku: "ACC-233", name: "Glass teapot 600 ml", category: "Accessories", price: 28.75, stock: 15, restock: "2026-12-18", active: true },
  { sku: "SNK-305", name: "Almond biscotti", category: "Snacks", price: 6.5, stock: 210, restock: "2026-11-30", active: true },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: DataGridColumn<Product>[] = [
  { id: "sku", header: "SKU", value: (p) => p.sku, width: 100, pinned: true },
  { id: "name", header: "Product", value: (p) => p.name, editable: true, width: 200 },
  {
    id: "category",
    header: "Category",
    value: (p) => p.category,
    options: ["Tea", "Coffee", "Accessories", "Snacks"],
    editable: true,
    width: 140,
  },
  { id: "price", header: "Price", type: "number", value: (p) => p.price, text: (p) => money.format(p.price), editable: true, width: 110 },
  {
    id: "stock",
    header: "Stock",
    type: "number",
    value: (p) => p.stock,
    editable: true,
    width: 100,
    cell: (p) =>
      p.stock === 0 ? (
        <Badge variant="destructive">Out</Badge>
      ) : p.stock < 10 ? (
        <Badge variant="outline">{p.stock} low</Badge>
      ) : (
        p.stock
      ),
  },
  { id: "restock", header: "Restock", type: "date", value: (p) => p.restock, editable: true, width: 130 },
  { id: "active", header: "Active", type: "boolean", value: (p) => p.active, editable: true, width: 90 },
];

export default function DataGridCellEditing() {
  const [products, setProducts] = React.useState(initialProducts);
  const [lastEdit, setLastEdit] = React.useState<string | null>(null);

  return (
    <DataGrid
      label="Inventory"
      rows={products}
      columns={columns}
      getRowId={(p) => p.sku}
      getRowLabel={(p) => p.name}
      onCellEdit={({ rowId, columnId, column, value }) => {
        if (columnId === "stock" && typeof value === "number" && (value < 0 || !Number.isInteger(value))) {
          return "Stock must be a whole number of 0 or more";
        }
        if (columnId === "name" && typeof value === "string" && !value.trim()) return "Product needs a name";
        setProducts((current) => current.map((p) => (p.sku === rowId ? { ...p, [columnId]: value } : p)));
        setLastEdit(`${rowId} ${column.header.toLowerCase()} updated`);
      }}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>
          <Kbd>Enter</Kbd> or <Kbd>F2</Kbd> edits, <Kbd>Esc</Kbd> cancels, <Kbd>Space</Kbd> flips Active
        </span>
        <span>
          <Kbd>Ctrl</Kbd> <Kbd>C</Kbd> / <Kbd>V</Kbd> copies and pastes cells
        </span>
        <span aria-live="polite" className="ms-auto text-foreground">
          {lastEdit}
        </span>
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
