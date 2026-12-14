"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { BookOpen, Check, Plus, Save, Search } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type SegmentStatus = "translated" | "review" | "draft" | "missing";

export type LocaleSegment = {
  id: string;
  /** Stable message key, e.g. "account.menu.title". */
  key: string;
  /** Source string in the original language. */
  source: string;
  /** Current translation. */
  target: string;
  status: SegmentStatus;
  /** Optional soft character limit for the translation. */
  limit?: number;
};

export type GlossaryEntry = {
  /** Term as written in the source language. */
  term: string;
  /** Preferred translation inserted into the target field. */
  translation: string;
};

export type LocalizationEditorProps = React.ComponentProps<"div"> & {
  /** Segments to translate. */
  segments: LocaleSegment[];
  /** Target locale code shown in the header. */
  locale: string;
  /** Source locale code shown in the header. @default "src" */
  sourceLocale?: string;
  /** Glossary terms offered as insert chips. @default [] */
  glossary?: GlossaryEntry[];
  /** Heading. @default "Localization editor" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called with the updated segments when progress is saved. */
  onSave?: (segments: LocaleSegment[]) => void;
};

type Filter = "all" | SegmentStatus;

const FILTERS: Filter[] = ["all", "missing", "draft", "review", "translated"];

const filterLabel = (value: Filter) => value.charAt(0).toUpperCase() + value.slice(1);

const STATUS_META: Record<SegmentStatus, { label: string; dot: string; badge: string }> = {
  translated: { label: "Translated", dot: "bg-primary", badge: "bg-primary/10 text-primary" },
  review: { label: "Needs review", dot: "bg-chart-1", badge: "bg-chart-1/10 text-chart-1" },
  draft: { label: "Draft", dot: "bg-muted-foreground", badge: "bg-muted text-muted-foreground" },
  missing: { label: "Missing", dot: "bg-destructive", badge: "bg-destructive/10 text-destructive" },
};

/**
 * A localization editor with a searchable segment list, status filters and
 * counts, a source and target pane with an optional length limit, glossary
 * insertion, review marking and saved progress. All strings come from props.
 *
 * @requires react, lucide-react
 */
export function LocalizationEditor({
  segments: initialSegments,
  locale,
  sourceLocale = "src",
  glossary = [],
  title = "Localization editor",
  description,
  onSave,
  className,
  ...props
}: LocalizationEditorProps) {
  const [segments, setSegments] = React.useState<LocaleSegment[]>(initialSegments);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [selectedId, setSelectedId] = React.useState(initialSegments[0]?.id ?? "");
  const textareaId = React.useId();
  const filterRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => setSegments(initialSegments), [initialSegments]);

  const counts = React.useMemo(() => {
    const base: Record<Filter, number> = {
      all: segments.length,
      missing: 0,
      draft: 0,
      review: 0,
      translated: 0,
    };
    for (const segment of segments) base[segment.status] += 1;
    return base;
  }, [segments]);

  const progress = segments.length ? Math.round((counts.translated / segments.length) * 100) : 0;

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return segments.filter((segment) => {
      if (filter !== "all" && segment.status !== filter) return false;
      if (!needle) return true;
      return `${segment.key} ${segment.source} ${segment.target}`.toLowerCase().includes(needle);
    });
  }, [segments, query, filter]);

  const selected = segments.find((segment) => segment.id === selectedId) ?? filtered[0] ?? null;
  const overLimit = Boolean(selected?.limit && selected.target.length > selected.limit);

  const updateTarget = (value: string) => {
    if (!selected) return;
    setSegments((current) =>
      current.map((segment) =>
        segment.id === selected.id
          ? { ...segment, target: value, status: value.trim() ? "draft" : "missing" }
          : segment,
      ),
    );
  };

  const mark = (status: "translated" | "review") => {
    if (!selected || !selected.target.trim() || overLimit) return;
    setSegments((current) =>
      current.map((segment) => (segment.id === selected.id ? { ...segment, status } : segment)),
    );
  };

  const insertGlossary = (entry: GlossaryEntry) => {
    if (!selected) return;
    const next = selected.target.trim()
      ? `${selected.target.replace(/\s+$/, "")} ${entry.translation}`
      : entry.translation;
    updateTarget(next);
  };

  const selectFilter = (next: Filter) => {
    setFilter(next);
    setSelectedId("");
    filterRefs.current[FILTERS.indexOf(next)]?.focus();
  };

  const onFilterKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, current: Filter) => {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") return selectFilter(FILTERS[0]);
    if (event.key === "End") return selectFilter(FILTERS[FILTERS.length - 1]);
    const index = FILTERS.indexOf(current);
    const offset = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    selectFilter(FILTERS[(index + offset + FILTERS.length) % FILTERS.length]);
  };

  return (
    <div
      data-slot="localization-editor"
      data-locale={locale}
      data-filter={filter}
      data-progress={progress}
      data-selected={selected?.id ?? ""}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <span className="font-mono">{sourceLocale}</span> →{" "}
            <span className="font-mono">{locale}</span> · {segments.length} strings
          </p>
          {description ? (
            <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="w-full shrink-0 sm:w-48">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium tabular-nums">{progress}%</span>
            <span className="text-muted-foreground">{counts.translated} translated</span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Translation progress"
            className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Filter segments by status" className="flex flex-wrap rounded-lg border bg-muted/40 p-0.5">
          {FILTERS.map((entry, index) => {
            const active = filter === entry;
            return (
              <button
                key={entry}
                ref={(element) => { filterRefs.current[index] = element; }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectFilter(entry)}
                onKeyDown={(event) => onFilterKeyDown(event, entry)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {filterLabel(entry)}
                <span className="text-xs tabular-nums text-muted-foreground">{counts[entry]}</span>
              </button>
            );
          })}
        </div>
        <label className="relative ml-auto min-w-44 flex-1 sm:max-w-64">
          <span className="sr-only">Search segments</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search keys or text"
            className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <section aria-label="Segments" className="flex min-w-0 flex-col gap-1.5">
          <ul className="flex max-h-[24rem] min-w-0 flex-col gap-1 overflow-y-auto pr-0.5">
            {filtered.map((segment) => {
              const meta = STATUS_META[segment.status];
              const active = selected?.id === segment.id;
              return (
                <li key={segment.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(segment.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full min-w-0 flex-col gap-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "border-primary/40 bg-primary/5" : "border-border bg-background hover:bg-muted/50",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
                      <span className="truncate font-mono text-xs text-muted-foreground">{segment.key}</span>
                    </span>
                    <span className="truncate text-sm">{segment.source}</span>
                    <span className="truncate text-xs text-muted-foreground">{segment.target || "—"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {filtered.length === 0 ? (
            <p className="rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              No segment matches this filter or search.
            </p>
          ) : null}
        </section>

        <section aria-label="Segment editor" className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/20 p-3">
          {selected ? (
            <>
              <div className="min-w-0">
                <p className="truncate font-mono text-xs text-muted-foreground">{selected.key}</p>
                <span
                  className={cn(
                    "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    STATUS_META[selected.status].badge,
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", STATUS_META[selected.status].dot)}
                    aria-hidden="true"
                  />
                  {STATUS_META[selected.status].label}
                </span>
              </div>

              <div className="rounded-lg border bg-background px-3 py-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Source · <span className="font-mono">{sourceLocale}</span>
                </p>
                <p className="mt-0.5 text-sm leading-5">{selected.source}</p>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={textareaId} className="text-sm font-medium">Translation · <span className="font-mono">{locale}</span></label>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      overLimit ? "font-semibold text-destructive" : "text-muted-foreground",
                    )}
                  >
                    {selected.target.length}
                    {selected.limit ? ` / ${selected.limit}` : ""}
                  </span>
                </div>
                <textarea
                  id={textareaId}
                  value={selected.target}
                  onChange={(event) => updateTarget(event.target.value)}
                  rows={4}
                  placeholder="Write the translation"
                  className={cn(
                    "resize-y rounded-lg border bg-background px-3 py-2 text-sm leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    overLimit && "border-destructive/60",
                  )}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <BookOpen className="size-3" aria-hidden="true" />
                  Glossary
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {glossary.length === 0 ? (
                    <span className="text-xs text-muted-foreground">No glossary terms.</span>
                  ) : (
                    glossary.map((entry) => (
                      <button
                        key={entry.term}
                        type="button"
                        onClick={() => insertGlossary(entry)}
                        aria-label={`Insert ${entry.translation} for ${entry.term}`}
                        className="inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Plus className="size-3" aria-hidden="true" />
                        {entry.term} → {entry.translation}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t pt-2">
                <button
                  type="button"
                  onClick={() => mark("review")}
                  disabled={!selected.target.trim() || overLimit}
                  className="inline-flex items-center gap-1 rounded-md border bg-background px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                >
                  Needs review
                </button>
                <button
                  type="button"
                  onClick={() => mark("translated")}
                  disabled={!selected.target.trim() || overLimit}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-40"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Mark translated
                </button>
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              Select a segment to start translating.
            </div>
          )}
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3">
        <button
          type="button"
          onClick={() => onSave?.(segments)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <Save className="size-3.5" aria-hidden="true" />
          Save progress
        </button>
      </div>
    </div>
  );
}

export default LocalizationEditor;
