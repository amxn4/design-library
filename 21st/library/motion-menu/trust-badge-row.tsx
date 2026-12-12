// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Trust badge row — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">596</span><h3>Trust badge row</h3><div class=\"tags\"><i>product</i><i>trust</i><i>shipping</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"trust-badge-row\" href=\"/r/trust-badge-row.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ptb-wrap\">\n  <div class=\"ptb-item\"><span class=\"ptb-ico\" aria-hidden=\"true\"></span><span class=\"ptb-text\"><b>Shipping</b><i>A line about the policy.</i></span></div>\n  <div class=\"ptb-item\"><span class=\"ptb-ico\" aria-hidden=\"true\"></span><span class=\"ptb-text\"><b>Returns</b><i>A line about the policy.</i></span></div>\n  <div class=\"ptb-item\"><span class=\"ptb-ico\" aria-hidden=\"true\"></span><span class=\"ptb-text\"><b>Warranty</b><i>A line about the policy.</i></span></div>\n</div></div>\n        <p class=\"order\">Say: &quot;trust row is &lt;n&gt;&quot; \u2014 three hairline-divided policy items with a mark and a line each; reach for it right under the buy button to answer shipping, returns, and warranty before the buyer has to ask.</p>\n      </article>";

export function TrustBadgeRow() {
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
        console.warn("[motion-menu] trust-badge-row failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TrustBadgeRow;
