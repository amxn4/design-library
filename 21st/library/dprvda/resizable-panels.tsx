"use client";

import { useMessages } from "../../runtime/localization";
import { useDrag } from "../../hooks/use-drag";
import { english as englishMessages } from "./messages";
import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { cn } from "../../lib/utils";
import styles from "./resizable-panels.module.css";

export interface ResizablePanelProps {
  ref?: Ref<HTMLDivElement>;
  style?: CSSProperties;
  id: string;
  /** The pane's accessible name, also used by its divider: "Resize Editor". */
  label: string;
  /** Share of the space at first, in percent. Shares are normalised to 100. */
  defaultSize?: number;
  /** Smallest size in px. Default 80. */
  minSize?: number;
  /** Largest size in px. */
  maxSize?: number;
  /** Dragging well past the minimum (or Enter on its divider) folds it away. */
  collapsible?: boolean;
  className?: string;
  children: ReactNode;
}

/** One pane. It only carries settings; ResizablePanels lays it out. */
export function ResizablePanel({ children }: ResizablePanelProps) {
  return <>{children}</>;
}

export type ResizablePanelsClassNames = Partial<Record<"root" | "panel" | "divider" | "grip", string>>;
export interface ResizablePanelsProps {
  ref?: Ref<HTMLDivElement>;
  style?: CSSProperties;
  classNames?: ResizablePanelsClassNames;
  /** The split's name, e.g. "Mail". */
  label: string;
  direction?: "horizontal" | "vertical";
  /** Sizes in percent after each change (drag end, key press). */
  onLayoutChange?: (sizes: number[]) => void;
  /** Remember sizes in localStorage under this key. */
  storageKey?: string;
  className?: string;
  children: ReactNode;
}

const STEP = 5;

/**
 * Panes that trade space across draggable dividers. A divider is a focusable separator: ← → (↑ ↓ when stacked) move it
 * by 5%, Home and End go to the limits, Enter folds a collapsible pane, a double-click restores the starting sizes.
 */
export function ResizablePanels({
  label,
  direction = "horizontal",
  onLayoutChange,
  storageKey,
  className,
  classNames,
  style,
  ref,
  children,
}: ResizablePanelsProps) {
  const i18n = useMessages("resizable-panels", englishMessages);

  const panels = Children.toArray(children).filter((c): c is ReactElement<ResizablePanelProps> => isValidElement(c));
  const defaults = (() => {
    const raw = panels.map((p) => p.props.defaultSize ?? 100 / panels.length);
    const sum = raw.reduce((a, b) => a + b, 0);
    return raw.map((r) => (r / sum) * 100);
  })();
  const [sizes, setSizes] = useState<number[]>(() => {
    if (storageKey && typeof window !== "undefined")
      try {
        const v = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (Array.isArray(v) && v.length === panels.length) return v;
      } catch {
        /* ignore */
      }
    return defaults;
  });
  const [total, setTotal] = useState(0);
  const [dragging, setDragging] = useState(false);
  // panes the person unfolded while the room was too small for them: the room does not fold them again
  const [kept, setKept] = useState<ReadonlySet<string>>(() => new Set());
  const box = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(box, ref);
  const restore = useRef<number[]>([]); // sizes before a fold, per pane
  const drag = useRef<{ i: number; start: number; from: number[] } | null>(null);
  const horizontal = direction === "horizontal";

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setTotal(horizontal ? el.clientWidth : el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [horizontal]);
  // once the room holds every open pane again, the room's folds (and the panes kept from them) are forgotten
  const roomy = total > 0 && panels.reduce((n, p, i) => n + (sizes[i] > 0 ? (p.props.minSize ?? 80) : 0), 0) <= total;
  useEffect(() => {
    if (roomy) setKept((k) => (k.size ? new Set() : k));
  }, [roomy]);
  const commit = (next: number[]) => {
    setSizes(next);
    onLayoutChange?.(next);
    if (storageKey)
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* storage blocked */
      }
  };
  useEffect(() => {
    if (sizes.length !== panels.length) setSizes(defaults);
  }, [panels.length]); // eslint-disable-line react-hooks/exhaustive-deps -- panes added or removed

  const pct = (px: number) => (total ? (px / total) * 100 : 0);
  const minPx = panels.map((p) => p.props.minSize ?? 80);
  // Fold by rank: when the room cannot hold every open pane at its minimum, collapsible panes fold away (first ones
  // first) until it can; they come back as the room grows. Not stored: the sizes the person chose stay as they were.
  const folded = new Set<number>();
  if (total) {
    const need = () => panels.reduce((n, _, i) => n + (sizes[i] > 0 && !folded.has(i) ? minPx[i] : 0), 0);
    for (let i = 0; i < panels.length && need() > total; i++)
      if (panels[i].props.collapsible && sizes[i] > 0 && !kept.has(panels[i].props.id)) folded.add(i);
  }
  // what is shown: a folded pane's share goes to its nearest open neighbour
  const shown = sizes.map((v, i) => (folded.has(i) ? 0 : v));
  for (const i of folded) {
    const to =
      [...shown.keys()].slice(i + 1).find((j) => shown[j] > 0) ?? [...shown.keys()].reverse().find((j) => shown[j] > 0);
    if (to !== undefined) shown[to] += sizes[i];
  }
  // a room still too small for the open panes' minimums shares it out in proportion, instead of spilling
  const openMin = panels.reduce((n, _, i) => n + (shown[i] > 0 ? minPx[i] : 0), 0);
  const squeeze = total && openMin > total ? total / openMin : 1;
  const minOf = (i: number) => pct(minPx[i] * squeeze);
  const maxOf = (i: number) => (panels[i]?.props.maxSize ? pct(panels[i].props.maxSize!) : 100);
  /** Moves the divider after pane i by `delta` percent, within both neighbours' limits; folds or unfolds collapsibles. */
  const shift = (from: number[], i: number, delta: number) => {
    const next = [...from];
    const pair = from[i] + from[i + 1];
    let a = from[i] + delta;
    const foldA = panels[i].props.collapsible,
      foldB = panels[i + 1].props.collapsible;
    if (foldA && a < minOf(i) / 2) a = 0;
    else if (foldB && pair - a < minOf(i + 1) / 2) a = pair;
    else a = Math.min(Math.max(a, minOf(i)), maxOf(i), pair - minOf(i + 1));
    a = Math.max(0, Math.min(pair, a));
    next[i] = a;
    next[i + 1] = pair - a;
    return next;
  };

  // One shared drag (BUILDING §7) for every divider of this group: a press on one of its own dividers (never a nested
  // group's) starts from what is shown (a pane the room folded stays folded in what the drag commits); a release
  // commits; Escape puts the sizes back uncommitted; a finger drags along the divider's axis, the page keeps the other.
  const dividerAt = (target: EventTarget | null) => {
    const d = (target as Element | null)?.closest?.<HTMLElement>("[data-slot=resizable-divider]");
    return d && d.closest("[data-slot=resizable-panels]") === box.current ? Number(d.dataset.index) : -1;
  };
  useDrag(
    box,
    {
      onPress: (p, e) => {
        const i = dividerAt(e.target);
        if (i < 0 || e.button !== 0) return false;
        drag.current = { i, start: horizontal ? p.x : p.y, from: shown };
        setDragging(true);
      },
      onMove: (p) => {
        const d = drag.current;
        if (!d) return;
        const rtl = horizontal && getComputedStyle(box.current!).direction === "rtl";
        const delta = pct((horizontal ? p.x : p.y) - d.start) * (rtl ? -1 : 1);
        setSizes(shift(d.from, d.i, delta));
      },
      onEnd: () => {
        if (!drag.current) return;
        drag.current = null;
        setDragging(false);
        commit(sizes);
      },
      onTap: () => {
        drag.current = null;
        setDragging(false);
      },
      onAbandon: () => {
        drag.current = null;
        setDragging(false);
      },
      onCancel: () => {
        const d = drag.current;
        if (!d) return;
        drag.current = null;
        setDragging(false);
        setSizes(d.from);
      },
    },
    { axis: horizontal ? "x" : "y" },
  );
  const fold = (i: number) => {
    const target = panels[i].props.collapsible ? i : panels[i + 1].props.collapsible ? i + 1 : -1;
    if (target < 0) return;
    const other = target === i ? i + 1 : i;
    // folded by the room: unfolding it keeps it open (the other panes give way) until the room is big enough again
    if (folded.has(target)) {
      setKept((k) => new Set([...k, panels[target].props.id]));
      return;
    }
    const next = [...sizes];
    if (sizes[target] > 0) {
      restore.current[target] = sizes[target];
      next[other] += sizes[target];
      next[target] = 0;
    } else {
      const back = restore.current[target] ?? Math.max(minOf(target), 20);
      next[target] = back;
      next[other] -= back;
    }
    commit(next);
  };
  const onKey = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const back = horizontal
      ? getComputedStyle(e.currentTarget).direction === "rtl"
        ? "ArrowRight"
        : "ArrowLeft"
      : "ArrowUp";
    const fwd = horizontal ? (back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft") : "ArrowDown";
    const big = e.shiftKey ? STEP * 2 : STEP;
    const map: Record<string, () => number[] | null> = {
      [back]: () => shift(shown, i, -big),
      [fwd]: () => shift(shown, i, big),
      Home: () => shift(shown, i, -100),
      End: () => shift(shown, i, 100),
      Enter: () => {
        fold(i);
        return null;
      },
    };
    const run = map[e.key];
    if (!run) return;
    e.preventDefault();
    const next = run();
    if (next) commit(next);
  };

  return (
    <div
      ref={attach}
      style={style}
      role="group"
      aria-label={label}
      data-slot="resizable-panels"
      data-direction={direction}
      data-dragging={dragging ? "" : undefined}
      className={cn(
        "flex h-full w-full overflow-hidden",
        horizontal ? "flex-row" : "flex-col",
        classNames?.root,
        className,
      )}
    >
      {panels.map((panel, i) => (
        <Fragment key={panel.props.id}>
          <div
            ref={panel.props.ref}
            id={`pane-${panel.props.id}`}
            data-slot="resizable-panel"
            role="region"
            aria-label={panel.props.label}
            tabIndex={0}
            data-collapsed={shown[i] === 0 ? "" : undefined}
            data-folded-by-room={folded.has(i) ? "" : undefined}
            inert={shown[i] === 0}
            className={cn(styles.panel, "min-h-0 min-w-0 overflow-auto", classNames?.panel, panel.props.className)}
            style={{
              ...panel.props.style,
              flex: `${shown[i] ?? 0} 1 0px`,
              [horizontal ? "minWidth" : "minHeight"]: shown[i] > 0 && total ? minPx[i] * squeeze : undefined,
            }}
          >
            {panel}
          </div>
          {i < panels.length - 1 && (
            <div
              role="separator"
              tabIndex={0}
              aria-label={i18n("resize", { label: panel.props.label })}
              aria-controls={`pane-${panel.props.id}`}
              aria-orientation={horizontal ? "vertical" : "horizontal"}
              aria-valuenow={Math.round(shown[i] ?? 0)}
              aria-valuemin={0}
              aria-valuemax={100}
              data-index={i}
              onKeyDown={onKey(i)}
              onDoubleClick={() => {
                setKept(new Set());
                commit(defaults);
              }}
              data-slot="resizable-divider"
              data-folded={shown[i] === 0 || shown[i + 1] === 0 ? "" : undefined}
              className={cn(styles.divider, classNames?.divider)}
            >
              <span data-slot="resizable-grip" aria-hidden className={cn(styles.grip, classNames?.grip)} />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}

export default ResizablePanels;
