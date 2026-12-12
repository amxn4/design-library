// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// spec sheet — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">129</span><h3>Spec sheet</h3><div class=\"tags\"><i>procurement</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spec-sheet\" href=\"/r/spec-sheet.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"specsheet\">\n            <div class=\"ss-doc\" id=\"ss-doc\"></div>\n            <div class=\"ss-side\">\n              <select id=\"ss-pick\" style=\"background:var(--bg2); border:1px solid var(--line); color:var(--txt); border-radius:8px; font:400 .68rem var(--mono); padding:.5rem;\" aria-label=\"ss-pick\"><option>Task chair \u2014 mesh</option><option>Sit-stand frame 140</option></select>\n              <button class=\"btn\" id=\"ss-print\">print / save PDF</button>\n            </div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"submittals via 129\"</b> \u2014 branded spec sheets generated on the spot, print-ready. Non-negotiable in contract furniture.</p>\n      </article>";

export function SpecSheet() {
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
        /* ---- 129 · spec sheet ---- */
        {
          const SPECS = {
            'Task chair — mesh': { code: 'SKU-TC-201', dims: 'W660 × D660 × H980–1120 mm', seat: 'H420–560 mm', material: 'PA mesh back · steel base · nylon casters', compliance: 'BIFMA X5.1 · GREENGUARD Gold', lead: '2–4 weeks', warranty: '10 years' },
            'Sit-stand frame 140': { code: 'SKU-SD-140', dims: 'W1400 × D700 × H620–1280 mm', seat: '—', material: 'Laminate top · dual-motor steel frame', compliance: 'BIFMA X5.5 · EN 527-1', lead: '4–6 weeks', warranty: '7 years' },
          };
          const doc = document.getElementById('ss-doc');
          const pick = document.getElementById('ss-pick');
          function render() {
            const name = pick.value;
            const s = SPECS[name];
            doc.innerHTML = `<div class="ss-brand">ATELIER SUPPLY CO · SPEC</div><h4>${name}</h4>
              <table><tr><td>code</td><td>${s.code}</td></tr><tr><td>dims</td><td>${s.dims}</td></tr>
              <tr><td>seat</td><td>${s.seat}</td></tr><tr><td>materials</td><td>${s.material}</td></tr>
              <tr><td>compliance</td><td>${s.compliance}</td></tr><tr><td>lead</td><td>${s.lead}</td></tr>
              <tr><td>warranty</td><td>${s.warranty}</td></tr></table>`;
          }
          pick.addEventListener('change', render);
          render();
          document.getElementById('ss-print').addEventListener('click', () => {
            let sheet = document.getElementById('print-sheet');
            if (!sheet) {
              sheet = document.createElement('div');
              sheet.id = 'print-sheet';
              document.body.appendChild(sheet);
            }
            sheet.innerHTML = '<h1>Specification</h1>' + doc.innerHTML;
            window.print();
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] spec-sheet failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpecSheet;
