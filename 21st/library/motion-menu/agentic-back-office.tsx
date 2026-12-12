// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// agentic back-office — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">56</span><h3>Agentic back-office</h3><div class=\"tags\"><i>Agent SDK</i><i>Nimos</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"agentic-back-office\" href=\"/r/agentic-back-office.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column;\">\n          <div class=\"agent-graph\">\n            <svg width=\"220\" height=\"110\">\n              <line x1=\"110\" y1=\"55\" x2=\"30\" y2=\"18\"/><line x1=\"110\" y1=\"55\" x2=\"190\" y2=\"18\"/>\n              <line x1=\"110\" y1=\"55\" x2=\"30\" y2=\"95\"/><line x1=\"110\" y1=\"55\" x2=\"190\" y2=\"95\"/>\n              <circle class=\"hub\" cx=\"110\" cy=\"55\" r=\"16\"/><text x=\"110\" y=\"59\">HUB</text>\n              <circle cx=\"30\" cy=\"18\" r=\"12\"/><text x=\"30\" y=\"22\">inv</text>\n              <circle cx=\"190\" cy=\"18\" r=\"12\"/><text x=\"190\" y=\"22\">ord</text>\n              <circle cx=\"30\" cy=\"95\" r=\"12\"/><text x=\"30\" y=\"99\">sup</text>\n              <circle cx=\"190\" cy=\"95\" r=\"12\"/><text x=\"190\" y=\"99\">fin</text>\n            </svg>\n            <div class=\"agent-status\" id=\"agent-status\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"Nimos runs 56\"</b> \u2014 agents watching inventory, triaging orders, drafting supplier mail \u2014 reporting to one hub. The business runs while you sleep.</p>\n      </article>";

export function AgenticBackOffice() {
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
        /* ---- 56 · agentic back-office ---- */
        (async function agentLoop() {
          const el = document.getElementById('agent-status');
          const lines = [
            'inv: 3 SKUs under reorder point → drafting PO…',
            'ord: #1042 flagged — address mismatch → held for review',
            'sup: chasing lead time on matte panels → email drafted',
            'fin: week closed. margin 41.2% → report posted to hub',
          ];
          let i = 0;
          while (true) {
            await typeInto(el, lines[i % lines.length], 18);
            await wait(2600);
            i++;
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] agentic-back-office failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AgenticBackOffice;
