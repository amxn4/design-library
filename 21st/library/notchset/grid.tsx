// Notchset grid 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { ArrowDown, ArrowUp } from "@/lib/notchset/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/notchset/button";
import { ResizeGrip, fitWidth, resizeKey } from "@/components/ui/notchset/table-parts";

/* layout effects run as plain effects on the server, so React 18 server rendering stays silent */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/*
 * Grid: the spreadsheet, keyboard first, on the table parts. One cell is current: the cursor is the Signature's
 * focus ring and nothing else, and it slides cell to cell. Shift with the arrows, or a drag across cells, grows a range:
 * the Signature wash under one ring, with the range's columns named in the Signature above. The fill handle (the one
 * solid mark, at the range's corner) drags down to repeat the range's values; Ctrl+D fills down from the top row.
 * Enter, F2, a double-click or just typing edits a cell in a field lifted onto the float shadow; Enter or Tab keeps
 * it (the new value rolls in), Esc puts it back (the old value rolls back). Copy and paste carry a range as
 * tab-separated text, Delete clears it, Shift+Enter opens the row. A range changed at once (cleared, pasted over or filled)
 * is one batch: Ctrl+Z (⌘Z) puts the last one back, and `onBatch` lets the host offer Undo in its toast. The first `pinned` columns stay put while the rest
 * scroll; a header sorts, and its edge drags to resize or double-clicks to fit. States keep the header and say one quiet
 * centred line under it: "Loading rows…" while the first rows load, "No rows yet." and its line with none (the host's
 * `empty` in its place when given), "Could not load the rows." with Retry when the load failed. Past 200 rows
 * (GRID_WINDOW) only the rows near the view are drawn, so 1,000 × 30 scrolls with the first column frozen.
 *
 *   <Grid label="Estimates" rows={rows} columns={[{ key: "est", label: "Estimate", width: 96, align: "end",
 *     cell: (r) => r.est, value: (r) => String(r.est), onCommit: (r, v) => save(r.id, Number(v)) }]} />
 */
export type GridColumn<R> = {
  key: string;
  label: string;
  width: number;
  /** the narrowest a drag can make it (64) */
  min?: number | undefined;
  align?: "start" | "end" | undefined;
  /** what the cell shows; a cell holding a control (a picker) has it as its first button, and Enter presses it */
  cell: (row: R) => React.ReactNode;
  /** the cell as text: what Enter edits, copy reads and the fill handle repeats */
  value?: ((row: R) => string) | undefined;
  /** makes the cell editable (with `value`): typed, pasted, filled or cleared */
  onCommit?: ((row: R, value: string) => void) | undefined;
  sort?: "asc" | "desc" | null | undefined;
  onSort?: (() => void) | undefined;
  /** the header's own content in place of its label (a date over a week's column) */
  head?: React.ReactNode;
  /** the row's name (a person, a record): its cells are row headers to a screen reader */
  rowheader?: boolean | undefined;
  /** takes a share of the room left over, from `width` up (a week among weeks) */
  grow?: boolean | undefined;
};
export type GridRow = { id: string };
type Point = { r: number; c: number };
export type GridProps<R extends GridRow> = {
  label: string;
  rows: R[];
  columns: GridColumn<R>[];
  /** the leading columns that stay put while the rest scroll (1) */
  pinned?: number | undefined;
  onResize?: ((key: string, width: number) => void) | undefined;
  /** Shift+Enter on a row */
  onOpen?: ((row: R) => void) | undefined;
  /** a key on a cell the host owns (a tree's Space); true when it handled it */
  onCellKey?: ((e: React.KeyboardEvent, row: R, column: GridColumn<R>) => boolean) | undefined;
  /** a range changed at once (cleared, pasted over or filled), with how many cells and the way to put it back: the
      host offers Undo (a toast); Ctrl+Z in the grid puts back the last one either way */
  onBatch?: ((batch: { kind: "clear" | "paste" | "fill"; count: number; undo: () => void }) => void) | undefined;
  /** a heading row drawn before a row (a group's name) */
  rowHead?: ((row: R, index: number) => React.ReactNode) | undefined;
  /** the row open beside the grid (its panel): the selected wash */
  active?: string | null | undefined;
  /** each cell's own classes (a padded cell for a bar) */
  cellClassName?: string | undefined;
  /** "compact" rows (34px, the default) or "regular" (42px) for two-line cells */
  density?: "compact" | "regular" | undefined;
  /** the cursor's and the edited cell's ring: the Signature (the default), or "ink" (ink, a quiet ink-3 while the grid
      is not focused, and a range under the plain selected wash: a sheet, W1) */
  ring?: "signal" | "ink" | undefined;
  /** with no rows, in place of "No rows yet." and its line */
  empty?: React.ReactNode;
  /** the first rows are loading: under the header, "Loading rows…" */
  loading?: boolean | undefined;
  /** the load failed: under the header, "Could not load the rows.", with Retry given onRetry */
  failed?: boolean | undefined;
  onRetry?: (() => void) | undefined;
  /** its words (GRID_LABELS; a host names its rows: "Loading estimates…") */
  labels?: Partial<typeof GRID_LABELS> | undefined;
  className?: string | undefined;
};
const GRID_LABELS = { loading: "Loading rows…", empty: "No rows yet.", emptyLine: "Rows you add show here.", failed: "Could not load the rows.", retry: "Retry" };
/* a state under the header (the text state): centred, 13/18 ink-3, at most 340 wide; a title 14/20 500 ink; Retry an sm secondary key */
const textState = "sticky start-0 mx-auto flex max-w-85 flex-col items-center gap-2.5 px-4 py-6 text-center text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]";
/* past this many rows only the rows near the view are drawn (1,000 × 30 scrolls as lightly as 20); spacers keep the height */
export const GRID_WINDOW = 200;
function useGridWindow(root: React.RefObject<HTMLDivElement | null>, count: number, cursor: number) {
  const on = count > GRID_WINDOW;
  const [span, setSpan] = React.useState<[number, number, number]>([0, Math.min(count, 60), 32]);
  React.useEffect(() => {
    const el = root.current;
    if (!on || !el) return;
    const read = () => {
      const h = el.querySelector<HTMLElement>("[data-slot=grid-body] > [role=row]")?.offsetHeight || 32;
      const n = Math.ceil((el.clientHeight || window.innerHeight) / h);
      const from = Math.floor(el.scrollTop / h);
      const next: [number, number, number] = [Math.max(0, Math.min(count - n, from - n)), Math.min(count, Math.max(0, from) + 2 * n), h];
      setSpan((s) => (s.every((v, k) => v === next[k]) ? s : next));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => (el.removeEventListener("scroll", read), window.removeEventListener("resize", read));
  }, [root, count, on]);
  if (!on) return [0, count, 0] as const;
  /* the cursor outside the drawn rows (Ctrl+↓, End): draw around it, so it can take focus and scroll into view */
  if (cursor < span[0] || cursor >= span[1]) return [Math.max(0, cursor - 30), Math.min(count, cursor + 30), span[2]] as const;
  return span;
}

/* the ring's colours: the cursor and the edited cell, the cursor while the grid is not focused, and a range's wash over
   the cells (the Signature's, see-through); ink lays a range under the plain selected wash instead, on the chosen cells'
   own ground, so their words stay on top (the wash is opaque) */
const TONE = {
  signal: { "--gr-ring": "var(--ns-signal)", "--gr-ring-rest": "color-mix(in oklab, var(--ns-signal) 45%, transparent)", "--gr-wash": "var(--ns-signal-wash)" },
  ink: { "--gr-ring": "var(--ns-ink)", "--gr-ring-rest": "var(--ns-ink-3)", "--gr-wash": "transparent" },
} as Record<"signal" | "ink", React.CSSProperties>;

const ROLL = { up: "animate-[ns-flip-in_var(--ns-time-long-in)_var(--ns-ease-out)]", down: "animate-[ns-roll-back_var(--ns-time-long-in)_var(--ns-ease-out)]" };

const Grid = React.forwardRef(function Grid<R extends GridRow>({ label, rows, columns, pinned = 1, onResize, onOpen, onCellKey, onBatch, rowHead, active, cellClassName, density = "compact", ring: tone = "signal", empty, loading, failed, onRetry, labels, className }: GridProps<R>, ref: React.ForwardedRef<HTMLDivElement>) {
  React.useImperativeHandle(ref, () => root.current as HTMLDivElement);
  const L = { ...GRID_LABELS, ...labels };
  const [cur, setCur] = React.useState<Point>({ r: 0, c: 0 });
  const [anchor, setAnchor] = React.useState<Point | null>(null);
  const [edit, setEdit] = React.useState<{ id: string; key: string; value: string; was: string } | null>(null);
  const [roll, setRoll] = React.useState<{ id: string; key: string; dir: "up" | "down"; n: number } | null>(null);
  const [fillRect, setFillRect] = React.useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [inside, setInside] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const ring = React.useRef<HTMLDivElement>(null);
  const layer = React.useRef<HTMLDivElement>(null);
  const placed = React.useRef(false);
  const dragging = React.useRef(false);
  /* the cell the last move asked for: a frame's focus goes to the newest, so quick keys never land on a stale one; none
     once an edit opens */
  const want = React.useRef<Point | null>(null);
  const maxR = Math.max(0, rows.length - 1), maxC = Math.max(0, columns.length - 1);
  const at = { r: Math.min(cur.r, maxR), c: Math.min(cur.c, maxC) };
  const [w0, w1, wh] = useGridWindow(root, rows.length, at.r);
  const from = anchor ? { r: Math.min(anchor.r, maxR), c: Math.min(anchor.c, maxC) } : at;
  const box = { r0: Math.min(from.r, at.r), r1: Math.max(from.r, at.r), c0: Math.min(from.c, at.c), c1: Math.max(from.c, at.c) };
  const many = box.r0 !== box.r1 || box.c0 !== box.c1;
  const lefts = columns.reduce<number[]>((a, _c, i) => (a.push(i ? a[i - 1]! + columns[i - 1]!.width : 0), a), []);
  const grows = columns.some((x) => x.grow);
  const template = columns.map((x, i) => (x.grow || (!grows && i === columns.length - 1) ? `minmax(${x.width}px, 1fr)` : `${x.width}px`)).join(" ");
  const cellAt = (ri: number, ci: number) => root.current?.querySelector<HTMLElement>(`[data-cell="${ri}:${ci}"]`) ?? null;

  /* the one ring: over the range (the cursor when it's one cell), placed from the cells it spans, sliding between */
  const span = React.useRef(box);
  useIsomorphicLayoutEffect(() => {
    span.current = box;
  });
  /* the ring is the body's ::after (so a focused cell reads it on its own ancestor), and the fill handle rides a box of
     its own over it; both take the range's box from four variables on the body's wrapper and glide together */
  const place = React.useCallback((still: boolean) => {
    const el = ring.current, b = body.current, l = layer.current, s = span.current;
    const a = b?.querySelector<HTMLElement>(`[data-cell="${s.r0}:${s.c0}"]`), z = b?.querySelector<HTMLElement>(`[data-cell="${s.r1}:${s.c1}"]`);
    if (!b || !l || !a || !z) {
      l?.style.setProperty("--gr-on", "0");
      return;
    }
    const bb = b.getBoundingClientRect(), ra = a.getBoundingClientRect(), rz = z.getBoundingClientRect();
    const first = still || !placed.current;
    if (first) b.setAttribute("data-still", "");
    if (first && el) el.style.transition = "none";
    /* placed from the start edge (the boxes sit at start-0), so a right-to-left grid rings its range the same way */
    const rtl = getComputedStyle(b).direction === "rtl";
    const left = Math.min(ra.left, rz.left), right = Math.max(ra.right, rz.right);
    l.style.setProperty("--gr-x", `${rtl ? right - bb.right : left - bb.left}px`);
    l.style.setProperty("--gr-y", `${ra.top - bb.top}px`);
    l.style.setProperty("--gr-w", `${right - left}px`);
    l.style.setProperty("--gr-h", `${rz.bottom - ra.top}px`);
    l.style.setProperty("--gr-on", "1");
    if (first) {
      void b.offsetWidth;
      b.removeAttribute("data-still");
      if (el) el.style.transition = "";
    }
    placed.current = true;
  }, []);
  useIsomorphicLayoutEffect(() => void place(false), [place, box.r0, box.r1, box.c0, box.c1, template, rows.length]);
  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const again = () => place(true);
    el.addEventListener("scroll", again, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(again);
    ro?.observe(el);
    return () => (el.removeEventListener("scroll", again), ro?.disconnect());
  }, [place]);

  const go = (p: Point, extend: boolean, origin: Point = at) => {
    const n = { r: Math.max(0, Math.min(maxR, p.r)), c: Math.max(0, Math.min(maxC, p.c)) };
    if (extend) setAnchor((a) => a ?? origin);
    else setAnchor(null);
    setCur(n);
    want.current = n;
    requestAnimationFrame(() => {
      const w = want.current;
      if (!w) return;
      const el = cellAt(w.r, w.c);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };
  const editable = (col: GridColumn<R>) => !!(col.value && col.onCommit);
  /* the batches a range change made, newest last, each the cells' values before it; and the batch being written */
  type Change = { id: string; key: string; was: string; before: number; revision: number };
  const batches = React.useRef<Change[][]>([]);
  const writing = React.useRef<Change[] | null>(null);
  const revisions = React.useRef(new Map<string, { id: string; key: string; revision: number; value: string | undefined; was?: string | undefined }>());
  const sequence = React.useRef(0);
  const cellKey = (id: string, key: string) => JSON.stringify([id, key]);
  const latest = React.useRef({ rows, columns });
  useIsomorphicLayoutEffect(() => {
    latest.current = { rows, columns };
    for (const cell of revisions.current.values()) {
      const row = rows.find((r) => r.id === cell.id), col = columns.find((c) => c.key === cell.key);
      const value = row && col?.value ? col.value(row) : undefined;
      // a host that applies the write a tick later still shows the old value: wait for it, it is no host edit
      if (row && col && cell.value === undefined && value === cell.was) continue;
      // A host edit retires the cell's old Undo, even if a later edit returns to the same value.
      if (!row || !col || (cell.value !== undefined && value !== cell.value)) cell.revision = ++sequence.current;
      cell.value = value;
    }
  });
  const commitValue = (row: R, col: GridColumn<R>, v: string, dir: "up" | "down" = "up") => {
    if (!col.onCommit || col.value?.(row) === v) return;
    const key = cellKey(row.id, col.key), before = revisions.current.get(key)?.revision ?? 0, revision = ++sequence.current;
    writing.current?.push({ id: row.id, key: col.key, was: col.value?.(row) ?? "", before, revision });
    // Read the host's canonical value after it renders (e.g. a cleared numeric cell becomes zero).
    revisions.current.set(key, { id: row.id, key: col.key, revision, value: undefined, was: col.value?.(row) });
    col.onCommit(row, v);
    setRoll((x) => ({ id: row.id, key: col.key, dir, n: (x?.n ?? 0) + 1 }));
  };
  const startEdit = (ri: number, ci: number, value?: string) => {
    const row = rows[ri], col = columns[ci];
    if (!row || !col || !editable(col)) return false;
    const was = col.value!(row);
    /* a move's focus still waiting for its frame is dropped: it would take focus from the field, whose blur keeps it */
    want.current = null;
    setEdit({ id: row.id, key: col.key, value: value ?? was, was });
    return true;
  };
  const finishEdit = (keep: boolean, move?: Point) => {
    if (!edit) return;
    const row = rows.find((x) => x.id === edit.id), col = columns.find((x) => x.key === edit.key);
    if (row && col) {
      if (keep) commitValue(row, col, edit.value);
      else if (edit.value !== edit.was) setRoll((x) => ({ id: row.id, key: col.key, dir: "down", n: (x?.n ?? 0) + 1 }));
    }
    setEdit(null);
    go({ r: at.r + (move?.r ?? 0), c: at.c + (move?.c ?? 0) }, false);
  };
  /* puts a batch's cells back as they were (each once; a cell gone since is left alone) */
  const undo = (done: Change[]) => {
    const i = batches.current.indexOf(done);
    if (i < 0) return;
    batches.current.splice(i, 1);
    const now = latest.current;
    for (const d of [...done].reverse()) {
      const row = now.rows.find((x) => x.id === d.id), col = now.columns.find((x) => x.key === d.key);
      const cell = revisions.current.get(cellKey(d.id, d.key));
      if (row && col?.onCommit && cell?.revision === d.revision) {
        cell.revision = d.before;
        cell.value = undefined;
        cell.was = col.value?.(row);
        col.onCommit(row, d.was);
        setRoll((x) => ({ id: row.id, key: col.key, dir: "down", n: (x?.n ?? 0) + 1 }));
      }
    }
  };
  /* a range change as one batch: what it changed can be put back with one Undo */
  const batch = (kind: "clear" | "paste" | "fill", run: () => void) => {
    const done: Change[] = [];
    writing.current = done;
    try {
      run();
    } finally {
      writing.current = null;
    }
    if (!done.length) return;
    batches.current = [...batches.current.slice(-19), done];
    onBatch?.({ kind, count: done.length, undo: () => undo(done) });
  };
  const eachInRange = (f: (row: R, col: GridColumn<R>, ri: number, ci: number) => void) => {
    for (let ri = box.r0; ri <= box.r1; ri++) for (let ci = box.c0; ci <= box.c1; ci++) f(rows[ri]!, columns[ci]!, ri, ci);
  };
  /* the fill: the range's rows repeat down over rows r1+1..to, column by column */
  const fillDown = (to: number, src = { ...box }) => {
    const h = src.r1 - src.r0 + 1;
    for (let ri = src.r1 + 1; ri <= to; ri++)
      for (let ci = src.c0; ci <= src.c1; ci++) {
        const col = columns[ci]!, row = rows[ri]!, from = rows[src.r0 + ((ri - src.r1 - 1) % h)]!;
        if (editable(col)) commitValue(row, col, col.value!(from));
      }
  };

  const onKey = (e: React.KeyboardEvent, ri: number, ci: number) => {
    if (edit || e.nativeEvent.isComposing) return;
    const row = rows[ri]!, col = columns[ci]!;
    if (onCellKey?.(e, row, col)) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    const move = (dr: number, dc: number) => (e.preventDefault(), go({ r: ri + dr, c: ci + dc }, e.shiftKey, { r: ri, c: ci }));
    if (k === "ArrowDown") return move(mod ? rows.length : 1, 0);
    if (k === "ArrowUp") return move(mod ? -ri : -1, 0);
    if (k === "ArrowRight") return move(0, mod ? columns.length : 1);
    if (k === "ArrowLeft") return move(0, mod ? -ci : -1);
    if (k === "Home") return move(mod ? -ri : 0, -ci);
    if (k === "End") return move(mod ? rows.length : 0, columns.length);
    if (k === "Tab") {
      if ((e.shiftKey && ci === 0) || (!e.shiftKey && ci === maxC)) return;
      e.preventDefault();
      return go({ r: ri, c: ci + (e.shiftKey ? -1 : 1) }, false);
    }
    if (k === "Escape" && many) return e.preventDefault(), setAnchor(null);
    if (k === "Enter" && e.shiftKey) return e.preventDefault(), onOpen?.(row);
    if (k === "Enter" || k === "F2") {
      e.preventDefault();
      if (!startEdit(ri, ci)) cellAt(ri, ci)?.querySelector<HTMLElement>("button, a, [role=button]")?.click();
      return;
    }
    if (mod && k.toLowerCase() === "d" && box.r1 > box.r0) {
      e.preventDefault();
      return batch("fill", () => fillDown(box.r1, { ...box, r1: box.r0 }));
    }
    if (mod && k.toLowerCase() === "a") return e.preventDefault(), setAnchor({ r: 0, c: 0 }), setCur({ r: maxR, c: maxC });
    if (mod && !e.shiftKey && !e.altKey && k.toLowerCase() === "z") {
      const last = batches.current[batches.current.length - 1];
      if (!last) return;
      e.preventDefault();
      return undo(last);
    }
    if (k === "Delete" || k === "Backspace") {
      e.preventDefault();
      return batch("clear", () => eachInRange((r, c) => editable(c) && commitValue(r, c, "")));
    }
    if (k.length === 1 && !mod && !e.altKey && editable(col)) {
      e.preventDefault();
      startEdit(ri, ci, k);
    }
  };
  const onCopy = (e: React.ClipboardEvent) => {
    if (edit) return;
    const lines: string[] = [];
    for (let ri = box.r0; ri <= box.r1; ri++) {
      const out: string[] = [];
      for (let ci = box.c0; ci <= box.c1; ci++) out.push(columns[ci]!.value?.(rows[ri]!) ?? "");
      lines.push(out.join("\t"));
    }
    e.clipboardData.setData("text/plain", lines.join("\n"));
    e.preventDefault();
  };
  const onPaste = (e: React.ClipboardEvent) => {
    if (edit) return;
    const text = e.clipboardData.getData("text/plain").replace(/\r?\n$/, "");
    if (!text) return;
    e.preventDefault();
    const grid = text.split(/\r?\n/).map((l) => l.split("\t"));
    /* one value pasted over a range fills it; a block lands from the range's corner */
    if (grid.length === 1 && grid[0]!.length === 1) return batch("paste", () => eachInRange((r, c) => editable(c) && commitValue(r, c, grid[0]![0]!)));
    batch("paste", () => grid.forEach((line, dr) => line.forEach((v, dc) => {
      const row = rows[box.r0 + dr], col = columns[box.c0 + dc];
      if (row && col && editable(col)) commitValue(row, col, v);
    })));
  };

  /* a press picks a cell; a drag across cells grows the range; Shift+press extends it */
  const press = (e: React.PointerEvent, ri: number, ci: number) => {
    if (e.button !== 0 || edit) return;
    /* a press on the cell's own control (a picker, a cell that opens) is the control's; the cursor still comes here */
    if ((e.target as HTMLElement).closest("button, a, input")) return setAnchor(null), setCur({ r: ri, c: ci });
    go({ r: ri, c: ci }, e.shiftKey);
    dragging.current = true;
    if (!e.shiftKey) setAnchor({ r: ri, c: ci });
    const up = () => ((dragging.current = false), window.removeEventListener("pointerup", up));
    window.addEventListener("pointerup", up);
  };
  const over = (ri: number, ci: number) => dragging.current && setCur({ r: ri, c: ci });
  const rowUnder = (y: number) => {
    const cells = Array.from(body.current?.querySelectorAll<HTMLElement>(`[data-cell$=":${box.c0}"]`) ?? []);
    let hit = box.r1;
    for (const el of cells) if (el.getBoundingClientRect().top <= y) hit = Number(el.dataset.cell!.split(":")[0]);
    return Math.max(box.r1, hit);
  };
  const fillDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    /* the dashed reach: rows r1+1..to under the range's columns */
    const reach = (to: number) => {
      const a = cellAt(box.r1 + 1, box.c0), z = cellAt(to, box.c1), b = body.current;
      if (to <= box.r1 || !a || !z || !b) return null;
      const bb = b.getBoundingClientRect(), ra = a.getBoundingClientRect(), rz = z.getBoundingClientRect();
      return { left: ra.left - bb.left, top: ra.top - bb.top, width: rz.right - ra.left, height: rz.bottom - ra.top };
    };
    const move = (ev: PointerEvent) => setFillRect(reach(rowUnder(ev.clientY)));
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const to = rowUnder(ev.clientY);
      setFillRect(null);
      if (to > box.r1) {
        batch("fill", () => fillDown(to));
        setCur({ r: to, c: box.c1 });
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const sticky = (ci: number) => (ci < pinned ? { position: "sticky" as const, left: lefts[ci], zIndex: 2 } : undefined);
  const rowH = density === "regular" ? "min-h-[var(--ns-row)]" : "h-[var(--ns-row-compact)]";
  return (
    <div
      ref={root}
      data-slot="grid"
      onFocus={() => setInside(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setInside(false)}
      onCopy={onCopy}
      onPaste={onPaste}
      className={cn("relative min-h-0 overflow-auto overscroll-contain bg-[var(--ns-panel)]", className)}
      style={TONE[tone]}
    >
      <div role="grid" aria-label={label} aria-multiselectable aria-rowcount={rows.length + 1} aria-colcount={columns.length} className="w-max min-w-full">
        <div role="row" className="sticky top-0 z-[4] grid border-b border-[var(--ns-line)] bg-[var(--ns-panel)]" style={{ gridTemplateColumns: template }}>
          {columns.map((col, ci) => {
            const lit = many && ci >= box.c0 && ci <= box.c1;
            return (
              <div
                key={col.key}
                role="columnheader"
                data-col={col.key}
                data-col-head=""
                aria-sort={col.sort === "asc" ? "ascending" : col.sort === "desc" ? "descending" : undefined}
                className={cn(
                  "group/h relative flex min-h-9 items-center border-e border-[var(--ns-line-soft)] bg-[var(--ns-panel)] px-2.5 text-[length:var(--ns-text-meta)] font-[number:var(--ns-weight-medium)] text-[var(--ns-ink-3)] [transition:color_var(--ns-time-fast)] last:border-e-0",
                  col.align === "end" && "justify-end",
                  lit && "text-[var(--ns-signal-ink)]",
                )}
                style={sticky(ci) && { ...sticky(ci), zIndex: 3 }}
              >
                {col.onSort ? (
                  <button
                    type="button"
                    onClick={col.onSort}
                    onKeyDown={(e) => onResize && resizeKey(e, col.width, col.min ?? 64, (w) => onResize(col.key, w))}
                    className="flex min-w-0 cursor-pointer items-center gap-1 rounded-[var(--ns-radius-sm)] outline-hidden [transition:color_var(--ns-time-fast)] hover:text-[var(--ns-ink)] ns-focus [&_svg]:size-3"
                  >
                    <span className="truncate">{col.head ?? col.label}</span>
                    {col.sort === "asc" ? <ArrowUp aria-hidden /> : col.sort === "desc" ? <ArrowDown aria-hidden /> : null}
                  </button>
                ) : (
                  <span className="min-w-0 truncate">{col.head ?? col.label}</span>
                )}
                {onResize && <ResizeGrip width={col.width} min={col.min} onResize={(w) => onResize(col.key, w)} onFit={() => onResize(col.key, fitWidth(root.current, col.key, col.min ?? 64))} />}
              </div>
            );
          })}
        </div>
        {failed || (rows.length === 0 && (loading || !empty)) ? (
          <div role="status" data-slot={failed ? "grid-failed" : loading ? "grid-loading" : "grid-empty"} className={textState}>
            {failed ? L.failed : loading ? L.loading : <><span className="font-[number:var(--ns-weight-medium)] text-[length:var(--ns-text-body)] text-[var(--ns-ink)]">{L.empty}</span>{L.emptyLine}</>}
            {failed && onRetry && <Button size="sm" onClick={onRetry}>{L.retry}</Button>}
          </div>
        ) : (
          rows.length === 0 && empty
        )}
        {/* the body and, over it in this order, the ring (the body's ::after), the fill handle's box and the fill's reach,
            all placed on the body's box from the variables place() sets here */}
        <div ref={layer} className="relative">
          <div
            ref={body}
            data-slot="grid-body"
            className={cn(
              "relative",
              /* the one ring over the range: inset in --gr-ring, a quiet --gr-ring-rest while the grid is not focused, a range on --gr-wash */
              rows.length > 0 &&
                "after:pointer-events-none after:absolute after:start-0 after:top-0 after:z-[3] after:h-[var(--gr-h)] after:w-[var(--gr-w)] after:[transform:translate(var(--gr-x),var(--gr-y))] after:rounded-[var(--ns-radius-xs)] after:opacity-[var(--gr-on,0)] after:shadow-[inset_0_0_0_2px_var(--gr-ring)] after:content-[''] after:[transition:transform_var(--ns-time-fast)_var(--ns-ease-in-out),width_var(--ns-time-fast)_var(--ns-ease-in-out),height_var(--ns-time-fast)_var(--ns-ease-in-out),opacity_var(--ns-time-fast)] data-still:after:[transition:none] less-motion:after:[transition:none]!",
              rows.length > 0 && many && "after:bg-[var(--gr-wash)]",
              rows.length > 0 && !inside && !many && "after:shadow-[inset_0_0_0_1.5px_var(--gr-ring-rest)]",
            )}
          >
            {w0 > 0 && <div aria-hidden data-slot="grid-space" style={{ height: w0 * wh }} />}
            {(failed ? [] : rows).slice(w0, w1).map((row, j) => [row, w0 + j] as const).map(([row, ri]) => (
              <React.Fragment key={row.id}>
                {rowHead?.(row, ri)}
                <div role="row" aria-rowindex={ri + 2} data-row-id={row.id} className={cn("group/gr grid border-b border-[var(--ns-line-soft)]", active === row.id && "[&>*]:bg-[var(--ns-selected)]")} style={{ gridTemplateColumns: template }}>
                  {columns.map((col, ci) => {
                    const on = ri === at.r && ci === at.c;
                    const inRange = ri >= box.r0 && ri <= box.r1 && ci >= box.c0 && ci <= box.c1;
                    const editing = edit?.id === row.id && edit.key === col.key;
                    const rolled = roll && roll.id === row.id && roll.key === col.key ? roll : null;
                    return (
                      <div
                        key={col.key}
                        role={col.rowheader ? "rowheader" : "gridcell"}
                        data-cell={`${ri}:${ci}`}
                        data-col={col.key}
                        tabIndex={on ? 0 : -1}
                        aria-selected={inRange}
                        onFocus={(e) => e.target === e.currentTarget && !on && !dragging.current && (setAnchor(null), setCur({ r: ri, c: ci }))}
                        onKeyDown={(e) => e.target === e.currentTarget && onKey(e, ri, ci)}
                        onPointerDown={(e) => press(e, ri, ci)}
                        onPointerEnter={() => over(ri, ci)}
                        onDoubleClick={() => startEdit(ri, ci)}
                        className={cn(
                          "relative flex min-w-0 items-center gap-1.5 overflow-hidden border-e border-[var(--ns-line-soft)] bg-[var(--ns-panel)] px-2.5 [transition:background-color_var(--ns-time-fast)] group-hover/gr:bg-[color-mix(in_oklab,var(--ns-hover)_100%,var(--ns-panel))] text-[length:var(--ns-text-small)] text-[var(--ns-ink)] outline-hidden select-none last:border-e-0",
                          rowH,
                          col.align === "end" && "justify-end tabular-nums",
                          tone === "ink" && many && inRange && "bg-[var(--ns-selected)]!",
                          cellClassName,
                        )}
                        style={sticky(ci)}
                      >
                        {editing ? (
                          <input
                            autoFocus
                            aria-label={col.label}
                            value={edit.value}
                            onChange={(e) => setEdit({ ...edit, value: e.target.value })}
                            onBlur={() => finishEdit(true)}
                            onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
                            onKeyDown={(e) => {
                              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                              if (e.key === "Enter") return e.preventDefault(), finishEdit(true, { r: e.shiftKey ? -1 : 1, c: 0 });
                              if (e.key === "Tab") return e.preventDefault(), finishEdit(true, { r: 0, c: e.shiftKey ? -1 : 1 });
                              if (e.key === "Escape") return e.preventDefault(), e.stopPropagation(), finishEdit(false);
                            }}
                            className={cn(
                              "absolute inset-0 z-[3] min-w-0 rounded-[var(--ns-radius-xs)] bg-[var(--ns-raised)] px-2.5 text-[length:var(--ns-text-small)] text-[var(--ns-ink)] shadow-[inset_0_0_0_2px_var(--gr-ring),var(--ns-shadow-float)] pointer-coarse:text-[length:var(--ns-text-input)] outline-hidden select-text",
                              col.align === "end" && "text-end tabular-nums",
                            )}
                          />
                        ) : (
                          <span key={rolled ? rolled.n : 0} data-ns-moves={rolled ? "" : undefined} className={cn("flex min-w-0 flex-1 items-center gap-1.5 truncate", col.align === "end" && "justify-end", rolled && ROLL[rolled.dir])}>
                            {col.cell(row)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            ))}
            {!failed && w1 < rows.length && <div aria-hidden data-slot="grid-space" style={{ height: (rows.length - w1) * wh }} />}
          </div>
          {rows.length > 0 && (
            <div
              ref={ring}
              aria-hidden
              data-slot="grid-cursor"
              data-ns-glide=""
              className="pointer-events-none absolute start-0 top-0 z-[3] h-[var(--gr-h)] w-[var(--gr-w)] [transform:translate(var(--gr-x),var(--gr-y))] opacity-[var(--gr-on,0)] [transition:transform_var(--ns-time-fast)_var(--ns-ease-in-out),width_var(--ns-time-fast)_var(--ns-ease-in-out),height_var(--ns-time-fast)_var(--ns-ease-in-out),opacity_var(--ns-time-fast)]"
            >
              {(many || inside) && !edit && columns.some(editable) && (
                <span
                  data-slot="grid-fill"
                  onPointerDown={fillDrag}
                  className="pointer-events-auto absolute -end-1 -bottom-1 size-2 cursor-crosshair rounded-[var(--ns-radius-xs)] bg-[var(--ns-signal)] shadow-[0_0_0_1.5px_var(--ns-panel)] touch-none"
                />
              )}
            </div>
          )}
          {fillRect && (
            <div aria-hidden data-slot="grid-fill-preview" className="pointer-events-none absolute z-[3] rounded-[var(--ns-radius-xs)] border border-dashed border-[var(--ns-signal)] bg-[color-mix(in_oklab,var(--ns-signal-wash)_50%,transparent)]" style={fillRect} />
          )}
        </div>
      </div>
    </div>
  );
}) as <R extends GridRow>(props: GridProps<R> & React.RefAttributes<HTMLDivElement>) => React.ReactElement | null;

export { Grid };
