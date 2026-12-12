// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// typewriter — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">60</span><h3>Typewriter</h3><div class=\"tags\"><i>JS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"typewriter\" href=\"/r/typewriter.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"typewriter\" id=\"typewriter\"></div></div>\n        <p class=\"order\">Say: <b>\"tagline types with 60\"</b> \u2014 writes, pauses, deletes, rewrites. Simple and endlessly watchable.</p>\n      </article>";

export function Typewriter() {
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
        /* ---- 60 · typewriter ---- */
        (async function typeLoop() {
          const el = document.getElementById('typewriter');
          const lines = ['Objects with a point of view.', 'Shipped, not described.', 'Code makes revenue.'];
          let i = 0;
          while (true) {
            const text = lines[i % lines.length];
            for (let c = 1; c <= text.length; c++) { el.textContent = text.slice(0, c); await wait(45); }
            await wait(1800);
            for (let c = text.length; c >= 0; c--) { el.textContent = text.slice(0, c); await wait(18); }
            await wait(350);
            i++;
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] typewriter failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default Typewriter;
