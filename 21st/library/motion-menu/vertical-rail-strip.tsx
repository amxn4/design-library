// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Vertical rail strip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">572</span><h3>Vertical rail strip</h3><div class=\"tags\"><i>gallery</i><i>vertical</i><i>index</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"vertical-rail-strip\" href=\"/r/vertical-rail-strip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gvr-wrap\">\n  <span class=\"gvr-rail\"></span>\n  <div class=\"gvr-items\">\n    <div class=\"gvr-row\"><span class=\"gvr-dot\"></span><figure class=\"gvr-f gvr-1\"></figure></div>\n    <div class=\"gvr-row\"><span class=\"gvr-dot\"></span><figure class=\"gvr-f gvr-2\"></figure></div>\n    <div class=\"gvr-row\"><span class=\"gvr-dot\"></span><figure class=\"gvr-f gvr-3\"></figure></div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;index them down a rail&quot; \u2014 frames stacked vertically off a single connecting line, each one marked by a dot rather than a number.</p>\n      </article>";

export function VerticalRailStrip() {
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
        console.warn("[motion-menu] vertical-rail-strip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VerticalRailStrip;
