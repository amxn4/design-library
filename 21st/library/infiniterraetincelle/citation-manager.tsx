"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  BookMarked,
  Check,
  Copy,
  FileText,
  Globe,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type CitationStyle = "apa" | "mla" | "chicago";
export type ReferenceType = "book" | "article" | "website" | "chapter";

export type Reference = {
  id: string;
  type: ReferenceType;
  authors: string;
  title: string;
  year: number;
  publisher: string;
  container: string;
  pages: string;
  url: string;
};

export type CitationManagerProps = React.ComponentProps<"div"> & {
  references: Reference[];
  title?: string;
  defaultStyle?: CitationStyle;
  onSave?: (references: Reference[]) => void;
};

const STYLES: { id: CitationStyle; label: string }[] = [
  { id: "apa", label: "APA" },
  { id: "mla", label: "MLA" },
  { id: "chicago", label: "Chicago" },
];

const TYPES: { id: ReferenceType; label: string }[] = [
  { id: "book", label: "Book" },
  { id: "article", label: "Article" },
  { id: "chapter", label: "Chapter" },
  { id: "website", label: "Website" },
];

function firstName(authors: string) {
  const part = authors.split(/;| and /i)[0]?.trim() ?? "";
  return part.includes(",") ? part.split(",")[0].trim() : part.split(/\s+/).slice(-1)[0] ?? "";
}

function formatReference(ref: Reference, style: CitationStyle) {
  const authors = ref.authors.trim() || "Unknown author";
  if (style === "mla") {
    return `${authors}. “${ref.title}.”${ref.container ? ` ${ref.container},` : ""} ${ref.year}.`;
  }
  if (style === "chicago") {
    return `${authors}. ${ref.title}.${ref.publisher ? ` ${ref.publisher},` : ""} ${ref.year}.`;
  }
  return `${authors} (${ref.year}). ${ref.title}.${ref.container ? ` ${ref.container}.` : ""}${ref.publisher ? ` ${ref.publisher}.` : ""}`;
}

function inText(ref: Reference, style: CitationStyle) {
  const name = firstName(ref.authors) || "Author";
  if (style === "mla") return `(${name} ${String(ref.year).slice(-2)})`;
  if (style === "chicago") return `(${name} ${ref.year})`;
  return `(${name}, ${ref.year})`;
}

function emptyReference(): Reference {
  return {
    id: `ref-${Date.now()}`,
    type: "book",
    authors: "",
    title: "",
    year: new Date().getFullYear(),
    publisher: "",
    container: "",
    pages: "",
    url: "",
  };
}

export function CitationManager({
  references,
  title = "Citation manager",
  defaultStyle = "apa",
  onSave,
  className,
  ...props
}: CitationManagerProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<Reference[]>(references);
  const [style, setStyle] = React.useState<CitationStyle>(defaultStyle);
  const [selectedId, setSelectedId] = React.useState<string | null>(references[0]?.id ?? null);
  const [draft, setDraft] = React.useState<Reference | null>(
    references[0] ? structuredClone(references[0]) : null,
  );
  const [isNew, setIsNew] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<ReferenceType | "all">("all");
  const [lastDeleted, setLastDeleted] = React.useState<Reference | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const visible = list
    .filter(
      (ref) =>
        typeFilter === "all" || ref.type === typeFilter,
    )
    .filter(
      (ref) =>
        ref.title.toLowerCase().includes(query.trim().toLowerCase()) ||
        ref.authors.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => a.authors.localeCompare(b.authors) || a.year - b.year);

  const bibliography = [...list].sort(
    (a, b) => a.authors.localeCompare(b.authors) || a.year - b.year,
  );

  const duplicate = Boolean(
    draft &&
      draft.title.trim() &&
      list.some(
        (ref) =>
          ref.id !== (isNew ? "" : draft.id) &&
          ref.title.trim().toLowerCase() === draft.title.trim().toLowerCase(),
      ),
  );
  const invalid = Boolean(
    !draft || !draft.authors.trim() || !draft.title.trim() || !draft.year || duplicate,
  );

  const select = (ref: Reference) => {
    setSelectedId(ref.id);
    setDraft(structuredClone(ref));
    setIsNew(false);
  };

  const addNew = () => {
    setDraft(emptyReference());
    setSelectedId(null);
    setIsNew(true);
    setAnnouncement("New reference opened.");
  };

  const saveDraft = () => {
    if (!draft || invalid) return;
    setList((current) =>
      isNew ? [...current, draft] : current.map((ref) => (ref.id === draft.id ? draft : ref)),
    );
    setSelectedId(draft.id);
    setIsNew(false);
    setAnnouncement("Reference saved.");
  };

  const remove = () => {
    if (!draft) return;
    setLastDeleted(draft);
    setList((current) => current.filter((ref) => ref.id !== draft.id));
    setDraft(null);
    setSelectedId(null);
    setAnnouncement("Reference removed.");
  };

  const undoRemove = () => {
    if (!lastDeleted) return;
    setList((current) => [...current, lastDeleted]);
    setDraft(structuredClone(lastDeleted));
    setSelectedId(lastDeleted.id);
    setAnnouncement("Reference restored.");
    setLastDeleted(null);
  };

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setAnnouncement("Citation copied.");
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setAnnouncement("Clipboard access was blocked.");
    }
  };

  const reset = () => {
    setList(references);
    setSelectedId(references[0]?.id ?? null);
    setDraft(references[0] ? structuredClone(references[0]) : null);
    setIsNew(false);
    setQuery("");
    setTypeFilter("all");
    setLastDeleted(null);
    setStyle(defaultStyle);
    setAnnouncement("Library reset.");
  };

  return (
    <div
      data-slot="citation-manager"
      data-style={style}
      data-count={list.length}
      data-selected={selectedId ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <BookMarked className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {list.length} references · {style.toUpperCase()} style ·{" "}
              {list.filter((ref) => ref.type === "website").length} web sources
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div role="radiogroup" aria-label="Citation style" className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
            {STYLES.map((entry) => (
              <label
                key={entry.id}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 transition-colors",
                  style === entry.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <input
                  type="radio"
                  name="citation-style"
                  className="sr-only"
                  checked={style === entry.id}
                  onChange={() => setStyle(entry.id)}
                />
                {entry.label}
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={addNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New reference
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-36 flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title or author"
            aria-label="Search references"
            className="w-full rounded-lg border bg-background py-1 pl-7 pr-2 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div role="radiogroup" aria-label="Reference type" className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-0.5">
          {[{ id: "all" as const, label: "All" }, ...TYPES].map((entry) => (
            <label
              key={entry.id}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 text-[9px] font-medium transition-colors",
                typeFilter === entry.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name="reference-type-filter"
                className="sr-only"
                checked={typeFilter === entry.id}
                onChange={() => setTypeFilter(entry.id)}
              />
              {entry.label}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="flex max-h-[24rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
          {visible.map((ref) => {
            const isSelected = selectedId === ref.id;
            return (
              <button
                key={ref.id}
                type="button"
                onClick={() => select(ref)}
                aria-pressed={isSelected}
                className={cn(
                  "flex flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "border-primary/50 bg-primary/[0.05]" : "border-transparent hover:bg-muted/50",
                )}
              >
                <span className="flex items-center gap-1.5 text-[8px]">
                  <span className="rounded bg-muted px-1 py-px font-semibold uppercase text-muted-foreground">
                    {ref.type}
                  </span>
                  <span className="tabular-nums text-muted-foreground">{ref.year}</span>
                  <span className="ml-auto flex items-center gap-1 text-muted-foreground">
                    <Quote className="size-2.5" aria-hidden="true" />
                    {inText(ref, style)}
                  </span>
                </span>
                <span className="truncate text-[10px] font-medium">{ref.title}</span>
                <span className="truncate text-[9px] text-muted-foreground">{ref.authors}</span>
              </button>
            );
          })}
          {visible.length === 0 ? (
            <p className="px-2 py-8 text-center text-[10px] text-muted-foreground">
              No reference matches this view.
            </p>
          ) : null}
          <AnimatePresence>
            {lastDeleted ? (
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-auto flex items-center justify-between gap-1 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2 py-1"
              >
                <span className="truncate text-[8px] text-amber-800 dark:text-amber-200">
                  {lastDeleted.title} removed
                </span>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex items-center gap-1 rounded border bg-background px-1 py-0.5 text-[8px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Undo2 className="size-2" aria-hidden="true" />
                  Undo
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2.5">
          {draft ? (
            <>
              <div className="flex items-center justify-between gap-1">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {isNew ? "New reference" : "Edit reference"}
                </p>
                <button
                  type="button"
                  onClick={remove}
                  aria-label="Delete reference"
                  className="rounded p-0.5 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-[1fr_5rem] gap-1">
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Authors
                  <input
                    value={draft.authors}
                    onChange={(event) => setDraft({ ...draft, authors: event.target.value })}
                    placeholder="Okafor, Amara; Fischer, Lena"
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Year
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={draft.year}
                    onChange={(event) => setDraft({ ...draft, year: Number(event.target.value) || 0 })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                Title
                <input
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  placeholder="Book or article title"
                  className="rounded border bg-background px-1.5 py-0.5 text-[9px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <div className="grid grid-cols-2 gap-1">
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Type
                  <select
                    value={draft.type}
                    onChange={(event) => setDraft({ ...draft, type: event.target.value as ReferenceType })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {TYPES.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Publisher
                  <input
                    value={draft.publisher}
                    onChange={(event) => setDraft({ ...draft, publisher: event.target.value })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Journal / container
                  <input
                    value={draft.container}
                    onChange={(event) => setDraft({ ...draft, container: event.target.value })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                  Pages
                  <input
                    value={draft.pages}
                    onChange={(event) => setDraft({ ...draft, pages: event.target.value })}
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-0.5 text-[8px] text-muted-foreground">
                URL
                <input
                  value={draft.url}
                  onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                  placeholder="https://"
                  className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>

              {duplicate ? (
                <p className="flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-1 text-[8px] text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="size-2.5" aria-hidden="true" />
                  A reference with this title already exists.
                </p>
              ) : null}

              <div className="rounded-lg border bg-background px-2 py-1.5">
                <p className="text-[8px] uppercase tracking-wide text-muted-foreground">Full citation</p>
                <p className="text-[9px] leading-4">{formatReference(draft, style)}</p>
                <p className="mt-0.5 text-[8px] text-muted-foreground">In text: {inText(draft, style)}</p>
              </div>

              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => copy(draft.id, formatReference(draft, style))}
                  className="inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {copied === draft.id ? <Check className="size-2.5" aria-hidden="true" /> : <Copy className="size-2.5" aria-hidden="true" />}
                  {copied === draft.id ? "Copied" : "Copy citation"}
                </button>
                <button
                  type="button"
                  onClick={saveDraft}
                  disabled={invalid}
                  className="inline-flex items-center gap-1 rounded bg-primary px-2 py-1 text-[9px] font-semibold text-primary-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Check className="size-2.5" aria-hidden="true" />
                  Save reference
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 py-8 text-center">
              <FileText className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-[10px] text-muted-foreground">Select a reference or add a new one.</p>
              <button
                type="button"
                onClick={addNew}
                className="text-[9px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                New reference
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Globe className="size-3" aria-hidden="true" />
            Bibliography · {style.toUpperCase()}
          </h3>
          <button
            type="button"
            onClick={() => copy("bibliography", bibliography.map((ref) => formatReference(ref, style)).join("\n"))}
            className="inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied === "bibliography" ? <Check className="size-2.5" aria-hidden="true" /> : <Copy className="size-2.5" aria-hidden="true" />}
            {copied === "bibliography" ? "Copied" : "Copy all"}
          </button>
        </div>
        <ol className="flex max-h-28 flex-col gap-0.5 overflow-y-auto text-[9px] leading-4">
          {bibliography.map((ref) => (
            <li key={ref.id} className="flex gap-1.5">
              <span className="text-muted-foreground">—</span>
              <span>{formatReference(ref, style)}</span>
            </li>
          ))}
          {bibliography.length === 0 ? (
            <li className="text-[9px] text-muted-foreground">No reference in the library yet.</li>
          ) : null}
        </ol>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Switching style reformats every citation immediately.
        </p>
        <button
          type="button"
          onClick={() => {
            setAnnouncement(`${list.length} references saved.`);
            onSave?.(list);
          }}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Check className="size-2.5" aria-hidden="true" />
          Save library
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default CitationManager;
