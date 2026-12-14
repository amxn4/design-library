"use client";

// Tab Arrange by Louis Studios.
// 260 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/** One card in the grid. */
export interface TabArrangeItem {
  /** Stable unique id. */
  id: string;
  /** Title shown in the card header. */
  title: string;
  /** Which page sketch the card body draws: a hero page, an app page or an icon grid. */
  kind?: "hero" | "app" | "grid";
  /** Accent colour used inside the page sketch. */
  accent?: string;
}

export interface TabArrangeProps {
  /** The cards, in order. Pass a new array to control it; the component also keeps its own copy so it works uncontrolled. */
  items?: TabArrangeItem[];
  /** Called with the full new order after every drop or keyboard move. */
  onReorder?: (items: TabArrangeItem[]) => void;
  /** Id of the selected card (blue ring). Leave undefined to let the component track it. */
  activeId?: string;
  /** Initially selected card when uncontrolled. Defaults to the last card. */
  defaultActiveId?: string;
  /** Called when a card is clicked or chosen with Enter. */
  onSelect?: (id: string) => void;
  /** Called when a card's close button is pressed (or Delete on a focused card). The card is removed. */
  onClose?: (id: string) => void;
  /** Called when a card is dropped on the pin zone. The card leaves the grid and joins the pinned row. */
  onPin?: (item: TabArrangeItem) => void;
  /** Called when a pinned card is unpinned and returns to the grid. */
  onUnpin?: (item: TabArrangeItem) => void;
  /** Show the pin zone while dragging. */
  pinnable?: boolean;
  /** Text inside the pin zone. */
  pinLabel?: string;
  /** Called by the round add button in the toolbar. */
  onAdd?: () => void;
  /** Called by the left toolbar button. */
  onEdit?: () => void;
  /** Called by the right toolbar button. */
  onDone?: () => void;
  /** Left toolbar button text. */
  editLabel?: string;
  /** Right toolbar button text. */
  doneLabel?: string;
  /** Show the top bar (search and segmented control). */
  showHeader?: boolean;
  /** Show the bottom toolbar. */
  showToolbar?: boolean;
  /** Accessible name of the list. */
  label?: string;
  /** Number of columns, or "auto" to fit the width (two on a phone). */
  columns?: number | "auto";
  /** Selection ring, add button and focus colour. */
  accent?: string;
  /** Page colour behind everything. */
  background?: string;
  /** Pin zone and segmented control surface colour. */
  surface?: string;
  /** Card header colour. */
  header?: string;
  /** Card page (body) colour. */
  page?: string;
  /** Text and icon colour on dark surfaces. */
  color?: string;
  /** Font stack. */
  font?: string;
  /** Play the built-in looping demonstration (a card is lifted, carried around and dropped). */
  tour?: boolean;
  /** Freeze the demonstration at this time in seconds (for stills and recordings). */
  time?: number;
  /** Extra class on the root. */
  className?: string;
  /** Extra style on the root. */
  style?: React.CSSProperties;
}

const SAMPLE: TabArrangeItem[] = [
  { id: "studio", title: "Index", kind: "hero", accent: "#1f5ff2" },
  { id: "glass", title: "Glass kit notes", kind: "app", accent: "#4cc417" },
  { id: "icons", title: "Icon shelf", kind: "grid", accent: "#f04e23" },
];

// ---------- motion helpers ----------
const OM = 24, ZE = 0.8, WD = OM * Math.sqrt(1 - ZE * ZE);
/** Step response of the settle spring, 0 at dt=0 rising to 1. */
function resp(dt: number) {
  if (dt <= 0) return 0;
  if (dt > 1.2) return 1;
  const e = Math.exp(-ZE * OM * dt);
  return 1 - e * (Math.cos(WD * dt) + ((ZE * OM) / WD) * Math.sin(WD * dt));
}
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const ease = (x: number) => x * x * (3 - 2 * x);
type P = { x: number; y: number };
type Hist = { t: number; p: P }[];
function histPos(h: Hist, t: number): P {
  let x = h[0].p.x, y = h[0].p.y;
  for (let i = 1; i < h.length; i++) {
    const r = resp(t - h[i].t);
    x += (h[i].p.x - h[i - 1].p.x) * r;
    y += (h[i].p.y - h[i - 1].p.y) * r;
  }
  return { x, y };
}

// ---------- the demonstration script (reference frames at 60 fps, slot units) ----------
// Card top-left path in reference points (W 393, margin 19, column pitch 185.5, first row 75, row pitch 242).
const PATH: [number, number, number][] = [
  [9, 19, 317], [12, 40, 304], [15, 73, 289], [18, 106, 274], [21, 138, 266], [24, 154, 265], [27, 165, 266], [30, 178, 284],
  [33, 183, 311], [36, 184, 336], [42, 182, 377], [48, 182, 423], [54, 174, 461], [60, 158, 500], [66, 159, 527], [72, 144, 550],
  [78, 128, 566], [84, 118, 586], [90, 106, 598], [96, 96, 601], [102, 88, 600], [108, 72, 542], [114, 32, 492], [120, -1, 443],
  [126, -9, 410], [132, -8, 392], [138, -8, 386], [144, -6, 362], [150, -2, 305], [156, 9, 236], [162, 5, 180], [168, 4, 150],
  [174, 6, 146], [180, 16, 143], [186, 62, 143], [192, 124, 136], [198, 169, 128], [204, 182, 142], [210, 182, 152], [216, 182, 172],
  [222, 182, 240], [228, 182, 276], [234, 183, 246], [240, 195, 162], [246, 202, 110], [252, 203, 96], [258, 205, 89],
];
const PASS = 347 / 60;
const LOOP = PASS * 2;
const ORDERS1: [number, string[]][] = [[0, ["A", "B", "C"]], [22, ["A", "C", "B"]], [110, ["A", "B", "C"]], [152, ["C", "A", "B"]], [194, ["A", "C", "B"]]];
const ORDERS2: [number, string[]][] = [[0, ["A", "C", "B"]], [73, ["C", "A", "B"]], [115, ["A", "B", "C"]], [157, ["A", "C", "B"]], [245, ["A", "B", "C"]]];
function catmull(f: number, flip: boolean): P {
  const g = flip ? 267 - f : f; // pass two plays the path backwards between lift and drop
  const k = PATH;
  if (g <= k[0][0]) return { x: k[0][1], y: k[0][2] };
  if (g >= k[k.length - 1][0]) return { x: k[k.length - 1][1], y: k[k.length - 1][2] };
  let i = 0;
  while (k[i + 1][0] < g) i++;
  const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)];
  const u = (g - p1[0]) / (p2[0] - p1[0]);
  const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return { x: cr(p0[1], p1[1], p2[1], p3[1]), y: cr(p0[2], p1[2], p2[2], p3[2]) };
}

// ---------- page sketches ----------
const BIG: React.CSSProperties = { fontWeight: 800, letterSpacing: -1.6 };
function Sketch({ item, page }: { item: TabArrangeItem; page: string }) {
  const kind = item.kind || "hero";
  const acc = item.accent || "#1f5ff2";
  const top = (
    <>
      <text x="85" y="50" textAnchor="middle" fontSize="44" fill="#e3e3e7" style={BIG}>STUDIO</text>
      <text x="8" y="66" fontSize="5.2" fill="#3a3a3e">Shelf</text>
      <text x="27" y="66" fontSize="5.2" fill="#3a3a3e">Kits</text>
      <text x="44" y="66" fontSize="5.2" fill="#3a3a3e">Notes</text>
      <text x="25" y="61" fontSize="3" fill="#a0a0a6">412</text>
      <text x="40" y="61" fontSize="3" fill="#a0a0a6">96</text>
      <text x="113" y="66" fontSize="5.2" fill="#3a3a3e">Index</text>
      <circle cx="139" cy="64.3" r="2.2" fill="none" stroke="#3a3a3e" strokeWidth="0.7" />
      <rect x="149" y="61.5" width="0.9" height="5" rx="0.45" fill="#3a3a3e" />
      <rect x="8" y="73" width="154" height="0.6" fill="#e4e4e8" />
    </>
  );
  if (kind === "grid") {
    const cols = [29.8, 66.6, 103.4, 140.2];
    const rows = [46, 102, 157];
    const tiles: [string, string, string][] = [
      ["#f04e23", "#ffffff", "Arc"], ["#eef1f1", "#14838a", "Beam"], ["#e2262f", "#ffffff", "Cove"], ["#f7d3d8", "#e2262f", "Dune"],
      ["#111113", "#ffffff", "Echo"], ["#e2e2e6", "#55555b", "Fern"], ["#1c1c1e", "#d8d8dc", "Glow"], ["#f2c230", "#1c1c1e", "Hive"],
      ["#ffffff", "#e2262f", "Iris"], ["#eef1f1", "#12707a", "Jade"], ["#1d2b5a", "#8fb3ff", "Kite"], ["#111113", "#ffffff", "Loom"],
    ];
    return (
      <svg viewBox="0 0 170 198" width="100%" height="100%" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ display: "block" }}>
        <rect width="170" height="198" fill={page} />
        <text x="10" y="17" fontSize="5" fill="#4a4a50">A</text>
        <rect x="8" y="22" width="148" height="0.6" fill="#e4e4e8" />
        <rect x="164.5" y="8" width="1.3" height="22" rx="0.65" fill="#9a9aa0" />
        {tiles.map(([bg, fg, name], i) => {
          const cx = cols[i % 4], cy = rows[Math.floor(i / 4)];
          const g = i % 6;
          return (
            <g key={i}>
              <rect x={cx - 15.5} y={cy - 15.5} width="31" height="31" rx="7.5" fill={bg} />
              {g === 0 && <path d={`M${cx - 7} ${cy}h14M${cx} ${cy - 7}v14`} stroke={fg} strokeWidth="3.4" strokeLinecap="round" />}
              {g === 1 && <path d={`M${cx - 6} ${cy + 8}V${cy - 8}a6 6 0 0 1 0 12`} fill="none" stroke={fg} strokeWidth="4" />}
              {g === 2 && <circle cx={cx} cy={cy} r="7.5" fill="none" stroke={fg} strokeWidth="3.6" />}
              {g === 3 && <path d={`M${cx - 8} ${cy + 6}L${cx} ${cy - 8}L${cx + 8} ${cy + 6}z`} fill={fg} />}
              {g === 4 && <rect x={cx - 8} y={cy - 4} width="16" height="8" rx="4" fill={fg} />}
              {g === 5 && <path d={`M${cx - 8} ${cy - 5}h16M${cx - 8} ${cy}h16M${cx - 8} ${cy + 5}h10`} stroke={fg} strokeWidth="2.6" strokeLinecap="round" />}
              <text x={cx} y={cy + 25} textAnchor="middle" fontSize="5.3" fill="#3a3a3e">{name}</text>
            </g>
          );
        })}
        <rect x="56" y="196" width="22" height="2" rx="1" fill="#3a3a40" />
        <rect x="92" y="196" width="22" height="2" rx="1" fill="#3a3a40" />
      </svg>
    );
  }
  if (kind === "app") {
    return (
      <svg viewBox="0 0 170 198" width="100%" height="100%" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ display: "block" }}>
        <rect width="170" height="198" fill={page} />
        {top}
        <rect x="66" y="80" width="38" height="38" rx="9" fill={acc} />
        <path d="M85 88c1.4 6 3.6 8.2 9.6 9.6c-6 1.4-8.2 3.6-9.6 9.6c-1.4-6-3.6-8.2-9.6-9.6c6-1.4 8.2-3.6 9.6-9.6z" fill="#ffffff" />
        <circle cx="100" cy="114" r="6" fill="#1d3fbf" stroke={page} strokeWidth="1.4" />
        <path d="M97.6 114.2l1.7 1.7l3.2-3.4" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
        <text x="85" y="131" textAnchor="middle" fontSize="7.6" fill="#232326">Glass kit</text>
        <text x="85" y="143" textAnchor="middle" fontSize="4.6" fill="#9a9aa0">How the frosted panels were made</text>
        <rect x="8" y="153" width="154" height="48" rx="5" fill="#fbfbfc" />
        <text x="15" y="166" fontSize="5" fill="#a5a5ab">0388</text>
        <rect x="117" y="161.6" width="6" height="6" rx="1.4" fill={acc} />
        <text x="126" y="166.5" fontSize="5" fill="#3a3a3e">Glass kit</text>
        <rect x="60" y="183" width="50" height="30" rx="7" fill="#7b3cf0" />
        <rect x="76" y="186" width="18" height="3.4" rx="1.7" fill="#161126" />
        <rect x="80" y="192" width="10" height="4" rx="1" fill="#f6a13a" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 170 198" width="100%" height="100%" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ display: "block" }}>
      <rect width="170" height="198" fill={page} />
      {top}
      <path d="M151 82l0.8 2l2 0.8l-2 0.8l-0.8 2l-0.8-2l-2-0.8l2-0.8z" fill="#f2c230" />
      <text x="85" y="92" textAnchor="middle" fontSize="7" fill="#2a2a2e">Small, careful details for people</text>
      <text x="85" y="102" textAnchor="middle" fontSize="7" fill="#2a2a2e">who build calm interfaces</text>
      {[["Glass", 8, 24], ["3D", 36, 13], ["Type", 53, 22], ["Ink", 79, 16], ["Grid", 99, 20], ["Empty", 123, 24]].map(([t, x, w]) => (
        <g key={t as string}>
          <rect x={x as number} y="121" width={w as number} height="9" rx="4.5" fill="#ffffff" />
          <text x={(x as number) + (w as number) / 2} y="127.4" textAnchor="middle" fontSize="4.4" fill="#4a4a50">{t}</text>
        </g>
      ))}
      <rect x="8" y="136" width="154" height="70" rx="5" fill="#fbfbfc" />
      <text x="15" y="148" fontSize="5" fill="#a5a5ab">0412</text>
      <rect x="125" y="143.6" width="6" height="6" rx="1.4" fill={acc} />
      <text x="134" y="148.5" fontSize="5" fill="#3a3a3e">Kits</text>
      <rect x="60" y="166" width="50" height="40" rx="7" fill={acc} />
      <rect x="75" y="169" width="20" height="3.6" rx="1.8" fill="#0b1638" />
      <text x="85" y="186" textAnchor="middle" fontSize="4.6" fill="#ffffff">Welcome in</text>
      <rect x="70" y="190" width="30" height="6" rx="1" fill="#ffffff" />
    </svg>
  );
}

function Face({ item, header, page, color, onClose, closable }: { item: TabArrangeItem; header: string; page: string; color: string; onClose?: () => void; closable: boolean }) {
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", background: page }}>
      <div style={{ height: 28, background: header, display: "flex", alignItems: "center", padding: "0 0 0 9px", gap: 7 }}>
        <span aria-hidden="true" style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: -0.6, color, flex: "none", width: 15 }}>LS</span>
        <span style={{ flex: 1, minWidth: 0, fontSize: 12, color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.title}</span>
        {closable ? (
          <button
            type="button"
            className="lsta-x"
            aria-label={`Close ${item.title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onClose && onClose(); }}
            style={{ flex: "none", width: 28, height: 28, border: 0, background: "transparent", padding: 0, cursor: "pointer", display: "grid", placeItems: "center", color }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          </button>
        ) : <span style={{ width: 28 }} />}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 28, bottom: 0 }}>
        <Sketch item={item} page={page} />
      </div>
    </div>
  );
}

type Drag = {
  id: string; mode: "pointer" | "key"; pid: number; gx: number; gy: number; px: number; py: number;
  t0: number; orig: string[]; startIndex: number; overPin: boolean; touch: boolean;
};

/** A sortable grid of tab cards: press and drag a card, the others make room, drop to settle or pin. */
export function TabArrange({
  items = SAMPLE,
  onReorder,
  activeId,
  defaultActiveId,
  onSelect,
  onClose,
  onPin,
  onUnpin,
  pinnable = true,
  pinLabel = "Pin a tab by dropping it here.",
  onAdd,
  onEdit,
  onDone,
  editLabel = "Edit",
  doneLabel = "Done",
  showHeader = true,
  showToolbar = true,
  label = "Open tabs",
  columns = "auto",
  accent = "#418bfa",
  background = "#000000",
  surface = "#1d1d1f",
  header = "#2c2c2e",
  page = "#f3f3f5",
  color = "#ffffff",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  tour = false,
  time,
  className,
  style,
}: TabArrangeProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const scrollRef = React.useRef(null as HTMLDivElement | null);
  const pinRef = React.useRef(null as HTMLDivElement | null);
  const toolRef = React.useRef(null as HTMLDivElement | null);
  const searchRef = React.useRef(null as HTMLButtonElement | null);
  const ghostRef = React.useRef(null as HTMLDivElement | null);
  const cardEls = React.useRef(new Map<string, HTMLDivElement>());
  const ringEls = React.useRef(new Map<string, HTMLDivElement>());
  const dimEls = React.useRef(new Map<string, HTMLDivElement>());

  const [list, setList] = React.useState(items as TabArrangeItem[]);
  const [pinned, setPinned] = React.useState([] as TabArrangeItem[]);
  React.useEffect(() => { setList(items); }, [items]);
  const [order, setOrder] = React.useState((): string[] => items.map((i) => i.id));
  React.useEffect(() => {
    setOrder((o) => {
      const ids = list.map((i) => i.id);
      const kept = o.filter((id) => ids.includes(id));
      return [...kept, ...ids.filter((id) => !kept.includes(id))];
    });
  }, [list]);
  const [activeU, setActiveU] = React.useState(defaultActiveId ?? items[items.length - 1]?.id as string | undefined);
  const active = activeId !== undefined ? activeId : activeU;
  const [size, setSize] = React.useState({ w: 393, h: 784 });
  const [drag, setDrag] = React.useState(null as Drag | null);
  const [overPin, setOverPin] = React.useState(false);
  const [say, setSay] = React.useState("");
  const [reduced, setReduced] = React.useState(false);

  const dragRef = React.useRef(null as Drag | null);
  dragRef.current = drag;
  const orderRef = React.useRef(order);
  orderRef.current = order;
  const hist = React.useRef(new Map<string, Hist>());
  const fx = React.useRef({ liftT: -1e9, dropT: -1e9, pinT: -1e9, pressId: "" as string, pressT: -1e9, ghostId: "" as string, ringT: -1e9 });
  const animUntil = React.useRef(0);
  const rafRef = React.useRef(0);
  const visible = React.useRef(true);
  const tourStart = React.useRef(0);
  const touring = tour && time === undefined && !reduced && !drag;

  React.useEffect(() => {
    const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (!mq) return;
    const f = () => setReduced(mq.matches);
    f();
    mq.addEventListener ? mq.addEventListener("change", f) : mq.addListener(f);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", f) : mq.removeListener(f); };
  }, []);

  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize((s) => (Math.abs(s.w - r.width) > 0.5 || Math.abs(s.h - r.height) > 0.5 ? { w: r.width, h: r.height } : s));
    });
    ro.observe(el);
    const r = el.getBoundingClientRect();
    setSize({ w: r.width || 393, h: r.height || 784 });
    return () => ro.disconnect();
  }, []);

  // ----- layout -----
  const W = Math.max(240, size.w), H = Math.max(360, size.h);
  const cols = columns === "auto" ? clamp(Math.round(W / 200), 2, 6) : Math.max(1, columns);
  const m = Math.round(W * 0.0485), gap = W * 0.0407;
  const cw = (W - 2 * m - gap * (cols - 1)) / cols;
  const ch = cw * 1.334, gv = gap;
  const headH = showHeader ? 64 : 8;
  const pinH = pinned.length ? 40 : 0;
  const top = headH + pinH + 11;
  const toolH = showToolbar ? 76 : 0;
  const n = order.length;
  const rows = Math.max(1, Math.ceil(n / cols));
  const contentH = top + rows * (ch + gv) - gv + toolH + 24;
  const slot = React.useCallback((i: number): P => ({ x: m + (i % cols) * (cw + gap), y: top + Math.floor(i / cols) * (ch + gv) }), [m, cols, cw, gap, top, ch, gv]);
  const geo = React.useRef({ slot, cols, cw, ch, n, W, H, m, gap, top, gv });
  geo.current = { slot, cols, cw, ch, n, W, H, m, gap, top, gv };

  const byId = React.useMemo(() => new Map(list.map((i) => [i.id, i])), [list]);

  // keep histories in sync with slot targets
  const now = () => (typeof performance !== "undefined" ? performance.now() / 1000 : 0);
  React.useLayoutEffect(() => {
    const t = now();
    order.forEach((id, i) => {
      const p = slot(i);
      const h = hist.current.get(id);
      const d = dragRef.current;
      if (!h) { hist.current.set(id, [{ t: -1e9, p }]); return; }
      const last = h[h.length - 1].p;
      if (Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) return;
      if (d && d.id === id && d.mode === "pointer") { h.push({ t, p }); return; }
      const cur = histPos(h, t);
      hist.current.set(id, reduced ? [{ t: -1e9, p }] : [{ t: -1e9, p: cur }, { t, p }]);
    });
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, slot, reduced]);

  // ----- frame painter -----
  const paint = React.useCallback((tNow: number) => {
    const g = geo.current;
    const d = dragRef.current;
    const ids = orderRef.current;
    const touringNow = tourRef.current;
    let pinA = 0, toolA = 1;
    const vis: Record<string, { x: number; y: number; s: number; a: number; dim: number; ring: number; z: number }> = {};
    let ghost: { id: string; x: number; y: number; a: number } | null = null;
    if (touringNow !== null) {
      // scripted demonstration
      const T = ((touringNow % LOOP) + LOOP) % LOOP;
      const second = T >= PASS;
      const f = (second ? T - PASS : T) * 60;
      const letters = ["A", "B", "C"];
      const tid = ids.slice(0, 3);
      const lid = (L: string) => tid[letters.indexOf(L)];
      const scale = (p: [number, number] | P): P => {
        const x = "x" in p ? p.x : p[0], y = "y" in p ? p.y : p[1];
        return { x: g.m + ((x - 19) / 185.5) * (g.cw + g.gap), y: g.top + ((y - 75) / 242) * (g.ch + g.gv) };
      };
      const orders = second ? ORDERS2 : ORDERS1;
      const toS = (i: number) => g.slot(i);
      for (const L of letters) {
        const id = lid(L);
        if (!id) continue;
        if (L !== "C") {
          let base = toS(orders[0][1].indexOf(L));
          let x = base.x, y = base.y;
          for (let k = 1; k < orders.length; k++) {
            const prev = toS(orders[k - 1][1].indexOf(L)), nx = toS(orders[k][1].indexOf(L));
            const r = resp((f - orders[k][0]) / 60);
            x += (nx.x - prev.x) * r; y += (nx.y - prev.y) * r;
          }
          vis[id] = { x, y, s: 1, a: 1, dim: 0, ring: 0, z: 1 };
        } else {
          const startSlot = toS(orders[0][1].indexOf("C"));
          const endSlot = toS(orders[orders.length - 1][1].indexOf("C"));
          let x: number, y: number;
          if (f < 9) { x = startSlot.x; y = startSlot.y; }
          else if (f <= 258) {
            const p = scale(catmull(f, second));
            const p9 = scale(catmull(9, second));
            x = p.x + (startSlot.x - p9.x) * (1 - ramp(f, 9, 40)); y = p.y + (startSlot.y - p9.y) * (1 - ramp(f, 9, 40));
          } else {
            const pe = scale(catmull(258, second));
            const r = resp((f - 258) / 60);
            x = pe.x + (endSlot.x - pe.x) * r; y = pe.y + (endSlot.y - pe.y) * r;
          }
          const lift = ease(ramp(f, 9, 15)) * (1 - ease(ramp(f, 262, 270)));
          const press = ease(ramp(f, 6, 10)) * (1 - ramp(f, 12, 14));
          const ring = f < 6 || f >= 324 ? 1 : 0;
          vis[id] = { x, y, s: 1 + 0.045 * lift - 0.03 * press, a: 1 - 0.25 * lift, dim: 0.28 * press, ring, z: f >= 9 && f < 272 ? 20 : 2 };
          if (f >= 12 && f < 22) ghost = { id, x: startSlot.x, y: startSlot.y, a: 0.55 * (1 - ramp(f, 14, 22)) };
        }
      }
      pinA = ease(ramp(f, 12, 18)) * (1 - ease(ramp(f, 324, 335)));
      toolA = 1 - 0.7 * ease(ramp(f, 8, 12)) * (1 - ease(ramp(f, 264, 270)));
      if (!pinnable) pinA = 0;
    } else {
      const F = fx.current;
      const lift = d ? ease(clamp((tNow - F.liftT) / 0.1, 0, 1)) : 1 - ease(clamp((tNow - F.dropT - 0.07) / 0.12, 0, 1));
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const h = hist.current.get(id);
        let p = h ? histPos(h, tNow) : g.slot(i);
        const isD = d && d.id === id;
        let s = 1, a = 1, dim = 0, z = 1;
        if (isD && d!.mode === "pointer") { p = { x: d!.px - d!.gx, y: d!.py - d!.gy }; }
        if (isD) { s = 1 + 0.045 * lift; a = 1 - 0.25 * lift; z = 20; }
        else if (id === F.ghostId && !d) { s = 1 + 0.045 * lift; a = 1 - 0.25 * lift; z = 20; }
        if (F.pressId === id && !d) { const pr = ease(clamp((tNow - F.pressT) / 0.07, 0, 1)); s -= 0.03 * pr; dim = 0.28 * pr; }
        const ringOn = id === activeRef.current && !isD ? ease(clamp((tNow - F.ringT) / 0.12, 0, 1)) : 0;
        vis[id] = { x: p.x, y: p.y, s, a, dim, ring: ringOn, z };
      }
      if (d && d.mode === "pointer") {
        const ga = 0.55 * (1 - clamp((tNow - F.liftT - 0.03) / 0.13, 0, 1));
        if (ga > 0.001) { const sp = g.slot(d.startIndex); ghost = { id: d.id, x: sp.x, y: sp.y, a: ga }; }
      }
      const pinIn = d ? ease(clamp((tNow - F.liftT) / 0.1, 0, 1)) : 1 - ease(clamp((tNow - F.dropT - 0.95) / 0.13, 0, 1));
      pinA = pinnable && (d || F.dropT > F.liftT) ? pinIn : 0;
      if (F.pinT > F.dropT - 0.01 && !d) pinA = 1 - ease(clamp((tNow - F.pinT - 0.15) / 0.13, 0, 1));
      toolA = d ? 1 - 0.7 * lift : 1 - 0.7 * (1 - ease(clamp((tNow - F.dropT - 0.1) / 0.1, 0, 1)));
      if (F.dropT < 0 && !d) toolA = 1;
    }
    cardEls.current.forEach((el, id) => {
      const v = vis[id];
      if (!v) { el.style.visibility = "hidden"; return; }
      el.style.visibility = "visible";
      el.style.transform = `translate3d(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px, 0) scale(${v.s.toFixed(4)})`;
      el.style.opacity = v.a.toFixed(3);
      el.style.zIndex = String(v.z);
      const r = ringEls.current.get(id); if (r) r.style.opacity = v.ring.toFixed(3);
      const dm = dimEls.current.get(id); if (dm) dm.style.opacity = v.dim.toFixed(3);
    });
    const ge = ghostRef.current;
    if (ge) {
      if (ghost) { ge.style.display = "block"; ge.style.transform = `translate3d(${ghost.x}px, ${ghost.y}px, 0)`; ge.style.opacity = ghost.a.toFixed(3); }
      else ge.style.display = "none";
    }
    if (pinRef.current) { pinRef.current.style.opacity = pinA.toFixed(3); pinRef.current.style.visibility = pinA > 0.001 ? "visible" : "hidden"; }
    if (toolRef.current) toolRef.current.style.opacity = toolA.toFixed(3);
    if (searchRef.current) searchRef.current.style.opacity = toolA.toFixed(3);
  }, [pinnable]);

  const activeRef = React.useRef(active);
  activeRef.current = active;
  const tourRef = React.useRef(null as number | null);
  tourRef.current = tour && time !== undefined ? (reduced ? 0 : time) : touring ? now() - tourStart.current : tour && reduced ? 0 : null;

  const loop = React.useCallback(() => {
    rafRef.current = 0;
    const t = now();
    if (touringRef.current) {
      if (!visible.current) return;
      tourRef.current = t - tourStart.current;
      paint(t);
      rafRef.current = requestAnimationFrame(loop);
      return;
    }
    // auto-scroll while dragging near an edge
    const d = dragRef.current, sc = scrollRef.current;
    if (d && d.mode === "pointer" && sc && !d.overPin) {
      const r = sc.getBoundingClientRect();
      const vy = d.py - sc.scrollTop + r.top;
      const topEdge = r.top + geo.current.top - 11, botEdge = r.bottom - toolH;
      let v = 0;
      const pz = pinRef.current ? pinRef.current.getBoundingClientRect() : null;
      const lim = pinnable && pz ? pz.top : botEdge;
      if (pinnable && pz && vy >= pz.top) v = 0;
      else if (vy < topEdge + 48) v = -clamp((topEdge + 48 - vy) / 48, 0, 1) * 14;
      else if (vy > lim - 48) v = clamp((vy - lim + 48) / 48, 0, 1) * 14;
      if (v) {
        const before = sc.scrollTop;
        sc.scrollTop = clamp(before + v, 0, sc.scrollHeight - sc.clientHeight);
        const dy = sc.scrollTop - before;
        if (dy) { d.py += dy; retarget(d); }
        animUntil.current = Math.max(animUntil.current, t + 0.3);
      }
    }
    paint(t);
    if (t < animUntil.current || dragRef.current) rafRef.current = requestAnimationFrame(loop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint, toolH, pinnable]);
  const touringRef = React.useRef(touring);
  touringRef.current = touring;

  const kick = React.useCallback((dur = 1.4) => {
    animUntil.current = Math.max(animUntil.current, now() + dur);
    if (!rafRef.current && typeof requestAnimationFrame !== "undefined") rafRef.current = requestAnimationFrame(() => loop());
  }, [loop]);

  // tour lifecycle, visibility and cleanup
  React.useEffect(() => {
    if (touring) { tourStart.current = now(); kick(); }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touring]);
  React.useEffect(() => {
    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    const upd = (v: boolean) => {
      const was = visible.current; visible.current = v;
      if (v && !was && touringRef.current) { kick(); }
    };
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => upd(es[0].isIntersecting && !document.hidden));
      io.observe(el);
    }
    const onVis = () => upd(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => { io && io.disconnect(); document.removeEventListener("visibilitychange", onVis); if (rafRef.current) cancelAnimationFrame(rafRef.current); rafRef.current = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useLayoutEffect(() => { paint(now()); });

  // ----- actions -----
  const commit = React.useCallback((ids: string[]) => {
    const next = ids.map((id) => byId.get(id)!).filter(Boolean);
    setList(next);
    onReorder && onReorder(next);
  }, [byId, onReorder]);

  const select = (id: string) => {
    if (activeId === undefined) setActiveU(id);
    fx.current.ringT = now(); kick(0.3);
    onSelect && onSelect(id);
  };

  const close = (id: string) => {
    const it = byId.get(id);
    const next = list.filter((i) => i.id !== id);
    setList(next);
    hist.current.delete(id);
    if (active === id && activeId === undefined) setActiveU(next[next.length - 1]?.id);
    setSay(`${it ? it.title : "Tab"} closed.`);
    onClose && onClose(id);
  };

  const unpin = (it: TabArrangeItem) => {
    setPinned((p) => p.filter((x) => x.id !== it.id));
    const next = [...list, it];
    setList(next);
    setSay(`${it.title} unpinned.`);
    onUnpin && onUnpin(it);
    onReorder && onReorder(next);
  };

  function retarget(d: Drag) {
    const g = geo.current;
    const cx = d.px - d.gx + g.cw / 2, cy = d.py - d.gy + g.ch / 2;
    const col = clamp(Math.round((cx - g.m - g.cw / 2) / (g.cw + g.gap)), 0, g.cols - 1);
    const rowsN = Math.max(1, Math.ceil(g.n / g.cols));
    const row = clamp(Math.round((cy - g.top - g.ch / 2) / (g.ch + g.gv)), 0, rowsN - 1);
    const idx = clamp(row * g.cols + col, 0, g.n - 1);
    const o = orderRef.current;
    const cur = o.indexOf(d.id);
    if (cur !== idx && cur >= 0) {
      const next = o.slice(); next.splice(cur, 1); next.splice(idx, 0, d.id);
      orderRef.current = next;
      setOrder(next);
    }
    // pin zone hit test in viewport coordinates
    const sc = scrollRef.current, pz = pinRef.current;
    if (sc && pz && pinnable) {
      const r = sc.getBoundingClientRect(), pr = pz.getBoundingClientRect();
      const vx = d.px + r.left, vy = d.py - sc.scrollTop + r.top;
      const over = vx >= pr.left && vx <= pr.right && vy >= pr.top && vy <= pr.bottom;
      if (over !== d.overPin) { d.overPin = over; setOverPin(over); }
    }
  }

  const pending = React.useRef(null as { id: string; pid: number; x: number; y: number; gx: number; gy: number; t: number; touch: boolean; timer: number } | null);

  const toContent = (cx: number, cy: number) => {
    const sc = scrollRef.current!;
    const r = sc.getBoundingClientRect();
    return { x: cx - r.left, y: cy - r.top + sc.scrollTop };
  };

  const startLift = (id: string, pid: number, px: number, py: number, gx: number, gy: number, touch: boolean) => {
    const o = orderRef.current;
    const d: Drag = { id, mode: "pointer", pid, gx, gy, px, py, t0: now(), orig: o.slice(), startIndex: o.indexOf(id), overPin: false, touch };
    fx.current.liftT = now(); fx.current.pressId = ""; fx.current.ghostId = "";
    dragRef.current = d;
    setDrag(d);
    setSay(`Lifted ${byId.get(id)?.title}, position ${d.startIndex + 1} of ${o.length}.`);
    kick();
  };

  const onCardPointerDown = (e: React.PointerEvent, id: string) => {
    if (e.button !== 0 || dragRef.current) return;
    const el = cardEls.current.get(id);
    if (!el) return;
    const c = toContent(e.clientX, e.clientY);
    const i = orderRef.current.indexOf(id);
    const h = hist.current.get(id);
    const p = h ? histPos(h, now()) : slot(i);
    const touch = e.pointerType !== "mouse";
    fx.current.pressId = id; fx.current.pressT = now(); kick(0.3);
    const pd = { id, pid: e.pointerId, x: e.clientX, y: e.clientY, gx: c.x - p.x, gy: c.y - p.y, t: now(), touch, timer: 0 };
    pd.timer = window.setTimeout(() => {
      if (pending.current === pd) { pending.current = null; startLift(id, pd.pid, c.x, c.y, pd.gx, pd.gy, touch); }
    }, touch ? 280 : 160);
    pending.current = pd;
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  };

  const onCardPointerMove = (e: React.PointerEvent) => {
    const pd = pending.current;
    if (pd && pd.pid === e.pointerId) {
      const dist = Math.hypot(e.clientX - pd.x, e.clientY - pd.y);
      if (!pd.touch && dist > 5) {
        clearTimeout(pd.timer); pending.current = null;
        const c = toContent(e.clientX, e.clientY);
        startLift(pd.id, pd.pid, c.x, c.y, pd.gx, pd.gy, false);
      } else if (pd.touch && dist > 10) {
        clearTimeout(pd.timer); pending.current = null; fx.current.pressId = ""; kick(0.3);
      }
      return;
    }
    const d = dragRef.current;
    if (!d || d.mode !== "pointer" || d.pid !== e.pointerId) return;
    const c = toContent(e.clientX, e.clientY);
    d.px = c.x; d.py = c.y;
    retarget(d);
    kick();
  };

  const finish = (cancel: boolean) => {
    const d = dragRef.current;
    if (!d) return;
    const t = now();
    const it = byId.get(d.id);
    fx.current.dropT = t;
    if (d.mode === "pointer") {
      const h = hist.current.get(d.id);
      const from = { x: d.px - d.gx, y: d.py - d.gy };
      const ids = cancel ? d.orig : orderRef.current;
      const target = slot(ids.indexOf(d.id));
      hist.current.set(d.id, reduced ? [{ t: -1e9, p: target }] : [{ t: -1e9, p: from }, { t, p: target }]);
      void h;
    }
    dragRef.current = null;
    setDrag(null);
    setOverPin(false);
    if (!cancel && d.overPin && pinnable && it) {
      fx.current.pinT = t;
      const rest = orderRef.current.filter((x) => x !== d.id);
      orderRef.current = rest;
      setOrder(rest);
      hist.current.delete(d.id);
      setPinned((p) => [...p, it]);
      const next = rest.map((id) => byId.get(id)!).filter(Boolean);
      setList(next);
      setSay(`Pinned ${it.title}.`);
      onPin && onPin(it);
      onReorder && onReorder(next);
    } else if (cancel) {
      orderRef.current = d.orig;
      setOrder(d.orig);
      setSay(`Cancelled. ${it?.title} returned to position ${d.startIndex + 1}.`);
    } else {
      const ids = orderRef.current;
      const pos = ids.indexOf(d.id);
      setSay(`Dropped ${it?.title} at position ${pos + 1} of ${ids.length}.`);
      if (ids.join() !== d.orig.join()) commit(ids);
      if (activeId === undefined) setActiveU(d.id);
      fx.current.ringT = t + (reduced ? 0 : 1.0);
    }
    kick(1.6);
  };

  const onCardPointerUp = (e: React.PointerEvent, id: string) => {
    const pd = pending.current;
    if (pd && pd.pid === e.pointerId) {
      clearTimeout(pd.timer); pending.current = null; fx.current.pressId = ""; kick(0.3);
      if (e.type === "pointerup") select(id);
      return;
    }
    const d = dragRef.current;
    if (d && d.mode === "pointer" && d.pid === e.pointerId) finish(e.type === "pointercancel");
  };

  // block page scroll on touch while a card is lifted, Escape cancels a pointer drag
  React.useEffect(() => {
    if (!drag || drag.mode !== "pointer") return;
    const el = rootRef.current;
    const tm = (e: TouchEvent) => { if (dragRef.current) e.preventDefault(); };
    const kd = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); finish(true); } };
    el && el.addEventListener("touchmove", tm, { passive: false });
    window.addEventListener("keydown", kd);
    return () => { el && el.removeEventListener("touchmove", tm); window.removeEventListener("keydown", kd); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag]);

  const onCardKey = (e: React.KeyboardEvent, id: string) => {
    if (e.target !== e.currentTarget) return;
    const d = dragRef.current;
    const o = orderRef.current;
    const title = byId.get(id)?.title;
    if (d && d.mode === "key" && d.id === id) {
      const cur = o.indexOf(id);
      let to = cur;
      if (e.key === "ArrowLeft") to = cur - 1;
      else if (e.key === "ArrowRight") to = cur + 1;
      else if (e.key === "ArrowUp") to = cur - cols;
      else if (e.key === "ArrowDown") {
        to = cur + cols;
        if (to > o.length - 1 && Math.floor(cur / cols) === Math.floor((o.length - 1) / cols) && pinnable) {
          e.preventDefault();
          d.overPin = !d.overPin; setOverPin(d.overPin);
          setSay(d.overPin ? `Over the pin zone. Press Space to pin ${title}.` : `Back in the grid.`);
          return;
        }
      }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); finish(false); return; }
      else if (e.key === "Escape") { e.preventDefault(); finish(true); return; }
      else if (e.key === "Tab") { finish(false); return; }
      else return;
      e.preventDefault();
      if (d.overPin && e.key === "ArrowUp") { d.overPin = false; setOverPin(false); setSay("Back in the grid."); return; }
      to = clamp(to, 0, o.length - 1);
      if (to !== cur) {
        const next = o.slice(); next.splice(cur, 1); next.splice(to, 0, id);
        orderRef.current = next; setOrder(next);
        setSay(`${title}, position ${to + 1} of ${o.length}.`);
      }
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      const nd: Drag = { id, mode: "key", pid: -1, gx: 0, gy: 0, px: 0, py: 0, t0: now(), orig: o.slice(), startIndex: o.indexOf(id), overPin: false, touch: false };
      fx.current.liftT = now();
      dragRef.current = nd; setDrag(nd);
      setSay(`Lifted ${title}, position ${nd.startIndex + 1} of ${o.length}. Arrow keys move it, Space drops, Escape cancels.`);
      kick();
    } else if (e.key === "Enter") { e.preventDefault(); select(id); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); close(id); }
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const cur = o.indexOf(id);
      const dlt = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" ? -cols : cols;
      const nid = o[clamp(cur + dlt, 0, o.length - 1)];
      cardEls.current.get(nid)?.focus();
    }
  };

  const idx = (id: string) => order.indexOf(id);
  const ghostItem = drag && drag.mode === "pointer" ? byId.get(drag.id) : null;
  const uid = React.useId().replace(/:/g, "");

  return (
    <div
      ref={rootRef}
      className={["lsta", className].filter(Boolean).join(" ")}
      data-lsta={uid}
      style={{ position: "relative", width: "100%", height: "100%", minHeight: 360, overflow: "hidden", background, color, fontFamily: font, WebkitTapHighlightColor: "transparent", userSelect: "none", ...style }}
    >
      <style>{`[data-lsta="${uid}"] .lsta-card:focus-visible{outline:none}[data-lsta="${uid}"] .lsta-card:focus-visible .lsta-focus{opacity:1 !important}[data-lsta="${uid}"] button{font:inherit}[data-lsta="${uid}"] button:focus-visible{outline:2px solid ${accent};outline-offset:2px;border-radius:10px}[data-lsta="${uid}"] .lsta-scroll::-webkit-scrollbar{display:none}`}</style>
      {/* grid */}
      <div ref={scrollRef} className="lsta-scroll" style={{ position: "absolute", inset: 0, overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none", touchAction: drag ? "none" : "pan-y" }}>
        <div role="list" aria-label={label} style={{ position: "relative", height: Math.max(contentH, H), width: "100%" }}>
          {list.map((it) => {
            const i = idx(it.id);
            if (i < 0) return null;
            const lifted = drag && drag.id === it.id;
            return (
              <div key={it.id} role="listitem" style={{ display: "contents" }}>
                <div
                  ref={(el) => { if (el) cardEls.current.set(it.id, el); else cardEls.current.delete(it.id); }}
                  className="lsta-card"
                  tabIndex={0}
                  role="button"
                  aria-roledescription="sortable tab"
                  aria-label={`${it.title}, position ${i + 1} of ${order.length}`}
                  aria-current={active === it.id ? "true" : undefined}
                  aria-pressed={lifted ? true : undefined}
                  onPointerDown={(e) => onCardPointerDown(e, it.id)}
                  onPointerMove={onCardPointerMove}
                  onPointerUp={(e) => onCardPointerUp(e, it.id)}
                  onPointerCancel={(e) => onCardPointerUp(e, it.id)}
                  onKeyDown={(e) => onCardKey(e, it.id)}
                  onBlur={() => { const d = dragRef.current; if (d && d.mode === "key" && d.id === it.id) finish(false); }}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, transformOrigin: "50% 50%", cursor: lifted ? "grabbing" : "grab", touchAction: drag ? "none" : "pan-y", willChange: "transform", outline: "none" }}
                >
                  <div ref={(el) => { if (el) ringEls.current.set(it.id, el); else ringEls.current.delete(it.id); }} aria-hidden="true" style={{ position: "absolute", inset: -5, borderRadius: 17, border: `3px solid ${accent}`, opacity: 0, pointerEvents: "none" }} />
                  <div className="lsta-focus" aria-hidden="true" style={{ position: "absolute", inset: -5, borderRadius: 17, boxShadow: `0 0 0 2px ${background}, 0 0 0 4px ${accent}`, opacity: 0, pointerEvents: "none" }} />
                  <Face item={it} header={header} page={page} color={color} closable onClose={() => close(it.id)} />
                  <div ref={(el) => { if (el) dimEls.current.set(it.id, el); else dimEls.current.delete(it.id); }} aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 12, background: "#000000", opacity: 0, pointerEvents: "none" }} />
                </div>
              </div>
            );
          })}
          <div ref={ghostRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, display: "none", pointerEvents: "none", zIndex: 0 }}>
            {(ghostItem || (tour && list[2])) ? (
              <>
                <div style={{ position: "absolute", inset: -5, borderRadius: 17, border: `3px solid ${accent}` }} />
                <Face item={(ghostItem || list[2])!} header={header} page={page} color={color} closable={false} />
                <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: "#000000", opacity: 0.3 }} />
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* top bar */}
      {showHeader ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: headH, background, zIndex: 5 }}>
          <button ref={searchRef} type="button" aria-label="Search tabs" style={{ position: "absolute", left: m - 6, top: 18, width: 36, height: 36, border: 0, background: "transparent", color, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.5" cy="9.5" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M14.6 14.6L20 20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </button>
          <div style={{ position: "absolute", left: "50%", top: 16.5, width: 180, height: 39, marginLeft: -90, borderRadius: 13, background: "#333135", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 2px" }}>
            <span aria-hidden="true" style={{ width: 57, display: "grid", placeItems: "center", color }}>
              <svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 9.5h12M7 9.5l1.6-6h4.8l1.6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="6.8" cy="15.3" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="15.2" cy="15.3" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M9.8 15h2.4" stroke="currentColor" strokeWidth="1.5" /></svg>
            </span>
            <span aria-label={`${n} open tabs`} style={{ width: 57, height: 35, borderRadius: 11, background: "#fffcff", display: "grid", placeItems: "center" }}>
              <span style={{ width: 21, height: 21, borderRadius: 5.5, border: "2px solid #111113", boxSizing: "border-box", display: "grid", placeItems: "center", fontSize: 11.5, fontWeight: 600, color: "#111113", lineHeight: 1 }}>{n}</span>
            </span>
            <span aria-hidden="true" style={{ width: 57, display: "grid", placeItems: "center", color }}>
              <svg width="24" height="22" viewBox="0 0 24 22"><path d="M3 15V5.5a1.5 1.5 0 0 1 1.5-1.5h13a1.5 1.5 0 0 1 1.5 1.5V7" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M1 17.5h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><rect x="15" y="8.5" width="7" height="11" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </span>
          </div>
        </div>
      ) : null}

      {/* pinned row */}
      {pinned.length ? (
        <div role="list" aria-label="Pinned tabs" style={{ position: "absolute", left: 0, right: 0, top: headH, height: pinH, background, zIndex: 5, display: "flex", gap: 8, padding: `2px ${m}px`, overflowX: "auto", scrollbarWidth: "none", boxSizing: "border-box" }}>
          {pinned.map((p) => (
            <div key={p.id} role="listitem" style={{ flex: "none", height: 32, display: "flex", alignItems: "center", gap: 6, padding: "0 4px 0 10px", borderRadius: 10, background: surface, color, fontSize: 12.5, maxWidth: 170 }}>
              <span aria-hidden="true" style={{ fontWeight: 800, fontSize: 11, letterSpacing: -0.5 }}>LS</span>
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.title}</span>
              <button type="button" aria-label={`Unpin ${p.title}`} onClick={() => unpin(p)} style={{ width: 26, height: 26, border: 0, background: "transparent", color, padding: 0, cursor: "pointer", display: "grid", placeItems: "center", flex: "none" }}>
                <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {/* pin zone */}
      <div ref={pinRef} aria-hidden={!drag} style={{ position: "absolute", left: 10, right: 10, bottom: (showToolbar ? 66 : 14), height: 82, borderRadius: 22, background: overPin ? "#2c2c2e" : surface, boxShadow: overPin ? `inset 0 0 0 2px ${accent}` : "none", display: "grid", placeItems: "center", zIndex: 4, opacity: 0, visibility: "hidden", pointerEvents: "none", transition: "background-color 160ms, box-shadow 160ms" }}>
        <span style={{ fontSize: 15, fontWeight: 600, color, letterSpacing: -0.2, padding: "0 12px", textAlign: "center" }}>{pinLabel}</span>
      </div>

      {/* toolbar */}
      {showToolbar ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: toolH, background, zIndex: 3 }}>
          <div ref={toolRef} style={{ position: "absolute", inset: 0 }}>
            <button type="button" onClick={onEdit} style={{ position: "absolute", left: m - 8, bottom: 22, height: 34, padding: "0 8px", border: 0, background: "transparent", color, fontSize: 17, cursor: "pointer" }}>{editLabel}</button>
            <button type="button" aria-label="New tab" onClick={onAdd} style={{ position: "absolute", left: "50%", bottom: 22, width: 32, height: 32, marginLeft: -16, borderRadius: 16, border: 0, background: "#3f8aed", color: "#ffffff", display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <button type="button" onClick={onDone} style={{ position: "absolute", right: m - 8, bottom: 22, height: 34, padding: "0 8px", border: 0, background: "transparent", color, fontSize: 17, fontWeight: 600, cursor: "pointer" }}>{doneLabel}</button>
          </div>
        </div>
      ) : null}

      <div aria-live="assertive" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>{say}</div>
    </div>
  );
}

export default TabArrange;
