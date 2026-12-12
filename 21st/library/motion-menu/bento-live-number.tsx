// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// bento live number — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">137</span><h3>Bento grid</h3><div class=\"tags\"><i>SaaS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"bento-live-number\" href=\"/r/bento-live-number.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"bento\">\n            <div class=\"b-card b-tall\"><b>Costed plans</b>from brief to budget<br>in minutes<div class=\"b-num\" id=\"bento-n\">\u2014</div></div>\n            <div class=\"b-card\"><b>Agent ops</b>runs overnight</div>\n            <div class=\"b-card\"><b>4K assets</b>or nothing</div>\n            <div class=\"b-card b-wide\"><b>One platform</b>catalog \u2192 quote \u2192 install, one thread</div>\n            <div class=\"b-card\"><b>Trade pricing</b>transparent tiers</div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"features = 137\"</b> \u2014 the 2026 SaaS standard: mixed-size capability cards that read in five seconds.</p>\n      </article>";

export function BentoLiveNumber() {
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
        /* ---- 137 · bento live number ---- */
        {
          let n = 1240;
          setInterval(() => {
            const el = document.getElementById('bento-n');
            if (!el || el.closest('.sec-body')?.classList.contains('closed')) return;
            n += (Math.random() * 3) | 0;
            el.textContent = n.toLocaleString();
          }, 1800);
        }
      } catch (err: any) {
        console.warn("[motion-menu] bento-live-number failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BentoLiveNumber;
