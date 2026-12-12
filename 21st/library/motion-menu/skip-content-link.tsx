// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Skip-to-content link — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">439</span><h3>Skip-to-content link</h3><div class=\"tags\"><i>chrome</i><i>accessibility</i><i>focus</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"skip-content-link\" href=\"/r/skip-content-link.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='skpc-wrap'><a class='skpc-link skpc-preview' href='#skpc-target'>Skip to main content</a><p class='skpc-note'>Hidden off-screen by default, appears on keyboard focus. Shown here for preview.</p></div></div>\n        <p class=\"order\">Say: &quot;wire up skip to content&quot; \u2014 off-screen until keyboard focus, then it snaps into view; reach for it on any page with real navigation chrome above the main content.</p>\n      </article>";

export function SkipContentLink() {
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
        console.warn("[motion-menu] skip-content-link failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SkipContentLink;
