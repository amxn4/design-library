"use client";

import { useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
 * CONTEXT CARDS — retrieved chunks for RAG / agent answers
 *
 * A header with a total count, then one card per retrieved
 * chunk: a title bar with its size, the excerpt, and a source
 * chip (file-type badge + name + open arrow). Cards rise in
 * once, staggered; the source chips settle in shortly after
 * and stay. Pass `href` on a chunk to make its chip a link.
 *
 * Props
 *   heading  header label, e.g. "Retrieved chunks"
 *   count    total shown in the header badge
 *   chunks   title, meta, body, source, badge, tone, href?
 *   chipDelay  ms before the source chips appear
 *
 * Themed with the shadcn variables so light and dark both work.
 * Reduced motion shows everything immediately.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes ctx-fade-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes ctx-fade-in{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){[data-ctx-anim]{animation:none!important;transition:none!important;opacity:1!important;transform:none!important}}
`;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

export type ContextChunkTone = "red" | "green" | "blue" | "amber" | "violet" | "neutral";

export type ContextChunk = {
  /** short name for what the chunk says */
  title: string;
  /** size or other metadata, shown right-aligned in the bar */
  meta: string;
  /** the retrieved excerpt */
  body: string;
  /** source document name */
  source: string;
  /** tiny file-type badge, e.g. "PDF" */
  badge: string;
  /** colour of the file-type badge */
  tone?: ContextChunkTone;
  /** makes the source chip a link */
  href?: string;
};

export type ContextCardsProps = {
  heading: string;
  /** total shown in the header badge */
  count: string | number;
  chunks: ContextChunk[];
  /** ms before the source chips appear */
  chipDelay?: number;
  className?: string;
};

const BADGE_TONES: Record<ContextChunkTone, string> = {
  red: "bg-rose-500",
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  neutral: "bg-muted-foreground",
};

export default function ContextCards({ heading, count, chunks, chipDelay = 700, className = "" }: ContextCardsProps) {
  const [chipsShown, setChipsShown] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setChipsShown(true), chipDelay);
    return () => clearTimeout(t);
  }, [chipDelay]);

  return (
    <section aria-label={heading} className={`flex w-full max-w-[496px] flex-col gap-2 ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <div data-ctx-anim className="flex items-center gap-2 px-0.5" style={{ animation: "ctx-fade-in 400ms ease-out both" }}>
        <h3 className="text-[14.5px] font-semibold text-foreground">{heading}</h3>
        <span className="inline-flex h-5 items-center rounded-md bg-muted px-1.5 text-[13px] font-medium tabular-nums text-muted-foreground ring-1 ring-border">
          {count}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {chunks.map((chunk, i) => {
          const chipClass =
            "inline-flex h-6 items-center gap-1.5 rounded-full bg-muted px-2 text-[13.5px] font-medium text-muted-foreground ring-1 ring-border shadow-[0_1px_1px_rgba(0,0,0,0.04)] transition-[opacity,transform,background-color,color] duration-300";
          const chipStyle = {
            opacity: chipsShown ? 1 : 0,
            transform: chipsShown ? "scale(1)" : "scale(0.95)",
            transitionTimingFunction: EASE,
            transitionDelay: chipsShown ? `${i * 80}ms` : "0ms",
          };
          const chipInner = (
            <>
              <span className={`flex h-3.5 min-w-[14px] items-center justify-center rounded-[4px] px-[2px] text-[7px] font-bold leading-none text-white ${BADGE_TONES[chunk.tone ?? "neutral"]}`}>
                {chunk.badge}
              </span>
              <span className="max-w-[288px] truncate">{chunk.source}</span>
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </>
          );

          return (
            <li
              key={`${chunk.title}-${i}`}
              data-ctx-anim
              className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-14px_rgba(0,0,0,0.16)]"
              style={{ animation: `ctx-fade-up 400ms ${EASE} ${i * 100}ms both` }}
            >
              <div className="flex items-center gap-2.5 border-b border-border px-3 py-2.5">
                <span className="flex min-w-0 items-center gap-1.5 text-[14.5px] font-medium text-foreground">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden className="shrink-0 text-muted-foreground">
                    <path d="M4 6h16M4 12h16M4 18h10" />
                  </svg>
                  <span className="truncate">{chunk.title}</span>
                </span>
                <span className="ml-auto shrink-0 text-[13.5px] tabular-nums text-muted-foreground">{chunk.meta}</span>
              </div>
              <p className="px-3 pb-1.5 pt-2 text-[14px] leading-relaxed text-muted-foreground">{chunk.body}</p>
              <div className="px-3 pb-3">
                {chunk.href ? (
                  <a
                    href={chunk.href}
                    data-ctx-anim
                    className={`${chipClass} hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                    style={chipStyle}
                  >
                    {chipInner}
                  </a>
                ) : (
                  <span data-ctx-anim className={chipClass} style={chipStyle}>
                    {chipInner}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
