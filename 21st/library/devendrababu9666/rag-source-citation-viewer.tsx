"use client";
import { useState, type CSSProperties } from "react";

type Source = {
  id: number;
  title: string;
  kind: string;
  where: string;
  excerpt: string;
  match: string; // exact phrase inside excerpt that supports the claim
  color: string;
};

type Segment = { text: string; cite?: number };

type Props = { segments?: Segment[]; sources?: Source[] };

const demoSegments: Segment[] = [
  { text: "Refunds are issued within 5 business days of approval.", cite: 1 },
  { text: "Annual plans can be refunded in full within 30 days of purchase.", cite: 2 },
  { text: "Monthly plans are not refundable after the billing date.", cite: 3 },
  { text: "Most banks show the money within a week." },
];

const demoSources: Source[] = [
  {
    id: 1,
    title: "Refund Policy",
    kind: "Help center",
    where: "Section 2",
    excerpt:
      "Once a refund is approved, we issue it to the original payment method within 5 business days.",
    match: "within 5 business days",
    color: "#FFC93C",
  },
  {
    id: 2,
    title: "Billing FAQ",
    kind: "PDF",
    where: "Page 4",
    excerpt:
      "Customers on an annual plan are eligible for a full refund if they request it within 30 days of the purchase date.",
    match: "full refund if they request it within 30 days",
    color: "#5FD8B0",
  },
  {
    id: 3,
    title: "Terms of Service",
    kind: "Legal",
    where: "Clause 7.3",
    excerpt:
      "Monthly subscriptions renew automatically and are not refundable once the billing date has passed.",
    match: "not refundable once the billing date has passed",
    color: "#FF8FB8",
  },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600&family=Newsreader:opsz,wght@6..72,400&display=swap');
@property --a { syntax: '<percentage>'; inherits: false; initial-value: 42%; }

.ev {
  --paper: #f5f6fa; --card: #ffffff; --ink: #181a2b; --muted: #666b80; --line: #dfe2ec;
  width: 100%; max-width: 640px; box-sizing: border-box; padding: 28px;
  background: var(--paper); color: var(--ink);
  border: 1px solid var(--line); border-radius: 20px;
  font-family: 'Bricolage Grotesque', system-ui, sans-serif;
}
.dark .ev {
  --paper: #13151f; --card: #1a1d2a; --ink: #eceef6; --muted: #9a9fb4; --line: #2a2e40;
}
.ev * { box-sizing: border-box; }

.ev-answer { margin: 0; font-size: 21px; line-height: 1.7; letter-spacing: -0.01em; }

.ev-mark {
  --x: color-mix(in srgb, var(--m) var(--a), transparent);
  display: inline; margin: 0 -0.12em; padding: 0 0.12em;
  cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent;
  background-image: linear-gradient(to bottom, transparent 36%, var(--x) 36%, var(--x) 94%, transparent 94%);
  background-repeat: no-repeat; background-size: 100% 100%;
  border-radius: 0.2em;
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
  transition: --a .25s ease, opacity .25s ease;
  animation: ev-draw .9s cubic-bezier(.2,.7,.2,1) both;
}
.ev-mark:focus-visible, .ev-head:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
@keyframes ev-draw { from { background-size: 0% 100%; } to { background-size: 100% 100%; } }

.ev-chip {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 1.3em; height: 1.3em; margin-left: .3em; padding: 0 .3em;
  border-radius: 99px; background: var(--m); color: #1a1a1a;
  font-size: .55em; font-weight: 600; line-height: 1; vertical-align: .85em;
}
.ev-gap { border-bottom: 2px dashed #E0A100; cursor: help; transition: opacity .25s ease; }
.ev-gap .ev-chip { background: transparent; border: 1.5px dashed #E0A100; color: var(--ink); }

.ev-sources { list-style: none; margin: 28px 0 0; padding: 0; display: grid; gap: 8px; }
.ev-src {
  background: var(--card); border: 1px solid var(--line); border-radius: 12px;
  overflow: hidden; transition: border-color .25s ease, box-shadow .25s ease;
}
.ev-src[data-on="true"] { border-color: var(--m); box-shadow: 0 0 0 1px var(--m); }
.ev-head {
  all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 12px 14px; cursor: pointer;
}
.ev-dot {
  flex: none; width: 24px; height: 24px; display: grid; place-items: center;
  border-radius: 8px; background: var(--m); color: #1a1a1a; font-size: 12px; font-weight: 600;
}
.ev-title { font-size: 15px; font-weight: 600; }
.ev-meta { margin-left: auto; font-size: 13px; color: var(--muted); text-align: right; }

.ev-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .4s cubic-bezier(.2,.7,.2,1); }
.ev-src[data-on="true"] .ev-body { grid-template-rows: 1fr; }
.ev-body > div { overflow: hidden; }
.ev-quote {
  margin: 0; padding: 2px 18px 18px 50px;
  font-family: 'Newsreader', Georgia, serif; font-size: 18px; line-height: 1.6;
}
.ev-quote mark {
  color: inherit; padding: 0 .1em; border-radius: .2em;
  background: color-mix(in srgb, var(--m) 70%, transparent);
}

.ev-foot { display: flex; align-items: center; gap: 14px; margin-top: 22px; font-size: 13px; color: var(--muted); }
.ev-bars { display: flex; gap: 4px; flex: none; }
.ev-bars i { display: block; width: 24px; height: 6px; border-radius: 3px; background: var(--m); }
.ev-bars i.gap { background: transparent; border: 1.5px dashed #E0A100; }

@media (max-width: 480px) {
  .ev { padding: 20px; }
  .ev-answer { font-size: 18px; }
  .ev-meta { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ev-mark { animation: none; }
  .ev-body, .ev-src, .ev-mark, .ev-gap { transition: none; }
}
`;

export function Component({
  segments = demoSegments,
  sources = demoSources,
}: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(1);
  const active = hover ?? pin;

  const byId = (id?: number) => sources.find((s) => s.id === id);
  const togglePin = (id: number) => setPin((p) => (p === id ? null : id));
  const backed = segments.filter((s) => byId(s.cite)).length;

  return (
    <div className="ev">
      <style>{css}</style>

      <p className="ev-answer">
        {segments.map((seg, i) => {
          const src = byId(seg.cite);
          const dim = active !== null && src?.id !== active;

          if (!src) {
            return (
              <span key={i}>
                <span
                  className="ev-gap"
                  title="No source found. Check this before relying on it."
                  style={{ opacity: dim ? 0.55 : 1 }}
                >
                  {seg.text}
                  <span className="ev-chip" aria-label="No source found">?</span>
                </span>{" "}
              </span>
            );
          }

          const strong = active === src.id;
          return (
            <span key={i}>
              <span
                role="button"
                tabIndex={0}
                className="ev-mark"
                aria-pressed={pin === src.id}
                aria-label={`${seg.text} Source ${src.id}: ${src.title}`}
                style={
                  {
                    "--m": src.color,
                    "--a": strong ? "88%" : "42%",
                    animationDelay: `${i * 0.5}s`,
                    opacity: dim ? 0.55 : 1,
                  } as CSSProperties
                }
                onMouseEnter={() => setHover(src.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(src.id)}
                onBlur={() => setHover(null)}
                onClick={() => togglePin(src.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    togglePin(src.id);
                  }
                }}
              >
                {seg.text}
                <span className="ev-chip">{src.id}</span>
              </span>{" "}
            </span>
          );
        })}
      </p>

      <ul className="ev-sources">
        {sources.map((s) => {
          const on = active === s.id;
          const at = s.excerpt.indexOf(s.match);
          const before = at >= 0 ? s.excerpt.slice(0, at) : s.excerpt;
          const hit = at >= 0 ? s.match : "";
          const after = at >= 0 ? s.excerpt.slice(at + s.match.length) : "";

          return (
            <li
              key={s.id}
              className="ev-src"
              data-on={on}
              style={{ "--m": s.color } as CSSProperties}
            >
              <button
                type="button"
                className="ev-head"
                aria-expanded={on}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => togglePin(s.id)}
              >
                <span className="ev-dot">{s.id}</span>
                <span className="ev-title">{s.title}</span>
                <span className="ev-meta">
                  {s.kind}, {s.where}
                </span>
              </button>
              <div className="ev-body" aria-hidden={!on}>
                <div>
                  <p className="ev-quote">
                    {before}
                    {hit && <mark>{hit}</mark>}
                    {after}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="ev-foot">
        <span className="ev-bars" aria-hidden="true">
          {segments.map((seg, i) => {
            const src = byId(seg.cite);
            return src ? (
              <i key={i} style={{ "--m": src.color } as CSSProperties} />
            ) : (
              <i key={i} className="gap" />
            );
          })}
        </span>
        <span>
          {backed} of {segments.length} statements have a source
          {backed < segments.length ? ". Dashed ones need checking." : "."}
        </span>
      </div>
    </div>
  );
}