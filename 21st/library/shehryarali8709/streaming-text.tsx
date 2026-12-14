"use client";

import { useEffect, useState, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * STREAMING TEXT — an assistant reply that lands word by word
 *
 * A header row names the speaker and shows live progress on a
 * hairline bar. Words resolve out of blur, numbered citation
 * chips appear in context, then a segmented action group,
 * an expandable sources list and follow-up chips become usable.
 *
 * Tokens, keyframes and light/dark values ship inside this
 * file (scoped under `.ui-scope`).
 * ───────────────────────────────────────────────────────── */

const CSS = String.raw`
.ui-scope{--ink:#141416;--ink-2:#55555e;--ink-3:#8b8b94;--surface:#ffffff;--canvas:#f5f5f6;--inset:#f3f3f5;--hover:rgba(17,17,20,.06);--line:rgba(17,17,20,.09);--line-strong:rgba(17,17,20,.18);--accent:#3d9aff;--accent-ink:#1a6fd6;--accent-tint:rgba(61,154,255,.13);--green:#1f9d55;--shadow-hairline:0 0 0 1px var(--line);color:var(--ink)}
.dark .ui-scope{--ink:#f2f2f4;--ink-2:#b4b4bc;--ink-3:#7f7f89;--surface:#1a1a1e;--canvas:#111114;--inset:#222228;--hover:rgba(255,255,255,.07);--line:rgba(255,255,255,.1);--line-strong:rgba(255,255,255,.2);--accent:#5aa9ff;--accent-ink:#8cc0ff;--accent-tint:rgba(90,169,255,.16);--green:#3ecf7a}
.ui-scope .bg-surface{background-color:var(--surface)}
.ui-scope .bg-inset{background-color:var(--inset)}
.ui-scope .bg-accent-tint{background-color:var(--accent-tint)}
.ui-scope .text-ink{color:var(--ink)}
.ui-scope .text-ink-2{color:var(--ink-2)}
.ui-scope .text-ink-3{color:var(--ink-3)}
.ui-scope .text-accent-ink{color:var(--accent-ink)}
.ui-scope .border-line{border-color:var(--line)}
.ui-scope .shadow-hairline{box-shadow:var(--shadow-hairline)}
.ui-scope .hover\:bg-hover:hover{background-color:var(--hover)}
.ui-scope .hover\:bg-surface:hover{background-color:var(--surface)}
.ui-scope .hover\:text-ink:hover{color:var(--ink)}
.ui-scope .hover\:border-line-strong:hover{border-color:var(--line-strong)}
.ui-scope .hover\:shadow-hairline:hover{box-shadow:var(--shadow-hairline)}
@keyframes pop-in{from{opacity:0;transform:scale(.94) translateY(2px)}to{opacity:1;transform:none}}
@keyframes fade-in{from{opacity:0}to{opacity:1}}
@keyframes fade-up{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@keyframes word-in{from{opacity:0;filter:blur(5px)}to{opacity:1;filter:blur(0)}}
@keyframes orb-pulse{0%,100%{box-shadow:0 0 0 0 var(--accent-tint)}50%{box-shadow:0 0 0 5px var(--accent-tint)}}
@media (prefers-reduced-motion:reduce){.ui-scope [style*="word-in"],.ui-scope [style*="fade-up"],.ui-scope [style*="orb-pulse"]{animation-duration:1ms!important}}
`;

const WORD_MS = 55;
const HOLD_MS = 3600;

/* one streamed word, or a `cite` placeholder pointing at a source index */
export type StreamingToken = { text: string; cite?: number };

const TOKENS: StreamingToken[] = [
  ..."Pistachio is your fastest-growing flavor — sales are up 23% this month and margins beat vanilla by 8 points."
    .split(" ")
    .map((text) => ({ text })),
  { text: "", cite: 0 },
  ..."Stone-fruit flavors are trending in the same range,".split(" ").map((text) => ({ text })),
  { text: "", cite: 1 },
  ..."so a summer apricot run is low-risk.".split(" ").map((text) => ({ text })),
];

const FOLLOW_UPS = [
  "Best winter flavors",
  "Gelato vs soft serve margins",
  "Draft the apricot plan",
];

const SOURCE_IMAGES = {
  scoop:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231f7a5f'/%3E%3Cpath d='M20 36c0 7 5.4 12 12 12s12-5 12-12H20Z' fill='%23fff'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%23bff3dd'/%3E%3Cpath d='M24 24c4-7 13-7 17 0' fill='none' stroke='%231f7a5f' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E",
  trends:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%232f6fec'/%3E%3Cpath d='M15 43 27 31l8 7 14-18' fill='none' stroke='%23fff' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='49' cy='20' r='5' fill='%23bfe0ff'/%3E%3C/svg%3E",
  market:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23e56d24'/%3E%3Cpath d='M17 45V25h8v20h-8Zm11 0V16h8v29h-8Zm11 0V30h8v15h-8Z' fill='%23fff'/%3E%3Cpath d='M16 49h32' stroke='%23ffd6b8' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E",
};

/* one cited source rendered as an inline chip and in the sources list */
export type StreamingSource = { name: string; domain: string; href: string; image: string };

const SOURCES: StreamingSource[] = [
  { name: "Scoop Data", domain: "scoopdata.io", href: "https://scoopdata.io/", image: SOURCE_IMAGES.scoop },
  { name: "Trends Index", domain: "trends.google.com", href: "https://trends.google.com/trends/", image: SOURCE_IMAGES.trends },
  { name: "Market Basket", domain: "marketbasket.io", href: "https://marketbasket.io/", image: SOURCE_IMAGES.market },
];

function SourceChip({ source, index }: { source?: StreamingSource; index: number }) {
  if (!source) return null;
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      title={source.name}
      className="mr-1 inline-flex h-[18px] translate-y-[-1px] items-center gap-1 rounded-full bg-accent-tint
        pl-[3px] pr-1.5 align-middle text-[10.5px] font-medium text-accent-ink transition-opacity duration-150 hover:opacity-80"
      style={{ animation: "pop-in 250ms cubic-bezier(0.23,1,0.32,1) both" }}
    >
      <span className="flex size-3 items-center justify-center rounded-full bg-surface font-mono text-[8.5px] leading-none text-ink-2">
        {index + 1}
      </span>
      <span>{source.domain}</span>
    </a>
  );
}

const ACTIONS: { label: string; icon: ReactNode }[] = [
  { label: "Copy", icon: <g><rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></g> },
  { label: "Retry", icon: <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /> },
  { label: "Good response", icon: <path d="M7 10v12M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z" /> },
  { label: "Bad response", icon: <path d="M17 14V2M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z" /> },
];

export type StreamingLabels = {
  /** speaker name in the header row */
  speaker: string;
  /** status while words are still landing */
  streaming: string;
  /** status once the reply is complete */
  done: string;
  /** label on the sources toggle, receives the count */
  sources: (count: number) => string;
  /** heading above the follow-up chips */
  followUps: string;
};

const DEFAULT_LABELS: StreamingLabels = {
  speaker: "Assistant",
  streaming: "Streaming",
  done: "Answered",
  sources: (count) => `${count} source${count === 1 ? "" : "s"}`,
  followUps: "Keep going",
};

export default function StreamingText({
  content = TOKENS,
  sources = SOURCES,
  followUps = FOLLOW_UPS,
  labels,
  loop = true,
  fill = false,
  onDone,
  onFollowUp,
  onAction,
  className = "",
}: {
  /** the streamed tokens; `cite: n` tokens render a chip for `sources[n]` */
  content?: StreamingToken[];
  /** cited sources shown in chips, the avatar stack, and the expanded list */
  sources?: StreamingSource[];
  /** follow-up prompt suggestions shown once the stream completes */
  followUps?: string[];
  /** copy strings */
  labels?: Partial<StreamingLabels>;
  /** restart the stream after a hold; turn off when embedding in a real thread */
  loop?: boolean;
  /** fill the parent width instead of the fixed measure */
  fill?: boolean;
  onDone?: () => void;
  /** fired when a follow-up chip is chosen */
  onFollowUp?: (text: string, index: number) => void;
  /** fired for the action group: "Copy", "Retry", "Good response", "Bad response" */
  onAction?: (label: string) => void;
  className?: string;
} = {}) {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [count, setCount] = useState(0);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const done = count >= content.length;
  const progress = content.length ? Math.round((count / content.length) * 100) : 100;

  useEffect(() => {
    if (done && !loop) {
      onDone?.();
      return;
    }
    const t = setTimeout(
      () => {
        setCount((c) => (c >= content.length ? 0 : c + 1));
        if (done) setSourcesOpen(false);
      },
      done ? HOLD_MS : WORD_MS,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, done, loop]);

  return (
    <div className={`ui-scope flex items-start gap-2.5 ${fill ? "w-full" : "min-h-[16rem] w-full max-w-[400px]"} ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* speaker orb — pulses while streaming */}
      <span
        aria-hidden
        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white"
        style={{
          background: "linear-gradient(135deg, var(--accent) 0%, var(--green) 100%)",
          animation: done ? "none" : "orb-pulse 1.6s ease-in-out infinite",
        }}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" /></svg>
      </span>

      <div className="min-w-0 flex-1">
        {/* header: name · status · progress */}
        <div className="flex items-center gap-2 text-[11px] text-ink-3">
          <span className="font-medium text-ink-2">{l.speaker}</span>
          <span aria-hidden className="size-[3px] rounded-full" style={{ background: "var(--line-strong)" }} />
          <span>{done ? l.done : l.streaming}</span>
          <span className="ml-auto font-mono tabular-nums">{progress}%</span>
        </div>
        <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-inset">
          <span
            className="block h-full rounded-full transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%`, background: done ? "var(--green)" : "var(--accent)" }}
          />
        </div>

        {/* body */}
        <p className="mt-2.5 text-[13.5px] leading-[1.65] text-ink">
          {content.slice(0, count).map((token, i) =>
            token.cite !== undefined ? (
              <SourceChip key={i} source={sources[token.cite]} index={token.cite} />
            ) : (
              <span
                key={i}
                className="inline"
                style={{ animation: "word-in 280ms cubic-bezier(0.23,1,0.32,1) both" }}
              >
                {token.text}{" "}
              </span>
            ),
          )}
          {!done && (
            <span
              className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[3px] rounded-full"
              style={{ background: "var(--accent)", animation: "fade-in 150ms ease-out both" }}
            />
          )}
        </p>

        {/* actions: segmented group + sources toggle */}
        <div
          className="mt-3 flex items-center gap-2 transition-opacity duration-[400ms]"
          style={{ opacity: done ? 1 : 0, pointerEvents: done ? "auto" : "none" }}
        >
          <span className="inline-flex items-center rounded-full bg-inset p-0.5">
            {ACTIONS.map(({ label, icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                title={label}
                onClick={() => onAction?.(label)}
                className="flex size-6 items-center justify-center rounded-full text-ink-3 transition-[background-color,color,box-shadow] duration-100 hover:bg-surface hover:text-ink hover:shadow-hairline"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  {icon}
                </svg>
              </button>
            ))}
          </span>

          <button
            type="button"
            aria-expanded={sourcesOpen}
            onClick={() => setSourcesOpen((current) => !current)}
            className="ml-auto flex h-7 items-center gap-1.5 rounded-full pl-1 pr-2 text-left transition-colors duration-150 hover:bg-hover"
          >
            <span className="flex -space-x-1.5">
              {sources.map((source) => (
                <img
                  key={source.domain}
                  src={source.image}
                  alt=""
                  className="size-4 rounded-full shadow-[0_0_0_1.5px_var(--canvas)]"
                />
              ))}
            </span>
            <span className="text-[11.5px] font-medium text-ink-2">{l.sources(sources.length)}</span>
            <svg
              width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
              className="text-ink-3 transition-transform duration-200"
              style={{ transform: sourcesOpen ? "rotate(180deg)" : "none" }}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* sources list */}
        <div
          className="grid transition-[grid-template-rows,opacity] duration-300"
          style={{
            gridTemplateRows: done && sourcesOpen ? "1fr" : "0fr",
            opacity: done && sourcesOpen ? 1 : 0,
            transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        >
          <div className="overflow-hidden">
            <div className="mt-2 flex flex-col gap-0.5 rounded-[12px] bg-inset p-1">
              {sources.map((source, i) => (
                <a
                  key={source.domain}
                  href={source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-[12px] text-ink-2 transition-[background-color,color,box-shadow] duration-150 hover:bg-surface hover:text-ink hover:shadow-hairline"
                >
                  <span className="w-3 font-mono text-[10px] text-ink-3 tabular-nums">{i + 1}</span>
                  <img src={source.image} alt="" className="size-4 rounded-[5px]" />
                  <span className="font-medium">{source.name}</span>
                  <span className="ml-auto font-mono text-[10.5px] text-ink-3">{source.domain}</span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ink-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* follow-up chips */}
        <div
          className="mt-3 transition-opacity duration-[400ms]"
          style={{ opacity: done ? 1 : 0, pointerEvents: done ? "auto" : "none" }}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-3">{l.followUps}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {followUps.map((text, i) => (
              <button
                key={text}
                type="button"
                onClick={() => onFollowUp?.(text, i)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1 pl-2.5 pr-2 text-left text-[12px] text-ink transition-[border-color,background-color] duration-150 hover:border-line-strong hover:bg-hover"
                style={
                  done
                    ? { animation: `fade-up 350ms cubic-bezier(0.23,1,0.32,1) ${i * 80}ms both` }
                    : { opacity: 0 }
                }
              >
                {text}
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-3)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
