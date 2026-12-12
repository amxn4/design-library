// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// wave text — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">65</span><h3>Wave text</h3><div class=\"tags\"><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"wave-text\" href=\"/r/wave-text.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"wave-text\" id=\"wave-text\">Undulate</div></div>\n        <p class=\"order\">Say: <b>\"playful accent = 65\"</b> \u2014 letters ride a standing wave. Loaders, empty states, footers.</p>\n      </article>";

export function WaveText() {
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
        /* ---- 65 · wave text ---- */
        {
          const chars = splitChars(document.getElementById('wave-text'));
          gsap.to(chars, { y: -12, duration: 0.55, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 0.07 } });
        }
      } catch (err: any) {
        console.warn("[motion-menu] wave-text failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WaveText;
