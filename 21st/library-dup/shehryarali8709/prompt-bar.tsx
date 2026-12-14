"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createShader, playSweep, accentChain, ACCENTS } from "glimm";

/* ─────────────────────────────────────────────────────────
 * PROMPT BAR
 * A composer with real controls: attach, @ data sources,
 * / commands, a model picker with a status dot, dictation,
 * and send. Type @ or / to open the menus; ↑↓ + Enter to pick.
 * Variants: "rounded" (card radius) · "pill" (full radius).
 * Picking a model flagged `celebrate` fires a rainbow WebGL
 * sweep across the composer (glimm).
 *
 * Sources, commands, models, file names and the optional
 * self-running walkthrough all come in through props.
 * Themed with the shadcn variables so light and dark work.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes pb-pop{from{opacity:0;transform:scale(.96) translateY(2px)}to{opacity:1;transform:none}}
@keyframes pb-eq{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){[style*="pb-eq"]{animation:none!important}}
`;

const RAINBOW = accentChain([ACCENTS.red, ACCENTS.orange, ACCENTS.yellow, ACCENTS.green, ACCENTS.cyan, ACCENTS.blue, ACCENTS.purple]);

export type PromptSource = {
  key: string;
  name: string;
  desc: string;
  /** icon shown in the @ menu */
  icon?: ReactNode;
  /** picking it adds a file chip instead of an @mention */
  attach?: boolean;
  /** shows a Connect / Connected toggle on the row */
  connect?: boolean;
};

export type PromptCommand = { key: string; name: string; desc: string };

export type PromptModel = {
  key: string;
  name: string;
  tag: string;
  /** CSS background for the status dot */
  dot: string;
  /** fire the rainbow sweep when this model is chosen */
  celebrate?: boolean;
};

export type PromptDemoStep = {
  draft: string;
  active?: number;
  connect?: boolean;
  modelOpen?: boolean;
  model?: string;
  hold: number;
};

export function Icon({ children, size = 15, strokeWidth = 1.8 }: { children: ReactNode; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex h-4 min-w-[18px] items-center justify-center rounded bg-muted px-1 font-mono text-[10px] text-muted-foreground ring-1 ring-border">{children}</kbd>;
}

/* the last @word or /word being typed, if any */
function parseToken(draft: string): { kind: "at" | "slash"; query: string; start: number } | null {
  const match = /(^|\s)([@/])([\w-]*)$/.exec(draft);
  if (!match) return null;
  return { kind: match[2] === "@" ? "at" : "slash", query: match[3].toLowerCase(), start: match.index + match[1].length };
}

export default function PromptBar({
  sources,
  commands,
  models,
  files = ["attachment.pdf"],
  dictationText = "Transcribed from your microphone",
  demoSteps,
  variant = "rounded",
  tall = false,
  placeholder = "Write a message…",
  onSend,
  className = "",
}: {
  sources: PromptSource[];
  commands: PromptCommand[];
  models: PromptModel[];
  /** file names cycled through when the attach row is picked */
  files?: string[];
  /** text that lands after dictation */
  dictationText?: string;
  /** optional self-running walkthrough; any interaction hands control to the user */
  demoSteps?: PromptDemoStep[];
  variant?: "rounded" | "pill";
  /** hero sizing: a multi-line input with controls on their own row */
  tall?: boolean;
  placeholder?: string;
  onSend?: (text: string) => void;
  className?: string;
}) {
  const pill = variant === "pill";
  const [draft, setDraft] = useState("");
  const [dismissed, setDismissed] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [model, setModel] = useState(models[0]);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [active, setActive] = useState(0);
  const [listening, setListening] = useState(false);
  const [auto, setAuto] = useState(Boolean(demoSteps?.length));
  const [autoStep, setAutoStep] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const wide = expanded || tall;
  const [rowBox, setRowBox] = useState<{ top: number; height: number } | null>(null);
  const [engaged, setEngaged] = useState(false);
  const [modelBox, setModelBox] = useState<{ top: number; height: number } | null>(null);
  const [modelHovered, setModelHovered] = useState<number | null>(null);
  const [modelMenuLeft, setModelMenuLeft] = useState(0);
  const [modelMenuBottom, setModelMenuBottom] = useState(0);
  const composerAnchorRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const modelRef = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modelRowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const glimmRef = useRef<HTMLCanvasElement>(null);
  const shaderRef = useRef<ReturnType<typeof createShader> | null>(null);
  const sweepingRef = useRef(false);

  const takeOver = (event: { target: EventTarget | null }) => {
    setAuto(false);
    if (auto && event.target === inputRef.current) setDraft("");
  };

  const token = dismissed ? null : parseToken(draft);
  const menu: "at" | "slash" | null = plusOpen ? "at" : token?.kind ?? null;
  const query = plusOpen ? "" : token?.query ?? "";
  const rows: { key: string; name: string; desc: string }[] =
    menu === "at" ? sources.filter((s) => s.name.toLowerCase().includes(query)) : menu === "slash" ? commands.filter((c) => c.name.slice(1).startsWith(query)) : [];

  useEffect(() => { setActive(0); setEngaged(false); }, [menu, query]);

  useLayoutEffect(() => {
    const target = rowRefs.current[active];
    if (target) setRowBox({ top: target.offsetTop, height: target.offsetHeight });
  }, [menu, query, active, connected, rows.length]);

  const modelIndex = models.findIndex((m) => m.key === model.key);
  useLayoutEffect(() => {
    if (!modelOpen) return;
    const target = modelRowRefs.current[modelHovered ?? modelIndex];
    if (target) setModelBox({ top: target.offsetTop, height: target.offsetHeight });
  }, [modelOpen, modelHovered, modelIndex]);

  useLayoutEffect(() => {
    if (!modelOpen || !composerAnchorRef.current || !modelRef.current) return;
    const anchorRect = composerAnchorRef.current.getBoundingClientRect();
    const triggerRect = modelRef.current.getBoundingClientRect();
    setModelMenuLeft(Math.max(0, Math.min(triggerRect.left - anchorRect.left, anchorRect.width - 176)));
    setModelMenuBottom(anchorRect.bottom - triggerRect.top + 8);
  }, [modelOpen, wide, model.name]);

  useEffect(() => { if (!modelOpen) setModelHovered(null); }, [modelOpen]);

  /* pinned hue phase so the sweep is identical on every trigger */
  const makeShader = () => {
    const canvas = glimmRef.current;
    if (!canvas) return null;
    const random = Math.random;
    Math.random = () => 0;
    try { return createShader({ canvas, palette: RAINBOW, direction: "ltr", bandTight: 10, swellAmount: 0.85 }); }
    catch { return null; }
    finally { Math.random = random; }
  };

  useEffect(() => {
    shaderRef.current = makeShader();
    return () => { shaderRef.current?.destroy(); shaderRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const celebrate = () => {
    if (sweepingRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    shaderRef.current?.destroy();
    const shader = makeShader();
    shaderRef.current = shader;
    if (!shader) return;
    sweepingRef.current = true;
    const sweep = playSweep(shader, { palette: RAINBOW, direction: "ltr", sweepMs: 570, outroMs: 80, peakAlpha: 1.3, bandTight: 10, brightness: 1.4, swellAmount: 1, waveSpeed: 1.8, easing: "easeOutExpo" });
    sweep.done.finally(() => { sweepingRef.current = false; });
  };

  const selectModel = (next: PromptModel) => {
    setModel(next);
    setModelOpen(false);
    if (next.celebrate) celebrate();
  };

  /* optional walkthrough */
  useEffect(() => {
    if (!auto || !demoSteps?.length) return;
    const step = demoSteps[autoStep % demoSteps.length];
    setDraft(step.draft);
    if (step.active !== undefined) setActive(step.active);
    if (step.connect !== undefined) setConnected(step.connect);
    if (step.modelOpen !== undefined) setModelOpen(step.modelOpen);
    if (step.model) { const next = models.find((m) => m.key === step.model); if (next) selectModel(next); }
    const t = setTimeout(() => setAutoStep((s) => s + 1), step.hold);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, autoStep]);

  useEffect(() => {
    if (!listening) return;
    const t = setTimeout(() => {
      setDraft((current) => (current ? `${current.trimEnd()} ${dictationText}` : dictationText));
      setListening(false);
      inputRef.current?.focus();
    }, 2200);
    return () => clearTimeout(t);
  }, [listening, dictationText]);

  useLayoutEffect(() => {
    const input = inputRef.current, controls = controlsRef.current, measure = measureRef.current, modelButton = modelRef.current;
    if (!input || !controls || !measure || !modelButton) return;
    const fixedControlsWidth = 28 * 3 + modelButton.offsetWidth;
    const inlineInputWidth = controls.clientWidth - fixedControlsWidth - 16;
    const needsFullWidth = draft.includes("\n") || measure.offsetWidth + 8 > inlineInputWidth;
    if (needsFullWidth !== expanded) setExpanded(needsFullWidth);
    input.style.height = "0px";
    const contentHeight = input.scrollHeight;
    input.style.height = `${Math.min(Math.max(contentHeight, 28), 100)}px`;
    input.style.overflowY = contentHeight > 100 ? "auto" : "hidden";
  }, [draft, expanded]);

  useEffect(() => {
    if (!modelOpen && !plusOpen) return;
    const close = (event: PointerEvent) => { if (!(event.target as Element).closest("[data-promptbar]")) { setModelOpen(false); setPlusOpen(false); } };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [modelOpen, plusOpen]);

  const closeMenus = () => { setPlusOpen(false); setModelOpen(false); };

  const pick = (row: { key: string; name: string }) => {
    const source = sources.find((s) => s.key === row.key);
    if (source?.attach) {
      setAttachments((current) => [...current, files[current.length % files.length]]);
      if (token) setDraft(draft.slice(0, token.start));
    } else if (menu === "at") {
      setDraft(`${token ? draft.slice(0, token.start) : draft}@${row.name} `);
    } else {
      setDraft(`${token ? draft.slice(0, token.start) : draft}${row.name} `);
    }
    setPlusOpen(false);
    setDismissed(false);
    inputRef.current?.focus();
  };

  const canSend = draft.trim().length > 0 || attachments.length > 0;
  const send = () => { if (!canSend) return; onSend?.(draft.trim()); setDraft(""); setAttachments([]); closeMenus(); };

  const radius = pill ? "rounded-full" : "rounded-[8px]";
  const highlight = "pointer-events-none absolute inset-x-1 rounded-[6px] bg-accent";
  const glide = "top 220ms cubic-bezier(0.23,1,0.32,1), height 220ms cubic-bezier(0.23,1,0.32,1), opacity 150ms ease";

  return (
    <div data-promptbar className={`text-foreground ${demoSteps?.length ? "flex min-h-[384px] w-full max-w-[420px] flex-col justify-end pb-8" : "w-full"} ${className}`}
      onPointerDownCapture={takeOver} onKeyDownCapture={takeOver}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <div ref={composerAnchorRef} className="relative">
        {/* @ / slash menu */}
        {menu && (
          <div onMouseLeave={() => setEngaged(false)} className="absolute inset-x-0 bottom-full z-10 mb-2 rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            style={{ animation: "pb-pop 180ms cubic-bezier(0.23,1,0.32,1) both", transformOrigin: "bottom center" }}>
            <span aria-hidden className={highlight} style={{ top: rowBox?.top ?? 0, height: rowBox?.height ?? 0, opacity: rowBox && engaged && rows.length > 0 ? 1 : 0, transition: glide }} />
            <div className="relative z-10 flex items-center justify-between px-2 pb-1 pt-1.5">
              <span className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{menu === "at" ? "Sources & files" : "Commands"}</span>
              <span className="flex items-center gap-1"><Kbd>↑↓</Kbd><Kbd>↵</Kbd></span>
            </div>
            {rows.map((row, i) => {
              const source = menu === "at" ? sources.find((s) => s.key === row.key) : undefined;
              return (
                <button key={row.key} type="button" ref={(el) => { rowRefs.current[i] = el; }} onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => { setActive(i); setEngaged(true); }} onClick={() => pick(row)}
                  className="relative z-10 flex h-9 w-full items-center gap-2.5 rounded-[6px] px-2 text-left">
                  {source && <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-muted text-muted-foreground">{source.icon ?? <Icon size={15}><path d="M4 4h16v16H4z" /></Icon>}</span>}
                  <span className={menu === "slash" ? "shrink-0 rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11.5px]" : "shrink-0 text-[12.5px] font-medium"}>{row.name}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">{row.desc}</span>
                  {source?.connect && (
                    <span role="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); setConnected((c) => !c); }}
                      className={`shrink-0 text-[12px] font-medium ${connected ? "text-emerald-600 dark:text-emerald-400" : "text-primary hover:underline"}`}>
                      {connected ? "Connected" : "Connect"}
                    </span>
                  )}
                </button>
              );
            })}
            {rows.length === 0 && <div className="flex h-9 items-center px-2 text-[12px] text-muted-foreground">No matches for “{query}”</div>}
            <div className="mt-1 flex items-center gap-1.5 border-t border-border px-2 pb-1 pt-1.5 text-[11px] text-muted-foreground">Type to filter <span aria-hidden>·</span> <Kbd>esc</Kbd> to dismiss</div>
          </div>
        )}

        {/* model menu */}
        {modelOpen && (
          <div onMouseLeave={() => setModelHovered(null)} className="absolute z-10 w-44 rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            style={{ left: modelMenuLeft, bottom: modelMenuBottom, animation: "pb-pop 180ms cubic-bezier(0.23,1,0.32,1) both", transformOrigin: "bottom left" }}>
            <span aria-hidden className={highlight} style={{ top: modelBox?.top ?? 0, height: modelBox?.height ?? 0, opacity: modelBox && modelHovered !== null ? 1 : 0, transition: glide }} />
            {models.map((m, i) => (
              <button key={m.key} type="button" ref={(el) => { modelRowRefs.current[i] = el; }} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setModelHovered(i)}
                onClick={() => { selectModel(m); inputRef.current?.focus(); }} className="relative z-10 flex h-[30px] w-full items-center gap-2 rounded-[6px] px-2 text-left">
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: m.dot }} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{m.name}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">{m.tag}</span>
                <span className={`shrink-0 ${m.key === model.key ? "" : "invisible"}`}><Icon size={13} strokeWidth={2.5}><path d="M20 6L9 17l-5-5" /></Icon></span>
              </button>
            ))}
          </div>
        )}

        {/* composer */}
        <div className={`relative isolate flex flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-sm transition-[border-color,border-radius,box-shadow] duration-150 focus-within:border-transparent focus-within:ring-2 focus-within:ring-ring ${tall ? "gap-2.5 p-3.5" : "gap-1.5 p-1.5"} ${pill ? (attachments.length > 0 || wide ? "rounded-[24px]" : "rounded-full") : tall ? "rounded-[22px]" : "rounded-[18px]"}`}>
          <canvas ref={glimmRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" style={{ borderRadius: "inherit" }} />
          <span ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute whitespace-pre text-[13px] leading-[18px]">{draft}</span>

          {attachments.length > 0 && (
            <div className={`flex flex-wrap gap-1.5 pt-0.5 ${pill ? "px-1" : "px-0.5"}`}>
              {attachments.map((file, i) => (
                <span key={`${file}-${i}`} className={`flex h-[26px] items-center gap-1.5 bg-muted py-1 pl-1.5 pr-1 text-[11.5px] text-muted-foreground ring-1 ring-border ${pill ? "rounded-full" : "rounded-[7px]"}`} style={{ animation: "pb-pop 200ms cubic-bezier(0.23,1,0.32,1) both" }}>
                  <span className="rounded-[4px] bg-background px-1 py-[1px] font-mono text-[9.5px] uppercase leading-none ring-1 ring-border">{file.split(".").pop()}</span>
                  <span className="max-w-[144px] truncate">{file}</span>
                  <button type="button" aria-label={`Remove ${file}`} onClick={() => setAttachments((c) => c.filter((_, j) => j !== i))} className={`-my-1 flex size-6 items-center justify-center transition-colors hover:bg-accent hover:text-foreground ${pill ? "rounded-full" : "rounded-[5px]"}`}>
                    <Icon size={10} strokeWidth={2.5}><path d="M18 6L6 18M6 6l12 12" /></Icon>
                  </button>
                </span>
              ))}
            </div>
          )}

          <div ref={controlsRef} className={`grid items-end gap-x-1 gap-y-1.5 ${wide ? "grid-cols-[28px_auto_minmax(0,1fr)_28px_28px]" : "grid-cols-[28px_minmax(0,1fr)_auto_28px_28px]"}`}>
            <button type="button" aria-label="Add attachments and sources" aria-expanded={plusOpen} onClick={() => { setModelOpen(false); setPlusOpen((c) => !c); inputRef.current?.focus(); }}
              className={`flex size-7 shrink-0 items-center justify-center justify-self-start text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground active:scale-[0.94] ${radius} ${plusOpen ? "bg-accent text-foreground" : ""} ${wide ? "col-start-1 row-start-2" : "col-start-1 row-start-1"}`}>
              <Icon size={16} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Icon>
            </button>

            <textarea ref={inputRef} rows={1} value={draft}
              onChange={(e) => { setDraft(e.target.value); setDismissed(false); setPlusOpen(false); }}
              onKeyDown={(e) => {
                if (menu && rows.length > 0) {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setEngaged(true); setActive((c) => (c + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length); return; }
                  if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") { e.preventDefault(); pick(rows[active]); return; }
                }
                if (e.key === "Escape") { setDismissed(true); closeMenus(); return; }
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
              }}
              placeholder={listening ? "Listening…" : placeholder} aria-label="Prompt"
              className={`${tall ? "min-h-[68px] px-2 py-2 text-[14px] leading-5" : "min-h-7 px-1 py-[5px] text-[13px] leading-[18px]"} w-full min-w-0 resize-none bg-transparent outline-none [overflow-wrap:anywhere] placeholder:text-muted-foreground ${wide ? "col-span-full col-start-1 row-start-1" : "col-start-2 row-start-1"}`} />

            <button ref={modelRef} type="button" aria-expanded={modelOpen} aria-label="Choose model" onClick={() => { setPlusOpen(false); setModelOpen((c) => !c); }}
              className={`flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-muted pl-2 pr-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground ${modelOpen ? "text-foreground" : ""} ${wide ? "col-start-2 row-start-2 justify-self-start" : "col-start-3 row-start-1"}`}>
              <span aria-hidden className="size-2 rounded-full" style={{ background: model.dot }} />
              {model.name}
              <Icon size={11} strokeWidth={2.4}><path d="M6 9l6 6 6-6" /></Icon>
            </button>

            <button type="button" aria-label={listening ? "Stop dictation" : "Start dictation"} aria-pressed={listening} onClick={() => setListening((c) => !c)}
              className={`flex size-7 shrink-0 items-center justify-center transition-[background-color,color,transform] duration-150 active:scale-[0.94] ${radius} ${listening ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"} ${wide ? "col-start-4 row-start-2" : "col-start-4 row-start-1"}`}>
              {listening ? (
                <span className="flex h-3.5 items-center gap-[2.5px]">
                  {[0, 1, 2].map((i) => <span key={i} className="w-[2.5px] rounded-full bg-current" style={{ height: "100%", animation: `pb-eq 900ms ease-in-out ${i * 150}ms infinite` }} />)}
                </span>
              ) : (
                <Icon size={15} strokeWidth={2}><g><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" /></g></Icon>
              )}
            </button>

            <button type="button" aria-label="Send" disabled={!canSend} onClick={send}
              className={`flex size-7 shrink-0 items-center justify-center transition-[background-color,color,transform] duration-200 enabled:active:scale-[0.94] ${radius} ${canSend ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground"} ${wide ? "col-start-5 row-start-2" : "col-start-5 row-start-1"}`}>
              <Icon size={16} strokeWidth={2.4}><path d="M12 19V5M5 12l7-7 7 7" /></Icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
