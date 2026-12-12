// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Selection &amp; scrollbar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">178</span><h3>Selection &amp; scrollbar</h3><div class=\"tags\"><i>CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"selection-amp-scrollbar\" href=\"/r/selection-amp-scrollbar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"selbox\" data-lenis-prevent><p><b>Select some of this text</b> \u2014 the highlight is branded, not browser-blue. And this box scrolls with a styled scrollbar: thin, dark, accent thumb. Two details almost every site forgets, both pure CSS, both part of feeling intentional. Keep dragging to see the scrollbar work. The default UA chrome is the last place unbranded pixels hide.</p></div></div>\n        <p class=\"order\">Say: <b>\"brand the chrome with 178\"</b> \u2014 selection color + scrollbar styling. The cheapest polish nobody skips on award sites.</p>\n      </article>";

export function SelectionAmpScrollbar() {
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
        console.warn("[motion-menu] selection-amp-scrollbar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SelectionAmpScrollbar;
