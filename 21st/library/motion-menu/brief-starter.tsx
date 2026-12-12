// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// brief starter — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">147</span><h3>Brief starter</h3><div class=\"tags\"><i>commerce</i><i>conversion</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"brief-starter\" href=\"/r/brief-starter.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"brief\">\n            <div class=\"b-progress\"><i id=\"brief-bar\"></i></div>\n            <div class=\"b-row\"><label>project</label><select id=\"brief-type\" aria-label=\"brief-type\"><option>fit-out</option><option>refresh</option><option>relocation</option></select></div>\n            <div class=\"b-row\"><label>size</label><input type=\"range\" id=\"brief-size\" min=\"400\" max=\"8000\" step=\"200\" value=\"1200\" aria-label=\"brief-size\"><b id=\"brief-size-n\" style=\"color:var(--txt)\">1,200 ft\u00b2</b></div>\n            <div class=\"b-row\"><label>timeline</label><select id=\"brief-when\" aria-label=\"brief-when\"><option>this quarter</option><option>next quarter</option><option>exploring</option></select></div>\n            <a class=\"btn\" href=\"/store\"  rel=\"noopener\">continue the brief \u2192</a>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"every page funnels to 147\"</b> \u2014 three inputs of momentum, then a warm handoff to the real /procurement intake.</p>\n      </article>";

export function BriefStarter() {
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
        /* ---- 147 · brief starter ---- */
        {
          const bar = document.getElementById('brief-bar');
          const touched = new Set();
          const bump = (k) => { touched.add(k); bar.style.width = 10 + touched.size * 28 + '%'; };
          document.getElementById('brief-type').addEventListener('change', () => bump('t'));
          document.getElementById('brief-when').addEventListener('change', () => bump('w'));
          document.getElementById('brief-size').addEventListener('input', function () {
            bump('s');
            document.getElementById('brief-size-n').textContent = Number(this.value).toLocaleString() + ' ft²';
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] brief-starter failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BriefStarter;
