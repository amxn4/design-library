// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// server-drawn image — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">257</span><h3>Server-drawn image</h3><div class=\"tags\"><i>real</i><i>og:image</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"server-drawn-image\" href=\"/r/server-drawn-image.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:.7rem; padding:1rem 1.2rem;\">\n          <div class=\"be-row\">\n            <input class=\"be-input\" id=\"og-n\" placeholder=\"pattern number\" value=\"84\" maxlength=\"3\" style=\"max-width:130px;\" aria-label=\"pattern number\">\n            <button class=\"btn\" id=\"og-btn\" style=\"padding:.5em 1.1em; font-size:.66rem;\">render server-side</button>\n          </div>\n          <img class=\"og-img\" id=\"og-img\" alt=\"Rendered social card appears here after using the render button\" src=\"data:image/gif;base64,R0lGODlhAQABAAAAACw=\">\n        </div>\n        <p class=\"order\">Say: <b>\"links unfurl via 257\"</b> \u2014 a function draws the social card on demand: one endpoint, infinite personalized images.</p>\n      </article>";

export function ServerDrawnImage() {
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
        /* ---- 257 · server-drawn image ---- */
        document.getElementById('og-btn').addEventListener('click', () => {
          const n = document.getElementById('og-n').value.replace(/\D/g, '') || '84';
          document.getElementById('og-img').src = `/api/card?n=${n}&b=${Date.now()}`;
        });
      } catch (err: any) {
        console.warn("[motion-menu] server-drawn-image failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ServerDrawnImage;
