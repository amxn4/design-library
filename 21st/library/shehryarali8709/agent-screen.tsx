"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

/* ─────────────────────────────────────────────────────────
 * AGENT SCREEN — watch an agent work, then teach it a task
 *
 * The resting card is a framed capture of the agent's screen.
 * Hover or focus reveals an "Open" pill; click, Enter or Space
 * expands a full-page viewer. In the viewer, "Teach a task"
 * starts a recording with a live timer; collapse and the
 * recording keeps running while the card shows a red REC badge.
 * "End" stops it. Esc or the backdrop closes the viewer, focus
 * stays inside it while open and returns to the card on close.
 *
 * With no `streamSrc` the screen is a built-in faux browser
 * window (address bar, search, result rows) with a drifting
 * agent cursor, drawn with theme colours. Pass an image or video
 * URL as `streamSrc` to pipe in a real stream.
 *
 * Props
 *   agentName   shown under the card and in the viewer title
 *   url / tabTitle   address and tab text of the faux window
 *   streamSrc   optional image or video URL (replaces the faux window)
 *   variant     "live" (default) or "connecting" (spinner, not openable)
 *   labels      copy for buttons and states
 *   onRecordingChange   called with true/false when recording starts/ends
 *
 * Themed with the shadcn variables (card, background, muted,
 * border, primary, ring); recording uses red status colours.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes as-fade-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes as-fade{from{opacity:0}to{opacity:1}}
@keyframes as-pop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes as-pulse{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
@keyframes as-spin{to{transform:rotate(360deg)}}
@keyframes as-drift{0%,100%{transform:translate(0,0)}22%{transform:translate(-62px,-58px)}30%{transform:translate(-62px,-58px) scale(.9)}34%{transform:translate(-62px,-58px)}58%{transform:translate(70px,42px)}66%{transform:translate(70px,42px) scale(.9)}70%{transform:translate(70px,42px)}}
@keyframes as-row{0%,52%,100%{opacity:0}60%,92%{opacity:1}}
@keyframes as-type{0%,24%{width:0}40%,100%{width:58%}}
@media (prefers-reduced-motion:reduce){[style*="as-"]{animation:none!important}}
`;

const EASE = "cubic-bezier(0.23,1,0.32,1)";
/* the faux window is drawn at this size and scaled to fit its frame */
const FAUX_W = 480;
const FAUX_H = 300;

export type AgentScreenVariant = "live" | "connecting";

export type AgentScreenLabels = {
  /** suffix under the card, e.g. "Atlas" + "'s screen" */
  screenSuffix: string;
  open: string;
  teach: string;
  end: string;
  collapse: string;
  connecting: string;
  recording: string;
  /** short tag on the card's recording badge */
  rec: string;
};

export type AgentScreenProps = {
  /** the agent's display name */
  agentName: string;
  /** address shown in the faux browser window */
  url?: string;
  /** tab title shown in the faux browser window */
  tabTitle?: string;
  /** image or video URL of the agent's real screen; replaces the faux window */
  streamSrc?: string;
  /** "connecting" shows a spinner and disables opening */
  variant?: AgentScreenVariant;
  /** copy for buttons and states */
  labels?: Partial<AgentScreenLabels>;
  /** called with true when a recording starts and false when it ends */
  onRecordingChange?: (recording: boolean) => void;
  className?: string;
};

const DEFAULT_LABELS: AgentScreenLabels = {
  screenSuffix: "'s screen",
  open: "Open",
  teach: "Teach a task",
  end: "End",
  collapse: "Collapse",
  connecting: "Connecting to agent's screen",
  recording: "Recording",
  rec: "REC",
};

const isVideo = (src: string) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);

function Ico({ children, size = 15, sw = 2 }: { children: ReactNode; size?: number; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const collapseIcon = (
  <>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </>
);
const openIcon = (
  <>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </>
);

function fmt(total: number) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/* macOS-style pointer */
function CursorSvg({ className, style, size = 30 }: { className?: string; style?: CSSProperties; size?: number }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="#111318" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
      <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
    </svg>
  );
}

/* renders children at a fixed design size, scaled to fill the parent */
function Scaled({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div className="absolute left-0 top-0 origin-top-left" style={{ width, height, transform: `scale(${scale})`, visibility: scale ? "visible" : "hidden" }}>
        {children}
      </div>
    </div>
  );
}

/* the built-in screen: a browser window with an agent working a search */
function FauxWindow({ url, tabTitle, cursor }: { url?: string; tabTitle?: string; cursor: boolean }) {
  const initial = (url ?? tabTitle ?? "a").replace(/^https?:\/\//, "").charAt(0).toUpperCase();
  const rows = ["w-[42%]", "w-[54%]", "w-[34%]", "w-[46%]"];
  return (
    <div className="relative flex h-full w-full flex-col bg-background text-foreground">
      {/* tab strip */}
      <div className="flex h-[30px] shrink-0 items-end gap-2 border-b border-border bg-muted px-3">
        <span className="mb-[10px] flex items-center gap-[5px]">
          <span className="size-[9px] rounded-full bg-red-400" />
          <span className="size-[9px] rounded-full bg-amber-400" />
          <span className="size-[9px] rounded-full bg-emerald-400" />
        </span>
        <span className="relative -mb-px ml-2 flex h-[22px] min-w-0 max-w-[220px] items-center gap-1.5 rounded-t-[7px] border border-b-0 border-border bg-background px-2.5">
          <span className="grid size-[11px] shrink-0 place-items-center rounded-[3px] bg-primary text-[7px] font-bold text-primary-foreground">{initial}</span>
          {tabTitle ? <span className="truncate text-[10px] text-foreground/80">{tabTitle}</span> : <span className="h-[5px] w-14 rounded-full bg-foreground/15" />}
        </span>
      </div>
      {/* address bar */}
      <div className="flex h-[28px] shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground">
        <Ico size={12}><path d="M15 18l-6-6 6-6" /></Ico>
        <Ico size={12}><path d="M9 6l6 6-6 6" /></Ico>
        <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-muted px-2.5 py-[3px] font-mono text-[9.5px] text-muted-foreground">
          <Ico size={9} sw={2.4}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Ico>
          <span className="truncate">{url ?? ""}</span>
        </span>
      </div>
      {/* page */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-hidden px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid size-[18px] place-items-center rounded-[5px] bg-primary/10 text-[9px] font-bold text-primary">{initial}</span>
          <span className="h-[6px] w-14 rounded-full bg-foreground/20" />
          <span className="ml-auto flex gap-1.5">
            <span className="h-[18px] w-12 rounded-full border border-border bg-background" />
            <span className="h-[18px] w-14 rounded-full bg-primary/90" />
          </span>
        </div>
        {/* search field the agent is typing into */}
        <div className="flex items-center gap-2 rounded-[9px] border border-border bg-muted/60 p-[7px]">
          <Ico size={11}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Ico>
          <span className="relative h-3 flex-1">
            <span className="absolute inset-y-[3px] left-0 rounded-full bg-foreground/25" style={{ width: "58%", animation: "as-type 7s ease-in-out infinite" }} />
          </span>
          <span className="h-[18px] w-11 rounded-full bg-primary" />
        </div>
        <div className="flex flex-col">
          {rows.map((w, i) => (
            <div key={i} className="relative flex items-center gap-3 rounded-[8px] px-1.5 py-[5px]">
              {i === 1 && <span className="absolute inset-0 rounded-[8px] bg-primary/[0.07] ring-1 ring-primary/20" style={{ animation: "as-row 7s ease-in-out infinite" }} />}
              <span className="relative size-6 shrink-0 rounded-full bg-foreground/10" />
              <span className="relative flex min-w-0 flex-1 flex-col gap-[6px]">
                <span className={`h-[6px] rounded-full bg-foreground/25 ${w}`} />
                <span className="h-[5px] w-3/5 rounded-full bg-foreground/10" />
              </span>
              <span className="relative h-[14px] w-10 rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
      {cursor && (
        <CursorSvg
          size={26}
          className="pointer-events-none absolute"
          style={{ left: "48%", top: "50%", filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.35))", animation: "as-drift 7s cubic-bezier(0.65,0,0.35,1) infinite" }}
        />
      )}
    </div>
  );
}

function Media({ src, className, style }: { src: string; className: string; style?: CSSProperties }) {
  return isVideo(src) ? (
    <video src={src} autoPlay muted loop playsInline className={className} style={style} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={className} style={style} />
  );
}

/* connecting state — spinner on black */
function Connecting({ label }: { label: string }) {
  const size = 26, stroke = 2, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div role="status" className="absolute inset-0 bg-black">
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <svg width={size} height={size} className="block" style={{ animation: "as-spin 1.1s linear infinite" }} aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#fff" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * 0.28} ${c * 0.72}`} />
        </svg>
      </span>
      <span className="absolute inset-x-0 text-center text-[14px] font-medium text-white/70" style={{ top: "calc(50% + 28px)" }}>
        {label}
      </span>
    </div>
  );
}

function RecBadge({ secs, label, tag, className = "" }: { secs: number; label: string; tag?: string; className?: string }) {
  return (
    <span
      aria-label={`${label} ${fmt(secs)}`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-0.5 pl-1.5 pr-2 text-[13px] font-medium tabular-nums ${className}`}
    >
      <span className="size-2 rounded-full bg-red-500" style={{ animation: "as-pulse 1.1s ease-in-out infinite" }} />
      {tag && <span className="font-semibold tracking-wide">{tag}</span>}
      {fmt(secs)}
    </span>
  );
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function AgentScreen({
  agentName,
  url,
  tabTitle,
  streamSrc,
  variant = "live",
  labels,
  onRecordingChange,
  className = "",
}: AgentScreenProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const connecting = variant === "connecting";
  const [open, setOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => setMounted(true), []);

  /* tick while recording — survives collapse (state lives here, not in the viewer) */
  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  /* while open: lock scroll, Esc closes, Tab cycles inside; focus returns on close */
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) cardRef.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const firstEl = items[0], lastEl = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === firstEl || !dialogRef.current.contains(active))) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && (active === lastEl || !dialogRef.current.contains(active))) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const setRec = (on: boolean) => {
    setSecs(0);
    setRecording(on);
    onRecordingChange?.(on);
  };

  const title = `${agentName}${text.screenSuffix}`;

  return (
    <div className={`w-full max-w-[496px] ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* resting card */}
      <button
        ref={cardRef}
        type="button"
        disabled={connecting}
        aria-label={connecting ? `${title}: ${text.connecting}` : `${text.open} ${title}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="group/screen relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted text-left shadow-[0_1px_2px_rgba(0,0,0,0.05),0_4px_14px_-4px_rgba(0,0,0,0.08)] transition-shadow duration-150 enabled:cursor-pointer enabled:hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_12px_28px_-8px_rgba(0,0,0,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default dark:shadow-[0_1px_2px_rgba(0,0,0,0.5),0_6px_18px_-6px_rgba(0,0,0,0.6)]"
        style={{ animation: `as-fade-up 380ms ${EASE} both` }}
      >
        {connecting ? (
          <Connecting label={text.connecting} />
        ) : (
          <>
            {streamSrc ? (
              <>
                <Media src={streamSrc} className="absolute inset-0 h-full w-full object-cover" />
                <CursorSvg className="pointer-events-none absolute" style={{ left: "42%", top: "53%", filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.35))" }} />
              </>
            ) : (
              <Scaled width={FAUX_W} height={FAUX_H}>
                <FauxWindow url={url} tabTitle={tabTitle} cursor />
              </Scaled>
            )}

            {recording && !open && (
              <RecBadge secs={secs} label={text.recording} tag={text.rec} className="absolute right-2 top-[5px] z-10 bg-black/75 text-white shadow-sm backdrop-blur-sm" />
            )}

            {/* hover / focus reveal */}
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-150 group-hover/screen:bg-black/[0.18] group-focus-visible/screen:bg-black/[0.18]">
              <span className="inline-flex h-[27px] translate-y-1 items-center gap-1.5 rounded-full bg-primary px-3 text-[14.5px] font-medium leading-none text-primary-foreground opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_12px_rgba(0,0,0,0.2)] transition duration-150 group-hover/screen:translate-y-0 group-hover/screen:opacity-100 group-focus-visible/screen:translate-y-0 group-focus-visible/screen:opacity-100">
                <Ico size={14}>{openIcon}</Ico>
                {text.open}
              </span>
            </span>
          </>
        )}
      </button>

      <div className="mt-2.5 flex items-center gap-2 px-0.5">
        <span className="truncate text-[14.5px] font-medium text-foreground">{title}</span>
        {recording && !open && <span className="text-[13.5px] text-red-600 dark:text-red-400">{text.recording}</span>}
      </div>

      {/* expanded viewer — portaled to <body> so it takes over the page */}
      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <button type="button" tabIndex={-1} aria-label="Close viewer" className="absolute inset-0 cursor-default bg-black/60 dark:bg-black/75" style={{ animation: "as-fade 180ms ease-out both" }} onClick={() => setOpen(false)} />
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="relative flex max-h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-2 pt-0 text-card-foreground shadow-[0_24px_64px_-12px_rgba(0,0,0,0.45)] dark:border-white/10"
              style={{ animation: `as-pop 240ms ${EASE} both` }}
            >
              {/* title bar */}
              <div className="flex h-11 shrink-0 items-center justify-between gap-3 px-1.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-[14.5px] font-semibold text-foreground">{agentName}</span>
                  {recording && <RecBadge secs={secs} label={text.recording} className="bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400" />}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {recording ? (
                    <button
                      type="button"
                      onClick={() => setRec(false)}
                      className="inline-flex h-[27px] items-center gap-1.5 rounded-full bg-red-600 pl-2.5 pr-3 text-[14.5px] font-medium leading-none text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[transform,background-color] duration-150 hover:bg-red-700 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:bg-red-500 dark:hover:bg-red-600"
                    >
                      <span className="size-2.5 rounded-[2px] bg-white" />
                      {text.end}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRec(true)}
                      className="inline-flex h-[27px] items-center gap-1 rounded-full border border-border bg-background pl-1.5 pr-3 text-[14.5px] font-medium leading-none text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-[transform,background-color] duration-150 hover:bg-accent active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Ico size={15}>
                        <circle cx="12" cy="12" r="9" />
                        <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
                      </Ico>
                      {text.teach}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={text.collapse}
                    title={text.collapse}
                    onClick={() => setOpen(false)}
                    className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-100 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Ico size={15}>{collapseIcon}</Ico>
                  </button>
                </div>
              </div>

              {/* the screen */}
              <div
                className="relative min-h-0 overflow-hidden rounded-lg border border-border bg-muted [cursor:none]"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setCursorPos({ x: e.clientX - r.left, y: e.clientY - r.top });
                }}
                onMouseLeave={() => setCursorPos(null)}
              >
                {streamSrc ? (
                  <Media src={streamSrc} className="block h-auto w-auto object-contain" style={{ maxHeight: "calc(100vh - 150px)", maxWidth: "min(960px, 90vw)" }} />
                ) : (
                  <div className="relative aspect-[16/10]" style={{ width: `min(960px, 90vw, calc((100vh - 150px) * ${FAUX_W / FAUX_H}))` }}>
                    <Scaled width={FAUX_W} height={FAUX_H}>
                      <FauxWindow url={url} tabTitle={tabTitle} cursor={false} />
                    </Scaled>
                  </div>
                )}
                {cursorPos && (
                  <CursorSvg className="pointer-events-none absolute z-10" style={{ left: cursorPos.x, top: cursorPos.y, filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.35))" }} />
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
