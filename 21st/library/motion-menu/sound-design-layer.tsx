// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// sound design layer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">169</span><h3>Sound design layer</h3><div class=\"tags\"><i>WebAudio</i><i>opt-in</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sound-design-layer\" href=\"/r/sound-design-layer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <button class=\"btn\" id=\"sound-toggle\">\ud83d\udd07 sound is off \u2014 turn it on</button>\n          <p style=\"font-family:var(--mono); font-size:.66rem; color:var(--dim); text-align:center;\">once on: every button on this page gets a hover blip,<br>and opening a section plays a soft whoosh. always opt-in.</p>\n        </div>\n        <p class=\"order\">Say: <b>\"the site hums with 169\"</b> \u2014 the missing sensory channel (~70% of award winners ship audio). Off by default, always.</p>\n      </article>";

export function SoundDesignLayer() {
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
        /* ---- 169 · sound design layer ---- */
        {
          let sctx = null, on = false;
          const btn = document.getElementById('sound-toggle');
          function blip(freq, dur = 0.05, gain = 0.05) {
            if (!on || !sctx) return;
            const o = sctx.createOscillator(), g = sctx.createGain();
            o.frequency.value = freq;
            g.gain.setValueAtTime(gain, sctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.0001, sctx.currentTime + dur);
            o.connect(g); g.connect(sctx.destination);
            o.start(); o.stop(sctx.currentTime + dur);
          }
          btn.addEventListener('click', () => {
            on = !on;
            if (on && !sctx) sctx = new (window.AudioContext || window.webkitAudioContext)();
            btn.textContent = on ? '🔊 sound is on — turn it off' : '🔇 sound is off — turn it on';
            if (on) blip(660, 0.09, 0.06);
          });
          document.addEventListener('pointerenter', (e) => {
            if (e.target && e.target.closest && e.target.closest('.btn, a, .sec-toggleable')) blip(720 + Math.random() * 160, 0.035, 0.028);
          }, true);
          window.__mmWhoosh = () => { blip(180, 0.22, 0.05); blip(300, 0.18, 0.03); };
        }
      } catch (err: any) {
        console.warn("[motion-menu] sound-design-layer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SoundDesignLayer;
