// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// sizing tool — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">125</span><h3>Sizing tool</h3><div class=\"tags\"><i>product</i><i>real</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sizing-tool\" href=\"/r/sizing-tool.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\">\n          <div class=\"sizer\">\n            <div class=\"cal-row\"><div class=\"cal-card\" id=\"cal-card\" style=\"width:162px;\">match a bank card's width</div><input type=\"range\" id=\"cal-slider\" min=\"120\" max=\"240\" value=\"162\" aria-label=\"cal-slider\"></div>\n            <div class=\"size-stage\">\n              <div class=\"size-ring\" id=\"size-ring\"></div>\n              <div class=\"size-read\">case \u00f8 <b id=\"size-mm\">40</b> mm \u00b7 lug <b id=\"size-us\">20</b> mm<br>strap <b id=\"size-eu\">M</b> \u2014 shown true-size<br><input type=\"range\" id=\"size-slider\" min=\"34\" max=\"46\" value=\"40\" style=\"accent-color:var(--acc); width: 140px;\" aria-label=\"size-slider\"></div>\n            </div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"sizing = 125\"</b> \u2014 calibrate against a bank card, then sizes render at TRUE physical scale. The returns-killer.</p>\n      </article>";

export function SizingTool() {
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
        /* ---- 125 · sizing tool ---- */
        {
          const CARD_MM = 85.6;
          const cal = document.getElementById('cal-slider');
          const card = document.getElementById('cal-card');
          const ring = document.getElementById('size-ring');
          const sz = document.getElementById('size-slider');
          function update() {
            card.style.width = cal.value + 'px';
            const pxPerMm = cal.value / CARD_MM;
            const C = Number(sz.value);
            const px = C * pxPerMm;
            ring.style.width = ring.style.height = px + 'px';
            document.getElementById('size-mm').textContent = C;
            document.getElementById('size-us').textContent = Math.round(C / 4) * 2;
            document.getElementById('size-eu').textContent = C < 38 ? 'S' : C < 43 ? 'M' : 'L';
          }
          cal.addEventListener('input', update);
          sz.addEventListener('input', update);
          update();
        }
      } catch (err: any) {
        console.warn("[motion-menu] sizing-tool failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SizingTool;
