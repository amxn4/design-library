// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// text-wrap toggle — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">205</span><h3>text-wrap intelligence</h3><div class=\"tags\"><i>pure CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"text-wrap-toggle\" href=\"/r/text-wrap-toggle.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem; padding:1.4rem 0;\">\n          <div class=\"twdemo\" id=\"twdemo\"><h4 style=\"font-size:1.15rem; max-width:230px;\">The quiet upgrade nobody notices until it is gone</h4></div>\n          <button class=\"btn\" id=\"tw-toggle\" style=\"font-size:.62rem; padding:.5em 1.2em;\">balance: on \u2014 toggle</button>\n        </div>\n        <p class=\"order\">Say: <b>\"headlines breathe via 205\"</b> \u2014 text-wrap: balance kills orphan words. The cheapest typography tell of a cared-for site.</p>\n      </article>";

export function TextWrapToggle() {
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
        /* ---- 205 · text-wrap toggle ---- */
        document.getElementById('tw-toggle').addEventListener('click', function () {
          const off = document.getElementById('twdemo').classList.toggle('off');
          this.textContent = off ? 'balance: off — toggle' : 'balance: on — toggle';
        });
      } catch (err: any) {
        console.warn("[motion-menu] text-wrap-toggle failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TextWrapToggle;
