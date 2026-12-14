"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * FINE-TUNE CARD — a compact, interactive property inspector
 *
 * A header with an "Adjust" shimmer that flips to an "Edited"
 * check once anything changes, a segmented layout control with
 * a sliding thumb, scrub-able number fields and a Type select
 * with a gliding hover highlight.
 *
 * Number fields scrub: hover the label for an ↔ cursor and drag,
 * focus it and use ←/→/↑/↓ (⇧ for ×10), or type a value and
 * press Enter. The Type menu opens with Enter/Space/↓, moves with
 * ↑/↓, closes with Esc or a click outside.
 *
 * Props
 *   title      card heading
 *   fields     scrub-able number properties, rendered in pairs
 *   options    choices offered in the Type menu
 *   layouts    aria labels for the three layout segments
 *   labels     copy for section labels and status chips
 *   onChange   called with the full editable state on each edit
 *
 * Themed with the shadcn variables (card, muted, popover,
 * border, primary, ring) so light and dark both work.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes ftc-pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@keyframes ftc-shimmer{from{background-position:150% center}to{background-position:-50% center}}
@media (prefers-reduced-motion:reduce){[style*="ftc-pop"],[style*="ftc-shimmer"]{animation:none!important}}
`;

const EASE = "cubic-bezier(0.23,1,0.32,1)";

/** A single scrub-able number property. `value` is the initial value. */
export type FineTuneField = {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
};

/** Copy for the section labels and status chips. */
export type FineTuneCardLabels = {
  layout: string;
  type: string;
  placeholder: string;
  adjust: string;
  edited: string;
};

/** The editable state emitted by `onChange`. `segment` is 0 row, 1 column, 2 grid. */
export type FineTuneState = {
  segment: number;
  values: Record<string, number>;
  type: string | null;
};

export type FineTuneCardProps = {
  /** card heading */
  title: string;
  /** scrub-able number properties, rendered two per row */
  fields: FineTuneField[];
  /** choices offered in the Type menu */
  options: string[];
  /** aria labels for the row / column / grid layout segments */
  layouts?: [string, string, string];
  /** copy for section labels and status chips */
  labels?: Partial<FineTuneCardLabels>;
  /** called with the full editable state whenever the user edits it */
  onChange?: (state: FineTuneState) => void;
  className?: string;
};

const DEFAULT_LABELS: FineTuneCardLabels = {
  layout: "Layout",
  type: "Type",
  placeholder: "Select",
  adjust: "Adjust",
  edited: "Edited",
};

/* ---------- inline atoms ---------- */

/** One hover layer that glides between `[data-menu-row]` children. */
function GlideMenu({ children, className = "", highlightClassName = "" }: { children: ReactNode; className?: string; highlightClassName?: string }) {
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
      onMouseOver={(e) => moveTo(e.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(e) => moveTo(e.target)}
      onBlurCapture={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setVisible(false);
      }}
      className={`group/glide relative ${className}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 ${highlightClassName}`}
        style={{
          top: box?.top ?? 0,
          height: box?.height ?? 0,
          opacity: box && visible ? 1 : 0,
          transition: `top 220ms ${EASE}, height 220ms ${EASE}, opacity 150ms ease`,
        }}
      />
      {children}
    </div>
  );
}

function ScrubField({ field, value, onChange }: { field: FineTuneField; value: number; onChange: (v: number) => void }) {
  const { label, min, max, step = 1, suffix } = field;
  const drag = useRef<{ x: number; v: number } | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  const active = value !== field.value;

  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/[^\d.-]/g, ""));
    if (draft.trim() !== "" && !Number.isNaN(n)) onChange(clamp(n));
    setDraft(null);
  };

  return (
    <label
      className={`flex h-[26px] min-w-0 items-center gap-1 rounded-md py-1 pl-0.5 pr-1 transition-[background-color,box-shadow] duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
        active ? "bg-primary/[0.07] ring-1 ring-primary/50 dark:bg-primary/10" : "bg-muted"
      }`}
    >
      <span
        role="slider"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, v: value };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          onChange(clamp(drag.current.v + ((e.clientX - drag.current.x) / 2) * step));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const mult = e.shiftKey ? 10 : 1;
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            onChange(clamp(value + step * mult));
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            onChange(clamp(value - step * mult));
          } else if (e.key === "Home") {
            e.preventDefault();
            onChange(min);
          } else if (e.key === "End") {
            e.preventDefault();
            onChange(max);
          }
        }}
        className="flex h-full shrink-0 cursor-ew-resize touch-none select-none items-center rounded-[4px] px-1 text-[13.5px] text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      >
        {label}
      </span>
      <input
        inputMode="numeric"
        value={draft ?? String(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commit();
            e.currentTarget.blur();
          } else if (e.key === "Escape") {
            setDraft(null);
            e.currentTarget.blur();
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            setDraft(null);
            onChange(clamp(value + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1)));
          }
        }}
        aria-label={`${label} value`}
        className="min-w-0 flex-1 bg-transparent text-[13.5px] tabular-nums rounded-sm text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40"
      />
      {suffix && <span className="shrink-0 pr-0.5 text-[13px] text-muted-foreground">{suffix}</span>}
    </label>
  );
}

function SegmentIcon({ kind }: { kind: number }) {
  const dot = "size-[6px] rounded-[2px] border-[1.2px] border-current";
  if (kind === 0) return <span className="flex gap-0.5">{[0, 1, 2].map((i) => <span key={i} className={dot} />)}</span>;
  if (kind === 1) return <span className="flex flex-col gap-0.5">{[0, 1].map((i) => <span key={i} className={dot} />)}</span>;
  return <span className="grid grid-cols-2 gap-0.5">{[0, 1, 2, 3].map((i) => <span key={i} className={dot} />)}</span>;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

/* ---------- card ---------- */

export default function FineTuneCard({
  title,
  fields,
  options,
  layouts = ["Row layout", "Column layout", "Grid layout"],
  labels,
  onChange,
  className = "",
}: FineTuneCardProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [seg, setSeg] = useState(0);
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(fields.map((f) => [f.key, f.value])));
  const [type, setType] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const emit = (next: Partial<FineTuneState>) => onChange?.({ segment: seg, values, type, ...next });

  const selectSeg = (i: number) => {
    setSeg(i);
    emit({ segment: i });
  };
  const setValue = (key: string, v: number) => {
    if (values[key] === v) return;
    const next = { ...values, [key]: v };
    setValues(next);
    emit({ values: next });
  };
  const selectType = (value: string) => {
    setType(value);
    setMenuOpen(false);
    triggerRef.current?.focus();
    emit({ type: value });
  };

  /* focus the selected (or first) row when the menu opens; close on outside click */
  useEffect(() => {
    if (!menuOpen) return;
    const rows = menuRef.current?.querySelectorAll<HTMLButtonElement>("[data-menu-row]");
    const index = Math.max(0, options.indexOf(type ?? ""));
    rows?.[index]?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMenuKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const rows = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("[data-menu-row]") ?? []);
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      rows[(at + d + rows.length) % rows.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      rows[e.key === "Home" ? 0 : rows.length - 1]?.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setMenuOpen(false);
      if (e.key === "Escape") triggerRef.current?.focus();
    }
  };

  const onSegKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
    selectSeg(next);
    (e.currentTarget.parentElement?.querySelectorAll("button")[next] as HTMLButtonElement | undefined)?.focus();
  };

  const changed = fields.some((f) => values[f.key] !== f.value);
  const done = seg !== 0 || changed || type !== null;

  return (
    <div
      className={`relative w-full max-w-[324px] rounded-xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_16px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_24px_-6px_rgba(0,0,0,0.5)] ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* header */}
      <div className="flex h-10 items-center justify-between border-b border-border px-3">
        <span className="truncate text-[14.5px] font-medium text-foreground">{title}</span>
        <span aria-live="polite" className="shrink-0">
          {done ? (
            <span
              key="edited"
              className="flex items-center gap-1.5 text-[13.5px] font-medium text-emerald-600 dark:text-emerald-400"
              style={{ animation: `ftc-pop 250ms ${EASE} both` }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              {text.edited}
            </span>
          ) : (
            <span key="adjust" className="flex items-center gap-1.5">
              <span className="flex size-[18px] items-center justify-center rounded-[5px] border border-primary/20 bg-primary/[0.07] text-primary dark:bg-primary/10">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
                </svg>
              </span>
              <span
                className="bg-gradient-to-r from-muted-foreground via-foreground to-muted-foreground bg-clip-text text-[13.5px] font-medium text-transparent"
                style={{ backgroundSize: "200% 100%", animation: "ftc-shimmer 1.6s linear infinite" }}
              >
                {text.adjust}
              </span>
            </span>
          )}
        </span>
      </div>

      {/* layout section */}
      <div className="flex flex-col gap-2 border-b border-border p-3">
        <p className="text-[14px] font-medium text-foreground">{text.layout}</p>
        <div role="radiogroup" aria-label={text.layout} className="relative grid grid-cols-3 rounded-lg bg-muted p-0.5">
          <span
            aria-hidden
            className="absolute inset-y-0.5 rounded-md bg-background shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-border transition-transform duration-300 dark:bg-foreground/[0.12] dark:ring-white/10"
            style={{ width: "calc((100% - 4px) / 3)", left: 2, transform: `translateX(${seg * 100}%)`, transitionTimingFunction: EASE }}
          />
          {layouts.map((name, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-label={name}
              aria-checked={i === seg}
              tabIndex={i === seg ? 0 : -1}
              onClick={() => selectSeg(i)}
              onKeyDown={(e) => onSegKey(e, i)}
              className={`relative z-10 flex h-6 items-center justify-center rounded-md transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                i === seg ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <SegmentIcon kind={i} />
            </button>
          ))}
        </div>
        {chunk(fields, 2).map((pair, ri) => (
          <div key={ri} className="grid min-w-0 grid-cols-2 gap-2">
            {pair.map((f) => (
              <ScrubField key={f.key} field={f} value={values[f.key]} onChange={(v) => setValue(f.key, v)} />
            ))}
          </div>
        ))}
      </div>

      {/* type select */}
      <div className="flex items-center justify-between p-2.5 pl-3">
        <span className="text-[13.5px] text-muted-foreground">{text.type}</span>
        <div ref={wrapRef} className="relative w-[120px]">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setMenuOpen(true);
              }
            }}
            className={`flex h-[26px] w-full items-center justify-between rounded-md border bg-background py-1 pl-2 pr-1 text-left transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-foreground/[0.04] ${
              menuOpen ? "border-primary/60" : "border-border"
            }`}
          >
            <span className={`truncate text-[13.5px] ${type ? "text-foreground" : "text-muted-foreground"}`}>{type ?? text.placeholder}</span>
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="shrink-0 text-muted-foreground transition-transform duration-200"
              style={{ transform: menuOpen ? "rotate(180deg)" : "rotate(0)" }}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {menuOpen && (
            <div
              ref={menuRef}
              role="menu"
              aria-label={text.type}
              onKeyDown={onMenuKey}
              className="absolute bottom-8 right-0 z-20 w-[120px] rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-[0_8px_24px_-6px_rgba(0,0,0,0.16),0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
              style={{ animation: `ftc-pop 200ms ${EASE} both`, transformOrigin: "bottom right" }}
            >
              <GlideMenu className="flex flex-col gap-px" highlightClassName="rounded-[6px] bg-accent">
                {options.map((item) => (
                  <button
                    key={item}
                    data-menu-row
                    type="button"
                    role="menuitemradio"
                    aria-checked={item === type}
                    onClick={() => selectType(item)}
                    className={`relative z-10 flex h-[26px] w-full items-center justify-between rounded-[6px] px-2 text-left text-[14px] text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40 ${
                      item === type ? "bg-accent group-hover/glide:bg-transparent" : ""
                    }`}
                  >
                    {item}
                    {item === type && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="text-muted-foreground">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                ))}
              </GlideMenu>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
