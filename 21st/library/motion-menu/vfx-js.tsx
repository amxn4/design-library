// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// VFX-JS — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\" data-cdn-hosts=\"vfx-js\">\n        <header><span class=\"num\">113</span><h3>VFX-JS treatments</h3><div class=\"tags\"><i>@vfx-js/core</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"vfx-js\" href=\"/r/vfx-js.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"vfx-target\" id=\"vfx-target\">Any element</div>\n          <div class=\"vfx-btns\" id=\"vfx-btns\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"treat sections with 113\"</b> \u2014 drop-in WebGL effects on ordinary DOM elements, no shader writing. Section F powers, applied site-wide in minutes.</p>\n      </article>";

export function VfxJs() {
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
        /* ---- 113 · VFX-JS ---- */
        {
          const target = document.getElementById('vfx-target');
          const btnRow = document.getElementById('vfx-btns');
          const presets = ['glitch', 'rgbShift', 'rainbow', 'pixelate'];
          let vfx = null, current = null, started = false;
          new IntersectionObserver(async (es) => {
            if (!es[0].isIntersecting || started) return;
            started = true;
            try {
              const mod = await import('@vfx-js/core');
              const VFX = mod.VFX || mod.default?.VFX || mod.default;
              vfx = new VFX();
              const applyFx = (name, btn) => {
                if (current) vfx.remove(target);
                vfx.add(target, { shader: name });
                current = name;
                btnRow.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn));
              };
              presets.forEach((p, i) => {
                const b = document.createElement('button');
                b.textContent = p;
                b.addEventListener('click', () => applyFx(p, b));
                btnRow.appendChild(b);
                if (i === 0) applyFx(p, b);
              });
            } catch (err) {
              target.textContent = 'VFX-JS unavailable right now';
            }
          }, { rootMargin: '80px' }).observe(target);
        }
      } catch (err: any) {
        console.warn("[motion-menu] vfx-js failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VfxJs;
