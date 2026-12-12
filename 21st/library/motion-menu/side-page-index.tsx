// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Side page index — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">429</span><h3>Side page index</h3><div class=\"tags\"><i>chrome</i><i>navigation</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"side-page-index\" href=\"/r/side-page-index.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='spx-wrap'><nav class='spx-rail' aria-label='Page sections'><ul class='spx-list'><li><a class='spx-item' href='#intro'><span class='spx-dot'></span><span class='spx-label'>Intro</span></a></li><li><a class='spx-item spx-active' href='#work' aria-current='true'><span class='spx-dot'></span><span class='spx-label'>Work</span></a></li><li><a class='spx-item' href='#process'><span class='spx-dot'></span><span class='spx-label'>Process</span></a></li><li><a class='spx-item' href='#contact'><span class='spx-dot'></span><span class='spx-label'>Contact</span></a></li></ul></nav><div class='spx-panel' aria-hidden='true'><span class='spx-panel-eyebrow'>Section 02</span><span class='spx-panel-title'>Work</span></div></div></div>\n        <p class=\"order\">Say: &quot;add a side page index&quot; \u2014 a vertical rail of dots and labels down the edge, the active section shown larger and lit.</p>\n      </article>";

export function SidePageIndex() {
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
        console.warn("[motion-menu] side-page-index failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SidePageIndex;
