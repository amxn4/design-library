// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-column with margin note — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">328</span><h3>Two-column with margin note</h3><div class=\"tags\"><i>content</i><i>editorial</i><i>layout</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-column-margin-note\" href=\"/r/two-column-margin-note.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"tcn\">\n  <div class=\"tcn-main\">\n    <h3 class=\"tcn-h\">A subheading</h3>\n    <p class=\"tcn-p\">Body copy sits in the wide column. The narrow column beside it carries a note, a definition, or a figure \u2014 the thing a footnote would have buried.</p>\n  </div>\n  <aside class=\"tcn-note\"><span class=\"tcn-n\">Note</span><p>A short aside, set small.</p></aside>\n</div></div>\n        <p class=\"order\">Say: &quot;body copy with a margin note&quot; \u2014 the printed-page move: a narrow annotation column beside the text.</p>\n      </article>";

export function TwoColumnMarginNote() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const $ = (s: string) => host.querySelector(s) as HTMLElement | null;
    let disposed = false;
    const cleanup: Array<() => void> = [];

    (async () => {
      if (disposed) return;
      try {

      } catch (err: any) {
        console.warn("[motion-menu] two-column-margin-note failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoColumnMarginNote;
