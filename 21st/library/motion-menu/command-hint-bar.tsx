// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Command hint bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">422</span><h3>Command hint bar</h3><div class=\"tags\"><i>nav</i><i>search</i><i>chrome</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"command-hint-bar\" href=\"/r/command-hint-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><button class=\"chb\" type=\"button\"><span class=\"chb-icon\">\u2315</span><span class=\"chb-t\">Search anything</span><kbd class=\"chb-k\">\u2318K</kbd></button></div>\n        <p class=\"order\">Say: &quot;hint the command palette&quot; \u2014 a fake-input bar advertising \u2318K. The cheapest discoverability there is.</p>\n      </article>";

export function CommandHintBar() {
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
        console.warn("[motion-menu] command-hint-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CommandHintBar;
