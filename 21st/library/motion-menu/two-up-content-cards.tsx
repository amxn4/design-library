// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-up content cards — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">410</span><h3>Two-up content cards</h3><div class=\"tags\"><i>content</i><i>cards</i><i>layout</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-up-content-cards\" href=\"/r/two-up-content-cards.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"tuc\">\n  <article class=\"tuc-card\"><span class=\"tuc-k\">Guide</span><h4>A title</h4><p>One line about what it covers.</p><a href=\"#\">Read \u2192</a></article>";

export function TwoUpContentCards() {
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
        console.warn("[motion-menu] two-up-content-cards failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoUpContentCards;
