// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// anchored tooltip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">88</span><h3>Anchored tooltip</h3><div class=\"tags\"><i>CSS anchor</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"anchored-tooltip\" href=\"/r/anchored-tooltip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <span class=\"support-badge\" id=\"sup-88\"></span>\n          <button class=\"btn anchor-btn\" id=\"anchor-btn\">hover me</button>\n          <div class=\"anchor-tip\" id=\"anchor-tip\">tethered to my anchor \u2014 I follow it anywhere</div>\n        </div>\n        <p class=\"order\">Say: <b>\"tooltips via 88\"</b> \u2014 elements that tether themselves to an anchor. Kills positioning libraries.</p>\n      </article>";

export function AnchoredTooltip() {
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
        /* ---- 88 · anchored tooltip ---- */
        {
          setSupport('sup-88', CSS.supports('anchor-name: --a'));
          const btn = document.getElementById('anchor-btn');
          const tip = document.getElementById('anchor-tip');
          btn.addEventListener('mouseenter', () => {
            const r = btn.getBoundingClientRect();
            tip.style.left = r.left + r.width / 2 - tip.offsetWidth / 2 + 'px';
            tip.style.top = r.top - tip.offsetHeight - 10 + 'px';
            tip.classList.add('show');
          });
          btn.addEventListener('mouseleave', () => tip.classList.remove('show'));
        }
      } catch (err: any) {
        console.warn("[motion-menu] anchored-tooltip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AnchoredTooltip;
