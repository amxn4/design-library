// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sticky section header — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">440</span><h3>Sticky section header</h3><div class=\"tags\"><i>chrome</i><i>sticky</i><i>navigation</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sticky-section-header\" href=\"/r/sticky-section-header.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='sesh-wrap'><div class='sesh-bar'><span class='sesh-num'>02</span><span class='sesh-label'>Materials and finish</span><span class='sesh-next'>Next: Process \u2192</span></div><div class='sesh-track'><span class='sesh-fill'></span></div></div></div>\n        <p class=\"order\">Say: &quot;give me the sticky section header&quot; \u2014 a slim pinned bar naming the current section with a thin progress rule beneath; reach for it on long single-page documents so a reader always knows where they are.</p>\n      </article>";

export function StickySectionHeader() {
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
        console.warn("[motion-menu] sticky-section-header failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StickySectionHeader;
