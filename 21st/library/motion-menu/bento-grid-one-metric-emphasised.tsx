// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Bento grid, one metric emphasised — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">269</span><h3>Bento grid, one metric emphasised</h3><div class=\"tags\"><i>stats</i><i>bento</i><i>grid</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"bento-grid-one-metric-emphasised\" href=\"/r/bento-grid-one-metric-emphasised.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"bme-wrap\">\n  <div class=\"bme-grid\">\n    <div class=\"bme-cell bme-lead\"><span class=\"bme-fig\">128</span><span class=\"bme-lbl\">Benches shipped</span></div>\n    <div class=\"bme-cell\"><span class=\"bme-fig\">36</span><span class=\"bme-lbl\">Cities served</span></div>\n    <div class=\"bme-cell\"><span class=\"bme-fig\">4.9</span><span class=\"bme-lbl\">Owner rating</span></div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;stats are &lt;n&gt;&quot; \u2014 an asymmetric grid with one figure emphasised; reach for it when one metric matters more than the others and should read first.</p>\n      </article>";

export function BentoGridOneMetricEmphasised() {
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
        console.warn("[motion-menu] bento-grid-one-metric-emphasised failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BentoGridOneMetricEmphasised;
