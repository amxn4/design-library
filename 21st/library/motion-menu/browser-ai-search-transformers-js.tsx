// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// in-browser AI search (transformers.js) — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\" data-cdn-hosts=\"huggingface\">\n        <header><span class=\"num\">171</span><h3>In-browser AI search</h3><div class=\"tags\"><i>transformers.js</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"browser-ai-search-transformers-js\" href=\"/r/browser-ai-search-transformers-js.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/browser-ai-search-transformers-js\">See the code \u2192</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0; align-items:flex-start;\">\n          <div class=\"heavy\">\n            <button class=\"btn\" id=\"tf-load\">load the model (~25 MB, runs on your GPU)</button>\n            <div class=\"hv-status\" id=\"tf-status\">real neural embeddings \u2014 no server, no API cost</div>\n            <input type=\"text\" id=\"tf-query\" placeholder=\"then search by vibe: 'something quiet for daily wear'\u2026\" disabled aria-label=\"then search by vibe:\">\n            <div class=\"hv-hits\" id=\"tf-hits\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"vibe search for real = 171\"</b> \u2014 the actual model from 51's simulation, running in the page. Type a feeling, get ranked products with similarity scores.</p>\n      </article>";

export function BrowserAiSearchTransformersJs() {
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
        /* ---- 171 · in-browser AI search (transformers.js) ---- */
        {
          const PRODUCTS = [
            'Monitor 27Q — matte 4K panel, low-glare for long sessions',
            'Mechanical keyboard — tactile switches, satisfying weight',
            'Arc desk lamp — warm pool of light for evening work',
            'Acoustic panel — soft wall tile that deadens echo',
            'USB-C dock — one cable, every port on the desk',
            'Cable organiser — minimal matte cord management',
            'Sit-stand frame 140 — dual-motor adjustable desk base',
            'Task chair mesh — ergonomic office seating',
            'Light bar — ambient glow behind the monitor',
            'Felt desk mat — soft earthy work surface',
          ];
          const status = document.getElementById('tf-status');
          const query = document.getElementById('tf-query');
          const hits = document.getElementById('tf-hits');
          let embedder = null, productVecs = null;
          const cos = (a, b) => {
            let dot = 0, na = 0, nb = 0;
            for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
            return dot / (Math.sqrt(na) * Math.sqrt(nb));
          };
          document.getElementById('tf-load').addEventListener('click', async function () {
            this.disabled = true;
            try {
              status.innerHTML = 'loading <b>all-MiniLM-L6-v2</b>…';
              const { pipeline } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.2.0');
              embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
                device: 'wasm', dtype: 'q8',
                progress_callback: (p) => { if (p.status === 'progress' && p.progress) status.innerHTML = `loading model… <b>${Math.round(p.progress)}%</b>`; },
              });
              status.textContent = 'embedding the catalog…';
              productVecs = [];
              for (const p of PRODUCTS) {
                const out = await embedder(p, { pooling: 'mean', normalize: true });
                productVecs.push(Array.from(out.data));
              }
              status.innerHTML = '<b>ready</b> — real neural search, running on your device';
              query.disabled = false;
              query.focus();
            } catch (err) {
              status.textContent = 'model load failed: ' + err.message.slice(0, 80);
              this.disabled = false;
            }
          });
          let deb = null;
          query.addEventListener('input', () => {
            clearTimeout(deb);
            deb = setTimeout(async () => {
              if (!embedder || !query.value.trim()) { hits.innerHTML = ''; return; }
              const out = await embedder(query.value, { pooling: 'mean', normalize: true });
              const qv = Array.from(out.data);
              const ranked = PRODUCTS.map((p, i) => [p, cos(qv, productVecs[i])]).sort((a, b) => b[1] - a[1]).slice(0, 3);
              hits.innerHTML = ranked.map(([p, s]) => `<div class="hv-hit"><span>${p.split(' — ')[0]}</span><b>${(s * 100).toFixed(1)}%</b></div>`).join('');
              gsap.from('.hv-hit', { opacity: 0, y: 8, duration: 0.35, stagger: 0.07 });
            }, 350);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] browser-ai-search-transformers-js failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BrowserAiSearchTransformersJs;
