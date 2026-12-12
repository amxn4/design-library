// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// variable-font proximity — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">57</span><h3>Variable-font proximity</h3><div class=\"tags\"><i>variable font</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"variable-font-proximity\" href=\"/r/variable-font-proximity.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"vf-word\" id=\"vf-word\">WEIGHT</div><p class=\"demo-hint\">move your cursor across the letters</p></div>\n        <p class=\"order\">Say: <b>\"headline breathes with 57\"</b> \u2014 letter weight swells near the cursor. Needs a variable font; Inter is already loaded.</p>\n      </article>";

export function VariableFontProximity() {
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
        /* ---- 57 · variable-font proximity ---- */
        {
          const word = document.getElementById('vf-word');
          const chars = splitChars(word);
          const demo = word.closest('.demo');
          demo.addEventListener('mousemove', (e) => {
            chars.forEach((ch) => {
              const r = ch.getBoundingClientRect();
              const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
              const w = Math.round(900 - Math.min(d / 130, 1) * 620);
              ch.style.fontVariationSettings = `'wght' ${w}`;
            });
          });
          demo.addEventListener('mouseleave', () => {
            chars.forEach((ch) => (ch.style.fontVariationSettings = `'wght' 300`));
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] variable-font-proximity failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VariableFontProximity;
