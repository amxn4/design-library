"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

/* ─────────────────────────────────────────────────────────
 * FLOWCHART
 * An agent workflow on a dotted editor canvas. Step cards and
 * If / Else condition cards sit on rows, joined by measured
 * bezier connectors (with optional branch labels). Cards drag
 * anywhere on the canvas and the connectors follow; condition
 * chips open real dropdown menus.
 *
 * Props
 *   steps      FlowStep[]: { id, row, x (0–1 centre), w, kind?, tone?, icon?,
 *              title?, caption?, clauses? } — clauses turn a step into a condition card
 *   edges      FlowEdge[]: { from, to, label? }
 *   onClauseChange(stepId, clauseIndex, field, value) when a chip value changes
 *   onSelect(stepId | null) when a step card is selected
 *   rowGap     vertical space between rows (default 64)
 *
 * Keyboard: Tab to a step, Enter/Space selects it, arrow keys
 * nudge it (Shift for bigger steps). Chip menus: ↑ ↓ Enter Esc.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const EASE = "cubic-bezier(0.23,1,0.32,1)";
const PAD_Y = 24;
const PILL_OFFSET = 30; // kind pill (24px) + 6px gap above a card

const STYLES = `
@keyframes fc-pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.fc-root *{transition-duration:0ms!important;animation:none!important}}
`;

export type FlowTone = "violet" | "amber" | "emerald" | "sky" | "rose" | "neutral";

const TONES: Record<FlowTone, { pill: string; icon: string; dot: string }> = {
  violet: {
    pill: "bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
    icon: "bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-300 dark:ring-violet-400/25",
    dot: "bg-violet-500",
  },
  amber: {
    pill: "bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
    icon: "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/25",
    dot: "bg-amber-500",
  },
  emerald: {
    pill: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
    icon: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/25",
    dot: "bg-emerald-500",
  },
  sky: {
    pill: "bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
    icon: "bg-sky-500/10 text-sky-600 ring-sky-500/20 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/25",
    dot: "bg-sky-500",
  },
  rose: {
    pill: "bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
    icon: "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/25",
    dot: "bg-rose-500",
  },
  neutral: {
    pill: "bg-muted text-muted-foreground",
    icon: "bg-muted text-foreground ring-border",
    dot: "bg-muted-foreground",
  },
};

export type FlowOption = { name: string; tag?: string };

export type FlowSelect = {
  value: string;
  options: FlowOption[];
  /** small tone dot before the value */
  dot?: boolean;
};

export type FlowClause = {
  /** leading word, e.g. "If" or "and" */
  joiner: string;
  /** the record the clause reads from */
  source: { label: string; icon?: ReactNode };
  property: FlowSelect;
  /** operator word between property and value, e.g. "is" */
  operator: string;
  value: FlowSelect;
};

export type FlowStep = {
  id: string;
  /** row index; rows stack top to bottom */
  row: number;
  /** horizontal centre as a fraction of the canvas width (0–1) */
  x: number;
  /** card width in px (capped to the canvas) */
  w: number;
  /** pill shown above the card, e.g. Trigger, If / Else */
  kind?: { label: string; tone?: FlowTone };
  /** colour of the icon tile and value dots */
  tone?: FlowTone;
  icon?: ReactNode;
  title?: string;
  caption?: string;
  /** turns the card into a condition card */
  clauses?: FlowClause[];
};

export type FlowEdge = { from: string; to: string; label?: string };

export type FlowchartProps = {
  steps: FlowStep[];
  edges: FlowEdge[];
  onClauseChange?: (stepId: string, clauseIndex: number, field: "property" | "value", value: string) => void;
  onSelect?: (stepId: string | null) => void;
  /** vertical space between rows in px */
  rowGap?: number;
  className?: string;
};

/* ── icons ── */

function Chevron() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-muted-foreground">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Handle() {
  return (
    <svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" className="shrink-0 cursor-grab text-muted-foreground/60">
      {[3, 8, 13].flatMap((y) => [
        <circle key={`l${y}`} cx="3" cy={y} r="1.1" fill="currentColor" />,
        <circle key={`r${y}`} cx="7.5" cy={y} r="1.1" fill="currentColor" />,
      ])}
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/* ── dropdown menu with a gliding highlight ── */

function Menu({
  label,
  items,
  value,
  width,
  align,
  onPick,
  onClose,
}: {
  label: string;
  items: FlowOption[];
  value: string;
  width: number;
  align: "left" | "right";
  onPick: (name: string) => void;
  onClose: () => void;
}) {
  const valueIndex = Math.max(0, items.findIndex((item) => item.name === value));
  const [active, setActive] = useState(valueIndex);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const row = rowRefs.current[active];
    if (row) setBox({ top: row.offsetTop, height: row.offsetHeight });
  }, [active]);

  useEffect(() => {
    rowRefs.current[valueIndex]?.focus();
  }, [valueIndex]);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    const go = (i: number) => {
      e.preventDefault();
      const next = (i + items.length) % items.length;
      setActive(next);
      rowRefs.current[next]?.focus();
    };
    if (e.key === "ArrowDown") go(active + 1);
    else if (e.key === "ArrowUp") go(active - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "Tab") onClose();
  };

  return (
    <div
      role="listbox"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`absolute top-full z-30 mt-1.5 rounded-[10px] bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border ${
        align === "right" ? "right-0" : "left-0"
      }`}
      style={{
        width,
        animation: `fc-pop 180ms ${EASE} both`,
        transformOrigin: align === "right" ? "top right" : "top left",
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-1 rounded-md bg-accent"
        style={{
          top: box?.top ?? 0,
          height: box?.height ?? 0,
          opacity: box ? 1 : 0,
          transition: `top 220ms ${EASE}, height 220ms ${EASE}, opacity 150ms ease`,
        }}
      />
      {items.map((item, i) => (
        <button
          key={item.name}
          type="button"
          role="option"
          aria-selected={item.name === value}
          ref={(el) => {
            rowRefs.current[i] = el;
          }}
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onClick={() => onPick(item.name)}
          className="relative z-10 flex h-[30px] w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
        >
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{item.name}</span>
          {item.tag && <span className="shrink-0 text-[11px] text-muted-foreground">{item.tag}</span>}
          <span className={`shrink-0 ${item.name === value ? "" : "invisible"}`}>
            <CheckIcon />
          </span>
        </button>
      ))}
    </div>
  );
}

/* ── chips inside a condition card ── */

function SourceChip({ label, icon }: { label: string; icon?: ReactNode }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-background px-1.5 text-[12px] font-medium text-foreground shadow-sm ring-1 ring-border">
      {icon && <span className="flex text-muted-foreground">{icon}</span>}
      {label}
    </span>
  );
}

function SelectChip({
  label,
  select,
  dotClass,
  menuWidth,
  align = "left",
  open,
  onToggle,
  onPick,
  className = "",
}: {
  label: string;
  select: FlowSelect;
  dotClass: string;
  menuWidth: number;
  align?: "left" | "right";
  open: boolean;
  onToggle: () => void;
  onPick: (name: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <span data-ui className={`relative inline-flex min-w-0 ${className}`}>
      <button
        ref={ref}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${select.value}`}
        onClick={onToggle}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
            e.preventDefault();
            onToggle();
          }
        }}
        className={`inline-flex h-6 min-w-0 max-w-full cursor-pointer items-center gap-1 rounded-md px-1.5 text-[12px] font-medium text-foreground outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring ${
          open ? "bg-accent" : "bg-muted hover:bg-accent"
        }`}
      >
        {select.dot && <span className={`size-1.5 shrink-0 rounded-full ${dotClass}`} />}
        <span className="min-w-0 truncate">{select.value}</span>
        <Chevron />
      </button>
      {open && (
        <Menu
          label={label}
          items={select.options}
          value={select.value}
          width={menuWidth}
          align={align}
          onPick={(name) => {
            onPick(name);
            ref.current?.focus();
          }}
          onClose={() => {
            onToggle();
            ref.current?.focus();
          }}
        />
      )}
    </span>
  );
}

/* ── the canvas ── */

export default function Flowchart({ steps, edges, onClauseChange, onSelect, rowGap = 64, className = "" }: FlowchartProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<{ id: string; startX: number; startY: number; baseDx: number; baseDy: number; moved: boolean } | null>(null);

  /* measure canvas width and node heights */
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      setWidth(canvas.clientWidth);
      setHeights((prev) => {
        let changed = false;
        const next = { ...prev };
        nodeRefs.current.forEach((el, id) => {
          const h = el.offsetHeight;
          if (h && Math.abs(h - (next[id] ?? 0)) > 0.5) {
            next[id] = h;
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    nodeRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [steps]);

  /* click anywhere else closes an open chip menu */
  useEffect(() => {
    if (!openMenu) return;
    const close = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-ui]")) setOpenMenu(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [openMenu]);

  /* rows → y offsets from measured node heights */
  const estimate = (n: FlowStep) => (n.kind ? PILL_OFFSET : 0) + (n.clauses ? 40 + n.clauses.length * 34 : 60);
  const heightOf = (n: FlowStep) => heights[n.id] ?? estimate(n);
  const rows = [...new Set(steps.map((n) => n.row))].sort((a, b) => a - b);
  const rowH = rows.map((r) => Math.max(...steps.filter((n) => n.row === r).map(heightOf)));
  const rowY: number[] = [];
  rows.forEach((_, i) => {
    rowY[i] = i === 0 ? PAD_Y : rowY[i - 1] + rowH[i - 1] + rowGap;
  });
  const canvasH = rows.length ? rowY[rows.length - 1] + rowH[rows.length - 1] + PAD_Y : 200;

  const cw = width || 560;
  const place = (n: FlowStep) => {
    const w = Math.min(n.w, cw - 24);
    const off = offsets[n.id];
    return { w, cx: n.x * cw + (off?.dx ?? 0), top: rowY[rows.indexOf(n.row)] + (off?.dy ?? 0) };
  };

  const anchors = (n: FlowStep) => {
    const { cx, top } = place(n);
    return { top: { x: cx, y: top + (n.kind ? PILL_OFFSET : 0) }, bottom: { x: cx, y: top + heightOf(n) } };
  };

  const byId = (id: string) => steps.find((n) => n.id === id);

  const geometry = (edge: FlowEdge) => {
    const a = byId(edge.from);
    const b = byId(edge.to);
    if (!a || !b) return null;
    const from = anchors(a).bottom;
    const to = anchors(b).top;
    const k = Math.min(Math.max(Math.abs(to.y - from.y) * 0.55, 24), 84);
    return {
      d: `M ${from.x} ${from.y} C ${from.x} ${from.y + k}, ${to.x} ${to.y - k}, ${to.x} ${to.y}`,
      mid: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 },
    };
  };

  /* ── moving cards ── */
  const clampOffset = (node: FlowStep, dx: number, dy: number) => {
    const { w } = place(node);
    const h = heightOf(node);
    const baseCx = node.x * cw;
    const baseTop = rowY[rows.indexOf(node.row)];
    const cx = Math.min(Math.max(baseCx + dx, w / 2 + 8), cw - w / 2 - 8);
    const top = Math.min(Math.max(baseTop + dy, 8), canvasH - h - 8);
    return { dx: cx - baseCx, dy: top - baseTop };
  };

  const onPointerDown = (node: FlowStep) => (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as Element).closest("[data-ui]")) return;
    const off = offsets[node.id];
    drag.current = { id: node.id, startX: event.clientX, startY: event.clientY, baseDx: off?.dx ?? 0, baseDy: off?.dy ?? 0, moved: false };
  };

  const onPointerMove = (node: FlowStep) => (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== node.id) return;
    const mx = event.clientX - d.startX;
    const my = event.clientY - d.startY;
    if (!d.moved && Math.hypot(mx, my) < 3) return;
    if (!d.moved) {
      /* capture only once it is a real drag, so a plain click still reaches the card */
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(node.id);
    }
    d.moved = true;
    setOffsets((current) => ({ ...current, [node.id]: clampOffset(node, d.baseDx + mx, d.baseDy + my) }));
  };

  const onPointerUp = (node: FlowStep) => () => {
    const d = drag.current;
    if (d?.id !== node.id) return;
    setDragging(null);
    /* a real drag should not also toggle selection */
    if (d.moved) setTimeout(() => (drag.current = null), 0);
    else drag.current = null;
  };

  const nudge = (node: FlowStep, e: ReactKeyboardEvent) => {
    const step = e.shiftKey ? 24 : 8;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = delta[e.key];
    if (!move) return;
    e.preventDefault();
    const off = offsets[node.id];
    setOffsets((current) => ({ ...current, [node.id]: clampOffset(node, (off?.dx ?? 0) + move[0], (off?.dy ?? 0) + move[1]) }));
  };

  const select = (id: string | null) => {
    setSelected(id);
    onSelect?.(id);
  };

  const valueOf = (stepId: string, i: number, field: "property" | "value", fallback: string) =>
    values[`${stepId}:${i}:${field}`] ?? fallback;

  const lit = (edge: FlowEdge) => selected === edge.from || selected === edge.to;

  return (
    <div
      ref={canvasRef}
      className={`fc-root relative w-full select-none overflow-hidden rounded-2xl bg-muted/40 ring-1 ring-border dark:bg-muted/20 ${className}`}
      style={{ height: canvasH }}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* dotted grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-foreground/[0.14]"
        style={{
          backgroundImage: "radial-gradient(currentColor 1px, transparent 1.25px)",
          backgroundSize: "22px 22px",
          backgroundPosition: "center",
        }}
      />

      {/* connectors */}
      <svg width={cw} height={canvasH} aria-hidden className="pointer-events-none absolute inset-0">
        {edges.map((edge) => {
          const g = geometry(edge);
          if (!g) return null;
          return (
            <path
              key={`${edge.from}-${edge.to}`}
              d={g.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={lit(edge) ? 1.5 : 1.25}
              className={`transition-colors duration-150 ${lit(edge) ? "text-primary" : "text-foreground/25"}`}
            />
          );
        })}
      </svg>

      {/* branch labels */}
      {edges.map((edge) => {
        const g = geometry(edge);
        if (!g || !edge.label) return null;
        return (
          <span
            key={`label-${edge.from}-${edge.to}`}
            className={`pointer-events-none absolute z-[1] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background px-2 py-0.5 text-[11px] font-medium ring-1 transition-colors duration-150 ${
              lit(edge) ? "text-foreground ring-primary/60" : "text-muted-foreground ring-border"
            }`}
            style={{ left: g.mid.x, top: g.mid.y }}
          >
            {edge.label}
          </span>
        );
      })}

      {/* nodes */}
      {steps.map((node) => {
        const { w, cx, top } = place(node);
        const active = selected === node.id;
        const tone = TONES[node.tone ?? node.kind?.tone ?? "neutral"];
        const menuInside = openMenu?.startsWith(`${node.id}:`);
        return (
          <div
            key={node.id}
            ref={(el) => {
              if (el) nodeRefs.current.set(node.id, el);
              else nodeRefs.current.delete(node.id);
            }}
            onPointerDown={onPointerDown(node)}
            onPointerMove={onPointerMove(node)}
            onPointerUp={onPointerUp(node)}
            onPointerCancel={onPointerUp(node)}
            className={`absolute flex -translate-x-1/2 touch-none flex-col items-start gap-1.5 ${dragging === node.id ? "cursor-grabbing" : ""}`}
            style={{ left: cx, top, width: w, zIndex: menuInside ? 20 : dragging === node.id ? 10 : 2 }}
          >
            {node.kind && (
              <span className={`inline-flex h-6 items-center rounded-md px-2 text-[11.5px] font-medium ${TONES[node.kind.tone ?? "neutral"].pill}`}>
                {node.kind.label}
              </span>
            )}

            {node.clauses ? (
              <div
                role="group"
                aria-label={node.kind?.label ?? node.title ?? "Condition"}
                className="w-full rounded-[18px] bg-card text-card-foreground shadow-sm ring-1 ring-border transition-shadow duration-150 hover:shadow-md"
              >
                <div className="flex flex-col gap-1.5 px-3 py-2.5">
                  {node.clauses.map((clause, i) => {
                    const key = (field: "property" | "value") => `${node.id}:${i}:${field}`;
                    const chip = (field: "property" | "value", menuWidth: number, align: "left" | "right" = "left", extra = "") => {
                      const sel = clause[field];
                      return (
                        <SelectChip
                          label={field === "property" ? `${clause.source.label} property` : "Value"}
                          select={{ ...sel, value: valueOf(node.id, i, field, sel.value) }}
                          dotClass={tone.dot}
                          menuWidth={menuWidth}
                          align={align}
                          open={openMenu === key(field)}
                          onToggle={() => setOpenMenu((current) => (current === key(field) ? null : key(field)))}
                          onPick={(name) => {
                            setValues((current) => ({ ...current, [key(field)]: name }));
                            setOpenMenu(null);
                            onClauseChange?.(node.id, i, field, name);
                          }}
                          className={extra}
                        />
                      );
                    };
                    return (
                      <div key={i} className="flex min-w-0 items-start gap-1.5">
                        <span className="flex h-6 items-center">
                          <Handle />
                        </span>
                        <span className="flex h-6 w-7 shrink-0 items-center text-[12.5px] text-muted-foreground">{clause.joiner}</span>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                          <SourceChip label={clause.source.label} icon={clause.source.icon} />
                          {chip("property", 144)}
                          <span className="text-[12.5px] text-muted-foreground">{clause.operator}</span>
                          {chip("value", 220, "left", "max-w-full")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (drag.current?.moved) return;
                  select(active ? null : node.id);
                }}
                onKeyDown={(e) => nudge(node, e)}
                className={`w-full cursor-pointer rounded-[18px] bg-card text-left text-card-foreground outline-none transition-shadow duration-150 focus-visible:ring-2 focus-visible:ring-ring ${
                  active ? "shadow-md ring-[1.5px] ring-primary" : "shadow-sm ring-1 ring-border hover:shadow-md"
                }`}
              >
                <span className="flex items-center gap-2.5 p-2.5">
                  {node.icon && (
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ${tone.icon}`}>{node.icon}</span>
                  )}
                  <span className="min-w-0">
                    {node.title && <span className="block truncate text-[13px] font-semibold leading-tight">{node.title}</span>}
                    {node.caption && <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">{node.caption}</span>}
                  </span>
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
