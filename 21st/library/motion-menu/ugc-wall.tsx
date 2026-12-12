// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// UGC wall — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">212</span><h3>UGC gallery wall</h3><div class=\"tags\"><i>social proof</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"ugc-wall\" href=\"/r/ugc-wall.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><span class=\"ai-badge\">pattern demo</span><div class=\"ugcwall\" id=\"ugcwall\"></div></div>\n        <p class=\"order\">Say: <b>\"worn by real people = 212\"</b> \u2014 the as-seen-on wall, hover to see who. Social proof as texture.</p>\n      </article>";

export function UgcWall() {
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
        /* ---- 212 · UGC wall ---- */
        {
          const wall = document.getElementById('ugcwall');
          const NAMES = ['@mara.k', '@jules', '@kai_west', '@annavo', '@theo.b', '@lin.h', '@rosa', '@dmnk'];
          NAMES.forEach((n, i) => {
            const t = document.createElement('div');
            t.className = 'ugc-tile';
            t.style.background = `linear-gradient(${120 + i * 40}deg, ${['#7a5cff', '#b7ff2e', '#0ea5b7', '#ff6e9c'][i % 4]}66, #14141c)`;
            t.innerHTML = `<span>${n}</span>`;
            wall.appendChild(t);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] ugc-wall failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default UgcWall;
