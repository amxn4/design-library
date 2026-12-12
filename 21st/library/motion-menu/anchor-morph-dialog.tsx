// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// anchor morph dialog — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">167</span><h3>Anchor morph dialog</h3><div class=\"tags\"><i>FLIP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"anchor-morph-dialog\" href=\"/r/anchor-morph-dialog.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><button class=\"btn\" id=\"am-open\">book a consult \u2197</button></div>\n        <p class=\"order\">Say: <b>\"dialogs grow from 167\"</b> \u2014 the panel morphs out of the button you pressed, and returns into it. No teleporting modals.</p>\n      </article>";

export function AnchorMorphDialog() {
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
        /* ---- 167 · anchor morph dialog ---- */
        {
          const btn = document.getElementById('am-open');
          const backdrop = document.createElement('div');
          backdrop.id = 'am-backdrop';
          const dialog = document.createElement('div');
          dialog.id = 'am-dialog';
          dialog.innerHTML = '<h5>Book a consult</h5>A 20-minute call about your space. No forms first — the dialog grew out of the button, and it will return there.<br><br><button class="btn" id="am-close">close</button>';
          document.body.append(backdrop, dialog);
          function openD() {
            const r = btn.getBoundingClientRect();
            backdrop.style.display = 'block';
            dialog.style.display = 'block';
            dialog.style.left = '50%'; dialog.style.top = '50%';
            dialog.style.transform = 'translate(-50%,-50%)';
            const dr = dialog.getBoundingClientRect();
            gsap.fromTo(dialog,
              { x: r.left + r.width / 2 - (dr.left + dr.width / 2), y: r.top + r.height / 2 - (dr.top + dr.height / 2), scaleX: r.width / dr.width, scaleY: r.height / dr.height, opacity: 0.6 },
              { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.55, ease: 'power3.out' });
            gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.4 });
          }
          function closeD() {
            const r = btn.getBoundingClientRect();
            const dr = dialog.getBoundingClientRect();
            gsap.to(dialog, {
              x: r.left + r.width / 2 - (dr.left + dr.width / 2), y: r.top + r.height / 2 - (dr.top + dr.height / 2),
              scaleX: r.width / dr.width, scaleY: r.height / dr.height, opacity: 0, duration: 0.45, ease: 'power3.in',
              onComplete: () => { dialog.style.display = 'none'; gsap.set(dialog, { clearProps: 'all' }); },
            });
            gsap.to(backdrop, { opacity: 0, duration: 0.35, onComplete: () => (backdrop.style.display = 'none') });
          }
          btn.addEventListener('click', openD);
          backdrop.addEventListener('click', closeD);
          dialog.addEventListener('click', (e) => { if (e.target.id === 'am-close') closeD(); });
        }
      } catch (err: any) {
        console.warn("[motion-menu] anchor-morph-dialog failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AnchorMorphDialog;
