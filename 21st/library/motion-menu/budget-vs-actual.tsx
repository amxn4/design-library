// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// budget vs actual — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">218</span><h3>Budget vs actual</h3><div class=\"tags\"><i>procurement</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"budget-vs-actual\" href=\"/r/budget-vs-actual.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><div class=\"budgetbars\" id=\"budgetbars\"></div></div>\n        <p class=\"order\">Say: <b>\"money honest via 218\"</b> \u2014 paired bars per category, variance called out. Trust through numbers that move.</p>\n      </article>";

export function BudgetVsActual() {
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
        /* ---- 218 · budget vs actual ---- */
        {
          const wrap = document.getElementById('budgetbars');
          const ROWS = [['Desking', 0.9, 0.84], ['Seating', 0.7, 0.74], ['Acoustics', 0.5, 0.42], ['Install', 0.35, 0.35]];
          wrap.innerHTML = ROWS.map(([n, b, a]) =>
            `<div class="bb-row">${n} — <span style="color:${a <= b ? 'var(--acc)' : '#ff8f6e'}">${a <= b ? 'under' : 'over'} ${Math.abs(Math.round((a - b) / b * 100))}%</span>
             <div class="bb-lane"><span class="bb-b" style="width:${b * 100}%"></span><span class="bb-a" data-w="${a * 100}" style="width:0"></span></div></div>`).join('');
          ScrollTrigger.create({
            trigger: wrap, start: 'top 85%', once: true,
            onEnter: () => wrap.querySelectorAll('.bb-a').forEach((el, i) => gsap.to(el, { width: el.dataset.w + '%', duration: 1, delay: i * 0.15, ease: 'power3.out' })),
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] budget-vs-actual failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BudgetVsActual;
