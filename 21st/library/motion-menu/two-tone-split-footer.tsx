// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-tone split footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">455</span><h3>Two-tone split footer</h3><div class=\"tags\"><i>footer</i><i>layout</i><i>contrast</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-tone-split-footer\" href=\"/r/two-tone-split-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"fts\">\n  <div class=\"fts-a\"><span class=\"fts-k\">Get in touch</span><b>hello@example.com</b></div>\n  <div class=\"fts-b\"><a href=\"#\">Terms</a><a href=\"#\">Privacy</a><span>\u00a9 2026</span></div>\n</div></div>\n        <p class=\"order\">Say: &quot;split the footer in two tones&quot; \u2014 a contact half and a legal half, divided by a rule.</p>\n      </article>";

export function TwoToneSplitFooter() {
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
        console.warn("[motion-menu] two-tone-split-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoToneSplitFooter;
