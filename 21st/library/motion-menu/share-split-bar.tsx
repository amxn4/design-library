// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Share split bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">523</span><h3>Share split bar</h3><div class=\"tags\"><i>stats</i><i>proportion</i><i>chart</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"share-split-bar\" href=\"/r/share-split-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"sss\">\n  <div class=\"sss-bar\"><i class=\"sss-a\" style=\"--w:46%\"></i><i class=\"sss-b\" style=\"--w:31%\"></i><i class=\"sss-c\" style=\"--w:23%\"></i></div>\n  <div class=\"sss-key\"><span><b class=\"sss-ka\"></b>Label A 46%</span><span><b class=\"sss-kb\"></b>Label B 31%</span><span><b class=\"sss-kc\"></b>Label C 23%</span></div>\n</div></div>\n        <p class=\"order\">Say: &quot;split one bar by share&quot; \u2014 proportions in a single rule, legend underneath. Clearer than a pie, always.</p>\n      </article>";

export function ShareSplitBar() {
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
        console.warn("[motion-menu] share-split-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShareSplitBar;
