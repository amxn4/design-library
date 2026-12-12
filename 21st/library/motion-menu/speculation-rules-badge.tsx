// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// speculation rules badge — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"S\">\n        <header><span class=\"num\">168</span><h3>Speculation rules</h3><div class=\"tags\"><i>native</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"speculation-rules-badge\" href=\"/r/speculation-rules-badge.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/speculation-rules-badge\">See the code \u2192</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <span class=\"nv-ok\" id=\"spec-ok\"></span>\n          <a class=\"btn\" href=\"/annex.html\" style=\"text-decoration:none;\">visit the annex \u2014 it's already prerendered</a>\n          <p style=\"font-family:var(--mono); font-size:.66rem; color:var(--dim); text-align:center;\">this page speculatively prerenders the annex in the background \u2014<br>the navigation is 0ms when you click</p>\n        </div>\n        <p class=\"order\">Say: <b>\"instant nav via 168\"</b> \u2014 one script tag in the head. The cheapest expensive-feeling upgrade on the entire menu.</p>\n      </article>";

export function SpeculationRulesBadge() {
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
        /* ---- 168 · speculation rules badge ---- */
        {
          const ok = HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules');
          const el = document.getElementById('spec-ok');
          el.className = 'nv-ok ' + (ok ? 'y' : 'n');
          el.textContent = ok ? 'prerendering active in this browser' : 'not supported here — normal navigation';
        }
      } catch (err: any) {
        console.warn("[motion-menu] speculation-rules-badge failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpeculationRulesBadge;
