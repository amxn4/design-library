// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// virtual scroll stage — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\">\n        <header><span class=\"num\">246</span><h3>Virtual scroll stage</h3><div class=\"tags\"><i>input</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"virtual-scroll-stage\" href=\"/r/virtual-scroll-stage.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/virtual-scroll-stage\">See the code \u2192</a></header>\n        <div class=\"demo\">\n          <div class=\"virt-stage\" id=\"virt-stage\" data-lenis-prevent>\n            <div class=\"virt-panel\" style=\"background:linear-gradient(135deg,#b7ff2e,#5fd97a);\">SEGMENT 01</div>\n            <div class=\"virt-panel\" style=\"background:linear-gradient(135deg,#7fd8ff,#5a8cff);\">SEGMENT 02</div>\n            <div class=\"virt-panel\" style=\"background:linear-gradient(135deg,#ffb46b,#ff7e5f);\">SEGMENT 03</div>\n            <div class=\"virt-bar\"><i id=\"virt-fill\"></i></div>\n          </div>\n          <p class=\"demo-hint\">wheel or drag inside \u2014 there is no native scroll, only an eased value</p>\n        </div>\n        <p class=\"order\">Say: <b>\"own the scroll via 246\"</b> \u2014 wheel and touch feed a virtual value; everything eases toward it. How ZERO-class narratives are driven.</p>\n      </article>";

export function VirtualScrollStage() {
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
        /* ---- 246 · virtual scroll stage ---- */
        {
          const stage = document.getElementById('virt-stage');
          const panels = [...stage.querySelectorAll('.virt-panel')];
          const fill = document.getElementById('virt-fill');
          const MAXV = 3000;
          let target = 0, eased = 0, dragging = false, lastY = 0;
          stage.addEventListener('wheel', (e) => { e.preventDefault(); target = Math.max(0, Math.min(MAXV, target + e.deltaY)); }, { passive: false });
          stage.addEventListener('pointerdown', (e) => { dragging = true; lastY = e.clientY; stage.setPointerCapture(e.pointerId); });
          stage.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            target = Math.max(0, Math.min(MAXV, target - (e.clientY - lastY) * 3));
            lastY = e.clientY;
          });
          stage.addEventListener('pointerup', () => { dragging = false; });
          gsap.ticker.add(() => {
            if (!stage.offsetWidth) return;
            eased += (target - eased) * 0.09;
            const p = eased / MAXV;
            fill.style.width = p * 100 + '%';
            panels.forEach((panel, i) => {
              const local = Math.max(0, Math.min(1, p * 3 - i));      // 0→1 while this segment is active
              const enter = Math.max(0, Math.min(1, p * 3 - i + 1));  // how arrived this panel is
              const y = (1 - enter) * 120;
              const leave = local;
              panel.style.transform = `translateY(${y - leave * 16}%) scale(${1 - leave * 0.08})`;
              panel.style.opacity = enter <= 0 ? 0 : 1 - leave * 0.55;
              panel.style.zIndex = i + 1;
            });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] virtual-scroll-stage failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VirtualScrollStage;
