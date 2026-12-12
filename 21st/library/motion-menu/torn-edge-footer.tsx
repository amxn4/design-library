// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Torn-edge footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">564</span><h3>Torn-edge footer</h3><div class=\"tags\"><i>footer</i><i>editorial</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"torn-edge-footer\" href=\"/r/torn-edge-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"fte-wrap\">\n  <div class=\"fte-tear\" aria-hidden=\"true\"></div>\n  <div class=\"fte-body\">\n    <span class=\"fte-mark\">HEARTHLINE</span>\n    <nav class=\"fte-nav\" aria-label=\"Footer\"><a href=\"#\">Work</a><a href=\"#\">About</a><a href=\"#\">Contact</a></nav>\n    <span class=\"fte-meta\">\u00a9 2026</span>\n  </div>\n</footer></div>\n        <p class=\"order\">Say: &quot;tear the top edge of the footer&quot; \u2014 a repeating mask cuts a ticket-stub scallop along the top of the footer surface, plain sign-off underneath.</p>\n      </article>";

export function TornEdgeFooter() {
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
        console.warn("[motion-menu] torn-edge-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TornEdgeFooter;
