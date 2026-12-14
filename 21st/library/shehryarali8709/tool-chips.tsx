"use client";

import { useEffect, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";

/* ─────────────────────────────────────────────────────────
 * TOOL CHIPS — an agent run as compact, expandable rows
 *
 * A collapsible run header, then one row per tool call (icon,
 * label, inline chip) that lands one after another. Hovering a
 * row swaps its icon for a chevron; clicking expands what the
 * tool actually did. The run ends with file-diff chips: hover
 * or focus one to preview its diff in a floating popover.
 *
 * Props: header, steps (ToolStep[]), diffs (ToolDiff[] with
 * their preview lines), moreLabel + onMore, stepInterval,
 * onOpenChange, onToggleStep, className.
 *
 * Themed with the shadcn variables (popover, muted, border);
 * diff colours use emerald / rose with dark variants. Esc
 * closes an open diff preview; reduced motion skips entrances.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes tc-up{from{opacity:.35;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes tc-pop{from{opacity:.35;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@keyframes tc-fade{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){[style*="tc-up"],[style*="tc-pop"],[style*="tc-fade"]{animation:none!important}}
`;

const EASE = "cubic-bezier(0.23,1,0.32,1)";

export type ToolIcon = "think" | "write" | "run" | "read" | "search";

export type ToolDetailLine = {
  text: string;
  /** "add" renders the line in the success colour */
  tone?: "add";
};

export type ToolStep = {
  icon: ToolIcon;
  /** what the tool did, e.g. "Write 204 lines" */
  label: string;
  /** the inline chip, e.g. a file name or a command */
  chip: string;
  /** render the chip in monospace */
  mono?: boolean;
  /** render the detail lines in monospace */
  detailMono?: boolean;
  /** lines revealed when the row is expanded */
  detail: ToolDetailLine[];
};

export type ToolDiffLine = { text: string; tone: "add" | "del" | "ctx" };

export type ToolDiff = {
  file: string;
  add: number;
  del: number;
  /** lines shown in the hover preview */
  lines?: ToolDiffLine[];
};

export type ToolChipsProps = {
  /** run summary in the header, e.g. "4 tool calls, 2 messages" */
  header: string;
  steps: ToolStep[];
  /** file-diff chips shown once every step has landed */
  diffs?: ToolDiff[];
  /** trailing link after the diff chips, e.g. "+2 more" */
  moreLabel?: string;
  onMore?: () => void;
  /** ms between rows landing */
  stepInterval?: number;
  /** start with the run expanded */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onToggleStep?: (label: string, open: boolean) => void;
  className?: string;
};

const ICONS: Record<ToolIcon, ReactNode> = {
  think: <path fill="currentColor" stroke="none" d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />,
  write: <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" />,
  run: <path d="M4 17l6-5-6-5M12 19h8" />,
  read: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
};

const ADD = "text-emerald-600 dark:text-emerald-400";
const DEL = "text-rose-600 dark:text-rose-400";

function Svg({ children, size = 16, sw = 2, className = "", style }: { children: ReactNode; size?: number; sw?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} style={style}>
      {children}
    </svg>
  );
}

export default function ToolChips({
  header,
  steps,
  diffs = [],
  moreLabel,
  onMore,
  stepInterval = 500,
  defaultOpen = true,
  onOpenChange,
  onToggleStep,
  className = "",
}: ToolChipsProps) {
  /* the first row is there from the first frame, so the run never looks empty */
  const [step, setStep] = useState(1);
  const [open, setOpen] = useState(defaultOpen);
  const [openRows, setOpenRows] = useState<Set<number>>(new Set());
  /* the preview lives in a body portal so transformed parents can't offset it */
  const [preview, setPreview] = useState<{ file: string; x: number; top?: number; bottom?: number } | null>(null);
  const total = steps.length + 1; // rows, then the diff chips

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((s) => s + 1), stepInterval);
    return () => clearTimeout(t);
  }, [step, total, stepInterval]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPreview(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  const openPreview = (diff: ToolDiff) => (event: SyntheticEvent) => {
    if (!diff.lines?.length) return;
    const chip = (event.currentTarget as Element).closest("[data-diffchip]");
    if (!chip) return;
    const rect = chip.getBoundingClientRect();
    const height = 42 + diff.lines.length * 22;
    const fitsBelow = rect.bottom + 6 + height <= window.innerHeight - 12;
    setPreview({
      file: diff.file,
      x: Math.max(12, Math.min(rect.left, window.innerWidth - 332)),
      ...(fitsBelow ? { top: rect.bottom + 6 } : { bottom: window.innerHeight - rect.top + 6 }),
    });
  };
  const closePreview = (file: string) => () => setPreview((cur) => (cur?.file === file ? null : cur));

  const toggleRow = (index: number, label: string) =>
    setOpenRows((cur) => {
      const next = new Set(cur);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      onToggleStep?.(label, next.has(index));
      return next;
    });

  const active = preview ? diffs.find((d) => d.file === preview.file) : undefined;
  const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className={`w-full max-w-lg rounded-xl border border-border bg-card p-5 text-card-foreground shadow-lg shadow-black/5 ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* run header */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((cur) => { onOpenChange?.(!cur); return !cur; })}
        className={`-mx-1.5 flex w-fit items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm text-muted-foreground transition-colors duration-100 hover:bg-muted hover:text-foreground ${ring}`}
      >
        <Svg size={12} sw={2.2} className="transition-transform duration-200" style={{ transform: open ? "none" : "rotate(-90deg)" }}>
          <path d="M6 9l6 6 6-6" />
        </Svg>
        <span className="tabular-nums">{header}</span>
      </button>

      <div
        className="grid transition-[grid-template-rows,opacity] duration-300"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: EASE }}
      >
        {/* -mx-1 / px-1.5 gives the row hover pills room inside the clip box */}
        <div className="-mx-1 overflow-hidden px-1.5 pb-1" aria-hidden={!open}>
          <ul className="mt-1.5 flex flex-col gap-1">
            {steps.slice(0, step).map((row, index) => {
              const rowOpen = openRows.has(index);
              return (
                <li key={`${row.label}-${index}`} style={{ animation: `tc-up 300ms ${EASE} both` }}>
                  <button
                    type="button"
                    aria-expanded={rowOpen}
                    tabIndex={open ? 0 : -1}
                    onClick={() => toggleRow(index, row.label)}
                    className={`group/row -mx-[3px] flex h-10 w-[calc(100%+6px)] min-w-0 items-center gap-2.5 rounded-lg px-[3px] text-left transition-colors duration-100 hover:bg-muted ${ring}`}
                  >
                    <span className="relative flex size-5 shrink-0 items-center justify-center text-muted-foreground">
                      <Svg className={`transition-opacity duration-100 group-hover/row:opacity-0 group-focus-visible/row:opacity-0 ${rowOpen ? "opacity-0" : ""}`}>
                        {ICONS[row.icon]}
                      </Svg>
                      <Svg
                        size={12}
                        sw={2.2}
                        className={`absolute transition-[opacity,transform] duration-150 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 ${rowOpen ? "opacity-100" : "opacity-0"}`}
                        style={{ transform: rowOpen ? "none" : "rotate(-90deg)" }}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </Svg>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-foreground">{row.label}</span>
                    <span
                      className={`inline-flex h-7 min-w-0 flex-1 items-center truncate rounded-md border border-border/70 bg-muted/60 px-2.5 text-[13px] text-muted-foreground transition-colors duration-100 group-hover/row:bg-background ${row.mono ? "font-mono" : ""}`}
                    >
                      <span className="truncate">{row.chip}</span>
                    </span>
                  </button>

                  <div
                    className="grid transition-[grid-template-rows,opacity] duration-300"
                    style={{ gridTemplateRows: rowOpen ? "1fr" : "0fr", opacity: rowOpen ? 1 : 0, transitionTimingFunction: EASE }}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="mb-1 ml-2 mt-0.5 flex flex-col gap-0.5 border-l border-border py-0.5 pl-3.5">
                        {row.detail.map((line, j) => (
                          <span
                            key={`${line.text}-${j}`}
                            className={`truncate text-[13px] leading-[1.6] ${row.detailMono ? "font-mono" : ""} ${line.tone === "add" ? ADD : "text-muted-foreground"}`}
                          >
                            {line.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* file-diff chips */}
          {step >= total && (diffs.length > 0 || moreLabel) && (
            <div className="mt-3 flex max-w-full flex-wrap gap-2 border-t border-border pt-4">
              {diffs.map((d, i) => (
                <span key={d.file} data-diffchip className="relative max-w-full" onMouseEnter={openPreview(d)} onMouseLeave={closePreview(d.file)}>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    aria-expanded={preview?.file === d.file}
                    aria-label={`${d.file}, ${d.add} added, ${d.del} removed. Show diff`}
                    onFocus={openPreview(d)}
                    onBlur={closePreview(d.file)}
                    className={`inline-flex h-8 max-w-full items-center gap-2 rounded-md border border-border bg-background px-2.5 font-mono text-[13px] text-foreground shadow-sm transition-colors duration-100 hover:bg-muted ${ring}`}
                    style={{ animation: `tc-pop 250ms ${EASE} ${i * 80}ms both` }}
                  >
                    <span className="min-w-0 truncate">{d.file}</span>
                    <span className={`shrink-0 tabular-nums ${ADD}`}>+{d.add}</span>
                    {d.del > 0 && <span className={`shrink-0 tabular-nums ${DEL}`}>−{d.del}</span>}
                  </button>
                </span>
              ))}
              {moreLabel && (
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={onMore}
                  className={`inline-flex h-8 items-center rounded-md px-1.5 font-mono text-[13px] text-muted-foreground underline decoration-transparent underline-offset-2 transition-colors duration-100 hover:text-foreground hover:decoration-current ${ring}`}
                  style={{ animation: `tc-fade 300ms ease-out ${diffs.length * 80}ms both` }}
                >
                  {moreLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {preview && active && typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            className="fixed z-50 w-80 overflow-hidden rounded-[10px] border border-border bg-popover text-popover-foreground shadow-lg"
            style={{
              left: preview.x,
              top: preview.top,
              bottom: preview.bottom,
              animation: `tc-pop 160ms ${EASE} both`,
              transformOrigin: preview.top === undefined ? "bottom left" : "top left",
            }}
          >
            <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
            <div className="flex items-center justify-between gap-2 border-b border-border px-2.5 py-1.5 font-mono text-xs">
              <span className="min-w-0 truncate text-muted-foreground">{active.file}</span>
              <span className="shrink-0 tabular-nums">
                <span className={ADD}>+{active.add}</span>
                {active.del > 0 && <span className={DEL}> −{active.del}</span>}
              </span>
            </div>
            <div className="py-1 font-mono text-xs leading-[1.8]">
              {(active.lines ?? []).map((line, i) => (
                <div
                  key={i}
                  className={`flex gap-2 whitespace-pre px-2.5 ${
                    line.tone === "add" ? `bg-emerald-500/10 ${ADD}` : line.tone === "del" ? `bg-rose-500/10 ${DEL}` : "text-muted-foreground"
                  }`}
                >
                  <span className="w-3 shrink-0 select-none">{line.tone === "add" ? "+" : line.tone === "del" ? "−" : " "}</span>
                  <span className="min-w-0 truncate">{line.text}</span>
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
