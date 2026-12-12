"use client";

import * as React from "react";

import { DataGrid, DataGridTable, type DataGridColumn, type DataGridDensity } from "@/components/ui/data-grid";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Ticker = {
  symbol: string;
  company: string;
  price: number;
  change: number;
  volume: number;
};

const tickers: Ticker[] = [
  { symbol: "NWND", company: "Northwind Traders", price: 184.32, change: 1.84, volume: 3210400 },
  { symbol: "CNTS", company: "Contoso Ltd", price: 92.1, change: -0.62, volume: 1820300 },
  { symbol: "FBRK", company: "Fabrikam Inc", price: 41.75, change: 3.12, volume: 5402100 },
  { symbol: "TLSP", company: "Tailspin Toys", price: 12.08, change: -2.4, volume: 980200 },
  { symbol: "WWIM", company: "Wide World Importers", price: 67.44, change: 0.35, volume: 2104500 },
  { symbol: "ADVW", company: "Adventure Works", price: 128.9, change: -1.05, volume: 1450800 },
];

const columns: DataGridColumn<Ticker>[] = [
  { id: "symbol", header: "Symbol", value: (t) => t.symbol, width: 90, className: "font-mono font-medium" },
  { id: "company", header: "Company", value: (t) => t.company, width: 180 },
  { id: "price", header: "Price", type: "number", value: (t) => t.price, text: (t) => t.price.toFixed(2), width: 100 },
  {
    id: "change",
    header: "Change",
    type: "number",
    value: (t) => t.change,
    text: (t) => `${t.change > 0 ? "+" : ""}${t.change.toFixed(2)}%`,
    width: 100,
    cell: (t) => (
      <span className={t.change >= 0 ? "text-primary" : "text-destructive"}>
        {`${t.change > 0 ? "+" : ""}${t.change.toFixed(2)}%`}
      </span>
    ),
  },
  { id: "volume", header: "Volume", type: "number", value: (t) => t.volume, width: 120 },
];

export default function DataGridDensityExample() {
  const [density, setDensity] = React.useState<DataGridDensity>("compact");
  return (
    <DataGrid
      label="Watchlist"
      rows={tickers}
      columns={columns}
      getRowId={(t) => t.symbol}
      density={density}
      onDensityChange={setDensity}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Watchlist</h3>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={density}
          onValueChange={(value) => value && setDensity(value as DataGridDensity)}
          aria-label="Row density"
        >
          <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
          <ToggleGroupItem value="default">Default</ToggleGroupItem>
          <ToggleGroupItem value="comfortable">Comfortable</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <DataGridTable />
    </DataGrid>
  );
}
