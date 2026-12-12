// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// sync engine (sim) — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">260</span><h3>Sync engine</h3><div class=\"tags\"><i>simulation</i><i>labeled</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sync-engine-sim\" href=\"/r/sync-engine-sim.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:.6rem; padding:1rem 1.2rem;\">\n          <div class=\"sync-cols\">\n            <div class=\"sync-panel\"><h4>CLIENT A \u2014 types here</h4><div id=\"sync-a\"></div></div>\n            <div class=\"sync-panel\"><h4>CLIENT B \u2014 receives</h4><div id=\"sync-b\"></div></div>\n          </div>\n          <div class=\"be-row\">\n            <input class=\"be-input\" id=\"sync-in\" placeholder=\"type and hit enter\" maxlength=\"60\" aria-label=\"type and hit enter\">\n            <button class=\"btn\" id=\"sync-off\" style=\"padding:.5em 1em; font-size:.64rem;\">go offline</button>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"it feels local via 260\"</b> \u2014 optimistic writes, server reconciliation, offline queue that flushes. The Linear feel, the 2026 category.</p>\n      </article>";

export function SyncEngineSim() {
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
        /* ---- 260 · sync engine (sim) ---- */
        {
          const a = document.getElementById('sync-a'), b = document.getElementById('sync-b');
          const input = document.getElementById('sync-in'), offBtn = document.getElementById('sync-off');
          let offline = false;
          const queue = [];
          const confirm = (elA, text) => {
            elA.classList.remove('pending');
            const d = document.createElement('div');
            d.className = 'sync-msg';
            d.textContent = text;
            b.appendChild(d);
          };
          const push = (text) => {
            const d = document.createElement('div');
            d.className = 'sync-msg pending';
            d.textContent = text;
            a.appendChild(d);
            if (offline) queue.push({ el: d, text });
            else setTimeout(() => confirm(d, text), 650);
          };
          input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' || !input.value.trim()) return;
            push(input.value.trim());
            input.value = '';
          });
          offBtn.addEventListener('click', () => {
            offline = !offline;
            offBtn.textContent = offline ? 'reconnect' : 'go offline';
            if (!offline) while (queue.length) { const q = queue.shift(); confirm(q.el, q.text); }
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] sync-engine-sim failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SyncEngineSim;
