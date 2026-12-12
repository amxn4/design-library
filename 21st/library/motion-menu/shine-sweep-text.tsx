// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Shine sweep text — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">62</span><h3>Shine sweep text</h3><div class=\"tags\"><i>CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shine-sweep-text\" href=\"/r/shine-sweep-text.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"shine-text\">Polished</div></div>\n        <p class=\"order\">Say: <b>\"metallic type = 62\"</b> \u2014 a light band sweeps through the letters forever. Zero JS.</p>\n      </article>";

export function ShineSweepText() {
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

      } catch (err: any) {
        console.warn("[motion-menu] shine-sweep-text failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShineSweepText;
