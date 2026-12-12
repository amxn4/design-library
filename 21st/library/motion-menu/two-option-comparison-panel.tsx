// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-option comparison panel — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">395</span><h3>Two-option comparison panel</h3><div class=\"tags\"><i>product</i><i>comparison</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-option-comparison-panel\" href=\"/r/two-option-comparison-panel.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pct-wrap\">\n  <div class=\"pct-side\">\n    <p class=\"pct-name\">Alta bench</p>\n    <div class=\"pct-row\"><span>Material</span><span>Solid walnut</span></div>\n    <div class=\"pct-row\"><span>Finish</span><span>Hardwax oil</span></div>\n  </div>\n  <div class=\"pct-rule\"><span class=\"pct-vs\">vs</span></div>\n  <div class=\"pct-side\">\n    <p class=\"pct-name\">Kelda bench</p>\n    <div class=\"pct-row\"><span>Material</span><span>White oak</span></div>\n    <div class=\"pct-row\"><span>Finish</span><span>Natural oil</span></div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;compare two panel is &lt;n&gt;&quot; \u2014 two options side by side split by a centre rule, each with its own short spec stack; reach for it when a buyer is choosing between exactly two things.</p>\n      </article>";

export function TwoOptionComparisonPanel() {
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
        console.warn("[motion-menu] two-option-comparison-panel failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoOptionComparisonPanel;
