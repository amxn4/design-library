"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Code2,
  Copy,
  Edit3,
  FileCode2,
  Filter,
  Heart,
  Plus,
  RotateCcw,
  Search,
  Star,
  Tag,
  Trash2,
  Undo2,
  X,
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

export type SnippetLanguage = "typescript" | "javascript" | "css" | "sql" | "bash";

export type CodeSnippet = {
  id: string;
  title: string;
  description: string;
  language: SnippetLanguage;
  tags: string[];
  code: string;
  updatedAt: string;
  favorite: boolean;
};

export type CodeSnippetLibraryProps = React.ComponentProps<"div"> & {
  snippets: CodeSnippet[];
  title?: string;
  description?: string;
};

type SortMode = "recent" | "title" | "language";

const LANGUAGES: SnippetLanguage[] = ["typescript", "javascript", "css", "sql", "bash"];

const LANGUAGE_STYLE: Record<SnippetLanguage, string> = {
  typescript: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  javascript: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  css: "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300",
  sql: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  bash: "border-border bg-muted text-muted-foreground",
};

function CodeBlock({ code }: { code: string }) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-2">
      <pre className="font-mono text-[10px] leading-5">
        <code>
          {lines.map((line, index) => (
            <span key={`${index}-${line}`} className="flex gap-2">
              <span className="w-5 shrink-0 select-none text-right text-muted-foreground/60">{index + 1}</span>
              <span className="whitespace-pre">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function CodeSnippetLibrary({
  snippets: initialSnippets,
  title = "Snippet library",
  description = "Keep the small pieces you reuse every week in one searchable place, with tags, favourites and quick copies.",
  className,
  ...props
}: CodeSnippetLibraryProps) {
  const reduce = useHydratedReducedMotion();
  const [snippets, setSnippets] = React.useState<CodeSnippet[]>(initialSnippets);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialSnippets[0]?.id ?? null);
  const [query, setQuery] = React.useState("");
  const [language, setLanguage] = React.useState<"all" | SnippetLanguage>("all");
  const [tag, setTag] = React.useState("all");
  const [favoritesOnly, setFavoritesOnly] = React.useState(false);
  const [sort, setSort] = React.useState<SortMode>("recent");
  const [copied, setCopied] = React.useState(false);
  const [editing, setEditing] = React.useState<null | { mode: "new" | "edit"; id?: string }>(null);
  const [formTitle, setFormTitle] = React.useState("");
  const [formDescription, setFormDescription] = React.useState("");
  const [formLanguage, setFormLanguage] = React.useState<SnippetLanguage>("typescript");
  const [formTags, setFormTags] = React.useState("");
  const [formCode, setFormCode] = React.useState("");
  const [formError, setFormError] = React.useState("");
  const [undo, setUndo] = React.useState<{ snippet: CodeSnippet; index: number } | null>(null);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const undoTimer = React.useRef<number | null>(null);
  const copyTimer = React.useRef<number | null>(null);
  const searchRef = React.useRef<HTMLInputElement | null>(null);
  const titleRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (editing) titleRef.current?.focus();
  }, [editing]);

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3600);
  };

  const allTags = Array.from(new Set(snippets.flatMap((snippet) => snippet.tags))).sort();
  const selected = snippets.find((snippet) => snippet.id === selectedId) ?? snippets[0] ?? null;
  const favoriteCount = snippets.filter((snippet) => snippet.favorite).length;

  const visible = snippets
    .filter((snippet) => {
      const blob = `${snippet.title} ${snippet.description} ${snippet.tags.join(" ")} ${snippet.code}`.toLowerCase();
      return (
        blob.includes(query.toLowerCase()) &&
        (language === "all" || snippet.language === language) &&
        (tag === "all" || snippet.tags.includes(tag)) &&
        (!favoritesOnly || snippet.favorite)
      );
    })
    .sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "language") return a.language.localeCompare(b.language) || a.title.localeCompare(b.title);
      return 0;
    });

  const openNew = () => {
    setEditing({ mode: "new" });
    setFormTitle("");
    setFormDescription("");
    setFormLanguage("typescript");
    setFormTags("");
    setFormCode("");
    setFormError("");
  };

  const openEdit = () => {
    if (!selected) return;
    setEditing({ mode: "edit", id: selected.id });
    setFormTitle(selected.title);
    setFormDescription(selected.description);
    setFormLanguage(selected.language);
    setFormTags(selected.tags.join(", "));
    setFormCode(selected.code);
    setFormError("");
  };

  const closeEditor = () => {
    setEditing(null);
    setFormError("");
  };

  const saveSnippet = (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!editing) return;
    if (!formTitle.trim()) {
      setFormError("Give the snippet a title.");
      titleRef.current?.focus();
      return;
    }
    if (!formCode.trim()) {
      setFormError("The snippet needs some code.");
      return;
    }
    const tags = Array.from(
      new Set(
        formTags
          .split(",")
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean),
      ),
    );
    if (editing.mode === "new") {
      const snippet: CodeSnippet = {
        id: `snippet-${Date.now()}`,
        title: formTitle.trim(),
        description: formDescription.trim() || "No description yet.",
        language: formLanguage,
        tags,
        code: formCode,
        updatedAt: "Just now",
        favorite: false,
      };
      setSnippets((current) => [snippet, ...current]);
      setSelectedId(snippet.id);
      announce(`${snippet.title} saved.`);
    } else {
      setSnippets((current) =>
        current.map((snippet) =>
          snippet.id === editing.id
            ? {
                ...snippet,
                title: formTitle.trim(),
                description: formDescription.trim() || "No description yet.",
                language: formLanguage,
                tags,
                code: formCode,
                updatedAt: "Just now",
              }
            : snippet,
        ),
      );
      announce(`${formTitle.trim()} updated.`);
    }
    closeEditor();
  };

  const toggleFavorite = (snippet: CodeSnippet) => {
    setSnippets((current) =>
      current.map((entry) => (entry.id === snippet.id ? { ...entry, favorite: !entry.favorite } : entry)),
    );
    announce(snippet.favorite ? `${snippet.title} removed from favourites.` : `${snippet.title} added to favourites.`);
  };

  const copyCode = async (snippet: CodeSnippet) => {
    try {
      await navigator.clipboard.writeText(snippet.code);
    } catch {
      // Clipboard access may be unavailable inside an iframe preview.
    }
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    announce(`${snippet.title} copied.`);
  };

  const removeSnippet = (snippet: CodeSnippet) => {
    const index = snippets.findIndex((entry) => entry.id === snippet.id);
    setSnippets((current) => current.filter((entry) => entry.id !== snippet.id));
    setSelectedId(snippets[Math.min(index, snippets.length - 2)]?.id ?? null);
    setUndo({ snippet, index });
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6000);
    announce(`${snippet.title} deleted.`);
  };

  const undoDelete = () => {
    if (!undo) return;
    setSnippets((current) => {
      const next = [...current];
      next.splice(Math.min(undo.index, next.length), 0, undo.snippet);
      return next;
    });
    setSelectedId(undo.snippet.id);
    setUndo(null);
    announce("Snippet restored.");
  };

  const reset = () => {
    setSnippets(initialSnippets);
    setSelectedId(initialSnippets[0]?.id ?? null);
    setQuery("");
    setLanguage("all");
    setTag("all");
    setFavoritesOnly(false);
    setSort("recent");
    setEditing(null);
    setUndo(null);
    announce("Library reset.");
  };

  return (
    <div
      data-slot="code-snippet-library"
      data-count={snippets.length}
      data-selected={selected?.id ?? ""}
      data-favorites={favoriteCount}
      data-editing={editing ? editing.mode : "none"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Code2 className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New snippet
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search snippets</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, tag or code"
            aria-label="Search snippets"
            className="w-full rounded-lg border border-border bg-background py-1.5 pl-7 pr-12 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border px-1 py-px text-[8px] text-muted-foreground">
            ⌘K
          </span>
        </label>
        <label className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <Filter className="size-3" aria-hidden="true" />
          <span className="sr-only">Filter by language</span>
          <select
            aria-label="Filter by language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as "all" | SnippetLanguage)}
            className="rounded-lg border border-border bg-background px-1.5 py-1.5 text-[10px] capitalize text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All languages</option>
            {LANGUAGES.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <Tag className="size-3" aria-hidden="true" />
          <span className="sr-only">Filter by tag</span>
          <select
            aria-label="Filter by tag"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            className="rounded-lg border border-border bg-background px-1.5 py-1.5 text-[10px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All tags</option>
            {allTags.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <span className="sr-only">Sort snippets</span>
          <select
            aria-label="Sort snippets"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortMode)}
            className="rounded-lg border border-border bg-background px-1.5 py-1.5 text-[10px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="recent">Recently added</option>
            <option value="title">Title</option>
            <option value="language">Language</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => setFavoritesOnly((current) => !current)}
          aria-pressed={favoritesOnly}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            favoritesOnly
              ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Heart className={cn("size-3", favoritesOnly ? "fill-current" : "")} aria-hidden="true" />
          Favourites ({favoriteCount})
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <section className="min-w-0" aria-label="Snippet list">
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {visible.map((snippet) => {
                const active = selected?.id === snippet.id;
                return (
                  <motion.li
                    key={snippet.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(snippet.id)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "w-full rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-background hover:bg-muted/40",
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                          <span className="truncate text-xs font-semibold">{snippet.title}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          {snippet.favorite ? <Star className="size-3 fill-amber-400 text-amber-400" aria-label="Favourite" /> : null}
                          <span className={cn("rounded-full border px-1.5 py-px text-[8px] font-medium uppercase tracking-wide", LANGUAGE_STYLE[snippet.language])}>
                            {snippet.language}
                          </span>
                        </span>
                      </span>
                      <span className="mt-0.5 line-clamp-1 block text-[10px] text-muted-foreground">{snippet.description}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-1">
                        {snippet.tags.slice(0, 3).map((entry) => (
                          <span key={entry} className="rounded-full bg-muted px-1.5 py-px text-[8px] text-muted-foreground">
                            {entry}
                          </span>
                        ))}
                        <span className="ml-auto text-[8px] text-muted-foreground">{snippet.updatedAt}</span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-xs font-medium">No snippet in this view</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Clear the search or add a new one.</p>
            </div>
          ) : null}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-background" aria-label="Snippet detail">
          <AnimatePresence mode="wait" initial={false}>
            {editing ? (
              <motion.form
                key="editor"
                onSubmit={saveSnippet}
                initial={reduce ? false : { opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                className="p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold">{editing.mode === "new" ? "New snippet" : "Edit snippet"}</h4>
                  <button
                    type="button"
                    onClick={closeEditor}
                    aria-label="Close the snippet editor"
                    className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Title
                    <input
                      ref={titleRef}
                      value={formTitle}
                      onChange={(event) => {
                        setFormTitle(event.target.value);
                        setFormError("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") closeEditor();
                        if ((event.metaKey || event.ctrlKey) && event.key === "Enter") saveSnippet();
                      }}
                      className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_120px]">
                    <label className="flex flex-col gap-1 text-[10px] font-medium">
                      Description
                      <input
                        value={formDescription}
                        onChange={(event) => setFormDescription(event.target.value)}
                        className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[10px] font-medium">
                      Language
                      <select
                        value={formLanguage}
                        onChange={(event) => setFormLanguage(event.target.value as SnippetLanguage)}
                        className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {LANGUAGES.map((entry) => (
                          <option key={entry} value={entry}>
                            {entry}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Tags (comma separated)
                    <input
                      value={formTags}
                      onChange={(event) => setFormTags(event.target.value)}
                      placeholder="react, hooks, api"
                      className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Code
                    <textarea
                      value={formCode}
                      onChange={(event) => {
                        setFormCode(event.target.value);
                        setFormError("");
                      }}
                      rows={9}
                      spellCheck={false}
                      className="resize-y rounded-md border border-border bg-muted/30 px-2 py-1.5 font-mono text-[10px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  {formError ? (
                    <p role="alert" className="text-[10px] font-medium text-rose-600 dark:text-rose-300">
                      {formError}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] text-muted-foreground">⌘/Ctrl + Enter saves · Escape closes</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={closeEditor}
                        className="rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Check className="size-3" aria-hidden="true" />
                        Save snippet
                      </button>
                    </div>
                  </div>
                </div>
              </motion.form>
            ) : selected ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                className="p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold">{selected.title}</h4>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{selected.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(selected)}
                      aria-pressed={selected.favorite}
                      aria-label={selected.favorite ? `Remove ${selected.title} from favourites` : `Add ${selected.title} to favourites`}
                      className="grid size-6 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Star className={cn("size-3", selected.favorite ? "fill-amber-400 text-amber-400" : "")} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyCode(selected)}
                      aria-label={`Copy code for ${selected.title}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {copied ? <Check className="size-3 text-emerald-500" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={openEdit}
                      aria-label={`Edit ${selected.title}`}
                      className="grid size-6 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Edit3 className="size-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSnippet(selected)}
                      aria-label={`Delete ${selected.title}`}
                      className="grid size-6 place-items-center rounded-md border border-rose-500/30 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                    >
                      <Trash2 className="size-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <span className={cn("rounded-full border px-1.5 py-px text-[8px] font-medium uppercase tracking-wide", LANGUAGE_STYLE[selected.language])}>
                    {selected.language}
                  </span>
                  {selected.tags.map((entry) => (
                    <span key={entry} className="rounded-full bg-muted px-1.5 py-px text-[8px] text-muted-foreground">
                      {entry}
                    </span>
                  ))}
                  <span className="ml-auto text-[8px] text-muted-foreground">Updated {selected.updatedAt}</span>
                </div>

                <div className="mt-2">
                  <CodeBlock code={selected.code} />
                </div>
              </motion.div>
            ) : (
              <div className="flex h-56 flex-col items-center justify-center gap-1 p-4 text-center">
                <Code2 className="size-5 text-muted-foreground" aria-hidden="true" />
                <p className="text-xs font-medium">No snippet selected</p>
                <p className="text-[10px] text-muted-foreground">Pick one from the list or create a new snippet.</p>
              </div>
            )}
          </AnimatePresence>
        </section>
      </div>

      <AnimatePresence>
        {undo ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Trash2 className="size-3.5 text-rose-500" aria-hidden="true" />
              {undo.snippet.title} deleted
            </span>
            <button
              type="button"
              onClick={undoDelete}
              className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default CodeSnippetLibrary;
