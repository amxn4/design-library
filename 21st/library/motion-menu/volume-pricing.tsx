// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// volume pricing — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">134</span><h3>Volume pricing</h3><div class=\"tags\"><i>B2B</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"volume-pricing\" href=\"/r/volume-pricing.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"volmx\">\n            <table id=\"vm-table\"></table>\n            <div class=\"vm-row\"><span>qty</span><input type=\"range\" id=\"vm-qty\" min=\"1\" max=\"24\" value=\"3\" aria-label=\"vm-qty\"><b id=\"vm-qty-n\" style=\"color:var(--txt)\">3</b></div>\n            <div class=\"vm-row\" style=\"justify-content:space-between;\"><span class=\"vm-nudge\" id=\"vm-nudge\"></span><span class=\"vm-total\" id=\"vm-total\"></span></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"tiers shown via 134\"</b> \u2014 buyers watch themselves unlock the next discount. Self-qualification without a sales call.</p>\n      </article>";

export function VolumePricing() {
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
        /* ---- 134 · volume pricing ---- */
        {
          const TIERS = [[1, 4, 340], [5, 9, 306], [10, 999, 272]];
          const table = document.getElementById('vm-table');
          table.innerHTML = '<tr><th>quantity</th><th>per unit</th><th>saving</th></tr>' +
            TIERS.map(([a, b, p], i) => `<tr data-i="${i}"><td>${b > 99 ? a + '+' : a + '–' + b}</td><td>$${p}</td><td>${i ? '−' + Math.round((1 - p / 340) * 100) + '%' : '—'}</td></tr>`).join('');
          const qty = document.getElementById('vm-qty');
          function update() {
            const q = Number(qty.value);
            document.getElementById('vm-qty-n').textContent = q;
            const ti = TIERS.findIndex(([a, b]) => q >= a && q <= b);
            table.querySelectorAll('tr[data-i]').forEach((tr) => tr.classList.toggle('on', Number(tr.dataset.i) === ti));
            document.getElementById('vm-total').textContent = `$${(q * TIERS[ti][2]).toLocaleString()}`;
            const next = TIERS[ti + 1];
            document.getElementById('vm-nudge').textContent = next ? `${next[0] - q} more unlocks −${Math.round((1 - next[2] / 340) * 100)}%` : 'best rate unlocked';
          }
          qty.addEventListener('input', update);
          update();
        }
      } catch (err: any) {
        console.warn("[motion-menu] volume-pricing failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VolumePricing;
