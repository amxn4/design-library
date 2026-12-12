// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// circular text — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">58</span><h3>Circular text</h3><div class=\"tags\"><i>SVG</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"circular-text\" href=\"/r/circular-text.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <svg class=\"circ-text\" id=\"circ-text\" width=\"190\" viewBox=\"0 0 200 200\">\n            <defs><path id=\"circle-path\" d=\"M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0\"/></defs>\n            <text><textPath href=\"#circle-path\">est. 2026 \u00b7 motion menu \u00b7 point at a number \u00b7 </textPath></text>\n          </svg>\n        </div>\n        <p class=\"order\">Say: <b>\"badge/stamp = 58\"</b> \u2014 rotating ring of type. Corner badges, seals, section markers.</p>\n      </article>";

export function CircularText() {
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
        /* ---- 58 · circular text ---- */
        gsap.to('#circ-text', { rotation: 360, transformOrigin: '50% 50%', duration: 22, ease: 'none', repeat: -1 });
      } catch (err: any) {
        console.warn("[motion-menu] circular-text failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CircularText;
