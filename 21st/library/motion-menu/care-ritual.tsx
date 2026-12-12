// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// care ritual — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">214</span><h3>Care ritual</h3><div class=\"tags\"><i>post-purchase</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"care-ritual\" href=\"/r/care-ritual.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><div class=\"careritual\" id=\"careritual\"></div></div>\n        <p class=\"order\">Say: <b>\"aftercare = 214\"</b> \u2014 a stepped care ritual that makes owning the piece feel like membership.</p>\n      </article>";

export function CareRitual() {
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
        /* ---- 214 · care ritual ---- */
        document.getElementById('careritual').innerHTML = [
          ['01', 'Wear it — skin oils keep sterling bright.'],
          ['02', 'Wipe with the cloth in the box, monthly.'],
          ['03', 'Store in the pouch, clasped, away from sun.'],
          ['04', 'Once a year — free professional refresh, on us.'],
        ].map(([n, tt]) => `<div class="cr-step"><b>${n}</b><span>${tt}</span></div>`).join('');
      } catch (err: any) {
        console.warn("[motion-menu] care-ritual failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CareRitual;
