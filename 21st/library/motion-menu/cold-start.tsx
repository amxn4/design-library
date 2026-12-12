// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// cold start — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">253</span><h3>Cold start, visible</h3><div class=\"tags\"><i>real</i><i>infra</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"cold-start\" href=\"/r/cold-start.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:.7rem; padding:1rem 1.2rem;\">\n          <button class=\"btn\" id=\"boot-btn\" style=\"padding:.5em 1.2em; font-size:.66rem;\">hit the function twice</button>\n          <div class=\"be-log\" id=\"boot-log\"><span class=\"dim\">serverless instances are born on demand and reused while warm \u2014 watch it happen</span></div>\n        </div>\n        <p class=\"order\">Say: <b>\"explain serverless via 253\"</b> \u2014 first hit boots an instance (cold), second reuses it (warm), with real timings and the region.</p>\n      </article>";

export function ColdStart() {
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
        /* ---- 253 · cold start ---- */
        document.getElementById('boot-btn').addEventListener('click', async () => {
          const log = document.getElementById('boot-log');
          log.innerHTML = '';
          try {
            for (const label of ['first hit', 'second hit']) {
              const t0 = performance.now();
              const j = await (await fetch('/api/boot', { cache: 'no-store' })).json();
              const ms = Math.round(performance.now() - t0);
              beLog(log, `${label}: <b>${j.cold ? 'COLD — instance born for you' : 'WARM — reused'}</b> · ${ms}ms · invocation #${j.invocations} · alive ${(j.aliveMs / 1000).toFixed(1)}s · ${j.region}`);
            }
            beLog(log, 'idle instances get reclaimed — come back in 15 minutes and the first hit is cold again', 'dim');
          } catch (e) { beFail(log, e); }
        });
      } catch (err: any) {
        console.warn("[motion-menu] cold-start failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ColdStart;
