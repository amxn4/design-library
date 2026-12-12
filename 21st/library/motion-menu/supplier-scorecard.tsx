// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// supplier scorecard — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">220</span><h3>Supplier scorecard</h3><div class=\"tags\"><i>commerce</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"supplier-scorecard\" href=\"/r/supplier-scorecard.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><span class=\"ai-badge\">simulation</span><div class=\"scorecard\" id=\"scorecard\"></div></div>\n        <p class=\"order\">Say: <b>\"suppliers ranked via 220\"</b> \u2014 lead-time reliability, QC pass rate, freight damage \u2014 the vetting made visible.</p>\n      </article>";

export function SupplierScorecard() {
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
        /* ---- 220 · supplier scorecard ---- */
        document.getElementById('scorecard').innerHTML = '<table><tr><th>supplier</th><th>on-time</th><th>QC pass</th><th>damage</th></tr>' +
          [['Atelier N (IT)', 96, 99, '0.4%'], ['Fabrikk (DK)', 91, 97, '0.8%'], ['Meridian (VN)', 84, 95, '1.6%']]
            .map(([n, ot, qc, dm]) => `<tr><td>${n}</td><td><span class="sc-bar" style="width:${ot * 0.5}px"></span> ${ot}%</td><td><span class="sc-bar" style="width:${qc * 0.5}px"></span> ${qc}%</td><td>${dm}</td></tr>`).join('') + '</table>';
      } catch (err: any) {
        console.warn("[motion-menu] supplier-scorecard failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SupplierScorecard;
