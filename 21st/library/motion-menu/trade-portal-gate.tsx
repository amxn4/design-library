// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// trade portal gate — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">130</span><h3>Trade portal gate</h3><div class=\"tags\"><i>B2B</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"trade-portal-gate\" href=\"/r/trade-portal-gate.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <span class=\"ai-badge\">simulation</span>\n          <div class=\"gate\">\n            <table id=\"gate-table\"></table>\n            <div class=\"g-veil\" id=\"g-veil\">\n              <span class=\"g-lock\">\ud83d\udd12</span>\n              <span style=\"font:400 .68rem var(--mono); color:var(--txt);\">wholesale pricing is gated</span>\n              <button class=\"btn\" id=\"g-enter\">enter trade portal (demo)</button>\n            </div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"trade gate = 130\"</b> \u2014 the login wall that unlocks member pricing. Commitment signal in, repeat business out.</p>\n      </article>";

export function TradePortalGate() {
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
        /* ---- 130 · trade portal gate ---- */
        {
          const rows = [
            ['Task chair — mesh', '$340', '$221'], ['Sit-stand frame 140', '$820', '$533'], ['Meeting table 8p', '$1,450', '$943'],
          ];
          document.getElementById('gate-table').innerHTML =
            '<tr><th>product</th><th>list</th><th>trade</th></tr>' +
            rows.map(([n, l, t]) => `<tr><td>${n}</td><td>${l}</td><td class="g-trade">${t}</td></tr>`).join('');
          document.getElementById('g-enter').addEventListener('click', () => {
            document.getElementById('g-veil').classList.add('off');
            gsap.fromTo('.g-trade', { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1, delay: 0.3 });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] trade-portal-gate failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TradePortalGate;
