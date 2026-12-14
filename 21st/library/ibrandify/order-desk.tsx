"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Download, LayoutList, Package, RotateCcw, Search, ShoppingBag, SlidersHorizontal, Truck, X } from "lucide-react";

export type OrderFulfilment = "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type OrderPayment = "Paid" | "Pending" | "Refunded";

export interface OrderDeskItem {
  sku: string;
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDeskOrder {
  id: string;
  customer: string;
  email: string;
  date: string;
  payment: OrderPayment;
  fulfilment: OrderFulfilment;
  items: OrderDeskItem[];
}

export interface OrderDeskProps {
  title?: string;
  initialOrders?: OrderDeskOrder[];
  currency?: string;
  className?: string;
  onOrdersChange?: (orders: OrderDeskOrder[]) => void;
}

type SortKey = "id" | "customer" | "date" | "payment" | "fulfilment" | "total";
type SortRule = { key: SortKey; direction: "asc" | "desc" };
type OptionalColumn = "date" | "payment" | "items";

const sampleOrders: OrderDeskOrder[] = [
  { id: "OD-1048", customer: "Ava Moreno", email: "ava@example.com", date: "2026-10-11", payment: "Paid", fulfilment: "Processing", items: [{ sku: "TS-01", name: "Essential tee", variant: "Ink / M", quantity: 2, unitPrice: 3200 }, { sku: "TB-02", name: "Everyday tote", variant: "Natural", quantity: 1, unitPrice: 4800 }] },
  { id: "OD-1047", customer: "Noah Kim", email: "noah@example.com", date: "2026-10-11", payment: "Paid", fulfilment: "Shipped", items: [{ sku: "SW-03", name: "Studio sweatshirt", variant: "Stone / L", quantity: 1, unitPrice: 8600 }] },
  { id: "OD-1046", customer: "Isla Bennett", email: "isla@example.com", date: "2026-10-10", payment: "Pending", fulfilment: "Processing", items: [{ sku: "TS-01", name: "Essential tee", variant: "Cloud / S", quantity: 3, unitPrice: 3200 }] },
  { id: "OD-1045", customer: "Leo Anders", email: "leo@example.com", date: "2026-10-10", payment: "Paid", fulfilment: "Delivered", items: [{ sku: "JK-04", name: "Field jacket", variant: "Olive / M", quantity: 1, unitPrice: 14800 }, { sku: "TB-02", name: "Everyday tote", variant: "Ink", quantity: 1, unitPrice: 4800 }] },
  { id: "OD-1044", customer: "Mia Chen", email: "mia@example.com", date: "2026-10-09", payment: "Paid", fulfilment: "Processing", items: [{ sku: "SW-03", name: "Studio sweatshirt", variant: "Ink / S", quantity: 2, unitPrice: 8600 }] },
  { id: "OD-1043", customer: "Owen Brooks", email: "owen@example.com", date: "2026-10-09", payment: "Refunded", fulfilment: "Cancelled", items: [{ sku: "JK-04", name: "Field jacket", variant: "Stone / XL", quantity: 1, unitPrice: 14800 }] },
  { id: "OD-1042", customer: "Ella Reed", email: "ella@example.com", date: "2026-10-08", payment: "Paid", fulfilment: "Delivered", items: [{ sku: "TS-01", name: "Essential tee", variant: "Ink / L", quantity: 2, unitPrice: 3200 }] },
  { id: "OD-1041", customer: "Luca Rossi", email: "luca@example.com", date: "2026-10-08", payment: "Paid", fulfilment: "Shipped", items: [{ sku: "TB-02", name: "Everyday tote", variant: "Natural", quantity: 2, unitPrice: 4800 }] },
  { id: "OD-1040", customer: "Aria Patel", email: "aria@example.com", date: "2026-10-07", payment: "Pending", fulfilment: "Processing", items: [{ sku: "SW-03", name: "Studio sweatshirt", variant: "Cloud / M", quantity: 1, unitPrice: 8600 }, { sku: "TS-01", name: "Essential tee", variant: "Stone / M", quantity: 1, unitPrice: 3200 }] },
  { id: "OD-1039", customer: "Finn Clarke", email: "finn@example.com", date: "2026-10-07", payment: "Paid", fulfilment: "Delivered", items: [{ sku: "JK-04", name: "Field jacket", variant: "Ink / L", quantity: 1, unitPrice: 14800 }] },
  { id: "OD-1038", customer: "Sofia Diaz", email: "sofia@example.com", date: "2026-10-06", payment: "Paid", fulfilment: "Shipped", items: [{ sku: "TS-01", name: "Essential tee", variant: "Cloud / M", quantity: 1, unitPrice: 3200 }] },
  { id: "OD-1037", customer: "Theo Martin", email: "theo@example.com", date: "2026-10-06", payment: "Paid", fulfilment: "Delivered", items: [{ sku: "TB-02", name: "Everyday tote", variant: "Ink", quantity: 1, unitPrice: 4800 }, { sku: "SW-03", name: "Studio sweatshirt", variant: "Stone / L", quantity: 1, unitPrice: 8600 }] },
];

const fulfilments: OrderFulfilment[] = ["Processing", "Shipped", "Delivered", "Cancelled"];
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const totalOf = (order: OrderDeskOrder) => order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
const countOf = (order: OrderDeskOrder) => order.items.reduce((sum, item) => sum + item.quantity, 0);

function QuantityInput({ quantity, label, disabled, onCommit }: { quantity: number; label: string; disabled: boolean; onCommit: (quantity: number) => void }) {
  const [draft, setDraft] = React.useState(String(quantity));
  const [invalid, setInvalid] = React.useState(false);
  React.useEffect(() => { setDraft(String(quantity)); setInvalid(false); }, [quantity]);
  function commit() {
    const next = Number(draft);
    if (!draft.trim() || !Number.isInteger(next) || next < 1 || next > 99) { setInvalid(true); return; }
    setInvalid(false);
    setDraft(String(next));
    if (next !== quantity) onCommit(next);
  }
  return <div><input type="number" min="1" max="99" step="1" aria-label={label} aria-invalid={invalid} disabled={disabled} value={draft} onChange={event => { setDraft(event.target.value); setInvalid(false); }} onBlur={commit} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); event.currentTarget.blur(); } if (event.key === "Escape") { event.preventDefault(); setDraft(String(quantity)); setInvalid(false); } }} className={`h-7 w-14 rounded-md border bg-background px-2 text-right text-xs tabular-nums disabled:opacity-50 ${invalid ? "border-destructive text-destructive" : "border-input text-foreground"} ${focusRing}`} />{invalid && <p className="mt-1 text-[8px] text-destructive">Use 1–99</p>}</div>;
}

function PaymentBadge({ payment }: { payment: OrderPayment }) {
  const Icon = payment === "Paid" ? Check : payment === "Pending" ? Clock : RotateCcw;
  return <span className={`inline-flex items-center gap-1.5 text-xs ${payment === "Paid" ? "text-emerald-600 dark:text-emerald-400" : payment === "Pending" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}><Icon className="size-3" aria-hidden="true" />{payment}</span>;
}

export default function OrderDesk({ title = "Orders, under control.", initialOrders = sampleOrders, currency = "USD", className = "", onOrdersChange }: OrderDeskProps = {}) {
  const [orders, setOrders] = React.useState<OrderDeskOrder[]>(() => initialOrders.map(order => ({ ...order, items: order.items.map(item => ({ ...item })) })));
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("All");
  const [payment, setPayment] = React.useState("All");
  const [sorts, setSorts] = React.useState<SortRule[]>([{ key: "date", direction: "desc" }]);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [compact, setCompact] = React.useState(false);
  const [columns, setColumns] = React.useState<OptionalColumn[]>(["date", "payment", "items"]);
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(5);
  const [bulkStatus, setBulkStatus] = React.useState<OrderFulfilment>("Shipped");
  const [history, setHistory] = React.useState<OrderDeskOrder[][]>([]);
  const [notice, setNotice] = React.useState("");
  const pageCheckbox = React.useRef<HTMLInputElement>(null);
  const scopeId = React.useId();
  const searchId = React.useId();
  const tableRef = React.useRef<HTMLDivElement>(null);
  const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
  const dateLabel = (value: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  const filtered = orders.filter(order => (status === "All" || order.fulfilment === status) && (payment === "All" || order.payment === payment) && `${order.id} ${order.customer} ${order.email} ${order.items.map(item => `${item.name} ${item.sku}`).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));
  const sorted = [...filtered].sort((a, b) => {
    for (const sort of sorts) {
      const left = sort.key === "total" ? totalOf(a) : a[sort.key];
      const right = sort.key === "total" ? totalOf(b) : b[sort.key];
      const difference = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "en", { numeric: true });
      if (difference) return sort.direction === "asc" ? difference : -difference;
    }
    return b.id.localeCompare(a.id, "en", { numeric: true });
  });
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pages - 1);
  const rows = sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  const selectedOrders = orders.filter(order => selected.includes(order.id));
  const allPageSelected = rows.length > 0 && rows.every(order => selected.includes(order.id));
  const somePageSelected = rows.some(order => selected.includes(order.id));
  const columnCount = 6 + columns.length;
  const rowPadding = compact ? "py-2" : "py-3";

  React.useEffect(() => { if (pageCheckbox.current) pageCheckbox.current.indeterminate = somePageSelected && !allPageSelected; }, [somePageSelected, allPageSelected]);
  React.useEffect(() => { tableRef.current?.scrollTo({ top: 0, behavior: "instant" }); }, [currentPage, query, status, payment]);
  React.useEffect(() => {
    const container = tableRef.current;
    const panel = expanded ? document.getElementById(`${scopeId}-${expanded}`) : null;
    if (!container || !panel) return;
    const containerTop = container.getBoundingClientRect().top;
    const panelTop = panel.getBoundingClientRect().top;
    container.scrollTo({ top: Math.max(0, container.scrollTop + panelTop - containerTop - 48), behavior: "instant" });
  }, [expanded, scopeId]);

  function resetView() { setPage(0); setSelected([]); setExpanded(null); }
  function changeOrders(next: OrderDeskOrder[], message: string) {
    setHistory(value => [...value.slice(-19), orders]);
    setOrders(next);
    setNotice(message);
    onOrdersChange?.(next);
  }
  function changeQuantity(id: string, sku: string, quantity: number) {
    changeOrders(orders.map(order => order.id === id ? { ...order, items: order.items.map(item => item.sku === sku ? { ...item, quantity } : item) } : order), `Quantity updated in ${id}.`);
  }
  function changeStatus(ids: string[], nextStatus: OrderFulfilment) {
    const changed = orders.filter(order => ids.includes(order.id) && order.fulfilment !== nextStatus);
    if (!changed.length) { setNotice("Those orders already have this status."); return; }
    changeOrders(orders.map(order => ids.includes(order.id) ? { ...order, fulfilment: nextStatus } : order), `${changed.length} ${changed.length === 1 ? "order" : "orders"} moved to ${nextStatus.toLowerCase()}.`);
  }
  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    setOrders(previous);
    setHistory(value => value.slice(0, -1));
    setNotice("Last change undone.");
    onOrdersChange?.(previous);
  }
  function sortColumn(key: SortKey, additive: boolean) {
    const existing = sorts.find(sort => sort.key === key);
    const next: SortRule | null = existing?.direction === "desc" ? null : { key, direction: existing ? "desc" : "asc" };
    setSorts(additive ? existing ? sorts.flatMap(rule => rule.key === key ? next ? [next] : [] : [rule]) : [...sorts, ...(next ? [next] : [])] : next ? [next] : []);
    setPage(0);
  }
  function exportCsv() {
    const exportOrders = selected.length ? sorted.filter(order => selected.includes(order.id)) : sorted;
    const escape = (value: string | number) => { const text = String(value); return `"${(/^[\s]*[=+@-]/.test(text) ? "'" : "") + text.replace(/"/g, '""')}"`; };
    const content = [["Order", "Customer", "Email", "Date", "Payment", "Fulfilment", "Items", `Total (${currency})`], ...exportOrders.map(order => [order.id, order.customer, order.email, order.date, order.payment, order.fulfilment, countOf(order), (totalOf(order) / 100).toFixed(2)])].map(row => row.map(escape).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "order-desk.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`Exported ${exportOrders.length} ${exportOrders.length === 1 ? "order" : "orders"}.`);
  }
  function heading(label: string, key: SortKey, alignRight = false) {
    const position = sorts.findIndex(sort => sort.key === key);
    const rule = sorts[position];
    const Icon = rule?.direction === "desc" ? ArrowDown : ArrowUp;
    return <th scope="col" aria-sort={position === 0 ? rule?.direction === "asc" ? "ascending" : "descending" : undefined} className={`px-3 py-3 text-[9px] font-normal text-muted-foreground ${alignRight ? "text-right" : "text-left"}`}><button type="button" aria-label={`Sort by ${label}`} onClick={event => sortColumn(key, event.shiftKey)} className={`inline-flex items-center gap-1.5 hover:text-foreground ${focusRing}`}>{label}{rule && <><Icon className="size-3 text-foreground" aria-hidden="true" />{sorts.length > 1 && <span className="text-[8px] text-foreground">{position + 1}</span>}<span className="sr-only">{rule.direction === "asc" ? "ascending" : "descending"}, priority {position + 1}</span></>}</button></th>;
  }

  return <section aria-label="Order Desk workspace" className={`mx-auto w-full max-w-4xl text-foreground ${className}`}>
    <header className="mb-5 flex items-center justify-between gap-3"><div><p className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[.18em] text-muted-foreground"><ShoppingBag className="size-3.5" aria-hidden="true" />Order Desk / Operations</p><h2 className="text-3xl font-medium leading-tight tracking-[-.045em] sm:text-4xl">{title}</h2></div><button type="button" aria-label="Export orders CSV" disabled={!sorted.length} onClick={exportCsv} className={`flex shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs hover:bg-muted disabled:opacity-40 ${focusRing}`}><Download className="size-3.5" aria-hidden="true" /><span className="hidden sm:inline">Export CSV</span></button></header>

    <div className="mb-5 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-4 sm:gap-6 sm:p-5">{[{ label: "Total orders", value: String(orders.length).padStart(2, "0"), icon: ShoppingBag }, { label: "To fulfil", value: String(orders.filter(order => order.fulfilment === "Processing").length).padStart(2, "0"), icon: Package }, { label: "In transit", value: String(orders.filter(order => order.fulfilment === "Shipped").length).padStart(2, "0"), icon: Truck }, { label: "Order value", value: money(orders.filter(order => order.fulfilment !== "Cancelled").reduce((sum, order) => sum + totalOf(order), 0)), icon: LayoutList }].map(metric => <div key={metric.label}><p className="mb-2 flex items-center gap-1.5 text-[9px] text-muted-foreground"><metric.icon className="size-3" aria-hidden="true" />{metric.label}</p><p className="text-xl font-medium tabular-nums tracking-tight sm:text-2xl">{metric.value}</p></div>)}</div>

    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex overflow-x-auto border-b border-border px-3 sm:px-4" aria-label="Fulfilment filters">{["All", ...fulfilments].map(value => <button key={value} type="button" aria-label={`Filter ${value.toLowerCase()} orders`} aria-pressed={status === value} onClick={() => { setStatus(value); resetView(); }} className={`shrink-0 border-b-2 px-2.5 py-3 text-xs transition-colors ${status === value ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"} ${focusRing}`}>{value}<span className={`ml-1.5 rounded px-1 py-0.5 text-[8px] tabular-nums ${status === value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{value === "All" ? orders.length : orders.filter(order => order.fulfilment === value).length}</span></button>)}</div>

      <div className="flex h-[58px] items-center justify-between gap-2 border-b border-border px-3 py-3 sm:px-4">
        {selected.length ? <><div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto whitespace-nowrap"><span className="text-xs font-medium">{selected.length} selected</span><span className="hidden text-[9px] tabular-nums text-muted-foreground sm:inline">{money(selectedOrders.reduce((sum, order) => sum + totalOf(order), 0))}</span><select aria-label="Bulk fulfilment status" value={bulkStatus} onChange={event => setBulkStatus(event.target.value as OrderFulfilment)} className={`h-7 rounded-md border border-input bg-background px-2 text-xs ${focusRing}`}>{fulfilments.map(value => <option key={value}>{value}</option>)}</select><button type="button" onClick={() => { changeStatus(selected, bulkStatus); setSelected([]); }} className={`h-7 rounded-md bg-primary px-2.5 text-xs text-primary-foreground hover:opacity-90 ${focusRing}`}>Apply status</button>{allPageSelected && selected.length < filtered.length && <button type="button" onClick={() => setSelected(filtered.map(order => order.id))} className={`text-[9px] text-muted-foreground underline underline-offset-2 ${focusRing}`}>Select all {filtered.length} matches</button>}</div><button type="button" aria-label="Clear selected orders" onClick={() => setSelected([])} className={`grid size-7 place-items-center rounded-md hover:bg-muted ${focusRing}`}><X className="size-3.5" aria-hidden="true" /></button></> : <><div className="relative min-w-0 flex-1 sm:max-w-[260px]"><label htmlFor={searchId} className="sr-only">Search orders</label><Search className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-muted-foreground" aria-hidden="true" /><input id={searchId} type="search" value={query} placeholder="Search orders, customers, items…" onChange={event => { setQuery(event.target.value); resetView(); }} className={`h-8 w-full rounded-lg border border-input bg-background pl-8 pr-2 text-xs placeholder:text-muted-foreground ${focusRing}`} /></div><div className="flex items-center gap-2"><select aria-label="Filter payment" value={payment} onChange={event => { setPayment(event.target.value); resetView(); }} className={`h-8 max-w-[120px] rounded-lg border border-input bg-background px-2 text-xs ${focusRing}`}><option value="All">All payments</option><option>Paid</option><option>Pending</option><option>Refunded</option></select><details className="relative" onKeyDown={event => { if (event.key === "Escape") event.currentTarget.open = false; }}><summary aria-label="Choose visible columns" className={`flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border px-2 text-xs hover:bg-muted ${focusRing}`}><SlidersHorizontal className="size-3" aria-hidden="true" /><span className="hidden sm:inline">Columns</span></summary><div className="absolute right-0 top-10 z-40 w-36 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"><p className="px-1 pb-2 pt-1 text-[9px] text-muted-foreground">Visible columns</p>{(["date", "payment", "items"] as OptionalColumn[]).map(column => <label key={column} className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-2 text-xs capitalize hover:bg-muted"><input type="checkbox" aria-label={`Show ${column} column`} checked={columns.includes(column)} onChange={event => setColumns(value => event.target.checked ? [...value, column] : value.filter(item => item !== column))} className={`size-3 accent-primary ${focusRing}`} />{column}</label>)}</div></details><button type="button" aria-label="Compact rows" aria-pressed={compact} onClick={() => setCompact(value => !value)} className={`grid size-8 place-items-center rounded-lg border border-border ${compact ? "bg-primary text-primary-foreground" : "hover:bg-muted"} ${focusRing}`}><LayoutList className="size-3.5" aria-hidden="true" /></button></div></>}
      </div>

      <div ref={tableRef} role="region" aria-label="Scrollable orders" tabIndex={0} className={`h-[240px] overflow-auto [scrollbar-gutter:stable] sm:h-[330px] rounded-b-none ${focusRing}`}>
        <table className="w-full min-w-[730px] border-collapse text-left"><caption className="sr-only">Orders with customer, payment, fulfilment, and editable line items</caption><thead className="sticky top-0 z-20 bg-muted"><tr><th scope="col" className="sticky left-0 z-30 w-10 bg-muted px-3 py-3"><input ref={pageCheckbox} type="checkbox" aria-label="Select orders on this page" checked={allPageSelected} disabled={!rows.length} onChange={event => setSelected(value => event.target.checked ? Array.from(new Set([...value, ...rows.map(order => order.id)])) : value.filter(id => !rows.some(order => order.id === id)))} className={`size-3.5 accent-primary ${focusRing}`} /></th><th scope="col" aria-sort={sorts[0]?.key === "id" ? sorts[0]?.direction === "asc" ? "ascending" : "descending" : undefined} className="sticky left-10 z-30 w-28 bg-muted px-3 py-3 text-[9px] font-normal text-muted-foreground"><button type="button" aria-label="Sort by Order" onClick={event => sortColumn("id", event.shiftKey)} className={`flex items-center gap-1 ${focusRing}`}>Order{sorts.find(sort => sort.key === "id") && (sorts.find(sort => sort.key === "id")?.direction === "asc" ? <ArrowUp className="size-3" aria-hidden="true" /> : <ArrowDown className="size-3" aria-hidden="true" />)}</button></th>{heading("Customer", "customer")}{columns.includes("date") && heading("Date", "date")}{columns.includes("payment") && heading("Payment", "payment")}{heading("Fulfilment", "fulfilment")}{columns.includes("items") && <th scope="col" className="px-3 py-3 text-right text-[9px] font-normal text-muted-foreground">Items</th>}{heading("Amount", "total", true)}<th scope="col" className="w-9 px-2 py-3"><span className="sr-only">Details</span></th></tr></thead><tbody className="divide-y divide-border">{rows.map(order => <React.Fragment key={order.id}><tr className={`group ${selected.includes(order.id) ? "bg-primary/5" : "bg-card hover:bg-muted/30"}`}><td className={`sticky left-0 z-10 w-10 px-3 ${rowPadding} ${selected.includes(order.id) ? "bg-muted" : "bg-card group-hover:bg-muted"}`}><input type="checkbox" aria-label={`Select ${order.id}`} checked={selected.includes(order.id)} onChange={event => setSelected(value => event.target.checked ? [...value, order.id] : value.filter(id => id !== order.id))} className={`size-3.5 accent-primary ${focusRing}`} /></td><th scope="row" className={`sticky left-10 z-10 whitespace-nowrap px-3 text-xs font-medium ${rowPadding} ${selected.includes(order.id) ? "bg-muted" : "bg-card group-hover:bg-muted"}`}>{order.id}</th><td className={`px-3 ${rowPadding}`}><div className="flex items-center gap-2"><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-muted text-[8px] font-medium text-muted-foreground">{order.customer.split(" ").map(part => part[0]).slice(0, 2).join("")}</span><div className="min-w-0"><p className="whitespace-nowrap text-xs font-medium">{order.customer}</p>{!compact && <p className="mt-0.5 text-[8px] text-muted-foreground">{order.email}</p>}</div></div></td>{columns.includes("date") && <td className={`whitespace-nowrap px-3 text-xs text-muted-foreground ${rowPadding}`}><time dateTime={order.date}>{dateLabel(order.date)}</time></td>}{columns.includes("payment") && <td className={`whitespace-nowrap px-3 ${rowPadding}`}><PaymentBadge payment={order.payment} /></td>}<td className={`px-3 ${rowPadding}`}><span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-muted/30 px-2 py-1 text-[9px] text-muted-foreground"><span aria-hidden="true" className={`size-1.5 rounded-full ${order.fulfilment === "Processing" ? "bg-primary" : order.fulfilment === "Delivered" ? "bg-muted-foreground" : "border border-muted-foreground"}`} />{order.fulfilment}</span></td>{columns.includes("items") && <td className={`px-3 text-right text-xs tabular-nums text-muted-foreground ${rowPadding}`}>{countOf(order)}</td>}<td className={`whitespace-nowrap px-3 text-right text-xs font-medium tabular-nums ${rowPadding}`}>{money(totalOf(order))}</td><td className={`px-2 ${rowPadding}`}><button type="button" aria-label={`${expanded === order.id ? "Collapse" : "Expand"} ${order.id}`} aria-expanded={expanded === order.id} aria-controls={`${scopeId}-${order.id}`} onClick={() => setExpanded(value => value === order.id ? null : order.id)} className={`grid size-7 place-items-center rounded-md hover:bg-muted ${focusRing}`}><ChevronDown className={`size-3.5 transition-transform motion-reduce:transition-none ${expanded === order.id ? "rotate-180" : ""}`} aria-hidden="true" /></button></td></tr>{expanded === order.id && <tr><td colSpan={columnCount} className="bg-muted/20 px-4 py-4"><div id={`${scopeId}-${order.id}`} className="rounded-xl border border-border bg-background p-3"><div className="mb-3 flex items-center justify-between gap-3"><p className="flex items-center gap-1.5 text-[9px] font-medium"><Package className="size-3" aria-hidden="true" />Line items / {order.id}</p><select aria-label={`Fulfilment for ${order.id}`} value={order.fulfilment} onChange={event => changeStatus([order.id], event.target.value as OrderFulfilment)} className={`h-7 rounded-md border border-input bg-background px-2 text-[9px] ${focusRing}`}>{fulfilments.map(value => <option key={value}>{value}</option>)}</select></div><table className="w-full"><caption className="sr-only">Line items for {order.id}</caption><thead><tr className="border-b border-border"><th scope="col" className="pb-2 text-[8px] font-normal text-muted-foreground">Product</th><th scope="col" className="pb-2 text-right text-[8px] font-normal text-muted-foreground">Unit price</th><th scope="col" className="pb-2 pl-4 text-right text-[8px] font-normal text-muted-foreground">Quantity</th><th scope="col" className="pb-2 pl-4 text-right text-[8px] font-normal text-muted-foreground">Total</th></tr></thead><tbody>{order.items.map(item => <tr key={item.sku} className="border-b border-border/50 last:border-b-0"><th scope="row" className="py-2 text-xs font-medium"><p>{item.name}</p><p className="mt-0.5 text-[8px] font-normal text-muted-foreground">{item.variant} · {item.sku}</p></th><td className="py-2 text-right text-xs tabular-nums text-muted-foreground">{money(item.unitPrice)}</td><td className="py-2 pl-4 text-right"><div className="flex justify-end"><QuantityInput quantity={item.quantity} label={`Quantity for ${item.name} in ${order.id}`} disabled={order.fulfilment === "Cancelled"} onCommit={quantity => changeQuantity(order.id, item.sku, quantity)} /></div></td><td className="py-2 pl-4 text-right text-xs tabular-nums">{money(item.quantity * item.unitPrice)}</td></tr>)}</tbody></table><div className="mt-2 flex justify-between border-t border-border pt-2 text-[9px]"><span className="text-muted-foreground">{countOf(order)} items · {order.email}</span><span className="font-medium tabular-nums">Order total {money(totalOf(order))}</span></div></div></td></tr>}</React.Fragment>)}{!rows.length && <tr><td colSpan={columnCount} className="h-48 px-6 text-center"><Search className="mx-auto mb-3 size-5 text-muted-foreground" aria-hidden="true" /><p className="text-sm font-medium">No matching orders</p><p className="mt-1 text-xs text-muted-foreground">Try another search or clear the filters.</p><button type="button" onClick={() => { setQuery(""); setStatus("All"); setPayment("All"); resetView(); }} className={`mt-3 rounded-lg border border-border px-3 py-2 text-xs hover:bg-muted ${focusRing}`}>Clear filters</button></td></tr>}</tbody></table>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-border px-3 py-3 sm:px-4"><p className="text-[9px] text-muted-foreground">{sorted.length ? currentPage * pageSize + 1 : 0}–{Math.min((currentPage + 1) * pageSize, sorted.length)} of {sorted.length}<span className="ml-2 hidden tabular-nums sm:inline">· {money(filtered.reduce((sum, order) => sum + totalOf(order), 0))} in view</span></p><div className="flex items-center gap-2"><select aria-label="Rows per page" value={pageSize} onChange={event => { setPageSize(Number(event.target.value)); setPage(0); }} className={`h-7 rounded-md border border-input bg-background px-1.5 text-[9px] ${focusRing}`}><option value="5">5 rows</option><option value="10">10 rows</option></select><span className="text-[9px] tabular-nums text-muted-foreground">{currentPage + 1} / {pages}</span><button type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} className={`grid size-7 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-30 ${focusRing}`}><ChevronLeft className="size-3" aria-hidden="true" /></button><button type="button" aria-label="Next page" disabled={currentPage === pages - 1} onClick={() => setPage(currentPage + 1)} className={`grid size-7 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-30 ${focusRing}`}><ChevronRight className="size-3" aria-hidden="true" /></button></div></footer>
    </div>
    <div className="mt-3 flex min-h-7 items-center justify-between gap-3"><p role="status" aria-live="polite" className="text-[9px] text-muted-foreground">{notice || "Shift + click a column to add a secondary sort."}</p>{history.length > 0 && <button type="button" onClick={undo} className={`flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[9px] hover:bg-muted ${focusRing}`}><RotateCcw className="size-3" aria-hidden="true" />Undo</button>}</div>
    <p className="sr-only" aria-live="polite">{filtered.length} matching orders. Page {currentPage + 1} of {pages}. {selected.length} selected.</p>
  </section>;
}
