"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

/* ─────────────────────────────────────────────────────────
 * RECORDS TABLE
 * An AI spreadsheet grid for CRM-style records. Columns are
 * properties: click a header to open its configuration popover
 * (type, tool, grounding, inputs, prompt) and press "Go
 * calculate" to watch the cells resolve row by row. The +
 * header adds a new AI property, the ⋯ header holds table
 * options. Sticky header, first column and footer; row numbers
 * swap to checkboxes on hover; columns are resizable by drag
 * or with the arrow keys; tags collapse into a +N chip when a
 * cell runs out of room.
 *
 * Props
 *   rows            records: name, tags, last interaction, strength, website
 *   columns         label + property config for the five built-in columns
 *   aiColumn        the property added from the + header, with a resolver
 *   strengthLabels  labels for the four connection-strength levels
 *   tagTones        colour per tag (Tailwind palette tone names)
 *   models          options of the Tool picker
 *   groundingHint   text of the grounding help bubble
 *   maxHeight       scroll height of the grid (default 438)
 *   onSelectionChange  called with selected row ids
 *
 * Themed with the shadcn variables (card, popover, muted, border,
 * foreground, primary, ring); tags and strength dots use Tailwind
 * palette tints with dark variants, so light and dark both work.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const STYLES = `
@keyframes rt-pop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes rt-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes rt-pulse{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
.rt-pop{animation:rt-pop 160ms cubic-bezier(0.23,1,0.32,1) both}
.rt-rise{animation:rt-rise 160ms cubic-bezier(0.23,1,0.32,1) both}
.rt-pulse{animation:rt-pulse 1.1s ease-in-out infinite}
.rt-glide{transition:top 220ms cubic-bezier(0.23,1,0.32,1),height 220ms cubic-bezier(0.23,1,0.32,1),opacity 150ms ease}
@media (prefers-reduced-motion:reduce){.rt-pop,.rt-rise,.rt-pulse{animation:none}.rt-glide{transition:opacity 150ms ease}}
`;

/* ---------- public types ---------- */

export type RecordStrength = "strong" | "weak" | "veryWeak" | "none";

export type RecordTagTone =
  | "amber" | "lime" | "yellow" | "violet" | "orange" | "cyan"
  | "red" | "fuchsia" | "emerald" | "pink" | "sky" | "zinc";

export type RecordRow = {
  id: string;
  name: string;
  tags: string[];
  /** display text, e.g. "9 days ago" */
  lastInteraction: string;
  /** sort key for last interaction: days since contact (omit for never) */
  daysSinceContact?: number;
  strength: RecordStrength;
  /** bare domain, e.g. "acme.com" */
  website?: string;
};

export type RecordPropertyType =
  | "Text" | "File" | "Collection" | "Single select" | "Multi select"
  | "URL" | "Reference" | "JSON" | "File splitter" | "Date";

export type RecordToolKind = "model" | "web" | "user";

/** the calculation prompt; `chip` renders as an @-mention between before/after */
export type RecordPrompt = { before: string; chip?: string; after?: string };

export type RecordProperty = {
  label: string;
  type: RecordPropertyType;
  tool: string;
  toolKind: RecordToolKind;
  /** labels of the columns this property reads from */
  inputs?: string[];
  prompt?: RecordPrompt;
};

export type RecordColumnKey = "name" | "tags" | "last" | "strength" | "link";

export type RecordsTableProps = {
  rows: RecordRow[];
  /** Label and property config for the five built-in columns. */
  columns: Record<RecordColumnKey, RecordProperty>;
  /** The AI property added from the + header; `resolve` fills each cell. */
  aiColumn: RecordProperty & { resolve: (row: RecordRow) => string };
  /** Labels for the four connection-strength levels. */
  strengthLabels: Record<RecordStrength, string>;
  /** Tag colours by tag name; unknown tags render neutral. */
  tagTones?: Record<string, RecordTagTone>;
  /** Options of the Tool picker. */
  models: string[];
  /** Copy of the grounding help bubble. */
  groundingHint?: string;
  /** Property types offered by the + menu and the Type picker. */
  propertyTypes?: RecordPropertyType[];
  /** Accessible name of the grid. */
  label?: string;
  /** Scroll height of the grid in px. */
  maxHeight?: number;
  /** Delay between rows while a calculation resolves, in ms. */
  stepMs?: number;
  onSelectionChange?: (ids: string[]) => void;
  className?: string;
};

/* ---------- static vocab ---------- */

type ColKey = RecordColumnKey | "ai";
type SortKey = "name" | "last" | "strength";

const DEFAULT_WIDTHS: Record<ColKey, number> = { name: 224, tags: 224, last: 150, strength: 176, link: 184, ai: 220 };
const COMPACT_WIDTHS: Record<ColKey, number> = { name: 200, tags: 180, last: 130, strength: 150, link: 150, ai: 200 };
const MIN_WIDTHS: Record<ColKey, number> = { name: 170, tags: 110, last: 110, strength: 120, link: 110, ai: 140 };
const ACTION_WIDTH = 80;

const STRENGTH_RANK: Record<RecordStrength, number> = { strong: 3, weak: 2, veryWeak: 1, none: 0 };
const STRENGTH_DOT: Record<RecordStrength, string> = {
  strong: "bg-emerald-500",
  weak: "bg-amber-500",
  veryWeak: "bg-red-500",
  none: "bg-muted-foreground/40",
};

const TAG_TONES: Record<RecordTagTone, string> = {
  amber: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/10 dark:bg-amber-400/15 dark:text-amber-300",
  lime: "border-lime-500/30 bg-lime-500/10 text-lime-700 dark:border-lime-400/10 dark:bg-lime-400/15 dark:text-lime-300",
  yellow: "border-yellow-500/30 bg-yellow-400/15 text-yellow-700 dark:border-yellow-400/10 dark:bg-yellow-400/15 dark:text-yellow-200",
  violet: "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/10 dark:bg-violet-400/15 dark:text-violet-300",
  orange: "border-orange-500/25 bg-orange-500/10 text-orange-700 dark:border-orange-400/10 dark:bg-orange-400/15 dark:text-orange-300",
  cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/10 dark:bg-cyan-400/15 dark:text-cyan-300",
  red: "border-red-500/25 bg-red-500/10 text-red-700 dark:border-red-400/10 dark:bg-red-400/15 dark:text-red-300",
  fuchsia: "border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-700 dark:border-fuchsia-400/10 dark:bg-fuchsia-400/15 dark:text-fuchsia-300",
  emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/10 dark:bg-emerald-400/15 dark:text-emerald-300",
  pink: "border-pink-500/25 bg-pink-500/10 text-pink-700 dark:border-pink-400/10 dark:bg-pink-400/15 dark:text-pink-300",
  sky: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/10 dark:bg-sky-400/15 dark:text-sky-300",
  zinc: "border-border bg-muted text-muted-foreground",
};

const DEFAULT_TYPES: RecordPropertyType[] = ["Text", "File", "Collection", "Single select", "Multi select", "URL", "Reference", "JSON", "File splitter"];

/* ---------- icons ---------- */

function Icon({ children, size = 14, strokeWidth = 1.8 }: { children: ReactNode; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const TYPE_GLYPHS: Record<RecordPropertyType, ReactNode> = {
  Text: <path d="M4 6h16M4 12h10M4 18h7" />,
  File: <g><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></g>,
  Collection: <g><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" /></g>,
  "Single select": <g><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.4 2.4 4.6-4.9" /></g>,
  "Multi select": <g><path d="M11 6h9M11 12h9M11 18h9" /><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17" /></g>,
  URL: <g><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1" /></g>,
  Reference: <path d="M7 17 17 7M9 7h8v8" />,
  JSON: <g><path d="M8 4c-2 0-2 2-2 3s.5 3-2 3c2.5 0 2 2 2 3s0 3 2 3" /><path d="M16 4c2 0 2 2 2 3s-.5 3 2 3c-2.5 0-2 2-2 3s0 3-2 3" /></g>,
  "File splitter": <g><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></g>,
  Date: <g><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M3 10h18" /></g>,
};

const SPARK = <path d="M12 3l1.7 5.1a2 2 0 0 0 1.2 1.2L20 11l-5.1 1.7a2 2 0 0 0-1.2 1.2L12 19l-1.7-5.1a2 2 0 0 0-1.2-1.2L4 11l5.1-1.7a2 2 0 0 0 1.2-1.2z" />;
const TOOL_GLYPHS: Record<Exclude<RecordToolKind, "model">, ReactNode> = {
  web: <g><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a13.5 13.5 0 0 1 3.5 9 13.5 13.5 0 0 1-3.5 9 13.5 13.5 0 0 1-3.5-9A13.5 13.5 0 0 1 12 3z" /></g>,
  user: <g><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></g>,
};

function ToolIcon({ kind, size = 14 }: { kind: RecordToolKind; size?: number }) {
  if (kind === "model") {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>{SPARK}</svg>;
  }
  return <Icon size={size}>{TOOL_GLYPHS[kind]}</Icon>;
}

const Chevron = () => <Icon size={12} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Icon>;
const Check = ({ size = 12 }: { size?: number }) => <Icon size={size} strokeWidth={2.4}><path d="m5 12 4 4L19 6" /></Icon>;

/* ---------- atoms ---------- */

/** A single hover layer that glides between interactive menu rows. */
function GlideMenu({ children, className = "", highlightClassName = "inset-x-0 rounded-[8px] bg-muted" }: { children: ReactNode; className?: string; highlightClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  const [visible, setVisible] = useState(false);

  const moveTo = (target: EventTarget | null) => {
    const container = ref.current;
    if (!(target instanceof Element) || !container) return;
    const row = target.closest("[data-menu-row]");
    if (!(row instanceof HTMLElement) || !container.contains(row)) return;
    const c = container.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    setBox({ top: r.top - c.top, height: r.height });
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      onMouseOver={(event) => moveTo(event.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(event) => moveTo(event.target)}
      onBlurCapture={(event) => {
        if (!ref.current?.contains(event.relatedTarget as Node | null)) setVisible(false);
      }}
      className={`relative ${className}`}
    >
      <span
        aria-hidden
        className={`rt-glide pointer-events-none absolute ${highlightClassName}`}
        style={{ top: box?.top ?? 0, height: box?.height ?? 0, opacity: box && visible ? 1 : 0 }}
      />
      {children}
    </div>
  );
}

function Checkbox({ checked, mixed = false, onChange, label }: { checked: boolean; mixed?: boolean; onChange: () => void; label: string }) {
  const on = checked || mixed;
  return (
    <label className="relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center" title={label} onClick={(event) => event.stopPropagation()}>
      <input
        ref={(el) => {
          if (el) el.indeterminate = mixed;
        }}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="peer absolute size-px opacity-0"
      />
      <span
        className={`inline-flex size-[17px] items-center justify-center rounded-[5px] border transition-[background-color,border-color,transform] duration-150 active:scale-95 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-background ${
          on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/20 bg-background hover:border-foreground/35"
        }`}
      >
        {mixed ? <span className="h-[1.5px] w-2 rounded-full bg-current" /> : checked ? <Check size={11} /> : null}
      </span>
    </label>
  );
}

function Tag({ name, tone }: { name: string; tone: RecordTagTone }) {
  return (
    <span className={`inline-flex h-[22px] max-w-[112px] shrink-0 items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-[7px] border px-[7px] text-[13.5px] font-medium ${TAG_TONES[tone]}`}>
      {name}
    </span>
  );
}

const MORE_CHIP = "inline-flex h-[22px] shrink-0 items-center rounded-[6px] border border-border bg-muted/60 px-1.5 text-[12.5px] font-medium tabular-nums text-muted-foreground";

/* shows as many tags as fit, then a +N chip */
function TagList({ tags, tones }: { tags: string[]; tones: Record<string, RecordTagTone> }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(tags.length);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const update = () => {
      const available = container.clientWidth;
      const widths = Array.from(measure.querySelectorAll<HTMLElement>("[data-tag-measure]"), (el) => el.offsetWidth);
      const moreWidth = measure.querySelector<HTMLElement>("[data-more-measure]")?.offsetWidth ?? 0;
      let used = 0;
      let count = 0;
      for (let i = 0; i < widths.length; i += 1) {
        const next = used + (count > 0 ? 4 : 0) + widths[i];
        const hiddenAfter = tags.length - (i + 1);
        if (next + (hiddenAfter > 0 ? 4 + moreWidth : 0) > available) break;
        used = next;
        count += 1;
      }
      setVisibleCount(count);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [tags]);

  const hidden = tags.length - visibleCount;
  return (
    <div ref={containerRef} className="relative flex w-full min-w-0 items-center gap-1 overflow-hidden" title={tags.join(", ")}>
      <div ref={measureRef} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex w-max gap-1">
        {tags.map((tag) => <span key={tag} data-tag-measure className="inline-flex"><Tag name={tag} tone={tones[tag] ?? "zinc"} /></span>)}
        <span data-more-measure className={MORE_CHIP}>+{tags.length}</span>
      </div>
      {tags.slice(0, visibleCount).map((tag) => <Tag key={tag} name={tag} tone={tones[tag] ?? "zinc"} />)}
      {hidden > 0 && <span className={MORE_CHIP}>+{hidden}</span>}
      <span className="sr-only">{tags.join(", ")}</span>
    </div>
  );
}

function CalcCell() {
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">Calculating…</span>
      <span aria-hidden className="rt-pulse size-2 shrink-0 rounded-full bg-primary" />
    </span>
  );
}

function MiniSwitch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-[18px] w-[30px] shrink-0 rounded-full outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover ${on ? "bg-primary" : "bg-foreground/15"}`}
    >
      <span
        className="absolute left-0.5 top-0.5 size-3.5 rounded-full bg-background shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform duration-150"
        style={{ transform: on ? "translateX(12px)" : "translateX(0)", transitionTimingFunction: "cubic-bezier(0.23,1,0.32,1)" }}
      />
    </button>
  );
}

function ConfigRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative flex h-8 items-center justify-between">
      <span className="text-[14.5px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

const POPOVER = "rounded-[14px] border border-border bg-popover text-popover-foreground shadow-[0_4px_12px_rgba(0,0,0,0.06),0_12px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.5)]";
const SUBMENU = "absolute top-0 z-30 rounded-[12px] border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08),0_12px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.5)]";
const MENU_ROW = "relative z-10 flex w-full items-center gap-2 rounded-[8px] px-2 text-left text-[14.5px] text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40";
const PICK_BUTTON = "flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-[14.5px] font-medium text-foreground outline-none transition-colors duration-100 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
const CHIP = "rounded-[5px] bg-foreground/[0.07] px-1.5 py-0.5 text-[13.5px] font-medium text-foreground ring-1 ring-inset ring-foreground/10";

function Picker({ title, flip, width, children }: { title: string; flip: boolean; width: number; children: ReactNode }) {
  return (
    <div
      role="menu"
      aria-label={title}
      className={`rt-pop ${SUBMENU} ${flip ? "right-full mr-3" : "left-full ml-5"}`}
      style={{ width, transformOrigin: flip ? "top right" : "top left" }}
    >
      <div className="px-2 pb-1 pt-0.5 text-[13px] font-medium text-muted-foreground">{title}</div>
      <GlideMenu className="flex flex-col gap-px">{children}</GlideMenu>
    </div>
  );
}

/* ---------- table cell helpers ---------- */

const LINE = "border-border/70";
const CELL = `h-9 border-b border-r ${LINE} px-2 text-[14.5px] font-medium whitespace-nowrap overflow-hidden last:border-r-0`;
const STICKY_X = "sticky left-0 z-[2] bg-card shadow-[6px_0_8px_-8px_rgba(0,0,0,0.18)] dark:shadow-[6px_0_8px_-8px_rgba(0,0,0,0.7)]";

/** absolutely-positioned tint layer so sticky (opaque) cells can still show hover/selection */
function Tint({ className }: { className: string }) {
  return <span aria-hidden className={`pointer-events-none absolute inset-0 transition-colors duration-100 ${className}`} />;
}

/* ---------- component ---------- */

export default function RecordsTable({
  rows,
  columns,
  aiColumn,
  strengthLabels,
  tagTones = {},
  models,
  groundingHint = "Grounding lets the model verify generated values against connected sources.",
  propertyTypes = DEFAULT_TYPES,
  label = "Records",
  maxHeight = 438,
  stepMs = 110,
  onSelectionChange,
  className = "",
}: RecordsTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [widths, setWidths] = useState(DEFAULT_WIDTHS);
  const [locked, setLocked] = useState(false);
  const [resizing, setResizing] = useState<ColKey | null>(null);
  const initialWidthsRef = useRef<Record<ColKey, number> | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  /* property popover */
  const [prop, setProp] = useState<{ col: ColKey; x: number; y: number; flip: boolean } | null>(null);
  const [grounding, setGrounding] = useState<Record<string, boolean>>({});
  const [helpOpen, setHelpOpen] = useState(false);
  const [configMenu, setConfigMenu] = useState<"type" | "tool" | "inputs" | null>(null);
  const [overrides, setOverrides] = useState<Partial<Record<ColKey, Partial<RecordProperty>>>>({});
  const [inputSel, setInputSel] = useState<Partial<Record<ColKey, string[]>>>({});
  const [pinned, setPinned] = useState<Set<ColKey>>(new Set());
  const [moreOpen, setMoreOpen] = useState(false);
  const [advanced, setAdvanced] = useState({ required: false, allowEmpty: true, confidence: false });
  /* header menus */
  const [addOpen, setAddOpen] = useState<{ x: number; y: number } | null>(null);
  const [tableMenu, setTableMenu] = useState<{ x: number; y: number } | null>(null);
  /* the added AI column */
  const [aiAdded, setAiAdded] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  const [pendingOpenAi, setPendingOpenAi] = useState(false);
  const aiThRef = useRef<HTMLTableCellElement>(null);
  const ignoreScrollRef = useRef(false);
  /* a running calculation resolves rows one by one */
  const [calc, setCalc] = useState<{ col: ColKey; resolved: number } | null>(null);

  const config = (col: ColKey): RecordProperty => ({ ...(col === "ai" ? aiColumn : columns[col]), ...overrides[col] });

  /* let the table fill its space once, then lock those widths so a
   * resize only changes the dragged column and the total width */
  useLayoutEffect(() => {
    if (locked || !tableRef.current) return;
    const ths = Array.from(tableRef.current.querySelectorAll<HTMLTableCellElement>("thead th"));
    if (ths.length < 6) return;
    const w = (i: number) => ths[i].getBoundingClientRect().width;
    const measured = { name: w(0), tags: w(1), last: w(2), strength: w(3), link: w(4), ai: DEFAULT_WIDTHS.ai };
    initialWidthsRef.current = measured;
    setWidths(measured);
    setLocked(true);
  }, [locked]);

  const visibleRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      const v =
        sort.key === "name"
          ? a.name.localeCompare(b.name)
          : sort.key === "last"
            ? (a.daysSinceContact ?? Number.POSITIVE_INFINITY) - (b.daysSinceContact ?? Number.POSITIVE_INFINITY)
            : STRENGTH_RANK[b.strength] - STRENGTH_RANK[a.strength];
      return (Number.isNaN(v) ? 0 : v) * sort.dir;
    });
  }, [rows, sort]);

  useEffect(() => {
    onSelectionChange?.(Array.from(selected));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  /* stagger: one row resolves every beat */
  useEffect(() => {
    if (!calc) return;
    if (calc.resolved > visibleRows.length) {
      if (calc.col === "ai") setAiDone(true);
      setCalc(null);
      return;
    }
    const t = setTimeout(() => setCalc((c) => (c ? { ...c, resolved: c.resolved + 1 } : c)), stepMs);
    return () => clearTimeout(t);
  }, [calc, visibleRows.length, stepMs]);

  const anchor = (el: Element, width = 320) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.left, window.innerWidth - width - 12));
    return { x, y: rect.bottom + 6, flip: x + width + 250 > window.innerWidth };
  };

  /* after adding the AI column, scroll it into view and open its config */
  useEffect(() => {
    if (!pendingOpenAi || !aiThRef.current) return;
    const scroller = scrollRef.current;
    if (scroller) {
      ignoreScrollRef.current = true;
      scroller.scrollLeft = scroller.scrollWidth;
    }
    setProp({ col: "ai", ...anchor(aiThRef.current) });
    setPendingOpenAi(false);
  }, [pendingOpenAi, aiAdded]);

  const closeAll = () => {
    setProp(null);
    setConfigMenu(null);
    setHelpOpen(false);
    setMoreOpen(false);
    setAddOpen(null);
    setTableMenu(null);
  };

  /* outside click or Escape closes popovers */
  useEffect(() => {
    if (!prop && !addOpen && !tableMenu) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-rt-pop]")) closeAll();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (configMenu || helpOpen) {
        setConfigMenu(null);
        setHelpOpen(false);
      } else closeAll();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [prop, addOpen, tableMenu, configMenu, helpOpen]);

  const openProp = (col: ColKey) => (event: ReactMouseEvent) => {
    const th = (event.currentTarget as Element).closest("th");
    if (!th) return;
    setAddOpen(null);
    setTableMenu(null);
    setConfigMenu(null);
    setHelpOpen(false);
    setMoreOpen(false);
    setProp((current) => (current?.col === col ? null : { col, ...anchor(th) }));
  };

  const isCalc = (col: ColKey, index: number) => !!calc && calc.col === col && index >= calc.resolved;

  const allSelected = visibleRows.length > 0 && visibleRows.every((r) => selected.has(r.id));
  const someSelected = !allSelected && visibleRows.some((r) => selected.has(r.id));

  const toggleSort = (key: SortKey) => setSort((c) => (c.key === key ? { key, dir: (c.dir * -1) as 1 | -1 } : { key, dir: 1 }));

  const startResize = (key: ColKey) => (event: ReactPointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    closeAll();
    const startX = event.clientX;
    const startWidth = widths[key];
    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    setResizing(key);
    const move = (e: PointerEvent) => setWidths((c) => ({ ...c, [key]: Math.max(MIN_WIDTHS[key], startWidth + e.clientX - startX) }));
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      setResizing(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  const resizeByKey = (key: ColKey) => (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    const step = event.shiftKey ? 48 : 16;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? step : -step;
    setWidths((c) => ({ ...c, [key]: Math.max(MIN_WIDTHS[key], c[key] + delta) }));
  };

  const toggleRow = (id: string) =>
    setSelected((c) => {
      const next = new Set(c);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelected((c) => {
      const next = new Set(c);
      if (allSelected) visibleRows.forEach((r) => next.delete(r.id));
      else visibleRows.forEach((r) => next.add(r.id));
      return next;
    });

  const meta = prop ? config(prop.col) : null;
  const selectedInputs = prop && meta ? inputSel[prop.col] ?? meta.inputs ?? [] : [];
  const inputOptions = (["name", "tags", "last", "strength", "link"] as RecordColumnKey[]).map((k) => columns[k].label);
  const tableWidth = widths.name + widths.tags + widths.last + widths.strength + widths.link + (aiAdded ? widths.ai : 0) + ACTION_WIDTH;
  const avgStrength = rows.length ? Math.round((rows.reduce((s, r) => s + STRENGTH_RANK[r.strength], 0) / rows.length / 3) * 100) : 0;
  const avgDot = avgStrength >= 66 ? "bg-emerald-500" : avgStrength >= 33 ? "bg-amber-500" : "bg-red-500";

  /* header cell for a regular column */
  /* label padding that leaves room for the (absolutely placed) sort button */
  const sortPad = (sortKey?: SortKey) => (!sortKey ? "pr-3" : sort.key === sortKey ? "pr-9" : "pr-3 group-hover/th:pr-9 group-focus-within/th:pr-9");

  const sortButton = (sortKey: SortKey, l: string) => {
    const sorted = sort.key === sortKey;
    return (
            <button
              type="button"
              aria-label={`Sort by ${l}`}
              onClick={() => toggleSort(sortKey)}
              className={`absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[6px] text-muted-foreground outline-none transition-[opacity,background-color,color] duration-150 hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring ${sorted ? "opacity-100" : "opacity-0 group-hover/th:opacity-100"}`}
            >
              <span className="inline-flex transition-transform duration-200" style={{ transform: sorted && sort.dir === -1 ? "rotate(180deg)" : undefined }}>
                <Icon size={12}><path d="M12 5v14M5 12l7 7 7-7" /></Icon>
              </span>
            </button>
    );
  };

  const header = (col: Exclude<ColKey, "name">, sortKey?: SortKey) => {
    const c = config(col);
    const sel = prop?.col === col;
    const sorted = sortKey && sort.key === sortKey;
    return (
      <th
        ref={col === "ai" ? aiThRef : undefined}
        aria-sort={sorted ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
        className={`group/th sticky top-0 z-[5] h-9 border-b border-r ${LINE} bg-card p-0 text-left align-middle text-[14px] font-medium last:border-r-0`}
      >
        <Tint className={sel ? "bg-primary/[0.06]" : "group-hover/th:bg-muted/60"} />
        {sel && <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-primary" />}
        <div className="relative flex h-9 items-center">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={sel}
            onClick={openProp(col)}
            className={`flex h-full min-w-0 flex-1 items-center gap-2 pl-3 ${sortPad(sortKey)} text-left outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${sel ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <span className={`inline-flex shrink-0 ${sel ? "text-foreground" : "text-muted-foreground/70"}`}>
              <Icon size={15}>{TYPE_GLYPHS[c.type] ?? TYPE_GLYPHS.Text}</Icon>
            </span>
            <span className="truncate">{c.label}</span>
          </button>
          {sortKey && sortButton(sortKey, c.label)}
        </div>
        {resizeHandle(col, c.label)}
      </th>
    );
  };

  const resizeHandle = (col: ColKey, l: string) => (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${l} column`}
      aria-valuenow={Math.round(widths[col])}
      aria-valuemin={MIN_WIDTHS[col]}
      tabIndex={0}
      onPointerDown={startResize(col)}
      onKeyDown={resizeByKey(col)}
      className="group/rs absolute -right-1.5 top-0 z-[12] h-full w-3 cursor-col-resize touch-none focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
    >
      <span
        className={`absolute bottom-[7px] left-[5px] top-[7px] w-[2px] rounded-full bg-primary transition-[opacity,transform] duration-150 group-hover/rs:scale-y-100 group-hover/rs:opacity-100 group-focus-visible/rs:scale-y-100 group-focus-visible/rs:opacity-100 ${
          resizing === col ? "scale-y-100 opacity-100" : "scale-y-[0.65] opacity-0"
        }`}
      />
    </span>
  );

  const nameSel = prop?.col === "name";

  return (
    <div className={`w-full min-w-0 overflow-hidden rounded-[12px] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)] ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label={`${label} table. Scroll to view all columns and records.`}
        className="overflow-auto overscroll-none outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        style={{ maxHeight }}
        onScroll={() => {
          if (ignoreScrollRef.current) {
            ignoreScrollRef.current = false;
            return;
          }
          if (prop || addOpen || tableMenu) closeAll();
        }}
      >
        <table
          ref={tableRef}
          aria-label={label}
          className="table-fixed border-separate border-spacing-0 text-left text-foreground"
          style={{ width: locked ? tableWidth : "100%", minWidth: tableWidth }}
        >
          <colgroup>
            <col style={{ width: widths.name }} />
            <col style={{ width: widths.tags }} />
            <col style={{ width: widths.last }} />
            <col style={{ width: widths.strength }} />
            <col style={{ width: widths.link }} />
            {aiAdded && <col style={{ width: widths.ai }} />}
            <col style={{ width: ACTION_WIDTH }} />
          </colgroup>

          <thead>
            <tr>
              <th aria-sort={sort.key === "name" ? (sort.dir === 1 ? "ascending" : "descending") : undefined} className={`group/th ${STICKY_X} top-0 z-[7] h-9 border-b border-r ${LINE} p-0 text-left align-middle text-[14px] font-medium`}>
                <Tint className={nameSel ? "bg-primary/[0.06]" : "group-hover/th:bg-muted/60"} />
                {nameSel && <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-primary" />}
                <div className="relative flex h-9 items-center gap-1 pl-1.5">
                  <Checkbox checked={allSelected} mixed={someSelected} onChange={toggleAll} label="Select all rows" />
                  <span className="w-5 shrink-0" aria-hidden />
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={nameSel}
                    onClick={openProp("name")}
                    className={`ml-1 flex h-full min-w-0 flex-1 items-center ${sortPad("name")} text-left outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${nameSel ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <span className="truncate">{config("name").label}</span>
                  </button>
                  {sortButton("name", config("name").label)}
                </div>
                {resizeHandle("name", config("name").label)}
              </th>
              {header("tags")}
              {header("last", "last")}
              {header("strength", "strength")}
              {header("link")}
              {aiAdded && header("ai")}
              <th className={`sticky top-0 z-[5] h-9 border-b ${LINE} bg-card p-0`}>
                <div className="flex h-9 items-center gap-0.5 px-1.5">
                  <button
                    type="button"
                    aria-label="New property"
                    aria-expanded={!!addOpen}
                    data-rt-pop
                    onClick={(event) => {
                      setProp(null);
                      setTableMenu(null);
                      const rect = event.currentTarget.getBoundingClientRect();
                      setAddOpen((c) => (c ? null : { x: Math.max(8, Math.min(rect.left, window.innerWidth - 272)), y: rect.bottom + 6 }));
                    }}
                    className="flex size-7 items-center justify-center rounded-[7px] text-muted-foreground outline-none transition-colors duration-100 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon size={15} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Icon>
                  </button>
                  <button
                    type="button"
                    aria-label="Table options"
                    aria-expanded={!!tableMenu}
                    data-rt-pop
                    onClick={(event) => {
                      setProp(null);
                      setAddOpen(null);
                      const rect = event.currentTarget.getBoundingClientRect();
                      setTableMenu((c) => (c ? null : { x: Math.max(8, Math.min(rect.right - 220, window.innerWidth - 228)), y: rect.bottom + 6 }));
                    }}
                    className="flex size-7 items-center justify-center rounded-[7px] text-muted-foreground outline-none transition-colors duration-100 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>
                  </button>
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="[&>tr:last-child>td]:border-b-0">
            {visibleRows.map((row, index) => {
              const isSel = selected.has(row.id);
              const tint = (col: ColKey) =>
                isSel
                  ? "bg-primary/[0.07]"
                  : prop?.col === col
                    ? "bg-primary/[0.035] group-hover/row:bg-primary/[0.07]"
                    : "group-hover/row:bg-muted/60";
              return (
                <tr key={row.id} className="group/row">
                  <td className={`${CELL} ${STICKY_X} pl-1.5`}>
                    <Tint className={tint("name")} />
                    <div className="relative flex items-center gap-1">
                      <span className="relative inline-flex size-6 shrink-0 items-center justify-center">
                        <span
                          aria-hidden
                          className={`absolute inset-0 flex items-center justify-center text-[13px] font-normal tabular-nums text-muted-foreground transition-opacity duration-100 group-hover/row:opacity-0 group-focus-within/row:opacity-0 ${isSel ? "opacity-0" : ""}`}
                        >
                          {index + 1}
                        </span>
                        <span className={`transition-opacity duration-100 group-hover/row:opacity-100 group-focus-within/row:opacity-100 ${isSel ? "opacity-100" : "opacity-0"}`}>
                          <Checkbox checked={isSel} onChange={() => toggleRow(row.id)} label={`Select ${row.name}`} />
                        </span>
                      </span>
                      <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-muted text-[10px] font-semibold text-muted-foreground ring-1 ring-inset ring-border">
                        {row.name.slice(0, 1).toUpperCase()}
                      </span>
                      {isCalc("name", index) ? (
                        <span className="ml-1 min-w-0 flex-1"><CalcCell /></span>
                      ) : row.website ? (
                        <a
                          href={`https://${row.website}`}
                          target="_blank"
                          rel="noreferrer"
                          title={row.name}
                          className="ml-1 min-w-0 truncate rounded-[3px] text-foreground underline-offset-[3px] outline-none hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {row.name}
                        </a>
                      ) : (
                        <span title={row.name} className="ml-1 min-w-0 truncate">{row.name}</span>
                      )}
                    </div>
                  </td>
                  <td className={`${CELL} relative`}>
                    <Tint className={tint("tags")} />
                    <div className="relative">{isCalc("tags", index) ? <CalcCell /> : <TagList tags={row.tags} tones={tagTones} />}</div>
                  </td>
                  <td className={`${CELL} relative`}>
                    <Tint className={tint("last")} />
                    <div className={`relative truncate ${row.daysSinceContact === undefined ? "text-muted-foreground" : "text-foreground/90"}`}>
                      {isCalc("last", index) ? <CalcCell /> : row.lastInteraction}
                    </div>
                  </td>
                  <td className={`${CELL} relative`}>
                    <Tint className={tint("strength")} />
                    <div className="relative">
                      {isCalc("strength", index) ? (
                        <CalcCell />
                      ) : (
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <span aria-hidden className={`size-2 shrink-0 rounded-full ${STRENGTH_DOT[row.strength]}`} />
                          <span className="truncate">{strengthLabels[row.strength]}</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={`${CELL} relative`}>
                    <Tint className={tint("link")} />
                    <div className="relative">
                      {isCalc("link", index) ? (
                        <CalcCell />
                      ) : row.website ? (
                        <a
                          href={`https://${row.website}`}
                          title={row.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-full items-center gap-1 rounded-[3px] text-foreground/80 underline decoration-foreground/25 underline-offset-[3px] outline-none transition-colors duration-100 hover:text-foreground hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="min-w-0 truncate">{row.website}</span>
                          <span className="shrink-0"><Icon size={12}><path d="M14 5h5v5M19 5l-8 8" /></Icon></span>
                        </a>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                  </td>
                  {aiAdded && (
                    <td className={`${CELL} relative`}>
                      <Tint className={tint("ai")} />
                      <div className="relative truncate">
                        {calc?.col === "ai" ? (
                          index < calc.resolved ? <span className="rt-rise inline-block">{aiColumn.resolve(row)}</span> : <CalcCell />
                        ) : aiDone ? (
                          aiColumn.resolve(row)
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </div>
                    </td>
                  )}
                  <td className={`${CELL} relative`}>
                    <Tint className={isSel ? "bg-primary/[0.07]" : "group-hover/row:bg-muted/60"} />
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr>
              {(() => {
                const F = `sticky bottom-0 z-[4] h-9 border-r border-t ${LINE} bg-card px-2 text-[14.5px] font-medium text-muted-foreground last:border-r-0`;
                const tint = <Tint className="bg-muted/50" />;
                return (
                  <>
                    <td className={`${F} left-0 z-[6] pl-3`}>
                      {tint}
                      <span className="relative"><span className="mr-1 tabular-nums text-foreground">{rows.length}</span>count</span>
                    </td>
                    <td className={F}>
                      {tint}
                      <button type="button" className="relative inline-flex h-9 items-center gap-1.5 rounded-[4px] outline-none transition-[color,transform] duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]">
                        <Icon size={14}><path d="M12 5v14M5 12h14" /></Icon>Add calculation
                      </button>
                    </td>
                    <td className={F}>{tint}<span className="relative">—</span></td>
                    <td className={F}>
                      {tint}
                      <span className="relative inline-flex items-center gap-2">
                        <span aria-hidden className={`size-2 rounded-full ${avgDot}`} />
                        <span><span className="tabular-nums text-foreground">{avgStrength}%</span> average</span>
                      </span>
                    </td>
                    <td className={F}>{tint}<span className="relative"><span className="tabular-nums text-foreground">{rows.filter((r) => r.website).length}</span> links</span></td>
                    {aiAdded && <td className={F}>{tint}<span className="relative">{aiDone ? <><span className="tabular-nums text-foreground">{rows.length}</span> filled</> : "—"}</span></td>}
                    <td className={F}>{tint}</td>
                  </>
                );
              })()}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── property configuration popover ── */}
      {prop && meta && (
        <div
          data-rt-pop
          role="dialog"
          aria-label={`${meta.label} property`}
          className={`rt-pop fixed z-50 w-[416px] px-3 pb-1.5 pt-3 ${POPOVER}`}
          style={{ top: prop.y, left: prop.x, transformOrigin: "top left" } as CSSProperties}
        >
          <div className="pb-2 text-[15px] font-semibold text-foreground">{meta.label}</div>

          <ConfigRow label="Type">
            <button type="button" aria-haspopup="menu" aria-expanded={configMenu === "type"} onClick={() => setConfigMenu((c) => (c === "type" ? null : "type"))} className={PICK_BUTTON}>
              <span className="text-muted-foreground"><Icon size={14}>{TYPE_GLYPHS[meta.type] ?? TYPE_GLYPHS.Text}</Icon></span>
              {meta.type}
              <span className="text-muted-foreground"><Chevron /></span>
            </button>
            {configMenu === "type" && (
              <Picker title="Property type" flip={prop.flip} width={210}>
                {propertyTypes.map((type) => (
                  <button
                    key={type}
                    data-menu-row
                    type="button"
                    role="menuitemradio"
                    aria-checked={meta.type === type}
                    onClick={() => {
                      setOverrides((c) => ({ ...c, [prop.col]: { ...c[prop.col], type } }));
                      setConfigMenu(null);
                    }}
                    className={`${MENU_ROW} h-8 font-medium`}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground"><Icon size={15}>{TYPE_GLYPHS[type]}</Icon></span>
                    <span className="min-w-0 flex-1 truncate">{type}</span>
                    <span className={meta.type === type ? "text-foreground" : "invisible"}><Check size={14} /></span>
                  </button>
                ))}
              </Picker>
            )}
          </ConfigRow>

          <ConfigRow label="Tool">
            <button type="button" aria-haspopup="menu" aria-expanded={configMenu === "tool"} onClick={() => setConfigMenu((c) => (c === "tool" ? null : "tool"))} className={PICK_BUTTON}>
              <span className={meta.toolKind === "model" ? "text-violet-500 dark:text-violet-400" : "text-muted-foreground"}><ToolIcon kind={meta.toolKind} /></span>
              {meta.tool}
              <span className="text-muted-foreground"><Chevron /></span>
            </button>
            {configMenu === "tool" && (
              <Picker title="Model" flip={prop.flip} width={210}>
                {models.map((model) => (
                  <button
                    key={model}
                    data-menu-row
                    type="button"
                    role="menuitemradio"
                    aria-checked={meta.tool === model}
                    onClick={() => {
                      setOverrides((c) => ({ ...c, [prop.col]: { ...c[prop.col], tool: model, toolKind: "model" } }));
                      setConfigMenu(null);
                    }}
                    className={`${MENU_ROW} h-8 font-medium`}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-violet-500 dark:text-violet-400"><ToolIcon kind="model" /></span>
                    <span className="min-w-0 flex-1 truncate">{model}</span>
                    <span className={meta.tool === model ? "text-foreground" : "invisible"}><Check size={14} /></span>
                  </button>
                ))}
              </Picker>
            )}
          </ConfigRow>

          <ConfigRow label="Grounding">
            <span className="flex items-center gap-2">
              <MiniSwitch label="Grounding" on={!!grounding[prop.col]} onToggle={() => setGrounding((c) => ({ ...c, [prop.col]: !c[prop.col] }))} />
              <button
                type="button"
                aria-label="About grounding"
                aria-expanded={helpOpen}
                onClick={() => setHelpOpen((o) => !o)}
                className="flex size-6 items-center justify-center rounded-[6px] text-muted-foreground outline-none transition-colors duration-100 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon size={13}><g><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v4h1" /></g></Icon>
              </button>
            </span>
            {helpOpen && (
              <div role="status" className="rt-pop absolute right-0 top-[30px] z-30 w-[300px] rounded-[10px] bg-foreground px-3 py-2.5 text-[13.5px] leading-relaxed text-background shadow-lg" style={{ transformOrigin: "top right" }}>
                {groundingHint}
              </div>
            )}
          </ConfigRow>

          <ConfigRow label="Inputs">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={configMenu === "inputs"}
              onClick={() => setConfigMenu((c) => (c === "inputs" ? null : "inputs"))}
              className={`${PICK_BUTTON} max-w-[288px] font-normal text-muted-foreground hover:text-foreground`}
            >
              {selectedInputs.length ? (
                <span className="flex min-w-0 items-center gap-1">
                  {selectedInputs.slice(0, 2).map((input) => (
                    <span key={input} className={`max-w-[92px] truncate ${CHIP}`}>{input}</span>
                  ))}
                  {selectedInputs.length > 2 && <span className="text-[12.5px] font-medium text-muted-foreground">+{selectedInputs.length - 2}</span>}
                </span>
              ) : (
                <span>Select inputs</span>
              )}
              <span className="shrink-0 text-muted-foreground"><Chevron /></span>
            </button>
            {configMenu === "inputs" && (
              <Picker title="Use values from" flip={prop.flip} width={220}>
                {inputOptions
                  .filter((input) => input !== meta.label)
                  .map((input) => {
                    const checked = selectedInputs.includes(input);
                    return (
                      <button
                        key={input}
                        data-menu-row
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={checked}
                        onClick={() =>
                          setInputSel((c) => {
                            const existing = c[prop.col] ?? meta.inputs ?? [];
                            const next = existing.includes(input) ? existing.filter((i) => i !== input) : [...existing, input];
                            return { ...c, [prop.col]: next };
                          })
                        }
                        className={`${MENU_ROW} h-8 font-medium`}
                      >
                        <span className={`flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-100 ${checked ? "border-primary bg-primary text-primary-foreground" : "border-foreground/20 text-transparent"}`}>
                          <Check size={11} />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{input}</span>
                      </button>
                    );
                  })}
              </Picker>
            )}
          </ConfigRow>

          {/* prompt with an inline @-mention chip */}
          <div
            key={prop.col}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={`${meta.label} calculation prompt`}
            aria-multiline="true"
            spellCheck
            className="mt-2 min-h-[88px] cursor-text rounded-[10px] border border-border bg-muted/40 p-3 text-[14.5px] leading-relaxed text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40 transition-[box-shadow,border-color] duration-150 focus:border-ring focus:ring-2 focus:ring-ring/30"
          >
            {meta.prompt ? (
              <span>
                {meta.prompt.before}
                {meta.prompt.chip && <span contentEditable={false} className={CHIP}>{meta.prompt.chip}</span>}
                {meta.prompt.after}
              </span>
            ) : (
              <span className="text-muted-foreground">Set a prompt (press @ to mention an input)</span>
            )}
          </div>

          <button
            type="button"
            disabled={!!calc}
            onClick={() => {
              setCalc({ col: prop.col, resolved: 0 });
              closeAll();
            }}
            className="mt-2.5 flex h-9 w-full items-center justify-center gap-2 rounded-[9px] bg-primary text-[14px] font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] outline-none transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover active:scale-[0.98] disabled:opacity-50"
          >
            <Icon size={14} strokeWidth={1.9}><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /></Icon>
            Go calculate
          </button>

          <GlideMenu className="mt-3 flex flex-col gap-0.5 border-t border-border pt-2" highlightClassName="-inset-x-1.5 rounded-[8px] bg-muted">
            <button
              data-menu-row
              type="button"
              aria-pressed={pinned.has(prop.col)}
              onClick={() =>
                setPinned((c) => {
                  const next = new Set(c);
                  if (next.has(prop.col)) next.delete(prop.col);
                  else next.add(prop.col);
                  return next;
                })
              }
              className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-[8px] px-1.5 text-left text-[14.5px] leading-none text-foreground outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              <span className={pinned.has(prop.col) ? "text-foreground" : "text-muted-foreground"}>
                <Icon size={15}><path d="M12 17v5M8 3h8l-1 7 3 3H6l3-3-1-7z" /></Icon>
              </span>
              {pinned.has(prop.col) ? "Unpin" : "Pin"}
            </button>
            <button
              data-menu-row
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((o) => !o)}
              className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-[8px] px-1.5 text-left text-[14.5px] leading-none text-foreground outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              <span className={moreOpen ? "text-foreground" : "text-muted-foreground"}>
                <Icon size={15}><g><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></g></Icon>
              </span>
              <span className="flex-1">More settings</span>
              <span className={`text-muted-foreground transition-transform duration-150 ${moreOpen ? "rotate-90" : ""}`}><Chevron /></span>
            </button>
            {prop.col === "ai" && (
              <button
                data-menu-row
                type="button"
                onClick={() => {
                  setAiAdded(false);
                  setAiDone(false);
                  closeAll();
                }}
                className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-[8px] px-1.5 text-left text-[14.5px] leading-none text-foreground outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
              >
                <span className="text-muted-foreground">
                  <Icon size={15}><g><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c7 0 10 7 10 7a16.3 16.3 0 0 1-2.1 3M6.6 6.6A16 16 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></g></Icon>
                </span>
                Hide from view
              </button>
            )}
          </GlideMenu>

          {moreOpen && (
            <div className="rt-rise mt-2 border-t border-border pt-2">
              <div className="pb-1 text-[13px] font-medium text-muted-foreground">Behavior</div>
              <ConfigRow label="Required value">
                <MiniSwitch label="Required value" on={advanced.required} onToggle={() => setAdvanced((c) => ({ ...c, required: !c.required }))} />
              </ConfigRow>
              <ConfigRow label="Allow empty results">
                <MiniSwitch label="Allow empty results" on={advanced.allowEmpty} onToggle={() => setAdvanced((c) => ({ ...c, allowEmpty: !c.allowEmpty }))} />
              </ConfigRow>
              <ConfigRow label="Show confidence">
                <MiniSwitch label="Show confidence" on={advanced.confidence} onToggle={() => setAdvanced((c) => ({ ...c, confidence: !c.confidence }))} />
              </ConfigRow>
            </div>
          )}
        </div>
      )}

      {/* ── new property menu ── */}
      {addOpen && (
        <div data-rt-pop role="menu" aria-label="New property" className={`rt-pop fixed z-50 w-[332px] p-1.5 ${POPOVER}`} style={{ top: addOpen.y, left: addOpen.x, transformOrigin: "top left" }}>
          <div className="px-2 pb-1 pt-1 text-[13.5px] font-medium text-muted-foreground">New property</div>
          <GlideMenu className="flex flex-col gap-px">
            {propertyTypes.map((type) => (
              <button
                key={type}
                data-menu-row
                type="button"
                role="menuitem"
                onClick={() => {
                  setAddOpen(null);
                  setOverrides((c) => ({ ...c, ai: { ...c.ai, type } }));
                  setAiDone(false);
                  setAiAdded(true);
                  setPendingOpenAi(true);
                }}
                className={`${MENU_ROW} h-9 gap-2.5`}
              >
                <span className="text-muted-foreground"><Icon size={15}>{TYPE_GLYPHS[type]}</Icon></span>
                {type}
              </button>
            ))}
          </GlideMenu>
        </div>
      )}

      {/* ── table options menu ── */}
      {tableMenu && (
        <div data-rt-pop role="menu" aria-label="Table options" className={`rt-pop fixed z-50 w-[288px] p-1.5 ${POPOVER}`} style={{ top: tableMenu.y, left: tableMenu.x, transformOrigin: "top right" }}>
          <div className="px-2 pb-1 pt-1 text-[13.5px] font-medium text-muted-foreground">Table options</div>
          <GlideMenu className="flex flex-col gap-px">
            <button
              data-menu-row
              type="button"
              role="menuitem"
              onClick={() => {
                const pos = tableMenu;
                setTableMenu(null);
                setAddOpen({ x: Math.max(8, Math.min(pos.x, window.innerWidth - 272)), y: pos.y });
              }}
              className={`${MENU_ROW} h-9 gap-2.5`}
            >
              <span className="text-muted-foreground"><Icon size={15} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Icon></span>
              Add property
            </button>
            <button data-menu-row type="button" role="menuitem" onClick={() => { setWidths(COMPACT_WIDTHS); setTableMenu(null); }} className={`${MENU_ROW} h-9 gap-2.5`}>
              <span className="text-muted-foreground"><Icon size={15}><path d="M4 8h16M7 4 3 8l4 4M17 4l4 4-4 4M4 16h16" /></Icon></span>
              Compact columns
            </button>
            <button data-menu-row type="button" role="menuitem" onClick={() => { setWidths({ ...(initialWidthsRef.current ?? DEFAULT_WIDTHS) }); setTableMenu(null); }} className={`${MENU_ROW} h-9 gap-2.5`}>
              <span className="text-muted-foreground"><Icon size={15}><path d="M3 12a9 9 0 1 0 3-6.7M3 4v6h6" /></Icon></span>
              Reset column widths
            </button>
            <div className="my-1 h-px bg-border" />
            <button data-menu-row type="button" role="menuitem" disabled={selected.size === 0} onClick={() => { setSelected(new Set()); setTableMenu(null); }} className={`${MENU_ROW} h-9 gap-2.5 disabled:opacity-50`}>
              <span className="text-muted-foreground"><Icon size={15}><path d="M5 5l14 14M19 5 5 19" /></Icon></span>
              Clear selection
              {selected.size > 0 && <span className="ml-auto text-[13px] tabular-nums text-muted-foreground">{selected.size}</span>}
            </button>
          </GlideMenu>
        </div>
      )}
    </div>
  );
}
