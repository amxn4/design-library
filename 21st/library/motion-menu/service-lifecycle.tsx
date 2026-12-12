// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// service lifecycle — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">144</span><h3>Service lifecycle</h3><div class=\"tags\"><i>commerce</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"service-lifecycle\" href=\"/r/service-lifecycle.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"lifecycle\">\n            <div class=\"lc-stages\" id=\"lc-stages\"></div>\n            <div class=\"lc-panel\" id=\"lc-panel\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"services read as 144\"</b> \u2014 design through decommission as one continuum. Clients see the whole relationship, not a transaction.</p>\n      </article>";

export function ServiceLifecycle() {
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
        /* ---- 144 · service lifecycle ---- */
        {
          const STAGES = [
            ['Design', 'Space planning, finishes, ergonomics — <b>1–3 weeks</b>. The plan every later stage executes against.'],
            ['Procure', 'Sourcing, QC, freight, customs — <b>4–12 weeks</b> by line. Transparent margin, tracked lead times.'],
            ['Install', 'Coordinated delivery crews, assembly, punch list — <b>days, not weeks</b>. You approve every quote first.'],
            ['Refurbish', 'Re-covering, refinishing, reconfiguration — often <b>40–60% of replacement cost</b>, and faster.'],
            ['Decommission', 'Buy-back, resale, certified recycling — furniture leaves as responsibly as it arrived.'],
          ];
          const stagesEl = document.getElementById('lc-stages');
          const panel = document.getElementById('lc-panel');
          STAGES.forEach(([name, desc], i) => {
            const b = document.createElement('button');
            b.textContent = name;
            if (i === 0) b.classList.add('on');
            b.addEventListener('click', () => {
              stagesEl.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
              panel.innerHTML = desc;
              gsap.fromTo(panel, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 });
            });
            stagesEl.appendChild(b);
          });
          panel.innerHTML = STAGES[0][1];
        }
      } catch (err: any) {
        console.warn("[motion-menu] service-lifecycle failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ServiceLifecycle;
