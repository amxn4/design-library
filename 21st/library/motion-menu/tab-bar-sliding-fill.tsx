// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Tab bar with sliding fill — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">317</span><h3>Tab bar with sliding fill</h3><div class=\"tags\"><i>nav</i><i>css</i><i>tabs</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tab-bar-sliding-fill\" href=\"/r/tab-bar-sliding-fill.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class='ntb-wrap'><nav class='ntb-bar' aria-label='Section'><a class='ntb-tab' href='#'>Overview</a><a class='ntb-tab' href='#' aria-current='page'>Guides</a><a class='ntb-tab' href='#'>Changelog</a><span class='ntb-bg' aria-hidden='true'></span></nav></div></div>\n        <p class=\"order\">Say: &quot;sliding tab bar&quot; \u2014 a filled tab background that glides between sections on hover or focus; reach for it for a secondary nav under a page header.</p>\n      </article>";

export function TabBarSlidingFill() {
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
        console.warn("[motion-menu] tab-bar-sliding-fill failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TabBarSlidingFill;
