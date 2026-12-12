// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// SQL in the browser — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\" data-cdn-hosts=\"sqlite-wasm\">\n        <header><span class=\"num\">172</span><h3>SQL in the browser</h3><div class=\"tags\"><i>SQLite WASM</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sql-browser\" href=\"/r/sql-browser.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0; align-items:flex-start;\">\n          <div class=\"heavy\">\n            <button class=\"btn\" id=\"sq-boot\">boot SQLite</button>\n            <div class=\"hv-status\" id=\"sq-status\">a full SQL engine, client-side \u2014 the Nimos offline core</div>\n            <textarea id=\"sq-input\" disabled aria-label=\"sq-input\">SELECT name, price FROM products WHERE price < 500 ORDER BY price;</textarea>\n            <button class=\"btn\" id=\"sq-run\" disabled style=\"align-self:flex-start;\">run query \u25b8</button>\n            <div id=\"sq-out\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"172 powers the dashboards\"</b> \u2014 real SQLite compiled to WASM. Edit the query \u2014 it's live.</p>\n      </article>";

export function SqlBrowser() {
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
        /* ---- 172 · SQL in the browser ---- */
        {
          const status = document.getElementById('sq-status');
          const input = document.getElementById('sq-input');
          const runBtn = document.getElementById('sq-run');
          const out = document.getElementById('sq-out');
          let db = null;
          document.getElementById('sq-boot').addEventListener('click', async function () {
            this.disabled = true;
            try {
              status.textContent = 'compiling SQLite to your browser…';
              const mod = await import('https://esm.sh/@sqlite.org/sqlite-wasm@3.53.0-build1');
              const sqlite3 = await (mod.default || mod.sqlite3InitModule)({ print: () => {}, printErr: () => {} });
              db = new sqlite3.oo1.DB();
              db.exec(`CREATE TABLE products(name TEXT, category TEXT, price REAL, stock INTEGER);
                INSERT INTO products VALUES
                ('Monitor 27Q','displays',128,7),('Shelf system 90','storage',156,3),('Arc desk lamp','lighting',94,12),
                ('USB-C dock','power',112,5),('Desk frame 140','desking',984,4),('Task chair','seating',408,22),
                ('Meeting table','desking',1740,2),('Light bar','lighting',380,9),('Felt desk mat','accessories',540,6);`);
              status.innerHTML = '<b>SQLite ' + sqlite3.version.libVersion + '</b> running client-side · table: products(name, category, price, stock)';
              input.disabled = false; runBtn.disabled = false;
            } catch (err) {
              status.textContent = 'boot failed: ' + err.message.slice(0, 90);
              this.disabled = false;
            }
          });
          runBtn.addEventListener('click', () => {
            if (!db) return;
            try {
              const rows = [];
              let cols = [];
              db.exec({ sql: input.value, rowMode: 'array', columnNames: cols, callback: (r) => rows.push(r) });
              out.innerHTML = rows.length
                ? `<table><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>`
                : '<div class="hv-status">query ran — no rows returned</div>';
              gsap.from(out, { opacity: 0, y: 6, duration: 0.35 });
            } catch (err) {
              out.innerHTML = `<div class="hv-status" style="color:#ff8f6e;">${err.message}</div>`;
            }
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] sql-browser failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SqlBrowser;
