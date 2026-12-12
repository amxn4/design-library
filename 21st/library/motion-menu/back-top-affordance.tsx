// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Back-to-top affordance — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">405</span><h3>Back-to-top affordance</h3><div class=\"tags\"><i>chrome</i><i>navigation</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"back-top-affordance\" href=\"/r/back-top-affordance.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='btt-wrap'><div class='btt-page' aria-hidden='true'><span class='btt-line'></span><span class='btt-line'></span><span class='btt-line'></span></div><button class='btt-btn' type='button' aria-label='Back to top'><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M6 14l6-6 6 6' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></button></div></div>\n        <p class=\"order\">Say: &quot;add back-to-top&quot; \u2014 a floating round button with an up-chevron, the kind that only appears once you have scrolled.</p>\n      </article>";

export function BackTopAffordance() {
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
        console.warn("[motion-menu] back-top-affordance failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BackTopAffordance;
