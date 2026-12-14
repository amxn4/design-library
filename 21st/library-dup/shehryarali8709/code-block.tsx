"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * CODE BLOCK
 * A file viewer that can also show what changed. Pass `code`
 * for a line-numbered listing; add `previousCode` and the
 * block works out the diff itself: old and new line numbers,
 * +/- markers, row tints and the exact words that changed.
 *
 * Props
 *   code           current source (also what Copy copies)
 *   previousCode   earlier source; enables the Code | Diff switch
 *   filename       shown in the header
 *   view / defaultView / onViewChange   "code" | "diff"
 *   labels, onCopy, className
 *
 * Long lines scroll sideways. No highlighter dependency: a
 * small tokenizer covers JS / TS style syntax.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

export type CodeBlockView = "code" | "diff";

export type CodeBlockLabels = { copy: string; copied: string; code: string; diff: string };

export type CodeBlockProps = {
  /** current source; also what Copy puts on the clipboard */
  code: string;
  /** earlier source; the diff is computed from it. Omit to hide the switch */
  previousCode?: string;
  /** file name or path shown in the header */
  filename?: string;
  /** controlled view */
  view?: CodeBlockView;
  /** initial view when uncontrolled */
  defaultView?: CodeBlockView;
  onViewChange?: (view: CodeBlockView) => void;
  labels?: Partial<CodeBlockLabels>;
  /** called with the copied text after a successful copy */
  onCopy?: (text: string) => void;
  className?: string;
};

type Row = {
  type: "ctx" | "add" | "del";
  old?: number;
  cur?: number;
  text: string;
  /** [start, end) of the changed words, when the line was edited rather than added */
  mark?: [number, number];
};

const DEFAULT_LABELS: CodeBlockLabels = { copy: "Copy", copied: "Copied", code: "Code", diff: "Diff" };

const toLines = (source: string) => source.replace(/\n$/, "").split("\n");

/* ---------- diff ---------- */

/* the span that differs between two versions of a line, widened to whole words */
function changedSpan(a: string, b: string): { a: [number, number]; b: [number, number] } | null {
  const max = Math.min(a.length, b.length);
  let start = 0;
  while (start < max && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < max - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  while (start > 0 && /\w/.test(a[start - 1])) start -= 1;
  while (end > 0 && /\w/.test(a[a.length - end])) end -= 1;
  /* mostly different lines read better without a word highlight */
  const shared = a.slice(0, start).trim().length + a.slice(a.length - end).trim().length;
  if (shared < Math.min(a.trim().length, b.trim().length) * 0.5) return null;
  return { a: [start, a.length - end], b: [start, b.length - end] };
}

/* longest-common-subsequence line diff */
function diffLines(before: string[], after: string[]): Row[] {
  const n = before.length;
  const m = after.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      lcs[i][j] = before[i] === after[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const rows: Row[] = [];
  let dels: Row[] = [];
  let adds: Row[] = [];
  const flush = () => {
    /* pair each removed line with the next added line that looks like an edit of it */
    let from = 0;
    for (const del of dels) {
      for (let k = from; k < adds.length; k += 1) {
        const span = changedSpan(del.text, adds[k].text);
        if (!span) continue;
        del.mark = span.a;
        adds[k].mark = span.b;
        from = k + 1;
        break;
      }
    }
    rows.push(...dels, ...adds);
    dels = [];
    adds = [];
  };
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && before[i] === after[j]) {
      flush();
      rows.push({ type: "ctx", old: i + 1, cur: j + 1, text: after[j] });
      i += 1;
      j += 1;
    } else if (i < n && (j >= m || lcs[i + 1][j] >= lcs[i][j + 1])) {
      dels.push({ type: "del", old: i + 1, text: before[i] });
      i += 1;
    } else {
      adds.push({ type: "add", cur: j + 1, text: after[j] });
      j += 1;
    }
  }
  flush();
  return rows;
}

/* ---------- syntax ---------- */

const KEYWORD =
  /^(?:import|from|export|default|async|function|const|let|var|await|return|if|else|for|of|in|while|new|throw|try|catch|finally|type|interface|class|extends)$/;
const LITERAL = /^(?:null|true|false|undefined|\d)/;
const TOKEN = /\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b\d[\d_.]*\b|[A-Za-z_$][\w$]*/g;

function tokenClass(token: string, rest: string): string | undefined {
  if (token.startsWith("//")) return "italic text-muted-foreground";
  if (/^["'`]/.test(token)) return "text-amber-700 dark:text-amber-300";
  if (LITERAL.test(token)) return "text-orange-700 dark:text-orange-300";
  if (KEYWORD.test(token)) return "text-violet-700 dark:text-violet-300";
  if (/^\s*\(/.test(rest)) return "text-sky-700 dark:text-sky-300";
  return undefined;
}

/* colour a line, splitting tokens where the changed-words mark begins and ends */
function renderLine(text: string, mark?: [number, number], markClass = ""): ReactNode {
  const parts: { text: string; cls?: string; at: number }[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at), at: last });
    parts.push({ text: match[0], cls: tokenClass(match[0], text.slice(at + match[0].length)), at });
    last = at + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), at: last });

  const slice = (from: number, to: number) =>
    parts.map((part) => {
      const a = Math.max(from, part.at);
      const b = Math.min(to, part.at + part.text.length);
      return a < b ? (
        <span key={a} className={part.cls}>
          {text.slice(a, b)}
        </span>
      ) : null;
    });

  if (!mark || mark[0] === mark[1]) return slice(0, text.length);
  return (
    <>
      {slice(0, mark[0])}
      <span className={`rounded-[4px] py-0.5 ${markClass}`}>{slice(mark[0], mark[1])}</span>
      {slice(mark[1], text.length)}
    </>
  );
}

const TONE = {
  ctx: { row: "", sign: "text-transparent", num: "text-muted-foreground/70", mark: "", label: "" },
  add: {
    row: "bg-emerald-500/10 dark:bg-emerald-400/10",
    sign: "text-emerald-700 dark:text-emerald-400",
    num: "text-emerald-700 dark:text-emerald-400",
    mark: "bg-emerald-500/25 dark:bg-emerald-400/25",
    label: "added: ",
  },
  del: {
    row: "bg-rose-500/10 dark:bg-rose-400/10",
    sign: "text-rose-700 dark:text-rose-400",
    num: "text-rose-700 dark:text-rose-400",
    mark: "bg-rose-500/25 dark:bg-rose-400/25",
    label: "removed: ",
  },
} as const;

/* segmented Code | Diff switch with a sliding thumb */
function ViewSwitch({
  view,
  labels,
  panelId,
  onChange,
}: {
  panelId: string;
  view: CodeBlockView;
  labels: CodeBlockLabels;
  onChange: (v: CodeBlockView) => void;
}) {
  const options: CodeBlockView[] = ["code", "diff"];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const el = refs.current[options.indexOf(view)];
    if (el) setThumb({ left: el.offsetLeft, width: el.offsetWidth });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, labels.code, labels.diff]);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = view === "code" ? "diff" : "code";
    onChange(next);
    refs.current[options.indexOf(next)]?.focus();
  };

  return (
    <div role="tablist" aria-label="View" onKeyDown={onKeyDown} className="relative flex h-8 items-center rounded-lg bg-muted p-0.5">
      <span
        aria-hidden
        className="absolute inset-y-0.5 rounded-md bg-background shadow-sm ring-1 ring-border transition-[left,width] duration-200 motion-reduce:transition-none"
        style={{ left: thumb?.left ?? 2, width: thumb?.width ?? 0, opacity: thumb ? 1 : 0, transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
      />
      {options.map((v, i) => (
        <button
          key={v}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="tab"
          aria-selected={view === v}
          aria-controls={panelId}
          tabIndex={view === v ? 0 : -1}
          onClick={() => onChange(v)}
          className={`relative z-10 h-7 rounded-md px-3 text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring ${
            view === v ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {v === "code" ? labels.code : labels.diff}
        </button>
      ))}
    </div>
  );
}

export default function CodeBlock({
  code,
  previousCode,
  filename,
  view: viewProp,
  defaultView = "code",
  onViewChange,
  labels,
  onCopy,
  className = "",
}: CodeBlockProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const panelId = useId();
  const hasDiff = previousCode !== undefined;
  const [innerView, setInnerView] = useState<CodeBlockView>(defaultView);
  const view: CodeBlockView = hasDiff ? viewProp ?? innerView : "code";
  const setView = (next: CodeBlockView) => {
    setInnerView(next);
    onViewChange?.(next);
  };

  const diff = useMemo(
    () => (previousCode === undefined ? [] : diffLines(toLines(previousCode), toLines(code))),
    [previousCode, code],
  );
  const rows: Row[] = view === "diff" ? diff : toLines(code).map((line, i) => ({ type: "ctx", cur: i + 1, text: line }));
  const added = diff.filter((row) => row.type === "add").length;
  const removed = diff.filter((row) => row.type === "del").length;

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // clipboard blocked
    }
    setCopied(true);
    onCopy?.(code);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <figure className={`w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lg shadow-black/5 ${className}`}>
      <figcaption className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-muted/40 py-2 pl-5 pr-3">
        {filename && <span className="min-w-0 truncate font-mono text-[13px] font-medium text-foreground">{filename}</span>}
        {hasDiff && (
          <span className="flex shrink-0 gap-2 font-mono text-[13px] tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400"><span className="sr-only">Lines added: </span>+{added}</span>
            <span className="text-rose-700 dark:text-rose-400"><span className="sr-only">Lines removed: </span>−{removed}</span>
          </span>
        )}
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          {hasDiff && <ViewSwitch view={view} labels={text} panelId={panelId} onChange={setView} />}
          <button
            type="button"
            aria-label={copied ? text.copied : text.copy}
            title={copied ? text.copied : text.copy}
            onClick={copy}
            className={`flex size-8 items-center justify-center rounded-lg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring ${
              copied ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {copied ? (
                <path d="M20 6 9 17l-5-5" />
              ) : (
                <>
                  <rect x="9" y="9" width="12" height="12" rx="2.5" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </>
              )}
            </svg>
          </button>
          <span className="sr-only" aria-live="polite">{copied ? text.copied : ""}</span>
        </span>
      </figcaption>

      <div
        id={panelId}
        role={hasDiff ? "tabpanel" : "region"}
        aria-label={filename ?? text.code}
        tabIndex={0}
        className="overflow-x-auto py-3 font-mono text-[13.5px] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="w-max min-w-full">
          {rows.map((row, i) => {
            const tone = TONE[row.type];
            return (
              <div key={`${view}-${i}`} className={`flex ${tone.row}`}>
                <span aria-hidden className={`flex shrink-0 select-none pl-2 text-right text-xs leading-6 tabular-nums ${tone.num}`}>
                  {view === "diff" && <span className="w-8">{row.old}</span>}
                  <span className="w-8">{row.cur}</span>
                </span>
                <span aria-hidden className={`w-8 shrink-0 select-none text-center ${tone.sign}`}>
                  {row.type === "add" ? "+" : row.type === "del" ? "−" : ""}
                </span>
                <code className="whitespace-pre pr-6 font-mono text-foreground">
                  {tone.label && <span className="sr-only">{tone.label}</span>}
                  {renderLine(row.text, row.mark, tone.mark)}
                </code>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
