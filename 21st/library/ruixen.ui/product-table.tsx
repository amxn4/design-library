"use client";

import { useState, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";

/**
 * Product Table — Rauno Freiberg craft.
 *
 * Glass container with spring-sorting, spring-pagination pills,
 * search filtering with staggered row entrance, and column visibility.
 * Sort arrows rotate with spring. Pagination indicator slides.
 * Audio tick on every interaction.
 */

/* ── Audio ── */

let _a: AudioContext | null = null;
let _b: AudioBuffer | null = null;
function getCtx(): AudioContext {
  if (!_a) _a = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (_a.state === "suspended") _a.resume();
  return _a;
}
function getBuf(ac: AudioContext): AudioBuffer {
  if (_b && _b.sampleRate === ac.sampleRate) return _b;
  const len = Math.floor(ac.sampleRate * 0.003);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4;
  _b = buf; return buf;
}
function tick(ref: React.MutableRefObject<number>) {
  const now = performance.now();
  if (now - ref.current < 25) return;
  ref.current = now;
  try { const ac = getCtx(); const s = ac.createBufferSource(); const g = ac.createGain(); s.buffer = getBuf(ac); g.gain.value = 0.06; s.connect(g).connect(ac.destination); s.start(); } catch { /* silent */ }
}

/* ── Types ── */

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
};

export interface ProductTableProps {
  data?: Product[];
  title?: string;
  pageSize?: number;
  sound?: boolean;
}

/* ── Defaults ── */

const DEFAULTS: Product[] = [
  { id: "1", name: "Wireless Earbuds", category: "Audio", price: 79.99, stock: 142, status: "In Stock" },
  { id: "2", name: "USB-C Hub", category: "Accessories", price: 45.00, stock: 8, status: "Low Stock" },
  { id: "3", name: "Mechanical Keyboard", category: "Input", price: 129.99, stock: 56, status: "In Stock" },
  { id: "4", name: "4K Webcam", category: "Video", price: 199.00, stock: 0, status: "Out of Stock" },
  { id: "5", name: "Desk Lamp", category: "Lighting", price: 34.50, stock: 220, status: "In Stock" },
  { id: "6", name: "Monitor Stand", category: "Accessories", price: 89.00, stock: 3, status: "Low Stock" },
  { id: "7", name: "Noise Cancelling Headphones", category: "Audio", price: 249.99, stock: 31, status: "In Stock" },
  { id: "8", name: "Trackpad", category: "Input", price: 129.00, stock: 0, status: "Out of Stock" },
  { id: "9", name: "Thunderbolt Cable", category: "Accessories", price: 29.99, stock: 450, status: "In Stock" },
  { id: "10", name: "Studio Monitor", category: "Audio", price: 349.00, stock: 12, status: "In Stock" },
  { id: "11", name: "Portable SSD", category: "Storage", price: 109.99, stock: 67, status: "In Stock" },
  { id: "12", name: "Ergonomic Mouse", category: "Input", price: 69.00, stock: 5, status: "Low Stock" },
  { id: "13", name: "Ring Light", category: "Lighting", price: 54.99, stock: 0, status: "Out of Stock" },
  { id: "14", name: "Docking Station", category: "Accessories", price: 179.00, stock: 18, status: "In Stock" },
  { id: "15", name: "Condenser Mic", category: "Audio", price: 159.99, stock: 25, status: "In Stock" },
];

/* ── Column defs ── */

type ColKey = "name" | "category" | "price" | "stock" | "status";

interface ColDef {
  key: ColKey;
  label: string;
  align?: "left" | "right";
  sortable?: boolean;
}

const COLUMNS: ColDef[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "category", label: "Category", sortable: true },
  { key: "price", label: "Price", align: "right", sortable: true },
  { key: "stock", label: "Stock", align: "right", sortable: true },
  { key: "status", label: "Status", sortable: true },
];

/* ── CSS ── */

const CSS = `.pt{--t-bg:rgba(255,255,255,.72);--t-border:rgba(0,0,0,.06);--t-shadow:0 0 0 .5px rgba(0,0,0,.04),0 2px 4px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06);--t-ink:0,0,0;--t-ok:#34C759;--t-warn:#FF9F0A;--t-err:#FF3B30}.dark .pt,[data-theme="dark"] .pt{--t-bg:rgba(30,30,32,.82);--t-border:rgba(255,255,255,.06);--t-shadow:0 0 0 .5px rgba(255,255,255,.04),0 2px 4px rgba(0,0,0,.2),0 8px 24px rgba(0,0,0,.3);--t-ink:255,255,255;--t-ok:#30D158;--t-warn:#FFD60A;--t-err:#FF453A}.pt-row{transition:background .1s}.pt-row:hover{background:rgba(var(--t-ink),.03)}.pt-inp{background:rgba(var(--t-ink),.03);border:1px solid rgba(var(--t-ink),.08);border-radius:8px;padding:7px 12px;font-size:12px;font-weight:420;color:rgba(var(--t-ink),.8);outline:none;transition:border-color .15s;width:180px}.pt-inp:focus{border-color:rgba(var(--t-ink),.2)}.pt-inp::placeholder{color:rgba(var(--t-ink),.25)}`;

const TH: React.CSSProperties = {
  padding: "10px 16px", fontSize: 11, fontWeight: 520,
  color: "rgba(var(--t-ink),.4)", letterSpacing: "0.04em",
  textTransform: "uppercase", whiteSpace: "nowrap",
  borderBottom: "1px solid var(--t-border)",
  userSelect: "none",
};

const TD: React.CSSProperties = {
  padding: "10px 16px", fontSize: 13, fontWeight: 420,
  color: "rgba(var(--t-ink),.7)",
  borderBottom: "1px solid rgba(var(--t-ink),.03)", whiteSpace: "nowrap",
};

/* ── Icons ── */

function IcoSort({ active, desc }: { active: boolean; desc: boolean }) {
  return (
    <motion.svg
      width="10" height="10" viewBox="0 0 10 10"
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
      animate={{ rotate: active && desc ? 180 : 0, opacity: active ? 1 : 0.3 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      style={{ flexShrink: 0 }}
    >
      <path d="M2 6l3-3 3 3" />
    </motion.svg>
  );
}

/* ── Component ── */

export function ProductTable({
  data = DEFAULTS,
  title = "Products",
  pageSize = 8,
  sound = true,
}: ProductTableProps) {
  const lastSound = useRef(0);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<ColKey | null>(null);
  const [sortDesc, setSortDesc] = useState(false);
  const [page, setPage] = useState(0);
  const [colVis, setColVis] = useState<Record<ColKey, boolean>>(() =>
    Object.fromEntries(COLUMNS.map((c) => [c.key, true])) as Record<ColKey, boolean>,
  );
  const [showColMenu, setShowColMenu] = useState(false);

  /* Filter */
  const filtered = useMemo(() => {
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q),
    );
  }, [data, query]);

  /* Sort */
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return sortDesc ? bv - av : av - bv;
      return sortDesc ? String(bv).localeCompare(String(av)) : String(av).localeCompare(String(bv));
    });
  }, [filtered, sortKey, sortDesc]);

  /* Paginate */
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const paged = sorted.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const start = safePage * pageSize + 1;
  const end = Math.min((safePage + 1) * pageSize, sorted.length);

  /* Visible columns */
  const visCols = useMemo(() => COLUMNS.filter((c) => colVis[c.key]), [colVis]);

  /* Handlers */
  const handleSort = useCallback((key: ColKey) => {
    if (sortKey === key) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(false);
    }
    setPage(0);
    if (sound) tick(lastSound);
  }, [sortKey, sound]);

  const handlePage = useCallback((p: number) => {
    setPage(p);
    if (sound) tick(lastSound);
  }, [sound]);

  const toggleCol = useCallback((key: ColKey) => {
    setColVis((prev) => ({ ...prev, [key]: !prev[key] }));
    if (sound) tick(lastSound);
  }, [sound]);

  /* Status color */
  const statusColor = (s: string) =>
    s === "In Stock" ? "var(--t-ok)" : s === "Low Stock" ? "var(--t-warn)" : "var(--t-err)";

  /* Cell renderer */
  const renderCell = (col: ColDef, row: Product) => {
    switch (col.key) {
      case "name":
        return <span style={{ fontWeight: 500, color: "rgba(var(--t-ink),.85)" }}>{row.name}</span>;
      case "price":
        return <span style={{ fontVariantNumeric: "tabular-nums" }}>${row.price.toFixed(2)}</span>;
      case "stock":
        return <span style={{ fontVariantNumeric: "tabular-nums" }}>{row.stock.toLocaleString()}</span>;
      case "status":
        return (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor(row.status) }} />
            <span style={{ fontSize: 12, color: "rgba(var(--t-ink),.5)" }}>{row.status}</span>
          </span>
        );
      default:
        return String(row[col.key]);
    }
  };

  return (
    <div className="pt" style={{
      width: "100%", maxWidth: 760,
      background: "var(--t-bg)", border: "1px solid var(--t-border)",
      boxShadow: "var(--t-shadow)", borderRadius: 14,
      backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
      overflow: "hidden",
    }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* Header bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 560, color: "rgba(var(--t-ink),.85)", letterSpacing: "-0.01em" }}>
          {title}
        </span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            className="pt-inp"
            placeholder="Search products…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
          />
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowColMenu(!showColMenu)}
              style={{
                border: "none", background: "rgba(var(--t-ink),.04)", padding: "5px 10px",
                borderRadius: 6, fontSize: 11, fontWeight: 500, color: "rgba(var(--t-ink),.5)",
                cursor: "pointer",
              }}
            >
              Columns
            </button>
            <AnimatePresence>
              {showColMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  style={{
                    position: "absolute", right: 0, top: "calc(100% + 4px)", zIndex: 20,
                    background: "var(--t-bg)", border: "1px solid var(--t-border)",
                    boxShadow: "var(--t-shadow)", borderRadius: 10, padding: "6px 0",
                    minWidth: 140, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
                  }}
                >
                  {COLUMNS.map((col) => {
                    const vis = colVis[col.key];
                    return (
                      <button
                        key={col.key}
                        onClick={() => toggleCol(col.key)}
                        style={{
                          display: "flex", alignItems: "center", gap: 8, width: "100%",
                          padding: "6px 12px", border: "none", background: "none",
                          cursor: "pointer", fontSize: 12, fontWeight: 450,
                          color: vis ? "rgba(var(--t-ink),.7)" : "rgba(var(--t-ink),.3)",
                          textAlign: "left",
                        }}
                      >
                        <span style={{
                          width: 14, height: 14, borderRadius: 4,
                          border: `1.5px solid rgba(var(--t-ink),${vis ? ".3" : ".12"})`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {vis && (
                            <svg width="8" height="8" viewBox="0 0 8 8"><path d="M1.5 4L3 5.5L6.5 2" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" /></svg>
                          )}
                        </span>
                        {col.label}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Click-away */}
      {showColMenu && <div onClick={() => setShowColMenu(false)} style={{ position: "fixed", inset: 0, zIndex: 15 }} />}

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {visCols.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && handleSort(col.key)}
                  style={{
                    ...TH,
                    textAlign: col.align || "left",
                    cursor: col.sortable ? "pointer" : "default",
                    color: sortKey === col.key ? "rgba(var(--t-ink),.7)" : TH.color,
                    transition: "color .12s",
                  }}
                >
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    {col.label}
                    {col.sortable && <IcoSort active={sortKey === col.key} desc={sortKey === col.key && sortDesc} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {paged.map((row, i) => (
                <motion.tr
                  key={row.id}
                  layout
                  className="pt-row"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30, delay: i * 0.02 }}
                >
                  {visCols.map((col) => (
                    <td key={col.key} style={{ ...TD, textAlign: col.align || "left" }}>
                      {renderCell(col, row)}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
            {paged.length === 0 && (
              <tr>
                <td colSpan={visCols.length} style={{ ...TD, textAlign: "center", padding: "24px 16px", color: "rgba(var(--t-ink),.3)" }}>
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "10px 16px", borderTop: "1px solid var(--t-border)",
      }}>
        <span style={{ fontSize: 11, fontWeight: 450, color: "rgba(var(--t-ink),.35)", fontVariantNumeric: "tabular-nums" }}>
          {sorted.length > 0 ? `${start}–${end} of ${sorted.length}` : "0 results"}
        </span>
        {totalPages > 1 && (
          <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => handlePage(i)}
                style={{
                  position: "relative",
                  width: 24, height: 24, borderRadius: 6,
                  border: "none", background: "none", cursor: "pointer",
                  fontSize: 11, fontWeight: 500,
                  color: i === safePage ? "rgba(var(--t-ink),.88)" : "rgba(var(--t-ink),.35)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontVariantNumeric: "tabular-nums",
                  zIndex: 1,
                }}
              >
                {i === safePage && (
                  <motion.div
                    layoutId="pt-page"
                    style={{
                      position: "absolute", inset: 0, borderRadius: 6,
                      background: "rgba(var(--t-ink),.08)",
                    }}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>{i + 1}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductTable;
