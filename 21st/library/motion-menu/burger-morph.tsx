// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// burger morph — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">67</span><h3>Burger morph</h3><div class=\"tags\"><i>CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"burger-morph\" href=\"/r/burger-morph.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><button class=\"burger\" id=\"burger\" aria-label=\"menu\"><span></span><span></span><span></span></button></div>\n        <p class=\"order\">Say: <b>\"menu icon = 67\"</b> \u2014 three lines fold into an X. The detail everyone notices without noticing.</p>\n      </article>";

export function BurgerMorph() {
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
        /* ---- 67 · burger morph ---- */
        document.getElementById('burger').addEventListener('click', function () { this.classList.toggle('open'); });
      } catch (err: any) {
        console.warn("[motion-menu] burger-morph failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BurgerMorph;
