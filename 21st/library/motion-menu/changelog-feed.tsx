// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// changelog feed — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">139</span><h3>Changelog feed</h3><div class=\"tags\"><i>SaaS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"changelog-feed\" href=\"/r/changelog-feed.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0; align-items:flex-start;\">\n          <div class=\"clog\" id=\"clog\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"alive-ness via 139\"</b> \u2014 a living what's-new feed. Watch it: entries keep arriving. Pairs with The Index.</p>\n      </article>";

export function ChangelogFeed() {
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
        /* ---- 139 · changelog feed ---- */
        {
          const POOL = [
            ['new', 'Gooey cursor trail shipped to all PDPs'], ['perf', 'LCP down 22% on collection pages'],
            ['fix', 'Safari mask flicker on 08 resolved'], ['new', 'Vibe search now covers 100% of catalog'],
            ['new', 'Trade portal opens to EU partners'], ['perf', 'GLB payloads −40% via meshopt'],
            ['fix', 'Odometer digits align on Android'], ['new', 'Gift quiz v2 — 3 taps, better picks'],
          ];
          const wrap = document.getElementById('clog');
          const mk = ([tag, text], v) => {
            const r = document.createElement('div');
            r.className = 'cl-row';
            r.innerHTML = `<span class="cl-tag t-${tag}">${tag}</span><b>v2.${v}</b> — ${text}`;
            return r;
          };
          let v = 4;
          POOL.slice(0, 4).forEach((p, i) => wrap.appendChild(mk(p, v - i)));
          let pi = 4;
          setInterval(() => {
            if (wrap.closest('.sec-body')?.classList.contains('closed')) return;
            v++;
            const r = mk(POOL[pi++ % POOL.length], v);
            wrap.prepend(r);
            gsap.from(r, { opacity: 0, y: -10, duration: 0.5 });
            while (wrap.children.length > 6) wrap.lastChild.remove();
          }, 3200);
        }
      } catch (err: any) {
        console.warn("[motion-menu] changelog-feed failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ChangelogFeed;
