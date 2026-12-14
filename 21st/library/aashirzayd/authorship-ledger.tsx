"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Authorship Ledger — a writing surface that keeps books on who wrote what.

   Every character carries its author: typed by a person, written by AI, or
   pasted from somewhere else. Type over an AI sentence and those letters
   become yours. The ledger tallies it, scrubs back through every change,
   and writes an honest disclosure label (with a machine-readable JSON
   manifest) — the sort EU AI Act Art. 50 transparency rules ask for when
   AI text is published, including the human-review exemption.

   `onAsk` is where your model goes. Return a string (or a promise of one);
   the ledger types it in and books it to AI.
   ────────────────────────────────────────────────────────────────────────── */

export type Author = "human" | "ai" | "paste";
export type LedgerRun = { text: string; by: Author };
export type LedgerAsk = { mode: "continue" | "rewrite"; before: string; selection: string; after: string };
export type LedgerStats = { human: number; ai: number; paste: number; words: { human: number; ai: number; paste: number }; label: string; reviewed: boolean };

export type AuthorshipLedgerProps = {
  defaultValue?: LedgerRun[];
  onChange?: (runs: LedgerRun[], stats: LedgerStats) => void;
  /** your AI call; return the text to insert */
  onAsk?: (req: LedgerAsk) => string | Promise<string>;
  title?: string;
  author?: string;
  placeholder?: string;
  watermark?: boolean;
  watermarkHref?: string;
  className?: string;
  style?: React.CSSProperties;
};

type Doc = { text: string; auth: string };
type Snap = Doc & { t: number; k: string };

const CODE: { [k: string]: string } = { human: "h", ai: "a", paste: "p" };
const NAME: { [k: string]: Author } = { h: "human", a: "ai", p: "paste" };

function fromRuns(runs: LedgerRun[]): Doc {
  let text = "";
  let auth = "";
  runs.forEach((r) => {
    text += r.text;
    auth += CODE[r.by].repeat(r.text.length);
  });
  return { text, auth };
}
function toRuns(d: Doc): LedgerRun[] {
  const out = [] as LedgerRun[];
  for (let i = 0; i < d.text.length; ) {
    const c = d.auth[i];
    let j = i;
    while (j < d.text.length && d.auth[j] === c) j++;
    out.push({ text: d.text.slice(i, j), by: NAME[c] || "human" });
    i = j;
  }
  return out;
}
function tally(d: Doc) {
  const n = { h: 0, a: 0, p: 0 } as { [k: string]: number };
  const w = { h: 0, a: 0, p: 0 } as { [k: string]: number };
  for (let i = 0; i < d.text.length; i++) if (d.text[i].trim()) n[d.auth[i]]++;
  for (const m of d.text.matchAll(/\S+/g)) {
    const c = { h: 0, a: 0, p: 0 } as { [k: string]: number };
    for (let i = m.index || 0; i < (m.index || 0) + m[0].length; i++) c[d.auth[i]]++;
    const top = c.a > c.h && c.a >= c.p ? "a" : c.p > c.h && c.p > c.a ? "p" : "h";
    w[top]++;
  }
  const tot = n.h + n.a + n.p || 1;
  return { h: n.h / tot, a: n.a / tot, p: n.p / tot, wh: w.h, wa: w.a, wp: w.p, chars: n.h + n.a + n.p };
}
function labelFor(t: { h: number; a: number; p: number; chars: number }) {
  if (!t.chars) return "Nothing written yet";
  if (t.a < 0.05) return "Written by a human";
  if (t.a < 0.35) return "Human-written, AI-assisted";
  if (t.a < 0.75) return "Co-written with AI";
  return t.h > 0.1 ? "AI-generated, human-edited" : "AI-generated";
}

/* default writer for the demo — swap for your model via onAsk */
const CANNED_CONTINUE = [
  " The trick is that nobody remembers the plan; they remember the morning the plan fell apart and someone found a better one.",
  " What changed was small: we stopped writing for the room and started writing for the one person reading it at 1 a.m.",
  " Measured honestly, the slow version was faster, because nothing had to be explained twice.",
];
const CANNED_REWRITE = ["It reads cleaner when it says one thing and stops.", "Put simply, the draft was doing too much at once.", "Said plainly: fewer promises, kept better."];

/* ── watermark ─────────────────────────────────────────────────────────── */

const MOUSE_PX = [".2222......2222.", "224422....224422", "244442....244442", "2244223333224422", ".22233333333222.", "..333333333333..", ".33305333305333.", ".33300333300333.", "1133333443333311", ".33333333333333.", "1133331331333311", "..333331133333..", "...3333333333..."];
const MOUSE_COL = ["#141320", "#8e88a8", "#cfcbe3", "#ecebf7", "#ff8cc0", "#ffffff"];
function MouseLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 13) / 16} viewBox="0 0 16 13" shapeRendering="crispEdges" aria-hidden>
      {MOUSE_PX.flatMap((row, y) => row.split("").map((c, x) => (c === "." ? null : <rect key={x + "-" + y} x={x} y={y} width="1.02" height="1.02" fill={MOUSE_COL[+c]} />)))}
    </svg>
  );
}
function Watermark({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made with MouseUI — open mouseui.21st.dev"
      className="ag-wm group flex w-fit items-center gap-2 rounded-full border py-1 pl-1 pr-3 no-underline outline-none transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:pr-2 focus-visible:ring-2"
    >
      <span className="grid h-6 w-6 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[-8deg]" style={{ background: "linear-gradient(140deg,#3a1f4a,#0d0b16)" }}>
        <MouseLogo size={16} />
      </span>
      <span className="text-[12px] font-semibold tracking-[-0.02em]">
        Mouse<span style={{ color: "#c86bff" }}>UI</span>
      </span>
      <span className="grid max-w-0 grid-flow-col items-center gap-1 overflow-hidden whitespace-nowrap font-mono text-[10.5px] opacity-0 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:max-w-[180px] group-hover:opacity-100 group-focus-visible:max-w-[180px] group-focus-visible:opacity-100">
        <span className="mx-1 h-3 w-px bg-current opacity-30" />
        mouseui.21st.dev ↗
      </span>
    </a>
  );
}

/* ── component ─────────────────────────────────────────────────────────── */

export function AuthorshipLedger({
  defaultValue = [],
  onChange,
  onAsk,
  title = "Untitled",
  author = "You",
  placeholder = "Start writing. Press ⌘J to let AI continue.",
  watermark = true,
  watermarkHref = "https://mouseui.21st.dev",
  className,
  style,
}: AuthorshipLedgerProps) {
  const sc = "ag" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const taRef = React.useRef(null as HTMLTextAreaElement | null);
  const [doc, setDoc] = React.useState(() => fromRuns(defaultValue));
  const docRef = React.useRef(doc);
  docRef.current = doc;
  const [show, setShow] = React.useState(true);
  const [busy, setBusy] = React.useState(null as null | "continue" | "rewrite");
  const [reviewed, setReviewed] = React.useState(false);
  const [copied, setCopied] = React.useState("");
  const [scrub, setScrub] = React.useState(null as number | null);
  const snaps = React.useRef([{ ...fromRuns(defaultValue), t: Date.now(), k: "h" }] as Snap[]);
  const [, bump] = React.useState(0);
  const [aiAt, setAiAt] = React.useState(-1);

  const commit = React.useCallback((next: Doc, kind: string) => {
    setDoc(next);
    const s = snaps.current;
    const last = s[s.length - 1];
    const now = Date.now();
    if (last && now - last.t < 900 && last.k === kind) s[s.length - 1] = { ...next, t: now, k: kind };
    else s.push({ ...next, t: now, k: kind });
    if (s.length > 240) s.splice(1, s.length - 240);
    bump((n) => n + 1);
  }, []);

  const t = tally(doc);
  const label = labelFor(t);
  const fullLabel = label + (reviewed && t.a >= 0.05 ? " · reviewed by a human" : "");

  const cb = React.useRef(onChange);
  cb.current = onChange;
  React.useEffect(() => {
    cb.current?.(toRuns(doc), { human: t.h, ai: t.a, paste: t.p, words: { human: t.wh, ai: t.wa, paste: t.wp }, label: fullLabel, reviewed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, reviewed]);

  /* typing → diff → re-author the changed span */
  const onInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const prev = docRef.current;
    const nt = e.target.value;
    const it = ((e.nativeEvent as InputEvent).inputType || "") as string;
    const by = it === "insertFromPaste" || it === "insertFromDrop" ? "p" : "h";
    let pre = 0;
    const max = Math.min(prev.text.length, nt.length);
    while (pre < max && prev.text[pre] === nt[pre]) pre++;
    let suf = 0;
    while (suf < max - pre && prev.text[prev.text.length - 1 - suf] === nt[nt.length - 1 - suf]) suf++;
    const ins = nt.length - pre - suf;
    const auth = prev.auth.slice(0, pre) + by.repeat(Math.max(0, ins)) + prev.auth.slice(prev.text.length - suf);
    commit({ text: nt, auth }, ins > 0 ? by : "d");
  };

  /* AI: continue at caret, or rewrite the selection */
  const ask = async (mode: "continue" | "rewrite") => {
    const ta = taRef.current;
    if (!ta || busy) return;
    let s = ta.selectionStart;
    let e = ta.selectionEnd;
    if (mode === "rewrite" && s === e) {
      // no selection: take the sentence around the caret
      const txt = docRef.current.text;
      const a = txt.lastIndexOf(".", s - 1);
      s = a < 0 ? 0 : a + 1;
      while (txt[s] === " " || txt[s] === "\n") s++;
      const b = txt.indexOf(".", e);
      e = b < 0 ? txt.length : b + 1;
    }
    if (mode === "continue") s = e;
    const d0 = docRef.current;
    const req = { mode, before: d0.text.slice(0, s), selection: d0.text.slice(s, e), after: d0.text.slice(e) };
    setBusy(mode);
    let out = "";
    try {
      out = onAsk ? await onAsk(req) : mode === "continue" ? CANNED_CONTINUE[Math.floor(Math.random() * CANNED_CONTINUE.length)] : CANNED_REWRITE[Math.floor(Math.random() * CANNED_REWRITE.length)];
    } catch {
      setBusy(null);
      return;
    }
    if (mode === "continue" && req.before && !/\s$/.test(req.before) && !/^\s/.test(out)) out = " " + out;
    if (mode === "continue" && !req.before.trim()) out = out.replace(/^\s+/, "");
    // remove the selection first
    let cur = { text: d0.text.slice(0, s) + d0.text.slice(e), auth: d0.auth.slice(0, s) + d0.auth.slice(e) };
    setDoc(cur);
    let i = 0;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    await new Promise((res) => {
      const step = () => {
        const n = reduce ? out.length : Math.min(out.length, i + 2 + Math.floor(Math.random() * 3));
        const chunk = out.slice(i, n);
        const at = s + i;
        cur = { text: cur.text.slice(0, at) + chunk + cur.text.slice(at), auth: cur.auth.slice(0, at) + "a".repeat(chunk.length) + cur.auth.slice(at) };
        i = n;
        setDoc(cur);
        setAiAt(s + i);
        if (i < out.length) setTimeout(step, 18 + Math.random() * 22);
        else res(null);
      };
      step();
    });
    commit(cur, "a");
    setAiAt(-1);
    setBusy(null);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + out.length, s + out.length);
    });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
      e.preventDefault();
      ask(e.shiftKey ? "rewrite" : "continue");
    }
  };

  /* view (live or scrubbed) */
  const s = snaps.current;
  const viewing = scrub !== null && scrub < s.length - 1 ? s[scrub] : null;
  const view: Doc = viewing || doc;
  const segs = [] as { text: string; c: string; i: number }[];
  for (let i = 0; i < view.text.length; ) {
    const c = view.auth[i];
    let j = i;
    while (j < view.text.length && view.auth[j] === c) j++;
    segs.push({ text: view.text.slice(i, j), c, i });
    i = j;
  }
  const vt = viewing ? tally(viewing) : t;

  const manifest = () =>
    JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: title,
        author: { "@type": "Person", name: author },
        dateModified: new Date().toISOString(),
        disclosure: {
          label: fullLabel,
          share: { human: +t.h.toFixed(3), ai: +t.a.toFixed(3), pasted: +t.p.toFixed(3) },
          words: { human: t.wh, ai: t.wa, pasted: t.wp },
          humanReviewed: reviewed,
          spans: toRuns(doc).reduce(
            (acc, r) => {
              acc.list.push({ start: acc.at, end: acc.at + r.text.length, by: r.by });
              acc.at += r.text.length;
              return acc;
            },
            { at: 0, list: [] as { start: number; end: number; by: string }[] }
          ).list,
        },
      },
      null,
      2
    );
  const badgeHtml = () =>
    `<span class="ai-disclosure" data-ai-share="${Math.round(t.a * 100)}" title="${Math.round(t.h * 100)}% human · ${Math.round(t.a * 100)}% AI${t.p ? " · " + Math.round(t.p * 100) + "% pasted" : ""}">${fullLabel}</span>`;
  const copy = (what: "json" | "html") => {
    navigator.clipboard?.writeText(what === "json" ? manifest() : badgeHtml()).then(() => {
      setCopied(what);
      setTimeout(() => setCopied(""), 1400);
    });
  };

  const pct = (v: number) => Math.round(v * 100) + "%";

  const css = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap');
.${sc}{--paper:#f6f4ec;--paper2:#efece1;--rule:#cfe0dc;--margin:#e8a39c;--ink:#1e2a25;--mute:#6f776f;--line:#dcd7c9;--ai:#2f4fd8;--aiBg:rgba(47,79,216,.12);--aiLine:rgba(47,79,216,.55);--paste:#b86a00;--pasteBg:rgba(245,158,11,.16);--human:#1e2a25;--hum:#2e7d5b;--wmbg:#fffdf7;--wmfg:#111;--wmln:#d9d5ca;font-family:Geist,ui-sans-serif,system-ui,sans-serif}
.dark .${sc},.${sc}.dark{--paper:#111613;--paper2:#18201b;--rule:#1d2b26;--margin:#5a2b28;--ink:#e6ece7;--mute:#89938b;--line:#26302a;--ai:#8ea2ff;--aiBg:rgba(110,135,255,.16);--aiLine:rgba(142,162,255,.6);--paste:#f5b04a;--pasteBg:rgba(245,158,11,.15);--human:#e6ece7;--hum:#5ccf98;--wmbg:#151515;--wmfg:#f3f1ea;--wmln:#2e2e2e}
.${sc} .ag-mono{font-family:"Geist Mono",ui-monospace,monospace}
.${sc} .ag-serif{font-family:"Instrument Serif",Georgia,serif}
.${sc} .ag-wm{background:var(--wmbg);color:var(--wmfg);border-color:var(--wmln)}
.${sc} .ag-paper{background-color:var(--paper);background-image:linear-gradient(to right,transparent 55px,var(--margin) 55px,var(--margin) 56px,transparent 56px),repeating-linear-gradient(to bottom,transparent 0 31px,var(--rule) 31px 32px);background-position:0 0,0 22px}
.${sc} .ag-text,.${sc} .ag-ta{font:400 17px/32px Geist,ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.005em;padding:22px 26px 40px 74px;white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;tab-size:4}
.${sc} .ag-ta{position:absolute;inset:0;width:100%;height:100%;resize:none;overflow:hidden;background:transparent;border:0;outline:none;color:transparent;caret-color:var(--ink);-webkit-text-fill-color:transparent}
.${sc} .ag-ta::selection{background:rgba(120,120,120,.28)}
.${sc} .ag-ta::placeholder{color:var(--mute);-webkit-text-fill-color:var(--mute);opacity:.7}
.${sc} .ag-text{color:var(--human);pointer-events:none}
.${sc} .ag-text span{transition:background .3s,color .3s,box-shadow .3s}
.${sc}.ag-show .ag-text .c-a{color:var(--ai);background:var(--aiBg);box-shadow:inset 0 -1.5px 0 var(--aiLine);border-radius:2px}
.${sc}.ag-show .ag-text .c-p{color:var(--paste);background:var(--pasteBg);box-shadow:inset 0 -1.5px 0 color-mix(in srgb,var(--paste) 55%,transparent);border-radius:2px}
.${sc} .ag-caret{display:inline-block;width:2px;height:20px;margin:0 1px -4px;background:var(--ai);animation:${sc}-b .7s steps(2) infinite}
@keyframes ${sc}-b{50%{opacity:0}}
.${sc} .ag-side{background:var(--paper2);border-color:var(--line);color:var(--ink)}
.${sc} .ag-btn{border:1px solid var(--line);background:var(--paper);transition:background .15s,transform .1s}
.${sc} .ag-btn:hover{background:color-mix(in srgb,var(--paper) 70%,var(--line))}
.${sc} .ag-btn:active{transform:translateY(1px)}
.${sc} .ag-range{-webkit-appearance:none;appearance:none;background:transparent;width:100%;height:22px}
.${sc} .ag-range::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:22px;border-radius:4px;background:var(--ink);border:2px solid var(--paper2);cursor:grab;margin-top:-8px}
.${sc} .ag-range::-moz-range-thumb{width:12px;height:20px;border-radius:4px;background:var(--ink);border:2px solid var(--paper2)}
.${sc} .ag-range::-webkit-slider-runnable-track{height:6px;background:transparent}
.${sc} .ag-stamp{transform:rotate(-2.5deg);border:2px solid currentColor;box-shadow:inset 0 0 0 2px var(--paper2),inset 0 0 0 3px currentColor}
.${sc} .ag-scroll{scrollbar-width:thin;scrollbar-color:var(--line) transparent}
@media (max-width:640px){.${sc} .ag-paper{background-image:linear-gradient(to right,transparent 33px,var(--margin) 33px,var(--margin) 34px,transparent 34px),repeating-linear-gradient(to bottom,transparent 0 31px,var(--rule) 31px 32px)}.${sc} .ag-text,.${sc} .ag-ta{font-size:16px;padding:22px 16px 40px 48px}}
@media (prefers-reduced-motion:reduce){.${sc} .ag-caret{animation:none}}
`;

  const tick = (k: string) => (k === "a" ? "var(--ai)" : k === "p" ? "var(--paste)" : k === "d" ? "var(--mute)" : "var(--hum)");
  const stampColor = t.a < 0.05 ? "var(--hum)" : t.a < 0.75 ? "var(--ai)" : "var(--ai)";

  return (
    <div className={cn(sc, "flex flex-col overflow-clip border md:flex-row", show && "ag-show", className)} style={{ borderColor: "var(--line)", ...style }}>
      <style>{css}</style>

      {/* manuscript */}
      <section className="flex min-h-[58%] min-w-0 flex-1 flex-col md:min-h-0" style={{ background: "var(--paper)", color: "var(--ink)" }}>
        <header className="flex flex-wrap items-center gap-2 border-b px-4 py-3 sm:px-5" style={{ borderColor: "var(--line)" }}>
          <div className="w-full min-w-0 sm:w-auto sm:flex-1">
            <div className="ag-serif truncate text-[24px] leading-none tracking-[-0.01em]">{title}</div>
            <div className="ag-mono mt-1 truncate text-[10.5px] uppercase tracking-[.14em] text-[var(--mute)]">
              {author} · {t.wh + t.wa + t.wp} words
            </div>
          </div>
          <button type="button" onClick={() => ask("continue")} disabled={!!busy || !!viewing} className="ag-btn flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai)] disabled:opacity-50">
            <span style={{ color: "var(--ai)" }}>✦</span> {busy === "continue" ? "Writing…" : "Continue"}
            <kbd className="ag-mono ml-0.5 hidden text-[10px] text-[var(--mute)] sm:inline">⌘J</kbd>
          </button>
          <button type="button" onClick={() => ask("rewrite")} disabled={!!busy || !!viewing} className="ag-btn flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai)] disabled:opacity-50">
            <span style={{ color: "var(--ai)" }}>↻</span> {busy === "rewrite" ? "Rewriting…" : "Rewrite"}
          </button>
          <button type="button" role="switch" aria-checked={show} onClick={() => setShow(!show)} className="ag-btn flex h-8 items-center gap-2 rounded-[9px] px-2.5 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai)]">
            <span className="relative h-3.5 w-6 rounded-full transition-colors" style={{ background: show ? "var(--ink)" : "var(--line)" }}>
              <span className="absolute top-[2px] h-2.5 w-2.5 rounded-full transition-all" style={{ left: show ? 12 : 2, background: "var(--paper)" }} />
            </span>
            Ink
          </button>
        </header>

        <div className="ag-scroll relative min-h-0 flex-1 overflow-y-auto">
          {viewing && (
            <div className="ag-mono sticky top-0 z-10 flex items-center justify-between gap-2 px-4 py-1.5 text-[11px]" style={{ background: "var(--ink)", color: "var(--paper)" }}>
              <span>
                Viewing revision {(scrub || 0) + 1} of {s.length} · {new Date(viewing.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
              <span className="flex gap-3">
                <button type="button" className="underline-offset-2 hover:underline" onClick={() => { commit({ text: viewing.text, auth: viewing.auth }, "h"); setScrub(null); }}>
                  Restore
                </button>
                <button type="button" className="underline-offset-2 hover:underline" onClick={() => setScrub(null)}>
                  Back to now
                </button>
              </span>
            </div>
          )}
          <div className="ag-paper relative min-h-full">
            <div className="ag-text" aria-hidden>
              {segs.map((g) => {
                const caretHere = !viewing && aiAt >= g.i && aiAt <= g.i + g.text.length && g.c === "a";
                if (!caretHere) return <span key={g.i} className={"c-" + g.c}>{g.text}</span>;
                const k = aiAt - g.i;
                return (
                  <span key={g.i} className="c-a">
                    {g.text.slice(0, k)}
                    <span className="ag-caret" />
                    {g.text.slice(k)}
                  </span>
                );
              })}
              {"​\n"}
            </div>
            {!viewing && (
              <textarea
                ref={taRef}
                value={doc.text}
                onChange={onInput}
                onKeyDown={onKey}
                readOnly={!!busy}
                spellCheck={false}
                placeholder={placeholder}
                aria-label={title + " — editor. Ctrl or Cmd J to continue with AI, add Shift to rewrite."}
                className="ag-ta"
              />
            )}
          </div>
        </div>

        <footer className="ag-mono flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-4 py-2 text-[10.5px] text-[var(--mute)] sm:px-5" style={{ borderColor: "var(--line)" }}>
          <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--hum)" }} /> typed</span>
          <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--ai)" }} /> AI</span>
          <span className="flex items-center gap-1.5"><i className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--paste)" }} /> pasted</span>
          <span className="ml-auto hidden sm:inline">Type over AI text and it becomes yours</span>
        </footer>
      </section>

      {/* ledger */}
      <aside className="ag-side ag-scroll flex max-h-[42%] shrink-0 flex-col gap-5 overflow-y-auto border-t p-5 md:max-h-none md:w-[320px] md:border-l md:border-t-0">
        <div>
          <div className="ag-mono text-[10px] uppercase tracking-[.18em] text-[var(--mute)]">Ledger {viewing ? "· then" : "· now"}</div>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full" style={{ background: "var(--line)" }} role="img" aria-label={`${pct(vt.h)} human, ${pct(vt.a)} AI, ${pct(vt.p)} pasted`}>
            <div className="h-full transition-all duration-500" style={{ width: pct(vt.h), background: "var(--hum)" }} />
            <div className="h-full transition-all duration-500" style={{ width: pct(vt.a), background: "var(--ai)" }} />
            <div className="h-full transition-all duration-500" style={{ width: pct(vt.p), background: "var(--paste)" }} />
          </div>
          <table className="mt-3 w-full text-[13px]">
            <tbody>
              {[
                ["Typed by a person", vt.h, vt.wh, "var(--hum)"],
                ["Written by AI", vt.a, vt.wa, "var(--ai)"],
                ["Pasted in", vt.p, vt.wp, "var(--paste)"],
              ].map(([k, v, w, c]) => (
                <tr key={k as string} className="border-b border-dashed" style={{ borderColor: "var(--line)" }}>
                  <td className="py-1.5">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: c as string }} />
                    {k}
                  </td>
                  <td className="ag-mono py-1.5 text-right text-[11.5px] tabular-nums text-[var(--mute)]">{w as number} w</td>
                  <td className="ag-mono w-12 py-1.5 text-right text-[12px] font-semibold tabular-nums">{pct(v as number)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <div className="ag-mono text-[10px] uppercase tracking-[.18em] text-[var(--mute)]">History · {s.length} revision{s.length === 1 ? "" : "s"}</div>
          <div className="relative mt-3">
            <div className="pointer-events-none absolute inset-x-[7px] top-1/2 flex h-4 -translate-y-1/2 items-center">
              {s.map((x, i) => (
                <span key={i} className="absolute h-full w-[2px] rounded-full" style={{ left: (s.length > 1 ? (i / (s.length - 1)) * 100 : 0) + "%", background: tick(x.k), opacity: scrub !== null && i > scrub ? 0.25 : 1 }} />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, s.length - 1)}
              value={scrub ?? s.length - 1}
              onChange={(e) => {
                const v = +e.target.value;
                setScrub(v >= s.length - 1 ? null : v);
              }}
              aria-label="Scrub through revisions"
              className="ag-range relative"
            />
          </div>
          <div className="ag-mono mt-1 flex justify-between text-[10px] text-[var(--mute)]">
            <span>first draft</span>
            <span>now</span>
          </div>
        </div>

        <div>
          <div className="ag-mono text-[10px] uppercase tracking-[.18em] text-[var(--mute)]">Disclosure</div>
          <div className="mt-4 flex justify-center">
            <div className="ag-stamp ag-mono rounded-[6px] px-3 py-2 text-center text-[11px] font-semibold uppercase leading-snug tracking-[.12em]" style={{ color: stampColor }}>
              {label}
              {reviewed && t.a >= 0.05 && <div className="mt-0.5 text-[9.5px] tracking-[.14em] opacity-80">reviewed by a human</div>}
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-snug">
            <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--ink)]" />
            <span>
              I reviewed this and take editorial responsibility for it
              <span className="mt-0.5 block text-[11px] text-[var(--mute)]">EU AI Act Art. 50(4) exempts AI text that a human reviewed and stands behind.</span>
            </span>
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => copy("html")} className="ag-btn ag-mono h-8 rounded-[9px] text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai)]">
              {copied === "html" ? "copied ✓" : "copy badge"}
            </button>
            <button type="button" onClick={() => copy("json")} className="ag-btn ag-mono h-8 rounded-[9px] text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai)]">
              {copied === "json" ? "copied ✓" : "copy JSON-LD"}
            </button>
          </div>
        </div>

        {watermark && (
          <div className="mt-auto flex justify-center pt-1">
            <Watermark href={watermarkHref} />
          </div>
        )}
      </aside>
    </div>
  );
}

export default AuthorshipLedger;
