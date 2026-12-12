// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// cache probe — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">256</span><h3>Cache layers, live</h3><div class=\"tags\"><i>real</i><i>CDN</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"cache-probe\" href=\"/r/cache-probe.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:.7rem; padding:1rem 1.2rem;\">\n          <button class=\"btn\" id=\"cache-btn\" style=\"padding:.5em 1.2em; font-size:.66rem;\">probe \u2014 hit it a few times</button>\n          <div class=\"be-log\" id=\"cache-log\"><span class=\"dim\">s-maxage=10, stale-while-revalidate=30 \u2014 watch MISS become HIT, age climb, then STALE serve instantly while revalidating</span></div>\n        </div>\n        <p class=\"order\">Say: <b>\"speed is a header \u2014 256\"</b> \u2014 the CDN caching dance shown with real responses. Why fast sites feel free to run.</p>\n      </article>";

export function CacheProbe() {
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
        /* ---- 256 · cache probe ---- */
        document.getElementById('cache-btn').addEventListener('click', async () => {
          const log = document.getElementById('cache-log');
          try {
            const t0 = performance.now();
            const r = await fetch('/api/cache');
            const ms = Math.round(performance.now() - t0);
            const j = await r.json();
            const state = r.headers.get('x-vercel-cache') || 'no CDN here';
            const age = r.headers.get('age') || '0';
            beLog(log, `<b>${state}</b> · age ${age}s · ${ms}ms · generated ${j.generatedAt.slice(11, 19)}Z`);
          } catch (e) { beFail(log, e); }
        });
      } catch (err: any) {
        console.warn("[motion-menu] cache-probe failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CacheProbe;
