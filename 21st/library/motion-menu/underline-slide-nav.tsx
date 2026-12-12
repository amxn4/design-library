// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Underline-slide nav — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">318</span><h3>Underline-slide nav</h3><div class=\"tags\"><i>nav</i><i>css</i><i>hover</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"underline-slide-nav\" href=\"/r/underline-slide-nav.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='nus-wrap'><nav class='nus-bar' aria-label='Primary'><a class='nus-link' href='#'>Work</a><a class='nus-link' href='#' aria-current='page'>Studio</a><a class='nus-link' href='#'>Journal</a><a class='nus-link' href='#'>Contact</a><span class='nus-ul' aria-hidden='true'></span></nav><p class='nus-cap'>hover any item \u2014 the rule slides, it doesn't jump</p></div></div>\n        <p class=\"order\">Say: &quot;underline-slide nav&quot; \u2014 a single rule that glides beneath whichever link is hovered or focused; reach for it on a marketing nav where restraint is the point.</p>\n      </article>";

export function UnderlineSlideNav() {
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
        console.warn("[motion-menu] underline-slide-nav failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default UnderlineSlideNav;
