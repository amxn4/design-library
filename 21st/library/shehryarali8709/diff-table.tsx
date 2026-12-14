"use client";

import { useEffect, useState, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * DIFF TABLE — review an agent's proposed table edit
 *
 * Reads like a code diff for data: a sign gutter (+ / −) and a
 * colour edge mark every changed row, removed rows are struck
 * through and dimmed, added rows slide in. The proposal plays
 * once on mount and rests on the finished diff.
 *
 * Every changed row is its own control: click it (or its
 * checkbox) to include or exclude that change. The footer
 * keeps a live tally, the net change of the value column, and
 * applies the selection.
 *
 * Props
 *   title      card heading
 *   subtitle   one line under the heading (who proposed what)
 *   avatar     small mark left of the heading (icon or letters)
 *   columns    four headers: name, tag, detail, value
 *   rows       { key, name, tag {label, tone}, detail, value?, change }
 *              change: "remove" | "add" | "keep"
 *   formatValue  renders value cells and the net total
 *   labels     hint / summary / net / apply / applied / toggle copy
 *   onApply    receives the keys of the included changes
 *
 * Themed with the shadcn variables so light and dark both work.
 * Reduced motion jumps straight to the finished diff.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes dt-fade-up{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes dt-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){[data-dt-anim]{animation:none!important;transition:none!important}}
`;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const STAGE_DELAYS = [200, 300];

export type DiffTagTone = "primary" | "neutral" | "success" | "warning" | "danger";

export type DiffRow = {
  key: string;
  name: string;
  tag: { label: string; tone?: DiffTagTone };
  detail: string;
  /** numeric value for the last column; summed into the footer's net change */
  value?: number;
  change: "remove" | "add" | "keep";
};

export type DiffTableLabels = {
  hint: string;
  summary: (removals: number, additions: number) => string;
  net: string;
  apply: (count: number) => string;
  applied: (count: number) => string;
  toggle: (row: DiffRow) => string;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const DEFAULT_LABELS: DiffTableLabels = {
  hint: "Click a change to exclude it",
  summary: (r, a) => `${plural(r, "removal", "removals")} · ${plural(a, "addition", "additions")}`,
  net: "Net",
  apply: (n) => `Apply ${plural(n, "change", "changes")}`,
  applied: (n) => `${plural(n, "change", "changes")} applied`,
  toggle: (row) => `Include ${row.change === "add" ? "adding" : "removing"} ${row.name}`,
};

export type DiffTableProps = {
  title: string;
  subtitle?: string;
  avatar?: ReactNode;
  /** four headers: name, tag, detail, value */
  columns: [string, string, string, string];
  rows: DiffRow[];
  formatValue?: (value: number, signed?: boolean) => string;
  labels?: Partial<DiffTableLabels>;
  onApply?: (keys: string[]) => void;
  className?: string;
};

const DOT_TONES: Record<DiffTagTone, string> = {
  primary: "bg-primary",
  neutral: "bg-muted-foreground",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
};

const defaultFormat = (v: number, signed = false) => `${signed && v > 0 ? "+" : signed && v < 0 ? "−" : ""}${Math.abs(v).toLocaleString()}`;

function Check({ size = 11 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function IncludeBox({ included, tone, label, disabled, onToggle }: {
  included: boolean; tone: "red" | "green"; label: string; disabled: boolean; onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={included}
      aria-label={label}
      disabled={disabled}
      onClick={(event) => { event.stopPropagation(); onToggle(); }}
      data-dt-anim
      className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default ${
        included
          ? tone === "red" ? "bg-rose-500 text-white" : "bg-emerald-500 text-white"
          : "bg-background text-transparent ring-1 ring-inset ring-border"
      }`}
      style={{ animation: `dt-pop 200ms ${EASE} both` }}
    >
      <Check />
    </button>
  );
}

function Tag({ tag }: { tag: DiffRow["tag"] }) {
  return (
    <span className="inline-flex h-[24px] max-w-full items-center gap-1.5 rounded-md border border-border bg-background px-2 text-[13px]">
      <span className={`size-1.5 shrink-0 rounded-full ${DOT_TONES[tag.tone ?? "neutral"]}`} />
      <span className="truncate text-muted-foreground">{tag.label}</span>
    </span>
  );
}

const GRID = "grid grid-cols-[28px_minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_40px] items-center";

export default function DiffTable({
  title,
  subtitle,
  avatar,
  columns,
  rows,
  formatValue = defaultFormat,
  labels,
  onApply,
  className = "",
}: DiffTableProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [stage, setStage] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [edits, setEdits] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(rows.filter((r) => r.change !== "keep").map((r) => [r.key, true])),
  );

  /* 0 plain · 1 removals marked · 2 additions in, finished diff */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStage(STAGE_DELAYS.length); return; }
    if (stage >= STAGE_DELAYS.length) return;
    const timer = setTimeout(() => setStage((s) => s + 1), STAGE_DELAYS[stage]);
    return () => clearTimeout(timer);
  }, [stage]);

  const marked = stage >= 1;
  const settled = stage >= 2;
  const interactive = settled && !accepted;

  const included = rows.filter((r) => r.change !== "keep" && edits[r.key]);
  const removals = included.filter((r) => r.change === "remove").length;
  const additions = included.filter((r) => r.change === "add").length;
  const total = removals + additions;
  const net = included.reduce((sum, r) => sum + (r.change === "add" ? 1 : -1) * (r.value ?? 0), 0);

  const toggle = (key: string) => setEdits((current) => ({ ...current, [key]: !current[key] }));

  return (
    <section
      aria-label={title}
      className={`w-full max-w-[640px] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-20px_rgba(0,0,0,0.22)] ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* header */}
      <div className="flex items-start gap-3 px-5 pb-4 pt-5">
        {avatar && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-[13px] font-semibold text-foreground">
            {avatar}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[13.5px] text-muted-foreground">{subtitle}</p>}
        </div>
        <span
          data-dt-anim
          className="mt-1 hidden shrink-0 text-[12.5px] text-muted-foreground transition-opacity duration-200 sm:block"
          style={{ opacity: interactive ? 1 : 0 }}
        >
          {t.hint}
        </span>
      </div>

      {/* table */}
      <div role="table" aria-label={title} className="border-y border-border">
        <div role="row" className={`${GRID} h-9 border-b border-border bg-muted/40 text-[12px] font-medium uppercase tracking-[0.05em] text-muted-foreground`}>
          <span role="columnheader" aria-hidden />
          {columns.map((h, i) => (
            <span key={h} role="columnheader" className={`px-2 ${i === 3 ? "text-right" : ""}`}>{h}</span>
          ))}
          <span role="columnheader" aria-hidden />
        </div>

        {rows.map((row) => {
          const changed = row.change !== "keep";
          const on = !!edits[row.key];
          const isAdd = row.change === "add";
          const showMark = changed && (isAdd ? settled : marked);
          const live = showMark && on;
          const tone = isAdd ? "green" : "red";

          const rowEl = (
            <div
              role="row"
              onClick={changed && interactive ? () => toggle(row.key) : undefined}
              className={`${GRID} relative min-h-[50px] border-b border-border text-[14px] transition-[background-color] duration-200 last:border-b-0 ${
                live ? (isAdd ? "bg-emerald-500/[0.06]" : "bg-rose-500/[0.06]") : ""
              } ${changed && interactive ? (isAdd ? "cursor-pointer hover:bg-emerald-500/[0.1]" : "cursor-pointer hover:bg-rose-500/[0.1]") : ""}`}
            >
              {/* edge bar */}
              <span
                aria-hidden
                data-dt-anim
                className={`absolute inset-y-0 left-0 w-[3px] origin-top transition-transform duration-300 ${isAdd ? "bg-emerald-500" : "bg-rose-500"}`}
                style={{ transform: live ? "scaleY(1)" : "scaleY(0)", transitionTimingFunction: EASE }}
              />
              {/* sign gutter */}
              <span
                aria-hidden
                className={`text-center font-mono text-[14px] font-semibold transition-colors duration-200 ${
                  live ? (isAdd ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400") : "text-muted-foreground/40"
                }`}
              >
                {changed ? (isAdd ? "+" : "−") : ""}
              </span>
              <span
                role="cell"
                className={`truncate px-2 font-mono text-[13.5px] font-medium transition-[color,opacity] duration-200 ${
                  live && !isAdd ? "text-foreground/60 line-through decoration-rose-500/60" : "text-foreground"
                } ${showMark && !on ? "opacity-60" : ""}`}
              >
                {row.name}
              </span>
              <span role="cell" className={`px-2 transition-opacity duration-200 ${live && !isAdd ? "opacity-50" : ""}`}>
                <Tag tag={row.tag} />
              </span>
              <span
                role="cell"
                className={`truncate px-2 text-muted-foreground transition-colors duration-200 ${live && !isAdd ? "line-through decoration-rose-500/60" : ""}`}
              >
                {row.detail}
              </span>
              <span
                role="cell"
                className={`px-2 text-right font-mono text-[13.5px] tabular-nums transition-colors duration-200 ${
                  live ? (isAdd ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600/80 line-through decoration-rose-500/60 dark:text-rose-400/80") : "text-foreground/80"
                }`}
              >
                {row.value !== undefined ? formatValue(row.value) : ""}
              </span>
              <span role="cell" className="flex justify-center">
                {changed && settled && (
                  <IncludeBox included={on} tone={tone} label={t.toggle(row)} disabled={!interactive} onToggle={() => toggle(row.key)} />
                )}
              </span>
            </div>
          );

          if (!isAdd) return <div key={row.key}>{rowEl}</div>;
          return (
            <div
              key={row.key}
              data-dt-anim
              className="grid transition-[grid-template-rows,opacity] duration-300"
              style={{ gridTemplateRows: settled ? "1fr" : "0fr", opacity: settled ? 1 : 0, transitionTimingFunction: EASE }}
            >
              <div className="overflow-hidden">{rowEl}</div>
            </div>
          );
        })}
      </div>

      {/* footer — the tally follows the row-level selection */}
      <div className="flex min-h-[60px] items-center justify-between gap-3 px-5 py-3" aria-live="polite">
        {!settled ? null : accepted ? (
          <span
            data-dt-anim
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 py-1 pl-1 pr-3 text-[14px] font-medium text-emerald-700 dark:text-emerald-400"
            style={{ animation: `dt-pop 200ms ${EASE} both` }}
          >
            <span className="flex size-[20px] items-center justify-center rounded-full bg-emerald-500 text-white"><Check /></span>
            {t.applied(total)}
          </span>
        ) : (
          <>
            <span data-dt-anim className="flex items-center gap-3 text-[13.5px] tabular-nums text-muted-foreground" style={{ animation: `dt-fade-up 200ms ${EASE} both` }}>
              {t.summary(removals, additions)}
              {rows.some((r) => r.value !== undefined) && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5">
                  {t.net}
                  <span className={`font-mono font-medium ${net < 0 ? "text-emerald-600 dark:text-emerald-400" : net > 0 ? "text-rose-600 dark:text-rose-400" : "text-foreground"}`}>
                    {formatValue(net, true)}
                  </span>
                </span>
              )}
            </span>
            <span data-dt-anim style={{ animation: `dt-fade-up 200ms ${EASE} both` }}>
              <button
                type="button"
                disabled={total === 0}
                onClick={() => { setAccepted(true); onApply?.(included.map((r) => r.key)); }}
                className="inline-flex h-9 select-none items-center justify-center rounded-lg bg-primary px-4 text-[14px] font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[transform,opacity] duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
              >
                {t.apply(total)}
              </button>
            </span>
          </>
        )}
      </div>
    </section>
  );
}
